import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const ARTICULOS_DIR = path.join(process.cwd(), "content", "articulos");

const FOTOS = [
  "/fotos/IMG_20240724_102350_696.jpg",
  "/fotos/IMG_20240724_102350_840.jpg",
  "/fotos/IMG_20240724_102350_897.jpg",
  "/fotos/IMG_20240724_102350_802.jpg",
];

export interface ArticuloMeta {
  slug: string;
  titulo: string;
  categoria: string;
  resumen: string;
  emoji: string;
  color: string;
  fecha: string;
  fechaLegible: string;
  lecturaMin: number;
  imagen: string;
}

export interface Articulo extends ArticuloMeta {
  contenido: string; // markdown crudo
  html: string;      // markdown renderizado
}

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  if (!anio || !mes || !dia) return "";
  return `${dia} de ${MESES[mes - 1]}, ${anio}`;
}

function minutosLectura(texto: string): number {
  const palabras = texto.trim().split(/\s+/).length;
  return Math.max(1, Math.round(palabras / 200));
}

function leerArchivo(file: string): Articulo {
  const raw = fs.readFileSync(path.join(ARTICULOS_DIR, file), "utf-8");
  const { data, content } = matter(raw);
  const slug = data.slug ?? file.replace(/\.md$/, "");
  // YAML parsea fechas sin comillas como Date
  const fecha =
    data.fecha instanceof Date
      ? data.fecha.toISOString().slice(0, 10)
      : (data.fecha ?? "");
  return {
    slug,
    titulo: data.titulo ?? "Sin título",
    categoria: data.categoria ?? "Crianza",
    resumen: data.resumen ?? "",
    emoji: data.emoji ?? "🤍",
    color: data.color ?? "linear-gradient(135deg,#efe6d9,#d9a7a0)",
    fecha,
    fechaLegible: formatearFecha(fecha),
    lecturaMin: minutosLectura(content),
    imagen: FOTOS[hashSlug(slug) % FOTOS.length],
    contenido: content,
    html: marked.parse(content, { async: false }) as string,
  };
}

export function getArticulos(): ArticuloMeta[] {
  if (!fs.existsSync(ARTICULOS_DIR)) return [];
  return fs
    .readdirSync(ARTICULOS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => leerArchivo(f))
    .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
    .map(({ contenido: _c, html: _h, ...meta }) => meta);
}

export function getArticulo(slug: string): Articulo | null {
  if (!fs.existsSync(ARTICULOS_DIR)) return null;
  const file = fs
    .readdirSync(ARTICULOS_DIR)
    .find((f) => f === `${slug}.md` || leerArchivo(f).slug === slug);
  return file ? leerArchivo(file) : null;
}
