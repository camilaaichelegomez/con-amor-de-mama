import fs from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { embedConsulta } from "./embed-local";

const DIM = 384; // multilingual-e5-small

// Variables de entorno pegadas manualmente a veces traen un BOM invisible
// (U+FEFF) al inicio, lo que rompe los headers HTTP del cliente de Supabase
// con un error críptico. Lo limpiamos siempre, por si vuelve a pasar.
function limpiar(v: string | undefined): string | undefined {
  return v?.replace(/^﻿/, "").trim() || undefined;
}

let sb: SupabaseClient | null | undefined;
function supa(): SupabaseClient | null {
  if (sb !== undefined) return sb;
  const url = limpiar(process.env.SUPABASE_URL);
  const key = limpiar(process.env.SUPABASE_ANON_KEY) || limpiar(process.env.SUPABASE_SERVICE_KEY);
  sb = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return sb;
}

interface RegArticulo {
  slug: string;
  titulo: string;
  heading: string;
  texto: string;
  embedding: number[];
}
interface RegCiencia {
  id: string;
  titulo: string;
  tema: string;
  url: string;
  anio: string;
  revista: string;
  abstract: string;
  embedding: number[];
}

let cacheArt: RegArticulo[] | null = null;
let cacheSci: RegCiencia[] | null = null;

function cargar<T>(file: string): T[] {
  const p = path.join(process.cwd(), "data", file);
  if (!fs.existsSync(p)) return [];
  const json = JSON.parse(fs.readFileSync(p, "utf-8"));
  return (json.registros || []) as T[];
}

function coseno(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
}

export interface FuenteArticulo {
  tipo: "articulo";
  titulo: string;
  slug: string;
  texto: string;
  score: number;
}
export interface FuenteCiencia {
  tipo: "ciencia";
  titulo: string;
  url: string;
  anio: string;
  revista: string;
  texto: string;
  score: number;
}
export interface Contexto {
  articulos: FuenteArticulo[];
  ciencia: FuenteCiencia[];
}

export async function buscarContexto(
  pregunta: string,
  kArticulos = 3,
  kCiencia = 4
): Promise<Contexto> {
  if (!cacheArt) cacheArt = cargar<RegArticulo>("index.json");

  const qv = await embedConsulta(pregunta);

  // El índice histórico del artículo de producto conserva condiciones comerciales reemplazadas.
  const articulos: FuenteArticulo[] = cacheArt
    .filter((registro) => registro.slug !== "beneficios-columpio-ergonomico")
    .map((r) => ({
      tipo: "articulo" as const,
      titulo: r.titulo,
      slug: r.slug,
      texto: r.texto,
      score: coseno(qv, r.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, kArticulos);

  let ciencia: FuenteCiencia[];
  const cliente = supa();
  if (cliente) {
    const { data, error } = await cliente.rpc("buscar_maternidad", {
      query_embedding: qv,
      match_count: kCiencia,
    });
    if (error) throw new Error(`Supabase rpc: ${error.message}`);
    ciencia = (data || []).map(
      (r: { titulo: string; url: string; anio: string; revista: string; abstract: string; similarity: number }) => ({
        tipo: "ciencia" as const,
        titulo: r.titulo,
        url: r.url,
        anio: r.anio,
        revista: r.revista,
        texto: r.abstract,
        score: r.similarity,
      })
    );
  } else {
    if (!cacheSci) cacheSci = cargar<RegCiencia>("index-cientifico.json");
    ciencia = cacheSci
      .map((r) => ({
        tipo: "ciencia" as const,
        titulo: r.titulo,
        url: r.url,
        anio: r.anio,
        revista: r.revista,
        texto: r.abstract,
        score: coseno(qv, r.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, kCiencia);
  }

  return { articulos, ciencia };
}
