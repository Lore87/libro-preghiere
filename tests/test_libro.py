"""Controlli sul file unico del libro: python -m unittest discover tests"""
import re
import unittest
from pathlib import Path

LIBRO = Path(__file__).resolve().parent.parent / "src" / "libro-preghiere.html"


def sezioni(html):
    """id -> (attributi, contenuto) di ogni <section>."""
    out = {}
    for m in re.finditer(r'<section id="([^"]+)"([^>]*)>(.*?)</section>', html, re.S):
        out[m.group(1)] = (m.group(2), m.group(3))
    return out


class TestLibro(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = LIBRO.read_text(encoding="utf-8")
        cls.sez = sezioni(cls.html)

    def test_capitoli_nell_indice(self):
        indice = self.sez["indice"][1]
        for cap in ("novene", "rosario", "brigida", "gregorio"):
            self.assertIn(cap, self.sez)
            self.assertIn('href="#%s"' % cap, indice)

    def test_tutte_le_novene_nello_stesso_capitolo(self):
        novene = self.sez["novene"][1]
        for nov in ("novena", "nov-immacolata", "nov-giuseppe", "nov-pentecoste", "nov-sacrocuore"):
            self.assertIn('href="#%s"' % nov, novene)
            self.assertIn('data-up="novene"', self.sez[nov][0])
        for nov in ("nov-immacolata", "nov-giuseppe", "nov-pentecoste", "nov-sacrocuore"):
            self.assertEqual(self.sez[nov][1].count('class="ng"'), 9, nov)

    def test_contatore_san_gregorio(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        for id_ in ("greg-cont", "greg-n", "greg-fatto"):
            self.assertIn('id="%s"' % id_, self.sez["gregorio"][1])
        # conteggio uguale nella pagina e nelle notifiche; "Completato" sulla notifica conta il giorno
        self.assertIn("function serieGregorio(", self.html)
        self.assertIn("function serieGregorio(", sw)
        self.assertIn("si riparte dal giorno 1", sw)
        self.assertIn("id=='gregorio'", sw)

    def test_scelta_preghiere_e_notifiche(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        # per ogni preghiera: la prego, notifica, ora; ogni novena ha la sua voce
        # la stella in alto sceglie la preghiera (Le mie preghiere unisce preferiti e preghiere scelte)
        for cosa in ("pm-prega", "pm-not", "function pmPrega(", "function pmScegli(", "LE MIE PREGHIERE"):
            self.assertIn(cosa, self.html)
        for nov in ("nov-immacolata", "nov-giuseppe", "nov-pentecoste", "nov-sacrocuore"):
            self.assertIn("['%s'," % nov, self.html)
        # chi non la prega non riceve notifiche; il vecchio promemoria "novene" viene diviso
        self.assertIn("c.prega===false", sw)
        self.assertIn("function migra(", sw)
        self.assertNotIn("novene:{", sw)

    def test_capitoli_del_punto_8(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        novene = self.sez["novene"][1]
        for nov in ("nov-antonio", "nov-rita", "nov-pompei"):
            self.assertIn('href="#%s"' % nov, novene)
            self.assertEqual(self.sez[nov][1].count('class="ng"'), 9, nov)
            self.assertIn("'%s':" % nov, sw)
        self.assertIn('href="#rosario-defunti"', self.sez["rosario"][1])
        self.assertIn("Dal profondo a te grido", self.sez["rosario-defunti"][1])
        self.assertIn('href="#addolorata"', self.sez["indice"][1])
        self.assertEqual(self.sez["addolorata"][1].count(" dolore</h2>"), 7)
        for id_ in ("tedeum", "magnificat", "benedictus"):
            self.assertIn('<h2 id="%s">' % id_, self.sez["comuni"][1])
        # più novene nello stesso giorno (es. Santa Rita e Pentecoste)
        self.assertIn("function noveneDi(", self.html)
        self.assertNotIn("novenaDi(", self.html)

    def test_novita_versione_26(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        # quattro novene nuove, con le date nelle regole comuni
        for nov in ("nov-lourdes", "nov-assunta", "nov-defunti", "nov-misericordia"):
            self.assertIn('href="#%s"' % nov, self.sez["novene"][1])
            self.assertEqual(self.sez[nov][1].count('class="ng"'), 9, nov)
            self.assertIn("'%s':{titolo" % nov, sw)
        # il giorno della festa, novena completa: «buona festa!»
        self.assertIn("buona festa!", sw)
        # preghiere per le occasioni
        self.assertIn('href="#occasioni"', self.sez["indice"][1])
        for k in ("malati", "famiglia", "figli", "pasti", "defunto", "viaggio"):
            self.assertIn('id="occ-%s"' % k, self.sez["occasioni"][1])
        # segnare fatto da "Da pregare oggi", "Prega ora" e prima apertura guidata
        for cosa in ("class=\"og-fatto\"", 'id="prega-ora"', "function pmSegna(", "function benvenuto(", 'id="benv"'):
            self.assertIn(cosa, self.html)

    def test_scorciatoie_santo_vangelo_condividi(self):
        import json
        man = json.loads((LIBRO.parent / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual([x["url"] for x in man["shortcuts"]], ["./?vai=prega", "./?vai=rosario", "./#calendario"])
        self.assertIn("VAI=='prega'", self.html)
        # siti esterni: santo del giorno e Vangelo; senza internet un avviso
        self.assertIn("https://www.vaticannews.va/it/santo-del-giorno/", self.html)
        self.assertIn("vangelo-del-giorno", self.html)
        self.assertIn("navigator.onLine", self.html)
        self.assertIn('id="condividi-app"', self.html)

    def test_copia_di_sicurezza(self):
        for id_ in ("bk-salva", "bk-ripr", "bk-file"):
            self.assertIn('id="%s"' % id_, self.html)
        # il ripristino accetta solo dati controllati
        self.assertIn("function bkPulisci(", self.html)
        self.assertIn("o.libro!='libro-preghiere'", self.html)

    def test_un_santo_per_ogni_giorno(self):
        import calendar
        chiavi = set(re.findall(r"'(\d{1,2}-\d{1,2})':'", self.html))
        for m in range(1, 13):
            for g in range(1, calendar.monthrange(2028, m)[1] + 1):  # 2028: anno bisestile
                self.assertIn("%d-%d" % (m, g), chiavi)

    def test_pagina_calendario_e_schede(self):
        # seconda pagina con le schede in basso: feste, solennità e novene
        self.assertIn('id="cal-lista"', self.sez["calendario"][1])
        self.assertIn('class="schede"', self.html)
        for dest in ("#indice", "#calendario"):
            self.assertRegex(self.html, r'<nav class="schede">.*href="%s"' % dest)
        self.assertIn("function costruisciCalendario(", self.html)
        self.assertIn('href="#calendario"', self.sez["novene"][1])

    def test_icone_in_alto(self):
        # preferito, condividi e modalità preghiera nella barra in alto (non più una riga sotto il titolo)
        for id_ in ("b-pref", "b-cond", "b-preg"):
            self.assertIn('id="%s"' % id_, self.html)
        self.assertNotIn("class=\"azioni\"", self.html)
        self.assertNotIn("r.className='azioni'", self.html)

    def test_via_crucis_coroncina_litanie(self):
        indice = self.sez["indice"][1]
        for cap in ("viacrucis", "coroncina", "litanie"):
            self.assertIn('href="#%s"' % cap, indice)
        self.assertEqual(self.sez["viacrucis"][1].count(" stazione</h2>"), 14)
        self.assertIn("Per la sua dolorosa Passione", self.sez["coroncina"][1])
        self.assertIn("Regina della pace", self.sez["litanie"][1])
        self.assertIn('href="#litanie"', self.sez["rosario-come"][1])

    def test_oggi_preferiti_preghiera_condividi(self):
        indice = self.sez["indice"][1]
        for id_ in ("og-lista", "og-tempo", "preferiti-box"):
            self.assertIn('id="%s"' % id_, indice)
        for cosa in ("function liturgia(", "function pasqua(", "navigator.share", "wakeLock", "'preferiti'"):
            self.assertIn(cosa, self.html)
        self.assertIn('id="esci-preghiera"', self.html)
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        for pm in ("r.coroncina=", "r.viacrucis=", "noveneDi(d).forEach"):
            self.assertIn(pm, sw)

    def test_preghiere_iniziali_complete_in_ogni_giorno(self):
        for i in range(1, 10):
            testo = self.sez["g%d" % i][1]
            for frase in ("Nel nome del Padre", "Vieni, Spirito Santo,", "Vieni, o Spirito creatore", "Io credo in"):
                self.assertIn(frase, testo, "g%d: manca '%s'" % (i, frase))

    def test_capitoli_nuovi(self):
        indice = self.sez["indice"][1]
        for cap in ("giuseppe", "comuni"):
            self.assertIn('href="#%s"' % cap, indice)
        giuseppe = self.sez["giuseppe"][1]
        self.assertEqual(giuseppe.count("assistimi paternamente"), 7)
        self.assertIn("Ave Giuseppe, figlio di Davide", giuseppe)
        comuni = self.sez["comuni"][1]
        for t in ("Atto di dolore", "Angelus", "Regina Coeli", "Preghiera della sera"):
            self.assertIn(t, comuni)
        # Padre nostro, Ave Maria, Angelo di Dio, L'eterno riposo: l'utente li sa, niente testo
        self.assertNotIn("Angelo di Dio", self.html)
        self.assertNotIn("splenda ad essi la luce perpetua", self.html)  # si può nominare, non scriverne il testo
        self.assertNotIn("sia santificato il tuo nome", self.html)
        self.assertNotIn("piena di grazia", self.html)

    def test_ricerca_e_riprendi(self):
        self.assertIn('id="riprendi"', self.sez["indice"][1])
        for id_ in ("lente", "cercapan", "cerca", "risultati"):
            self.assertIn('id="%s"' % id_, self.html)

    def test_santa_brigida_sette_orazioni(self):
        testo = self.sez["brigida"][1]
        self.assertEqual(testo.count("Padre nostro, Ave Maria"), 7)
        self.assertIn("unendomi all'Amore", testo)
        self.assertIn("anime purganti", testo)

    def test_rosario_venti_misteri(self):
        for serie in ("gaudiosi", "luminosi", "dolorosi", "gloriosi"):
            testo = self.sez[serie][1]
            self.assertEqual(testo.count("<h2>"), 5, serie)
            self.assertEqual(testo.count('class="cit"'), 5, serie)
        self.assertIn("Salve, Regina", self.sez["rosario-come"][1])

    def test_tema_scuro_e_testo_regolabile(self):
        self.assertIn('data-theme="dark"', self.html)
        self.assertIn("prefers-color-scheme:dark", self.html)
        for id_ in ("fm", "fp", "temi", "opt"):
            self.assertIn('id="%s"' % id_, self.html)

    def test_ogni_sezione_torna_a_una_sezione_esistente(self):
        for sid, (attr, _) in self.sez.items():
            m = re.search(r'data-up="([^"]+)"', attr)
            if sid == "indice":
                self.assertIsNone(m)
            else:
                self.assertTrue(m, sid)
                self.assertIn(m.group(1), self.sez)

    def test_link_interni_validi(self):
        for dest in re.findall(r'href="#([^"]+)"', self.html):
            self.assertIn(dest, self.sez)

    def test_file_unico_senza_risorse_esterne(self):
        # niente script, immagini, fogli di stile o font da fuori; i soli collegamenti esterni
        # (santo e Vangelo del giorno) sono link che l'utente apre, con la classe "esterno"
        self.assertNotRegex(self.html, r'src="(https?:)?//')
        for tag in re.findall(r'<[^>]*href="(?:https?:)?//[^>]*>', self.html):
            self.assertRegex(tag, r'^<a class="[^"]*esterno', tag)
        # gli unici <link> sono per l'app installabile: se mancano, il file funziona lo stesso
        for link in re.findall(r'<link[^>]*>', self.html):
            self.assertRegex(link, r'rel="(manifest|apple-touch-icon)"')

    def test_versione_uguale_in_pagina_e_sw(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        v_pagina = re.search(r"var VERSIONE='([^']+)'", self.html).group(1)
        v_sw = re.search(r"var VERSIONE='([^']+)'", sw).group(1)
        self.assertEqual(v_pagina, v_sw)
        self.assertIn("Versione %s<" % v_pagina, self.html)

    def test_regole_comuni_identiche_in_pagina_e_sw(self):
        # cosa pregare oggi, novene, date e dati salvati: un solo blocco, uguale nei due file
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        blocco = re.compile(r"// ==== REGOLE COMUNI.*?// ==== FINE REGOLE COMUNI ====", re.S)
        self.assertEqual(blocco.search(self.html).group(0), blocco.search(sw).group(0))

    def test_nascosto_vince_sugli_stili(self):
        # senza questa regola .te{display:block} mostrerebbe elementi con l'attributo hidden
        self.assertIn("[hidden]{display:none!important}", self.html)

    def test_promemoria(self):
        self.assertIn("promemoria", self.sez)
        self.assertIn('href="#promemoria"', self.html)
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        for evento in ("push", "notificationclick", "notificationclose"):
            self.assertIn("addEventListener('%s'" % evento, sw)
        self.assertIn("Domani inizia la novena", sw)
        # la cache dei dati dei promemoria non va cancellata all'aggiornamento
        self.assertIn("n!=CACHE&&n!=DATI", sw)
        self.assertNotIn("VAPID_PRIVATE", self.html + sw)

    def test_novena_giorni_completati_uno_per_uno(self):
        sw = (LIBRO.parent / "sw.js").read_text(encoding="utf-8")
        # ogni giorno si segna a parte ('2026-g3'), e il giorno completato non manda la notifica
        # un pulsante per giorno per tutte le novene, con la stessa chiave ('2026-g3', '2027-nov-giuseppe-3')
        self.assertIn("d.novena[b.dataset.anno+'-'+g]", self.html)
        self.assertIn("b.dataset.giorno=novSez(id,n)", self.html)
        self.assertIn("sez:n?novSez(nv.id,n):''", sw)
        # aprendo una novena in corso si va al giorno di oggi
        self.assertIn(".ng[data-oggi]", self.html)
        # San Giuseppe e Annunciazione spostati quando cadono in Settimana santa o di domenica in Quaresima
        self.assertIn("sposta['3-19']", self.html)
        self.assertIn("sposta['3-25']", self.html)
        self.assertIn("p.sez&&dati.novena[d.getFullYear()+'-'+p.sez]", sw)
        # nell'elenco dei giorni: verde se fatto, rosso se saltato
        self.assertIn('class="segno si"', self.html)
        self.assertIn('class="segno no"', self.html)

    def test_invio_senza_chiave_non_fallisce(self):
        import importlib.util, io, contextlib, os
        spec = importlib.util.spec_from_file_location("invia", LIBRO.parent.parent / "tools" / "invia_promemoria.py")
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        vecchia = os.environ.pop("VAPID_PRIVATE_KEY", None)
        try:
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                self.assertEqual(mod.main(ore=list(range(24))), 0)
            self.assertIn("Manca VAPID_PRIVATE_KEY", out.getvalue())
        finally:
            if vecchia: os.environ["VAPID_PRIVATE_KEY"] = vecchia

    def test_segnale_solo_alle_ore_scelte(self):
        # a un'ora senza promemoria scelti il segnale non parte (niente notifica vuota sul telefono)
        import importlib.util, io, contextlib
        from datetime import datetime
        spec = importlib.util.spec_from_file_location("invia", LIBRO.parent.parent / "tools" / "invia_promemoria.py")
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            self.assertEqual(mod.main(adesso=datetime(2026, 12, 21, 17, 7), ore=[18, 20]), 0)
        self.assertIn("nessun segnale", out.getvalue())

    def test_file_app_presenti(self):
        cartella = LIBRO.parent
        sw = (cartella / "sw.js").read_text(encoding="utf-8")
        for nome in ("manifest.webmanifest", "sw.js", "icona-192.png", "icona-512.png", "notifica-96.png"):
            self.assertTrue((cartella / nome).exists(), nome)
        # l'icona piccola delle notifiche (al posto del logo di Chrome) è salvata per l'uso offline
        self.assertIn("'notifica-96.png'", sw)
        self.assertIn("badge:'notifica-96.png'", sw)

    def test_data_completa_in_alto(self):
        self.assertIn("' dicembre '+y", self.html)
        self.assertNotIn("'Novena '+y", self.html)


if __name__ == "__main__":
    unittest.main()
