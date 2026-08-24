/**
 * Generatore di ID Foundry deterministici.
 *
 * Perché deterministici: gli avanzamenti di classe, gli ItemGrant e i link fra documenti
 * puntano a un ID. Se rigenerando un compendio gli ID cambiassero, ogni collegamento si
 * spezzerebbe. Derivandoli da una chiave semantica, lo stesso documento ha sempre lo stesso
 * ID, su qualunque macchina, per sempre.
 *
 * Uso da riga di comando:
 *   node tools/ids.mjs "classe/medium" "feature/medium/spettro-in-agguato"
 */
import { createHash } from "node:crypto";

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const NAMESPACE = "nightfell";

/**
 * @param {string} key  Chiave semantica stabile, es. "classe/medium".
 * @returns {string}    ID Foundry di 16 caratteri.
 */
export function fid(key) {
  const digest = createHash("sha1").update(`${NAMESPACE}:${key}`).digest();
  let n = BigInt("0x" + digest.toString("hex"));
  const base = BigInt(ALPHABET.length);
  let out = "";
  for (let i = 0; i < 16; i++) {
    out += ALPHABET[Number(n % base)];
    n /= base;
  }
  return out;
}

/** UUID verso un documento di questo modulo. */
export function uuid(pack, key) {
  return `Compendium.nightfell-5e.${pack}.Item.${fid(key)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const keys = process.argv.slice(2);
  if (!keys.length) {
    console.log("Uso: node tools/ids.mjs <chiave> [<chiave>...]");
    process.exit(1);
  }
  for (const k of keys) console.log(`${fid(k)}  ${k}`);
}
