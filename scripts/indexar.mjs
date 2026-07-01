/**
 * Genera el índice de búsqueda (embeddings) para los artículos curados.
 *
 * Lee los artículos de content/articulos/*.md, los divide en fragmentos,
 * calcula sus embeddings con el modelo LOCAL (sin API, sin cuota) y guarda
 * data/index.json.
 *
 * Uso:  npm run indexar
 */
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { embedDocumento } from "./embed-local.mjs";

const ROOT = process.cwd();
const ARTICULOS_DIR = path.join(ROOT, "content", "articulos");
const OUT = path.join(ROOT, "data", "index.json");

function fragmentar(titulo, contenido) {
  const fragmentos = [];
  const secciones = contenido.split(/\n(?=## )/);
  for (const sec of secciones) {
    const texto = sec.trim();
    if (texto.length < 40) continue;
    const heading = (texto.match(/^##\s+(.*)/) || [])[1] || "";
    fragmentos.push({ heading, texto: `Artículo: ${titulo}\n${texto}` });
  }
  return fragmentos;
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
      const embedding = await embedDocumento(frag.texto);
      registros.push({ slug, titulo, heading: frag.heading, texto: frag.texto, embedding });
    }
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    JSON.stringify({ modelo: "multilingual-e5-small", dim: 384, generado: new Date().toISOString(), registros }, null, 0)
  );
  console.log(`\n✓ Índice guardado: ${registros.length} fragmentos en data/index.json`);
}

main().catch((e) => { console.error("✗ Error:", e); process.exit(1); });
