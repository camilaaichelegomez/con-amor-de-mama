import { cargarCatalogo } from "@/lib/catalogo-servidor";
import { cantidadTotal, esLaUnion, type Cotizacion, type ItemCarrito } from "@/lib/compra";
import { MONEDA } from "@/lib/producto";

export const MENSAJE_DESPACHO_PENDIENTE =
  "Para despachar varias unidades fuera de La Unión, consulta el costo por WhatsApp antes de pagar.";

interface Linea extends ItemCarrito { nombre: string; precio: number }
type Resultado = { cotizacion: Cotizacion; lineas: Linea[] } | { error: string; status: number };

export async function cotizarEnServidor(items: ItemCarrito[], comuna: string): Promise<Resultado> {
  const local = esLaUnion(comuna);
  if (!local && cantidadTotal(items)>1) return { error: MENSAJE_DESPACHO_PENDIENTE, status: 409 };
  const catalogo = await cargarCatalogo();
  if (!catalogo) return { error: "El catálogo de compra no está disponible en este momento.", status: 503 };
  const lineas: Linea[] = [];
  for (const item of items) {
    const variante = catalogo.productos.find((producto) => producto.sku === item.sku);
    if (!variante) return { error: "Hay un producto que ya no está publicado. Revisa tu carrito.", status: 409 };
    lineas.push({ ...item, precio: variante.precio, nombre: variante.nombre });
  }
  lineas.sort((a, b) => a.sku.localeCompare(b.sku));
  const subtotal = lineas.reduce((monto, linea) => monto + linea.precio * linea.cantidad, 0);
  const despacho = local ? 0 : catalogo.despacho;
  return { cotizacion: { subtotal, despacho, total: subtotal + despacho, moneda: MONEDA }, lineas };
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
