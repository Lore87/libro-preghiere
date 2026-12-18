# Decisioni - Libro di preghiere

Le scelte importanti e il loro perché, la più recente in alto. Fra qualche mese servirà sapere *perché* si è fatto così.

<!-- Formato:
## gg/mm/aaaa - Titolo della decisione
- Scelta: ...
- Alternative valutate: ...
- Perché: ...
-->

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
