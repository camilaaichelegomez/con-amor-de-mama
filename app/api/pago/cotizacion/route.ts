import { NextResponse } from "next/server";
import { leerCarrito } from "@/lib/compra";
import { cotizarEnServidor, esTexto, MENSAJE_DESPACHO_PENDIENTE } from "@/lib/checkout-server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const items = leerCarrito(body?.items);
  if (!items || !esTexto(body?.comuna, 80)) {
    return NextResponse.json({ error: "Revisa el carrito y escribe tu comuna." }, { status: 400 });
  }
  const cotizacion = cotizarEnServidor(items, body.comuna);
  return cotizacion
    ? NextResponse.json(cotizacion)
    : NextResponse.json({ error: MENSAJE_DESPACHO_PENDIENTE }, { status: 409 });
}
