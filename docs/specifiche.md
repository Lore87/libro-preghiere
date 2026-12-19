# Specifiche - Libro di preghiere

## Obiettivo
Un libro di preghiere personale in un unico file HTML, comodo da leggere sul telefono durante la preghiera. Raccoglie novene e orazioni divise in capitoli.

## Versione minima (MVP)
- Indice dei capitoli; toccando un capitolo si apre il suo contenuto.
- Novena di Natale: indice dei giorni (16-24 dicembre, Natale, "È Natale ogni volta"), scelta dell'anno, giorno della settimana calcolato.
- Preghiere iniziali complete in ogni giorno della novena.
- In alto, nei giorni della novena, la data completa (es. "Mercoledì 16 dicembre 2026").
- Preghiere di Santa Brigida (12 anni) e Orazione di San Gregorio Papa.
- Santo Rosario: come si recita, 20 misteri con citazione, breve riflessione e preghiera; evidenziati i misteri del giorno.
- Impostazioni (ingranaggio in alto): dimensione del testo, tema chiaro/scuro/automatico, ordine dei capitoli.
- Ricerca in tutto il libro dalla pagina iniziale; "Riprendi da dove eri" all'apertura.
- Rosario di San Giuseppe e Preghiere comuni (senza Padre nostro, Ave Maria, Angelo di Dio, L'eterno riposo).
- Animazioni leggere di passaggio tra le pagine (disattivate se il telefono chiede "riduci movimento").

## Fuori dallo scopo
- Nessun server, nessun account, nessuna connessione internet richiesta.

## Interfaccia
Pagina unica con sezioni mostrate una alla volta; barra in alto con "« Indietro" e data; pulsanti in fondo per tornare su o andare al giorno successivo. Il tasto indietro del telefono funziona.

## Dati
Tutti i testi sono dentro l'HTML. Nel browser del dispositivo (localStorage) vengono ricordati solo: nome del defunto (San Gregorio), dimensione del testo, tema, ordine dei capitoli, ultima pagina letta e preferiti. Impostazioni e stato dei promemoria (compresi i giorni della novena completati) stanno nella cache `libro-dati` dell'app.

## Tecnologie
HTML + CSS + JavaScript scritti a mano in un solo file, senza librerie. Test in Python (solo libreria standard).

## Distribuzione
Uso personale: si copia il file sul telefono o lo si invia per email/WhatsApp.

## Verifica finale
Aprire il file sul telefono, entrare in ogni capitolo, scorrere un giorno della novena e tornare indietro con il tasto del telefono; i test automatici passano.

## Domande aperte
- 
