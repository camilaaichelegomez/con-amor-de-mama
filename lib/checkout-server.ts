import { cotizarCompra, type ItemCarrito } from "@/lib/compra";

export const MENSAJE_DESPACHO_PENDIENTE =
  "Para despachar varias unidades fuera de La Unión, consulta el costo por WhatsApp antes de pagar.";

export function cotizarEnServidor(items: ItemCarrito[], comuna: string) {
  const modo = process.env.DESPACHO_MULTIPLE;
  return cotizarCompra(items, comuna, modo === "pedido" || modo === "unidad" ? modo : undefined);
}

export function esTexto(val: unknown, max: number): val is string {
  return typeof val === "string" && val.trim().length > 0 && val.trim().length <= max;
}

export function origenCheckout(url: string) {
  const local = new URL(url);
  if (["localhost", "127.0.0.1", "[::1]"].includes(local.hostname) && process.env.VERCEL !== "1") return local.origin;
  const configurado = process.env.TIENDA_ORIGEN;
  if (!configurado) return null;
  const origen = new URL(configurado);
  return origen.protocol === "https:" && !origen.username && !origen.password ? origen.origin : null;
}
