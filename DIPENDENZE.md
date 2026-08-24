# Dipendenze

**Principio: nessuna dipendenza obbligatoria.** Il modulo deve installarsi e funzionare su un
Foundry con il solo sistema dnd5e. Ogni modulo terzo aggiunge automazione o resa visiva, e il
codice va scritto in modo che la sua assenza degradi con eleganza, non con un errore in console.

Tutti gratuiti, tutti sul registro ufficiale Foundry.

---

## Obbligatorie

| | |
|---|---|
| **Sistema dnd5e** | ≥ 5.2.1 — schema Activities |
| **Foundry VTT** | v13 |

Nient'altro.

---

## Raccomandate — automazione

Senza queste il modulo funziona; le meccaniche vanno però innescate a mano dal pannello.

| Modulo | ID | A cosa serve qui |
|---|---|---|
| **libWrapper** | `lib-wrapper` | Avvolgere `prepareDerivedData` per il massimo dei Punti Spirito senza litigare con altri moduli. Con fallback a patch diretta se assente. |
| **socketlib** | `socketlib` | Far applicare al GM effetti su token che il giocatore non possiede (Infestato sul nemico). |
| **Midi QOL** | `midi-qol` | Aggancio ai tiri: danno spirituale dei mostri, perdita PS sugli incantesimi, TS Nemico Abietto dentro il flusso d'attacco. |
| **DAE** | `dae` | Active Effect con formule e campi derivati: Soglia Oscura delle Armi Tetre che riduce il massimo di PS. |
| **Times Up** | `times-up` | Scadenza automatica degli effetti a durata (Infestato, Afflizioni dello Spirito). |
| **Active Auras** *o* **Aura Effects** | `ActiveAuras` / `aura-effects` | Scudo Spettrale (3 m), Palude Spettrale (9 m). Ne basta uno: il codice rileva quale c'è. |
| **DFreds Convenient Effects** | `dfreds-convenient-effects` | Condizioni pronte da riusare invece di riscriverle. |

> **Nota versioni.** Midi QOL e DAE seguono la major di Foundry: su v13 servono le serie
> `13.x`, non le `14.x`. È l'errore più comune quando qualcuno installa "l'ultima versione".

---

## Raccomandate — resa visiva

| Modulo | ID | A cosa serve qui |
|---|---|---|
| **Sequencer** | `sequencer` | Motore di effetti. Prerequisito degli altri due. |
| **JB2A — Free Content** | `JB2A_DnD5e` | Libreria di animazioni gratuita. Ci basiamo **solo** sulla free, mai sulla Patreon. |
| **Automated Animations** | `autoanimations` | Collega un'animazione a una feature senza scrivere codice. |
| **Token Magic FX** | `tokenmagic` | Filtri sui token: aura del Posseduto, alone delle Armi Tetre. |

---

## Utili al Night Master, non richiesti dal modulo

| Modulo | ID | Perché |
|---|---|---|
| **Calendaria** | `calendaria` | Le **Fasi Lunari** di Nightfell hanno bisogno di un calendario. Se presente, ci si aggancia; altrimenti la fase si imposta a mano. |
| **Rest Recovery** | `rest-recovery` | Personalizza i riposi, dove ricadono i recuperi di Punti Spirito. |
| **Monk's TokenBar** | `monks-tokenbar` | Tiri salvezza di gruppo: comodo per il Nemico Abietto su tutto il party. |

---

## Come il codice le gestisce

```js
// Sempre così: rilevare, non presumere.
const hasMidi = game.modules.get("midi-qol")?.active;
const hasAura = game.modules.get("ActiveAuras")?.active
             || game.modules.get("aura-effects")?.active;

if (hasMidi) registraHookMidi();
else registraHookCore();          // dnd5e.postUseActivity, sempre disponibile
```

In `module.json` vanno dichiarate come `relationships.recommends`, **mai** `requires`:
`requires` blocca l'attivazione del modulo se manca la dipendenza, e non è quello che vogliamo.
