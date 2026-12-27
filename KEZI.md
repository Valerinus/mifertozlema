# Ha az automatika elakad

A `.github/workflows/oldal.yml` naponta lefuttatja az `eszkoz/frissit.py` programot. Hibánál semmi nem kerül ki, a GitHub e-mailt küld, az Actions fülön pedig ott az ok.

| Hibaüzenet | Mit jelent | Teendő |
|---|---|---|
| `nincs meg a N. ábra`, `a jelentések listája…` | átalakult az ONI oldala | a minták az `eszkoz/frissit.py` `szennyviz()` részében |
| `a görbéje nem illeszkedik`, `a hőtérkép … eltér` | más az ábra színe vagy tengelye | nézd meg az ábrát; a színek az `eszkoz/leolvas.py` elején |
| `bizonytalan nyíl`, `más méretű térkép` | megváltozott a 2. ábra | az `eszkoz/nyilak.py` helyei |
| `nem ismerem fel a helyeket` | új megfogalmazás a szövegben | `kimutatas()` |
| `gyanús betegszám` | nagy ugrás vagy elírás a forrásban | ellenőrizd az ECDC-nél; ha igaz, írd be kézzel |
| HTTP 403, időtúllépés | a kiszolgáló nem engedi a GitHubot | futtasd saját gépen: `python3 eszkoz/frissit.py`, majd commit |

Kézzel is indítható: Actions → Frissítés és feltöltés → Run workflow.

**Amit nem frissít magától:** a német összehasonlítás (`egyeb.de`), az idei oltási adagok és az „előző tél csúcsa” vonal (`viszony`). Ezeket szezononként egyszer-kétszer érdemes átnézni.
