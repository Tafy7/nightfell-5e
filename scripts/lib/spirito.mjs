/**
 * Punti Spirito — il motore.
 *
 * Manuale p. 148:
 *   Punti Spirito = [(5 + mod. Saggezza) x livello] + numero di Slot Incantesimo
 *   (per i Warlock ogni slot vale 3 punti)
 *
 * Ogni variazione della riserva passa da `modifica()`, che e' l'unico punto in cui
 * si intrecciano Possessione, Mantello dello Spirito e messaggistica. Nessun altro
 * modulo deve scrivere direttamente sulla risorsa.
 */

import { MOD, POSSEDUTO } from "./const.mjs";
import { S, say, possoAgire } from "./util.mjs";
import { possiedi, isPosseduto } from "./possessione.mjs";
import { tentaMantello } from "./mantello.mjs";

/** Percorso della risorsa che contiene i Punti Spirito. */
export function percorso() {
  return `system.resources.${S("risorsa")}`;
}

/**
 * Legge la riserva. Ritorna null se l'attore non usa i Punti Spirito
 * (la risorsa deve avere un'etichetta: e' cosi' che il modulo capisce che e' quella).
 * @returns {{value: number, max: number, label: string}|null}
 */
export function leggi(actor) {
  if (actor?.type !== "character") return null;
  const r = foundry.utils.getProperty(actor, percorso());
  if (!r?.label) return null;
  return { value: r.value ?? 0, max: r.max ?? 0, label: r.label };
}

/** Somma degli Slot Incantesimo, con i patti del Warlock che valgono 3. */
export function slotIncantesimo(actor) {
  const s = actor.system.spells ?? {};
  let n = 0;
  for (let i = 1; i <= 9; i++) n += s[`spell${i}`]?.max ?? 0;
  n += (s.pact?.max ?? 0) * 3;
  return n;
}

/** Riserva massima secondo il manuale. */
export function massimo(actor) {
  const wis = actor.system.abilities?.wis?.mod ?? 0;
  const livello = actor.system.details?.level ?? 1;
  return Math.max(0, (5 + wis) * livello + slotIncantesimo(actor));
}

/**
 * Applica una variazione alla riserva.
 *
 * @param {Actor5e} actor
 * @param {number}  delta    Negativo per perdita, positivo per recupero.
 * @param {string}  [motivo] Testo mostrato in chat. Vuoto = variazione silenziosa.
 * @returns {Promise<number|null>} Il nuovo valore, o null se non applicabile.
 */
export async function modifica(actor, delta, motivo = "") {
  const sp = leggi(actor);
  if (!sp || !delta) return null;
  if (!possoAgire(actor)) return null;

  // --- Un Posseduto e' fuori dal ciclo normale della riserva.
  if (isPosseduto(actor)) {
    if (delta > 0) {
      await say(actor, `<strong>Posseduto:</strong> non puo' recuperare Punti Spirito
        finche' non viene sottoposto a un rituale di purificazione.`);
      return sp.value;
    }
    // Le perdite diventano livelli di indebolimento.
    const liv = Math.min(6, (actor.system.attributes.exhaustion ?? 0) + 1);
    await actor.update({ "system.attributes.exhaustion": liv });
    await say(actor, `<strong>Posseduto:</strong> la perdita di ${Math.abs(delta)} Punti
      Spirito diventa un <strong>livello di indebolimento</strong> (ora ${liv}).
      ${motivo ? `<br /><em>${motivo}</em>` : ""}`);
    return 0;
  }

  let nuovo = Math.clamp(sp.value + delta, 0, sp.max);

  // --- Il Mantello dello Spirito interviene PRIMA che scatti la Possessione.
  if (nuovo <= 0 && delta < 0) {
    const recuperati = await tentaMantello(actor);
    if (recuperati > 0) nuovo = Math.min(sp.max, recuperati);
  }

  await actor.update({ [`${percorso()}.value`]: nuovo });
  await allineaItem(actor, nuovo, sp.max);

  if (motivo) {
    await say(actor, `${actor.name} ${delta < 0 ? "perde" : "recupera"}
      <strong>${Math.abs(delta)}</strong> Punti Spirito. <em>${motivo}</em><br />
      Punti Spirito: <strong>${nuovo} / ${sp.max}</strong>`);
  }

  if (nuovo <= 0) await possiedi(actor);
  return nuovo;
}

/**
 * Tiene allineato l'eventuale item "Punti Spirito" mostrato fra i Privilegi.
 * In dnd5e 5.x le risorse compaiono solo fra i Preferiti: chi vuole vederle
 * anche nella scheda usa un item specchio, e questo lo aggiorna.
 */
async function allineaItem(actor, valore, max) {
  const item = actor.items.find(i => i.getFlag(MOD, "specchioPuntiSpirito") === true
    || i.system.identifier === "punti-spirito");
  if (!item?.system.uses?.max) return;
  const maxItem = (item.system.uses.value ?? 0) + (item.system.uses.spent ?? 0);
  await item.update({ "system.uses.spent": Math.max(0, (maxItem || max) - valore) });
}

/**
 * Vigore Spirituale (p. 148): azione bonus, sacrifica Punti Spirito fino a
 * livello + mod. Carisma e ottiene altrettanti Punti Ferita Temporanei.
 * Non e' possibile esaurire volontariamente la riserva: resta sempre almeno 1.
 */
export async function vigoreSpirituale(actor, quantita) {
  const sp = leggi(actor);
  if (!sp) return null;

  const tetto = (actor.system.details?.level ?? 1) + (actor.system.abilities?.cha?.mod ?? 0);
  const spendibili = Math.max(0, sp.value - 1);          // mai fino a zero
  const n = Math.clamp(Math.floor(quantita), 1, Math.min(tetto, spendibili));
  if (!n) {
    ui.notifications?.warn("Punti Spirito insufficienti: Vigore Spirituale non puo' "
      + "azzerare la riserva.");
    return null;
  }

  const attuali = actor.system.attributes.hp.temp ?? 0;
  await actor.update({ "system.attributes.hp.temp": Math.max(attuali, n) });
  await modifica(actor, -n, `Vigore Spirituale: ${n} Punti Ferita Temporanei`);
  return n;
}

/**
 * Ricalcola e salva il massimo. Serve dopo un cambio di livello o di Saggezza
 * quando il calcolo automatico e' disattivato.
 */
export async function ricalcolaMassimo(actor) {
  const sp = leggi(actor);
  if (!sp) return null;
  const max = massimo(actor);
  await actor.update({
    [`${percorso()}.max`]: max,
    [`${percorso()}.value`]: Math.min(sp.value, max)
  });
  return max;
}

/**
 * Aggancia il calcolo automatico del massimo.
 *
 * Si avvolge **prepareData**, non prepareDerivedData, per un motivo preciso:
 * Actor5e.prepareData() chiama _prepareSpellcasting() DOPO prepareDerivedData, ed e'
 * li' che vengono popolati gli Slot Incantesimo. Agganciandosi prima, slotIncantesimo()
 * leggerebbe sempre zero e il massimo risulterebbe piu' basso del dovuto.
 *
 * Con libWrapper si convive con gli altri moduli; senza, patch diretta.
 */
export function agganciaMassimo() {
  const patch = function (wrapped, ...args) {
    const out = wrapped(...args);
    try {
      if (S("massimoAutomatico") && this.type === "character") {
        const r = foundry.utils.getProperty(this, percorso());
        if (r?.label) r.max = massimo(this);
      }
    } catch (err) {
      console.error("[Nightfell] calcolo del massimo Punti Spirito fallito", err);
    }
    return out;
  };

  if (game.modules.get("lib-wrapper")?.active) {
    libWrapper.register(MOD, "CONFIG.Actor.documentClass.prototype.prepareData",
      patch, "WRAPPER");
  } else {
    const proto = CONFIG.Actor.documentClass.prototype;
    const originale = proto.prepareData;
    proto.prepareData = function (...args) {
      return patch.call(this, originale.bind(this), ...args);
    };
  }
}

export { POSSEDUTO };
