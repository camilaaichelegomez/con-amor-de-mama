import fs from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const EMBED_MODEL = "gemini-embedding-001";
const DIM = 768;

// Cliente Supabase (opcional). Si está configurado, la ciencia se busca ahí
// (escala a decenas de miles); si no, se usa el índice local.
let sb: SupabaseClient | null | undefined;
function supa(): SupabaseClient | null {
  if (sb !== undefined) return sb;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY;
  sb = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return sb;
}

// ── Índice de artículos propios (curados) ───────────────────────────────
interface RegArticulo {
  slug: string;
  titulo: string;
  heading: string;
  texto: string;
  embedding: number[];
}
// ── Índice científico (Europe PMC) ──────────────────────────────────────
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
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
}

async function embedQuery(
  pregunta: string,
  apiKey: string,
  intento = 0
): Promise<number[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:embedContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: `models/${EMBED_MODEL}`,
      content: { parts: [{ text: pregunta }] },
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: DIM,
    }),
  });
  if (!res.ok) {
    // Reintenta ante límite por minuto (429) o errores transitorios del servidor.
    if ((res.status === 429 || res.status >= 500) && intento < 3) {
      await new Promise((r) => setTimeout(r, 900 * (intento + 1)));
      return embedQuery(pregunta, apiKey, intento + 1);
    }
    throw new Error(`embedQuery HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.embedding.values;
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

/**
 * Recupera los fragmentos más relevantes de los artículos propios y del
 * corpus científico para una pregunta.
 */
export async function buscarContexto(
  pregunta: string,
  apiKey: string,
  kArticulos = 3,
  kCiencia = 4
): Promise<Contexto> {
  if (!cacheArt) cacheArt = cargar<RegArticulo>("index.json");

  const qv = await embedQuery(pregunta, apiKey);

  const articulos: FuenteArticulo[] = cacheArt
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
    // Búsqueda en Supabase (pgvector) — escala a decenas de miles.
    const { data, error } = await cliente.rpc("buscar_maternidad", {
      query_embedding: qv,
      match_count: kCiencia,
    });
    if (error) throw new Error(`Supabase rpc: ${error.message}`);
    ciencia = (data || []).map(
      (r: {
        titulo: string;
        url: string;
        anio: string;
        revista: string;
        abstract: string;
        similarity: number;
      }) => ({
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
    // Respaldo: índice local.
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
