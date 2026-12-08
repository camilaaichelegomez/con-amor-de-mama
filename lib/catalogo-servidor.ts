import { cache } from "react";
import type { ProductoCatalogo } from "./catalogo";
import { supabaseAdmin } from "./supabase-admin";

export interface VariantePublicada extends ProductoCatalogo {
  productoId: string;
  regular: number;
  estado: "disponible" | "agotado";
}
interface CatalogoPublicado {
  productos: VariantePublicada[];
  despacho: number;
  campania?: string;
  promocionActiva?: boolean;
  mensajePromocional?: string;
  productosDestacados?: string[];
}

export const cargarCatalogo = cache(async (): Promise<CatalogoPublicado | null> => {
  const supabase = supabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("catalogo_publico_v4");
  if (error || !data || !Array.isArray(data.productos)) return null;
  return data;
});

export function precioColumpios(catalogo:CatalogoPublicado|null, base:number) {
  const precios=catalogo?.productos.filter((producto)=>producto.categoria==="columpios").map((producto)=>producto.precio);
  return precios?.length ? Math.min(...precios) : base;
}
