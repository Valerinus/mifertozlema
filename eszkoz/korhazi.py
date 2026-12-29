#!/usr/bin/env python3
"""Kórházi járványok és kórházi fertőzések: az ONI éves, intézményenkénti táblái (xlsx), országos összegre adva.

Évente egyszer jön új tábla. Az oldalon a letölthető fájl nevét nézzük: ha nem változott, nincs teendő.
Intézményi adatot szándékosan nem veszünk át: a különböző kórházak számai nem hasonlíthatók össze."""
import io, re, zipfile
import xml.etree.ElementTree as ET
ALAP = "https://jarvpub.nngyk.gov.hu"
OLDAL = {"jarvany": "egeszsegugyi-ellatassal-osszefuggo-jarvanyok", "cdi": "clostridioides-difficile-okozta-fertozesek-adatai", "mrk": "multirezisztens-korokozok-okozta-fertozesek", "vaf": "veraramfertozesek"}
M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"; R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
class Hiba(Exception): pass
simit = lambda s: re.sub(r"\s+", " ", s or "").strip().lower()

def lapok(b):
    """{lapnév: [{oszlopbetű: szöveg}]}"""
    z = zipfile.ZipFile(io.BytesIO(b)); szoveg = lambda e: "".join(t.text or "" for t in e.iter(M + "t"))
    kozos = [szoveg(s) for s in ET.fromstring(z.read("xl/sharedStrings.xml"))] if "xl/sharedStrings.xml" in z.namelist() else []
    cel = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}; ki = {}
    for s in ET.fromstring(z.read("xl/workbook.xml")).iter(M + "sheet"):
        t = cel[s.get(R)]; sorok = []
        for r in ET.fromstring(z.read(t.lstrip("/") if t.startswith("/") else "xl/" + t)).iter(M + "row"):
            d = {}
            for c in r.iter(M + "c"):
                v = c.find(M + "v"); d[re.match("[A-Z]+", c.get("r"))[0]] = kozos[int(v.text)] if c.get("t") == "s" and v is not None else szoveg(c) if c.get("t") == "inlineStr" else v.text if v is not None else ""
            sorok.append(d)
        ki[s.get("name")] = sorok
    return ki

def osszeg(sorok, ev, oszlopok):
    """Az adott év intézményeinek összege oszloponként; az oszlopot a fejléc eleje azonosítja."""
    i = next((i for i, r in enumerate(sorok) if simit(r.get("A")) == "surveillance év"), None)
    if i is None: raise Hiba(f"{ev}: nincs fejléc")
    ki = []; adat = [r for r in sorok[i + 1:] if simit(r.get("A")).split(".")[0] == str(ev) and simit(r.get("B")) and not re.match(r"(országos )?össz", simit(r.get("B")))]
    if not 40 <= len(adat) <= 200: raise Hiba(f"{ev}: {len(adat)} intézmény")
    for o in oszlopok:
        b = [k for k, v in sorok[i].items() if simit(v).startswith(o)]
        if len(b) != 1: raise Hiba(f"{ev}: {len(b)} oszlop kezdődik így: {o}")
        ki.append(round(sum(float(r.get(b[0]) or 0) for r in adat)))
    return ki

JARVANY = ["specifikus cdi járványok sz", "specifikus mrk járványok sz", "specifikus egyéb járványok sz", "összes specifikus járvány", "nem specifikus légúti járványok sz", "nem specifikus enterális járványok sz",
           "nem specifikus egyéb járványok sz", "összes nem specifikus járvány", "specifikus járványokban érintett ápoltak", "specifikus járványokban érintett dolgozók", "nem specifikus járványokban érintett ápoltak", "nem specifikus járványokban érintett dolgozók"]
def frissit(a, le):
    regi = a.get("korjarv", {}); fajl = {}
    for k, ut in OLDAL.items():
        m = sorted(set(re.findall(r"/uploads/Letoltheto_[^\"'\\\s]+?\.xlsx", le(f"{ALAP}/hu/{ut}").decode("utf8", "replace"))))
        if len(m) != 1: raise Hiba(f"{k}: {len(m)} letölthető tábla")
        fajl[k] = m[0]
    if fajl == regi.get("fajl"): print("kórházi járványok: nincs új éves tábla, a legfrissebb", regi["ev"][-1]); return False
    L = {k: lapok(le(ALAP + u)) for k, u in fajl.items()}; ev = sorted(int(n) for n in L["jarvany"] if re.fullmatch(r"20\d\d", n))[-5:]
    if len(ev) < 5 or ev[-1] - ev[0] != 4 or ev[-1] < (regi.get("ev") or [0])[-1]: raise Hiba(f"kórházi járványok: furcsa évek {ev}")
    J = [osszeg(L["jarvany"][str(e)], e, JARVANY) for e in ev]
    for e, j in zip(ev, J):   # a 2024-es táblában egy járvány két típusnál is szerepel, ezért a kis eltérés nem hiba
        if abs(sum(j[:3]) - j[3]) > 2 or abs(sum(j[4:7]) - j[7]) > 2 or not 50 < j[3] + j[7] < 3000: raise Hiba(f"kórházi járványok, {e}: nem stimmel az összeg {j}")
    egy = lambda k, nev, o: [osszeg(L[k][nev.format(e)], e, [o])[0] for e in ev]
    uj = {"ev": ev, "legu": [j[4] for j in J], "hany": [j[5] for j in J], "mas": [j[6] for j in J], "bakt": [j[3] for j in J], "ossz": [j[3] + j[7] for j in J], "apolt": [j[8] + j[10] for j in J], "dolg": [j[9] + j[11] for j in J],
          "cdi": egy("cdi", "{}", "cdi száma"), "mrk": egy("mrk", "{}_egysoros", "mrk fertőzések összes sz"), "vaf": egy("vaf", "{}", "fertőzésszám"), "fajl": fajl}
    if any(not 300 < x < 40000 for k in ("cdi", "mrk", "vaf") for x in uj[k]): raise Hiba("kórházi fertőzések: gyanús számok")
    url = f"{ALAP}/hu/egeszsegugyi-fertozesek-es-jarvanyok"; F = a.setdefault("forrasok", []); F[:] = [f for f in F if f[0] != url] + [[url, f"ONI, kórházi fertőzések és járványok, {ev[-1]}", "éves adatok a kórházakból"]]
    a["korjarv"] = uj; print("kórházi járványok:", {k: v for k, v in uj.items() if k != "fajl"}); return True
