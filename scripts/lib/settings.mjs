/** Impostazioni del modulo. Ogni meccanica ha il suo interruttore. */

import { MOD } from "./const.mjs";

export function registra() {
  const reg = (key, data) => game.settings.register(MOD, key, {
    scope: "world", config: true, ...data
  });

  // --- Punti Spirito
  reg("risorsa", {
    name: "NIGHTFELL.Settings.Risorsa.Name",
    hint: "NIGHTFELL.Settings.Risorsa.Hint",
    type: String, default: "primary",
    choices: {
      primary: "NIGHTFELL.Settings.Risorsa.Primary",
      secondary: "NIGHTFELL.Settings.Risorsa.Secondary",
      tertiary: "NIGHTFELL.Settings.Risorsa.Tertiary"
    }
  });
  reg("massimoAutomatico", {
    name: "NIGHTFELL.Settings.MassimoAutomatico.Name",
    hint: "NIGHTFELL.Settings.MassimoAutomatico.Hint",
    type: Boolean, default: true,
    requiresReload: true
  });

  // --- Perdite
  reg("perditaIncantesimi", {
    name: "NIGHTFELL.Settings.PerditaIncantesimi.Name",
    hint: "NIGHTFELL.Settings.PerditaIncantesimi.Hint",
    type: Boolean, default: true
  });
  reg("annunciaConsacrati", {
    name: "NIGHTFELL.Settings.AnnunciaConsacrati.Name",
    hint: "NIGHTFELL.Settings.AnnunciaConsacrati.Hint",
    type: Boolean, default: false
  });
  reg("nemicoAbietto", {
    name: "NIGHTFELL.Settings.NemicoAbietto.Name",
    hint: "NIGHTFELL.Settings.NemicoAbietto.Hint",
    type: Boolean, default: true
  });
  reg("memoriaAbietti", {
    name: "NIGHTFELL.Settings.MemoriaAbietti.Name",
    hint: "NIGHTFELL.Settings.MemoriaAbietti.Hint",
    type: String, default: "tipo",
    choices: {
      tipo: "NIGHTFELL.Settings.MemoriaAbietti.Tipo",
      creatura: "NIGHTFELL.Settings.MemoriaAbietti.Creatura",
      sempre: "NIGHTFELL.Settings.MemoriaAbietti.Sempre"
    }
  });
  reg("dannoSpirituale", {
    name: "NIGHTFELL.Settings.DannoSpirituale.Name",
    hint: "NIGHTFELL.Settings.DannoSpirituale.Hint",
    type: Boolean, default: true
  });

  // --- Possessione e reti di sicurezza
  reg("possessione", {
    name: "NIGHTFELL.Settings.Possessione.Name",
    hint: "NIGHTFELL.Settings.Possessione.Hint",
    type: Boolean, default: true
  });
  reg("reteDiSicurezza", {
    name: "NIGHTFELL.Settings.ReteDiSicurezza.Name",
    hint: "NIGHTFELL.Settings.ReteDiSicurezza.Hint",
    type: Boolean, default: true
  });
  reg("reteDiSicurezzaPopup", {
    name: "NIGHTFELL.Settings.ReteDiSicurezzaPopup.Name",
    hint: "NIGHTFELL.Settings.ReteDiSicurezzaPopup.Hint",
    type: Boolean, default: true
  });

  // --- Recuperi
  reg("riposi", {
    name: "NIGHTFELL.Settings.Riposi.Name",
    hint: "NIGHTFELL.Settings.Riposi.Hint",
    type: Boolean, default: true
  });

  // --- Regole opzionali del manuale
  reg("tentazione", {
    name: "NIGHTFELL.Settings.Tentazione.Name",
    hint: "NIGHTFELL.Settings.Tentazione.Hint",
    type: Boolean, default: false
  });
  reg("assaggio", {
    name: "NIGHTFELL.Settings.Assaggio.Name",
    hint: "NIGHTFELL.Settings.Assaggio.Hint",
    type: Boolean, default: false
  });

  // --- Fasi successive, disattivate finche' non sono implementate
  reg("armiTetre", {
    name: "NIGHTFELL.Settings.ArmiTetre.Name",
    hint: "NIGHTFELL.Settings.ArmiTetre.Hint",
    type: Boolean, default: false
  });
  reg("fasiLunari", {
    name: "NIGHTFELL.Settings.FasiLunari.Name",
    hint: "NIGHTFELL.Settings.FasiLunari.Hint",
    type: Boolean, default: false
  });
}
