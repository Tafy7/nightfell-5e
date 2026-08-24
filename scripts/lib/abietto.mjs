/**
 * Nemico Abietto — manuale p. 148.
 *
 *   Ogni volta che un personaggio fronteggia Aberrazioni, Immondi o Non Morti dovra'
 *   superare un Tiro Salvezza sulla Saggezza (CD 10 + meta' Grado di Sfida della
 *   creatura, arrotondato per difetto; minimo 10) o perdere un ammontare di Punti
 *   Spirito pari al Grado Sfida del Mostro (minimo 1); ulteriori incontri con la
 *   stessa tipologia di creatura durante la stessa giornata non comportano nessun
 *   Tiro Salvezza.
 *
 * COSA VUOL DIRE "stessa tipologia"? Il manuale non lo scioglie, e le due letture
 * cambiano parecchio il gioco:
 *
 *   "tipo"     -> aberrazione / immondo / non morto. Uno Scheletro e uno Spettro sono
 *                 la stessa tipologia: un solo tiro al giorno. Lettura fedele al testo,
 *                 che nella riga precedente elenca proprio quelle tre categorie.
 *   "creatura" -> stessa specie. Scheletro e Spettro sono due tipologie diverse e
 *                 danno due tiri. Piu' tiri, piu' pressione.
 *   "sempre"   -> nessuna memoria, si tira a ogni incontro.
 *
 * Si sceglie dalle impostazioni. Il contatore si azzera al Riposo Lungo.
 */

import { MOD, FLAG_ABIETTI, TIPI_ABIETTI } from "./const.mjs";
import { S, say, sonoIlGM } from "./util.mjs";
import { leggi, modifica } from "./spirito.mjs";

export function cd(gs) {
  return Math.max(10, 10 + Math.floor(gs / 2));
}

export function perdita(gs) {
  return Math.max(1, Math.floor(gs));
}

/** Chiave con cui si ricorda un nemico, secondo la granularita' scelta. */
export function chiaveMemoria({ tipo, nome }) {
  return S("memoriaAbietti") === "creatura" ? `${tipo}:${nome}` : tipo;
}

/** Nemici gia' affrontati oggi da questo personaggio. */
export function giaVisti(actor) {
  return actor.getFlag(MOD, FLAG_ABIETTI) ?? [];
}

export async function azzeraGiornata(actor) {
  await actor.unsetFlag(MOD, FLAG_ABIETTI);
}

/**
 * Esegue il Tiro Salvezza contro un Nemico Abietto.
 * @param {Actor5e} actor          Il personaggio.
 * @param {object}  nemico
 * @param {string}  nemico.tipo    Tipo di creatura (aberration/fiend/undead).
 * @param {number}  nemico.gs      Grado Sfida.
 * @param {string}  [nemico.nome]  Nome, solo per il messaggio.
 * @param {boolean} [forza]        Ignora la memoria giornaliera.
 */
export async function tiroSalvezza(actor, { tipo, gs, nome = "" }, forza = false) {
  if (!leggi(actor)) return null;

  const modo = S("memoriaAbietti");
  const chiave = chiaveMemoria({ tipo, nome });
  const visti = giaVisti(actor);
  if (!forza && modo !== "sempre" && visti.includes(chiave)) return null;

  const difficolta = cd(gs);
  const rolls = await actor.rollSavingThrow({ ability: "wis", target: difficolta });
  const r = Array.isArray(rolls) ? rolls[0] : rolls;
  if (!r) return null;                                   // tiro annullato: non consuma

  if (modo !== "sempre") {
    await actor.setFlag(MOD, FLAG_ABIETTI, [...new Set([...visti, chiave])]);
  }

  const etichetta = nome ? `<em>${nome}</em>, GS ${gs}` : `GS ${gs}`;
  if (r.total >= difficolta) {
    await say(actor, `Nemico Abietto (${etichetta}) — TS Saggezza CD ${difficolta}:
      <strong>superato</strong>. Nessuna perdita.`);
    return 0;
  }
  const persi = perdita(gs);
  await modifica(actor, -persi,
    `Nemico Abietto: ${etichetta}, TS Saggezza CD ${difficolta} fallito`);
  return persi;
}

/** Ricava tipo e Grado Sfida da un attore nemico. */
export function descriviNemico(actor) {
  return {
    tipo: actor?.system?.details?.type?.value,
    gs: Number(actor?.system?.details?.cr ?? 0),
    nome: actor?.name ?? ""
  };
}

export function aggancia() {
  Hooks.on("combatStart", async (combat) => {
    if (!S("nemicoAbietto") || !sonoIlGM()) return;

    const pg = combat.combatants
      .map(c => c.actor)
      .filter(a => a?.type === "character" && leggi(a));
    if (!pg.length) return;

    // Un solo TS per chiave di memoria, con il Grado Sfida piu' alto presente.
    const peggiore = {};
    for (const c of combat.combatants) {
      const n = descriviNemico(c.actor);
      if (!TIPI_ABIETTI.includes(n.tipo)) continue;
      const k = chiaveMemoria(n);
      if (!peggiore[k] || n.gs > peggiore[k].gs) peggiore[k] = n;
    }
    const nemici = Object.values(peggiore);
    if (!nemici.length) return;

    for (const attore of pg) {
      for (const nemico of nemici) await tiroSalvezza(attore, nemico);
    }
  });
}
