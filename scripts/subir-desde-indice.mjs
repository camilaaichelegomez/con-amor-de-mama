/**
 * Sube a Supabase los embeddings ya calculados en data/index-cientifico.json.
 * NO llama a la API de Gemini → no consume cuota.
 *
 * Uso: npm run subir-indice
 */
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();
const IN = path.join(ROOT, "data", "index-cientifico.json");
const LOTE = 50;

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

const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_KEY;
if (!SB_URL || !SB_KEY) {
  console.error("✗ Faltan SUPABASE_URL y/o SUPABASE_SERVICE_KEY en .env.local");
  process.exit(1);
}

const supabase = createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });

async function refsExistentes() {
  const set = new Set();
  let desde = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("articulos_maternidad")
      .select("ref")
      .range(desde, desde + 999);
    if (error) throw new Error(`Supabase select: ${error.message}`);
    if (!data || data.length === 0) break;
    for (const r of data) set.add(r.ref);
    if (data.length < 1000) break;
    desde += 1000;
  }
  return set;
}

async function main() {
  if (!fs.existsSync(IN)) {
    console.error("✗ No existe data/index-cientifico.json. Corre antes: npm run indexar-corpus");
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(IN, "utf-8"));
  const registros = Array.isArray(raw) ? raw : (raw.registros || []);
  console.log(`Índice: ${registros.length} registros. Consultando lo ya subido...`);

  const yaSubidos = await refsExistentes();
  const pendientes = registros.filter((r) => !yaSubidos.has(r.id));
  console.log(`Ya en Supabase: ${yaSubidos.size}. Pendientes: ${pendientes.length}\n`);

  if (pendientes.length === 0) {
    console.log("✓ Todo ya está en Supabase.");
    return;
  }

  let subidos = 0;
  for (let i = 0; i < pendientes.length; i += LOTE) {
    const lote = pendientes.slice(i, i + LOTE).map((r) => ({
      ref: r.id,
      titulo: r.titulo,
      abstract: (r.abstract || "").slice(0, 1500),
      tema: r.tema || "",
      anio: String(r.anio || ""),
      revista: r.revista || "",
      autores: "",
      doi: "",
      url: r.url || "",
      embedding: r.embedding,
    }));

    const { error } = await supabase
      .from("articulos_maternidad")
      .upsert(lote, { onConflict: "ref" });

    if (error) {
      console.error(`✗ Error en lote ${i}: ${error.message}`);
      process.exit(1);
    }

    subidos += lote.length;
    console.log(`  ↑ ${subidos}/${pendientes.length} subidos`);
  }

  console.log(`\n✓ ¡Listo! ${subidos} registros subidos a Supabase.`);
}

main().catch((e) => {
  console.error("✗ Error:", e.message);
  process.exit(1);
});
