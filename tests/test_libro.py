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
        for cap in ("novena", "rosario", "brigida", "gregorio"):
            self.assertIn(cap, self.sez)
            self.assertIn('href="#%s"' % cap, indice)

    def test_preghiere_iniziali_complete_in_ogni_giorno(self):
        for i in range(1, 10):
            testo = self.sez["g%d" % i][1]
            for frase in ("Nel nome del Padre", "Vieni, Spirito Santo,", "Vieni, o Spirito creatore", "Io credo in"):
                self.assertIn(frase, testo, "g%d: manca '%s'" % (i, frase))

    def test_santa_brigida_sette_orazioni(self):
        testo = self.sez["brigida"][1]
        self.assertEqual(testo.count('class="pg"'), 7)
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
        self.assertNotRegex(self.html, r'(src|href)="(https?:)?//')
        self.assertNotIn('<link', self.html)

    def test_data_completa_in_alto(self):
        self.assertIn("' dicembre '+y", self.html)
        self.assertNotIn("'Novena '+y", self.html)


if __name__ == "__main__":
    unittest.main()
