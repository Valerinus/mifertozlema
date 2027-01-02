#!/usr/bin/env python3
"""Országos szennyvízmennyiségek: az ONI közölt, simított számai (példány literenként) a grafikonról leolvasott értékek helyett.

Az oldal táblái a böngészőben épülnek fel, ezért a nyers adatok számsorai közül azt keressük, amelyiknek az utolsó tíz hete
végig együtt halad az ábráról leolvasott görbével. Ha mind a négy vírus sora megvan, és az oldal is ugyanannál a hétnél tart, a számok a helyükre kerülnek."""
import html, math, re
import mento
VK = ("cov", "infa", "infb", "rsv")

def keres(L, g, al):
    """(a legjobban illő számsor a végéhez igazítva, átlagos eltérés) vagy (None, 9)"""
    f = lambda x: max(0, (math.log10(x) - al) / (4 - al)); jo = (None, 9, None)
    for s in L:
        if len(s) < 10: continue
        for t in (s, s[::-1]):
            for log in (0, 1):
                u = [None if x is None or x <= 0 or log and x > 9 else 10 ** x if log else x for x in t]
                for i in range(9, len(u)):
                    if u[i] is None or abs(f(u[i]) - g[-1]) > .1 or None in u[i - 9:i + 1]: continue
                    h = [abs(f(x) - y) for x, y in zip(u[i - 9:i + 1], g[-10:])]; m = sum(h) / 10
                    if max(h) > .12 or m > .05 or m > jo[1] + 1e-3: continue
                    k = i - 9
                    while k > 0 and i - k + 1 < len(g) and u[k - 1] is not None and abs(f(u[k - 1]) - g[-(i - k + 2)]) < .3: k -= 1   # a csúcsokat az ábráról pontatlanabbul lehetett leolvasni
                    if m < jo[1] - 1e-3 or i + 1 - k > len(jo[0]): jo = ([round(x, 2) for x in u[k:i + 1]], m, k and (u[k - 1], round(10 ** (al + (4 - al) * g[-min(len(g), i - k + 2)]))))   # egyforma illeszkedésnél a hosszabb sor
    return jo

def meg(uj):
    for k, v in uj.items():
        if v[2] and len(v[0]) < 90: print(f"  {k}: {len(v[0])} hétnél megáll, előtte a számsorban {v[2][0]} áll, az ábrán kb. {v[2][1]}")

def frissit(a, le):
    G = a["gorbe"]; al = G["alja"]; H = mento.oldal(le); P = a.setdefault("pontos", {})
    van = [(int(e), int(w)) for e, w in re.findall(r"(20\d\d)\.\s*(\d{1,2})\.\s*heti szennyv", html.unescape(H))]
    if not van or max(van) != (a["ev"], a["het"]): print("országos mennyiségek: a számos oldal még másik hétnél tart", max(van, default=None)); return False
    L = mento.sorok(H); uj = {k: keres(L, G[k], al) for k in VK}
    if any(v[0] is None for v in uj.values()): print("országos mennyiségek: nincs meg minden számsor:", {k: v[0] and len(v[0]) for k, v in uj.items()}); return False
    ki = {}
    for k, (v, *_) in uj.items():
        regi = P.get(k, []); ki[k] = (regi[:len(regi) - len(v)] if len(regi) > len(v) else []) + v
    if ki == {k: P.get(k) for k in VK}: print("országos mennyiségek: nincs változás,", {k: len(v) for k, v in ki.items()}, "hét pontos szám"); meg(uj); return False
    a["pontos"] = ki
    for k, v in ki.items():
        for i, x in enumerate(reversed(v), 1):
            if x is not None: G[k][-i] = round(max(0, (math.log10(x) - al) / (4 - al)), 4)
    print("országos mennyiségek: pontos számok", {k: (len(v), v[-1]) for k, v in ki.items()}, "eltérés az ábrától", {k: round(v[1], 3) for k, v in uj.items()}); meg(uj); return True
