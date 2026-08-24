/**
 * Smoke test: carica il modulo in Node con un finto Foundry.
 *
 * Non sostituisce la prova in gioco, ma cattura in due secondi gli errori che
 * altrimenti scopri solo aprendo la console di Foundry: import circolari,
 * export mancanti, hook registrati su nomi sbagliati, API incompleta.
 *
 *   node tools/smoke-test.mjs
 */

const hooksRegistrati = [];
const impostazioni = new Map();
let errori = 0;

const fallisci = (msg) => { console.error(`  ✗ ${msg}`); errori++; };
const passa = (msg) => console.log(`  ✓ ${msg}`);

/* ------------------------------------------------ finto ambiente Foundry --- */

globalThis.Hooks = {
  once: (name, fn) => hooksRegistrati.push({ name, fn, once: true }),
  on: (name, fn) => hooksRegistrati.push({ name, fn, once: false }),
  call: () => true,
  callAll: () => true
};

globalThis.CONFIG = {
  statusEffects: [],
  DND5E: { conditionTypes: {}, statusEffects: {} },
  Actor: { documentClass: class Actor5e { prepareDerivedData() {} } }
};

globalThis.game = {
  actors: [],
  modules: new Map(),
  users: { activeGM: { id: "gm" } },
  user: { id: "gm", isGM: true },
  settings: {
    register: (mod, key, data) => impostazioni.set(key, data.default),
    get: (mod, key) => impostazioni.get(key)
  },
  i18n: { localize: k => k, format: k => k }
};

globalThis.ui = { notifications: { warn: () => {}, info: () => {}, error: () => {} } };
globalThis.ChatMessage = { create: async () => {}, getSpeaker: () => ({}), getWhisperRecipients: () => [] };
globalThis.Roll = class { constructor(f) { this.formula = f; } async evaluate() { this.total = 3; return this; } async toMessage() {} };
globalThis.foundry = {
  utils: {
    getProperty: (o, p) => p.split(".").reduce((a, k) => a?.[k], o),
    deepClone: o => structuredClone(o)
  },
  applications: { api: { DialogV2: class { static async prompt() {} } } }
};
if (!Math.clamp) Math.clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/* ------------------------------------------------------------- il test --- */

console.log("\nNightfell — smoke test\n");

console.log("1. Caricamento dei moduli");
let mod;
try {
  mod = await import("../scripts/nightfell.mjs");
  passa("scripts/nightfell.mjs e tutte le sue dipendenze si caricano");
} catch (err) {
  fallisci(`import fallito: ${err.message}`);
  console.error(err);
  process.exit(1);
}

console.log("\n2. Hook di avvio");
for (const fase of ["init", "setup", "ready"]) {
  const h = hooksRegistrati.find(x => x.name === fase && x.once);
  if (h) passa(`hook "${fase}" registrato`);
  else fallisci(`hook "${fase}" mancante`);
}

console.log("\n3. Esecuzione di init");
try {
  hooksRegistrati.find(h => h.name === "init").fn();
  passa(`${impostazioni.size} impostazioni registrate`);
  // dnd5e ricostruisce CONFIG.statusEffects su i18nInit partendo da conditionTypes:
  // il posto giusto in cui registrarsi e' quello, non l'array.
  const id = "nightfellPosseduto";
  const cond = CONFIG.DND5E.conditionTypes[id];
  if (cond) {
    passa("condizione Posseduto registrata in CONFIG.DND5E.conditionTypes");
    // dnd5e ricava l'_id con staticID("dnd5e" + id), troncato a 16 caratteri:
    // deve restare alfanumerico o Foundry rifiuta il documento.
    const derivato = `dnd5e${id}`.substring(0, 16);
    /^[a-zA-Z0-9]{16}$/.test(derivato)
      ? passa(`_id derivato valido: "${derivato}"`)
      : fallisci(`_id derivato "${derivato}" non alfanumerico: niente trattini nell'id`);
  } else fallisci("condizione Posseduto non registrata");
} catch (err) {
  fallisci(`init ha lanciato: ${err.message}`);
}

console.log("\n4. Esecuzione di setup");
try {
  hooksRegistrati.find(h => h.name === "setup").fn();
  passa("setup completato senza errori");
} catch (err) {
  fallisci(`setup ha lanciato: ${err.message}`);
  console.error(err);
}

console.log("\n5. Hook di gioco agganciati");
const attesi = ["dnd5e.postUseActivity", "combatStart", "dnd5e.restCompleted",
                "dnd5e.rollDeathSaveV2", "updateActor"];
for (const nome of attesi) {
  if (hooksRegistrati.some(h => h.name === nome)) passa(nome);
  else fallisci(`${nome} non agganciato`);
}

console.log("\n6. Esecuzione di ready e API pubblica");
try {
  hooksRegistrati.find(h => h.name === "ready").fn();
  const api = globalThis.game.nightfell;
  if (!api) fallisci("game.nightfell non esposta");
  else {
    const richieste = ["leggi", "massimo", "modifica", "vigoreSpirituale", "isPosseduto",
                       "possiedi", "purifica", "isConsacrato", "nemicoAbietto",
                       "dannoSpirituale", "formulaPerGS", "riposoBreve", "riposoLungo",
                       "tentazione", "assaggioOscurita", "ricalcolaMassimo"];
    const mancanti = richieste.filter(k => typeof api[k] !== "function");
    if (mancanti.length) fallisci(`API incomplete: ${mancanti.join(", ")}`);
    else passa(`${richieste.length} funzioni esposte in game.nightfell`);
  }
} catch (err) {
  fallisci(`ready ha lanciato: ${err.message}`);
  console.error(err);
}

console.log("\n7. Calcoli del manuale");
try {
  const api = globalThis.game.nightfell;

  // Massimo: (5 + mod SAG) x livello + slot. Medium 8, SAG 12, zero slot -> 48.
  const medium = {
    type: "character",
    system: { abilities: { wis: { mod: 1 } }, details: { level: 8 }, spells: {} }
  };
  const max = api.massimo(medium);
  if (max === 48) passa("massimo Medium 8 con SAG 12 = 48");
  else fallisci(`massimo atteso 48, ottenuto ${max}`);

  // Warlock: ogni slot vale 3.
  const warlock = {
    type: "character",
    system: { abilities: { wis: { mod: 0 } }, details: { level: 1 }, spells: { pact: { max: 1 } } }
  };
  const maxW = api.massimo(warlock);
  if (maxW === 8) passa("Warlock 1 con 1 patto = 5 + 3 = 8");
  else fallisci(`massimo Warlock atteso 8, ottenuto ${maxW}`);

  // Tabella del danno spirituale, manuale p. 148-149.
  const attesiGS = [[0, "1d2"], [1, "1d2"], [2, "1d4"], [4, "1d4"], [5, "1d6"], [7, "1d6"],
                    [8, "2d4"], [10, "2d4"], [11, "2d6"], [14, "2d6"], [15, "3d6"],
                    [17, "3d6"], [18, "5d4"], [20, "5d4"], [25, "6d4"]];
  const sbagliati = attesiGS.filter(([gs, f]) => api.formulaPerGS(gs) !== f);
  if (!sbagliati.length) passa(`tabella danno spirituale corretta su ${attesiGS.length} Gradi Sfida`);
  else fallisci(`danno spirituale errato per GS ${sbagliati.map(x => x[0]).join(", ")}`);
} catch (err) {
  fallisci(`calcoli falliti: ${err.message}`);
  console.error(err);
}

console.log(`\n${errori ? `${errori} PROBLEMI` : "Tutto a posto"}\n`);
process.exit(errori ? 1 : 0);
