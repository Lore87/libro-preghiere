# Decisioni - Libro di preghiere

Le scelte importanti e il loro perché, la più recente in alto. Fra qualche mese servirà sapere *perché* si è fatto così.

<!-- Formato:
## gg/mm/aaaa - Titolo della decisione
- Scelta: ...
- Alternative valutate: ...
- Perché: ...
-->

## 18/12/2026 - Promemoria con segnale orario da GitHub Actions
- Scelta: GitHub Actions manda ogni ora un web push vuoto; il service worker sul telefono decide cosa mostrare (impostazioni e stato nella cache 'libro-dati'). Notifiche con "Completato" e "Posticipa 1 ora"; se tolte col dito ricompaiono.
- Alternative valutate: app Android vera con sveglie del telefono (orario esatto, offline, notifica fissa) ma da installare come apk; promemoria di Google Tasks/Calendar.
- Perché: all'utente va bene un orario indicativo e vuole restare con l'app attuale. Le pagine web non possono programmare notifiche all'ora del telefono.
- Nota: le iscrizioni dei telefoni stanno nel repository pubblico; senza la chiave privata (segreta) nessuno può inviare notifiche.

## 18/12/2026 - Pubblicazione su GitHub Pages, repository pubblico
- Scelta: repository pubblico Lore87/libro-preghiere, sito pubblicato da GitHub Actions; app installabile (manifest + service worker) con funzionamento offline.
- Alternative valutate: repository privato con GitHub Pro (a pagamento); privato + Netlify.
- Perché: gratis e tutto su GitHub; i file non contengono dati personali. L'email personale è stata tolta dai commit (sostituita con quella anonima di GitHub) prima del primo caricamento.

## 18/12/2026 - Niente testo per Padre nostro, Ave Maria, Angelo di Dio, L'eterno riposo
- Scelta: queste preghiere compaiono solo come richiamo (es. "Padre nostro, Ave Maria"), senza testo.
- Perché: l'utente le sa a memoria e preferisce un libro più snello.

## 18/12/2026 - Un unico file HTML
- Scelta: tutto il libro in `src/libro-preghiere.html`, senza file esterni.
- Alternative valutate: sito con più pagine; app.
- Perché: l'utente vuole un solo file da spostare e aprire ovunque, anche offline.

## 18/12/2026 - Titoli dei santi aggiornati
- Scelta: "Beato Giovanni XXIII", "Beata Teresa di Calcutta", "Servo di Dio Paolo VI" diventano San/Santa (canonizzati nel 2014, 2016, 2018).
- Perché: il testo originale era precedente alle canonizzazioni.

## 19/12/2026 - Calendario liturgico calcolato nel libro
- Scelta: tempi, colori e feste mobili si calcolano dalla data di Pasqua direttamente nel file; i santi sono una tabella con le sole feste e memorie principali del calendario romano.
- Perché: il libro deve funzionare anche offline e senza servizi esterni; un santo per ogni giorno dell'anno avrebbe richiesto una fonte esterna da mantenere.

## 19/12/2026 - Un solo capitolo per tutte le novene
- Scelta: la Novena di Natale e le altre novene stanno nel capitolo "Novene"; le altre novene hanno una pagina ciascuna con i nove giorni e un unico promemoria "Altre novene".
- Perché: richiesta dell'utente, per non avere le novene sparse nell'indice.

## 21/12/2026 - Segnale dei promemoria ogni ora
- Scelta: il segnale parte ogni ora dalle 6 alle 22; la notifica vuota che Chrome richiede quando non c'è niente da ricordare viene chiusa subito (e di nuovo all'apertura dell'app).
- Perché: mandarlo solo alle ore scelte richiederebbe di comunicare gli orari al server, cosa che senza un server vero non funzionerebbe per altre persone. Se in futuro l'app va data ad altri, la strada è un piccolo server (es. Cloudflare) dove ogni telefono si iscrive con i suoi orari.
