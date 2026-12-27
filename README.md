# Mi fertőz le ma?

Heti légúti járványhelyzet Magyarországon: szennyvíz, rendelők, kórházak, szomszédok, oltás. Statikus oldal, süti nélkül. Magát frissíti. Élőben: https://mifertozlema.hu

| Fájl | Mire való |
|---|---|
| `adat.js` | **Minden heti szám és szöveg.** A `frissit.py` írja, nem kell kézzel. |
| `oldal.js` | Rajzolás, animációk, kezelés |
| `terkep.js` | Térképi körvonalak (Natural Earth, közkincs) |
| `index.html` | Szerkezet és stílus |
| `betu/` | Sofia Sans, SIL Open Font License |
| `eszkoz/` | Heti leolvasó és letöltő programok |
| `beallitas.js` | GoatCounter-kód a látogatásméréshez |
| `.github/workflows/oldal.yml` | Naponta megnézi, van-e új jelentés, frissít és feltölt |
| `KEZI.md` | Mit tegyél, ha az automatika elakad |

Helyben: `python3 -m http.server`, majd http://localhost:8000

Nem hivatalos oldal. Adatforrások: ONI (korábban NNGYK), ECDC ERVISS, WHO FluNet, Robert Koch Intézet.
