#!/usr/bin/env python3
"""A német háziorvosi minták vírusai: a Robert Koch Intézet heti jelentésének 1. táblája (PDF), csütörtökönként."""
import io, re
from datetime import date, timedelta
URL = "https://www.rki.de/DE/Themen/Infektionskrankheiten/Akute-respiratorische-Erkrankungen/ARE-Bericht/are-bericht-download.pdf?__blob=publicationFile"
KOZ = lambda s: r"\s*".join(map(re.escape, s.replace(" ", "")))   # a PDF szövegébe szóköz kerülhet a szavak közepére
SOR = {"hmpv": KOZ("hMPV"), "piv": r"P\s*I\s*V\s*\(\s*1\s*[‐‑–-]\s*4\s*\)", "rhino": KOZ("Rhino") + r"\W{0,6}(?:" + KOZ("Entero") + r")?\s*" + KOZ("viren"), "hcov": KOZ("hCoV"), "adeno": KOZ("Adenoviren")}

def tabla(T):
    """(év, hét, {minta, uresSzazalek, vírusok százaléka}) a négy heti oszlop közül az utolsóból"""
    het = max((int(e), int(w)) for w, e in re.findall(r"KW\s*(\d{1,2})\s*/\s*(20\d\d)", T))
    i = T.index("Anzahl eingesandter Proben"); k = T.find("Anzahl eingesandter Proben", i + 30); R = T[i:k if 0 < k - i < 6000 else i + 3000]
    def sor(minta):
        m = re.search(minta + r"[^\d]{0,16}" + r"\s+".join([r"(\d[\d.]*)\s*%?"] * 5), R)
        if not m: raise ValueError(f"RKI: nincs meg a sor: {minta[:24]}; a tábla eleje: {R[R.find('RSV'):][:260]!r}")
        return [int(x.replace(".", "")) for x in m.groups()]
    n, v = sor(KOZ("Anzahl eingesandter Proben")), sor(KOZ("Probenanzahl mit Virusnachweis")); ki = {k: sor(m) for k, m in SOR.items()}
    if any(sum(r[:4]) > r[4] or r[3] > n[3] for r in [n, v, *ki.values()]): raise ValueError("RKI: az oszlopok összege nem stimmel")
    return *het, {"minta": n[3], "uresSzazalek": round(100 - v[3] / n[3] * 100), **{k: round(r[3] / n[3] * 100) for k, r in ki.items()}}

def frissit(a, le):
    from pypdf import PdfReader
    g = a["egyeb"]["de"]
    if date.today() < date.fromisocalendar(g["ev"], g["het"], 1) + timedelta(days=17): return False
    ev, het, t = tabla("\n".join(p.extract_text() for p in PdfReader(io.BytesIO(le(URL))).pages))
    if (ev, het) <= (g["ev"], g["het"]): print("német minták: nincs új hét, a legfrissebb", ev, het, "| egyezik" if all(g.get(k) == v for k, v in t.items()) else f"| eltér: {t}"); return False
    if t["minta"] < 60: print(f"német minták: {ev}/{het}, de csak {t['minta']} minta van, marad az előző hét"); return False
    a["egyeb"]["de"] = {"ev": ev, "het": het, **t}
    for f in a["forrasok"]:
        if "rki.de" in f[0]: f[0], f[1] = URL, f"Robert Koch Intézet, {het}. hét"
    print("német minták: új hét", ev, het, t); return True
