#!/usr/bin/env python3
"""Az ONI szennyvízábráinak leolvasása képernyőképről.

Használat:  python3 eszkoz/leolvas.py --lep 1 --ho 3.png --cov 1.png --infa 4.png --infb 6.png --rsv 7.png [--ir]
  --lep  hány héttel frissebb az ábra, mint az adat.js (rendesen 1)
  --ir   ha minden ellenőrzés jó, beírja az adat.js-be a hőtérképet és a görbéket
A program a régi adatokhoz illeszti az új ábrát. Ha nem passzol, hibával leáll és nem ír semmit."""
import argparse, json, pathlib, sys
import numpy as np
from PIL import Image
GY = pathlib.Path(__file__).resolve().parent.parent
SOR = "Békéscsaba|Budapest Észak|Budapest Dél|Budapest Központ|Budapest agglomeráció|Debrecen|Eger|Győr|Kaposvár|Kecskemét|Miskolc|Nyíregyháza|Pécs|Salgótarján|Szeged|Székesfehérvár|Szekszárd|Szolnok|Szombathely|Tatabánya|Veszprém|Zalaegerszeg".split("|")
SZIN = np.array([(146, 208, 80), (255, 255, 0), (255, 192, 0), (255, 0, 0)])
VONAL = {"cov": (95, 180, 160), "infa": (252, 105, 105), "infb": (231, 41, 138), "rsv": (100, 160, 215)}

def olvas(): return json.loads((GY / "adat.js").read_text().split("=", 1)[1].rstrip().rstrip(";"))
def ment(a): (GY / "adat.js").write_text("window.ADAT=" + json.dumps(a, ensure_ascii=False, indent=1) + ";\n")
def kep(p): return np.asarray(Image.open(p).convert("RGB")).astype(int)

def futam(m):
    """A leghosszabb összefüggő igaz szakasz, kis rések átugrásával."""
    jo, kezd, ut = (0, 0), None, None
    for i in np.where(m)[0]:
        if ut is None or i - ut > 4: kezd = i
        ut = i
        if i - kezd > jo[1] - jo[0]: jo = (kezd, i)
    return jo

def hoterkep(p):
    a = kep(p); m = (np.abs(a[:, :, None, :] - SZIN).sum(3).min(2) < 60)
    y0, y1 = futam(m.mean(1) > .45); x0, x1 = futam(m[y0:y1].mean(0) > .45)
    ki = {}
    for r, n in enumerate(SOR):
        s = ""
        for c in range(52):
            cx, cy = x0 + (c + .5) * (x1 - x0 + 1) / 52, y0 + (r + .5) * (y1 - y0 + 1) / 22
            q = np.median(a[int(cy) - 2:int(cy) + 3, int(cx) - 2:int(cx) + 3].reshape(-1, 3), axis=0)
            s += str(1 + int(np.abs(SZIN - q).sum(1).argmin()))
        ki[n] = s
    return ki

def gorbe(p, k, regi, lep):
    a = kep(p); feher = (a.min(2) > 235)
    ys = np.where(feher.mean(1) > .25)[0]; y0, y1 = ys[0], ys[-1]; q = np.where(feher[y0:y1].mean(0) > .5)[0]; x0, x1 = q[0], q[-1]; H = y1 - y0
    f, l = y0 + int(H * .06), y0 + int(H * .80); t = a[f:l]
    d = np.abs(t - np.array(VONAL[k])).sum(2); m = d < 85
    xs = [x for x in range(x0, x1) if m[:, x].any()]
    if not xs: sys.exit(f"{k}: nincs meg a görbe színe")
    b, j = xs[0], xs[-1]; N = len(regi); y = np.full(N, np.nan)
    for i in range(N):
        v = []
        for x in (-1, 0, 1):
            c = int(round(b + (j - b) * i / (N - 1))) + x
            if x0 <= c <= x1 and m[:, c].any():
                w = np.where(m[:, c])[0]; v.append(np.average(w, weights=86 - d[w, c]))
        if v: y[i] = np.mean(v)
    ok = ~np.isnan(y); y = np.interp(np.arange(N), np.where(ok)[0], y[ok])
    par = [(y[i], regi[i + lep]) for i in range(4, N - 10) if 0 <= i + lep < N and regi[i + lep] > .06]
    if len(par) < 15: sys.exit(f"{k}: kevés illeszthető pont")
    P = np.array(par); A = np.polyfit(P[:, 0], P[:, 1], 1); hiba = float(np.sqrt(np.mean((np.polyval(A, P[:, 0]) - P[:, 1]) ** 2)))
    return [round(max(0, float(v)), 2) for v in np.polyval(A, y)], hiba

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("--lep", type=int, default=1); p.add_argument("--ho"); p.add_argument("--ir", action="store_true")
    for k in VONAL: p.add_argument("--" + k)
    z = p.parse_args(); a = olvas(); rossz = False
    if z.ho:
        u = hoterkep(z.ho); regi = {h["n"]: h["sor"] for h in a["helyek"]}; L = z.lep
        elt = sum(x != y for n in SOR for x, y in zip(u[n][:52 - L] if L >= 0 else u[n][-L:], regi[n][L:] if L >= 0 else regi[n][:52 + L]))
        print(f"hőtérkép: {elt} eltérő cella a közös hetekben; utolsó oszlop:", {n: int(u[n][-1]) for n in SOR}); rossz |= elt > 25
        for h in a["helyek"]: h["sor"] = u[h["n"]]
    for k in VONAL:
        if getattr(z, k):
            g, hiba = gorbe(getattr(z, k), k, a["gorbe"][k], z.lep)
            print(f"{k}: illesztési hiba {hiba:.3f} (jó, ha 0.08 alatt), utolsó értékek {g[-4:]}"); rossz |= hiba > .08; a["gorbe"][k] = g
    if rossz: sys.exit("NEM PASSZOL a régi adatokhoz: nézd meg szemmel az ábrát, semmit nem írtam.")
    if z.ir:
        from datetime import date, timedelta
        a["gorbe"]["kezdet"] = str(date.fromisoformat(a["gorbe"]["kezdet"]) + timedelta(weeks=z.lep)); ment(a); print("adat.js frissítve (hőtérkép, görbék, kezdet)")
