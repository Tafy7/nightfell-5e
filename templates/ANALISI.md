# Analisi dei golden template

Cosa ho ricavato dagli export in `Materiale\Json estratti\`, e cosa ne uso.

---

## Scoperta più importante: il mondo è su dnd5e 5.3.3

Tutti e dieci gli export riportano `_stats.systemVersion: "5.3.3"` e `coreVersion: "13.351"`.
Il pacchetto del PG era stato costruito per **5.2.1**, la versione che mi avevi indicato.

Ho confrontato i data model fra i due tag del sistema: **nessuna rottura di schema**. Le
differenze sono additive, più una deprecazione (`SpellData#sourceClass` → `sourceItem`).
I documenti scritti per 5.2.1 caricano e migrano senza problemi su 5.3.3; il contrario no,
perché i campi nuovi andrebbero persi.

**Conseguenza:** `module.json` ora dichiara `minimum: 5.2.1`, `verified: 5.3.3`. Scriviamo i
sorgenti sullo schema 5.3.3.

---

## Automated Animations — schema ricavato

Da *Healing Word* e *Cure Wounds*. La struttura di `flags.autoanimations` è:

```
id            uuid v4 (uno qualsiasi, deve solo essere unico)
label         nome leggibile
menu          "ontoken" | "templatefx" | "aura" | ...
primary       { video: {dbSection, menuType, animation, variant, color, customPath},
                sound: {enable, file, volume, delay, ...},
                options: {anchor, delay, fadeIn, fadeOut, size, opacity, persistent, ...} }
secondary     stessa forma, con enable
source        stessa forma, con enable   (animazione sul lanciatore)
target        stessa forma, con enable
soundOnly     { sound: {...} }
macro         { enable, playWhen }
levels3d      blocco ignorabile se non usi Levels 3D
```

Il blocco `video` identifica l'animazione JB2A per **nome + variante + colore**
(`animation: "bardicinspiration", variant: "inspire", color: "pink"`), non per percorso file.
Questo è ottimo per noi: posso scrivere le animazioni nei sorgenti YAML in forma dichiarativa,
senza dipendere dai percorsi della libreria, e restano valide sia con JB2A free che Patreon.

> Attenzione: il tuo *Healing Word* ha un `sound.file` che punta a un percorso del tuo mondo
> (`media/home/worlds/.../caramelldansen-hd.ogg`). Nei sorgenti del modulo i suoni vanno
> lasciati vuoti o puntati a file spediti col modulo, altrimenti sul Foundry di chiunque altro
> danno errore 404.

---

## MidiQOL + Chris Premades — schema ricavato

Da *Fireball*, che è un item CPR completo. I namespace di flag che contano:

| Flag | A cosa serve |
|---|---|
| `midiProperties` | Interruttori per tiro: `magicdam`, `magiceffect`, `saveDamage`, `confirmTargets`, `autoFailFriendly`… |
| `midi-qol.onUseMacroName` | Il pezzo forte: `"[postDamageRoll]function.game.gps.fireball,[preActiveEffects]function.game.gps.fireball"`. Sintassi `[fase]function.percorso`, più macro separate da virgola. |
| `midi-qol.AoETargetType` | Bersagliamento automatico delle aree |
| `dae.macro` | Macro incorporata nell'item, eseguita da DAE |
| `chris-premades.customConfig` | Configurazione esposta all'utente (colore animazione, opzioni) |

**Nota:** il tuo Fireball ha i flag di configurazione `chris-premades` ma le macro puntano a
`game.gps.*`, cioè **Gambit's Premades**. Le due librerie convivono: CPR fornisce l'interfaccia
di configurazione, GPS le implementazioni. Buono a sapersi — per Nightfell esporremo le nostre
sotto `game.nightfell.*` e useremo la stessa sintassi `onUseMacroName`, così chi conosce CPR si
trova a casa.

---

## Armi magiche — da *Sword of Zariel*

Il modello per le **Armi Tetre**:

```yaml
system:
  type: { value: martialM, baseItem: longsword }
  properties: [ver, mgc]
  attunement: required
  rarity: artifact
effects:
  - transfer: true          # tratto passivo: si applica a chi la impugna
    changes:
      - { key: system.traits.dr.value, mode: 2, value: radiant }
      - { key: system.abilities.cha.value, mode: 4, value: 20 }   # mode 4 = UPGRADE
  - transfer: false         # applicato dall'attività al bersaglio
flags:
  dae: { activeEquipped: true }   # <- la chiave: attivo solo se equipaggiata
```

`dae.activeEquipped: true` è esattamente ciò che serve alle Armi Tetre: la riduzione del
massimo di Punti Spirito pari alla Soglia Oscura deve valere **solo mentre l'arma è
impugnata**, e DAE lo gestisce senza una riga di codice.

Nota anche `mode: 4` (UPGRADE): alza un valore solo se è più basso. Utile per i tratti che
non devono sommarsi.

---

## Il tuo importer — verdetto: lo teniamo

`MacroImporter.json` (Tafy's Actor Forge) è scritto bene e fa una cosa che il mio non fa:
smista un **array misto Actor + Item**, li crea con le rispettive factory e li mette in
cartelle create al volo. Il commento sul perché `keepId: true` va tenuto per gli embedded ma
non per il documento di primo livello è corretto e non banale.

I due si completano:

| | Tuo (Actor Forge) | Mio (Importa da JSON) |
|---|---|---|
| Input | incolli il testo | scegli il file |
| Actor + Item misti | sì | solo item |
| Destinazione | cartelle del mondo | cartelle **o compendi** |
| ID | nuovi in cima, conservati sotto | conservati, con fallback su collisione |

**Piano:** entrambi finiscono nel compendio macro del modulo. Il tuo per l'uso al tavolo, il
mio per popolare i compendi in fase di build. Nessuno dei due va riscritto.

---

## Altri template utili

- **Wolf (npc)** — modello del bestiario: `ac.calc: natural` + `flat`, `hp.formula`,
  `details.cr` come numero (0.25 per GS 1/4), feature come item embedded, attività `attack`
  e `save` sulla stessa arma. Pronto da imitare quando arriva il Bestiario.
- **MagIRA LOCA (RollTable)** — `formula: 1d8`, `results[]` con `range: [1,1]`, `type: "text"`,
  `description` in HTML. È esattamente la forma che serve per le **Afflizioni dello Spirito**
  (d10) e per il **dado lunare** (d8).
- **Cloak of Protection** — oggetto meraviglioso minimo con effetto passivo: il confronto
  diretto per rivedere il Mantello dello Spirito.

---

## Cosa manca ancora

- **Il Bestiario.** Il manuale base non ha un capitolo mostri (vedi `MAPPA_MANUALE.md`).
  Il compendio mostri resta vuoto finché non arriva quel volume.
- **Un item con aura configurata**, se usi Active Auras o Aura Effects. Serve solo quando
  arriviamo a Scudo Spettrale e Palude Spettrale — non è urgente.
