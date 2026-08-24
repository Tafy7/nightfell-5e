/* ============================================================================
   NIGHTFELL — Sistema scheda
   Macro di tipo "Script". Seleziona il token e lancia.

   Manutenzione una tantum di una scheda importata:
   toglie il contatore doppio dei Punti Spirito, lasciando un solo numero vero.

   La riserva vera e' la RISORSA dell'attore (quella agganciata alla barra 2 del
   token). L'item "Punti Spirito" fra i Privilegi era nato come specchio, ma due
   contatori che possono divergere sono peggio di uno solo: qui gli si tolgono
   gli utilizzi e resta come scheda delle regole, senza numeri.
   ========================================================================== */

(async () => {
  const actor = canvas.tokens.controlled[0]?.actor ?? game.user.character;
  if (!actor) return ui.notifications.warn("Seleziona il token del personaggio.");

  const risorsa = game.settings.get("nightfell-5e", "risorsa");
  const r = actor.system.resources?.[risorsa];
  if (!r?.label) return ui.notifications.error(
    `${actor.name} non ha una risorsa "${risorsa}" con etichetta: impostala prima.`);

  const specchi = actor.items.filter(i =>
    (i.system.identifier === "punti-spirito" || i.name.trim().toLowerCase() === "punti spirito")
    && i.system.uses?.max);

  if (!specchi.length) {
    return ui.notifications.info(
      `Niente da sistemare: un solo contatore, ${r.value} / ${r.max} Punti Spirito.`);
  }

  await actor.updateEmbeddedDocuments("Item", specchi.map(i => ({
    _id: i.id,
    "system.uses.max": "",
    "system.uses.spent": 0,
    "system.uses.recovery": []
  })));

  ChatMessage.create({
    whisper: [game.user.id],
    content: `<div class="nightfell-card"><h3>Nightfell — Scheda sistemata</h3>
      <p>Tolto il contatore da <strong>${specchi.length}</strong> item
      (${specchi.map(i => i.name).join(", ")}): restano come riferimento delle regole.</p>
      <p>Contatore unico: <strong>${r.value} / ${r.max}</strong> Punti Spirito,
      nella risorsa <em>${risorsa}</em> e sulla barra 2 del token.</p></div>`
  });
  ui.notifications.info(`Contatore unico: ${r.value} / ${r.max} Punti Spirito.`);
})();
