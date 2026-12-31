// „Te hogy vagy ma?” – a mifertozlema.hu élő jelzéseinek szervere (Cloudflare Worker + SQLite Durable Object).
// Tartósan csak óránkénti, megyénkénti összesített számokat tárol. IP-címet, nevet, eszközazonosítót nem ír lemezre és nem naplóz.
// A Durable Object pár másodperc tétlenség után kikerül a memóriából, ezért ami kell, az a tárban van, és az ébresztő takarítja.
import { DurableObject } from 'cloudflare:workers';
export { Hirek } from './hirek.js';

export const TUNET = ['ok', 'torok', 'natha', 'kohoges', 'laz', 'has'];
export const MEGYE = ['Bács-Kiskun', 'Baranya', 'Békés', 'Borsod-Abaúj-Zemplén', 'Budapest', 'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves', 'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy', 'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala'];
const KUSZOB = 5;        // ennél kevesebb jelzésnél a megye részletei nem kerülnek ki
const IP_NAPI = 12;      // egy címről ennyi jelzés naponta (mobilnetnél sokan osztoznak egy címen)
const PERC_MAX = 300;    // elárasztás ellen: ennyi jelzés percenként összesen
const REKESZ = 16384;    // ennyi rekeszbe szórjuk a címeket: egybe sok százezer lehetséges cím esik, visszafejteni nem lehet
const ORA = 36e5, NAP = 24;
// IPv6-nál egy előfizető egész /64-es tartományt kap, ezért az első négy tagot nézzük
export const halozat = ip => { if (!ip.includes(':')) return ip; const [a, b] = ip.toLowerCase().split('::'), e = a ? a.split(':') : [], v = b ? b.split(':') : []; return (ip.includes('::') ? [...e, ...Array(Math.max(0, 8 - e.length - v.length)).fill('0'), ...v] : e).slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':'); };
const jo = o => /^https:\/\/(www\.)?mifertozlema\.hu$/.test(o || '');

export default {
  async fetch(req, env) {
    const u = new URL(req.url), o = req.headers.get('Origin'), helyi = env.HELYI === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');
    const H = { 'Access-Control-Allow-Origin': jo(o) || helyi ? o : 'https://mifertozlema.hu', Vary: 'Origin', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
    const ki = (x, s = 200, tobb = {}) => new Response(JSON.stringify(x), { status: s, headers: { ...H, 'Cache-Control': 'no-store', ...tobb } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    const elo = env.ELO.get(env.ELO.idFromName('mifertozlema'));
    if (req.method === 'GET' && u.pathname === '/ma') return ki(await elo.ma());
    if (req.method === 'GET' && u.pathname === '/hirek') return ki(await env.HIREK.get(env.HIREK.idFromName('hirek')).lista(), 200, { 'Cache-Control': 'public, max-age=60' });
    if (req.method === 'POST' && u.pathname === '/jelzes') {
      if (!jo(o) && !helyi) return ki({ hiba: 'innen nem lehet jelezni' }, 403);
      if (!(req.headers.get('Content-Type') || '').startsWith('application/json') || +(req.headers.get('Content-Length') || 0) > 300) return ki({ hiba: 'rossz kérés' }, 400);
      let b; try { b = JSON.parse((await req.text()).slice(0, 300)); } catch { return ki({ hiba: 'rossz kérés' }, 400); }
      const t = Array.isArray(b?.t) ? [...new Set(b.t)] : [];
      if (!MEGYE.includes(b?.m) || !t.length || t.length > 5 || t.some(x => !TUNET.includes(x)) || (t.includes('ok') && t.length > 1)) return ki({ hiba: 'rossz kérés' }, 400);
      const r = await elo.jelez(t, b.m, req.headers.get('CF-Connecting-IP') || '');
      return ki(r, r.hiba ? 429 : 200);
    }
    return ki({ hiba: 'nincs ilyen' }, 404);
  },
  async scheduled(_, env) { await env.HIREK.get(env.HIREK.idFromName('hirek')).frissit(); },
};

export class Elo extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.perc = [0, 0]; this.gyors = null;
    this.sql.exec('CREATE TABLE IF NOT EXISTS szam (ora INTEGER, megye TEXT, kod TEXT, db INTEGER NOT NULL, PRIMARY KEY (ora, megye, kod)) WITHOUT ROWID');
    this.sql.exec('CREATE TABLE IF NOT EXISTS friss (sor INTEGER PRIMARY KEY, id TEXT, t TEXT, megye TEXT, perc INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS kulcs (nap TEXT, so BLOB)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS rekesz (r INTEGER PRIMARY KEY, db INTEGER NOT NULL)');
  }
  // A címből napi véletlen kulccsal csak egy rekesz sorszáma lesz; a tünettől külön számoljuk, és naponta töröljük.
  async sok(ip) {
    const ma = new Date().toISOString().slice(0, 10); let k = this.sql.exec('SELECT nap, so FROM kulcs').toArray()[0];
    if (!k || k.nap !== ma) { this.kulcsTorles(); k = { nap: ma, so: crypto.getRandomValues(new Uint8Array(32)) }; this.sql.exec('INSERT INTO kulcs VALUES (?, ?)', ma, k.so); }
    const v = new TextEncoder().encode(halozat(ip)), b = new Uint8Array(32 + v.length); b.set(new Uint8Array(k.so)); b.set(v, 32);
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', b)), r = (h[0] << 8 | h[1]) % REKESZ;
    if ((this.sql.exec('SELECT db FROM rekesz WHERE r = ?', r).toArray()[0]?.db || 0) >= IP_NAPI) return true;
    this.sql.exec('INSERT INTO rekesz VALUES (?, 1) ON CONFLICT DO UPDATE SET db = db + 1', r); return false;
  }
  kulcsTorles() { this.sql.exec('DELETE FROM kulcs'); this.sql.exec('DELETE FROM rekesz'); }
  // óránként takarít, amíg van mit; ha csak régi összesítés maradt, naponta
  async alarm() {
    const most = Date.now(), ma = new Date(most).toISOString().slice(0, 10), van = t => this.sql.exec(`SELECT 1 FROM ${t} LIMIT 1`).toArray().length > 0;
    this.sql.exec('DELETE FROM friss WHERE perc <= ?', Math.floor(most / 6e4) - 60);
    this.sql.exec('DELETE FROM szam WHERE ora < ?', Math.floor(most / ORA) - NAP * 90);
    if (this.sql.exec('SELECT 1 FROM kulcs WHERE nap <> ?', ma).toArray().length) this.kulcsTorles();
    this.gyors = null;
    if (van('friss') || van('kulcs')) await this.ctx.storage.setAlarm(most + ORA); else if (van('szam')) await this.ctx.storage.setAlarm(most + ORA * NAP);
  }
  async jelez(t, m, ip) {
    const most = Date.now(), p = Math.floor(most / 6e4);
    if (this.perc[0] !== p) this.perc = [p, 0];
    if (++this.perc[1] > PERC_MAX) return { hiba: 'most túl sokan jeleznek, próbáld egy perc múlva' };
    if (await this.sok(ip)) return { hiba: 'innen ma már sok jelzés jött' };
    const ora = Math.floor(most / ORA);
    for (const k of ['fo', ...(t.includes('ok') ? [] : ['beteg']), ...t]) this.sql.exec('INSERT INTO szam VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET db = db + 1', ora, m, k);
    this.sql.exec('INSERT INTO friss (id, t, megye, perc) VALUES (?, ?, ?, ?)', crypto.randomUUID().slice(0, 8), t.join(), m, p);
    this.sql.exec('DELETE FROM friss WHERE sor <= (SELECT MAX(sor) FROM friss) - 12'); this.gyors = null;
    const e = await this.ctx.storage.getAlarm(); if (e === null || e > most + ORA) await this.ctx.storage.setAlarm(most + ORA);
    return { koszi: true };
  }
  ma() {
    const most = Date.now(); if (this.gyors && most - this.gyors.ido < 5000) return this.gyors.v;
    const ora = Math.floor(most / ORA), M = {}, O = {};
    for (const r of this.sql.exec('SELECT megye, kod, SUM(db) AS db FROM szam WHERE ora > ? GROUP BY megye, kod', ora - NAP)) { (M[r.megye] ??= {})[r.kod] = r.db; O[r.kod] = (O[r.kod] || 0) + r.db; }
    const napok = Array.from({ length: 7 }, (_, i) => ({ fo: 0, beteg: 0, i }));
    for (const r of this.sql.exec("SELECT CAST((? - ora) / 24 AS INTEGER) AS d, kod, SUM(db) AS db FROM szam WHERE ora > ? AND kod IN ('fo', 'beteg') GROUP BY d, kod", ora, ora - NAP * 7)) if (napok[r.d]) napok[r.d][r.kod] = r.db;
    const megye = {}; for (const m in M) megye[m] = M[m].fo >= KUSZOB ? M[m] : { keves: 1 };
    // a friss jelzéseknél is csak ott írjuk ki a megyét, ahol már elegen vannak
    const friss = this.sql.exec('SELECT id, t, megye, perc FROM friss WHERE perc > ? ORDER BY sor DESC', Math.floor(most / 6e4) - 60).toArray().map(f => ({ id: f.id, t: f.t.split(','), m: megye[f.megye]?.keves ? null : f.megye, perc: Math.max(0, Math.floor(most / 6e4) - f.perc) }));
    const v = { ido: most, orszag: O, megye, napok: napok.reverse().map(({ fo, beteg }) => ({ fo, beteg })), friss, kuszob: KUSZOB }; this.gyors = { ido: most, v }; return v;
  }
}
