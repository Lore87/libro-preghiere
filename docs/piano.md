# Piano di lavoro - Libro di preghiere

## Stato attuale
- Tappa in corso: nessuna
- Prossima: 6 - Nuovi capitoli o idee scelte dall'utente
- Ultimo aggiornamento: 18/12/2026
- Ultima code review: nessuna (se ne fa una ogni 3 tappe; il punto viene segnato con il tag Git `review-tN`)
- Note per la prossima sessione: l'avvio è stato fatto in un'unica sessione perché i requisiti erano già chiari; la tappa 1 è fatta. Chiedere all'utente quali miglioramenti della tappa 2 vuole.

## Avvio del progetto
- [x] A1. Nome, cartella e struttura
- [x] A2. Specifiche
- [x] A3. Scheletro tecnico funzionante
- [x] A4. Piano delle tappe
- [x] A5. Chiusura dell'avvio

## Tappe di sviluppo
- [x] 1. Libro unico con tre capitoli
      Obiettivo: indice dei capitoli, Novena di Natale sistemata, Santa Brigida, San Gregorio.
      File principali: src/libro-preghiere.html, tests/test_libro.py
      Criterio di completamento: preghiere iniziali in tutti i giorni, data completa in alto, navigazione avanti/indietro.
      Verifica: test automatici + prova nel browser.
- [x] 2. Impostazioni, animazioni e Rosario
      Obiettivo: pannello impostazioni (ingranaggio) con dimensione testo a passi del 10%, tema Auto/Chiaro/Scuro, ordine dei capitoli; animazioni di passaggio tra le pagine; capitolo Santo Rosario con i 20 misteri, citazione, riflessione e preghiera.
      Verifica: test automatici + prova nel browser (anche in tema scuro su telefono).
- [x] 3. Ricerca, riprendi, Preghiere comuni, Rosario di San Giuseppe
      Verifica: test automatici + prova nel browser.
- [x] 4. App installabile online (GitHub Pages)
      Verifica: workflow riuscito, sito online, service worker attivo.
- [x] 5. Promemoria con notifiche
      Verifica: segnale inviato da locale e dal workflow GitHub al telefono dell'utente.
- [ ] 6. Nuovi capitoli o idee scelte dall'utente
<!-- Scritte nella tappa A4. Formato:
- [ ] 1. Nome della tappa
      Obiettivo: ...
      File principali: ...
      Criterio di completamento: ...
      Verifica: ...
-->

## Idee per dopo
- Contatore dei giorni per San Gregorio (30 giorni) e Santa Brigida (12 anni), con data di inizio ricordata sul telefono.
- Promesse di Santa Brigida.
- Altri capitoli (es. novena dell'Immacolata, Via Crucis, Litanie lauretane da aggiungere al Rosario).
