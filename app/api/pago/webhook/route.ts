import { MercadoPagoConfig, Payment } from "mercadopago";
import { NextResponse } from "next/server";
import { validarFirmaMercadoPago } from "@/lib/mercadopago-firma";
import { MONEDA } from "@/lib/producto";
import { supabaseAdmin } from "@/lib/supabase-admin";

const ESTADOS = new Set(["pending", "approved", "authorized", "in_process", "in_mediation", "rejected", "cancelled", "refunded", "charged_back"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const secreto = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secreto) return new NextResponse(null, { status: 503 });

  const url = new URL(request.url);
  const paymentId = validarFirmaMercadoPago(url, request.headers, secreto);
  if (!paymentId) return new NextResponse(null, { status: 401 });

  const body = await request.json().catch(() => null);
  if ((url.searchParams.get("type") ?? body?.type) !== "payment") return new NextResponse(null, { status: 200 });
  if (!/^\d+$/.test(paymentId)) return new NextResponse(null, { status: 400 });

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  const supabase = supabaseAdmin();
  if (!accessToken || !supabase) return new NextResponse(null, { status: 503 });

  try {
    const pago = await new Payment(new MercadoPagoConfig({ accessToken })).get({ id: paymentId });
    const referencia = pago.external_reference;
    const fecha = pago.date_last_updated ?? pago.date_approved ?? pago.date_created;
    if (String(pago.id) !== paymentId || !referencia || !UUID.test(referencia)
      || pago.currency_id !== MONEDA || !Number.isSafeInteger(pago.transaction_amount)
      || !pago.status || !ESTADOS.has(pago.status) || !fecha || !Number.isFinite(Date.parse(fecha))) {
      console.warn("[webhook] El pago no cumple los datos requeridos para conciliarlo");
      return new NextResponse(null, { status: 200 });
    }
    const { data, error } = await supabase.rpc("aplicar_pago_tienda", {
      p_referencia: referencia, p_pago: paymentId, p_importe: pago.transaction_amount,
      p_moneda: pago.currency_id, p_estado: pago.status, p_actualizado: fecha,
    });
    if (error) {
      console.error("[webhook] No se pudo aplicar el pago", error.code);
      return new NextResponse(null, { status: 503 });
    }
    if (data === "inconsistente" || data === "sin_reserva") console.warn("[webhook] Pago requiere conciliación manual", data);
    return new NextResponse(null, { status: 200 });
  } catch {
    console.error("[webhook] No se pudo consultar el pago");
    return new NextResponse(null, { status: 503 });
  }
}
