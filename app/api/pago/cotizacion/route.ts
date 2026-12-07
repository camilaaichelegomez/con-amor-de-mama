import { NextResponse } from "next/server";
import { leerCarrito } from "@/lib/compra";
import { cotizarEnServidor, esTexto } from "@/lib/checkout-server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const items = leerCarrito(body?.items);
  if (!items || !esTexto(body?.comuna, 80)) {
    return NextResponse.json({ error: "Revisa el carrito y escribe tu comuna." }, { status: 400 });
  }
  const resultado = await cotizarEnServidor(items, body.comuna);
  return "error" in resultado ? NextResponse.json({ error: resultado.error }, { status: resultado.status })
    : NextResponse.json(resultado.cotizacion);
}
