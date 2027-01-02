#!/usr/bin/env python3
"""A teljes heti frissítés, ember és mesterséges intelligencia nélkül.

    python3 eszkoz/frissit.py            élesben
    FRISSIT_PROBA=mappa python3 ...      letöltés helyett a mappa fájljaiból dolgozik (teszt)

1. ONI szennyvízjelentés: szöveg + ábrák   2. ECDC és WHO: szomszédok, rendelői arányok
3. ONI integrált jelentés: korcsoportok, kórház, minden vírus   4. mondatok újraírása   5. ellenőrzés
Minden forrás külön fut: ha az egyik nem elérhető vagy megváltozott, annak a része a régi héten marad, a többi frissül.
Ha a végső ellenőrzés bukik el, az adat.js érintetlen marad."""
import copy, csv, html, io, json, os, pathlib, re, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from datetime import date, timedelta
from html.parser import HTMLParser
from leolvas import SOR, VONAL, gorbe, hoterkep, ment, olvas
from nyilak import nyilak, szintek
import jarvany
import eves, korhazi, mennyiseg, mento, nemet, oltoanyag
ONI = "https://nngyk.gov.hu"; ECDC = "https://raw.githubusercontent.com/EU-ECDC/Respiratory_viruses_weekly_data/main/data/"
WHO = "https://xmart-api-public.who.int/FLUMART/VIW_FNT"
class Hiba(Exception): pass

def le(url):
    p = os.environ.get("FRISSIT_PROBA")
    if p: return (pathlib.Path(p) / re.sub(r"[^\w.-]+", "_", urllib.parse.unquote(url.split("//", 1)[1]))[-90:]).read_bytes()
    r = urllib.request.Request(urllib.parse.quote(url, safe=":/?&=%$'(),"), headers={"User-Agent": "mifertozlema.hu heti frissito (+https://mifertozlema.hu)"})
    for var in (5, 20, 60, None):   # túlterhelt vagy épp nem válaszoló kiszolgálónál újrapróbáljuk
        try: return urllib.request.urlopen(r, timeout=120).read()
        except (urllib.error.URLError, TimeoutError, ConnectionError) as x:
            if var is None or getattr(x, "code", 500) not in (429, 500, 502, 503, 504): raise
            print(f"  újrapróbálom {var} mp múlva: {x}"); time.sleep(var)

def szoveg_(h):
    h = re.sub(r"(?is)<(script|style).*?</\1>", " ", h); h = re.sub(r"(?i)</(p|h\d|li|div|td|tr)>|<br[^>]*>", "\n", h)
    return re.sub(r"[ \t\xa0]+", " ", html.unescape(re.sub(r"<[^>]+>", "", h)))
class Tabla(HTMLParser):
    def __init__(s, h): super().__init__(); s.t, s.c = [], None; s.feed(h)
    def handle_starttag(s, t, a):
        if t == "table": s.t.append([])
        elif t == "tr" and s.t: s.t[-1].append([])
        elif t in ("td", "th") and s.t and s.t[-1]: s.t[-1][-1].append(""); s.c = 1
    def handle_endtag(s, t):
        if t in ("td", "th"): s.c = None
    def handle_data(s, d):
        if s.c: s.t[-1][-1][-1] = re.sub(r"\s+", " ", s.t[-1][-1][-1] + d).strip()
szam = lambda s: float(re.sub(r"[^\d,]", "", s).replace(",", "."))
hetfo = lambda ev, het: date.fromisocalendar(ev, het, 1)
nevelo = lambda n: "az" if n == 1 or str(n)[0] == "5" else "a"
Nagy = lambda s: s[0].upper() + s[1:]
t1 = lambda v: f"{v:.1f}".replace(".", ",").removesuffix(",0")
ezres = lambda n: f"{n:,}".replace(",", "\u00a0")
ora = lambda n: {2: "Két", 3: "Három", 4: "Négy", 5: "Öt", 6: "Hat", 7: "Hét", 8: "Nyolc", 9: "Kilenc", 10: "Tíz"}.get(n, str(n))

# ---------- 1. szennyvíz ----------
def szennyviz(a):
    lista = le(ONI + "/hu/heti-szennyvizvizsgalati-eredmenyek.html").decode("utf8", "replace")
    m = {(int(e), int(h)): u for u, e, h in re.findall(r'href="([^"]*/(20\d\d)-(?:\d{1,2}-)?(\d{1,2})-heti-szennyviz[^"]*\.html)"', lista)}
    if not m: raise Hiba("a jelentések listája üres vagy megváltozott")
    ev, het = max(m); lep = (hetfo(ev, het) - date.fromisoformat(a["tol"])).days // 7
    if lep <= 0: print("szennyvíz: nincs új hét, a legfrissebb", ev, het); return False
    print(f"szennyvíz: új hét {ev}/{het}, {lep} lépés"); cim = m[ev, het]; url = cim if cim.startswith("http") else ONI + cim
    H = le(url).decode("utf8", "replace"); T = szoveg_(H); tmp = pathlib.Path(tempfile.mkdtemp()); ut = {}
    abra = {int(n): u for u, n in re.findall(r'(?:src|data-src)="([^"]*szennyv[^"]*?_(\d)\.(?:png|jpe?g))"', urllib.parse.unquote(html.unescape(H)), re.I)}
    for n in (1, 2, 3, 4, 6, 7):
        if n not in abra: raise Hiba(f"nincs meg a {n}. ábra")
        ut[n] = tmp / f"{n}.png"; u = abra[n]; ut[n].write_bytes(le(u if u.startswith("http") else ONI + "/" + u.lstrip("/")))
    uj, regi = hoterkep(ut[3]), {h["n"]: h["sor"] for h in a["helyek"]}
    elt = sum(x != y for n in SOR for x, y in zip(uj[n][:52 - lep], regi[n][lep:]))
    ny, sz = nyilak(ut[2]), szintek(ut[2]); szovegbol(T, ny, sz)
    if elt > 25 or any(int(uj[n][-1]) != sz[n] for n in SOR):   # megváltozott a 3. ábra: a régi heteket megtartjuk, az új oszlop a 2. ábra színeiből jön
        if lep != 1: raise Hiba(f"a hőtérkép {elt} cellában eltér a régitől, és {lep} hét maradt ki")
        if sum(abs(int(regi[n][-1]) - sz[n]) > 1 for n in SOR) > 3: raise Hiba("a térkép szintjei túl nagyot ugranak az előző héthez képest")
        print(f"  a hőtérkép {elt} cellában eltér a régitől, ezért a szintek a térképről jönnek"); uj = {n: regi[n][1:] + str(sz[n]) for n in SOR}
    for h in a["helyek"]: h["sor"], h["irany"] = uj[h["n"]], ny[h["n"]]
    for k, n in (("cov", 1), ("infa", 4), ("infb", 6), ("rsv", 7)):
        g, hiba = gorbe(ut[n], k, a["gorbe"][k], lep); print(f"  {k}: illesztési hiba {hiba:.3f}")
        if hiba > .08: raise Hiba(f"a(z) {k} görbéje nem illeszkedik a régihez")
        a["gorbe"][k] = g
    for k, v in a.get("pontos", {}).items(): a["pontos"][k] = (v + [None] * lep)[-len(a["gorbe"][k]):]   # az új hét pontos számát a mennyiseg.py írja be
    a["gorbe"]["kezdet"] = str(date.fromisoformat(a["gorbe"]["kezdet"]) + timedelta(weeks=lep))
    for k, minta in (("infa", "Influenza A"), ("infb", "Influenza B"), ("rsv", "RSV")): a["kimutatva"][k] = kimutatas(T, minta)
    a["joslat"] = {k: joslat(T, v) for k, v in (("cov", "COVID-19"), ("infa", "Influenza A"), ("infb", "Influenza B"))}
    h1 = hetfo(ev, het); ma = os.environ.get("FRISSIT_MA") or str(date.today()); ki = [d for d in re.findall(r'datetime="(20\d\d-\d\d-\d\d)', H) if str(h1 + timedelta(days=6)) < d <= ma]
    a.update(ev=ev, het=het, tol=str(h1), ig=str(h1 + timedelta(days=6)), kozles=min(ki, default=ma))
    a["forrasok"][0] = [url, f"ONI (korábban NNGYK), szennyvízvizsgálat, {het}. hét", "szintek, irányok, hol mutatták ki"]
    return True

def szovegbol(T, ny, sz):
    """A jelentés mondataival is egyeznie kell annak, amit a térképről leolvastunk."""
    m = re.search(r"SARS-CoV-2 koncentrációja(.{0,1500}?)(?:A szennyvíz eredmények alapján|1\. ábra)", T, re.S); S = m[1] if m else ""
    nev = {n: r"Budapest\D{0,40}?" + {"Budapest Észak": "Észak", "Budapest Dél": r"\bDél", "Budapest Központ": "Közpon", "Budapest agglomeráció": "agglomer"}[n] if n.startswith("Budapest") else n[:-1] for n in SOR}
    van = lambda r: (lambda q: {n for n in SOR if re.search(nev[n], q[1])} if q else set())(re.search(r, S, re.S))
    fel = van(r"[Ee]melkedés[t]?([^.]*?)(?:eset[eé]|mint[aá]|volt)"); le_ = van(r"[Cc]sökkenés[t]?([^.]*?)(?:eset[eé]|mint[aá]|volt)"); magas = van(r"([^.]*)\bmagas\b")
    rossz = [n for n in fel if ny[n] != 1] + [n for n in le_ if ny[n] != -1] + [n for n in magas if sz[n] != 4 and not n.startswith("Budapest")]
    if rossz: raise Hiba(f"a térkép és a jelentés szövege mást mond: {', '.join(rossz)}")
    if not fel | le_ | magas: print("  a jelentés szövegében nem találtam települést az irányokhoz, ezt a próbát kihagytam"); return
    print(f"  a szöveggel egyezik: {len(fel)} emelkedés, {len(le_)} csökkenés, {len(magas)} magas")

def kimutatas(T, virus):
    s = [x for x in re.split(r"(?<=[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ])|\n", T) if "kimutatási határ" in x and re.search(virus, x, re.I)]
    if not s: raise Hiba(f"{virus}: nincs mondat a kimutatásról")
    s = s[0]; ki = [n for n in SOR if "Budapest" not in n and re.search(n[:-1], s)]
    if re.search(r"sem volt|egyik .{0,40} sem|nem volt", s): return []
    if re.search(r"minden (szennyvíz|ellátási|minta|vizsgált)", s): return list(SOR)
    if "Budapest" in s or re.search("Észak-?i? ?-?[Pp]est", s):
        ki += [n for n, r in (("Budapest Észak", r"Észak"), ("Budapest Dél", r"\bDél"), ("Budapest Központ", r"Központ"), ("Budapest agglomeráció", r"agglomer")) if re.search(r, s)]
    if not ki: raise Hiba(f"{virus}: nem ismerem fel a helyeket: {s[:200]}")
    return ki
def joslat(T, virus):
    m = re.search(re.escape(virus) + r"\s+fertőzésszámok(.{0,160}?)(?:időszakban|\.)", T, re.S | re.I); s = m[1] if m else ""
    if "nem várható" in s: return "Az ONI most nem vár emelkedést."
    return "További emelkedés várható." if "emelked" in s else "Csökkenés várható." if "csökken" in s else "Stagnálás várható." if "stagnál" in s else ""

# ---------- 2. ECDC, WHO ----------
def ecdc(a):
    be = lambda f: list(csv.DictReader(io.StringIO(le(ECDC + f).decode())))
    S, N, I = be("sentinelTestsDetectionsPositivity.csv"), be("nonSentinelTestsDetections.csv"), be("ILIARIRates.csv")
    VIR = {"cov": ("SARS-CoV-2", "SARS-CoV-2"), "inf": ("Influenza", "total"), "rsv": ("RSV", "RSV")}
    tab = lambda R: {(r["countryname"], r["pathogen"], r["pathogensubtype"], r["yearweek"], r["indicator"]): float(r["value"] or 0) for r in R if r["age"] == "total"}
    s, n = tab(S), tab(N); al = a.setdefault("allapot", {})
    R = {(r["yearweek"], r["indicator"]): float(r["value"]) for r in I if r["countryname"] == "Hungary" and r["age"] == "total" and r["value"]}
    teljes = lambda h: all(s.get((o, *VIR[v], h, "positivity")) is not None for o in ("Hungary", "EU/EEA") for v in ("cov", "inf")) and all((h, i) in R for i in ("ARIconsultationrate", "ILIconsultationrate"))
    hetek = sorted(h for h in {k[3] for k in s if k[0] == "Hungary"} if teljes(h))[-7:]   # ünnepi hét kimaradhat: csak a teljes hetek számítanak
    if len(hetek) < 7: raise Hiba("ECDC: nincs hét teljes magyar hét")
    ut = hetek[-1]
    ev, het = int(ut[:4]), int(ut[-2:]); sz = ev if het >= 30 else ev - 1; cs, cw = max((v, h) for (h, i), v in R.items() if i == "ARIconsultationrate" and f"{sz - 1}-W30" <= h < f"{sz}-W30")
    cs = int(round(cs * a["nepesseg"] / 1e5, -2)); viszony = {"ertek": cs, "felirat": f"az előző tél csúcsa, {cw[:4]}. {int(cw[-2:])}. hét: {ezres(cs)}"}; csere = viszony != a.get("viszony"); a["viszony"] = viszony
    if ut <= al.get("ecdc", ""): print("ECDC: nincs új hét, a legfrissebb", ut, "| " + viszony["felirat"] if csere else ""); return csere
    print("ECDC: új hét", ut); lista = {o["k"]: o for o in a["szomszed"]["lista"]}
    def adat(o, v):
        for t, mas in ((s, 0), (n, 1)):
            for h in reversed(hetek[-2:]):
                db, pz = t.get((o, *VIR[v], h, "tests")), t.get((o, *VIR[v], h, "detections"))
                if db and db >= 20 and pz is not None:
                    r = {"p": round(pz / db * 100, 1), "db": int(db), "het": int(h[-2:])}
                    if mas and o != "Austria": r["mas"] = 1
                    return r
    for k, o in {"HU": "Hungary", "SK": "Slovakia", "SI": "Slovenia", "AT": "Austria", "RO": "Romania", "HR": "Croatia"}.items():
        for v in VIR: lista[k][v] = adat(o, v)
    sor = lambda v: [s.get(("Hungary", *VIR[v], h, "positivity")) for h in hetek]
    fo = lambda i: [int(round(R[h, i] * a["nepesseg"] / 1e5, -2)) if (h, i) in R else None for h in hetek]
    pc, pi, ari, ili = sor("cov"), sor("inf"), fo("ARIconsultationrate"), fo("ILIconsultationrate"); eu = {v: s.get(("EU/EEA", *VIR[v], ut, "positivity")) for v in VIR}
    if None in pc + pi + ari + ili + [eu["cov"], eu["inf"]]: raise Hiba("ECDC: hiányzik egy magyar vagy uniós érték")
    a.update(hetek=[int(h[-2:]) for h in hetek], pozCov=pc, pozInf=pi, ari=ari, ili=ili); a["szomszed"].update(het=int(ut[-2:]), eu=eu)
    for k in ("UA", "RS"):
        c = {"UA": "UKR", "RS": "SRB"}[k]; lista[k]["cov"] = lista[k]["rsv"] = None
        try: v = json.loads(le(f"{WHO}?$format=json&$filter=ISO_YEAR ge {ev - 1} and COUNTRY_CODE eq '{c}' and ORIGIN_SOURCE eq 'SENTINEL' and SPEC_PROCESSED_NB ge 20&$select=ISO_YEAR,ISO_WEEK,SPEC_PROCESSED_NB,INF_ALL&$orderby=ISO_YEAR desc,ISO_WEEK desc&$top=1"))["value"]
        except Exception as x: print("  WHO nem érhető el:", x); v = []
        jo = v and v[0]["INF_ALL"] is not None and (hetfo(ev, het) - hetfo(v[0]["ISO_YEAR"], v[0]["ISO_WEEK"])).days <= 21
        lista[k]["inf"] = {"p": round(v[0]["INF_ALL"] / v[0]["SPEC_PROCESSED_NB"] * 100, 1), "db": v[0]["SPEC_PROCESSED_NB"], "het": v[0]["ISO_WEEK"]} if jo else None
    a["forrasok"][2][1] = f"ECDC, ERVISS heti adatok ({het}. hét)"; al["ecdc"] = ut
    return True

# ---------- 3. integrált jelentés ----------
def integralt(a):
    lista = le(ONI + "/hu/integralt-felugyeleti-rendszer-eredmenyei.html").decode("utf8", "replace"); al = a.setdefault("allapot", {})
    m = {(int(e), int(h)): u for u, e, h in re.findall(r'href="([^"]*/integralt[^"]*?-(20\d\d)-(\d{1,2})-het[^"]*\.html)"', lista)}
    if not m: print("integrált jelentés: nincs a listában"); return False
    ev, het = max(m); kod = f"{ev}-{het:02}"
    if kod <= al.get("integralt", "") and "figyelo" in a: print("integrált jelentés: nincs új, a legfrissebb", kod); return False
    print("integrált jelentés: új hét", kod); u = m[ev, het]; url = u if u.startswith("http") else ONI + u; TT = Tabla(le(url).decode("utf8", "replace")).t
    def keres(*sz):
        for t in TT:
            fej = " ".join(t[0]).lower() if t else ""
            if all(x in fej for x in sz): return t
        raise Hiba(f"integrált jelentés: nincs meg a tábla: {sz}")
    A = [[szam(x) for x in r[1:4]] for r in keres("jelentésre kijelölt", "akut légúti")[1:]]; K = keres("figyelőszolgálatban résztvevő kórházak", "intenzív")
    nep = round(sum(r[1] for r in A) / sum(r[2] for r in A) * 1e5, -3); figyelo = {"orvos": int(A[-1][0]), "korhaz": int(szam(K[-1][1]))}
    if not 9e6 < nep < 1.02e7 or not 100 < figyelo["orvos"] < 9000 or not 3 < figyelo["korhaz"] < 200: raise Hiba(f"integrált jelentés: furcsa alapadatok {nep} {figyelo}")
    a["nepesseg"], a["figyelo"] = int(nep), figyelo
    kor = [[r[0], szam(r[1])] for r in keres("korcsoport")[1:]]
    if len(kor) != 4 or not kor[0][0].startswith("0-14"): raise Hiba("integrált jelentés: más korcsoportok")
    v = {r[0].lower(): [int(szam(x)) for x in r[1:]] for r in keres("azonosított vírusok")[1:]}
    egy = lambda *n: next((v[k][-1] for k in v if any(k.startswith(x) for x in n)), None)
    hu = dict(het=het, minta=egy("összes"), negativ=egy("negatív"), cov=egy("sars"), inf=egy("influenza"), hcov=egy("szezonális"), rhino=egy("rhino"), piv=egy("parainfl"), adeno=egy("adeno"), hmpv=egy("hmpv"), rsv=egy("rsv"))
    if None in hu.values() or hu["negativ"] >= hu["minta"]: raise Hiba(f"integrált jelentés: hiányos vírustábla {hu}")
    a["kor"] = [[n, k[1]] for n, k in zip(("0–14 év", "15–34 év", "35–59 év", "60 fölött"), kor)]; a["egyeb"]["hu"] = hu; al["integralt"] = kod
    a["forrasok"][1] = [url, f"ONI, integrált jelentés, {het}. hét", "kórházi adatok, korcsoportok, minden vizsgált vírus"]
    if kod >= al.get("sari", ""):
        evvel = lambda w: (ev - (w > het + 1), w)   # a jelentés hetének számánál nagyobb hét még a tavalyi évé
        d = {evvel(w): x for w, x in zip(a["sariHetek"], zip(a["sari"], a["intenziv"]))}
        for r in K[1:]:
            w = int(re.search(r"(\d+)\. ?hét", r[0])[1]); d[evvel(w)] = (int(szam(r[2])), int(szam(r[3])))
        k = sorted(d)[-7:]; a["sariHetek"], a["sari"], a["intenziv"] = [x[1] for x in k], [d[x][0] for x in k], [d[x][1] for x in k]
        a["korhaz"] = {"cov": int(szam(keres("sari", "sars")[1][1])), "inf": int(szam(keres("sari", "influenza")[1][1]))}
        al["sari"] = kod; a["forrasok"] = [f for f in a["forrasok"] if "origo.hu" not in f[0]]
    return True

# ---------- 4. mondatok ----------
def mondatok(a):
    s, h = a["szoveg"], a["hetek"]; pc, pi = a["pozCov"], a["pozInf"]; u = h[-1]
    def tav(H, i): d = H[-1] - H[i]; return d if d > 0 else d + date(int(a["allapot"]["ecdc"][:4]) - (a["allapot"]["ecdc"][-2:] < "30"), 12, 28).isocalendar()[1]   # hány hét telt el (évváltáson át és kihagyott héttel is)
    hetalatt = lambda n: f"{'egy' if n == 1 else ora(n).lower()} hét alatt"
    d = lambda x: (x[-1] - x[-3]); irany = lambda x: "emelkedik" if d(x) > 2 else "csökken" if d(x) < -2 else "alig változik"
    vez, kov = ("koronavírus", "influenza") if pc[-1] >= pi[-1] else ("influenza", "koronavírus"); nagy, kicsi = max(pc[-1], pi[-1]), min(pc[-1], pi[-1])
    ker = nagy / max(kicsi, .1)
    s["versenycim"] = f"{Nagy(nevelo_(vez))} {vez} és {nevelo_(kov)} {kov} fej fej mellett halad" if ker < 1.15 else f"Most {nevelo_(vez)} {vez} vezet"
    s["verseny"] = f"A háziorvosok által beküldött minták hány százalékában találtak vírust. {Nagy(nevelo(u))} {u}. héten a koronavírus aránya {t1(pc[-1])}, az influenzáé {t1(pi[-1])} százalék. {Nagy(hetalatt(tav(h, -3)))} a koronavírus {irany(pc)}, az influenza {irany(pi)}."
    e = a["egyeb"]["hu"]; g = a["egyeb"]["de"]; ar = e["negativ"] / e["minta"]
    s["egyik"] = f"Van valamid, de egyik sem ezek közül? Nem vagy egyedül. {Nagy(nevelo(e['het']))} {e['het']}. héten {e['minta']} légúti mintából {e['negativ']} esetben a labor egyetlen keresett vírust sem talált. Tízből nagyjából {('nulla','egy','két','három','négy','öt','hat','hét','nyolc','kilenc','tíz')[round(ar * 10)]} beteg mintája maradt üresen."
    NV = {"rhino": "a rhinovírus", "hcov": "a szezonális koronavírus", "piv": "a parainfluenza", "adeno": "az adenovírus", "hmpv": "a hMPV"}; ny = sorted(NV, key=lambda x: -g[x])[:2]
    s["egyikde"] = f"Németországban szélesebb körben keresnek: ott {nevelo(g['het'])} {g['het']}. héten a minták {g['uresSzazalek']} százaléka maradt üresen, és gyakori volt {NV[ny[0]]} meg {NV[ny[1]]}. Valószínűleg nálunk is ezek köröznek, csak alig látszanak a számokban. A többi lehet olyan kórokozó, amit nem kerestek, vagy túl későn vett minta."
    O = a["szomszed"]["lista"]; eu = a["szomszed"]["eu"]; HU = O[0]
    def hasonlit(v, nev):
        x, y = HU[v]["p"], eu[v]; mi = "jóval az uniós átlag fölött" if x > y * 1.35 else "az uniós átlag fölött" if x > y * 1.1 else "jóval az uniós átlag alatt" if x < y * .65 else "az uniós átlag alatt" if x < y * .9 else "az uniós átlag közelében"
        return f"{nev} nálunk {mi} jár: {t1(x)} százalék, az EU-ban {t1(y)}."
    top = lambda v: max((o for o in O if o[v] and not o[v].get("mas")), key=lambda o: o[v]["p"])
    be = {"Magyarország": "nálunk", "Szlovákia": "Szlovákiában", "Szlovénia": "Szlovéniában", "Ausztria": "Ausztriában", "Románia": "Romániában", "Horvátország": "Horvátországban", "Ukrajna": "Ukrajnában", "Szerbia": "Szerbiában"}
    s["szomszed"] = f"{hasonlit('cov', 'A koronavírus')} {hasonlit('inf', 'Az influenza')} A környéken koronavírusból {be[top('cov')['n']]}, influenzából {be[top('inf')['n']]} a legmagasabb az arány."
    HOB = "januárja februárja márciusa áprilisa májusa júniusa júliusa augusztusa szeptembere októbere novembere decembere".split(); kezd = date.fromisoformat(a["gorbe"]["kezdet"])
    G = a["gorbe"]; f = lambda v: 10 ** (G["alja"] + v * (4 - G["alja"])); most, regi, csucs = f(G["cov"][-1]), f(G["cov"][-5]), f(max(G["cov"][:-1])); ker = lambda x: int(round(x, -int(len(str(int(x))) - 2)))
    kif = lambda x: f"{ker(x) // 1000} ezer" if x >= 1e4 else ezres(ker(x)); q = most / regi
    s["cso"] = (f"Egy liter szennyvízben most nagyjából {kif(most)} példány van a koronavírus örökítőanyagából. " if G["cov"][-1] > .08 else "A koronavírus most alig mérhető a szennyvízben. ") + (f"Négy hét alatt a {t1(q)}-szeresére nőtt. " if q > 1.25 else f"Négy hete még {t1(1 / q)}-szer ennyi volt. " if q < .8 else "Négy hete is nagyjából ennyi volt. ") + (f"A {kezd.year} {HOB[kezd.month - 1][:-1]}{dict(a=chr(225), e=chr(233))[HOB[kezd.month - 1][-1]]}ig visszanyúló görbén ez a legmagasabb érték. " if most >= csucs else "") + "Húzd az időt, és nézd, hogyan telik meg és ürül ki a cső."
    v = lambda x: (x[-1] / x[-2] - 1) * 100; g1 = tav(h, -2); szo = lambda p: f"{hetalatt(g1)} {abs(round(p))} százalékkal {'több' if p > 0 else 'kevesebb'}" if abs(p) >= 1.5 else f"nagyjából annyi, mint {'egy' if g1 == 1 else ora(g1).lower()} hete"
    s["ili"] = f"közülük influenzaszerű panasszal, {szo(v(a['ili']))}"; p = v(a["ari"]); s["harmadikszam"] = f"{'+' if p > 0 else '−' if p < 0 else ''}{abs(round(p))}%"; unnep = u in (52, 53, 1); s["harmadik"] = f"ennyivel változott {hetalatt(g1)} az összes légúti panasszal orvoshoz fordulók száma" + (". Az ünnepek alatt kevesebb a rendelés, ez erősen torzítja a számot" if unnep or u == 2 else "")
    ref = a["viszony"]["ertek"]; m = a["ari"][-1]
    s["rendelocim"] = "Többen vannak a rendelőkben, mint az előző tél csúcsán" if m > ref * 1.03 else "Ott tartunk, ahol az előző tél csúcsán" if m > ref * .97 else "Hétről hétre többen fordulnak orvoshoz" if p > 3 else "Az ünnepek alatt kevesebben jutnak orvoshoz" if p < -3 and unnep else "Kezd kiürülni a váró" if p < -3 else "Alig változik a betegek száma"
    k = a["kor"]; q = k[0][1] / k[3][1]; sz = {2: "kétszer", 3: "háromszor", 4: "négyszer", 5: "ötször", 6: "hatszor", 7: "hétszer", 8: "nyolcszor", 9: "kilencszer", 10: "tízszer"}.get(round(q))
    s["kor"] = (f"A gyerekek arányosan {sz} annyian kerülnek a rendelőbe, mint a 60 fölöttiek." if sz else "Száz emberből ennyien mentek orvoshoz, korosztályonként.") + f" A kormegoszlás {nevelo(e['het'])} {e['het']}. hétről való."
    S = a["sari"]; q = S[-1] / S[0]; H = a["sariHetek"]
    mi = "nőtt" if q > 1.1 else "csökkent" if q < .9 else "alig változott"
    s["korhaz"] = f"{Nagy(hetalatt(tav(H, 0)))} {mi} a heti felvételek száma: {S[0]} helyett most {S[-1]} beteg. A monitoron minden szívverés egy hét."
    i = a["intenziv"][-1]; K = a["korhaz"]; s["korhaz2"] = f"{i} beteg szorult intenzív vagy szubintenzív ellátásra. A felvettek közül {K['cov']} embernél koronavírust, {K['inf']} embernél influenzát igazoltak."
    s["jarvany"] = "Köhögve, lázasan most ne látogass. Egy enyhe nátha is járványt indíthat egy osztályon."; s["ev"] = "Játszd le, és látszik, hogyan vonul végig a hullám az országon."
    s["megjegyzes"] = "A mérőpontok szintjét és irányát program olvassa le az ONI heti térképéről, és összeveti a jelentés szövegével. Ha a kettő mást mond, az új hét nem kerül ki. Az országos mennyiségek és a mentőhívások az ONI közölt számai."
    J, M = a.get("joslat", {}), a["kimutatva"]; rov = lambda x: ", ".join(x) if len(x) <= 4 else ""
    kov2 = lambda x: "Négy hete nagyjából ugyanennyi volt belőle a szennyvízben." if abs(x[-1] - x[-5]) < .12 else "Négy hét alatt nőtt a mennyisége a szennyvízben." if x[-1] > x[-5] else "Négy hét alatt csökkent a mennyisége a szennyvízben."
    sub = lambda n: "mérőponton mutatták ki" + (f": {rov(n)}" if rov(n) else "") if n else "mérőponton sem mutatták ki"
    a["kartya"] = [["cov", 22, "mérőponton vizsgálják a szintjét", f"A háziorvosi minták {t1(pc[-1])} százaléka pozitív. {J.get('cov', '')}".strip()],
        ["infa", len(M["infa"]), sub(M["infa"]), f"A háziorvosi minták {t1(pi[-1])} százalékában van influenza. {J.get('infa', '')}".strip()],
        ["infb", len(M["infb"]), sub(M["infb"]), f"{kov2(G['infb'])} {J.get('infb', '')}".strip()], ["rsv", len(M["rsv"]), sub(M["rsv"]), kov2(G["rsv"])]]
nevelo_ = lambda sz: "az" if sz[0] in "aáeéiíoóöőuúüű" else "a"

# ---------- 5. ellenőrzés ----------
def ellenoriz(a):
    b = []
    if len(a["helyek"]) != 22 or any(len(h["sor"]) != 52 or h["irany"] not in (-1, 0, 1) for h in a["helyek"]): b.append("mérőpontok")
    if len({len(a["gorbe"][k]) for k in VONAL}) != 1: b.append("görbék hossza")
    if any(len(v) > len(a["gorbe"][k]) or any(x is not None and not 100 < x < 1e9 for x in v) for k, v in a.get("pontos", {}).items()): b.append("pontos mennyiségek")
    for k in ("hetek", "ari", "ili", "pozCov", "pozInf", "sari", "sariHetek", "intenziv"):
        if len(a[k]) != 7: b.append(f"{k} nem 7 elemű")
    if any(not 0 <= x <= 100 for x in a["pozCov"] + a["pozInf"]): b.append("arány 0–100-on kívül")
    if not 5_000 < a["ari"][-1] < 900_000 or not .15 < a["ari"][-1] / a["ari"][-2] < 7: b.append(f"gyanús betegszám {a['ari'][-2:]}")
    if a["korhaz"]["cov"] > a["sari"][-1] or a["korhaz"]["inf"] > a["sari"][-1]: b.append("több fertőzött, mint felvett")
    if any(re.search(r"None|nan|\{|\}", x) for x in a["szoveg"].values()): b.append("hibás mondat")
    if b: raise Hiba("ellenőrzés: " + "; ".join(b))

if __name__ == "__main__":
    a = olvas(); legut = False; hibak = []; komoly = False
    for f in (szennyviz, ecdc, integralt):
        regi = copy.deepcopy(a)
        try: legut |= bool(f(a))
        except (Exception, SystemExit) as x: a = regi; komoly |= not isinstance(x, OSError); hibak.append(f"{f.__name__}: {x}"); print(f"::warning::{hibak[-1]}")
    for m in (mennyiseg, nemet, eves, oltoanyag):
        regi = copy.deepcopy(a)
        try: legut |= bool(m.frissit(a, le))
        except Exception as x: a = regi; print(f"::warning::{m.__name__}: {x!r}")   # nélkülük is teljes az oldal: a régi szám marad, ami lejár, azt az oldal elrejti
    try:
        if legut: mondatok(a)
    except Exception as x: hibak.append(f"mondatok: {x}"); a = olvas(); legut = False; komoly = True
    tobbi = jarvany.frissit(a, le)
    try: tobbi |= korhazi.frissit(a, le)
    except Exception as x: hibak.append(f"korhazi: {x}"); print(f"::warning::{hibak[-1]}"); komoly |= not isinstance(x, OSError) and date.today().weekday() == 0   # éves adat: elég hetente egyszer szólni
    try: tobbi |= mento.frissit(a, le)
    except Exception as x: print(f"::warning::mentőhívások: {x!r}")   # kiegészítő adat: a hibája miatt nem küldünk levelet
    j = a.get("jelent")
    if not j or (date.today() - hetfo(*j["hetek"][-1])).days > 35: hibak.append("a heti fertőző jelentés egy hónapja nem frissült"); komoly = True
    kor = (date.today() - date.fromisoformat(a["ig"])).days
    if kor > 18: hibak.append(f"a szennyvízadat {kor} napos, nem jött vagy nem olvasható az új jelentés"); komoly = True
    if legut or tobbi:
        try: ellenoriz(a); ment(a); print(f"KÉSZ: {a['ev']}. {a['het']}. hét")
        except Hiba as x: sys.exit(f"HIBA: {x}. Az adat.js nem változott.")
    elif not hibak: print("Nincs új adat.")
    if hibak: print(f"HIBA: {'; '.join(hibak)}. Az érintett rész a régi héten maradt."); sys.exit(1 if komoly else 3)   # 3: csak elérhetőségi gond, a következő futás pótolja
