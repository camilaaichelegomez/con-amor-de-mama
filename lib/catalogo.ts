import disenos from "../data/catalogo-navidad.json";
import { PRECIO_COLUMPIO, PRODUCTO } from "./producto";

export interface ProductoCatalogo {
  sku: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  fotos: readonly string[];
}

function columpio(sku: string, nombre: string, fotos: readonly string[] = []): ProductoCatalogo {
  return {
    sku, nombre, fotos,
    categoria: "columpios",
    descripcion: PRODUCTO.materiales,
    precio: PRECIO_COLUMPIO,
  };
}

function listarDisenos(archivados: boolean): ProductoCatalogo[] {
  return disenos
    .filter((diseno) => Boolean(diseno.archivado) === archivados)
    .map(({ sku, nombre, fotos, precio }) => ({
      ...columpio(sku, nombre, fotos),
      precio: precio ?? PRECIO_COLUMPIO,
    }));
}

export const CATALOGO: readonly ProductoCatalogo[] = listarDisenos(false);
export const CATALOGO_ARCHIVADO: readonly ProductoCatalogo[] = listarDisenos(true);

export function productoPorSku(sku: string) {
  return CATALOGO.find((producto) => producto.sku === sku);
}
