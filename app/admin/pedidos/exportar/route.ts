import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  const supabase = supabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("pedidos")
    .select("created_at, referencia, nombre, telefono, direccion, comuna, diseno, cantidad, estado, monto")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const columnas = [
    "fecha",
    "referencia",
    "nombre",
    "telefono",
    "direccion",
    "comuna",
    "diseno",
    "cantidad",
    "estado",
    "monto",
  ];
  const filas = (data ?? []).map((p) =>
    [
      new Date(p.created_at).toLocaleString("es-CL"),
      p.referencia,
      p.nombre,
      p.telefono,
      p.direccion,
      p.comuna,
      p.diseno,
      p.cantidad,
      p.estado,
      p.monto,
    ]
      .map(csvEscape)
      .join(",")
  );

  const csv = [columnas.join(","), ...filas].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="contactos-con-amor-de-mama-sur.csv"',
    },
  });
}
