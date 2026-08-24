/* ============================================================================
   NIGHTFELL — Collaudo F1
   Macro di tipo "Script". Seleziona il token del PG e lancia.

   Verifica da sola quasi tutta F1 e stampa un referto in chat.
   Tocca la scheda ma RIPRISTINA tutto alla fine: Punti Spirito, indebolimento,
   condizione Posseduto e usi del Mantello tornano come li ha trovati.
   ========================================================================== */

(async () => {
  const out = [];
  const ok = (m) => out.push(`<li style="color:#4a9d5f">✓ ${m}</li>`);
  const ko = (m) => out.push(`<li style="color:#c0392b"><strong>✗ ${m}</strong></li>`);
  const nb = (m) => out.push(`<li style="opacity:.7">· ${m}</li>`);
  const titolo = (m) => out.push(`</ul><p style="margin:.6em 0 .2em"><strong>${m}</strong></p><ul style="margin:0">`);

  /* ---------------------------------------------------------------- setup */
  const actor = canvas.tokens.controlled[0]?.actor ?? game.user.character;
  if (!actor) return ui.notifications.error("Seleziona il token del personaggio.");

  const mod = game.modules.get("nightfell-5e");
  if (!mod?.active) return ui.notifications.error("Il modulo nightfell-5e non è attivo.");
  const NF = game.nightfell;
  if (!NF) return ui.notifications.error("game.nightfell non esiste: il modulo non è partito.");

  out.push("<ul style='margin:0'>");

  /* --------------------------------------------------------- 1. presenza */
  titolo("1 · Modulo e API");
  ok(`modulo attivo, versione ${mod.version}`);
  nb("collaudo v2 — se leggi una versione diversa da questa, la macro in Foundry è vecchia");
  const funzioni = ["leggi", "massimo", "modifica", "vigoreSpirituale", "isPosseduto",
    "purifica", "isConsacrato", "nemicoAbietto", "dannoSpirituale", "formulaPerGS",
    "riposoBreve", "riposoLungo", "ricalcolaMassimo"];
  const mancanti = funzioni.filter(f => typeof NF[f] !== "function");
  mancanti.length ? ko(`API incomplete: ${mancanti.join(", ")}`)
                  : ok(`${funzioni.length} funzioni in game.nightfell`);
  nb(`moduli rilevati: ${Object.entries(NF.env).filter(([, v]) => v)
      .map(([k, v]) => v === true ? k : `${k}=${v}`).join(", ") || "nessuno"}`);

  /* -------------------------------------------------------- 2. impostazioni */
  titolo("2 · Impostazioni");
  const chiavi = ["risorsa", "massimoAutomatico", "perditaIncantesimi", "nemicoAbietto",
    "possessione", "reteDiSicurezza", "riposi", "tentazione", "assaggio"];
  const assenti = chiavi.filter(k => {
    try { game.settings.get("nightfell-5e", k); return false; } catch { return true; }
  });
  assenti.length ? ko(`impostazioni non registrate: ${assenti.join(", ")}`)
                 : ok(`${chiavi.length} impostazioni raggiungibili`);
  // game.settings.settings e' una Map: Object.values() restituirebbe [] e il
  // controllo passerebbe sempre. Si itera la Map e si chiede a i18n se traduce.
  const nostre = [...game.settings.settings.values()].filter(s => s.namespace === "nightfell-5e");
  const grezze = nostre.filter(s =>
    typeof s.name === "string" && game.i18n.localize(s.name) === s.name);
  if (grezze.length) {
    ko(`${grezze.length} etichette non tradotte in "${game.i18n.lang}" — es. ${grezze[0].name}`);
    nb(`serve la traduzione in lang/${game.i18n.lang}.json`);
  } else ok(`${nostre.length} etichette tradotte in "${game.i18n.lang}"`);

  /* ------------------------------------------------------ 3. condizione */
  titolo("3 · Condizione Posseduto");
  const idCond = NF.POSSEDUTO ?? "nightfellPosseduto";
  const cond = CONFIG.statusEffects.find(e => e.id === idCond);
  if (!cond) {
    ko(`condizione "${idCond}" non fra CONFIG.statusEffects`);
    nb("dnd5e ricostruisce l'array su i18nInit: va registrata in CONFIG.DND5E.conditionTypes");
  } else {
    ok(`condizione registrata come "${idCond}"`);
    /^[a-zA-Z0-9]{16}$/.test(cond._id ?? "")
      ? ok(`_id valido: ${cond._id}`)
      : ko(`_id "${cond._id}" non valido: servono 16 caratteri alfanumerici`);
  }

  /* ----------------------------------------------------- 4. Punti Spirito */
  titolo("4 · Punti Spirito");
  const sp = NF.leggi(actor);
  if (!sp) {
    ko("l'attore non ha una risorsa con etichetta: imposta 'Punti Spirito' nelle Risorse");
    return stampa();
  }
  ok(`risorsa trovata: ${sp.value} / ${sp.max} — "${sp.label}"`);

  const wis = actor.system.abilities.wis.mod;
  const liv = actor.system.details.level;
  const atteso = NF.massimo(actor);
  const base = (5 + wis) * liv;
  const slot = atteso - base;
  const formula = `(5 + ${wis}) × ${liv} = ${base}${slot ? ` + ${slot} da slot incantesimo` : ""}`;
  if (sp.max === atteso) {
    ok(`massimo corretto: ${formula} = ${atteso}`);
  } else {
    ko(`massimo ${sp.max}, atteso ${atteso} — ${formula}`);
    nb(game.settings.get("nightfell-5e", "massimoAutomatico")
      ? "il calcolo e' attivo ma non si applica: il wrapper e' agganciato troppo tardi?"
      : "il calcolo automatico e' spento nelle impostazioni");
  }

  /* ---------------------------------------------- SNAPSHOT prima di toccare */
  const risorsa = game.settings.get("nightfell-5e", "risorsa");
  const via = `system.resources.${risorsa}.value`;
  const mantelloItem = actor.items.find(i =>
    i.getFlag("nightfell-5e", "reteDiSicurezza") || i.name.toLowerCase().includes("mantello dello spirito"));
  const snap = {
    sp: sp.value,
    exhaustion: actor.system.attributes.exhaustion ?? 0,
    posseduto: NF.isPosseduto(actor),
    mantelloSpent: mantelloItem?.system.uses?.spent ?? null,
    abietti: actor.getFlag("nightfell-5e", "abiettiVisti") ?? null
  };

  try {
    /* ------------------------------------------------ 5. perdita e recupero */
    titolo("5 · Perdita e recupero");
    await actor.update({ [via]: sp.max });
    await NF.modifica(actor, -5);
    let v = NF.leggi(actor).value;
    v === sp.max - 5 ? ok(`−5 applicato: ${sp.max} → ${v}`) : ko(`−5 atteso ${sp.max - 5}, ottenuto ${v}`);

    await NF.modifica(actor, +3);
    v = NF.leggi(actor).value;
    v === sp.max - 2 ? ok(`+3 applicato: ${v}`) : ko(`+3 atteso ${sp.max - 2}, ottenuto ${v}`);

    await NF.modifica(actor, +999);
    v = NF.leggi(actor).value;
    v === sp.max ? ok("il recupero non supera il massimo") : ko(`sforato il massimo: ${v}`);

    /* ------------------------------------------------------- 6. Mantello */
    titolo("6 · Rete di sicurezza");
    if (!mantelloItem) {
      nb("nessun Mantello dello Spirito equipaggiato: prova saltata");
    } else if ((mantelloItem.system.uses?.value ?? 0) <= 0) {
      nb(`${mantelloItem.name} ha 0 usi disponibili: prova saltata`);
    } else {
      await NF.modifica(actor, -9999, "collaudo: azzeramento");
      v = NF.leggi(actor).value;
      const poss = NF.isPosseduto(actor);
      if (v > 0 && !poss) ok(`il Mantello è scattato: riserva a ${v}, Possessione scongiurata`);
      else if (poss) ko("è scattata la Possessione invece del Mantello");
      else ko(`riserva a ${v} e nessuna Possessione: stato incoerente`);
    }

    /* ---------------------------------------------------- 7. Possessione */
    titolo("7 · Possessione");
    await NF.modifica(actor, -9999, "collaudo: azzeramento definitivo");
    if (NF.isPosseduto(actor)) {
      ok("condizione Posseduto applicata a 0 Punti Spirito");
      const exPrima = actor.system.attributes.exhaustion ?? 0;
      await NF.modifica(actor, -3, "collaudo: perdita da Posseduto");
      // dnd5e deriva system.attributes.exhaustion dall'ActiveEffect "exhaustion",
      // che crea in _onUpdateExhaustion DOPO che l'update si e' risolto: leggerlo
      // subito darebbe ancora il valore vecchio.
      await new Promise(r => setTimeout(r, 250));
      const exDopo = actor.system.attributes.exhaustion ?? 0;
      exDopo === exPrima + 1 ? ok(`la perdita è diventata indebolimento (${exPrima} → ${exDopo})`)
                             : ko(`indebolimento atteso ${exPrima + 1}, ottenuto ${exDopo}`);
      await NF.modifica(actor, +10, "collaudo: recupero da Posseduto");
      NF.leggi(actor).value === 0 ? ok("un Posseduto non recupera Punti Spirito")
                                  : ko("il Posseduto ha recuperato Punti Spirito");
      await NF.purifica(actor);
      (!NF.isPosseduto(actor) && NF.leggi(actor).value === 1)
        ? ok("purificazione riuscita: torna a 1 Punto Spirito")
        : ko("la purificazione non ha ripulito lo stato");
    } else ko("la condizione Posseduto non è scattata a 0 Punti Spirito");

    /* ------------------------------------------------- 8. Consacrati */
    titolo("8 · Incantesimi Consacrati");
    const pack = game.packs.get("dnd5e.spells");
    if (!pack) nb("compendio dnd5e.spells non trovato: prova saltata");
    else {
      const idx = await pack.getIndex();
      const casi = [["Sacred Flame", true], ["Divine Favor", true],
                    ["Magic Missile", false], ["Fireball", false]];
      for (const [nome, attesoC] of casi) {
        const voce = idx.find(i => i.name === nome);
        if (!voce) { nb(`${nome} non nel compendio`); continue; }
        const doc = await pack.getDocument(voce._id);
        const r = NF.isConsacrato(doc);
        r === attesoC ? ok(`${nome} → ${r ? "Consacrato" : "non Consacrato"}`)
                      : ko(`${nome} → ${r ? "Consacrato" : "non Consacrato"}, atteso il contrario`);
      }
    }

    /* ---------------------------------------------------- 9. tabelle */
    titolo("9 · Tabelle del manuale");
    const gsAttesi = [[1, "1d2"], [3, "1d4"], [6, "1d6"], [9, "2d4"],
                      [12, "2d6"], [16, "3d6"], [19, "5d4"], [24, "6d4"]];
    const errati = gsAttesi.filter(([gs, f]) => NF.formulaPerGS(gs) !== f);
    errati.length ? ko(`danno spirituale errato per GS ${errati.map(e => e[0]).join(", ")}`)
                  : ok("tabella del danno spirituale corretta");

    const perDV = Math.max(1, 1 + wis);
    const a = actor.system.abilities;
    const rl = Math.max(a.int.value, a.wis.value, a.cha.value);
    nb(`riposo breve: ${perDV} Punti Spirito per Dado Vita speso`);
    nb(`riposo lungo: ${rl} Punti Spirito (il più alto fra INT/SAG/CAR)`);

  } finally {
    /* ------------------------------------------------------- RIPRISTINO */
    titolo("Ripristino");
    if (NF.isPosseduto(actor) && !snap.posseduto) {
      const fx = actor.effects.filter(e => e.statuses?.has("nightfell-posseduto"));
      if (fx.length) await actor.deleteEmbeddedDocuments("ActiveEffect", fx.map(e => e.id));
    }
    await actor.update({ [via]: snap.sp, "system.attributes.exhaustion": snap.exhaustion });
    if (mantelloItem && snap.mantelloSpent !== null) {
      await mantelloItem.update({ "system.uses.spent": snap.mantelloSpent });
    }
    if (snap.abietti === null) await actor.unsetFlag("nightfell-5e", "abiettiVisti");
    ok(`scheda ripristinata: ${snap.sp} Punti Spirito, indebolimento ${snap.exhaustion}`);
    out.push("</ul>");
    stampa();
  }

  function stampa() {
    const errori = out.filter(r => r.includes("✗")).length;
    const testa = errori
      ? `<p style="color:#c0392b;font-size:15px"><strong>${errori} problemi</strong></p>`
      : `<p style="color:#4a9d5f;font-size:15px"><strong>F1 collaudata: tutto a posto</strong></p>`;
    ChatMessage.create({
      whisper: [game.user.id],
      content: `<div class="nightfell-card"><h3>Nightfell — Collaudo F1</h3>
        <p style="opacity:.75;margin:.2em 0">${actor.name}</p>${testa}${out.join("")}</div>`
    });
    console.log("[Nightfell] collaudo completato:", errori ? `${errori} problemi` : "tutto a posto");
  }
})();
