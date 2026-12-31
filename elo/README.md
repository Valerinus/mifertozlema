# Élő jelzések („Te hogy vagy ma?”)

A mifertozlema.hu kis szervere. Óránkénti, megyénkénti összesített számokat tárol, személyes adatot nem.

A Cloudflare ehhez a tárolóhoz van kötve, és minden feltöltés után a gyökérben lévő `wrangler.jsonc` alapján telepíti (`npx wrangler deploy`). A kapott `https://….workers.dev` címet a `beallitas.js` fájlba (`elo`) és az `index.html` CSP-sorába (`connect-src`) kell írni.

- `GET /hirek`: friss hírcímek (`hirek.js`): 27 RSS-forrást néz át húszpercenként, 14 napig tartja meg a címet, a hivatkozást, a forrást és az időt.
- `GET /ma`: az elmúlt 24 óra összesítve. Öt jelzés alatt egy megye részletei nem látszanak.
- `POST /jelzes`: `{"t":["torok","natha"],"m":"Pest"}`, csak a mifertozlema.hu oldalról.

Helyi próba: `npx wrangler dev --var HELYI:1`
