/**
 * Sube el corpus científico (content/corpus/cientifico.json) a Supabase:
 * genera el embedding de cada artículo e inserta en la tabla articulos_maternidad.
 *
 * REANUDABLE: omite los que ya están subidos (por su campo "ref"), así que
 * puedes correrlo cada día. Si se agota la cuota diaria gratis de Gemini,
 * se detiene con elegancia y reanudas mañana con el mismo comando.
 *
 * Requiere en .env.local:
 *   GEMINI_API_KEY=...
 *   SUPABASE_URL=https://xxxxx.supabase.co
 *   SUPABASE_SERVICE_KEY=...   (clave service_role, solo local)
 *
 * Uso:  npm run subir-supabase
 */
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();
const IN = path.join(ROOT, "content", "corpus", "cientifico.json");
const EMBED_MODEL = "gemini-embedding-001";
const DIM = 768;
const LOTE = 100;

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
const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_KEY;
if (!KEY || !SB_URL || !SB_KEY) {
  console.error("✗ Faltan variables en .env.local: GEMINI_API_KEY, SUPABASE_URL y/o SUPABASE_SERVICE_KEY");
  process.exit(1);
}

const supabase = createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CuotaDiariaError extends Error {}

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
    if (res.status === 429) {
      const txt = await res.text();
      // Cuota POR DÍA agotada → detener; cuota por minuto → reintentar.
      if (/per day|PerDay|daily/i.test(txt) && intento >= 4) throw new CuotaDiariaError();
      throw new Error("429");
    }
    if (!res.ok && res.status >= 500) throw new Error(`HTTP ${res.status}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
    const data = await res.json();
    return data.embedding.values;
  } catch (e) {
    if (e instanceof CuotaDiariaError) throw e;
    if (intento >= 7) throw e;
    await sleep(1500 * (intento + 1));
    return embed(texto, intento + 1);
  }
}

async function refsExistentes() {
  const set = new Set();
  let desde = 0;
  const paso = 1000;
  for (;;) {
    const { data, error } = await supabase
      .from("articulos_maternidad")
      .select("ref")
      .range(desde, desde + paso - 1);
    if (error) throw new Error(`Supabase select: ${error.message}`);
    if (!data || data.length === 0) break;
    for (const r of data) set.add(r.ref);
    if (data.length < paso) break;
    desde += paso;
  }
  return set;
}

async function main() {
  if (!fs.existsSync(IN)) {
    console.error("✗ No existe el corpus. Corre antes: npm run fuentes");
    process.exit(1);
  }
  const corpus = JSON.parse(fs.readFileSync(IN, "utf-8"));
  console.log(`Corpus: ${corpus.length} artículos. Consultando lo ya subido...`);
  const yaSubidos = await refsExistentes();
  const pendientes = corpus.filter((a) => !yaSubidos.has(a.id));
  console.log(`Ya en Supabase: ${yaSubidos.size}. Pendientes: ${pendientes.length}\n`);

  let buffer = [];
  let subidos = 0;
  let cuotaAgotada = false;

  async function flush() {
    if (buffer.length === 0) return;
    const { error } = await supabase
      .from("articulos_maternidad")
      .upsert(buffer, { onConflict: "ref" });
    if (error) throw new Error(`Supabase upsert: ${error.message}`);
    subidos += buffer.length;
    console.log(`  ↑ subidos ${subidos}/${pendientes.length}`);
    buffer = [];
  }

  for (const a of pendientes) {
    const texto = `Tema: ${a.tema}. ${a.titulo}. ${a.abstract}`.slice(0, 4000);
    let embedding;
    try {
      embedding = await embed(texto);
    } catch (e) {
      if (e instanceof CuotaDiariaError) {
        cuotaAgotada = true;
        break;
      }
      console.warn(`  ⚠ saltado (${a.id}): ${e.message}`);
      continue;
    }
    buffer.push({
      ref: a.id,
      tema: a.tema,
      titulo: a.titulo,
      abstract: a.abstract.slice(0, 1500),
      anio: String(a.anio || ""),
      revista: a.revista || "",
      autores: a.autores || "",
      doi: a.doi || "",
      url: a.url || "",
      embedding,
    });
    if (buffer.length >= LOTE) await flush();
  }
  await flush();

  console.log(`\n✓ Subidos en esta tanda: ${subidos}`);
  if (cuotaAgotada) {
    console.log("⏸  Se agotó la cuota diaria gratis de Gemini.");
    console.log("   Vuelve a correr 'npm run subir-supabase' mañana para continuar donde quedó.");
  } else {
    console.log("🎉 ¡Corpus completo subido a Supabase!");
  }
}

main().catch((e) => {
  console.error("✗ Error:", e.message);
  process.exit(1);
});
