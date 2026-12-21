"""Genera le icone dell'app (croce dorata su fondo rosso) e l'icona piccola delle notifiche: python tools/icone.py"""
import struct
import zlib
from pathlib import Path

ROSSO = (139, 26, 26)
ORO = (214, 178, 92)
SRC = Path(__file__).resolve().parent.parent / "src"


def croce(x, y, n):
    """True se il punto (x, y) cade sulla croce, in proporzione al lato n."""
    u = n / 100
    verticale = 44 * u <= x < 56 * u and 20 * u <= y < 80 * u
    orizzontale = 30 * u <= x < 70 * u and 34 * u <= y < 45 * u
    return verticale or orizzontale


def png(n, file, notifica=False):
    """notifica=True: croce bianca su fondo trasparente (Android usa solo la forma, al posto del logo di Chrome)"""
    righe = b""
    for y in range(n):
        if notifica:
            righe += b"\0" + b"".join(bytes((255, 255, 255, 255 if croce(x, y, n) else 0)) for x in range(n))
        else:
            righe += b"\0" + b"".join(bytes(ORO if croce(x, y, n) else ROSSO) for x in range(n))

    def blocco(tipo, dati):
        return struct.pack(">I", len(dati)) + tipo + dati + struct.pack(">I", zlib.crc32(tipo + dati))

    dati = (b"\x89PNG\r\n\x1a\n" + blocco(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 6 if notifica else 2, 0, 0, 0))
            + blocco(b"IDAT", zlib.compress(righe, 9)) + blocco(b"IEND", b""))
    file.write_bytes(dati)


if __name__ == "__main__":
    for n in (192, 512):
        png(n, SRC / ("icona-%d.png" % n))
    png(96, SRC / "notifica-96.png", notifica=True)
    print("icone create in", SRC)
