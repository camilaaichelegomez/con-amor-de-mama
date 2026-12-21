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

export const CATALOGO: readonly ProductoCatalogo[] = disenos.map(
  ({ sku, nombre, fotos }) => columpio(sku, nombre, fotos)
);

export function productoPorSku(sku: string) {
  return CATALOGO.find((producto) => producto.sku === sku);
}

export const CATALOGO_ARCHIVADO: readonly ProductoCatalogo[] = [
  columpio("elefantes-mezclilla", "Elefantes Mezclilla", ["/tonos/elefantesmezclilla.jpg", "/tonos/elefantesmezclilla2.jpg"]),
  columpio("elefantes-rosa", "Elefantes Rosa", ["/tonos/elefantesrosado.jpg", "/tonos/elefantesrosado2.jpg"]),
  columpio("elefantes-verde", "Elefantes Verde", ["/tonos/elfantesverde.jpg", "/tonos/elfantesverde2.jpg"]),
  columpio("estrellas-cafe", "Estrellas Café", ["/tonos/estrellascafe.jpg", "/tonos/estrellascafe2.jpg"]),
  columpio("estrellas-turquesa", "Estrellas Turquesa", ["/tonos/estrellasturquesa.jpg", "/tonos/estrellasturquesa2.jpg"]),
  columpio("nubes-gris", "Nubes Gris", ["/tonos/nubes.jpg", "/tonos/nubes2.jpg"]),
  columpio("nubes-rosa", "Nubes Rosa", ["/tonos/nubesrosada.jpg", "/tonos/nubesrosada2.jpg"]),
  columpio("perritos-azul", "Perritos Azul", ["/tonos/perritosazul.jpg", "/tonos/perritosazul2.jpg"]),
  columpio("perritos-mezclilla", "Perritos Mezclilla", ["/tonos/perritosmezclilla.jpg", "/tonos/perritosmezclilla2.jpg"]),
  columpio("sandia", "Sandía", ["/tonos/sandia.jpg", "/tonos/sandia2.jpg"]),
  columpio("unicornio-rosa", "Unicornio Rosa", ["/tonos/unicorniorosado.jpg", "/tonos/unicorniorosado2.jpg"]),
  columpio("unicornio-verde", "Unicornio Verde", ["/tonos/unicornioverde.jpg", "/tonos/unicornioverde2.jpg"]),
];
