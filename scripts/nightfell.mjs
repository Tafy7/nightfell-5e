/**
 * Nightfell 5e — punto di ingresso.
 *
 * Qui si registrano le impostazioni, si rileva l'ambiente, si agganciano le
 * meccaniche e si espone l'API pubblica. Nessuna logica di gioco: quella vive
 * nei moduli sotto scripts/lib/.
 */

import { MOD, POSSEDUTO } from "./lib/const.mjs";
import { log, S, say } from "./lib/util.mjs";
import * as settings from "./lib/settings.mjs";
import * as spirito from "./lib/spirito.mjs";
import * as possessione from "./lib/possessione.mjs";
import * as mantello from "./lib/mantello.mjs";
import * as incantesimi from "./lib/incantesimi.mjs";
import * as abietto from "./lib/abietto.mjs";
import * as danno from "./lib/danno-spirituale.mjs";
import * as riposi from "./lib/riposi.mjs";
import * as opzionali from "./lib/opzionali.mjs";

/** Moduli terzi rilevati all'avvio. Le meccaniche li consultano, non li presumono. */
export const env = {
  midi: false, dae: false, timesUp: false,
  aure: null, sequencer: false, libWrapper: false
};

function rileva() {
  const on = id => !!game.modules.get(id)?.active;
  env.midi = on("midi-qol");
  env.dae = on("dae");
  env.timesUp = on("times-up");
  env.sequencer = on("sequencer");
  env.libWrapper = on("lib-wrapper");
  env.aure = on("ActiveAuras") ? "ActiveAuras" : on("aura-effects") ? "aura-effects" : null;
}

/* -------------------------------------------------------------------------- */

Hooks.once("init", () => {
  settings.registra();

  // Deve stare in init: dnd5e ricostruisce le condizioni su i18nInit, che viene dopo.
  possessione.registraCondizione();

  // Deve stare in init: gli attori vengono preparati PRIMA di setup, e un wrapper
  // registrato dopo non girerebbe mai su di loro.
  spirito.agganciaMassimo();

  log("init");
});

Hooks.once("setup", () => {
  rileva();

  possessione.agganciaMorte();
  incantesimi.aggancia();
  abietto.aggancia();
  riposi.aggancia();
  opzionali.aggancia();

  // L'aggancio del danno spirituale ai tiri esiste solo se c'e' Midi QOL.
  // Senza, resta l'API game.nightfell.dannoSpirituale() da macro.
  if (env.midi && S("dannoSpirituale")) danno.aggancia();

  log("meccaniche agganciate");
});

Hooks.once("ready", () => {
  /**
   * API pubblica. Stabile: le macro dei compendi e le automazioni degli item
   * si appoggiano a questi nomi.
   */
  game.nightfell = {
    MOD, env,

    // Punti Spirito
    leggi: spirito.leggi,
    massimo: spirito.massimo,
    modifica: spirito.modifica,
    ricalcolaMassimo: spirito.ricalcolaMassimo,
    vigoreSpirituale: spirito.vigoreSpirituale,

    // Possessione
    isPosseduto: possessione.isPosseduto,
    possiedi: possessione.possiedi,
    purifica: possessione.purifica,

    // Perdite
    isConsacrato: incantesimi.isConsacrato,
    nemicoAbietto: abietto.tiroSalvezza,
    descriviNemico: abietto.descriviNemico,
    dannoSpirituale: danno.infliggi,
    dannoSpiritualeAGruppo: danno.infliggiAGruppo,
    formulaPerGS: danno.formulaPerGS,

    // Recuperi
    riposoBreve: riposi.riposoBreve,
    riposoLungo: riposi.riposoLungo,

    // Regole opzionali
    tentazione: opzionali.tentazione,
    assaggioOscurita: opzionali.assaggioOscurita,

    // Reti di sicurezza (Mantello dello Spirito e simili)
    tentaMantello: mantello.tentaMantello,

    // Costanti utili alle macro
    POSSEDUTO
  };

  // Rete di sicurezza: qualunque attore preparato prima che il wrapper fosse attivo
  // ha ancora il massimo vecchio. Una passata di reset lo riallinea.
  if (S("massimoAutomatico")) {
    let ricalcolati = 0;
    for (const actor of game.actors) {
      if (actor.type !== "character") continue;
      if (!spirito.leggi(actor)) continue;
      actor.reset();
      ricalcolati++;
    }
    if (ricalcolati) log(`massimo Punti Spirito riallineato su ${ricalcolati} personaggi`);
  }

  const attivi = Object.entries(env).filter(([, v]) => v)
    .map(([k, v]) => (v === true ? k : `${k}:${v}`));
  log(`pronto — moduli: ${attivi.join(", ") || "nessuno"} — API in game.nightfell`);
});
