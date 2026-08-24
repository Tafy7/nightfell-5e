# Roadmap — Nightfell 5e

Ogni fase è pensata per stare in **una sessione di lavoro** e per lasciare il modulo
**installabile e funzionante** alla fine. Niente fasi che lasciano macerie.

Legenda: ☐ da fare · ◐ in corso · ☑ fatto

---

## F0 — Impalcatura e pubblicazione
> Obiettivo: un modulo vuoto ma vero, installabile da URL, che si aggiorna da solo.

- ☑ Struttura cartelle, `PROGETTO.md`, `ROADMAP.md`, `DIPENDENZE.md`
- ☑ `module.json`, `package.json`, `.gitignore`
- ☑ Workflow GitHub Actions per il release su tag
- ☑ Manuale indicizzato (`Materiale/MAPPA_MANUALE.md`) e golden template analizzati
- ☐ `workflow-release.yml` spostato in `.github/workflows/release.yml`
- ☐ Repo `Tafy7/nightfell-5e` creato, primo push, **v0.1.0** taggata
- ☐ Installazione verificata su Foundry da URL del manifest
- ☑ Importer di Capo analizzato (`templates/ANALISI.md`) — si tiene, non si riscrive
- ☐ I due importer portati in `src/macro/`

**Fatto quando:** incolli il manifest in Foundry, il modulo si installa, si attiva, non fa nulla.

---

## F1 — Meccaniche core
> Obiettivo: il cuore di Nightfell, indipendente dai contenuti.

- ☑ **Punti Spirito** — `lib/spirito.mjs`: risorsa, massimo `(5 + mod SAG) × livello + slot`
  (patti Warlock ×3), `modifica()` come unico punto di scrittura, Vigore Spirituale
- ☑ **Perdita da incantesimi** — `lib/incantesimi.mjs`: riconoscimento Consacrati a quattro
  livelli (flag esplicita → Scuola Lunare → parole nel nome → danno radioso)
- ☑ **Nemico Abietto** — `lib/abietto.mjs`: TS a inizio combattimento, un tiro per tipo di
  creatura col GS più alto presente, memoria giornaliera azzerata al Riposo Lungo
- ☑ **Danno spirituale** — `lib/danno-spirituale.mjs`: tabella per GS, API, aggancio Midi
  via flag `nightfell-5e.dannoSpirituale` sull'item del mostro
- ☑ **Possessione** — `lib/possessione.mjs`: condizione registrata, indebolimento, morte a 0 PF
- ☑ **Reti di sicurezza** — `lib/mantello.mjs`: meccanismo generico via flag, non solo il Mantello
- ☑ **Recuperi** — `lib/riposi.mjs`: riposo breve e lungo
- ☑ **Regole opzionali** — `lib/opzionali.mjs`: Tentazione Irresistibile, Assaggio dell'Oscurità
- ☑ **Impostazioni** — 14 interruttori, tutti tradotti in `lang/it.json`
- ☑ **API pubblica** `game.nightfell.*` — 16 funzioni
- ☑ **Smoke test** — `npm test` carica il modulo con un finto Foundry e verifica i calcoli
- ☑ **Prova in gioco su Foundry vero** — collaudo tutto verde, console pulita, massimo 63 corretto con gli slot

### ✅ F1 CHIUSA

Collaudata su Foundry 13.351 / dnd5e 5.3.3, con e senza moduli terzi.
Bug trovati e corretti durante la prova, tutti registrati fra le *Trappole* in `PROGETTO.md`:

| Sintomo | Causa vera |
|---|---|
| Massimo fermo a 48 invece di 63 | Il wrapper girava su `prepareDerivedData`, ma dnd5e popola gli Slot Incantesimo in `_prepareSpellcasting()`, che viene **dopo** |
| Condizione Posseduto assente | dnd5e ricostruisce `CONFIG.statusEffects` in `i18nInit`: va registrata in `CONFIG.DND5E.conditionTypes` |
| Etichette come `NIGHTFELL.Settings.*` | Foundry in inglese e `en.json` vuoto: non ripiega su un'altra lingua |
| Indebolimento letto 0 invece di 1 | `attributes.exhaustion` è derivato da un ActiveEffect creato *dopo* l'update |
| Doppio contatore dei Punti Spirito | L'item specchio aveva utilizzi propri che divergevano dalla risorsa |
| Nemico Abietto "non ritira" | **Non era un bug**: vedi *Letture del manuale* in `PROGETTO.md` |

Strumenti nati dalla prova, da riusare in ogni fase:

- `tools/smoke-test.mjs` — `npm test`, carica il modulo con un finto Foundry
- `tools/collaudo.js` + `tools/avvia-collaudo.js` — collaudo in gioco che **si aggiorna da solo**:
  la macro scarica il file dal modulo a ogni lancio, non va mai reincollata
- `tools/sistema-scheda.js` — manutenzione di una scheda importata

---

## F2 — Pipeline dei compendi
> Obiettivo: da YAML leggibile a pack LevelDB, con un comando.

- ☐ `npm run pack` / `npm run unpack` funzionanti
- ☐ Generatore di ID deterministici condiviso (`tools/ids.mjs`)
- ☐ Validatore: ogni sorgente controllato contro lo schema dnd5e prima del pack
- ☐ Doppio build (completo / pubblico) da sorgente unico
- ☐ Un documento di prova che arriva end-to-end fino dentro Foundry

**Fatto quando:** modifichi uno YAML, lanci `npm run pack`, ricarichi Foundry e vedi la modifica.

---

## F3 — Contenuti del tavolo
> Obiettivo: i PG della campagna di Capo giocabili dal compendio.

- ☐ Razza **Ishdrim** + tratti razziali *(già pronta, da portare)*
- ☐ Classe **Medium** + privilegi *(già pronta)*
- ☐ Sottoclassi Medium: **Spirito del Valore** *(pronta)*, **Viaggiatore**, **Iettatore**
- ☐ Background **Toccato dal Male** *(pronto)* + Ramingo dei Sobborghi
- ☐ **Mantello dello Spirito** *(pronto)* e altri oggetti dell'ambientazione
- ☐ Altre razze e background dei PG del gruppo — *da elencare*

---

## F4 — Contenuti d'ambientazione
> Obiettivo: copertura del manuale, un blocco alla volta.

- ☐ **Armi Tetre** — Punti Oscurità, Soglia Oscura, Afflizioni dello Spirito (tabella d10),
  riduzione dinamica del massimo di PS, Elisir Lunare
- ☐ **Fasi Lunari** — calendario, Luna di Nascita, Divinazione Lunare, dado lunare d8,
  Benedizione / Influenza / Malocchio
- ☐ **Rituali** — Interdizione dal Maligno (prove a catena), Benedizione Lunare
- ☐ Restanti classi e sottoclassi del manuale
- ☐ Restanti razze, background, oggetti
- ☐ Incantesimi nuovi e Scuola della Magia Lunare
- ☐ **Bestiario** — ⚠️ *bloccato*: il manuale base non ha un capitolo mostri, rimanda a un
  volume Bestiario separato. Nel frattempo la tabella del danno spirituale per Grado Sfida
  (manuale p. 148) permette di usare mostri del Monster Manual dentro Nightfell.

---

## F5 — Automazione e resa
> Obiettivo: quello che il tavolo *sente*.

- ☐ Automazioni MidiQOL / DAE sulle feature che le meritano
- ☐ Aure con Active Auras / Aura Effects (Scudo Spettrale, Palude Spettrale)
- ☐ Animazioni Sequencer + JB2A sulle feature simboliche (Spettro, Artigli, Tocco Gelido)
- ☐ Icone e artwork
- ☐ Foglio o pannello dedicato ai Punti Spirito

---

## F6 — Rifinitura
- ☐ `lang/it.json` completo, `en.json` come scheletro
- ☐ README per GitHub con screenshot
- ☐ Guida al Night Master (journal dentro il compendio)
- ☐ Versione **1.0.0**

---

## Come lavorare in sessioni separate

Il progetto vive **sul disco**, non nella conversazione. Per riprendere:

1. Apri una sessione nuova sulla cartella `Progetto Modulo`.
2. Prima istruzione: *"leggi PROGETTO.md e ROADMAP.md, poi lavoriamo su F<n>"*.
3. A fine sessione: aggiorna le caselle qui e la sezione *Trappole* in `PROGETTO.md`.

Una fase per sessione è la dimensione giusta: il contesto resta pulito e ogni sessione
finisce con qualcosa di installabile.
