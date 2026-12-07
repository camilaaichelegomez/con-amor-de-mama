import { NextResponse } from "next/server";
import { cargarCatalogo } from "@/lib/catalogo-servidor";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await cargarCatalogo(), { headers: { "Cache-Control": "no-store" } });
}
