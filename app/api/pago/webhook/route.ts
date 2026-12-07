import { MercadoPagoConfig, Payment } from "mercadopago";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

/**
 * Mercado Pago llama aquí cuando el estado de un pago cambia.
 * Actualiza la tabla `pedidos` (guardada al crear la preferencia) con el
 * estado final del pago, usando external_reference para saber cuál es.
 * El panel de Mercado Pago (mercadopago.cl/activities) sigue siendo la
 * fuente de verdad del dinero; esta tabla solo agrega los datos de envío.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const paymentId = body?.data?.id;

    if (body?.type === "payment" && paymentId) {
      const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
      if (accessToken) {
        const client = new MercadoPagoConfig({ accessToken });
        const pago = await new Payment(client).get({ id: paymentId });
        console.log(
          `[pago/webhook] pago ${paymentId}: estado=${pago.status} ref=${pago.external_reference}`
        );

        const supabase = supabaseAdmin();
        if (supabase && pago.external_reference) {
          const { error } = await supabase
            .from("pedidos")
            .update({ estado: pago.status, payment_id: String(pago.id) })
            .eq("referencia", pago.external_reference);
          if (error) console.error("[pago/webhook] supabase update:", error.message);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[pago/webhook]", error);
    return NextResponse.json({ received: true });
  }
}
