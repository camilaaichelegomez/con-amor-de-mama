/**
 * Calcula embeddings del corpus científico (content/corpus/cientifico.json)
 * y guarda data/index-cientifico.json.
 *
 * En paralelo (con límite) y con reintentos ante límite de cuota.
 * Uso:  npm run indexar-corpus
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const IN = path.join(ROOT, "content", "corpus", "cientifico.json");
const OUT = path.join(ROOT, "data", "index-cientifico.json");
const EMBED_MODEL = "gemini-embedding-001";
const DIM = 768; // dimensión reducida: índice más liviano
const CONCURRENCIA = 4;

function cargarEnv() {
  const envPath = path.join(ROOT, ".env.local");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
    }
  }
}
cargarEnv();
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) {
  console.error("✗ Falta GEMINI_API_KEY en .env.local");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function embed(texto, intento = 0) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:embedContent?key=${KEY}`;
  const body = {
    model: `models/${EMBED_MODEL}`,
    content: { parts: [{ text: texto }] },
    taskType: "RETRIEVAL_DOCUMENT",
    outputDimensionality: DIM,
  };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 429 || res.status === 503 || res.status >= 500) {
      throw new Error(`HTTP ${res.status}`);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 150)}`);
    const data = await res.json();
    return data.embedding.values;
  } catch (e) {
    // Reintenta ante errores de red (fetch failed) o límites transitorios.
    if (intento >= 7) throw e;
    const espera = 1500 * (intento + 1) + Math.floor(intento * 400);
    await sleep(espera);
    return embed(texto, intento + 1);
  }
}

async function main() {
  if (!fs.existsSync(IN)) {
    console.error("✗ No existe el corpus. Corre antes: npm run fuentes");
    process.exit(1);
  }
  const corpus = JSON.parse(fs.readFileSync(IN, "utf-8"));
  console.log(`Generando embeddings (${DIM}d) de ${corpus.length} artículos, ${CONCURRENCIA} en paralelo...\n`);

  const registros = new Array(corpus.length);
  let hechos = 0;
  let fallos = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < corpus.length) {
      const i = cursor++;
      const a = corpus[i];
      const texto = `Tema: ${a.tema}. ${a.titulo}. ${a.abstract}`.slice(0, 4000);
      try {
        const embedding = await embed(texto);
        registros[i] = {
          id: a.id,
          titulo: a.titulo,
          tema: a.tema,
          url: a.url,
          anio: a.anio,
          revista: a.revista,
          abstract: a.abstract.slice(0, 700),
          embedding,
        };
      } catch (e) {
        fallos++;
        if (fallos <= 5) console.warn(`  ⚠ falló #${i}: ${e.message}`);
      }
      hechos++;
      if (hechos % 50 === 0) console.log(`  ${hechos}/${corpus.length}...`);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCIA }, worker));

  const limpios = registros.filter(Boolean);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    JSON.stringify({ modelo: EMBED_MODEL, dim: DIM, generado: new Date().toISOString(), registros: limpios }, null, 0)
  );
  const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
  console.log(`\n✓ Índice científico: ${limpios.length} artículos (${fallos} fallos) · ${mb} MB en data/index-cientifico.json`);
}

main().catch((e) => {
  console.error("✗ Error:", e);
  process.exit(1);
});
