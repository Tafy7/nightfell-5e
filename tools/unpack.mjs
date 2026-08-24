/**
 * Estrae i compendi di packs/ in YAML dentro src/.
 *
 * Serve nel flusso "costruisco dentro Foundry, poi porto nel repo":
 * crei o correggi i documenti comodamente nell'interfaccia, li salvi nel compendio del
 * modulo, e poi con questo comando li riporti a sorgente versionabile.
 *
 *   npm run unpack             tutti i compendi
 *   npm run unpack -- classi   solo uno
 *
 * ATTENZIONE: sovrascrive i sorgenti. Fallo a repo pulito, così la diff ti dice
 * esattamente cosa è cambiato.
 */
import fs from "node:fs";
import path from "node:path";
import { extractPack } from "@foundryvtt/foundryvtt-cli";
import { PACKS } from "./packs.config.mjs";

const filtro = process.argv.slice(2);
const scelti = filtro.length ? PACKS.filter(p => filtro.includes(p.name)) : PACKS;

if (!scelti.length) {
  console.error(`Nessun compendio corrispondente. Disponibili: ${PACKS.map(p => p.name).join(", ")}`);
  process.exit(1);
}

for (const pack of scelti) {
  const from = path.join("packs", pack.name);
  if (!fs.existsSync(from)) {
    console.log(`  ${pack.name.padEnd(20)} non compilato, saltato`);
    continue;
  }
  const to = path.join("src", pack.src);
  fs.mkdirSync(to, { recursive: true });
  await extractPack(from, to, {
    yaml: true,
    log: false,
    transformName: doc => `${(doc.name ?? doc._id).toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.yml`
  });
  console.log(`  ${pack.name.padEnd(20)} → src/${pack.src}/`);
}

console.log("\nFatto. Controlla la diff prima di committare.");
