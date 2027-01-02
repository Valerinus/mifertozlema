#!/usr/bin/env python3
"""Összerakja a feltöltendő mappát: python eszkoz/csomag.py _site
A programfájlok neve mellé a tartalmukból számolt jel kerül (oldal.js?v=1a2b3c4d), így új oldalhoz a böngésző sosem tölthet be régi programot.
A valtozat.txt az egész oldal jele: a nyitva hagyott vagy tárolt régi oldal ebből veszi észre, hogy van újabb."""
import hashlib, re, shutil, sys
from pathlib import Path
GY, KI = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
FAJL = "index.html 404.html adatkezeles.html adatkezeles.js adat.js beallitas.js oldal.js terkep.js ikon.svg elokep.png robots.txt sitemap.xml".split()
jel = lambda b, n: hashlib.sha256(b).hexdigest()[:n]
KI.mkdir(); shutil.copytree(GY / "betu", KI / "betu")
for f in FAJL: shutil.copyfile(GY / f, KI / f)
egesz = jel(b"".join((GY / f).read_bytes() for f in FAJL), 12)
for f in (x for x in FAJL if x.endswith(".html")):
    h = (KI / f).read_text(encoding="utf8")
    h = re.sub(r'(<script src=")([\w-]+\.js)(")', lambda m: f"{m[1]}{m[2]}?v={jel((GY / m[2]).read_bytes(), 8)}{m[3]}", h)
    if f == "index.html":
        assert h.count('<meta name="valtozat" content="">') == 1 and h.count(".js?v=") == 4, "az index.html szerkezete megváltozott"
        h = h.replace('<meta name="valtozat" content="">', f'<meta name="valtozat" content="{egesz}">')
    (KI / f).write_text(h, encoding="utf8")
(KI / "valtozat.txt").write_text(egesz + "\n")
print("változat:", egesz)
