# Ha az automatika elakad

A `.github/workflows/oldal.yml` napközben kétóránként lefuttatja az `eszkoz/frissit.py` programot. Ha egy forrás hibázik, az ő része a régi héten marad, a többi kikerül. Átmeneti hibánál (pl. túlterhelt kiszolgáló) háromszor újrapróbálja. Ha egy jelentés megváltozott és nem olvasható, vagy 18 napja nem jött új szennyvízadat, a GitHub naponta legfeljebb egy e-mailt küld; az Actions fülön ott az ok.

| Hibaüzenet | Mit jelent | Teendő |
|---|---|---|
| `nincs meg a N. ábra`, `a jelentések listája…` | átalakult az ONI oldala | a minták az `eszkoz/frissit.py` `szennyviz()` részében |
| `a görbéje nem illeszkedik`, `a hőtérkép … eltér` | más az ábra színe vagy tengelye | nézd meg az ábrát; a színek az `eszkoz/leolvas.py` elején |
| `a hőtérkép N cellában eltér a régitől, ezért a szintek a térképről jönnek` | nem hiba: átrajzolták a 3. ábrát, az új hét szintjei a 2. ábra színeiből jöttek | nincs |
| `a térkép és a jelentés szövege mást mond` | a leolvasott nyíl vagy szín nem egyezik az ONI mondataival | `szovegbol()`; a hivatalos számok: https://jarvpub.nngyk.gov.hu/hu/szennyviz-jelentes |
| sárga: `mennyiseg`, `országos mennyiségek: nincs meg minden számsor` | a számos ONI-oldal szerkezete változott | `eszkoz/mennyiseg.py`; addig az ábráról leolvasott, „kb.” jelű érték látszik |
| sárga: `influenza`, `kanyaro`, `nepesseg` | nem érhető el vagy megváltozott az Eurostat vagy a WHO lekérdezése | `eszkoz/eves.py`; addig a legutóbbi évi szám marad, évszámmal |
| sárga: `oltoanyag`, `ONI-hírfolyam` | nem olvasható az ONI hírfolyama vagy oltásos közleménye | `eszkoz/oltoanyag.py`; addig az előző közlemény számai maradnak, dátummal, a szezon végén eltűnnek |
| sárga: `nemet` | más lett a német táblázat | `eszkoz/nemet.py`; 45 nap után az összevetés magától eltűnik |
| `bizonytalan nyíl`, `más méretű térkép` | megváltozott a 2. ábra | az `eszkoz/nyilak.py` helyei |
| `nem ismerem fel a helyeket` | új megfogalmazás a szövegben | `kimutatas()` |
| `gyanús betegszám` | nagy ugrás vagy elírás a forrásban | ellenőrizd az ECDC-nél; ha igaz, írd be kézzel |
| sárga figyelmeztetés: `hazai`, `bakteriumok`, `szlovenia`, `ausztria`, `kanyaro` | a nem légúti források egyike változott meg | az azonos nevű függvény az `eszkoz/jarvany.py`-ban |
| `N járványt ír, M olvasható ki` | szokatlan megfogalmazás a heti jelentésben | `jarvanyok()` ugyanott |
| `a heti fertőző jelentés egy hónapja nem frissült` | leállt vagy átalakult a jarvpub.nngyk.gov.hu | `hazai()` ugyanott |
| HTTP 403, időtúllépés | a kiszolgáló nem engedi a GitHubot | futtasd saját gépen: `python3 eszkoz/frissit.py`, majd commit |

Kézzel is indítható: Actions → Frissítés és feltöltés → Run workflow.

**Kézzel felvitt adat nincs az oldalon.** Ami nem jön magától hivatalos forrásból, az nem kerül ki. Az évente frissülő számokat (influenza-átoltottság, kanyaróoltás, népesség) hétfőnként kérdezi le az `eszkoz/eves.py`, az előző tél csúcsát az ECDC táblájából számolja az `ecdc()`. Az elavuló részek maguktól eltűnnek: a német összevetés 45 nap, a mentőhívások nyolc hét után.

## Közzététel és tárolt régi oldal

A feltöltendő mappát az `eszkoz/csomag.py` rakja össze. A programfájlok címe mellé a tartalmukból számolt jel kerül, ezért új oldal mellé a böngésző nem tölthet be tárolt régi programot. A `valtozat.txt` alapján a nyitva hagyott vagy tárolt régi oldal magától újratölt.
