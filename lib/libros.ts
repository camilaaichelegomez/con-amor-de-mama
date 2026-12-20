import { cache } from "react";
import { supabaseAdmin } from "./supabase-admin";

export interface LibroCatalogo {
  id: string;
  sku: string | null;
  nombre: string;
  categoria: string;
  descripcion: string;
  estado: "borrador" | "activo" | "inactivo" | "archivado";
  autor: string;
  publico_recomendado: string;
  paginas_muestra: string[];
  formato: string;
  amazon_url: string;
  venta_directa: boolean;
  precio: number | null;
  portada: string | null;
}

export const cargarLibros = cache(async (): Promise<LibroCatalogo[]> => {
  const supabase = supabaseAdmin();
  if (!supabase) return [];
  const { data, error } = await supabase.from("productos_tienda")
    .select("id,nombre,categoria,descripcion,estado,autor,publico_recomendado,paginas_muestra,formato,amazon_url,venta_directa,variantes_tienda(sku,precio,promocion,activa),fotos_tienda(id,orden)")
    .eq("tipo", "libro").in("estado", ["activo", "borrador"]).order("nombre");
  if (error || !data) return [];
  return data.map((libro) => {
    const variante = libro.variantes_tienda.find((item) => item.activa);
    const fotos = [...libro.fotos_tienda].sort((a, b) => a.orden - b.orden);
    return {
      id: libro.id, sku: variante?.sku ?? null, nombre: libro.nombre, categoria: libro.categoria, descripcion: libro.descripcion, estado: libro.estado,
      autor: libro.autor, publico_recomendado: libro.publico_recomendado, paginas_muestra: libro.paginas_muestra,
      formato: libro.formato, amazon_url: libro.amazon_url, venta_directa: libro.venta_directa,
      precio: variante ? (variante.promocion ?? variante.precio) : null,
      portada: fotos[0] ? `/api/fotos/${fotos[0].id}` : null,
    };
  });
});
