import { Payment } from "mercadopago";
import { NextResponse } from "next/server";
import { validarFirmaMercadoPago } from "@/lib/mercadopago-firma";
import { aplicarPago, clienteMercadoPago } from "@/lib/pagos-tienda";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  if (process.env.PRUEBAS_PRIVADAS==="1") return new NextResponse(null,{status:403});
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
    const pago = await new Payment(clienteMercadoPago(accessToken)).get({ id: paymentId });
    if (String(pago.id) !== paymentId) return new NextResponse(null, { status: 200 });
    const data = await aplicarPago(supabase, pago);
    if (data === "inconsistente" || data === "sin_reserva") console.warn("[webhook] Pago requiere conciliación manual", data);
    return new NextResponse(null, { status: 200 });
  } catch {
    console.error("[webhook] No se pudo consultar el pago");
    return new NextResponse(null, { status: 503 });
  }
}
