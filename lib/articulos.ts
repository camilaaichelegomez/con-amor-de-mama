import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const ARTICULOS_DIR = path.join(process.cwd(), "content", "articulos");

export interface ArticuloMeta {
  slug: string;
  titulo: string;
  categoria: string;
  resumen: string;
  emoji: string;
  color: string;
  fecha: string;
}

export interface Articulo extends ArticuloMeta {
  contenido: string; // markdown crudo
  html: string;      // markdown renderizado
}

function leerArchivo(file: string): Articulo {
  const raw = fs.readFileSync(path.join(ARTICULOS_DIR, file), "utf-8");
  const { data, content } = matter(raw);
  return {
    slug: data.slug ?? file.replace(/\.md$/, ""),
    titulo: data.titulo ?? "Sin título",
    categoria: data.categoria ?? "Crianza",
    resumen: data.resumen ?? "",
    emoji: data.emoji ?? "🤍",
    color: data.color ?? "linear-gradient(135deg,#efe6d9,#d9a7a0)",
    fecha: data.fecha ?? "",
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
