/**
 * Recolecta literatura científica de ACCESO ABIERTO sobre maternidad e infancia
 * desde Europe PMC (legal y gratuito) y la guarda en content/corpus/cientifico.json.
 *
 * Uso:  npm run fuentes            (usa el tope por defecto)
 *       MAX_POR_TEMA=200 npm run fuentes
 */
import fs from "fs";
import path from "path";

const OUT = path.join(process.cwd(), "content", "corpus", "cientifico.json");
const MAX_POR_TEMA = parseInt(process.env.MAX_POR_TEMA || "100", 10);
const PAGE = 100;
const BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";

// Temas de maternidad/infancia. query = términos en inglés (donde está la ciencia).
const TEMAS = [
  // Sueño
  { tema: "Sueño infantil", q: '(infant sleep OR safe sleep OR SIDS OR sudden infant death)' },
  { tema: "Colecho y descanso", q: '(co-sleeping OR bed-sharing OR room-sharing infant OR night waking infant)' },
  { tema: "Rutinas de sueño", q: '(infant sleep training OR sleep routine baby OR self-soothing infant)' },
  // Lactancia
  { tema: "Lactancia", q: '(breastfeeding OR human milk OR lactation OR breast milk)' },
  { tema: "Problemas de lactancia", q: '(mastitis OR low milk supply OR breastfeeding latch OR nipple pain breastfeeding)' },
  { tema: "Extracción y banco de leche", q: '(breast milk expression OR human milk bank OR milk storage breastfeeding)' },
  { tema: "Fórmula y alimentación mixta", q: '(infant formula feeding OR mixed feeding infant OR bottle feeding)' },
  // Llanto / cólicos
  { tema: "Cólicos y llanto", q: '(infant colic OR excessive crying OR infant crying OR fussy infant)' },
  { tema: "Calma y autorregulación", q: '(infant soothing OR swaddling OR white noise infant OR pacifier use)' },
  // Desarrollo
  { tema: "Desarrollo motor", q: '(infant motor development OR gross motor infant OR tummy time OR prone positioning infant)' },
  { tema: "Desarrollo cognitivo", q: '(infant cognitive development OR early learning infant OR sensory development infant)' },
  { tema: "Lenguaje y comunicación", q: '(infant language development OR early communication OR babbling infant)' },
  { tema: "Hitos del desarrollo", q: '(developmental milestones infant OR motor milestones OR developmental screening infant)' },
  // Crianza / vínculo
  { tema: "Porteo y piel con piel", q: '(babywearing OR baby carrying OR kangaroo care OR skin-to-skin contact)' },
  { tema: "Crianza y apego", q: '(responsive parenting OR infant attachment OR maternal sensitivity OR secure attachment)' },
  { tema: "Vínculo y oxitocina", q: '(mother infant bonding OR oxytocin mother infant OR maternal attachment)' },
  { tema: "Crianza respetuosa", q: '(positive parenting OR gentle parenting OR parenting intervention infant)' },
  // Salud materna
  { tema: "Salud mental materna", q: '(postpartum depression OR maternal mental health OR postnatal anxiety)' },
  { tema: "Posparto y recuperación", q: '(postpartum recovery OR postnatal care OR fourth trimester OR perineal care)' },
  { tema: "Embarazo y preparación", q: '(pregnancy maternal health OR prenatal care OR childbirth preparation)' },
  // Alimentación
  { tema: "Alimentación complementaria", q: '(complementary feeding OR weaning OR baby-led weaning OR introduction solids infant)' },
  { tema: "Nutrición infantil", q: '(infant nutrition OR infant micronutrients OR iron infant OR vitamin D infant)' },
  { tema: "Alergias alimentarias", q: '(food allergy infant OR allergen introduction infant OR cow milk allergy infant)' },
  // Salud / cuidados
  { tema: "Reflujo y digestión", q: '(infant reflux OR gastroesophageal reflux infant OR infant regurgitation OR infant constipation)' },
  { tema: "Cuidados del recién nacido", q: '(newborn care OR neonatal care OR umbilical cord care OR newborn screening)' },
  { tema: "Piel del bebé", q: '(infant skin care OR diaper dermatitis OR atopic dermatitis infant OR baby eczema)' },
  { tema: "Dentición", q: '(infant teething OR tooth eruption infant OR oral health infant)' },
  { tema: "Vacunas e inmunidad", q: '(infant immunization OR infant vaccination OR infant immune development)' },
  { tema: "Prematuridad", q: '(preterm infant OR premature baby development OR NICU infant)' },
  { tema: "Microbiota infantil", q: '(infant gut microbiome OR infant microbiota OR probiotics infant)' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function limpiar(html) {
  return (html || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function buscarTema({ tema, q }) {
  const registros = [];
  let cursor = "*";
  while (registros.length < MAX_POR_TEMA) {
    const query = encodeURIComponent(`${q} AND OPEN_ACCESS:y AND (LANG:eng OR LANG:spa)`);
    const url = `${BASE}?query=${query}&format=json&pageSize=${PAGE}&cursorMark=${encodeURIComponent(
      cursor
    )}&resultType=core&sort=CITED desc`;
    let data;
    try {
      const res = await fetch(url);
      data = await res.json();
    } catch (e) {
      console.warn(`  ⚠ error en "${tema}": ${e.message}`);
      break;
    }
    const lote = data.resultList?.result || [];
    if (lote.length === 0) break;

    for (const r of lote) {
      const abstract = limpiar(r.abstractText);
      if (abstract.length < 120) continue; // descarta sin abstract útil
      const id = `${r.source}:${r.id}`;
      registros.push({
        id,
        tema,
        titulo: limpiar(r.title),
        abstract,
        anio: r.pubYear || "",
        revista: r.journalTitle || r.bookOrReportDetails?.publisher || "",
        autores: (r.authorString || "").slice(0, 200),
        doi: r.doi || "",
        url: r.doi
          ? `https://doi.org/${r.doi}`
          : `https://europepmc.org/article/${r.source}/${r.id}`,
        citas: r.citedByCount || 0,
      });
      if (registros.length >= MAX_POR_TEMA) break;
    }

    cursor = data.nextCursorMark;
    if (!cursor || cursor === "*") break;
    await sleep(250); // amable con la API
  }
  return registros;
}

async function main() {
  console.log(`Recolectando hasta ${MAX_POR_TEMA} papers por tema (${TEMAS.length} temas)...\n`);
  const vistos = new Set();
  const corpus = [];

  for (const t of TEMAS) {
    const regs = await buscarTema(t);
    let nuevos = 0;
    for (const r of regs) {
      const clave = r.doi || r.id;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      corpus.push(r);
      nuevos++;
    }
    console.log(`• ${t.tema}: ${regs.length} encontrados, ${nuevos} nuevos`);
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(corpus, null, 0));
  console.log(`\n✓ Corpus guardado: ${corpus.length} artículos en content/corpus/cientifico.json`);
}

main().catch((e) => {
  console.error("✗ Error:", e);
  process.exit(1);
});
