import { randomUUID } from "crypto";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { NextRequest, NextResponse } from "next/server";
import { NOMBRES_DISENO, PRECIO_COLUMPIO } from "@/lib/producto";
import { supabaseAdmin } from "@/lib/supabase-admin";

const NOMBRES_VALIDOS: readonly string[] = NOMBRES_DISENO;

function textoValido(v: unknown, max: number): v is string {
  return typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;
}

interface ItemCarrito {
  diseno: string;
  cantidad: number;
}

function itemValido(v: unknown): v is ItemCarrito {
  if (!v || typeof v !== "object") return false;
  const item = v as Record<string, unknown>;
  // Cada diseño es una pieza única cosida a mano: solo 1 unidad por diseño.
  return (
    typeof item.diseno === "string" &&
    NOMBRES_VALIDOS.includes(item.diseno) &&
    item.cantidad === 1
  );
}

function itemsValidos(v: unknown): v is ItemCarrito[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 20 || !v.every(itemValido)) {
    return false;
  }
  const disenos = (v as ItemCarrito[]).map((i) => i.diseno);
  return new Set(disenos).size === disenos.length;
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: "El pago en línea no está configurado todavía." },
        { status: 500 }
      );
    }

    const { items, nombre, telefono, direccion, comuna } = await request.json();
    if (!itemsValidos(items)) {
      return NextResponse.json({ error: "Carrito no válido" }, { status: 400 });
    }
    if (
      !textoValido(nombre, 100) ||
      !textoValido(telefono, 20) ||
      !textoValido(direccion, 150) ||
      !textoValido(comuna, 80)
    ) {
      return NextResponse.json(
        { error: "Faltan datos de contacto o envío" },
        { status: 400 }
      );
    }

    const referencia = randomUUID();

    // Guardamos el pedido ANTES de crear el pago, para no perder los datos
    // de envío aunque la clienta cierre la ventana de Mercado Pago.
    // Una fila por diseño del carrito, todas con la misma referencia.
    const supabase = supabaseAdmin();
    if (supabase) {
      const filas = items.map((item) => ({
        referencia,
        diseno: item.diseno,
        cantidad: item.cantidad,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        comuna: comuna.trim(),
        estado: "pendiente",
        monto: PRECIO_COLUMPIO * item.cantidad,
      }));
      const { error: dbError } = await supabase.from("pedidos").insert(filas);
      if (dbError) console.error("[api/pago] supabase insert:", dbError.message);
    }

    const origin = new URL(request.url).origin;
    // Mercado Pago exige que back_urls.success sea una URL pública para
    // usar auto_return; en localhost esa validación falla, así que solo
    // lo activamos cuando el origen no es local (producción/preview).
    const esLocal = origin.includes("localhost") || origin.includes("127.0.0.1");
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const resultado = await preference.create({
      body: {
        items: items.map((item) => ({
          id: item.diseno,
          title: `Columpio ergonómico — ${item.diseno}`,
          quantity: item.cantidad,
          unit_price: PRECIO_COLUMPIO,
          currency_id: "CLP",
        })),
        payer: {
          name: nombre.trim(),
          phone: { number: telefono.trim() },
        },
        external_reference: referencia,
        back_urls: {
          success: `${origin}/pago/exito`,
          failure: `${origin}/pago/error`,
          pending: `${origin}/pago/pendiente`,
        },
        ...(esLocal ? {} : { auto_return: "approved" as const }),
        statement_descriptor: "CON AMOR DE MAMA",
        notification_url: `${origin}/api/pago/webhook`,
      },
    });

    return NextResponse.json({
      initPoint: resultado.init_point,
    });
  } catch (error) {
    console.error("[api/pago]", error);
    return NextResponse.json(
      { error: "No pudimos iniciar el pago. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
