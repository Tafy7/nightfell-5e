# Nightfell 5e

L'ambientazione **Nightfell** per D&D 5e su Foundry VTT: Punti Spirito, Possessione, Armi
Tetre, Fasi Lunari, e compendi con classi, sottoclassi, razze, background, oggetti e bestiario.

> Modulo non ufficiale, non affiliato né approvato dagli autori di Nightfell.
> Pensato per chi possiede già il manuale.

## Requisiti

- Foundry VTT **v13**
- Sistema **dnd5e 5.2.1** o superiore

Nessun altro modulo è obbligatorio. Se sono presenti Midi QOL, DAE, Times Up, Active Auras,
Sequencer o JB2A, il modulo li sfrutta per automatizzare di più. Vedi `DIPENDENZE.md`.

## Installazione

Foundry → *Componenti aggiuntivi* → *Installa Modulo* → incolla il manifest:

```
https://github.com/Tafy7/nightfell-5e/releases/latest/download/module.json
```

## Sviluppo

```bash
npm install
npm run pack        # compila src/ in packs/
npm run pack:full   # build locale con i testi integrali
npm run unpack      # riporta i compendi a sorgente YAML
```

Il progetto e le convenzioni sono descritti in `PROGETTO.md`. Lo stato dei lavori è in
`ROADMAP.md`.

## Licenza

Codice: MIT. I contenuti d'ambientazione restano dei rispettivi titolari — vedi `LICENSE`.
