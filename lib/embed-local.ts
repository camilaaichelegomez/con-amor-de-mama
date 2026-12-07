/**
 * Embeddings locales para el API route de Next.js.
 * Usa el mismo modelo que los scripts de indexado → los vectores son comparables.
 * En Vercel, el modelo se descarga a /tmp/hf_cache y persiste entre invocaciones
 * de la misma instancia Lambda.
 */
const MODEL = "Xenova/multilingual-e5-small";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _pipe: any = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getPipe(): Promise<any> {
  if (!_pipe) {
    // Carga perezosa: si el paquete o el modelo fallan al cargar en el
    // entorno serverless, que el error llegue como excepción normal al
    // route handler (y su try/catch), en vez de tumbar el módulo entero
    // al importarlo (lo que Next.js muestra como su página 500 genérica).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { pipeline, env } = require("@huggingface/transformers");
    if (process.env.VERCEL) {
      env.cacheDir = "/tmp/hf_cache";
    }
    _pipe = await pipeline("feature-extraction", MODEL, { dtype: "q8" });
  }
  return _pipe;
}

/** Embedding para una consulta del usuario */
export async function embedConsulta(texto: string): Promise<number[]> {
  const pipe = await getPipe();
  const out = await pipe(`query: ${texto}`, { pooling: "mean", normalize: true });
  return Array.from(out.data as Float32Array);
}
