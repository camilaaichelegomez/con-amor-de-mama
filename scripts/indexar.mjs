/**
 * Genera el índice de búsqueda (embeddings) para la asistente.
 *
 * Lee los artículos de content/articulos/*.md, los divide en fragmentos,
 * calcula sus embeddings con Gemini y guarda data/index.json.
 *
 * Uso:  npm run indexar
 */
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const ROOT = process.cwd();
const ARTICULOS_DIR = path.join(ROOT, "content", "articulos");
const OUT = path.join(ROOT, "data", "index.json");
const EMBED_MODEL = "gemini-embedding-001";
const DIM = 768; // misma dimensión que el corpus científico

// ── Cargar GEMINI_API_KEY desde .env.local ──────────────────────────────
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

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("✗ Falta GEMINI_API_KEY en .env.local");
  process.exit(1);
}


// ── Dividir un artículo en fragmentos por secciones (##) ─────────────────
function fragmentar(titulo, contenido) {
  const fragmentos = [];
  const secciones = contenido.split(/\n(?=## )/);
  for (const sec of secciones) {
    const texto = sec.trim();
    if (texto.length < 40) continue;
    const heading = (texto.match(/^##\s+(.*)/) || [])[1] || "";
    // Cada fragmento lleva el título del artículo como contexto.
    fragmentos.push({
      heading,
      texto: `Artículo: ${titulo}\n${texto}`,
    });
  }
  return fragmentos;
}

async function embed(texto, intento = 0) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:embedContent?key=${apiKey}`;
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
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.embedding.values;
  } catch (e) {
    // Backoff progresivo: ante 429 (límite de cuota) espera cada vez más,
    // hasta ~30s, por si es un límite por minuto que se libera solo.
    if (intento >= 8) throw e;
    const espera = Math.min(30000, 2000 * Math.pow(1.8, intento));
    await new Promise((r) => setTimeout(r, espera));
    return embed(texto, intento + 1);
  }
}

async function main() {
  if (!fs.existsSync(ARTICULOS_DIR)) {
    console.error("✗ No existe la carpeta content/articulos");
    process.exit(1);
  }

  const archivos = fs.readdirSync(ARTICULOS_DIR).filter((f) => f.endsWith(".md"));
  const registros = [];

  for (const archivo of archivos) {
    const raw = fs.readFileSync(path.join(ARTICULOS_DIR, archivo), "utf-8");
    const { data, content } = matter(raw);
    const slug = data.slug ?? archivo.replace(/\.md$/, "");
    const titulo = data.titulo ?? slug;
    const fragmentos = fragmentar(titulo, content);

    console.log(`• ${titulo} → ${fragmentos.length} fragmentos`);

    for (const frag of fragmentos) {
      const vector = await embed(frag.texto);
      registros.push({
        slug,
        titulo,
        heading: frag.heading,
        texto: frag.texto,
        embedding: vector,
      });
    }
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    JSON.stringify({ modelo: EMBED_MODEL, generado: new Date().toISOString(), registros }, null, 0)
  );
  console.log(`\n✓ Índice guardado: ${registros.length} fragmentos en data/index.json`);
}

main().catch((e) => {
  console.error("✗ Error generando el índice:", e);
  process.exit(1);
});
