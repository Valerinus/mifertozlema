# Mi fertőz le ma?

Heti légúti járványhelyzet Magyarországon: szennyvíz, rendelők, kórházak, szomszédok, oltás. Statikus oldal, építési lépés, süti és külső kérés nélkül. Élőben: https://mifertozlema.hu

| Fájl | Mire való |
|---|---|
| `adat.js` | **Minden heti szám és szöveg.** Hetente csak ez változik. |
| `oldal.js` | Rajzolás, animációk, kezelés |
| `terkep.js` | Térképi körvonalak (Natural Earth, közkincs) |
| `index.html` | Szerkezet és stílus |
| `betu/` | Sofia Sans, SIL Open Font License |
| `eszkoz/` | Heti leolvasó és letöltő programok |
| `HETI.md` | A heti frissítés lépései |

Helyben: `python3 -m http.server`, majd http://localhost:8000

Nem hivatalos oldal. Adatforrások: ONI (korábban NNGYK), ECDC ERVISS, WHO FluNet, Robert Koch Intézet.
