#!/usr/bin/env python3
"""Szomszédos országok, uniós átlag és magyar arányok az ECDC heti adataiból (GitHub).

Használat:  python3 eszkoz/szomszed.py [--ir]
Kiírja a friss számokat; --ir esetén beírja az adat.js-be: szomszed (Ukrajna és Szerbia kivételével), pozCov, pozInf, ari, ili, hetek."""
import csv, io, sys, urllib.request
from leolvas import olvas, ment
U = "https://raw.githubusercontent.com/EU-ECDC/Respiratory_viruses_weekly_data/main/data/"
le = lambda f: list(csv.DictReader(io.StringIO(urllib.request.urlopen(U + f, timeout=120).read().decode())))
NEV = {"HU": "Hungary", "SK": "Slovakia", "SI": "Slovenia", "AT": "Austria", "RO": "Romania", "HR": "Croatia"}
VIR = {"cov": ("SARS-CoV-2", "SARS-CoV-2"), "inf": ("Influenza", "total")}
a = olvas(); S = le("sentinelTestsDetectionsPositivity.csv"); N = le("nonSentinelTestsDetections.csv"); I = le("ILIARIRates.csv")

def tabla(R):
    d = {}
    for r in R:
        if r["age"] == "total": d[r["countryname"], r["pathogen"], r["pathogensubtype"], r["yearweek"], r["indicator"]] = float(r["value"] or 0)
    return d
s, n = tabla(S), tabla(N); hetek = sorted({r["yearweek"] for r in S if r["countryname"] == "Hungary"})[-7:]; ut = hetek[-1]
print("ECDC legfrissebb magyar hét:", ut)

def adat(o, v):
    p, t = VIR[v]
    for tab, mas in ((s, 0), (n, 1)):
        for h in reversed(hetek[-2:]):
            db, pz = tab.get((o, p, t, h, "tests")), tab.get((o, p, t, h, "detections"))
            if db and db >= 20 and pz is not None:
                r = {"p": round(pz / db * 100, 1), "db": int(db), "het": int(h[-2:])}
                if mas and o != "Austria": r["mas"] = 1   # Ausztria ugyanazt a háziorvosi hálózatot jelenti ide
                return r
lista = {o["k"]: o for o in a["szomszed"]["lista"]}
for k, o in NEV.items():
    for v in VIR: lista[k][v] = adat(o, v)
    print(lista[k])
eu = {v: s.get(("EU/EEA", *VIR[v], ut, "positivity")) for v in VIR}; print("EU:", eu)
sor = lambda v: [s.get(("Hungary", *VIR[v], h, "positivity")) for h in hetek]
rata = {(r["yearweek"], r["indicator"]): float(r["value"]) for r in I if r["countryname"] == "Hungary" and r["age"] == "total"}
fo = lambda ind: [int(round(rata.get((h, ind), 0) * 95.41, -2)) for h in hetek]
print("pozCov", sor("cov"), "pozInf", sor("inf")); print("ari", fo("ARIconsultationrate"), "ili", fo("ILIconsultationrate"))
if "--ir" in sys.argv:
    a["szomszed"].update(het=int(ut[-2:]), eu=eu); a["hetek"] = [int(h[-2:]) for h in hetek]; a["pozCov"], a["pozInf"] = sor("cov"), sor("inf"); a["ari"], a["ili"] = fo("ARIconsultationrate"), fo("ILIconsultationrate")
    ment(a); print("adat.js frissítve")
