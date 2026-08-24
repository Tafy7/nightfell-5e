/**
 * Danno spirituale — manuale p. 148-149.
 *
 * Svariate creature provenienti da Enferun infliggono danni spirituali in aggiunta
 * ai danni fisici. Nel Bestiario ogni creatura ha il proprio valore; per creature
 * di altri manuali il testo da' linee guida in funzione del Grado Sfida.
 *
 * NB del manuale: non tutti i mostri devono infliggere danno spirituale. Estendere
 * la meccanica a ogni nemico la rende prevedibile, noiosa ed estremamente letale.
 */

import { MOD, DANNO_SPIRITUALE } from "./const.mjs";
import { say } from "./util.mjs";
import { leggi, modifica } from "./spirito.mjs";

/** Formula suggerita per un dato Grado Sfida. */
export function formulaPerGS(gs) {
  const n = Number(gs) || 0;
  return DANNO_SPIRITUALE.find(([soglia]) => n <= soglia)[1];
}

/**
 * Infligge danno spirituale a un personaggio.
 * @param {Actor5e}       actor
 * @param {number|string} gsOFormula  Un Grado Sfida (numero) o una formula ("2d6").
 * @param {string}        [motivo]
 * @returns {Promise<number|null>} Punti Spirito persi.
 */
export async function infliggi(actor, gsOFormula, motivo = "Danno spirituale") {
  if (!leggi(actor)) return null;

  const formula = typeof gsOFormula === "number"
    ? formulaPerGS(gsOFormula)
    : String(gsOFormula);

  const roll = await new Roll(formula, actor.getRollData()).evaluate();
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `${motivo} (${formula})`
  });
  await modifica(actor, -roll.total, motivo);
  return roll.total;
}

/**
 * Applica danno spirituale a piu' bersagli in una volta.
 * @param {Actor5e[]}     attori
 * @param {number|string} gsOFormula
 */
export async function infliggiAGruppo(attori, gsOFormula, motivo) {
  const out = [];
  for (const a of attori) out.push(await infliggi(a, gsOFormula, motivo));
  return out;
}

/**
 * Aggancio a Midi QOL: una creatura con la flag `nightfell-5e.dannoSpirituale`
 * sulla propria arma o capacita' infligge anche danno spirituale a segno.
 *
 * Si imposta sull'item del mostro:
 *   flags.nightfell-5e.dannoSpirituale = { formula: "1d4" }   oppure
 *   flags.nightfell-5e.dannoSpirituale = { daGS: true }       usa il GS della creatura
 */
export function aggancia() {
  Hooks.on("midi-qol.RollComplete", async (workflow) => {
    const cfg = workflow?.item?.getFlag?.(MOD, "dannoSpirituale");
    if (!cfg) return;

    const bersagli = [...(workflow.hitTargets ?? [])]
      .map(t => t.actor)
      .filter(a => a && leggi(a));
    if (!bersagli.length) return;

    const gs = Number(workflow.actor?.system?.details?.cr ?? 0);
    const valore = cfg.daGS ? gs : (cfg.formula ?? formulaPerGS(gs));
    const nome = workflow.actor?.name ?? "una creatura di Enferun";

    for (const a of bersagli) {
      await infliggi(a, valore, `Danno spirituale da ${nome}`);
    }
  });
}
