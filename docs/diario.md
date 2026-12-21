# Diario - Libro di preghiere

Registro delle sessioni di lavoro, la più recente in alto.

## 21/12/2026 - Santo del giorno su Vatican News (versione 28)
- Il nome del santo apre `vaticannews.va/it/santo-del-giorno/MM/GG.html` invece di santiebeati.it (pieno di pubblicità). I testi dei siti non si copiano nell'app (diritto d'autore).

## 21/12/2026 - Scorciatoie, santo e Vangelo del giorno, condividi (versione 27)
- Fatto: scorciatoie sull'icona dell'app (manifest `shortcuts`): Prega ora (`?vai=prega`), Rosario di oggi (`?vai=rosario`), Calendario. Nella preghiera del giorno il santo porta alla pagina del giorno su santiebeati.it e c'è "Vangelo del giorno" (Vatican News): link "esterni" che nell'app installata si aprono sopra l'app; senza internet compare un avviso. In ⚙️ "Condividi l'app" manda il link per installarla.
- Vatican News non permette di essere mostrato dentro la pagina (X-Frame-Options), quindi niente riquadro interno.

## 21/12/2026 - Novene nuove, occasioni, Prega ora, prima apertura (versione 26)
- Fatto: il giorno della festa, se tutti i nove giorni della novena sono segnati, la preghiera del giorno e la notifica dicono «Hai completato la Novena di …: buona festa!» (Natale: «buon Natale!»). Novene di Lourdes (2-10 febbraio), Divina Misericordia (dal Venerdì santo), Assunta (6-14 agosto), defunti (24 ottobre-1° novembre); elenco delle novene in ordine dell'anno. Capitolo "Preghiere per le occasioni" (malato, famiglia, figli, pasti, defunto, viaggio, lavoro, grazia, ringraziamento) con il nome della persona. "Da pregare oggi": un cerchio per segnare fatta ogni preghiera e il pulsante "Prega ora" (prima preghiera non fatta, in modalità preghiera). Prima apertura guidata in tre passi (come si usa, quali preghiere, notifiche e invio del codice), solo per chi non ha ancora scelto niente. In "Le mie preghiere" dell'indice più novene scelte diventano una voce "Novene (N)".
- Lo storico delle novene degli anni passati non serve (scelta dell'utente).

## 21/12/2026 - Controllo generale dell'interfaccia (versione 25)
- Controllate tutte le 38 pagine a 375 e 320 pixel di larghezza, anche con il testo al 160% e con il tema scuro: nessun testo tagliato o fuori schermo tranne una riga del Calendario (parole lunghe), corretta. "Riprendi da dove eri" ricorda solo le pagine da leggere (non impostazioni, calendario o elenchi). "Le mie preghiere": prima l'elenco delle preghiere, poi le notifiche; il codice del telefono è in una voce chiusa.

## 21/12/2026 - Si resta con il segnale ogni ora (versione 24)
- Deciso con l'utente: niente orari "solo a certe ore" (non funzionerebbe per altre persone senza un server); il segnale parte ogni ora 6-22 (`promemoria/ore.json` resta vuoto, il meccanismo resta disponibile). Tolti dall'app il riquadro delle ore da comunicare e il Posticipa legato a quelle ore (tornano 1-4 ore e "Stasera alle 21"). All'apertura dell'app si chiude la notifica vuota di controllo, se è rimasta.
- Idea per dopo: un piccolo server (es. Cloudflare) per dare l'app ad altri, con iscrizione e orari scelti dall'app.

## 21/12/2026 - Segnali solo alle ore scelte (versione 23)
- Fatto: `tools/invia_promemoria.py` manda il segnale solo se l'ora italiana è in `promemoria/ore.json` (vuoto = 6-22), così Chrome non mostra notifiche vuote nelle altre ore; il workflow gira ogni ora al minuto 7 (4-21 UTC, copre ora legale e solare). Nell'app, "Le mie preghiere" mostra le ore delle notifiche da comunicare; "Posticipa" propone solo le prossime di queste ore di oggi o "Non oggi".
- Aperto: `ore.json` è ancora vuoto: va riempito con le ore che l'utente legge nell'app.

## 21/12/2026 - Barra più leggera e notifiche vuote (versione 22)
- Fatto: la data completa dei giorni della novena è nel titolo della pagina ("16 dicembre 2026" sotto il giorno della settimana) invece che nella barra, dove veniva troncata; la lente compare solo nell'indice e nel calendario. Notifiche: icona piccola `notifica-96.png` (croce, generata da `tools/icone.py`) al posto del logo di Chrome; la notifica vuota di controllo (Chrome ne vuole una per ogni segnale) ha un testo, viene richiusa anche dopo 1,5 secondi e quelle rimaste vengono chiuse al segnale successivo.
- Aperto: finché i segnali arrivano ogni ora, Chrome può mostrare per un attimo la notifica di controllo; per eliminarla del tutto bisognerebbe mandare i segnali solo alle ore scelte.

## 19/12/2026 - Preferiti e Le mie preghiere uniti (versione 21)
- Fatto: la stella in alto vuol dire "Le mie preghiere". Sulle preghiere da fare la sceglie (`conf[id].prega`, notifica spenta finché non la si attiva in ⚙️) e la stessa stella la toglie; sulle altre pagine (Litanie, Preghiere comuni…) la segna soltanto (`PREF`). In cima all'indice un solo elenco "Le mie preghiere" con le une e le altre, più "Notifiche e orari ›". I vecchi preferiti che erano preghiere da fare sono convertiti in preghiere scelte. Tolto il pulsante "+ Aggiungi alle mie preghiere" in fondo alle pagine.

## 19/12/2026 - Icone in alto e pagina Calendario (versione 20)
- Fatto: preferito (stella), condividi e modalità preghiera sono icone nella barra in alto delle pagine di preghiera (tolta la riga di pulsanti sotto il titolo); "+ Aggiungi alle mie preghiere" in fondo alle pagine delle preghiere non ancora scelte; avvisi brevi in basso. Schede in basso "Preghiere" e "Calendario": la pagina Calendario elenca per mese solennità, feste, giorni speciali e inizio delle novene dei prossimi 12 mesi (oggi in cima, con il santo e le novene in corso). Sostituisce il "Calendario delle novene".

## 19/12/2026 - Regole comuni e Novena di Natale come le altre (versione 19)
- Fatto: date, novene, "cosa c'è da pregare oggi" (`daPregare`), San Gregorio e lettura/scrittura dei dati stanno in un unico blocco "REGOLE COMUNI", identico in `libro-preghiere.html` e `sw.js` (un test lo verifica); la preghiera del giorno e le notifiche usano le stesse regole. La Novena di Natale è una voce della tabella `NOVENE` come le altre (pagina per giorno e giorno 10 = Natale): pulsanti, segni ✓/✗, elenco e calendario usano lo stesso codice per tutte. Le chiavi salvate non cambiano (`2026-g3`, `2027-nov-rita-3`). Anche VERSIONE è nel blocco comune.

## 19/12/2026 - Revisione completa e semplificazione (versione 18)
- Corretto: una notifica rimasta aperta dal giorno prima ora viene sostituita da quella di oggi (prima bloccava la nuova e «Completato» segnava il giorno sbagliato); «Completato» non posticipa più anche la notifica; «Fatto per oggi» si può annullare.
- Semplificato: funzioni comuni (`badgeOggi`, `segno`, `pmChiudi`, `pmVoce`), `PM_SEZ` con i soli rimandi, descrizioni delle novene in "Le mie preghiere" calcolate dalle date, ricerca più veloce, avvio con una sola lettura dei dati, icone servite dalla copia salvata, tolto codice morto (pulsanti di notifiche vecchie, messaggio "versione"). Nelle impostazioni "Ordine dei capitoli" si apre solo se serve.
- Rimandato: trattare la Novena di Natale come le altre novene (chiavi e id diversi) e unificare le regole "cosa c'è oggi" tra pagina e sw.js; un solo gestore dei clic.

## 19/12/2026 - Santi verificati e nuovi capitoli (versione 17)
- Fatto: i 260 santi "popolari" e le feste del calendario sono stati controllati su santiebeati.it (pagina di ogni giorno) e sul Calendario romano generale: 29 voci corrette (giorno sbagliato o nome non italiano); le feste liturgiche erano giuste. Nuovi: novene di Sant'Antonio (4-12 giugno), Santa Rita (13-21 maggio), Madonna di Pompei (29 aprile-7 maggio, per la Supplica dell'8 maggio), ciascuna con promemoria; Rosario per i defunti (dentro il Rosario, con De profundis); Coroncina dell'Addolorata (capitolo, promemoria il venerdì); Te Deum, Magnificat e Benedictus nelle Preghiere comuni. Più novene possono essere in corso lo stesso giorno (`noveneDi`), con notifiche e pulsanti per ciascuna.

## 19/12/2026 - Copia di sicurezza e santo di ogni giorno (versione 16)
- Fatto: nelle impostazioni "Copia di sicurezza": «Salva» scarica un file JSON (impostazioni, preferiti, preghiere scelte, giorni completati delle novene, giorni di San Gregorio); «Ripristina» lo ricarica dopo conferma, accettando solo dati controllati (`bkPulisci`). Tabella `ALTRI_SANTI` con un santo per ogni giorno che non ha festa o memoria nel calendario romano (test: tutti i 366 giorni coperti).
- Aperto: i santi dei giorni "popolari" vanno ricontrollati con una fonte affidabile se l'utente nota errori.

## 19/12/2026 - Scelta delle preghiere e delle notifiche (versione 15)
- Fatto: la pagina Promemoria diventa "Le mie preghiere": per ogni preghiera e per ogni novena (ora separate) si sceglie "La prego", "Notifica" e l'ora (`conf[id] = {prega, on, ora}`; chi aveva solo la notifica attiva risulta "la prego"). Le preghiere non scelte non mandano notifiche, non compaiono in "Da pregare oggi" e non mostrano i pulsanti per segnarle fatte (né il contatore di San Gregorio). Sulle pagine delle preghiere c'è il pulsante "Nelle mie preghiere" per sceglierle da lì. Il vecchio promemoria unico "novene" viene diviso in uno per novena (pagina e sw.js).

## 19/12/2026 - Contatore di San Gregorio e calendario delle novene (versione 14)
- Fatto: nella pagina di San Gregorio un riquadro "Giorno N di 30" con barra, data di inizio e pulsante "Segna come recitata oggi" (annullabile); i giorni stanno in `d.gregorio` (anche quelli segnati con "Completato" sulla notifica); se si salta un giorno il conteggio riparte e la notifica lo dice; dopo 30 giorni si può iniziare un nuovo mese. Il riquadro sostituisce il pulsante "Fatto per oggi" di quella pagina. Nuova pagina "Calendario delle novene" (dal capitolo Novene) con le prossime novene in ordine, quanti giorni mancano, date e festa.

## 20/12/2026 - Feste spostate, giorni completati in tutte le novene (versione 13)
- Fatto: San Giuseppe va al sabato prima delle Palme se cade in Settimana santa, al lunedì se cade di domenica; l'Annunciazione va al lunedì dopo la II domenica di Pasqua se cade in Settimana santa o nell'ottava, al lunedì se cade di domenica (la novena di San Giuseppe resta 10-18 marzo). Ogni giorno delle altre novene ha il suo pulsante "Segna il giorno come completato" (chiave `2027-nov-giuseppe-3` in `d.novena`), ✓ verde / ✗ rosso e "fatti N di 9" nell'elenco; il giorno completato non manda la notifica. Aprendo una novena in corso (dall'indice o dalla notifica) si va subito al giorno di oggi; nell'elenco la Novena di Natale in corso porta al giorno di oggi.

## 19/12/2026 - Revisione del codice (versione 12)
- Corretto: il giorno della festa (es. 8 dicembre) l'indice indicava come "prossima" la novena appena finita; con l'app aperta oltre la mezzanotte la preghiera del giorno restava sul giorno prima. Aggiornate le descrizioni in README, AGENTS e specifiche.

## 19/12/2026 - Nuovi capitoli, preghiera del giorno e comodità (versione 11)
- Fatto: capitolo unico "Novene" (Natale, Immacolata, San Giuseppe, Pentecoste, Sacro Cuore, con date calcolate e giorno di oggi evidenziato); Via Crucis, Coroncina della Divina Misericordia, Litanie lauretane; preghiera del giorno in cima all'indice (data, tempo e colore liturgico, festa o santo, frase, cosa pregare oggi con ✓); Regina Coeli/Angelus evidenziati secondo il tempo; preferiti (stella), modalità preghiera (schermo acceso, testo grande, niente barra), condividi; promemoria per altre novene, Coroncina (15) e Via Crucis (venerdì di Quaresima). Nelle impostazioni si vede solo "Versione N".
- Aperto: il calendario dei santi contiene solo feste e memorie principali; il punto 9 (testi dell'utente) aspetta che l'utente mandi le preghiere.

## 18/12/2026 - Novena: ogni giorno si completa a parte (versione 10)
- Fatto: il pulsante in fondo a ogni giorno della novena segna solo quel giorno (salvato per anno, `2026-g3`, in `d.novena` dei dati promemoria) e si può annullare; se il giorno di oggi è completato la notifica non arriva. Nell'elenco dei giorni: ✓ verde se fatto, ✗ rosso se passato e saltato (solo nella novena in corso). Il pulsante dei giorni c'è anche senza promemoria attivo.

## 18/12/2026 - Versione visibile e aggiornamenti immediati
- Fatto: numero di versione nelle impostazioni (pagina e service worker, devono coincidere) e pulsante "Aggiorna ora"; la pagina si prende dal sito quando c'è internet (prima si vedeva la versione nuova solo alla seconda apertura, e Chrome poteva dare copie vecchie); "Posticipa…" riapre l'app se non si riesce a riportarla in primo piano. Provato su server locale: finestra di posticipo e salvataggio funzionano.

## 18/12/2026 - Posticipa apre la scelta nell'app
- Fatto: "Posticipa…" apre l'app con la finestra di scelta (Android chiude la tendina a ogni pulsante, quindi la notifica di scelta restava nascosta); conferma "Te lo ricordo verso le HH:MM".

## 18/12/2026 - Notifiche non arrivate: priorità alta
- Fatto: i segnali partono con "Urgency: high" (col telefono fermo Android tratteneva quelli normali, che poi scadevano); `invia_promemoria.py --prova "testo"` manda una notifica con testo libero per verificare la consegna.

## 18/12/2026 - Promemoria attivi
- Fatto: segreto VAPID_PRIVATE_KEY inserito dall'utente su GitHub; aggiunto il primo telefono in promemoria/iscrizioni.json; segnale di prova inviato da locale e dal workflow (riuscito). Corretto il mittente (py_vapid vuole https://dominio senza percorso).
- Nota: ogni telefono ha il suo codice; se si reinstalla l'app o si cancellano i dati il codice cambia e va aggiunto di nuovo.

## 18/12/2026 - Posticipa a scelta
- Fatto: la notifica ha "Completato" e "Posticipa…"; "Posticipa…" la trasforma in "1 ora" / "3 ore", toccandola si apre una finestra con 1-4 ore o "Stasera alle 21". Margine di 15 minuti sul posticipo. Corretto: gli elementi con hidden restavano visibili (es. scheda "Riprendi" vuota).

## 18/12/2026 - Promemoria
- Fatto: pagina Promemoria (attivazione notifiche, scelta di cosa ricordare e a che ora), pulsante "Fatto per oggi" in fondo alle preghiere, logica nel service worker (avviso novena il 15 dicembre, giorni 16-25, rosario, Brigida, Gregorio, primo mercoledì per San Giuseppe), workflow orario e script di invio.
- Aperto: l'utente deve mettere la chiave VAPID_PRIVATE_KEY nei segreti di GitHub e mandare il codice del telefono da aggiungere a promemoria/iscrizioni.json.

## 18/12/2026 - Online come app
- Fatto: icone, manifest, service worker (offline + aggiornamento automatico), workflow di pubblicazione; creato il repository pubblico su GitHub, attivato Pages, sito online e verificato.
- Aperto: installazione da provare sul telefono dell'utente.

## 18/12/2026 - Ricerca dietro la lente
- Fatto: la ricerca non è più nella pagina iniziale ma in un pannello che si apre con la lente in alto (accanto all'ingranaggio), da qualsiasi pagina.

## 18/12/2026 - Tappa 3: ricerca, riprendi, nuovi capitoli
- Fatto: giorno di oggi evidenziato nella novena (e nell'indice); ricerca in tutto il libro nella pagina iniziale; "Riprendi da dove eri"; capitolo Preghiere comuni; capitolo Rosario di San Giuseppe (testo dell'utente, Ave Giuseppe apribile a ogni mistero, "Oggi" il primo mercoledì del mese). Tolti i testi di Padre nostro e Ave Maria (l'utente li sa): restano solo i richiami.
- Aperto: "Riprendi" non è verificabile nel browser di prova (blocca il salvataggio): da provare sul telefono.

## 18/12/2026 - Santa Brigida con il testo dell'utente
- Fatto: sostituite preghiera iniziale e sette orazioni con il testo fornito dall'utente; "Padre nostro, Ave Maria" ora si apre con un tocco e mostra le preghiere (anche in San Gregorio), al posto dei link a un sito esterno.

## 18/12/2026 - Tappa 2: impostazioni, animazioni, Rosario
- Fatto: colori a variabili con tema scuro; testo regolabile a passi del 10% (prima tornava a 95/105 invece di 100); icona ingranaggio per le impostazioni; riordino dei capitoli con frecce e "Ripristina ordine"; animazioni di entrata delle pagine; capitolo Santo Rosario (riflessioni e preghiere scritte per il libro, citazioni brevi dai Vangeli).
- Aperto: l'utente deve rileggere le riflessioni del Rosario.

## 18/12/2026 - Avvio e tappa 1
- Fatto: struttura del progetto e Git; spostato il file ricevuto in `originali/`; creato `src/libro-preghiere.html` con indice dei capitoli, Novena di Natale (preghiere iniziali complete in tutti i giorni, data completa in alto, pulsante "giorno successivo", titoli dei santi aggiornati), Preghiere di Santa Brigida, Orazione di San Gregorio (con campo per il nome del defunto). Test automatici in `tests/`.
- Aperto: l'utente deve rileggere i testi di Santa Brigida (scritti dalla versione tradizionale diffusa) e scegliere i miglioramenti della tappa 2.
