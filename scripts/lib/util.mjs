/** Utilita' condivise: log, messaggi in chat, permessi. */

import { MOD } from "./const.mjs";

export const S = (key) => game.settings.get(MOD, key);

export function log(...args) {
  console.log("%c[Nightfell]", "color:#a06fd0;font-weight:bold", ...args);
}

export function warn(...args) {
  console.warn("%c[Nightfell]", "color:#c8a02c;font-weight:bold", ...args);
}

/**
 * Messaggio in chat con l'aspetto del modulo.
 * @param {Actor5e} actor
 * @param {string}  html
 * @param {object}  [opts]
 * @param {boolean} [opts.gmOnly]  Sussurra solo ai GM.
 */
export function say(actor, html, { gmOnly = false } = {}) {
  const data = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="nightfell-card"><h3>Nightfell</h3>${html}</div>`
  };
  if (gmOnly) data.whisper = ChatMessage.getWhisperRecipients("GM").map(u => u.id);
  return ChatMessage.create(data);
}

/**
 * Vero se questo client e' quello che deve agire per conto del gruppo.
 * Serve a non far eseguire la stessa automazione a ogni client connesso.
 */
export function sonoIlGM() {
  return game.user.id === game.users.activeGM?.id;
}

/**
 * Chi deve applicare una modifica a un attore: chi lo possiede, se collegato;
 * altrimenti il GM attivo. Evita il doppio conteggio e i "permessi negati".
 */
export function possoAgire(actor) {
  if (actor.isOwner && !game.user.isGM) return true;
  return sonoIlGM();
}

/** Tira una formula e la annuncia in chat. Ritorna il totale. */
export async function tira(actor, formula, flavor) {
  const roll = await new Roll(formula, actor.getRollData()).evaluate();
  await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor });
  return roll.total;
}
