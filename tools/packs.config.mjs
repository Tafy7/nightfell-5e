/**
 * Elenco dei compendi del modulo.
 *
 * `src`   cartella dei sorgenti YAML sotto src/
 * `name`  nome del pack (finisce in packs/<name> e nell'UUID)
 * `type`  tipo di documento Foundry
 * `label` etichetta mostrata nella barra dei compendi
 *
 * Aggiungere qui una voce e poi replicarla in module.json → packs.
 */
export const PACKS = [
  { src: "classi",           name: "classi",           type: "Item",         label: "Nightfell — Classi" },
  { src: "sottoclassi",      name: "sottoclassi",      type: "Item",         label: "Nightfell — Sottoclassi" },
  { src: "feature-classe",   name: "feature-classe",   type: "Item",         label: "Nightfell — Privilegi di Classe" },
  { src: "razze",            name: "razze",            type: "Item",         label: "Nightfell — Razze" },
  { src: "feature-razziali", name: "feature-razziali", type: "Item",         label: "Nightfell — Tratti Razziali" },
  { src: "background",       name: "background",       type: "Item",         label: "Nightfell — Background" },
  { src: "oggetti",          name: "oggetti",          type: "Item",         label: "Nightfell — Oggetti" },
  { src: "incantesimi",      name: "incantesimi",      type: "Item",         label: "Nightfell — Incantesimi" },
  { src: "mostri",           name: "mostri",           type: "Actor",        label: "Nightfell — Bestiario" },
  { src: "feature-mostri",   name: "feature-mostri",   type: "Item",         label: "Nightfell — Capacità dei Mostri" },
  { src: "macro",            name: "macro",            type: "Macro",        label: "Nightfell — Macro" },
  { src: "tabelle",          name: "tabelle",          type: "RollTable",    label: "Nightfell — Tabelle" },
  { src: "regole",           name: "regole",           type: "JournalEntry", label: "Nightfell — Regole" }
];
