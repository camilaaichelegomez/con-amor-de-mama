import { MercadoPagoConfig, Preference } from "mercadopago";
import { NextRequest, NextResponse } from "next/server";
import { NOMBRES_DISENO, PRECIO_COLUMPIO } from "@/lib/producto";

export async function POST(request: NextRequest) {
  try {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: "El pago en línea no está configurado todavía." },
        { status: 500 }
      );
    }

    const { diseno } = await request.json();
    if (!NOMBRES_DISENO.includes(diseno)) {
      return NextResponse.json({ error: "Diseño no válido" }, { status: 400 });
    }

    const origin = new URL(request.url).origin;
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);

    const resultado = await preference.create({
      body: {
        items: [
          {
            id: diseno,
            title: `Columpio ergonómico — ${diseno}`,
            quantity: 1,
            unit_price: PRECIO_COLUMPIO,
            currency_id: "CLP",
          },
        ],
        back_urls: {
          success: `${origin}/pago/exito`,
          failure: `${origin}/pago/error`,
          pending: `${origin}/pago/pendiente`,
        },
        auto_return: "approved",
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
