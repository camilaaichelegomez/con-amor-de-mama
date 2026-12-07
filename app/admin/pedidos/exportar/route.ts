import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { respuestaAdmin } from "@/lib/admin-auth";
import { celdaCSV } from "@/lib/csv";

export async function GET(request: Request) {
  const denegado = respuestaAdmin(request.headers);
  if (denegado) return denegado;
  const supabase = supabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("pedidos")
    .select("created_at, referencia, nombre, telefono, direccion, comuna, diseno, cantidad, estado, monto, despacho")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "No pudimos exportar los pedidos." }, { status: 500 });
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
    "despacho",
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
      p.despacho,
    ]
      .map(celdaCSV)
      .join(",")
  );

  const csv = [columnas.join(","), ...filas].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="contactos-con-amor-de-mama-sur.csv"',
    },
  });
}
