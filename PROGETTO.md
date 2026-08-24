# Nightfell 5e — contesto di progetto

> **Leggi questo file per primo.** Serve a far ripartire il lavoro da zero in una sessione
> nuova senza dover ricostruire il contesto a voce. Va tenuto aggiornato: se cambia una
> decisione, si aggiorna qui.

---

## Cos'è

Modulo Foundry VTT che porta l'ambientazione **Nightfell** (D&D 5e, edizione italiana) dentro
Foundry: meccaniche automatizzate + compendi con classi, sottoclassi, razze, background,
oggetti, incantesimi e bestiario.

| | |
|---|---|
| **ID modulo** | `nightfell-5e` |
| **Foundry** | v13 (build 351), `minimum: 13`, `verified: 13.351` |
| **Sistema** | `dnd5e` — `minimum: 5.2.1`, **verified 5.3.3** (la versione del mondo di Capo). Schema Activities, *non* il vecchio 4.x |
| **Lingua** | Italiano, con i18n predisposto. **Unità di misura in inglese** (`ft`, `lb`) per non rompere il sistema |
| **Repo** | https://github.com/Tafy7/nightfell-5e (pubblico) |
| **Autore** | Capo |

---

## Decisioni prese

1. **Contenuti**: testo del manuale integrale nei sorgenti locali. Vedi *Nota legale* in fondo:
   il build pubblico usa descrizioni ridotte, quello locale il testo pieno.
2. **Ordine di lavorazione**: prima ciò che serve al tavolo di Capo, poi si allarga.
3. **Lingua**: italiano nei contenuti, chiavi e `identifier` in italiano senza accenti
   (`spirito-del-valore`), unità di misura in inglese.
4. **Compendi**: sorgenti YAML/JSON leggibili in `src/`, compilati in LevelDB con
   `@foundryvtt/foundryvtt-cli`. I `packs/` compilati **non** si versionano: li produce la CI.
5. **Dipendenze**: nessuna obbligatoria. Il modulo è giocabile senza moduli terzi; le
   automazioni avanzate si attivano se i moduli sono presenti. Vedi `DIPENDENZE.md`.

---

## Struttura

```
nightfell-5e/
├─ module.json              manifest (versione e URL li riscrive la CI al release)
├─ package.json             script di build (fvtt package pack/unpack) e npm test
├─ src/                     SORGENTI dei documenti, uno YAML per documento
│  ├─ classi/  sottoclassi/  razze/  background/
│  ├─ feature-classe/  feature-razziali/
│  ├─ oggetti/  incantesimi/
│  ├─ mostri/  feature-mostri/
│  └─ macro/  tabelle/  regole/
├─ packs/                   COMPILATI, generati da src/ — non versionati
├─ scripts/
│  ├─ nightfell.mjs         punto di ingresso: settings, rilevamento, wiring, API
│  └─ lib/                  una meccanica per file
│     ├─ const.mjs          costanti e tabelle del manuale
│     ├─ util.mjs           log, chat, chi-deve-agire
│     ├─ spirito.mjs        motore Punti Spirito — UNICO punto di scrittura
│     ├─ possessione.mjs    condizione Posseduto e morte
│     ├─ mantello.mjs       reti di sicurezza (generico, via flag)
│     ├─ incantesimi.mjs    perdita per lancio, Incantesimi Consacrati
│     ├─ abietto.mjs        Nemico Abietto
│     ├─ danno-spirituale.mjs  tabella per GS e aggancio Midi
│     ├─ riposi.mjs         recuperi breve e lungo
│     ├─ opzionali.mjs      Tentazione, Assaggio dell'Oscurità
│     └─ settings.mjs       registrazione impostazioni
├─ styles/  lang/
├─ templates/               golden template di riferimento, NON spediti nel modulo
└─ .github/workflows/       release automatico su tag
```

### Regola d'oro del codice

**Tutte le variazioni di Punti Spirito passano da `spirito.modifica()`.** È l'unico punto in
cui si intrecciano Possessione, reti di sicurezza e messaggistica. Scrivere direttamente su
`system.resources.*.value` da un altro file significa scavalcare la Possessione e il Mantello.

### Perché i sorgenti in `src/`

I compendi Foundry v13 sono database **LevelDB**: binari, non diffabili, non mergeabili.
Tenere i sorgenti in YAML significa poter leggere una diff, fare code review, correggere un
typo con find-and-replace su tutto il compendio. Il pack binario è un artefatto di build,
come un `.exe`.

---

## Convenzioni

**ID documenti.** 16 caratteri `[a-zA-Z0-9]`, generati in modo **deterministico** da una
chiave semantica, così che rigenerare un compendio non spezzi i collegamenti:

```python
def fid(key):  # key es. "classe/medium", "feature/medium/spettro-in-agguato"
    n = int.from_bytes(hashlib.sha1(("nightfell:" + key).encode()).digest(), "big")
    return "".join(AL[(n // 62**i) % 62] for i in range(16))
```

Le chiavi sono **gerarchiche e stabili**: `classe/medium`, `sottoclasse/spirito-del-valore`,
`feature/medium/spettro-in-agguato`, `razza/ishdrim`, `oggetto/mantello-dello-spirito`.
Una volta pubblicata una release, una chiave non si tocca più: cambiarla equivale a cancellare
il documento e crearne un altro.

> I 20 item già prodotti in `..\Nightfell\items\` usano chiavi della prima stesura
> (`medium`, `medium/spettro-in-agguato`). Quando li porti in `src/`, **conserva gli `_id`
> che hanno già** e annota la chiave nuova accanto: riallinearli non porta alcun vantaggio e
> spezzerebbe i mondi in cui sono già stati importati.

**Identifier.** Minuscolo, senza accenti, con trattini: `medium`, `spirito-del-valore`,
`toccato-dal-male`, `ishdrim`.

**Collegamenti.** Fra documenti dello stesso modulo si usa
`Compendium.nightfell-5e.<pack>.Item.<id>`. Verso il sistema, `Compendium.dnd5e.spells.Item.<id>`.

**Flag namespace.** Tutto sotto `flags.nightfell-5e.*`.

**Riferimenti di scala.** `@scale.<identifier-classe>.<identifier-scala>`, tipo `dice` per i
dadi (non `string`): `@scale.medium.artigli` → `2d6`.

---

## Trappole già incontrate (non ricascarci)

- **`roll.formula` vuoto** in un'attività `utility` = non tira niente e non dà errore. È il
  motivo per cui Determinazione Oscura sembrava rotta.
- **Un oggetto senza attività non ha pulsanti.** Il Mantello non tirava 1d4 perché non aveva
  nessuna activity, non perché la formula fosse sbagliata.
- **Le risorse (`system.resources`) in dnd5e 5.x si vedono SOLO nei Preferiti.** Non esiste
  più un pannello Risorse. Se serve visibilità fra i Privilegi, ci vuole un item apposta.
- **`dnd5e.prepareDerivedData` non esiste** come hook. Per iniettare valori derivati si
  avvolge un metodo di `CONFIG.Actor.documentClass.prototype` (libWrapper se c'è).
- **Va avvolto `prepareData`, NON `prepareDerivedData`.** `Actor5e.prepareData()` chiama
  `_prepareSpellcasting()` *dopo* `prepareDerivedData`, ed è lì che nascono gli Slot
  Incantesimo. Agganciandosi prima si contano zero slot e il massimo dei Punti Spirito
  esce più basso del dovuto — senza nessun errore.
- **Il wrapper va registrato in `init`, non in `setup`.** Gli attori vengono preparati
  prima di `setup`: un wrapper registrato dopo non gira mai su di loro.
- **`system.attributes.exhaustion` in dnd5e 5.3 è DERIVATO** dall'ActiveEffect `exhaustion`,
  che il sistema crea in `_onUpdateExhaustion` *dopo* che l'update si è risolto. Scriverlo
  con `actor.update()` è corretto, ma rileggerlo subito dà ancora il valore vecchio.
- **Non esiste un hook pre-tiro-salvezza-contro-morte.** C'è `dnd5e.rollDeathSaveV2`, che
  scatta *dopo* il tiro: per bloccarlo si ritorna `false` da lì.
- **L'`advancement` esportato da Foundry è un oggetto** con chiave = ID, non un array.
- **Gli effetti applicati da un'attività** devono avere `transfer: false`, altrimenti si
  attaccano da soli a chi possiede l'item.
- **`schema damage`**: `{critical: {allow, bonus}, parts: []}`. Non c'è `onSave` nelle
  attività di tipo `damage`.
- **Fra dnd5e 5.2.1 e 5.3.3 non ci sono rotture di schema** (verificato col diff dei data
  model): solo aggiunte, più la deprecazione di `SpellData#sourceClass` → `sourceItem`. I
  documenti scritti per 5.2 caricano su 5.3; il contrario perde i campi nuovi.
- **I suoni nei flag `autoanimations` puntano spesso a file del mondo di chi ha creato l'item.**
  Nei sorgenti del modulo vanno svuotati, o diventano 404 su ogni altro Foundry.
- **Non si spinge su `CONFIG.statusEffects`: dnd5e lo ricostruisce da zero** in `i18nInit`,
  partendo da `CONFIG.DND5E.statusEffects` e `CONFIG.DND5E.conditionTypes`. Le condizioni
  vanno registrate lì, in `init`. Bonus: è dnd5e a generare l'`_id`.
- **Niente trattini negli id delle condizioni.** dnd5e ricava l'`_id` con
  `staticID("dnd5e" + id)` troncando a 16 caratteri: `dnd5enightfell-p` sarebbe un ID
  documento non valido. Lo smoke test lo controlla.
- **`game.settings.settings` è una `Map`.** `Object.values()` sopra restituisce `[]`, e un
  controllo scritto così passa sempre a vuoto. È costato un giro di test.
- **Se il Foundry dell'utente è in inglese, serve `lang/en.json` popolato.** Foundry non
  ripiega su un'altra lingua: mostra la chiave grezza.
- **Gli hook di dnd5e scattano su ogni client connesso.** Chi non ci fa caso ottiene perdite
  di Punti Spirito moltiplicate per il numero di giocatori collegati. `util.possoAgire()`
  decide chi deve agire: il proprietario se collegato, altrimenti il GM attivo.

---

## Stato

Vedi `ROADMAP.md`. Materiale già pronto da riusare, in `..\Nightfell\`:

- `items/` — 20 item già conformi a dnd5e 5.2.1: Medium (classe), Spirito del Valore
  (sottoclasse), Ishdrim (razza), Toccato dal Male (background), Mantello dello Spirito,
  Shadow Touched, Punti Spirito, più le feature di classe.
- `nightfell-core/` — modulo prototipo con l'automazione Punti Spirito già scritta e testata
  come logica: perdita da incantesimi, Nemico Abietto, Possessione, riposi, Mantello.
- `macro-src/` — sorgenti delle macro (pannello Punti Spirito, importer).

Questi vanno **portati dentro `src/`**, non riscritti.

---

## Documentazione di riferimento

- `Materiale\Nightfell_Manuale_Base.pdf` — manuale completo, 240 pagine, testo estraibile.
  Accanto: `MAPPA_MANUALE.md` con l'indice pagina per pagina, `manuale.txt` col testo
  integrale e `pagine/pNNN.txt` una pagina per file. Per trovare qualcosa:
  `grep -rn "Armi Tetre" pagine/` e poi leggi solo quella pagina.
- `Materiale\Json estratti\` — golden template dal mondo di Capo. L'analisi di cosa
  contengono e cosa ne usiamo è in `templates\ANALISI.md`.
- **`Materiale/` è escluso dal repo** dal `.gitignore`: è materiale protetto da copyright.
- Sorgente del sistema: `git clone --branch release-5.3.3 https://github.com/foundryvtt/dnd5e`
  → `packs/_source/` contiene esempi YAML reali di ogni tipo di documento. È la fonte di
  verità per lo schema, meglio della documentazione.

---

## Ripartenza rapida in una sessione nuova

Il contesto sta nei file, ma l'ambiente di lavoro va ricostruito. Due comandi:

```bash
# 1) Sorgente del sistema dnd5e: e' la fonte di verita' per lo schema.
git clone --depth 1 --branch release-5.3.3 https://github.com/foundryvtt/dnd5e /tmp/dnd5e
#    Esempi reali di ogni tipo di documento: /tmp/dnd5e/packs/_source/

# 2) Manuale gia' estratto: sta in Materiale/, basta metterlo a portata di grep.
#    manuale.txt          testo integrale
#    indice-pagine.txt    titolo di ogni pagina
#    MAPPA_MANUALE.md     dove sta cosa
```

Se servono di nuovo le singole pagine:

```bash
pdftotext -layout -f <da> -l <a> Materiale/Nightfell_Manuale_Base.pdf -
```

Poi: *"leggi PROGETTO.md e ROADMAP.md, lavoriamo su F&lt;n&gt;"*.

---

## Letture del manuale gia' sciolte

Punti in cui il testo e' ambiguo e la decisione e' stata presa con una prova, non a naso.
Se qualcuno la rimette in discussione, la risposta e' qui.

### "Stessa tipologia di creatura" (Nemico Abietto, p. 148)

Significa **tipo di creatura** (Aberrazione / Immondo / Non Morto), non specie.
Uno Scheletro e uno Spettro sono la stessa tipologia: un solo Tiro Salvezza al giorno.

La prova e' nel manuale stesso, a p. 176, in un privilegio di un oggetto magico:

> "il detentore puo' selezionare una **tipologia di creatura** (Bestie, Umanoidi,
> Draghi, ecc.)"

Bestie, Umanoidi e Draghi sono tipi di creatura di D&D. Il manuale usa "tipologia"
esattamente in quel senso, quindi anche in Nemico Abietto vale lo stesso.

Resta l'impostazione `memoriaAbietti` per i tavoli che vogliono piu' pressione
(un tiro per specie, o uno a ogni incontro), ma il **default fedele e' "per tipo"**.

### Un solo contatore per i Punti Spirito

La riserva vera e' la **risorsa** dell'attore: e' quella agganciata alla barra 2 del
token e quella che dnd5e 5.x mostra fra i Preferiti. L'item "Punti Spirito" fra i
Privilegi porta le regole, **non** gli utilizzi: due contatori che possono divergere
sono peggio di uno solo.

---

## Nota legale

Nightfell è un prodotto commerciale sotto copyright. **Regole, valori numerici e tabelle non
sono tutelabili** — i testi narrativi sì. Redistribuire il testo integrale del manuale su un
repo pubblico è redistribuzione di opera protetta, e l'editore può chiederne la rimozione.

Il build è quindi doppio, da un unico sorgente:

| | Contenuto | Uso |
|---|---|---|
| `npm run build:full` | Testo del manuale integrale | Locale, tuo tavolo |
| `npm run build` | Meccaniche integrali + descrizioni sintetiche riscritte | Release pubblica |

Se ottieni un permesso esplicito da Fumble GDR, si elimina la distinzione e si pubblica
direttamente il build completo.
