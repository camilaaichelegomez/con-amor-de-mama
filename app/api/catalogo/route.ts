import { NextResponse } from "next/server";
import { productoPorSku } from "@/lib/catalogo";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = supabaseAdmin();
  if (!supabase) return NextResponse.json({ disponibilidad: {} });
  const { data, error } = await supabase.from("inventario_tienda").select("sku,estado,disponible");
  if (error) return NextResponse.json({ disponibilidad: {} });
  const disponibilidad = Object.fromEntries(
    (data ?? [])
      .filter((fila) => productoPorSku(fila.sku) && fila.estado === "activo")
      .map((fila) => [fila.sku, fila.disponible > 0 ? "disponible" : "agotado"]),
  );
  return NextResponse.json({ disponibilidad }, { headers: { "Cache-Control": "no-store" } });
}
