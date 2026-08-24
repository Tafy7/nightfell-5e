/**
 * Regole opzionali — manuale p. 148.
 *
 * Tentazione Irresistibile
 *   Ogni volta che il personaggio cede alle proprie ossessioni, ai propri vizi, rancori
 *   o alla disperazione, il NM puo' proporgli di accettare una perdita di 1d4/1d6/1d8/1d10
 *   Punti Spirito, ottenendo in cambio un bonus pari al risultato del dado a tutte le
 *   prove di Caratteristica, Tiri Salvezza e Tiri per Colpire effettuati entro la fine
 *   del turno successivo.
 *
 * Assaggio dell'Oscurita'
 *   Un personaggio ridotto a 0 Punti Ferita puo' riprendere conoscenza tornando a
 *   1 Punto Ferita, perdendo Punti Spirito pari al suo livello. Una volta per Riposo Lungo.
 */

import { MOD, DADI_TENTAZIONE } from "./const.mjs";
import { S, say } from "./util.mjs";
import { leggi, modifica } from "./spirito.mjs";

/**
 * Cede alla Tentazione: perde Punti Spirito e ottiene il bonus corrispondente
 * fino alla fine del turno successivo.
 * @param {Actor5e} actor
 * @param {string}  dado  Uno fra 1d4, 1d6, 1d8, 1d10.
 */
export async function tentazione(actor, dado = "1d4") {
  if (!S("tentazione") || !leggi(actor)) return null;
  if (!DADI_TENTAZIONE.includes(dado)) {
    ui.notifications?.warn(`Dado non valido: ${dado}. Ammessi: ${DADI_TENTAZIONE.join(", ")}.`);
    return null;
  }

  const roll = await new Roll(dado).evaluate();
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `Tentazione Irresistibile (${dado})`
  });
  const n = roll.total;

  await actor.createEmbeddedDocuments("ActiveEffect", [{
    name: `Tentazione Irresistibile (+${n})`,
    img: "icons/magic/unholy/strike-body-explode-disintegrate.webp",
    duration: { rounds: 2 },
    flags: { [MOD]: { tentazione: n } },
    changes: [
      { key: "system.bonuses.abilities.check", mode: 2, value: `+${n}` },
      { key: "system.bonuses.abilities.save", mode: 2, value: `+${n}` },
      { key: "system.bonuses.mwak.attack", mode: 2, value: `+${n}` },
      { key: "system.bonuses.rwak.attack", mode: 2, value: `+${n}` },
      { key: "system.bonuses.msak.attack", mode: 2, value: `+${n}` },
      { key: "system.bonuses.rsak.attack", mode: 2, value: `+${n}` }
    ]
  }]);

  await modifica(actor, -n, "Tentazione Irresistibile");
  await say(actor, `${actor.name} cede alle proprie ombre: <strong>+${n}</strong> a prove di
    Caratteristica, Tiri Salvezza e Tiri per Colpire fino alla fine del prossimo turno.`);
  return n;
}

/**
 * Assaggio dell'Oscurita': da 0 Punti Ferita si torna a 1, perdendo Punti Spirito
 * pari al livello. Una volta per Riposo Lungo.
 */
export async function assaggioOscurita(actor) {
  if (!S("assaggio") || !leggi(actor)) return null;

  if ((actor.system.attributes.hp.value ?? 0) > 0) {
    ui.notifications?.warn("Assaggio dell'Oscurita' e' utilizzabile solo a 0 Punti Ferita.");
    return null;
  }
  if (actor.getFlag(MOD, "assaggioUsato")) {
    ui.notifications?.warn("Assaggio dell'Oscurita' e' gia' stato usato: serve un Riposo Lungo.");
    return null;
  }

  const livello = actor.system.details?.level ?? 1;
  await actor.update({
    "system.attributes.hp.value": 1,
    "system.attributes.death.success": 0,
    "system.attributes.death.failure": 0
  });
  await actor.setFlag(MOD, "assaggioUsato", true);
  await say(actor, `${actor.name} si sofferma nell'oscurita' e vi cerca la forza per tornare:
    riprende conoscenza a <strong>1 Punto Ferita</strong>.`);
  await modifica(actor, -livello, "Assaggio dell'Oscurita'");
  return livello;
}

export function aggancia() {
  // Il Riposo Lungo restituisce l'uso di Assaggio dell'Oscurita'.
  Hooks.on("dnd5e.restCompleted", async (actor, result, config) => {
    const lungo = config?.type === "long" || result?.longRest === true;
    if (lungo && actor.getFlag(MOD, "assaggioUsato")) {
      await actor.unsetFlag(MOD, "assaggioUsato");
    }
  });
}
