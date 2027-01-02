#!/usr/bin/env python3
"""Évente frissülő hivatalos adatok, gépi lekérdezéssel: influenza-átoltottság és népesség (Eurostat), kanyaróoltás (WHO és UNICEF).
Hétfőnként, vagy ha valamelyik még hiányzik, újra lekérdezzük; ha új év jelent meg, magától a helyére kerül."""
import copy, json
from datetime import date
EU = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
WHO = "https://ghoapi.azureedge.net/api/WHS8_110?$filter=SpatialDim eq 'HUN'"
ORSZAG = ("HU", "SK", "SI", "AT", "RO", "HR")
t1 = lambda v: f"{v:.1f}".replace(".", ",").removesuffix(",0")
evben = lambda e: f"{e}-{'ban' if e % 10 in (0, 3, 6, 8) else 'ben'}"
eves_ = lambda e: f"{e}-{dict(zip(range(10), 'as es es as es ös os es as es'.split()))[e % 10]}"

def jsonstat(J):
    """Az Eurostat JSON-stat válasza sorokra bontva: ({dimenzió: kód}, érték)"""
    kod = []
    for d in J["id"]:
        ix = J["dimension"][d]["category"]["index"]; kod.append(sorted(ix, key=ix.get) if isinstance(ix, dict) else list(ix))
    E = J["value"]; E = E.items() if isinstance(E, dict) else enumerate(E)
    for i, v in E:
        if v is None: continue
        i = int(i); s = {}
        for d, k in zip(reversed(J["id"]), reversed(kod)): i, m = divmod(i, len(k)); s[d] = k[m]
        yield s, float(v)

def idosor(le, tabla, orszagok):
    ki = {}
    for s, v in jsonstat(json.loads(le(EU + tabla + "?format=JSON&lang=EN" + "".join(f"&geo={o}" for o in orszagok)))):
        if s.get("unit", "PC") not in ("PC", "NR") or s.get("sex", "T") != "T": continue
        ki.setdefault(s["geo"], {})[int(s["time"][:4])] = v
    return ki

def influenza(a, le):
    S = idosor(le, "hlth_ps_immu", ("HU", "EU27_2020")); H, E = S["HU"], S["EU27_2020"]; e, m, c = max(H), max(E), max(H, key=H.get)
    if not all(0 < v < 100 for v in [*H.values(), *E.values()]) or e < 2020: raise ValueError(f"furcsa átoltottság: {H} {E}")
    return {"inf": {"ev": e, "p": round(H[e], 1), "eu": {"ev": m, "p": round(E[m], 1)}, "csucs": {"ev": c, "p": round(H[c], 1)}}}
def kanyaro(a, le):
    S = {int(x["TimeDim"]): float(x["NumericValue"]) for x in json.loads(le(WHO))["value"] if x.get("NumericValue") is not None and x.get("SpatialDim") == "HUN"}; e = max(S)
    if not 50 <= S[e] <= 100: raise ValueError(f"furcsa kanyaró-átoltottság: {S[e]}")
    return {"kan": {"ev": e, "p": round(S[e], 1)}}

def nepesseg(a, le):
    S = idosor(le, "tps00001", ORSZAG); uj = {o: round(S[o][max(S[o])] / 1e6, 2) for o in ORSZAG}
    if not 9 < uj["HU"] < 10.2 or any(not 1 < v < 30 for v in uj.values()): raise ValueError(f"furcsa népesség: {uj}")
    return uj

def mondat(a):
    i, k = a["oltas"]["inf"], a["oltas"]["kan"]; E, c = i["eu"], i["csucs"]
    T = f"A 65 fölöttiek {t1(i['p'])} százaléka kapott influenzaoltást a legfrissebb, {eves_(i['ev'])} uniós statisztika szerint. Az uniós átlag {t1(E['p'])} százalék" + (f" ({E['ev']})" if E["ev"] != i["ev"] else "") + ". "
    if c["ev"] != i["ev"]: T += f"Nálunk {evben(c['ev'])} volt a legmagasabb, {t1(c['p'])} százalék. "
    a["szoveg"]["oltas"] = T + f"A kanyaróoltást viszont a kisgyerekek {t1(k['p'])} százaléka megkapja. Húzd a fecskendőt, és indíts járványt: kiderül, mit számít a különbség."

def frissit(a, le):
    O = a.get("oltas", {})
    if date.today().weekday() and {"inf", "kan"} <= set(O) and a.get("has", {}).get("nepauto"): return False
    regi = copy.deepcopy((O, a["has"].get("nep"), a["has"].get("nepauto")))
    for f in (influenza, kanyaro):
        try: O = {**O, **f(a, le)}
        except Exception as x: print(f"::warning::{f.__name__}: {x!r}")
    try: a["has"]["nep"], a["has"]["nepauto"] = nepesseg(a, le), 1
    except Exception as x: print(f"::warning::nepesseg: {x!r}")
    if {"inf", "kan"} <= set(O): a["oltas"] = O; mondat(a)
    uj = (O, a["has"].get("nep"), a["has"].get("nepauto")); print("éves adatok:", "új," if uj != regi else "nincs változás,", *uj[:2]); return uj != regi
