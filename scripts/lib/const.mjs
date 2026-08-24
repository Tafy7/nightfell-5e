/** Costanti condivise. Un solo posto in cui cambiare un identificativo. */

export const MOD = "nightfell-5e";

/**
 * Condizione applicata a 0 Punti Spirito.
 *
 * Niente trattini: dnd5e ne ricava l'_id con staticID("dnd5e" + id) troncando a 16
 * caratteri, e un trattino produrrebbe un ID documento non valido per Foundry.
 */
export const POSSEDUTO = "nightfellPosseduto";

/** Flag sull'attore: tipi di creatura gia' affrontati oggi (Nemico Abietto). */
export const FLAG_ABIETTI = "abiettiVisti";

/** Tipi di creatura che innescano il Tiro Salvezza di Nemico Abietto. */
export const TIPI_ABIETTI = ["aberration", "fiend", "undead"];

/**
 * Parole che rendono Consacrato un incantesimo.
 * Il manuale cita "sacro", "divino", "della fede"; le forme inglesi servono
 * perche' i compendi del sistema sono in inglese.
 */
export const PAROLE_CONSACRATE = [
  "sacro", "sacra", "divin", "della fede",
  "holy", "sacred", "divine", "faith"
];

/** Scuola di magia custom: tutti gli incantesimi della Magia Lunare sono Consacrati. */
export const SCUOLA_LUNARE = "lun";

/**
 * Danno spirituale suggerito dal manuale (p. 148) in funzione del Grado Sfida.
 * Ogni voce e' [GS massimo, formula].
 */
export const DANNO_SPIRITUALE = [
  [1, "1d2"], [4, "1d4"], [7, "1d6"], [10, "2d4"],
  [14, "2d6"], [17, "3d6"], [20, "5d4"], [Infinity, "6d4"]
];

/** Dadi della Tentazione Irresistibile (regola opzionale, p. 148). */
export const DADI_TENTAZIONE = ["1d4", "1d6", "1d8", "1d10"];
