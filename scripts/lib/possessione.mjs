/**
 * Possessione — manuale p. 150.
 *
 * Un personaggio ridotto a 0 Punti Spirito e' Posseduto:
 *  - non recupera Punti Spirito in alcun modo;
 *  - se ridotto a 0 Punti Ferita muore, senza Tiro Salvezza contro Morte;
 *  - ogni ulteriore perdita di Punti Spirito diventa un livello di indebolimento.
 *
 * Si esce solo con un rituale: Benedizione Lunare o Interdizione dal Maligno,
 * che riporta il personaggio a 1 Punto Spirito.
 */

import { POSSEDUTO } from "./const.mjs";
import { S, say, sonoIlGM } from "./util.mjs";

export function isPosseduto(actor) {
  return actor?.statuses?.has(POSSEDUTO) ?? false;
}

/**
 * Registra la condizione fra quelle di dnd5e.
 *
 * NON si spinge su CONFIG.statusEffects: dnd5e lo **ricostruisce da zero** nell'hook
 * i18nInit, a partire da CONFIG.DND5E.statusEffects e CONFIG.DND5E.conditionTypes.
 * Qualunque cosa aggiunta prima viene buttata via. Registrandola qui invece, dnd5e la
 * include nella ricostruzione e le assegna anche un _id valido.
 *
 * Va chiamata in `init`, che precede `i18nInit`.
 */
export function registraCondizione() {
  CONFIG.DND5E.conditionTypes[POSSEDUTO] = {
    name: "NIGHTFELL.Posseduto",
    img: "icons/magic/unholy/strike-body-explode-disintegrate.webp",
    pseudo: true            // non ha un riferimento nel manuale del sistema
  };
}

export async function possiedi(actor) {
  if (!S("possessione") || isPosseduto(actor)) return;
  await actor.toggleStatusEffect(POSSEDUTO, { active: true });
  await say(actor, `<p class="nightfell-posseduto">${actor.name} e' POSSEDUTO.</p>
    <ul>
      <li>Non puo' recuperare Punti Spirito in alcun modo.</li>
      <li>A 0 Punti Ferita muore, senza Tiro Salvezza contro Morte.</li>
      <li>Ogni ulteriore perdita di Punti Spirito diventa un livello di indebolimento.</li>
    </ul>
    <p><em>Serve un rituale di purificazione: Benedizione Lunare o Interdizione dal Maligno.</em></p>`);
}

/**
 * Libera dalla Possessione. Il manuale: il personaggio torna a 1 Punto Spirito e
 * recupera i Livelli di Indebolimento accumulati per questa via.
 */
export async function purifica(actor) {
  if (!isPosseduto(actor)) {
    ui.notifications?.info(`${actor.name} non e' Posseduto.`);
    return false;
  }
  const { percorso } = await import("./spirito.mjs");
  await actor.toggleStatusEffect(POSSEDUTO, { active: false });
  await actor.update({
    [`${percorso()}.value`]: 1,
    "system.attributes.exhaustion": 0
  });
  await say(actor, `Il rituale ha successo. <strong>${actor.name}</strong> e' liberato dalla
    Possessione, torna a <strong>1 Punto Spirito</strong> e recupera i Livelli di Indebolimento.
    <br /><em>Ogni ulteriore perdita si risana con i metodi normali.</em>`);
  return true;
}

/** Morte immediata: niente Tiri Salvezza contro Morte per un Posseduto. */
async function muori(actor) {
  await actor.update({ "system.attributes.death.failure": 3 });
  if (!actor.statuses.has("dead")) await actor.toggleStatusEffect("dead", { active: true });
  await say(actor, `<p class="nightfell-posseduto">${actor.name} muore.</p>
    <p>Un personaggio Posseduto ridotto a 0 Punti Ferita non puo' ricorrere al consueto
    Tiro Salvezza contro Morte e va irrimediabilmente incontro al suo destino.</p>`);
}

export function agganciaMorte() {
  // dnd5e non ha un hook PRIMA del tiro: si intercetta quello subito dopo e lo si annulla.
  Hooks.on("dnd5e.rollDeathSaveV2", (rolls, details) => {
    const actor = details?.subject;
    if (!S("possessione") || !actor || !isPosseduto(actor)) return;
    muori(actor);
    return false;
  });

  // Percorso principale: i Punti Ferita arrivano a 0 mentre si e' Posseduti.
  Hooks.on("updateActor", (actor, changed, options, userId) => {
    if (game.user.id !== userId) return;
    if (!S("possessione") || !isPosseduto(actor)) return;
    const hp = foundry.utils.getProperty(changed, "system.attributes.hp.value");
    if (hp === undefined || hp > 0) return;
    if (actor.statuses.has("dead")) return;
    muori(actor);
  });
}
