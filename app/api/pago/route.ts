import { createHash } from "node:crypto";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { NextResponse } from "next/server";
import { leerCarrito } from "@/lib/compra";
import { cotizarEnServidor, esTexto, origenCheckout } from "@/lib/checkout-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fallo = (error: string, status: number) => NextResponse.json({ error }, { status });

function checkoutSeguro(value: string | null | undefined) {
  if (!value) return null;
  try {
    const { protocol, hostname, username, password } = new URL(value);
    const dominio = /(^|\.)mercadopago\.(cl|com)$/.test(hostname);
    return protocol === "https:" && dominio && !username && !password ? value : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (process.env.PRUEBAS_PRIVADAS==="1") return fallo("Los pagos están desactivados en este entorno de pruebas.",403);
  const body = await request.json().catch(() => null);
  const items = leerCarrito(body?.items);
  if (!items || typeof body?.referencia !== "string" || !UUID.test(body.referencia)
    || !esTexto(body.nombre, 100) || !esTexto(body.telefono, 20)
    || !esTexto(body.direccion, 150) || !esTexto(body.comuna, 80)) {
    return fallo("Revisa los datos de envío y los productos del carrito.", 400);
  }

  try {
    const calculo = await cotizarEnServidor(items, body.comuna);
    if ("error" in calculo) return fallo(calculo.error, calculo.status);
    const { cotizacion, lineas } = calculo;
    if (body.totalEsperado !== cotizacion.total) return fallo("El total cambió. Vuelve a calcularlo antes de pagar.", 409);
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const supabase = supabaseAdmin();
    const origen = origenCheckout(request.url);
    if (!accessToken || !process.env.MERCADOPAGO_WEBHOOK_SECRET || !supabase || !origen) {
      return fallo("El pago en línea no está disponible en este momento.", 503);
    }

    const referencia = body.referencia.toLowerCase();
    const contacto = {
      nombre: body.nombre.trim(), telefono: body.telefono.trim(),
      direccion: body.direccion.trim(), comuna: body.comuna.trim(),
    };
    const huella = createHash("sha256").update(JSON.stringify({ lineas, contacto, cotizacion })).digest("hex");
    const vence = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const { data: reserva, error } = await supabase.rpc("reservar_compra_tienda", {
      p_referencia: referencia, p_huella: huella, p_items: lineas, p_contacto: contacto,
      p_subtotal: cotizacion.subtotal, p_despacho: cotizacion.despacho, p_vence: vence,
    });
    if (error) {
      if (error.message === "INVENTARIO_NO_DISPONIBLE") return fallo("Uno o más diseños se agotaron. Revisa tu carrito.", 409);
      if (error.message === "PRECIO_CAMBIO") return fallo("El precio cambió. Vuelve a calcular el total.", 409);
      console.error("[pago] No se guardó la reserva", error.code);
      return fallo("No pudimos registrar tu pedido. No se inició ningún pago.", 503);
    }
    if (reserva?.estado === "lista") {
      const initPoint = checkoutSeguro(reserva.init_point);
      if (initPoint) return NextResponse.json({ initPoint, cotizacion });
    }
    if (reserva?.estado !== "nueva") {
      return fallo("El intento anterior sigue registrado. Si no puedes retomar el pago, escríbenos por WhatsApp.", 409);
    }

    const preference = new Preference(new MercadoPagoConfig({ accessToken }));
    const mpItems = lineas.map(({ sku, nombre, precio, cantidad }) => ({
      id: sku, title: nombre, unit_price: precio, quantity: cantidad, currency_id: cotizacion.moneda,
    }));
    if (cotizacion.despacho > 0) {
      mpItems.push({ id: "despacho", title: "Despacho", unit_price: cotizacion.despacho, quantity: 1, currency_id: cotizacion.moneda });
    }
    const esLocal = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(origen).hostname);
    const resultado = await preference.create({
      body: {
        items: mpItems,
        payer: { name: contacto.nombre, phone: { number: contacto.telefono } },
        external_reference: referencia,
        back_urls: {
          success: origen + "/pago/exito",
          failure: origen + "/pago/error",
          pending: origen + "/pago/pendiente",
        },
        ...(esLocal ? {} : { auto_return: "approved" as const }),
        statement_descriptor: "CON AMOR DE MAMA",
        notification_url: origen + "/api/pago/webhook?source_news=webhooks",
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: vence,
        payment_methods: { excluded_payment_types: [{ id: "ticket" }] },
      },
      requestOptions: { idempotencyKey: referencia },
    });
    const initPoint = checkoutSeguro(resultado.init_point);
    if (!resultado.id || !initPoint) return fallo("Mercado Pago no devolvió un enlace de pago válido.", 502);
    const { data: guardado, error: errorPreferencia } = await supabase.rpc("guardar_preferencia_tienda", {
      p_referencia: referencia, p_preferencia: resultado.id, p_url: initPoint,
    });
    if (errorPreferencia || !guardado) {
      console.error("[pago] No se guardó la preferencia", errorPreferencia?.code);
      return fallo("No pudimos confirmar el registro del pago. Escríbenos por WhatsApp.", 503);
    }
    return NextResponse.json({ initPoint, cotizacion });
  } catch {
    console.error("[pago] No se pudo iniciar el checkout");
    return fallo("No pudimos abrir el pago. Tu carrito sigue guardado.", 502);
  }
}
