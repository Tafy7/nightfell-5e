# Come sistemare il file del workflow

`.github\workflows\release.yml` non e' "un yml dentro un altro yml": e' un **percorso**.
GitHub Actions cerca i workflow solo li' dentro, e sono due cartelle annidate:

```
Progetto Modulo\
└─ .github\           <- cartella, il punto iniziale fa parte del nome
   └─ workflows\      <- cartella
      └─ release.yml  <- il file, rinominato
```

Non c'e' perche' il bridge fra Claude e il tuo PC rifiuta di scrivere dentro
`.github\workflows\` — e' una protezione contro la scrittura remota di codice CI.
Quindi il file e' rimasto nella root come `workflow-release.yml`.

## Fallo in un colpo solo (PowerShell)

Apri PowerShell nella cartella `Progetto Modulo` e incolla:

```powershell
New-Item -ItemType Directory -Force -Path ".github\workflows" | Out-Null
Move-Item -Path "workflow-release.yml" -Destination ".github\workflows\release.yml" -Force
Get-ChildItem -Recurse ".github"
```

L'ultima riga ti fa vedere il risultato: deve comparire `release.yml`.

## Se preferisci Esplora risorse

Attenzione: Windows non lascia creare una cartella che inizia col punto dal menu
"Nuova cartella". Il trucco e' scrivere il nome con **un punto anche in fondo**:

1. Nuova cartella, chiamala `.github.` — Windows toglie il punto finale da solo.
2. Dentro, crea `workflows`.
3. Sposta `workflow-release.yml` li' dentro e rinominalo `release.yml`.
