# Mondo di test — Nightfell 5e

Il tuo Foundry è già quello giusto: **v13 build 351**, **dnd5e 5.3.3**, **zero moduli**.
Non installare nulla: la prima prova serve proprio a dimostrare che il modulo funziona da solo.

---

## Requisiti

| | |
|---|---|
| Foundry | v13 (hai 13.351) ✓ |
| Sistema | dnd5e 5.3.3 ✓ |
| Moduli obbligatori | **nessuno** |
| Moduli per la prima prova | **nessuno** — è il punto |

**libWrapper** si aggiunge in un secondo giro, per verificare che il modulo lo usi quando c'è.
Midi QOL, DAE e gli altri servono solo dalla F5 in poi: aggiungerli ora aggiunge solo rumore
quando qualcosa non va.

---

## 1 · Crea il mondo

*Gestione Mondi → Crea Mondo*

| Campo | Valore |
|---|---|
| Nome | `Nightfell Test` |
| Sistema | Dungeons & Dragons Fifth Edition 5.3.3 |

Entra nel mondo.

---

## 2 · Il modulo è già installato

L'ho scritto direttamente in
`C:\Users\Tafy\AppData\Local\FoundryVTT\Data\modules\nightfell-5e\`.

*Impostazioni → Gestisci Moduli* → spunta **Nightfell 5e** → Salva.

> Da qui in avanti, quando correggo qualcosa ti basta **F5**: scrivo io nella cartella,
> non devi più copiare niente a mano.

**Controllo immediato:** F12 → Console. Devi vedere tre righe `[Nightfell]` — `init`,
`meccaniche agganciate`, `pronto — moduli: nessuno — API in game.nightfell`.
Se manca l'ultima, il modulo non è partito e il resto non ha senso.

---

## 3 · Importa il personaggio

*Attori → Importa Dati* →
`Documents\Progetti\Classi\Nightfell\Attore_Ishdrim_Medium_8_CORRETTO.json`

È un Medium Ishdrim di 8° livello con la risorsa **Punti Spirito** già impostata a 48.
Trascina il token in una scena qualsiasi.

> È stato costruito per dnd5e 5.2.1 e tu sei sulla 5.3.3: il sistema lo migra da solo
> all'apertura della scheda. Se la console si lamenta di campi deprecati, dimmelo.

---

## 4 · Importa le macro

*Macro → cartella → Importa Dati*, oppure nuova Macro **Script** e incolla il codice.

| Macro | File | A cosa serve |
|---|---|---|
| Collaudo F1 | `Progetto Modulo\tools\collaudo-in-foundry.js` | Esegue quasi tutti i test da sola |
| Pannello Punti Spirito | `Nightfell\macro-src\nightfell-panel.js` | Utile per provare a mano |

---

## 5 · Lancia il collaudo automatico

Seleziona il token → lancia **Collaudo F1**.

Stampa in chat una riga per controllo. Verifica API, impostazioni, traduzioni, condizione
Posseduto, massimo dei Punti Spirito, perdita e recupero, Mantello, Possessione,
indebolimento, purificazione, riconoscimento dei Consacrati e tabella del danno spirituale.

**Ripristina la scheda alla fine.** Rilancialo quante volte vuoi.

---

## 6 · Le sette prove a mano

Sono le cose che il codice non può verificare da sé.

### 6.1 — Avvio pulito
F12 → Console → F5. Nessun errore rosso, la riga `[Nightfell] pronto` presente.

### 6.2 — Impostazioni tradotte
*Configura Impostazioni → Nightfell 5e*: **14 voci**, tutte in italiano.
Se vedi `NIGHTFELL.Settings.qualcosa`, manca una chiave in `lang/it.json`.

### 6.3 — Perdita da incantesimo
Trascina **Magic Missile** (1° livello, danno da forza) sulla scheda e lancialo.

→ **−1 Punto Spirito**, messaggio in chat: `48 / 48` diventa `47 / 48`.

### 6.4 — Incantesimo Consacrato
Trascina **Guiding Bolt** (1° livello, danno radioso) e lancialo.

→ **Nessuna perdita.** Il riconoscimento passa dal danno radioso, non dal nome.

Poi **Divine Favor**: nessuna perdita, ma qui scatta per la parola *divine* nel nome.
Due strade diverse, stesso risultato.

> Prova anche **Mani Brucianti** da *Ricordo del Sole*: è lanciato da un'attività `cast`
> su un privilegio, non da un incantesimo in lista, e **deve costare comunque 1 Punto
> Spirito**. Se non lo fa, l'aggancio alle attività `cast` è rotto.

### 6.5 — Nemico Abietto
Trascina uno **Skeleton** (GS 1/4) dal compendio Monsters in scena, seleziona entrambi i
token, avvia il combattimento.

→ Tiro Salvezza su **Saggezza CD 10**. Fallendo: **−1 Punto Spirito**.

Con un **Wraith** (GS 5) invece: **CD 12**, e fallendo **−5**.

### 6.6 — Memoria giornaliera ⚠️
Termina il combattimento e riavvialo con **lo stesso tipo** di creatura.

→ **Nessun secondo tiro.** Il manuale è esplicito: un solo tiro per tipologia al giorno.

È la prova che sbaglierei più facilmente scrivendo il codice: guardala bene.

### 6.7 — Riposi
Riposo breve spendendo 2 Dadi Vita → `(1 + mod. Saggezza) × Dadi Vita spesi` = `(1 + 1) × 2`
= **+4 Punti Spirito**.

Riposo lungo → **+14** (il punteggio più alto fra INT 8, SAG 12, CAR 14).
E la memoria dei Nemici Abietti si azzera: rifai la 6.5 e il tiro deve ripartire.

---

## Se qualcosa non va

Mandami tre cose e ci arrivo senza tentativi:

1. Il referto del collaudo in chat.
2. Gli errori rossi della console (F12), per intero.
3. Quale numero della lista qui sopra è fallito.
