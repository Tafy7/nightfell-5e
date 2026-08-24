# Collaudo F1 — checklist rapida

## Automatico (30 secondi)

1. Copia `tools\collaudo-in-foundry.js` in una **Macro di tipo Script**.
2. Seleziona il token del Medium Ishdrim.
3. Lancia.

Stampa un referto in chat con una riga per controllo. Verifica da solo:
API, impostazioni, traduzioni, condizione Posseduto, calcolo del massimo, perdita e
recupero, Mantello, Possessione, indebolimento, purificazione, riconoscimento degli
Incantesimi Consacrati, tabella del danno spirituale.

**Ripristina la scheda alla fine**: Punti Spirito, indebolimento, Posseduto e usi del
Mantello tornano come li ha trovati. Puoi rilanciarlo quante volte vuoi.

## Manuale (le cose che il codice non puo' provare da solo)

| # | Cosa | Come | Atteso |
|---|---|---|---|
| 1 | Avvio pulito | F12 → Console, ricarica | Nessun errore rosso; una riga `[Nightfell] pronto` |
| 2 | Impostazioni | Configura Impostazioni → Nightfell 5e | 14 voci, tutte in italiano |
| 3 | Perdita da incantesimo | Lancia un incantesimo di livello 1+ non consacrato | −1 Punto Spirito, messaggio in chat |
| 4 | Incantesimo Consacrato | Lancia *Sacred Flame* o simile | Nessuna perdita |
| 5 | Nemico Abietto | Avvia un combattimento con un Non Morto | TS Saggezza, CD 10 + meta' GS |
| 6 | Memoria giornaliera | Chiudi e riavvia il combattimento con lo stesso tipo | **Nessun** secondo tiro |
| 7 | Riposi | Riposo breve spendendo Dadi Vita, poi riposo lungo | Recuperi corretti; il lungo azzera la memoria dei Nemici Abietti |

## Se qualcosa va storto

Manda: il referto in chat, gli errori rossi della console (F12), e quale riga della
tabella e' fallita. Con quelli si arriva alla causa senza tentativi.
