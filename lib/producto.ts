export const PRECIO_COLUMPIO = 36_900;
export const DESPACHO_NACIONAL = 4_000;
export const MONEDA = "CLP";

export function formatoCLP(monto: number) {
  return "$" + new Intl.NumberFormat("es-CL", { useGrouping: "always" }).format(monto);
}

export function textoDespacho(despacho = DESPACHO_NACIONAL) {
  return "Despacho nacional de una unidad por " + formatoCLP(despacho) + ". Entrega a domicilio GRATIS en La Unión. El anclaje de techo no está incluido.";
}

export const TEXTO_DESPACHO = textoDespacho();

export const PRODUCTO = {
  nombre: "Columpio infantil ergonómico tipo sillón",
  confeccion: "Confeccionado artesanalmente en Chile.",
  materiales: "Completamente acolchado, con base flexible y sin asiento rígido.",
  incluye: "Incluye un cojín de respaldo y dos cuerdas de cuatro metros cada una.",
  anclaje: "El anclaje de techo no está incluido.",
  edad: "Desde aproximadamente los seis meses, cuando el bebé pueda mantenerse sentado sin apoyo.",
  uso: "Úsalo bajo supervisión directa de un adulto. No está diseñado para dormir.",
};

export function fichaComercial(precio = PRECIO_COLUMPIO, despacho = DESPACHO_NACIONAL) {
  return [
    PRODUCTO.nombre + " · Desde " + formatoCLP(precio) + " CLP.",
    textoDespacho(despacho),
    PRODUCTO.confeccion, PRODUCTO.materiales, PRODUCTO.incluye,
    PRODUCTO.anclaje, PRODUCTO.edad, PRODUCTO.uso,
  ].join(" ");
}

export const FICHA_COMERCIAL = fichaComercial();
