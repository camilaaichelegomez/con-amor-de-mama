export interface Variante {
  sku: string;
  nombre: string;
  precio: number;
  promocion: number | null;
  activa: boolean;
  disponible: number;
  reservado: number;
  vendido: number;
  minimo: number;
}
export interface Producto {
  id: string;
  tipo: "producto" | "libro";
  categoria: string;
  nombre: string;
  descripcion: string;
  autor: string;
  publico_recomendado: string;
  paginas_muestra: string[];
  formato: string;
  amazon_url: string;
  venta_directa: boolean;
  estado: "borrador" | "activo" | "inactivo" | "archivado";
  actualizado: string;
  variantes: Variante[];
  fotos: {id:string}[];
}
export interface Categoria {slug:string;nombre:string}
export interface Movimiento {
 id:number; sku:string; tipo:string; canal:string; motivo:string; creado:string;
 disponible:number; reservado:number; vendido:number;
}
export interface Reserva {
 referencia:string; estado:string; stock_estado:string; vence:string;
 conciliado:string|null; nota_conciliacion:string|null;
}
export interface Panel {
  resumen: Record<"activos"|"disponibles"|"reservadas"|"vendidas"|"pendientes"|"pagados"|"ventas"|"alertas",number>;
  productos: Producto[];
  categorias: Categoria[];
  movimientos: Movimiento[];
  reservas: Reserva[];
  despacho: number;
  campania: string;
  promocionActiva: boolean;
  mensajePromocional: string;
  productosDestacados: string[];
}
export const API = "/api/admin/tienda";
export const campo = "min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-base focus:border-pink-dark focus:outline-none disabled:opacity-60";
export const tarjeta = "min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5";
export const boton = "btn-secondary min-h-11 !px-3 !py-2";
export const ESTADOS = { borrador:"Borrador",activo:"Activo",inactivo:"Inactivo",archivado:"Archivado" } as const;
export const CANALES = { tienda:"Tienda",instagram:"Instagram",facebook:"Facebook",mercado_libre:"Mercado Libre",otro:"Otro" } as const;
export const TIPOS = {
 ajuste:"Ajuste",agotado:"Marcar agotado",venta_externa:"Venta externa",
 reserva:"Reserva",pago:"Pago",liberacion:"Liberación",pago_tardio:"Pago tardío",
} as const;
export const fechaLocal = new Intl.DateTimeFormat("es-CL", {dateStyle:"short",timeStyle:"short",timeZone:"America/Santiago"});
export type Ejecutar = (datos: Record<string,unknown>, mensaje: string) => Promise<Record<string,unknown> | null>;

export async function respuesta(response: Response) {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "No pudimos completar la operación.");
  return data;
}
