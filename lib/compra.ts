import { MONEDA } from "./producto";

export const MAX_UNIDADES = 20;
export const PATRON_SKU = /^[a-z0-9][a-z0-9-]{0,79}$/;
export interface ItemCarrito { sku: string; cantidad: number }

export interface Cotizacion {
  subtotal: number;
  despacho: number;
  total: number;
  moneda: typeof MONEDA;
}

export function leerCarrito(valor: unknown): ItemCarrito[] | null {
  if (!Array.isArray(valor) || !valor.length || valor.length > MAX_UNIDADES) return null;
  const items: ItemCarrito[] = [];
  const vistos = new Set<string>();
  for (const item of valor) {
    if (!item || typeof item.sku !== "string" || vistos.has(item.sku) || !PATRON_SKU.test(item.sku)
      || !Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > MAX_UNIDADES) return null;
    vistos.add(item.sku);
    items.push({ sku: item.sku, cantidad: item.cantidad });
  }
  return cantidadTotal(items) <= MAX_UNIDADES ? items : null;
}

export function cantidadTotal(items: ItemCarrito[]) {
  return items.reduce((total, item) => total + item.cantidad, 0);
}

export function esLaUnion(comuna: string) {
  return comuna.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase() === "la union";
}
