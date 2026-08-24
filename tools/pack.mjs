/**
 * Compila i sorgenti YAML di src/ nei database LevelDB di packs/.
 *
 *   npm run pack        build pubblico  (descrizioni sintetiche)
 *   npm run pack:full   build locale    (testo del manuale integrale)
 *
 * Il doppio build nasce da un unico sorgente: se un documento ha il campo
 * `_descrizioneBreve`, il build pubblico lo usa al posto di `system.description.value`.
 * Senza quel campo, il documento esce identico nei due build.
 */
import fs from "node:fs";
import path from "node:path";
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { PACKS } from "./packs.config.mjs";

const FULL = process.env.NIGHTFELL_FULL === "1";
const SRC = "src";
const OUT = "packs";
const TMP = ".pack-tmp";

function leggiDocumenti(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true })
    .filter(f => /\.(ya?ml|json)$/i.test(f))
    .map(f => path.join(dir, f))
    .filter(f => fs.statSync(f).isFile());
}

/** Applica la variante pubblica e rimuove i campi di servizio. */
function prepara(doc) {
  if (!FULL && doc._descrizioneBreve) {
    doc.system ??= {};
    doc.system.description ??= {};
    doc.system.description.value = doc._descrizioneBreve;
  }
  for (const k of Object.keys(doc)) if (k.startsWith("_descrizione")) delete doc[k];
  return doc;
}

async function main() {
  const { parse } = await import("yaml");
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  let totale = 0;
  for (const pack of PACKS) {
    const dir = path.join(SRC, pack.src);
    const files = leggiDocumenti(dir);
    if (!files.length) {
      console.log(`  ${pack.name.padEnd(20)} vuoto, saltato`);
      continue;
    }

    // I sorgenti passano da una cartella temporanea, così il build pubblico
    // non tocca mai i file originali.
    const stage = path.join(TMP, pack.name);
    fs.mkdirSync(stage, { recursive: true });
    for (const file of files) {
      const raw = fs.readFileSync(file, "utf8");
      const doc = prepara(/\.json$/i.test(file) ? JSON.parse(raw) : parse(raw));
      if (!doc?._id) {
        console.warn(`  ! ${file} non ha _id: saltato`);
        continue;
      }
      fs.writeFileSync(path.join(stage, `${doc._id}.json`),
        JSON.stringify(doc, null, 2), "utf8");
    }

    await compilePack(stage, path.join(OUT, pack.name), { log: false });
    const n = fs.readdirSync(stage).length;
    totale += n;
    console.log(`  ${pack.name.padEnd(20)} ${String(n).padStart(4)} documenti`);
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${totale} documenti compilati — build ${FULL ? "COMPLETO (uso locale)" : "PUBBLICO"}`);
}

console.log(`Compilazione compendi — modalità ${FULL ? "completa" : "pubblica"}\n`);
main().catch(err => { console.error(err); process.exit(1); });
