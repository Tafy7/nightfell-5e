/**
 * Perdita di Punti Spirito per il lancio di incantesimi — manuale p. 148.
 *
 *   Ogni volta che un personaggio lancia un incantesimo di livello 1 o superiore
 *   perde 1 Punto Spirito, a meno che l'incantesimo non sia un Incantesimo Consacrato.
 *
 *   E' Consacrato ogni incantesimo che infligga danni radiosi, oppure contenga le
 *   parole "sacro", "divino", "della fede" nel nome; tutti gli incantesimi della
 *   Scuola della Magia Lunare sono da considerarsi Consacrati.
 */

import { MOD, PAROLE_CONSACRATE, SCUOLA_LUNARE } from "./const.mjs";
import { S, say } from "./util.mjs";
import { leggi, modifica } from "./spirito.mjs";

/**
 * Un incantesimo e' Consacrato?
 * L'ordine dei controlli va dal piu' esplicito al piu' inferito, cosi' una flag
 * manuale vince sempre sull'euristica del nome.
 * @param {Item5e} item
 * @returns {boolean}
 */
export function isConsacrato(item) {
  if (!item) return false;

  // 1. Marcatura esplicita: ha sempre l'ultima parola, in entrambi i sensi.
  const flag = item.getFlag(MOD, "consacrato");
  if (flag === true) return true;
  if (flag === false) return false;

  // 2. Scuola della Magia Lunare.
  if (item.system?.school === SCUOLA_LUNARE) return true;

  // 3. Parole nel nome.
  const nome = item.name.toLowerCase();
  if (PAROLE_CONSACRATE.some(p => nome.includes(p))) return true;

  // 4. Infligge danni radiosi in una qualunque delle sue attivita'.
  for (const att of item.system?.activities ?? []) {
    for (const parte of att.damage?.parts ?? []) {
      const tipi = parte.types instanceof Set ? [...parte.types] : (parte.types ?? []);
      if (tipi.includes("radiant")) return true;
    }
  }
  return false;
}

export function aggancia() {
  // Questo hook scatta sul client che ha usato l'attivita': niente doppi conteggi.
  Hooks.on("dnd5e.postUseActivity", async (activity) => {
    if (!S("perditaIncantesimi")) return;

    const item = activity?.item;
    const actor = item?.actor;
    if (!actor || !leggi(actor)) return;
    if (item.type !== "spell") return;
    if ((item.system.level ?? 0) < 1) return;          // i trucchetti non costano

    if (isConsacrato(item)) {
      if (S("annunciaConsacrati")) {
        await say(actor, `<em>${item.name}</em> e' un <strong>Incantesimo Consacrato</strong>:
          nessuna perdita di Punti Spirito.`, { gmOnly: true });
      }
      return;
    }
    await modifica(actor, -1, `Lancio di <em>${item.name}</em> (incantesimo non Consacrato)`);
  });
}
