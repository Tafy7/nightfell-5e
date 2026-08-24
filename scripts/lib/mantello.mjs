/**
 * Mantello dello Spirito e altri oggetti che intercettano l'azzeramento.
 *
 *   Una volta ogni Riposo Lungo, quando il portatore raggiunge 0 Punti Spirito
 *   ne recupera automaticamente 1d4.
 *
 * Il manuale non scioglie l'ambiguita' con la Possessione (un Posseduto non puo'
 * recuperare Punti Spirito). Interpretazione adottata: il mantello scatta PRIMA,
 * e quindi la previene. E' l'unica lettura che rende l'oggetto utile.
 *
 * Meccanismo generico: qualunque item con la flag `nightfell-5e.reteDiSicurezza`
 * viene considerato una rete di sicurezza. La flag contiene la formula da tirare.
 * Cosi' altri oggetti dell'ambientazione potranno riusare lo stesso codice.
 */

import { MOD } from "./const.mjs";
import { S, say } from "./util.mjs";

/**
 * @typedef {object} ReteDiSicurezza
 * @property {string} formula  Formula da tirare, es. "1d4".
 */

/** Trova un oggetto utilizzabile che possa evitare l'azzeramento. */
function trovaRete(actor) {
  return actor.items.find(i => {
    const cfg = i.getFlag(MOD, "reteDiSicurezza");
    const perNome = i.name.toLowerCase().includes("mantello dello spirito");
    if (!cfg && !perNome) return false;
    if (i.system.equipped === false) return false;
    if (i.system.attunement === "required" && i.system.attuned === false) return false;
    const u = i.system.uses ?? {};
    if (!u.max) return false;
    return (u.value ?? 0) > 0;
  });
}

/**
 * Tenta di evitare l'azzeramento. Ritorna i Punti Spirito recuperati (0 se nulla scatta).
 * @param {Actor5e} actor
 * @returns {Promise<number>}
 */
export async function tentaMantello(actor) {
  if (!S("reteDiSicurezza")) return 0;
  const item = trovaRete(actor);
  if (!item) return 0;

  const cfg = item.getFlag(MOD, "reteDiSicurezza");
  const formula = cfg?.formula ?? "1d4";

  const roll = await new Roll(formula, actor.getRollData()).evaluate();
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `${item.name} — recupero Punti Spirito`
  });
  await item.update({ "system.uses.spent": (item.system.uses.spent ?? 0) + 1 });

  const testo = `<strong>${item.name}</strong> si illumina e ti strappa all'oscurita'.<br />
    Recuperi <strong>${roll.total}</strong> Punti Spirito. La Possessione e' scongiurata.<br />
    <em>Di nuovo disponibile dopo un Riposo Lungo.</em>`;
  await say(actor, testo);

  if (S("reteDiSicurezzaPopup")) {
    await foundry.applications.api.DialogV2.prompt({
      window: { title: item.name, icon: "fa-solid fa-ghost" },
      content: `<p style="font-size:14px;line-height:1.5">${testo}</p>`,
      ok: { label: "Respiro di sollievo" }
    }).catch(() => {});   // la finestra chiusa non e' un errore
  }
  return roll.total;
}
