#!/usr/bin/env python3
"""A szezon oltóanyaga és az oltottak száma az ONI közleményeiből.

Naponta többször megnézi az ONI hírfolyamát. Ha új influenza- vagy Covid-oltásos közlemény jön, kiolvassa belőle a szezont,
az adagokat, és ha szerepel benne, azt is, hányan kapták már meg. Amíg nincs újabb, az utolsó ismert közleményből dolgozik."""
import copy, html, re
from datetime import date
ONI = "https://nngyk.gov.hu"
FOLYAM = (ONI + "/hu/?format=feed&type=rss", ONI + "/hu/tovabbi-hirek.html?format=feed&type=rss")
FAJ = {"inf": r"influenza", "cov": r"covid|koronav[íi]rus"}
KEZDO = {"inf": ONI + "/hu/tovabbi-hirek/orszagszerte-elerheto-az-influenza-elleni-vedooltas-a-haziorvosoknal.html",
         "cov": ONI + "/hu/tovabbi-hirek/orszagszerte-elerheto-a-covid-19-elleni-vedooltas.html"}
HO = "január február március április május június július augusztus szeptember október november december".split()
SZ = r"(\d{1,3}(?:[ .]\d{3})+|\d+(?:,\d+)?)\s*(ezer|ezren|millió|millióan)?"
def szam(m, i=1): return int(round(float(re.sub(r"[ .]", "", m[i]).replace(",", ".")) * {None: 1, "ezer": 1e3, "ezren": 1e3, "millió": 1e6, "millióan": 1e6}[m[i + 1]]))
def szoveg(h):
    h = re.sub(r"(?is)<(script|style).*?</\1>", " ", h); h = re.sub(r"(?i)</(p|h\d|li|div)>|<br[^>]*>", "\n", h)
    return re.sub(r"[ \t\xa0\u202f]+", " ", html.unescape(re.sub(r"<[^>]+>", "", h)))
def szezon(s):
    m = re.search(r"(20\d\d)\s*[/–-]\s*(?:20)?(\d\d)", s); return f"{m[1]}/{m[2]}" if m and int(m[2]) == (int(m[1]) + 1) % 100 else None

def olvas(T, k):
    """Egy közlemény szövegéből: {szezon, adag, plusz, eddig, elozo, kelt}. Csak az a mondat számít, amelyik az adott betegségről vagy oltásról szól."""
    r = {}; m = re.search(r"(20\d\d)\. (" + "|".join(HO) + r") (\d{1,2})", T)
    if m: r["kelt"] = str(date(int(m[1]), HO.index(m[2]) + 1, int(m[3])))
    r["szezon"] = szezon(T)
    for s in re.split(r"(?<=[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ])|\n", T):
        if not re.search(r"\d", s) or len(s) > 700: continue
        if "adag" not in r and (m := re.search(r"(?:[Ee]ddig|[Öö]sszesen)\s+(?:mintegy |több mint |közel |csaknem )?" + SZ + r"\s*adag", s)): r["adag"] = szam(m)
        if "plusz" not in r and (m := re.search(r"[Tt]ovábbi\s+" + SZ + r"\s*adag[^.]*\b(lehetőség|igény)", s)): r["plusz"] = szam(m)   # csak a kiszállítotton felüli tartalék
        m = next((m for m in re.finditer(SZ + r"(?:\s*(fő|ember|személy)\b)?", s) if (m[3] or m[2] in ("ezren", "millióan")) and re.match(r"[^.]{0,70}?\b(kapott|kapták|kaptak|oltatta|oltatták|vette fel|vették fel|kérte|kérték)\b", s[m.end():])), None)
        if m and re.search(r"olt[áa]s|vakcin|oltat", s) and 1000 <= szam(m) <= 4e6:
            z = szezon(s)
            if z and z != r["szezon"]: r["elozo"] = {"szezon": z, "db": szam(m)}
            elif re.search(r"eddig|már|idén|ebben a szezonban", s, re.I): r["eddig"] = szam(m)
    return r

def frissit(a, le):
    regi = copy.deepcopy(a.get("oltoanyag", {})); uj = copy.deepcopy(regi); hir = []
    for f in FOLYAM:
        try: x = le(f).decode("utf8", "replace")
        except Exception as e: print(f"  ONI-hírfolyam: {e!r}"); continue
        for b in re.findall(r"<item>.*?</item>", x, re.S):
            g = lambda n: html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", (re.search(rf"<{n}>(.*?)</{n}>", b, re.S) or ["", ""])[1])).strip()
            if g("link").startswith(ONI + "/") and re.search(r"olt[áa]s|olt[óo]anyag|vakcin", g("title"), re.I): hir.append((g("title"), g("link")))
    for k, minta in FAJ.items():
        for u in [u for c, u in hir if re.search(minta, c, re.I)] + ([] if k in uj else [KEZDO[k]]):
            if uj.get(k, {}).get("url") == u or u in uj.get("latott", []): continue
            try: r = olvas(szoveg(le(u).decode("utf8", "replace")), k)
            except Exception as e: print(f"  {u}: {e!r}"); continue
            uj["latott"] = (uj.get("latott", []) + [u])[-30:]; v = uj.get(k)
            if not r.get("szezon") or not ({"adag", "eddig"} & set(r)) or r.get("adag", 1e4) < 1000 or v and r.get("kelt", "") < v.get("kelt", ""): continue
            uj[k] = {**(v if v and v["szezon"] == r["szezon"] else {}), **{x: y for x, y in r.items() if y}, "url": u}; print(f"oltóanyag ({k}):", uj[k])
    if uj == regi: print("oltóanyag: nincs új közlemény,", {k: uj[k]["szezon"] for k in FAJ if k in uj}); return False
    a["oltoanyag"] = uj; F = a["forrasok"]; F[:] = [f for f in F if not ("nngyk.gov.hu/hu/" in f[0] and f[1] in ("ONI, influenzaoltás", "ONI, Covid-oltás"))]
    i = next((i for i, f in enumerate(F) if "hlth_ps_immu" in f[0]), len(F))
    F[i:i] = [[uj[k]["url"], n, f"oltóanyag a {uj[k]['szezon']}-es szezonra, kinek jár"] for k, n in (("inf", "ONI, influenzaoltás"), ("cov", "ONI, Covid-oltás")) if k in uj]
    return True
