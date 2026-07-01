/**
 * Embeddings locales con multilingual-e5-small (sin API, sin cuota).
 * La primera vez descarga el modelo (~85 MB) y lo cachea en ~/.cache/huggingface.
 * Las siguientes ejecuciones lo leen directo del cache — instantáneo.
 *
 * Dimensión de salida: 384
 * Prefijos E5: "passage:" para documentos, "query:" para consultas.
 */
import { pipeline } from "@huggingface/transformers";

const MODEL = "Xenova/multilingual-e5-small";
let _pipe = null;

async function getPipe() {
  if (!_pipe) {
    console.log("  [embed] cargando modelo local (primera vez: ~85 MB)...");
    _pipe = await pipeline("feature-extraction", MODEL, { dtype: "fp32" });
    console.log("  [embed] modelo listo.");
  }
  return _pipe;
}

export async function embedDocumento(texto) {
  const pipe = await getPipe();
  const out = await pipe(`passage: ${texto}`, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

export async function embedConsulta(texto) {
  const pipe = await getPipe();
  const out = await pipe(`query: ${texto}`, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}
