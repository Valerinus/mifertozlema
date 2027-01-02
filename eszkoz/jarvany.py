#!/usr/bin/env python3
"""Nem légúti vírusok: az ONI heti fertőzőbeteg-jelentése (PDF), a tömeges hasmenésjárványok,
Ausztria (AGES) és Szlovénia (NIJZ) norovírus-, rotavírus- és hepatitisz A-adatai, meg az ECDC kanyarótáblája.

A PDF-ből kinyert szövegbe a program néha szóközt szúr a szavak közepére, ezért minden keresés
szóköz nélküli szövegen fut. Egy forrás hibája nem állítja meg a többit: az a rész marad a régi héten."""
import copy, csv, html, io, json, re
from datetime import date, datetime, timedelta, timezone
JARVPUB = "https://jarvpub.nngyk.gov.hu"
PDF = "https://nngyk.gov.hu/dokumentumok/fertozo_betegsegek_heti_adatai/{ev}/Heti tajekoztato a hazai jarvanyugyi helyzetrol {ev}.{k}{het}. het.pdf"
AGES = "https://www.ages.at"; AGESL = AGES + "/en/human/disease/ages-radar-for-infectious-diseases"
NIJZ = "https://nijz.si/nalezljive-bolezni/tedensko-spremljanje-virusnih-crevesnih-bolezni/"
KANYARO = "https://measles-rubella-monthly.ecdc.europa.eu/"
HETSZAM = 15
class Hiba(Exception): pass
hetfo = lambda ev, het: date.fromisocalendar(ev, het, 1)
tomor = lambda s: re.sub(r"\s+", "", s)
SOROK = [("vari", "Varicella"), ("rota", "Rotavírus-gastroenteritis"), ("hepa", "Hepatitis A"), ("hepe", "Hepatitis E"), ("hepb", "Hepatitis B (heveny)"),
         ("hepc", "Hepatitis C (heveny)"), ("menin", "Meningitis serosa"), ("enc", "Encephalitis infectiosa"), ("morb", "Morbilli"), ("rub", "Rubeola"),
         ("mumpsz", "Parotitis epidemica"), ("hanta", "Hantavírus-nephropathia"), ("vhl", "Vírusos haemorrh. láz*")]
BAKT = [("skar", "Scarlatina"), ("camp", "Campylobacteriosis"), ("salm", "Salmonellosis"), ("ecol", "Pathogen E.coli által okozott megbet."), ("lyme", "Lyme-kór"), ("legi", "Legionellosis"), ("gmen", "Meningitis purulenta"),
        ("pert", "Pertussis"), ("yers", "Yersiniosis"), ("shig", "Shigellosis"), ("list", "Listeriosis"), ("lept", "Leptospirosis"), ("orni", "Ornithosis"), ("qlaz", "Q-láz"), ("tula", "Tularemia")]
MEGYE = {"Bács": "Bács-Kiskun", "Baranya": "Baranya", "Békés": "Békés", "Borsod": "Borsod-Abaúj-Zemplén", "Csongrád": "Csongrád-Csanád", "Fejér": "Fejér", "Győr": "Győr-Moson-Sopron",
         "Hajdú": "Hajdú-Bihar", "Heves": "Heves", "Jász": "Jász-Nagykun-Szolnok", "Komárom": "Komárom-Esztergom", "Nógrád": "Nógrád", "Pest": "Pest", "Somogy": "Somogy",
         "Szabolcs": "Szabolcs-Szatmár-Bereg", "Tolna": "Tolna", "Vas": "Vas", "Veszprém": "Veszprém", "Zala": "Zala", "Budapest": "Budapest", "főváros": "Budapest"}
SZO = {"egy": 1, "két": 2, "kettő": 2, "három": 3, "négy": 4, "öt": 5, "hat": 6, "hét": 7, "nyolc": 8, "kilenc": 9, "tíz": 10}
SZOK = "|".join(sorted(SZO, key=len, reverse=True))

# ---------- a PDF két része ----------
def tabla(T, lista=SOROK):
    """{kulcs: (ez a hét, tavaly ilyenkor, medián, idén eddig, tavaly eddig, medián eddig)}"""
    ki = {}
    for k, nev in lista:
        m = re.search(r"^\s*" + re.escape(nev).replace(r"\ ", r"\s*") + r"\s+((?:-|●|\d)[-●\d \t]*)$", T, re.M)
        if not m: raise Hiba(f"nincs meg a sor: {nev}")
        # az ezres szóköz csak a három összesített oszlopban fordul elő; a hat mezőt így bontjuk szét
        t = m[1].split(); jo = []
        def bont(i, r):
            if len(r) == 6: return jo.append(r) if i == len(t) else None
            if i >= len(t): return
            bont(i + 1, r + [t[i]])
            if t[i].isdigit() and len(t[i]) <= 3 and i + 1 < len(t) and re.fullmatch(r"\d{3}", t[i + 1]): bont(i + 2, r + [t[i] + t[i + 1]])
        bont(0, [])
        jo = [[0 if x in "-●" else int(x) for x in r] for r in jo]; jo = [r for r in jo if r[0] <= r[3] and r[1] <= r[4]]
        if len(jo) > 1: jo = sorted(jo, key=lambda r: sum(x > 999 for x in r[:3]))
        if not jo: raise Hiba(f"nem hat szám van a sorban: {m[0]!r}")
        ki[k] = tuple(jo[0])
    return ki

def jarvanyok(T, het):
    S = tomor(T); S = S[S.find("tartalmazza.") + 12:] if "tartalmazza." in S else S
    m = re.search(rf"héten(?:nemjelentettek|({SZOK})?)(?:tömeges|közösségi|területi)*gastroenteritis-?járvány(?:t|okat)(nem)?(?:jelentettek)?", S)
    if not m: raise Hiba("nincs mondat a tömeges járványokról")
    vart = 0 if "nemjelentettek" in m[0] else SZO.get(m[1], 1); hely = [(x.start(), x[0]) for x in re.finditer("|".join(MEGYE), S)]
    J = [x.end() for x in re.finditer(r"járvány(?:kezdődött|zajlott|zajlik|alakultki)", S)]; ki = []; kezd = []
    for p in J:
        e = [h for h in hely if h[0] < p and h[0] > (kezd[-1][2] if kezd else m.end() - 1)]
        if not e: raise Hiba("járvány megye nélkül: " + S[max(0, p - 120):p])
        kezd.append((e[0][0], MEGYE[e[0][1]], p))
    for i, (a, megye, p) in enumerate(kezd):
        v = S[a:kezd[i + 1][0] if i + 1 < len(kezd) else len(S)]; q = re.search(r"\d{1,2}éves", v); v = v[:q.start()] if q else v
        b = re.search(r"(\d+)főexponáltból\D{0,12}?(\d+)", v)
        if not b: raise Hiba("járvány betegszám nélkül: " + v[:160])
        k = "kalici" if re.search(r"calicivírus|norovírus", v, re.I) else "rota" if re.search("rotavírus", v, re.I) else "adeno" if re.search("adenovírus", v, re.I) else \
            "bakt" if re.search(r"Bacillus|Salmonella|Campylobacter|Staphylococcus|Clostridium|Shigella", v, re.I) else ""
        f = v[:p - a + 40]; o, isk, id_ = "óvod" in v[:b.end()], "iskol" in v[:b.end()], re.search(r"idősotthon|időse?kotthon|idősekotthon", f)
        h = "idősotthon" if id_ else "óvodák és iskola" if o and isk else "óvoda" if o else "iskola" if isk else "szociális otthon" if re.search("fogyaték|szociális", f) else "kórház" if "kórház" in f else \
            "sportverseny" if "sportverseny" in f else "tábor" if "tábor" in f else "több helyszín"
        ki.append({"het": het, "m": megye, "h": h, "b": int(b[2]), "e": int(b[1]), "k": k})
    if len(ki) != vart: raise Hiba(f"{vart} járványt ír, {len(ki)} olvasható ki")
    return ki

def mpox(T):
    S = tomor(T); n = 0; van = False
    for m in re.finditer(r"[A-ZÁÉÍÓÖŐÚÜŰ](?:(?!\.[A-ZÁÉÍÓÖŐÚÜŰ]).)*?mpoxmegbetegedés", S, re.S):
        s = re.split(r"(?<=[a-záéíóöőúüű%)])\.(?=[A-ZÁÉÍÓÖŐÚÜŰ])", m[0])[-1]; van = True
        q = re.search(r"(kettő|két|három|négy|öt|hat|hét|nyolc|kilenc|tíz)(?=férfi|nő|beteg|labor|mpox|személy|fő)", s)
        n += SZO[q[1]] if q else len(re.findall(r"\d{1,2}(?=éves|ésegy)", s))
    if van and not n: return None
    return n

def heti(b):
    from pypdf import PdfReader
    P = [o.extract_text() for o in PdfReader(io.BytesIO(b)).pages]
    m = re.search(r"(20\d\d)\.(\d{1,2})\.hét", tomor(P[0])); T = next((p for p in P if "Varicella" in p and "Medi" in p), None)
    szov = "\n".join(p for p in P if "Varicella" not in p)
    if not m or not T: raise Hiba("más a heti PDF felépítése")
    return int(m[1]), int(m[2]), tabla(T), szov, T

# ---------- frissítés ----------
def pdf_le(le, ev, het):
    for k in (" ", ""):
        try: return le(PDF.format(ev=ev, het=het, k=k))
        except Exception: pass

def hazai(a, le, elso=None):
    H = le(JARVPUB + "/hu/fertozo-betegsegek-heti-adatai").decode("utf8", "replace")
    L = {(int(e), int(h)): u for u, e, h in re.findall(r'"(/uploads/[^"\\]*?_(20\d\d)_(\d{1,2})_het[^"\\]*\.pdf)', H)}
    if not L: raise Hiba("nincs PDF a heti fertőző jelentés oldalán")
    ev, het = max(L); j = a.get("jelent") or {"hetek": [], "lista": {}, "jarvany": [], "mpox": []}; vege = hetfo(ev, het)
    utolso = hetfo(*j["hetek"][-1]) if j["hetek"] else vege - timedelta(weeks=HETSZAM)
    if vege <= utolso: print("fertőző jelentés: nincs új hét, a legfrissebb", ev, het); return False
    h = utolso + timedelta(weeks=1)
    while h <= vege:
        e, w = h.isocalendar()[:2]; b = le(JARVPUB + L[ev, het]) if (e, w) == (ev, het) else pdf_le(le, e, w)
        if b is None: print(f"  a {w}. hét PDF-je nem található, kimarad"); t = None
        else:
            e2, w2, t, sz, _ = heti(b)
            if (e2, w2) != (e, w): raise Hiba(f"{e}/{w} helyett {e2}/{w2} van a PDF-ben")
            ujj = jarvanyok(sz, w); mp = mpox(sz)
            if mp is None: print("  mpox: nem olvasható ki a szám")
            print(f"fertőző jelentés: {e}/{w}: rota {t['rota'][0]}, hepatitisz A {t['hepa'][0]}, bárányhimlő {t['vari'][0]}, mpox {mp}, járvány {len(ujj)}")
            for x in ujj: x["ev"] = e
            j["jarvany"] += ujj
        j["hetek"].append([e, w]); j["mpox"].append(mp if b else None)
        for k, _ in SOROK: j["lista"].setdefault(k, {"sor": []})["sor"].append(t[k][0] if t else None)
        if t:
            for k, _ in SOROK: j["lista"][k].update(tavaly=t[k][1], med=t[k][2], ossz=t[k][3], osszTavaly=t[k][4], osszMed=t[k][5])
        h += timedelta(weeks=1)
    j["hetek"], j["mpox"] = j["hetek"][-HETSZAM:], j["mpox"][-HETSZAM:]
    for x in j["lista"].values(): x["sor"] = x["sor"][-HETSZAM:]
    elsoh = hetfo(*j["hetek"][0]); j["jarvany"] = [x for x in j["jarvany"] if hetfo(x["ev"], x["het"]) >= elsoh]
    if not 0 < j["lista"]["vari"]["sor"][-1] < 5000 or j["lista"]["rota"]["sor"][-1] > 3000: raise Hiba("gyanús heti esetszám")
    a["jelent"] = j; return True

def bakteriumok(a, le):
    """Ugyanannak a heti táblának a baktériumos sorai. Külön fut, hogy egy átnevezett sor ne állítsa meg a vírusokat."""
    j = a.get("jelent"); B = j and j.get("bakt")
    if not j or B and B["hetek"][-1] == j["hetek"][-1]: return False
    kesz = {tuple(h): i for i, h in enumerate(B["hetek"])} if B else {}; L = None; uj = {"hetek": j["hetek"], "lista": {k: {"sor": []} for k, _ in BAKT}}; jo = 0
    for e, w in j["hetek"]:
        if (e, w) in kesz:
            for k, _ in BAKT: uj["lista"][k]["sor"].append(B["lista"][k]["sor"][kesz[e, w]])
            continue
        b = pdf_le(le, e, w)
        if b is None and [e, w] == j["hetek"][-1]:
            m = re.findall(rf'"(/uploads/[^"\\]*?_{e}_{w}_het[^"\\]*\.pdf)', le(JARVPUB + "/hu/fertozo-betegsegek-heti-adatai").decode("utf8", "replace")); b = le(JARVPUB + m[0]) if m else None
        t = None
        if b:
            e2, w2, _, _, T = heti(b)
            if (e2, w2) != (e, w): raise Hiba(f"{e}/{w} helyett {e2}/{w2} van a PDF-ben")
            t = tabla(T, BAKT); jo += 1
        for k, _ in BAKT:
            uj["lista"][k]["sor"].append(t[k][0] if t else None)
            if t: uj["lista"][k].update(tavaly=t[k][1], med=t[k][2], ossz=t[k][3], osszTavaly=t[k][4], osszMed=t[k][5])
    if uj["lista"]["skar"]["sor"][-1] is None: raise Hiba("a legfrissebb hét PDF-je nem olvasható")
    if any((v["sor"][-1] or 0) > 3000 for v in uj["lista"].values()): raise Hiba("gyanús heti esetszám a baktériumoknál")
    j["bakt"] = uj; print(f"baktériumok: {jo} hét beolvasva, a legfrissebb {j['hetek'][-1]}:", {k: v["sor"][-1] for k, v in uj["lista"].items()}); return True

def szoveg(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?is)<(script|style).*?</\1>", " ", h))))

def szlovenia(a, le):
    T = szoveg(le(NIJZ).decode("utf8", "replace")); s = a.setdefault("has", {}).setdefault("SI", {"cum": []})
    m = re.search(r"do vključno (\d+)\. tedna (20\d\d)", T); v = [re.search(r"do vključno (\d+)\. tedna prejeli ([\d.]+) prijav " + x, T) for x in ("norovirus", "rotavirus")]
    if not m or None in v or {x[1] for x in v} != {m[1]}: raise Hiba("Szlovénia: megváltozott az oldal szövege")
    het, ev = int(m[1]), int(m[2]); n, r = (int(x[2].replace(".", "")) for x in v)
    if s["cum"] and [ev, het] <= s["cum"][-1][:2]: print("Szlovénia: nincs új hét, a legfrissebb", ev, het); return False
    if s["cum"] and s["cum"][-1][0] != ev: s["cum"] = [[ev, 0, 0, 0]]
    s["cum"] = (s["cum"] + [[ev, het, n, r]])[-8:]; print(f"Szlovénia: {ev}/{het}: norovírus {n}, rotavírus {r} az év elejétől")
    return True

def ausztria(a, le):
    L = le(AGESL).decode("utf8", "replace"); HO = "january february march april may june july august september october november december".split()
    d = {(int(e), HO.index(h), int(n)): u for u, n, h, e in re.findall(r'href="([^"]*/details/ages-rada?r-[a-z-]*?-(\d{1,2})-([a-z]+)-(20\d\d))"', L) if h in HO}
    if not d: raise Hiba("Ausztria: nincs jelentés a listában")
    u = d[max(d)]; H = html.unescape(le(u if u.startswith("http") else AGES + u).decode("utf8", "replace")); c = re.search(r'href="([^"]+\.csv[^"]*)"', H)
    if not c: raise Hiba("Ausztria: nincs csv a jelentésben")
    R = list(csv.reader(io.StringIO(le(c[1] if c[1].startswith("http") else AGES + c[1]).decode("utf-8-sig")), delimiter=";")); f = re.match(r"(\w{3})\w*\.? (20\d\d)$", R[0][1])
    ho = {"Jän": 1, "Jan": 1, "Feb": 2, "Mär": 3, "Mar": 3, "Apr": 4, "Mai": 5, "May": 5, "Jun": 6, "Jul": 7, "Aug": 8, "Sep": 9, "Okt": 10, "Oct": 10, "Nov": 11, "Dez": 12, "Dec": 12}.get(f[1] if f else "")
    t = {r[0]: int(r[1].replace(".", "")) for r in R[1:] if len(r) > 1 and re.fullmatch(r"[\d.]+", r[1])}
    try: uj = {"ev": int(f[2]), "ho": ho, "noro": t["Norovirus-Gastroenteritis"], "rota": t["Rotavirus-Gastroenteritis"], "hepa": t["Hepatitis A"], "morb": t["Masern"], "url": u if u.startswith("http") else AGES + u}
    except (KeyError, TypeError): raise Hiba("Ausztria: más a csv felépítése")
    if not ho: raise Hiba("Ausztria: ismeretlen hónap")
    regi = a.setdefault("has", {}).get("AT")
    if regi and (uj["ev"], uj["ho"]) <= (regi["ev"], regi["ho"]): print("Ausztria: nincs új hónap, a legfrissebb", regi["ev"], regi["ho"]); return False
    a["has"]["AT"] = uj; print("Ausztria:", uj); return True

def kanyaro(a, le):
    regi = a.setdefault("has", {}).get("kanyaro")
    if regi and (date.today().weekday() or datetime.now(timezone.utc).hour > 8 or (date.today() - date.fromisoformat(regi["ig"])).days < 55): return False   # havi, 15 MB-os oldal: hétfő reggelente nézzük
    H = le(KANYARO).decode("utf8", "replace"); HO = "January February March April May June July August September October November December".split()
    m = re.search(r"from 1 (\w+) (20\d\d) to (\d+) (\w+) (20\d\d)", H); d = re.search(r'"data":(\[\["Austria","Belgium".*?\]\])', H, re.S)
    if not m or not d: raise Hiba("kanyaró: megváltozott az ECDC oldala")
    d = json.loads(d[1]); sz = lambda x: int(re.sub(r"\D", "", str(x or 0)) or 0); n = d[0]
    if len(d) < 15 or any(sum(sz(d[h][i]) for h in range(1, 13)) != sz(d[13][i]) for i in range(len(n))): raise Hiba("kanyaró: nem stimmel a tábla összege")
    ig = f"{m[5]}-{HO.index(m[4]) + 1:02}-{int(m[3]):02}"
    if regi and ig <= regi["ig"]: print("kanyaró: nincs új hónap, a legfrissebb", regi["ig"]); return False
    at = re.search(r"average of ([\d.]+) cases per million", H)   # az utolsó oszlop az egymillió főre jutó arány
    if not at or abs(float(d[-1][n.index("EU/EEA")]) - float(at[1])) > .06: raise Hiba("kanyaró: nem stimmel az uniós arány")
    db = {k: sz(d[13][n.index(o)]) for k, o in {"HU": "Hungary", "SK": "Slovakia", "SI": "Slovenia", "AT": "Austria", "RO": "Romania", "HR": "Croatia"}.items()}
    a["has"]["kanyaro"] = {"ig": ig, "db": db, "eu": float(at[1])}; print("kanyaró:", a["has"]["kanyaro"]); return True

# ---------- mondatok ----------
NEVEK = {"vari": "bárányhimlő", "rota": "rotavírus", "hepa": "hepatitis A", "hepe": "hepatitis E", "hepb": "hepatitis B", "hepc": "hepatitis C", "menin": "savós agyhártyagyulladás", "enc": "agyvelőgyulladás",
         "morb": "kanyaró", "rub": "rubeola", "mumpsz": "mumpsz", "hanta": "hantavírus", "vhl": "behurcolt vérzéses láz"}
BOL = {"skar": "skarlátból", "camp": "campylobacter-fertőzésből", "salm": "szalmonellából", "ecol": "E. coli okozta bélfertőzésből", "lyme": "Lyme-kórból", "legi": "legionellából", "gmen": "gennyes agyhártyagyulladásból"}
def baktmondat(a):
    j = a["jelent"]; L = {k: v for k, v in j["bakt"]["lista"].items() if k in BOL}; het = j["bakt"]["hetek"][-1][1]
    r = sorted(((v["sor"][-1] or 0, k) for k, v in L.items()), reverse=True); T = f"{'Az' if het == 1 or str(het)[0] == '5' else 'A'} {het}. héten {BOL[r[0][1]]} jelentették a legtöbb új esetet ({r[0][0]}), utána {BOL[r[1][1]]} ({r[1][0]}). "
    q = sorted(((v["sor"][-1] / v["med"], k) for k, v in L.items() if v.get("med") and (v["sor"][-1] or 0) >= 10), reverse=True)
    if q and q[0][0] >= 1.5: k = q[0][1]; T += f"{BOL[k][0].upper() + BOL[k][1:]} jóval több van a szokásosnál: ilyenkor {L[k]['med']} eset a megszokott, most {L[k]['sor'][-1]} jött."
    elif q and q[0][0] <= 1: T += "A gyakoribbak közül egyik sincs a szokásos szint fölött."
    else: T += "A gyakoribbak közül egyik sem lóg ki a megszokottból."
    a["szoveg"]["bakt"] = T

def mondatok(a):
    j, s = a["jelent"], a["szoveg"]; J = j["jarvany"]; het = j["hetek"][-1][1]; nev = "az" if het == 1 or str(het)[0] == "5" else "a"; ez = lambda n: f"{n:,}".replace(",", "\u00a0") if n > 9999 else str(n)
    kal, bak = sum(x["k"] == "kalici" for x in J), sum(x["k"] == "bakt" for x in J); H = [tuple(x) for x in j["hetek"]]; volt = [H.index((x["ev"], x["het"])) for x in J]; csend = len(H) - 1 - max(volt) if volt else len(H)
    uj = sum(i == len(H) - 1 for i in volt); T = f"Az elmúlt {len(H)} hétben {len(J)} tömeges hányós-hasmenéses járványt jelentettek, összesen {ez(sum(x['b'] for x in J))} beteggel. " if J else f"Az elmúlt {len(H)} hétben egyetlen tömeges hányós-hasmenéses járványt sem jelentettek. "
    if kal: T += f"Közülük {kal} mögött kalicivírust talált a labor. "
    if J: T += f"A legfrissebb, {het}. heti jelentésben {uj} új járvány van." if uj else "Az utolsó jelentésben nincs új." if csend == 1 else f"Az utolsó {csend} jelentésben nincs új."
    s["has"] = T.strip(); L = j["lista"]; r = sorted(((L[k]["sor"][-1] or 0, k) for k in L), reverse=True)
    bol = {"vari": "bárányhimlőből", "rota": "rotavírus-fertőzésből", "menin": "savós agyhártyagyulladásból", "enc": "agyvelőgyulladásból", "morb": "kanyaróból", "rub": "rubeolából", "mumpsz": "mumpszból", "hanta": "hantavírus-fertőzésből", "vhl": "vérzéses lázból"}; bol_ = lambda k: bol.get(k) or NEVEK[k] + "-fertőzésből"
    T = f"{'Az' if nev == 'az' else 'A'} {het}. héten a vírusos betegségek közül {bol_(r[0][1])} ({r[0][0]}) és {bol_(r[1][1])} ({r[1][0]}) jelentették a legtöbb új esetet. "
    q = [(v["sor"][-1] / v["med"], k) for k, v in L.items() if v["med"] and (v["sor"][-1] or 0) >= 10]
    if q and max(q)[0] >= 2: k = max(q)[1]; T += f"A szokásoshoz képest {bol_(k)} van a legtöbb: ilyenkor {L[k]['med']} eset a megszokott, most {L[k]['sor'][-1]} jött."
    s["tobbi"] = T.strip()

def frissit(a, le):
    """Mindegyik forrás külön: ha az egyik hibázik, annak a része marad a régi, a többi megy tovább."""
    volt = False
    for f in (hazai, bakteriumok, szlovenia, ausztria, kanyaro):
        regi = {k: copy.deepcopy(a.get(k)) for k in ("jelent", "has")}
        try: volt |= bool(f(a, le))
        except Exception as x:
            for k, v in regi.items():
                if v is None: a.pop(k, None)
                else: a[k] = v
            print(f"::warning::{f.__name__}: {x!r}. Ez a rész a régi héten maradt.")
    sk = a.get("has", {}).get("SK")   # kézi adat, nincs gépi forrása: tíz hét után lejár
    if sk and (date.today() - date.fromisoformat(sk["hepa"]["ig"])).days > 70: del a["has"]["SK"]; a["forrasok"] = [f for f in a["forrasok"] if f[0] != sk["hepa"]["url"]]; volt = True
    if volt and a.get("jelent"):
        mondatok(a)
        if a["jelent"].get("bakt"): baktmondat(a)
        for f in a["forrasok"]:
            if "ages.at" in f[0]: f[0] = a["has"]["AT"]["url"]
    return volt
