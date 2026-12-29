# Ha az automatika elakad

A `.github/workflows/oldal.yml` napközben kétóránként lefuttatja az `eszkoz/frissit.py` programot. Ha egy forrás hibázik, az ő része a régi héten marad, a többi kikerül. Átmeneti hibánál (pl. túlterhelt kiszolgáló) háromszor újrapróbálja. Ha egy jelentés megváltozott és nem olvasható, vagy 18 napja nem jött új szennyvízadat, a GitHub naponta legfeljebb egy e-mailt küld; az Actions fülön ott az ok.

| Hibaüzenet | Mit jelent | Teendő |
|---|---|---|
| `nincs meg a N. ábra`, `a jelentések listája…` | átalakult az ONI oldala | a minták az `eszkoz/frissit.py` `szennyviz()` részében |
| `a görbéje nem illeszkedik`, `a hőtérkép … eltér` | más az ábra színe vagy tengelye | nézd meg az ábrát; a színek az `eszkoz/leolvas.py` elején |
| `bizonytalan nyíl`, `más méretű térkép` | megváltozott a 2. ábra | az `eszkoz/nyilak.py` helyei |
| `nem ismerem fel a helyeket` | új megfogalmazás a szövegben | `kimutatas()` |
| `gyanús betegszám` | nagy ugrás vagy elírás a forrásban | ellenőrizd az ECDC-nél; ha igaz, írd be kézzel |
| sárga figyelmeztetés: `hazai`, `szlovenia`, `ausztria`, `kanyaro` | a nem légúti források egyike változott meg | az azonos nevű függvény az `eszkoz/jarvany.py`-ban |
| `N járványt ír, M olvasható ki` | szokatlan megfogalmazás a heti jelentésben | `jarvanyok()` ugyanott |
| `a heti fertőző jelentés egy hónapja nem frissült` | leállt vagy átalakult a jarvpub.nngyk.gov.hu | `hazai()` ugyanott |
| HTTP 403, időtúllépés | a kiszolgáló nem engedi a GitHubot | futtasd saját gépen: `python3 eszkoz/frissit.py`, majd commit |

Kézzel is indítható: Actions → Frissítés és feltöltés → Run workflow.

**Amit nem frissít magától:** a szlovák hepatitis A (`has.SK`, tíz hét után magától eltűnik, mert a szlovák hivatal oldala elutasítja a gépi lekérést), a német összehasonlítás (`egyeb.de`), az idei oltási adagok és az „előző tél csúcsa” vonal (`viszony`). Ezeket szezononként egyszer-kétszer érdemes átnézni.
