/**
 * Calcula embeddings del corpus científico (content/corpus/cientifico.json)
 * y guarda data/index-cientifico.json.
 *
 * REANUDABLE: al re-ejecutar, salta los artículos ya indexados y continúa
 * desde donde quedó. Usa el modelo LOCAL (sin API, sin cuota).
 *
 * Uso: npm run indexar-corpus
 */
import fs from "fs";
import path from "path";
import { embedDocumento } from "./embed-local.mjs";

const ROOT = process.cwd();
const IN  = path.join(ROOT, "content", "corpus", "cientifico.json");
const OUT = path.join(ROOT, "data", "index-cientifico.json");
const CONCURRENCIA = 4;

async function main() {
  if (!fs.existsSync(IN)) {
    console.error("✗ No existe el corpus. Corre antes: npm run fuentes");
    process.exit(1);
  }
  const corpus = JSON.parse(fs.readFileSync(IN, "utf-8"));

  // Cargar índice existente y construir mapa id → registro
  const yaIndexados = new Map();
  if (fs.existsSync(OUT)) {
    const raw = JSON.parse(fs.readFileSync(OUT, "utf-8"));
    const existentes = Array.isArray(raw) ? raw : (raw.registros || []);
    for (const r of existentes) yaIndexados.set(r.id, r);
    console.log(`Índice existente: ${yaIndexados.size} registros cargados.`);
  }

  const pendientes = corpus.filter((a) => !yaIndexados.has(a.id));
  console.log(`Total corpus: ${corpus.length} | Ya indexados: ${yaIndexados.size} | Pendientes: ${pendientes.length}\n`);

  if (pendientes.length === 0) {
    console.log("✓ Todo el corpus ya está indexado.");
    return;
  }

  let nuevos = 0;
  let fallos = 0;
  let cursor = 0;

  function guardar() {
    const todos = [...yaIndexados.values()];
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(
      OUT,
      JSON.stringify({ modelo: "multilingual-e5-small", dim: 384, generado: new Date().toISOString(), registros: todos }, null, 0)
    );
  }

  async function worker() {
    while (cursor < pendientes.length) {
      const i = cursor++;
      const a = pendientes[i];
      const texto = `Tema: ${a.tema}. ${a.titulo}. ${a.abstract}`.slice(0, 4000);
      try {
        const embedding = await embedDocumento(texto);
        yaIndexados.set(a.id, {
          id: a.id,
          titulo: a.titulo,
          tema: a.tema,
          url: a.url,
          anio: a.anio,
          revista: a.revista,
          abstract: a.abstract.slice(0, 700),
          embedding,
        });
        nuevos++;
        if (nuevos % 50 === 0) {
          console.log(`  ${nuevos}/${pendientes.length} nuevos (total índice: ${yaIndexados.size})`);
          guardar(); // checkpoint cada 50
        }
      } catch (e) {
        fallos++;
        if (fallos <= 5) console.warn(`  ⚠ saltado "${a.id}": ${e.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCIA }, worker));

  guardar();
  const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
  console.log(`\n✓ Nuevos indexados: ${nuevos} (${fallos} fallos) · Total índice: ${yaIndexados.size} · ${mb} MB`);
  if (pendientes.length - fallos === nuevos) {
    console.log("🎉 ¡Corpus completo! Ahora corre: npm run subir-indice");
  }
}

main().catch((e) => { console.error("✗ Error:", e); process.exit(1); });
