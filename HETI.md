# Heti frissítés

Alapszabály: **egy szám se kerüljön ki forrás nélkül.** Ha egy lépés ellenőrzése elbukik, ne tölts fel semmit, írd le, mi az akadály.

## 1. Van új hét?
Nyisd meg: https://nngyk.gov.hu/hu/heti-szennyvizvizsgalati-eredmenyek.html
Ha a legfrissebb hét nem újabb az `adat.js` `ev`/`het` értékénél, nincs teendő. Ha több hét maradt ki, a `--lep` értéke ennyi hét.

## 2. Szennyvízábrák
A jelentés 1., 3., 4., 6. és 7. ábrája kell, plusz a 2. ábra szemmel. Címük: `https://nngyk.gov.hu/images/tartalomkepek/szennyviz/szennyvíz_ÉÉÉÉ_HH_N.png` (ha más, a jelentés oldaláról vedd).
A sima letöltés innen nem biztos, hogy megy. Böngészőben nyisd meg (ablak: 1400×990), és ments képernyőképet.

    python3 eszkoz/leolvas.py --lep 1 --ho 3.png --cov 1.png --infa 4.png --infb 6.png --rsv 7.png
    # ha minden illesztés jó, ugyanez --ir kapcsolóval

Ha az ábrák nem érhetők el vagy nem illeszkednek, állj meg.

## 3. Kézzel az `adat.js`-be, a jelentés szövegéből
- `ev`, `het`, `tol` (hétfő), `ig` (vasárnap), `kozles`
- `helyek[].irany`: 1 emelkedik, 0 stagnál, -1 csökken. A 2. ábra nyilai és a szöveg egyezzen.
- `kimutatva.infa / infb / rsv`: a szövegben megnevezett telepek, pontosan az oldal neveivel (Budapest Észak, Dél, Központ).

## 4. ECDC és WHO

    python3 eszkoz/szomszed.py        # megnézed
    python3 eszkoz/szomszed.py --ir   # beírja: szomszed, pozCov, pozInf, ari, ili, hetek

Ukrajna és Szerbia: WHO FluNet, `https://xmart-api-public.who.int/FLUMART/VIW_FNT` (COUNTRY_CODE UKR, SRB; SENTINEL sor; INF_ALL / SPEC_PROCESSED_NB). 3 hétnél régebbi vagy 20 mintánál kisebb adat helyett `null`.

## 5. Integrált jelentés (gyakran egy héttel később jön)
https://nngyk.gov.hu/hu/integralt-felugyeleti-rendszer-eredmenyei.html
- `kor`: 2. táblázat. A `szoveg.kor` írja ki, melyik hétről való.
- `sari`, `intenziv`, `sariHetek`: 3. táblázat, mindig 7 hét. `korhaz`: 6. és 10. táblázat.
- `egyeb.hu`: 4. táblázat (cov = SARS-CoV-2, hcov = szezonális koronavírus, inf = influenza).
- `egyeb.de`: RKI ARE-Wochenbericht, Praxis-Sentinel (Positivenrate vírusonként; `uresSzazalek` = 100 mínusz az összes pozitív aránya).
Ha a friss hét még nincs kint, a régi érték marad a saját hetével.

## 6. Szövegek
Olvasd át a `szoveg`, a `kartya` és a `viszony` minden mondatát, és írd át, ami már nem igaz. Minden mondatbeli számot számolj ki az adatokból. Rövid, egyszerű magyar mondatok, riogatás nélkül. A `forrasok` lista hetei és linkjei is frissüljenek.

## 7. Ellenőrzés
- `node --check adat.js`
- 22 hely, mindegyik `sor` 52 karakter; mind a négy görbe ugyanolyan hosszú; `hetek`, `ari`, `ili`, `pozCov`, `pozInf`, `sari`, `sariHetek` 7 elemű
- Az oldal hibátlanul megnyílik telefon (390 px) és gép (1280 px) szélességben, nincs vízszintes görgetés

## 8. Feltöltés
Egy commit a `main` ágra, üzenet: `ÉÉÉÉ. HH. hét`. A GitHub Pages pár percen belül kiteszi.
