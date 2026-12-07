import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente de Supabase con la clave service_role — solo para uso server-side
 * (rutas API, páginas de servidor). Ignora RLS, por eso nunca debe llegar
 * al navegador. Se usa para leer/escribir la tabla `pedidos`.
 */
let cliente: SupabaseClient | null | undefined;

// Variables de entorno pegadas manualmente a veces traen un BOM invisible
// (U+FEFF) al inicio, lo que rompe los headers HTTP del cliente de Supabase
// con un error críptico. Lo limpiamos siempre, por si vuelve a pasar.
function limpiar(v: string | undefined): string | undefined {
  return v?.replace(/^﻿/, "").trim() || undefined;
}

export function supabaseAdmin(): SupabaseClient | null {
  if (cliente !== undefined) return cliente;
  const url = limpiar(process.env.SUPABASE_URL);
  const key = limpiar(process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY);
  cliente = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return cliente;
}
