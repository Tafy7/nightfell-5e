# Primo push su GitHub — chiudere F0

Il modulo funziona ed è collaudato, ma esiste solo su due dischi. Questo passo lo mette al
sicuro, gli dà un numero di versione e lo rende installabile con un URL — anche dal tuo amico.

Tempo: dieci minuti. Serve **git** installato.

---

## 1 · Sposta il workflow

Da PowerShell, dentro `Progetto Modulo`:

```powershell
New-Item -ItemType Directory -Force -Path ".github\workflows" | Out-Null
Move-Item -Path "workflow-release.yml" -Destination ".github\workflows\release.yml" -Force
```

Il bridge fra me e il tuo PC non può scrivere lì dentro: è una protezione contro la
scrittura remota di codice CI, e devi farlo tu.

---

## 2 · Controlla cosa diventa pubblico

**Prima di pubblicare, guarda cosa stai pubblicando.**

```powershell
git init
git add -A
git status --short
```

Devi vedere **una cinquantina di file**: codice, documentazione, cartelle `src/` vuote.

**Non devi vedere** nulla di questi:

| Se compare | Perché è un problema |
|---|---|
| `Materiale/...` | Contiene il manuale in PDF e il testo estratto |
| `templates/*.json` | Export di contenuti di terze parti dal tuo mondo |
| `packs/...` | Artefatti di build, li produce la CI |
| `node_modules/...` | Dipendenze |

Sono già tutti in `.gitignore`. Se ne vedi uno lo stesso, **fermati e dimmelo** prima di pushare.

---

## 3 · Crea il repo e pusha

Su GitHub crea un repository **pubblico** vuoto chiamato `nightfell-5e`, senza README,
senza licenza, senza `.gitignore` — li abbiamo già.

Poi:

```powershell
git commit -m "F0+F1: impalcatura, pipeline e meccaniche core dei Punti Spirito"
git branch -M main
git remote add origin https://github.com/Tafy7/nightfell-5e.git
git push -u origin main
```

---

## 4 · Pubblica la v0.1.0

```powershell
git tag v0.1.0
git push origin v0.1.0
```

Il tag fa partire il workflow. Su GitHub, tab **Actions**, vedi il lavoro girare: compila i
compendi (per ora vuoti), riscrive `module.json` con versione e URL giusti, e allega
`module.json` + `module.zip` alla release.

Se fallisce, mandami il log del passo rosso.

---

## 5 · Prova l'installazione vera

In Foundry, *Componenti aggiuntivi → Installa Modulo*, incolla:

```
https://github.com/Tafy7/nightfell-5e/releases/latest/download/module.json
```

> **Attenzione:** hai già una copia del modulo in
> `Data\modules\nightfell-5e\`, scritta a mano da me. Foundry si rifiuterà di installarne
> un'altra con lo stesso id. Per la prova o **rinomina quella cartella** in
> `nightfell-5e-dev`, o fai la prova su un'altra installazione di Foundry.
>
> Dopo la prova, decidi come vuoi lavorare:
> - **cartella scritta da me** — iterazione veloce, io correggo e tu fai F5;
> - **installazione da URL** — aggiornamenti ufficiali, ma ogni modifica passa da un release.
>
> Per lo sviluppo conviene la prima; la seconda è quella che userà il tuo amico.

---

## Da qui in poi

Il ciclo di rilascio diventa: si lavora, si committa, e quando c'è qualcosa che vale
una versione si tagga.

```powershell
git add -A
git commit -m "descrizione"
git push
git tag v0.2.0
git push origin v0.2.0
```

Chi ha il modulo installato da URL vede l'aggiornamento in Foundry.
