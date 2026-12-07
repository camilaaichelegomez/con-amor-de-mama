import { fichaComercial, PRECIO_COLUMPIO } from "./producto";
import { cargarCatalogo, precioColumpios } from "./catalogo-servidor";

const CONSULTA_COMERCIAL = /\b(precio|cu[eé]nt[oa] (?:cuesta|vale|sale)|cu[aá]nt[oa] (?:cuesta|vale|sale|cobran)|costo|despach[oa]s?|env[ií]os?|entregas?|pesos chilenos|comprar|compr[oa]|mercado\s*pago|anclaje de techo|qu[eé] incluye)\b/i;

export async function respuestaComercial(pregunta: string) {
  if (!CONSULTA_COMERCIAL.test(pregunta)) return null;
  const catalogo = await cargarCatalogo();
  return fichaComercial(precioColumpios(catalogo, PRECIO_COLUMPIO),catalogo?.despacho) + " El total de compra se confirma según tu comuna antes de ir a Mercado Pago.";
}
