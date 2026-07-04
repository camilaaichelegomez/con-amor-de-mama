export const PRECIO_COLUMPIO = 36990;

export const NOMBRES_DISENO = [
  "Elefantes Mezclilla",
  "Elefantes Rosa",
  "Elefantes Verde",
  "Estrellas Café",
  "Estrellas Turquesa",
  "Nubes Gris",
  "Nubes Rosa",
  "Perritos Azul",
  "Perritos Mezclilla",
  "Sandía",
  "Unicornio Rosa",
  "Unicornio Verde",
] as const;

export type NombreDiseno = (typeof NOMBRES_DISENO)[number];
