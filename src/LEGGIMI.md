# Sorgenti dei compendi

Un file YAML per documento. Il nome del file non conta per Foundry (conta `_id`), ma tenerlo
leggibile aiuta a trovarlo: `medium.yml`, `spettro-in-agguato.yml`.

## Regole

1. **`_id` obbligatorio**, 16 caratteri, generato con `node tools/ids.mjs "<chiave>"`.
   La chiave è semantica e stabile: `classe/medium`, `feature/medium/spettro-in-agguato`.
   Mai inventare un ID a mano, mai cambiarlo dopo il primo release.

2. **`_descrizioneBreve` opzionale.** Se c'è, il build pubblico la usa al posto di
   `system.description.value`; il build locale (`npm run pack:full`) usa sempre quella piena.
   È il meccanismo che ci fa avere un solo sorgente e due distribuzioni.

3. **Unità di misura in inglese**: `ft`, `lb`, `mi`. Il sistema dnd5e le converte per la
   visualizzazione; scriverle in italiano rompe i calcoli.

4. **Identifier senza accenti**, minuscolo, con trattini: `spirito-del-valore`.

5. **Collegamenti interni** via UUID di compendio:
   `Compendium.nightfell-5e.feature-classe.Item.<id>`.
   Comodo: `node -e "import('./tools/ids.mjs').then(m=>console.log(m.uuid('feature-classe','feature/medium/spettro-in-agguato')))"`

## Esempio minimo

```yaml
_id: MRbbdCHSyLPv8gZL
name: Spettro in Agguato
type: feat
img: icons/magic/death/undead-ghost-strike-white.webp
_descrizioneBreve: >-
  <p>Azione bonus: materializzi lo spettro. Come reazione lo mandi a infestare
  un nemico che ti ha colpito in mischia.</p>
system:
  description:
    value: >-
      <p>Con un'azione bonus il Medium può richiamare lo spettro che alberga
      dentro di sé...</p>
  identifier: spettro-in-agguato
  type: { value: class, subtype: "" }
  requirements: Medium 1
  uses:
    max: "@scale.medium.spettro-usi"
    recovery: [{ period: sr, type: recoverAll, formula: "" }]
    spent: 0
  activities: {}
effects: []
```

## Flusso di lavoro

**Da sorgente a Foundry** — scrivi lo YAML, `npm run pack`, ricarica Foundry (F5).

**Da Foundry a sorgente** — costruisci il documento comodamente nell'interfaccia dentro il
compendio del modulo, poi `npm run unpack` e controlla la diff. Utile per le cose che è
scomodo scrivere a mano: attività complesse, animazioni, aure.
