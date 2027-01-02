// Friss hírek: húszpercenként átnézi a megyei lapok, néhány országos lap és az ONI RSS-ét, és kiszűri a fertőző betegségekről szóló címeket.
// Csak a címet, a hivatkozást, a forrást és az időt tartja meg, 14 napig, az oltási híreket 120 napig. Látogatói adat nincs benne.
import { DurableObject } from 'cloudflare:workers';

const lap = (d, m) => ({ u: `https://www.${d}.hu/publicapi/hu/rss/${d}/articles`, f: `${d}.hu`, m });
export const FORRAS = [
  { u: 'https://nngyk.gov.hu/hu/?format=feed&type=rss', f: 'ONI', h: 'nngyk.gov.hu' },
  { u: 'https://nngyk.gov.hu/hu/tovabbi-hirek.html?format=feed&type=rss', f: 'ONI', h: 'nngyk.gov.hu', p: 'ONI2' },   // oltási hírek visszamenőleg is
  lap('baon', 'Bács-Kiskun'), lap('bama', 'Baranya'), lap('beol', 'Békés'), lap('boon', 'Borsod-Abaúj-Zemplén'), lap('delmagyar', 'Csongrád-Csanád'), lap('feol', 'Fejér'), lap('duol', 'Fejér'), lap('kisalfold', 'Győr-Moson-Sopron'), lap('haon', 'Hajdú-Bihar'), lap('heol', 'Heves'),
  lap('szoljon', 'Jász-Nagykun-Szolnok'), lap('kemma', 'Komárom-Esztergom'), lap('nool', 'Nógrád'), lap('sonline', 'Somogy'), lap('szon', 'Szabolcs-Szatmár-Bereg'), lap('teol', 'Tolna'), lap('vaol', 'Vas'), lap('veol', 'Veszprém'), lap('zaol', 'Zala'),
  lap('origo'), { u: 'https://telex.hu/rss', f: 'telex.hu' }, { u: 'https://hvg.hu/rss', f: 'hvg.hu' }, { u: 'https://444.hu/feed', f: '444.hu' }, { u: 'https://infostart.hu/24ora/rss/', f: 'infostart.hu' }, { u: 'https://weborvos.hu/feed', f: 'weborvos.hu' }, { u: 'https://nepszava.hu/feed', f: 'nepszava.hu' },
];
const NAP = 864e5, KOR = 14 * NAP, OLTKOR = 120 * NAP;
// állatbetegség, külföld, tőzsde és hasonlók nem ide valók
const NEM = /mad[áa]rinfluenz|sert[ée]s|k[öo]r[öo]mf[áa]j|baromfi|pulyka|kacsa|\bliba|ty[úu]k|[áa]llatj[áa]rv|szarvasmarh|juh|kuty|macsk|veszetts|[áa]llatorvos|\bHIV\b|szabadalm|r[ée]szv[ée]ny|t[őo]zsd|kiber|hacker|zsarol[óo]v[íi]rus|v[íi]rusirt|v[íi]rusvide|amerika|\bUSA\b|k[íi]na\b|k[íi]nai|brit|angli|afrik|kong[óo]|indi[aá]|orosz|ukr[áa]n|n[ée]metorsz|spanyol|olasz|franci|lengyel|london|horoszk/i;
const NEMUT = /\/(nagyvilag|kulfold|vilag|sport|bulvar|gasztro|horoszkop|eletmod|tv|filmklub)[\/-]/;
// a címben szereplő település vagy kórház megyéje; a többértelmű neveket (Gyula, Mór, Baja) csak ragozva vesszük figyelembe
const HELY = Object.entries({
  'Budapest': 'budapest|budapesti|budapesten|bajcsy|semmelweis egyetem|szent imre kórház|szent lászló kórház|honvédkórház|uzsoki|heim pál|péterfy|jahn ferenc',
  'Pest': 'váci|vácott|vácon|cegléd|ceglédi|cegléden|kistarcsa|kistarcsai|kistarcsán|gödöllő|gödöllői|gödöllőn|érdi|érden',
  'Bács-Kiskun': 'kecskemét|kecskeméti|kecskeméten|bajai|baján|kalocsa|kalocsai|kalocsán|kiskunhalas|kiskunhalasi|kiskunhalason|kiskunfélegyháza|kiskunfélegyházi|kiskunfélegyházán',
  'Baranya': 'pécs|pécsi|pécsett|pécsen|mohács|mohácsi|mohácson|siklós|siklósi|siklóson|szigetvár|szigetvári|szigetváron|komlói|komlón',
  'Békés': 'békéscsaba|békéscsabai|békéscsabán|gyulai|gyulán|orosháza|orosházi|orosházán|szarvasi|szarvason',
  'Borsod-Abaúj-Zemplén': 'miskolc|miskolci|miskolcon|ózd|ózdi|ózdon|kazincbarcika|kazincbarcikai|kazincbarcikán|sátoraljaújhely|sátoraljaújhelyi|sátoraljaújhelyen|edelényi|edelényben',
  'Csongrád-Csanád': 'szeged|szegedi|szegeden|hódmezővásárhely|hódmezővásárhelyi|hódmezővásárhelyen|szentesi|szentesen|makói|makón',
  'Fejér': 'székesfehérvár|székesfehérvári|székesfehérváron|fehérvári|fehérváron|dunaújváros|dunaújvárosi|dunaújvárosban|móri|móron',
  'Győr-Moson-Sopron': 'győr|győri|győrben|győrött|sopron|soproni|sopronban|mosonmagyaróvár|mosonmagyaróvári|mosonmagyaróváron|kapuvár|kapuvári|kapuváron|csorna|csornai|csornán',
  'Hajdú-Bihar': 'debrecen|debreceni|debrecenben|berettyóújfalu|berettyóújfalui|berettyóújfaluban|hajdúböszörmény|hajdúböszörményi|kenézy',
  'Heves': 'egri|egerben|gyöngyös|gyöngyösi|gyöngyösön|hatvani|hatvanban',
  'Jász-Nagykun-Szolnok': 'szolnok|szolnoki|szolnokon|karcag|karcagi|karcagon|jászberény|jászberényi|jászberényben|mezőtúr|mezőtúri|mezőtúron',
  'Komárom-Esztergom': 'tatabánya|tatabányai|tatabányán|esztergom|esztergomi|esztergomban|oroszlány|oroszlányi|oroszlányban|kisbéri|kisbéren',
  'Nógrád': 'salgótarján|salgótarjáni|salgótarjánban|balassagyarmat|balassagyarmati|balassagyarmaton|pásztói|pásztón',
  'Somogy': 'kaposvár|kaposvári|kaposváron|siófok|siófoki|siófokon|nagyatád|nagyatádi|nagyatádon|marcaliban',
  'Szabolcs-Szatmár-Bereg': 'nyíregyháza|nyíregyházi|nyíregyházán|kisvárda|kisvárdai|kisvárdán|mátészalka|mátészalkai|mátészalkán|fehérgyarmat|fehérgyarmati|fehérgyarmaton',
  'Tolna': 'szekszárd|szekszárdi|szekszárdon|dombóvár|dombóvári|dombóváron|bonyhád|bonyhádi|bonyhádon|paksi|pakson',
  'Vas': 'szombathely|szombathelyi|szombathelyen|sárvár|sárvári|sárváron|celldömölk|celldömölki|celldömölkön|körmend|körmendi|körmenden|szentgotthárd|szentgotthárdi|szentgotthárdon',
  'Veszprém': 'veszprém|veszprémi|veszprémben|ajkai|ajkán|pápai kórház|pápán|tapolca|tapolcai|tapolcán|zirci|zircen|balatonfüred|balatonfüredi|balatonfüreden',
  'Zala': 'zalaegerszeg|zalaegerszegi|zalaegerszegen|nagykanizsa|nagykanizsai|nagykanizsán|keszthely|keszthelyi|keszthelyen',
}).map(([m, n]) => [m, new RegExp(`(^|[^\\p{L}])(${n})(?=[^\\p{L}]|$)`, 'iu')]);
export const hely = c => { const t = HELY.filter(h => h[1].test(c)); return t.length === 1 ? t[0][0] : null; };
const FAJTA = [
  ['fel', /felold.*l[áa]togat|l[áa]togat.*(felold|megsz[űu]n)|[úu]jra l[áa]togathat|enyh[íi]t.*l[áa]togat/i],
  ['til', /l[áa]togat[áa]si (tilal|korl[áa]toz|stop|rend)|l[áa]togat[áa]st? .{0,20}(tilt|korl[áa]toz|felf[üu]ggeszt)|nem l[áa]togathat/i],
  ['olt', /(^|[^\p{L}])(v[ée]d[őo]|influenza|covid|kanyar[óo]|eml[ée]keztet[őo]|hpv|gyermek)?-?olt([áa]s|[óo]anyag|[óo]pont|akoz|atlan)|(^|[^\p{L}])([áa]t|be)olt(ott|at)|vakcin/iu],
  ['has', /norov[íi]rus|[ck]alic[íi]v|rotav[íi]rus|hasmen|gyomorfert|szalmonell|[ée]telm[ée]rgez|[ée]telfert/i],
  ['leg', /influenz|covid|koronav[íi]rus|sars|l[ée]g[úu]ti|\bRSV\b|megf[áa]z[áa]s|t[üu]d[őo]gyullad|n[áa]tha|szam[áa]rk[öo]h|szennyv[íi]z.*v[íi]rus|v[íi]rus.*szennyv[íi]z/i],
  ['mas', /kanyaró|meningoco|agyh[áa]rty|hepatitis|b[áa]r[áa]nyhiml|skarl[áa]t|dift[ée]ri|t[íi]fusz|legionell|mpox|majomhiml|(^|[^\p{L}])rüh(es|ess|e|ö|atk|[^\p{L}]|$)|tetanus|n[íi]lusi|(fert[őo]z|j[áa]rv[áa]ny).*(k[óo]rh[áa]z|iskol|[óo]vod|n[ée]peg[ée]szs|tisztif|beteg)|(k[óo]rh[áa]z|iskol|[óo]vod|n[ée]peg[ée]szs|tisztif).*(fert[őo]z|j[áa]rv[áa]ny)/iu],
];
export const fajta = c => NEM.test(c) ? null : FAJTA.find(f => f[1].test(c))?.[0] || null;
const tiszta = s => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => { const k = parseInt(n, x ? 16 : 10); return k > 0 && k < 1114112 ? String.fromCodePoint(k) : ''; })
  .replace(/&(quot|apos|lt|gt|nbsp|amp);/g, (_, n) => ({ quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', amp: '&' })[n]).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
export function tetelek(xml, F, most) {
  const ki = [], mezo = (b, n) => tiszta(b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`))?.[1]);
  for (const [b] of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
    const c = mezo(b, 'title').slice(0, 180), k = fajta(c); if (!k) continue;
    let u; try { u = new URL(mezo(b, 'link')); } catch { continue; }
    const h = F.h || F.f; if (u.protocol === 'http:') u.protocol = 'https:'; if (u.protocol !== 'https:' || (u.hostname !== h && u.hostname !== 'www.' + h) || NEMUT.test(u.pathname)) continue;
    const t = Date.parse(mezo(b, 'pubDate')); if (!(t > most - (k === 'olt' ? OLTKOR : KOR)) || t > most + 36e5) continue;
    u.search = ''; u.hash = ''; ki.push({ k, c, u: u.href, f: F.f, m: F.m || null, t: Math.min(t, most) });
  }
  return ki;
}

export class Hirek extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS hir (u TEXT PRIMARY KEY, k TEXT, c TEXT, f TEXT, m TEXT, t INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS kor (id INTEGER PRIMARY KEY, ido INTEGER, jo INTEGER, hiba TEXT)');
  }
  async frissit() {
    const most = Date.now(), hiba = [], jok = new Set(); let jo = 0; this.sql.exec('INSERT OR REPLACE INTO kor VALUES (2, ?, 0, ?)', most, '');
    const egy = async F => {
      try {
        const r = await fetch(this.env.PROBA ? `${this.env.PROBA}/${F.p || F.f}` : F.u, { headers: { 'User-Agent': 'mifertozlema.hu hirfigyelo (+https://mifertozlema.hu)', Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.5' }, signal: AbortSignal.timeout(15000) });
        const x = await r.text(); if (!r.ok || !x.includes('<item')) throw new Error(r.status);
        for (const q of tetelek(x, F, most)) this.sql.exec('INSERT INTO hir VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET c = excluded.c, k = excluded.k WHERE c <> excluded.c OR k <> excluded.k', q.u, q.k, q.c, q.f, q.m, q.t);
        jok.add(F.f);
      } catch (e) { hiba.push(`${F.f}: ${String(e.message || e.name).slice(0, 40)}`); }
    };
    for (let i = 0; i < FORRAS.length; i += 5) await Promise.all(FORRAS.slice(i, i + 5).map(egy));
    jo = jok.size;   // egy lapnak több hírfolyama is lehet, egyszer számoljuk
    this.sql.exec("DELETE FROM hir WHERE t < ? AND (k <> 'olt' OR t < ?)", most - KOR, most - OLTKOR);
    if (jo) this.sql.exec('INSERT OR REPLACE INTO kor VALUES (1, ?, ?, ?)', most, jo, hiba.join('; '));
    return { jo, hiba };
  }
  lista() {
    const e = this.sql.exec('SELECT ido, jo, hiba FROM kor WHERE id = 1').toArray()[0], L = new Map(), p = this.sql.exec('SELECT ido FROM kor WHERE id = 2').toArray()[0]?.ido || 0;
    // ha az időzítő kimarad, egy látogató is elindítja az átnézést, legfeljebb háromnegyed óránként
    if (Date.now() - p > 27e5) this.ctx.waitUntil(this.frissit());
    // ugyanaz a cikk sok megyei lapban megjelenik: ezeket összevonjuk, és nem kötjük egy megyéhez
    for (const r of this.sql.exec('SELECT u, k, c, f, m, t FROM hir ORDER BY t DESC LIMIT 400')) {
      // a szabályok javítása a már eltett címekre is érvényes
      const k = fajta(r.c); if (!k || NEMUT.test(new URL(r.u).pathname)) continue; r.k = k; r.m = hely(r.c) || (r.u.includes('/helyi') ? r.m : null);
      const n = r.c.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim(), v = L.get(n);
      if (v) { v.lap.add(r.f); v.n = v.lap.size; if (v.m !== r.m) v.m = null; } else { const q = { ...r, n: 1 }; Object.defineProperty(q, 'lap', { value: new Set([r.f]) }); L.set(n, q); }   // n: hány különböző lap írt róla
    }
    return { ido: e?.ido || 0, jo: e?.jo || 0, ossz: new Set(FORRAS.map(F => F.f)).size, hiba: e?.hiba || '', hir: [...L.values()].filter(h => h.k !== 'olt' && h.t > Date.now() - KOR).slice(0, 40), olt: [...L.values()].filter(h => h.k === 'olt').slice(0, 8) };
  }
}
