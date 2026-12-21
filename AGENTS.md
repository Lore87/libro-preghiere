# Libro di preghiere

Un unico file HTML, da aprire anche sul telefono, che raccoglie novene e preghiere divise in capitoli (Novene, Santo Rosario, Litanie lauretane, Rosario di San Giuseppe, Coroncina della Divina Misericordia, Via Crucis, Preghiere di Santa Brigida, Orazione di San Gregorio, Preghiere comuni), con preghiera del giorno, calendario liturgico e promemoria.

Istruzioni per qualsiasi assistente AI (Claude, Codex, Copilot, Cursor…). Tutto lo stato del progetto è nei file di questa cartella, non nelle conversazioni.

## All'inizio di ogni sessione
1. Leggi `docs/piano.md`: tappe, stato attuale e note per la prossima sessione.
2. Leggi le ultime voci di `docs/diario.md`.
3. Leggi `docs/specifiche.md` e `docs/decisioni.md` quando la tappa li riguarda.
4. Controlla `git status` e `git log --oneline -5`: se i documenti non corrispondono agli ultimi commit, segnalalo prima di iniziare.

## Comandi
- Installare le dipendenze: nessuna (serve solo Python 3 per i test)
- Avviare: aprire `src/libro-preghiere.html` con un browser (`start src/libro-preghiere.html`)
- Test: `python -m unittest discover tests -v`
- Build / pacchetto: nessuna; il file da copiare sul telefono è `src/libro-preghiere.html`
- Pubblicare: `git push` su `main`. GitHub Actions (`.github/workflows/pubblica.yml`) esegue i test e pubblica `src/` su https://lore87.github.io/libro-preghiere/ (`libro-preghiere.html` diventa anche `index.html`)
- Icone dell'app: `python tools/icone.py`
- Promemoria: `.github/workflows/promemoria.yml` ogni ora esegue `tools/invia_promemoria.py`, che manda un segnale vuoto ai telefoni in `promemoria/iscrizioni.json` solo alle ore (in Italia) elencate in `promemoria/ore.json` (es. `[18, 20]`; vuoto = ogni ora 6-22). Le ore sono quelle mostrate nell'app in "Le mie preghiere": quando l'utente le cambia, va aggiornato `ore.json` (segreto GitHub `VAPID_PRIVATE_KEY`; in locale è in `.env`). Cosa mostrare lo decide `src/sw.js` sul telefono. Per aggiungere un telefono: incollare in `iscrizioni.json` il codice mostrato nella pagina Promemoria dell'app.

## Regole del libro
- Tutto deve restare in UN SOLO file HTML: niente file CSS/JS separati, niente immagini o font esterni.
- Ogni capitolo è una `<section id="..." data-up="indice">`, con un link nell'indice. Le pagine figlie indicano il genitore con `data-up` (es. i giorni della novena hanno `data-up="novena"`).
- Il repository è PUBBLICO: niente dati personali nei file; i commit usano l'email anonima di GitHub (87223829+Lore87@users.noreply.github.com).
- Se cambi l'elenco dei file in `src/`, aggiorna la lista `FILE` in `src/sw.js`.
- A ogni modifica pubblicata aumenta di 1 `VERSIONE` (nel blocco REGOLE COMUNI, quindi in tutti e due i file) e il testo "Versione N" nell'HTML: l'utente controlla nelle impostazioni ("Versione N") di avere l'ultima.
- Tutte le novene stanno nel capitolo `novene` (le pagine hanno `data-up="novene"`) e nella tabella `NOVENE`.
- Il blocco "REGOLE COMUNI" (date, novene, cosa pregare oggi, dati salvati, VERSIONE) è identico in `src/libro-preghiere.html` e `src/sw.js`: si modifica in tutti e due allo stesso modo (lo controlla un test).
- `originali/` contiene il file di partenza ricevuto dall'utente: non modificarlo.

## Regole di lavoro
- Una tappa alla volta di `docs/piano.md`. Le idee nuove vanno in "Idee per dopo", non nella tappa corrente.
- Prima di scrivere codice proponi un piano breve e aspetta l'ok.
- Ogni funzione nuova ha un test. Esegui i test e mostra l'output prima di dire "fatto".
- A fine tappa: commit, spunta in `docs/piano.md`, voce in `docs/diario.md`, scelte importanti in `docs/decisioni.md`.
- Password, chiavi e token vanno in `.env` (escluso da Git), mai scritti nel codice; `.env.example` elenca le variabili senza valori.
- Non stampare mai i valori dei segreti in log, output o messaggi di errore.
- Durante lo sviluppo puoi creare, leggere e usare `.env` liberamente. Nell'ultima tappa ("Messa in sicurezza") le chiavi vengono rigenerate e la lettura di `.env` viene bloccata.

## Preferenze dell'utente
- Rispondi in italiano, in parole semplici, e spiega le scelte tecniche.
