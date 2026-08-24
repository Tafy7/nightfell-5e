/* ============================================================================
   NIGHTFELL — Avvia Collaudo
   Macro di tipo "Script". Da incollare UNA VOLTA SOLA.

   Non contiene il collaudo: lo scarica dal modulo ogni volta che la lanci.
   Quindi quando il file viene aggiornato, tu non devi toccare niente:
   basta rilanciare questa macro.
   ========================================================================== */

const FILE = "modules/nightfell-5e/tools/collaudo.js";

try {
  // Il parametro in coda serve a scavalcare la cache del browser: senza,
  // continueresti a eseguire la versione scaricata la prima volta.
  const risposta = await fetch(`${FILE}?v=${Date.now()}`);
  if (!risposta.ok) throw new Error(`${risposta.status} ${risposta.statusText}`);
  const codice = await risposta.text();
  await new Function(codice)();
} catch (err) {
  console.error("[Nightfell] avvio del collaudo fallito", err);
  ui.notifications.error(`Collaudo non avviato: ${err.message}. `
    + `Il file ${FILE} esiste?`);
}
