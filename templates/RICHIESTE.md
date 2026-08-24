# Golden template — cosa mi serve e perché

Metti gli export in questa cartella. Non finiscono nel modulo (`.gitignore` li ignora se
vuoi), servono come riferimento per scrivere sorgenti che si comportino bene con la tua
stack di moduli.

**Come si esporta:** tasto destro sul documento → *Esporta Dati*. Per gli attori, apri la
scheda → icona a ingranaggio → *Esporta Dati*.

---

## Priorità alta — questi cambiano davvero quello che scrivo

| # | Cosa | Da dove | Cosa mi dice |
|---|---|---|---|
| 1 | Una **feature con automazione MidiQOL completa** | Compendio di **Chris Premades (CPR)** — per esempio *Rage*, *Sneak Attack*, *Divine Smite* | La forma dei `flags.midi-qol`, `flags.midiProperties`, `onUseMacroName`, e come CPR aggancia le sue macro. È il gold standard dell'automazione dnd5e: allinearmi a loro significa non reinventare convenzioni. |
| 2 | Un **incantesimo con danno + effetto** dallo stesso compendio | CPR, es. *Hold Person* o *Fireball* | Come si combinano attività `save` + `damage` + effetto applicato, con i flag di Midi e DAE insieme. |
| 3 | Il tuo **importer** | La macro che hai già | Non voglio riscrivertelo. Se importa anche in stack, lo integro nel compendio macro del modulo. |
| 4 | Una **feature con animazione** funzionante | Un item su cui hai configurato Automated Animations | La struttura di `flags.autoanimations`, per poter scrivere le animazioni nei sorgenti invece di configurarle a mano una per una. |

---

## Priorità media — utili quando arriviamo a quelle fasi

| # | Cosa | Quando serve | Cosa mi dice |
|---|---|---|---|
| 5 | Un **mostro** completo, con feature e danni | Fase bestiario | Struttura NPC con `cr`, tipo creatura, feature embedded. Meglio se ha resistenze e attacchi multipli. |
| 6 | Un'**arma magica** con Active Effect | Armi Tetre | Come si scrivono i bonus su un'arma e come DAE li applica. |
| 7 | Un item con **aura** configurata | Scudo Spettrale, Palude Spettrale | Se usi Active Auras o Aura Effects, la forma dei loro flag. Mi dice anche quale dei due preferisci. |
| 8 | Una **RollTable** | Afflizioni dello Spirito, dado lunare | Schema tabelle, per generarle da sorgente invece che a mano. |

---

## Non mi servono

- Esempi dal compendio SRD di dnd5e: quelli me li leggo dal sorgente del sistema, che ho già.
- Attori dei PG: ho già l'export dell'Ishdrim.
- Screenshot dell'interfaccia, a meno che qualcosa non si comporti in modo strano.

---

## Il manuale

**Mandami il PDF completo**, non gli estratti. Non lo "leggo" tutto: lo indicizzo
programmaticamente e poi tiro fuori solo le pagine che servono al pezzo su cui stiamo
lavorando. Un PDF da 240 pagine costa quanto un estratto se lo tratto così, ed elimina il
ping-pong del "mi serve anche la pagina 87".

Se il PDF ha il testo selezionabile (non è una scansione), è perfetto così com'è.
