import { MercadoPagoConfig, Payment } from "mercadopago";
import { NextRequest, NextResponse } from "next/server";

/**
 * Mercado Pago llama aquí cuando el estado de un pago cambia.
 * No hay base de datos de pedidos: el panel de Mercado Pago
 * (https://www.mercadopago.cl/activities) ya muestra cada venta con el
 * nombre del diseño. Este webhook solo confirma recepción y deja registro
 * en los logs del servidor para revisar si algo falla.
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
          `[pago/webhook] pago ${paymentId}: estado=${pago.status} item=${pago.additional_info?.items?.[0]?.title}`
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[pago/webhook]", error);
    return NextResponse.json({ received: true });
  }
}
