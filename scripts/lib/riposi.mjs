/**
 * Recupero dei Punti Spirito — manuale p. 149.
 *
 *   Riposo Breve: congiuntamente ai Punti Ferita, si recuperano Punti Spirito pari a
 *   1 + il modificatore di Saggezza (minimo 1) moltiplicato per i Dadi Vita spesi.
 *   Un personaggio puo' spendere Dadi Vita al solo fine di recuperare Punti Spirito.
 *
 *   Riposo Lungo: si recuperano Punti Spirito pari al punteggio piu' alto fra
 *   Intelligenza, Saggezza e Carisma.
 */

import { S, say } from "./util.mjs";
import { leggi, modifica } from "./spirito.mjs";
import { azzeraGiornata } from "./abietto.mjs";
import { isPosseduto } from "./possessione.mjs";

/** Punti Spirito recuperati per ogni Dado Vita speso. */
export function perDadoVita(actor) {
  return Math.max(1, 1 + (actor.system.abilities?.wis?.mod ?? 0));
}

/** Punti Spirito recuperati da un Riposo Lungo. */
export function daRiposoLungo(actor) {
  const a = actor.system.abilities;
  return Math.max(a.int.value, a.wis.value, a.cha.value);
}

export async function riposoBreve(actor, dadiVitaSpesi) {
  if (!leggi(actor) || !dadiVitaSpesi) return null;
  const per = perDadoVita(actor);
  return modifica(actor, per * dadiVitaSpesi,
    `Riposo Breve (${per} x ${dadiVitaSpesi} Dadi Vita spesi)`);
}

export async function riposoLungo(actor) {
  if (!leggi(actor)) return null;
  await azzeraGiornata(actor);
  const a = actor.system.abilities;
  const guadagno = daRiposoLungo(actor);
  return modifica(actor, guadagno,
    `Riposo Lungo (punteggio piu' alto fra INT ${a.int.value}, SAG ${a.wis.value}, CAR ${a.cha.value})`);
}

export function aggancia() {
  Hooks.on("dnd5e.restCompleted", async (actor, result, config) => {
    if (!S("riposi") || !leggi(actor)) return;

    const lungo = config?.type === "long" || result?.longRest === true;

    if (lungo) {
      // Il Riposo Lungo azzera la memoria dei Nemici Abietti anche per un Posseduto,
      // che pero' non recupera Punti Spirito.
      await azzeraGiornata(actor);
      if (isPosseduto(actor)) {
        await say(actor, `<strong>Posseduto:</strong> il riposo non restituisce Punti Spirito.
          Serve un rituale di purificazione.`);
        return;
      }
      await riposoLungo(actor);
      return;
    }

    // deltas.hitDice e' negativo quando i dadi sono stati spesi.
    const spesi = Math.abs(result?.deltas?.hitDice ?? result?.dhd ?? 0);
    if (!spesi) return;
    await riposoBreve(actor, spesi);
  });
}
