#!/usr/bin/env python3
"""Mentőhívások: az ONI szennyvízjelentésének számos oldaláról (jarvpub), napi átlag hetenként.

Az oldal táblái a böngészőben épülnek fel, ezért nem a táblát keressük, hanem a már ismert utolsó négy hét
számsorát az oldal nyers adataiban. Ami utána áll, az az új hét. Ha a sor nincs meg, marad a régi adat."""
import html, re
from datetime import date, timedelta
URL = "https://jarvpub.nngyk.gov.hu/hu/szennyviz-jelentes"
SZAM = r'(?:-?\d+(?:\.\d+)?(?:e-?\d+)?|null|""|"-?\d[\d   ]*(?:[.,]\d+)?"|"-")'
def ertek(s):
    s = s.strip('"').replace(" ", "").replace("\u00a0", "").replace("\u202f", "").replace(",", ".")
    try: return float(s)
    except ValueError: return None

_H = {}
def oldal(le):
    if URL not in _H: _H[URL] = le(URL).decode("utf8", "replace")
    return _H[URL]

def sorok(H):
    """Minden számsor az oldalban: a számtömbök és az egyforma nevű mezők értékei egymás után."""
    S = html.unescape(H).replace('\\"', '"'); ki = [[ertek(x) for x in re.findall(SZAM, m[0])] for m in re.finditer(r"\[" + SZAM + r"(?:\s*,\s*" + SZAM + r"){3,}\s*\]", S)]; k = {}
    for n, v in re.findall(r'"([A-Za-z_]\w*)"\s*:\s*(' + SZAM + ")", S): k.setdefault(n, []).append(ertek(v))
    return ki + [v for v in k.values() if len(v) > 3]

def folytatas(L, ismert):
    """Az ismert utolsó négy érték utáni számok, vagy None, ha a sor nincs az oldalon."""
    v = ismert[-4:]; jo = None
    for s in L:
        for t in (s, s[::-1]):
            for i in range(len(t) - 3):
                if all(x is not None and abs(x - y) < .0051 for x, y in zip(t[i:i + 4], v)):
                    u = []
                    for x in t[i + 4:]:
                        if x is None: break
                        u.append(round(x, 2))
                    if jo is None or len(u) > len(jo): jo = u
    return jo

def frissit(a, le):
    m = a.get("mento")
    if not m: return False
    L = sorok(oldal(le)); u = {k: folytatas(L, m[k]) for k in ("inf", "cov")}
    if None in u.values(): print(f"mentőhívások: {len(L)} számsor van az oldalon, de az ismert hetek nincsenek köztük"); return False
    n = min(len(x) for x in u.values()); utolso = date.fromisocalendar(*m["hetek"][-1], 1)
    if not n: print("mentőhívások: nincs új hét, a legfrissebb", *m["hetek"][-1]); return False
    if n > 8 or utolso + timedelta(weeks=n, days=6) > date.today() or any(not x / 4 - 5 < y < x * 4 + 5 for k in u for x, y in zip([m[k][-1]] + u[k], u[k][:n])): print(f"mentőhívások: gyanús folytatás {u}"); return False
    for i in range(n): m["hetek"].append(list((utolso + timedelta(weeks=i + 1)).isocalendar()[:2]))
    for k in u: m[k] = (m[k] + u[k][:n])[-12:]
    m["hetek"] = m["hetek"][-12:]; print("mentőhívások: új hét", m["hetek"][-1], m["inf"][-1], m["cov"][-1]); return True
