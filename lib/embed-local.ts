/**
 * Embeddings locales para el API route de Next.js.
 * Usa el mismo modelo que los scripts de indexado → los vectores son comparables.
 * En Vercel, el modelo se descarga a /tmp/hf_cache y persiste entre invocaciones
 * de la misma instancia Lambda.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pipeline, env } = require("@huggingface/transformers");

const MODEL = "Xenova/multilingual-e5-small";

// En Vercel usar /tmp como caché (512 MB disponibles, persiste en la instancia)
if (process.env.VERCEL) {
  env.cacheDir = "/tmp/hf_cache";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _pipe: any = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getPipe(): Promise<any> {
  if (!_pipe) {
    _pipe = await pipeline("feature-extraction", MODEL, { dtype: "fp32" });
  }
  return _pipe;
}

/** Embedding para una consulta del usuario */
export async function embedConsulta(texto: string): Promise<number[]> {
  const pipe = await getPipe();
  const out = await pipe(`query: ${texto}`, { pooling: "mean", normalize: true });
  return Array.from(out.data as Float32Array);
}
