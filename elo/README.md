# Élő jelzések („Te hogy vagy ma?”)

A mifertozlema.hu kis szervere. Óránkénti, megyénkénti összesített számokat tárol, személyes adatot nem.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Valerinus/mifertozlema/tree/main/elo)

Telepítés után a kapott `https://mifertozlema-elo.….workers.dev` címet a főoldal `beallitas.js` fájljába kell írni (`elo`).

- `GET /ma`: az elmúlt 24 óra összesítve. Öt jelzés alatt egy megye részletei nem látszanak.
- `POST /jelzes`: `{"t":["torok","natha"],"m":"Pest"}`, csak a mifertozlema.hu oldalról.

Helyi próba: `npx wrangler dev --var HELYI:1`
