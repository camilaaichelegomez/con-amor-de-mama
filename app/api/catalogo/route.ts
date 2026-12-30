import { NextResponse } from "next/server";
import { cargarCatalogo } from "@/lib/catalogo-servidor";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalogo = await cargarCatalogo();
  const pagoEnLinea = Boolean(catalogo && process.env.MERCADOPAGO_ACCESS_TOKEN &&
    process.env.MERCADOPAGO_WEBHOOK_SECRET && process.env.TIENDA_ORIGEN &&
    process.env.PRUEBAS_PRIVADAS !== "1");
  return NextResponse.json(catalogo && { ...catalogo, pagoEnLinea }, { headers: { "Cache-Control": "no-store" } });
}
