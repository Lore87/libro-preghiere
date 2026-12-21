"""Manda il segnale dei promemoria a ogni telefono iscritto: python tools/invia_promemoria.py

Lo usa GitHub Actions ogni ora (.github/workflows/promemoria.yml). Il segnale è vuoto:
è l'app sul telefono (src/sw.js) a decidere quali promemoria mostrare.
Il segnale parte solo alle ore (in Italia) elencate in promemoria/ore.json, cioè le ore delle notifiche
scelte nell'app (pagina "Le mie preghiere"): Chrome mostra una notifica a ogni segnale, anche vuota,
quindi un segnale a un'ora senza promemoria farebbe comparire una notifica senza testo.
Se ore.json è vuoto il segnale parte ogni ora dalle 6 alle 22.
Serve la variabile d'ambiente VAPID_PRIVATE_KEY (segreto su GitHub, file .env in locale).
"""
import json
import os
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ISCRIZIONI = Path(__file__).resolve().parent.parent / "promemoria" / "iscrizioni.json"
ORE = ISCRIZIONI.with_name("ore.json")
# mittente delle notifiche: py_vapid accetta solo l'indirizzo del sito senza percorso
SITO = "https://lore87.github.io"


def ore_scelte(file=ORE):
    """le ore (0-23) a cui mandare il segnale; se il file è vuoto, ogni ora dalle 6 alle 22"""
    ore = json.loads(file.read_text(encoding="utf-8")) if file.exists() else []
    return ore or list(range(6, 23))


def main(argv=(), adesso=None, ore=None):
    # con --prova "testo" il telefono mostra subito una notifica con quel testo
    messaggio = None
    if len(argv) >= 2 and argv[0] == "--prova":
        messaggio = json.dumps({"titolo": "Libro di preghiere", "corpo": argv[1]})
    ore = ore_scelte() if ore is None else ore
    ora = (adesso or datetime.now(ZoneInfo("Europe/Rome"))).hour
    if not messaggio and ora not in ore:
        print("ore %d: nessun promemoria scelto a quest'ora, nessun segnale" % ora)
        return 0
    chiave = os.environ.get("VAPID_PRIVATE_KEY")
    if not chiave:
        print("Manca VAPID_PRIVATE_KEY: nessun segnale inviato")
        return 0
    iscrizioni = json.loads(ISCRIZIONI.read_text(encoding="utf-8"))
    if not iscrizioni:
        print("Nessun telefono iscritto")
        return 0
    from pywebpush import WebPushException, webpush

    for i, iscrizione in enumerate(iscrizioni, 1):
        try:
            # vapid_claims nuovo ogni volta: webpush lo modifica con i dati del destinatario
            # Urgency high: altrimenti Android, col telefono fermo, trattiene il segnale e scade
            webpush(iscrizione, data=messaggio, vapid_private_key=chiave, vapid_claims={"sub": SITO},
                    ttl=3000, headers={"Urgency": "high"})
            print("telefono %d: segnale inviato" % i)
        except WebPushException as e:
            stato = e.response.status_code if e.response is not None else "?"
            print("telefono %d: errore %s (se 404 o 410 l'iscrizione non vale più)" % (i, stato))
    return 0


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[1:]))
