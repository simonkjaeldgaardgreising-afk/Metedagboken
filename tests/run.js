#!/usr/bin/env node
// Automatiska tester för Metedagboken. Kör: node tests/run.js  (kräver Playwright med Chromium)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const { setup, createDrive, PNG, wxOpts } = require('./mock');
const { fixtures } = require('./fixtures');
const { ALL: HEADERS } = require('../tools/headers');   // samma skydd (CSP) som på metedagboken.se

// MDB_ROOT=dist kör testerna mot det byggda (minifierade) i stället för källkoden
const ROOT = process.env.MDB_ROOT ? path.resolve(__dirname, '..', process.env.MDB_ROOT) : path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const FIX = path.join(os.tmpdir(), 'metedagboken-fixtures.json');
fs.writeFileSync(FIX, JSON.stringify(fixtures()));

const served = [];   // filer som testservern skickat (inte 304)
/* Liten JPEG med valfri EXIF (tagningstid och GPS), och en zip utan komprimering, för "Hitta saknade pass". */
const JPG = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCnRRRXGZH/2Q==', 'base64');
/* Låtsas-RAW (TIFF-baserad som NEF/ARW): orientering, EXIF-tid, GPS och en inbyggd JPEG-förhandsbild */
function rawTiff(date, lat, lon, jpeg, orient = 1) {
  const b = Buffer.alloc(256); b.write('II', 0); b.writeUInt16LE(42, 2); b.writeUInt32LE(8, 4);
  const ent = (p, tag, type, n, v) => { b.writeUInt16LE(tag, p); b.writeUInt16LE(type, p + 2); b.writeUInt32LE(n, p + 4); if (typeof v === 'string') b.write(v, p + 8, 'latin1'); else if (type === 3 && n === 1) b.writeUInt16LE(v, p + 8); else b.writeUInt32LE(v, p + 8); };
  b.writeUInt16LE(5, 8);
  ent(10, 0x112, 3, 1, orient); ent(22, 0x201, 4, 1, 256); ent(34, 0x202, 4, 1, jpeg.length); ent(46, 0x8769, 4, 1, 74); ent(58, 0x8825, 4, 1, 112); b.writeUInt32LE(0, 70);
  b.writeUInt16LE(1, 74); ent(76, 0x9003, 2, 20, 92); b.writeUInt32LE(0, 88); b.write(date.replace(/-/g, ':').replace('T', ' ') + ':00\0', 92, 'latin1');
  b.writeUInt16LE(4, 112); ent(114, 1, 2, 2, 'N\0'); ent(126, 2, 5, 3, 166); ent(138, 3, 2, 2, 'E\0'); ent(150, 4, 5, 3, 190); b.writeUInt32LE(0, 162);
  const rat = (at, v) => { const d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 1000); [[d, 1], [m, 1], [s, 1000]].forEach(([n, q], i) => { b.writeUInt32LE(n, at + i * 8); b.writeUInt32LE(q, at + i * 8 + 4); }); };
  rat(166, lat); rat(190, lon);
  return Buffer.concat([b, jpeg]);
}
function jpgExif(date, lat, lon) {
  if (!date) return JPG;
  const ents = [[0x8769, 4, 1, 0]]; if (lat != null) ents.push([0x8825, 4, 1, 0]);
  const b = Buffer.alloc(400); let o = 0; b.write('II', 0); b.writeUInt16LE(42, 2); b.writeUInt32LE(8, 4);
  const ifd = (at, list) => { b.writeUInt16LE(list.length, at); list.forEach((e, i) => { const p = at + 2 + i * 12; b.writeUInt16LE(e[0], p); b.writeUInt16LE(e[1], p + 2); b.writeUInt32LE(e[2], p + 4); if (typeof e[3] === 'string') b.write(e[3], p + 8, 'latin1'); else b.writeUInt32LE(e[3], p + 8); }); b.writeUInt32LE(0, at + 2 + list.length * 12); return at + 6 + list.length * 12; };
  const exifAt = 8 + 6 + ents.length * 12; ents[0][3] = exifAt; const dateAt = exifAt + 18;
  let gpsAt = dateAt + 20; if (lat != null) ents[1][3] = gpsAt;
  ifd(8, ents); ifd(exifAt, [[0x9003, 2, 20, dateAt]]); b.write(date.replace(/-/g, ':').replace('T', ' ') + ':00\0', dateAt, 'latin1');
  o = gpsAt + 6 + 4 * 12;
  if (lat != null) { const rat = v => { const at = o; const d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 1000); [[d, 1], [m, 1], [s, 1000]].forEach(([n, q], i) => { b.writeUInt32LE(n, at + i * 8); b.writeUInt32LE(q, at + i * 8 + 4); }); o += 24; return at; };
    const la = rat(lat), lo = rat(lon); ifd(gpsAt, [[1, 2, 2, 'N\0'], [2, 5, 3, la], [3, 2, 2, 'E\0'], [4, 5, 3, lo]]); }
  const tiff = b.subarray(0, Math.max(o, gpsAt)); const app1 = Buffer.concat([Buffer.from([0xFF, 0xE1, 0, 0]), Buffer.from('Exif\0\0', 'latin1'), tiff]); app1.writeUInt16BE(app1.length - 2, 2);
  return Buffer.concat([JPG.subarray(0, 2), app1, JPG.subarray(2)]);
}
/* Liten TIFF (little endian) där IFD0 har de givna fälten: [tagg, typ, antal, tal eller Buffer] */
function mkTiff(ents) {
  const n = ents.length, head = Buffer.alloc(8 + 2 + n * 12 + 4); head.write('II', 0); head.writeUInt16LE(42, 2); head.writeUInt32LE(8, 4); head.writeUInt16LE(n, 8);
  const data = []; let at = head.length;
  ents.forEach(([tag, type, cnt, v], i) => { const p = 10 + i * 12; head.writeUInt16LE(tag, p); head.writeUInt16LE(type, p + 2); head.writeUInt32LE(cnt, p + 4);
    if (Buffer.isBuffer(v)) { if (v.length <= 4) v.copy(head, p + 8); else { head.writeUInt32LE(at, p + 8); data.push(v); at += v.length; } } else if (type === 3) head.writeUInt16LE(v, p + 8); else head.writeUInt32LE(v, p + 8); });
  return Buffer.concat([head, ...data]);
}
const exifDate = d => Buffer.from(d.replace(/-/g, ':').replace('T', ' ') + ':00\0', 'latin1');
const gpsRat = v => { const b = Buffer.alloc(24), d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 1000); [[d, 1], [m, 1], [s, 1000]].forEach(([n, q], i) => { b.writeUInt32LE(n, i * 8); b.writeUInt32LE(q, i * 8 + 4); }); return b; };
const box = (type, ...parts) => { const body = Buffer.concat(parts), h = Buffer.alloc(8); h.writeUInt32BE(8 + body.length, 0); h.write(type, 4, 'latin1'); return Buffer.concat([h, body]); };
const hex = h => Buffer.from(h, 'hex');
/* Låtsas-CR3: ftyp crx, moov med Canons metadata-uuid (CMT1 orientering, CMT2 EXIF-tid, CMT4 GPS) och förhandsbilden PRVW */
function cr3File(date, lat, lon, jpeg, orient = 1) {
  const cmt1 = mkTiff([[0x112, 3, 1, orient]]), cmt2 = mkTiff([[0x9003, 2, 20, exifDate(date)]]);
  const cmt4 = mkTiff([[1, 2, 2, Buffer.from('N\0')], [2, 5, 3, gpsRat(lat)], [3, 2, 2, Buffer.from('E\0')], [4, 5, 3, gpsRat(lon)]]);
  const prvwHead = Buffer.alloc(12); prvwHead.writeUInt16BE(40, 4); prvwHead.writeUInt16BE(20, 6); prvwHead.writeUInt32BE(jpeg.length, 8);
  return Buffer.concat([box('ftyp', Buffer.from('crx \0\0\0\x01crx isom', 'latin1')),
    box('moov', box('uuid', hex('85c0b687820f11e08111f4ce462b6a48'), box('CNCV', Buffer.from('CanonCR3_001/00.09.00/00.00.00')), box('CMT1', cmt1), box('CMT2', cmt2), box('CMT3', Buffer.alloc(8)), box('CMT4', cmt4))),
    box('uuid', hex('eaf42b5e1c984b88b9fbb7dc406e4d16'), Buffer.alloc(8), box('PRVW', prvwHead, jpeg)), box('mdat', Buffer.alloc(16))]);
}
/* Låtsas-HEIC: meta med iinf (hvc1 + Exif) och iloc som pekar in i mdat */
function heicFile(date, lat, lon) {
  const j = jpgExif(date, lat, lon), tiff = j.subarray(12, 4 + j.readUInt16BE(4)), exif = Buffer.concat([Buffer.from([0, 0, 0, 6]), Buffer.from('Exif\0\0', 'latin1'), tiff]), img = Buffer.alloc(32);
  const infe = (id, t) => { const b = Buffer.alloc(13); b.writeUInt8(2, 0); b.writeUInt16BE(id, 4); b.write(t, 8, 'latin1'); return box('infe', b); };
  const iinf = box('iinf', Buffer.from([0, 0, 0, 0, 0, 2]), infe(1, 'hvc1'), infe(2, 'Exif'));
  const mk = (o1, o2) => { const b = Buffer.alloc(4 + 2 + 2 + 2 * 14); b.writeUInt8(0x44, 4); b.writeUInt8(0, 5); b.writeUInt16BE(2, 6); let p = 8;
    for (const [id, off, len] of [[1, o1, img.length], [2, o2, exif.length]]) { b.writeUInt16BE(id, p); b.writeUInt16BE(0, p + 2); b.writeUInt16BE(1, p + 4); b.writeUInt32BE(off, p + 6); b.writeUInt32BE(len, p + 10); p += 14; } return box('iloc', b); };
  const ftyp = box('ftyp', Buffer.from('heic\0\0\0\0mif1heic', 'latin1')), metaLen = box('meta', Buffer.alloc(4), box('hdlr', Buffer.alloc(25)), iinf, mk(0, 0)).length;
  const base = ftyp.length + metaLen + 8;
  return Buffer.concat([ftyp, box('meta', Buffer.alloc(4), box('hdlr', Buffer.alloc(25)), iinf, mk(base, base + img.length)), box('mdat', img, exif)]);
}
function zipStored(files) {
  const parts = [], cen = []; let off = 0;
  for (const [name, data] of files) { const n = Buffer.from(name); const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    parts.push(h, n, data); const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42); cen.push(c, n); off += 30 + n.length + data.length; }
  const cd = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, e]);
}

let pass = 0, fail = 0; const failures = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✓ ' + name); } else { fail++; failures.push(name); console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info) : '')); } }

function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
      const tag = '"' + require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex') + '"';
      if (q.headers['if-none-match'] === tag) { r.writeHead(304, { ETag: tag }); return r.end(); }
      served.push(p); r.writeHead(200, { ...HEADERS, ETag: tag, 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, 'localhost', () => res(srv));
  });
}

/* I januari öppnas annars rutan för årets mål mitt i testet (den har ett eget test med ställd klocka) */
const noGoalAsk = ctx => ctx.addInitScript(() => { if (!localStorage.getItem('fd_goalask')) localStorage.setItem('fd_goalask', String(new Date().getFullYear())); });
async function newApp(browser, base, drive, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1200, height: 850 }, colorScheme: 'dark', ...(opts.ctx || {}) });
  await setup(ctx, drive || createDrive(), { welcome: opts.welcome });
  const page = await ctx.newPage(); page.errors = [];
  ctx.on('console', m => { if (/Content Security Policy/.test(m.text())) { page.errors.push('CSP: ' + m.text().slice(0, 300)); console.log('  CSP', m.text().slice(0, 300)); } }); if (process.env.DBG) page.on('console', m => console.log('KONSOL', m.text()));
  page.on('pageerror', e => page.errors.push(e.message + (process.env.DBG ? ' @ ' + (e.stack || '').split('\n').slice(0, 3).join(' | ') : '')));
  if (opts.google !== false) await page.addInitScript(() => localStorage.setItem('fd_cid', 'test.apps.googleusercontent.com'));
  await noGoalAsk(ctx);
  await page.goto(base + '/index.html'); await page.waitForTimeout(400);
  if (opts.welcome !== true && await page.$('#welcome[open]')) await page.click('#wClose');
  if (opts.import !== false) { await tab(page, 'sync'); await page.setInputFiles('#importFile', FIX); await page.waitForTimeout(900); }
  return { ctx, page };
}
const W = ms => new Promise(r => setTimeout(r, ms));
/* Nytt pass i efterhand: i mobilen frågar plusknappen först (live eller efterhand) */
const nyttPass = async page => { await page.click('#newBtn'); if (await page.isVisible('#plusNew')) await page.click('#plusNew'); };
/* Flik: i mobilen ligger de flesta under Mer i menyn längst ner */
const tab = async (page, t) => { const s = `nav.tabs [data-tab=${t}]`; if (!(await page.isVisible(s))) await page.click('#tabMore'); await page.click(s); };
const idbAll = (page, store) => page.evaluate(st => new Promise(res => { const r = indexedDB.open('fiskedagbok'); r.onsuccess = () => { const q = r.result.transaction(st).objectStore(st).getAll(); q.onsuccess = () => res(q.result.map(x => x.blob ? { id: x.id, size: x.blob.size } : x)); }; }), store);

const scenarios = {
  async 'Jultema i december'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const on = () => page.evaluate(() => document.documentElement.classList.contains('jul'));
    await page.evaluate(() => { localStorage.setItem('fd_juldate', '2026-12-31'); }); await page.reload(); await W(400);
    check('på nyårsafton', await on() && await page.isVisible('.julgir') && (await page.textContent('.tagline')).includes('nytt'));
    await page.evaluate(() => { localStorage.setItem('fd_juldate', '2026-12-10'); }); await page.reload(); await W(400);
    check('god jul före annandagen', (await page.textContent('.tagline')).includes('God jul'));
    await tab(page, 'installn'); await page.uncheck('#pJul'); await W(100);
    check('kan stängas av', !(await on()) && (await page.textContent('.tagline')).startsWith('Loggboken'));
    await page.check('#pJul');
    await page.evaluate(() => { localStorage.setItem('fd_juldate', '2027-01-01'); }); await page.reload(); await W(400);
    check('borta 1 januari', !(await on()) && !(await page.isVisible('.julgir')) && (await page.textContent('.tagline')).startsWith('Loggboken'));
    await page.evaluate(() => { localStorage.setItem('fd_juldate', '2026-12-10'); }); await page.reload(); await W(400);
    { const { ctx: m, page: mp } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } }); await mp.evaluate(() => localStorage.setItem('fd_juldate', '2026-12-10')); await mp.reload(); await W(400);
      await nyttPass(mp); check('plusknappen i mobilen går att trycka på', await mp.isVisible('#editSheet[open], #editSheet.open, #e_water')); await m.close(); }
    await page.evaluate(() => { localStorage.setItem('fd_juldate', '2027-01-01'); }); await page.reload(); await W(400);
    await tab(page, 'installn'); check('inget val i januari', !(await page.$('#pJul')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Import och passlista'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const n = fixtures().passes.length;
    check('alla testpass importerades', (await page.textContent('#totals')).startsWith(String(n)), await page.textContent('#totals'));
    check('exempelpass ersattes', !(await page.$('.ex')) || !(await page.textContent('#list')).includes('exempel'));
    check('tidslinje visas', await page.$eval('#timeline', e => !e.hidden));
    check('blankpass märks', (await page.textContent('#list')).includes('Blankpass'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Passlistan visar 50 pass åt gången'(b, base) {
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    fx.passes = Array.from({ length: 130 }, (_, i) => { const d = new Date(Date.UTC(2024, 0, 1) + i * 3 * 864e5).toISOString().slice(0, 10);
      return { ...tpl, id: 'ml' + i, water: i % 2 ? 'Kyrkviken' : 'Lillsjön', spot: '', date: d, dateEnd: '', start: '18:00', end: '22:00', sample: false, photos: [], cover: '',
        catches: i === 3 ? [{ id: 'mlc', species: 'Karp', weight: 12, count: 1, length: null, time: '20:00', date: '', bait: '', notes: '' }] : [] }; });
    const F = path.join(os.tmpdir(), 'metedagboken-fixtures-manga.json'); fs.writeFileSync(F, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F); await W(900); await tab(page, 'pass'); await W(400);
    const cnt = () => page.$$eval('#list .card', e => e.length);
    check('först 50 pass', await cnt() === 50, await cnt());
    check('knappen visar hur många som är kvar', (await page.textContent('#listMore')).includes('80 kvar'), await page.textContent('#listMore'));
    // Klicka utan att scrolla: page.click rullar fram knappen, och då laddar listan 50 till av sig själv innan klicket träffar
    await page.$eval('#listMore button', b => b.click()); await W(300);
    check('Visa fler lägger till 50', await cnt() === 100, await cnt());
    await page.evaluate(() => document.querySelector('#listMore').scrollIntoView()); await W(600);
    check('fler laddas när man scrollar ner', await cnt() === 130 && !(await page.$('#listMore')), await cnt());
    await page.evaluate(() => { const c = document.querySelectorAll('#list .card')[120]; c.click(); }); await W(400);
    await page.goBack(); await W(400);
    check('listan är kvar efter att ett pass öppnats', await cnt() === 130, await cnt());
    await page.evaluate(() => scrollTo(0, 0)); await W(200);
    await page.selectOption('#fwater', 'Kyrkviken').catch(() => {}); await W(300);
    if ((await page.$$('#fwater')).length) check('nytt filter börjar om med 50', await cnt() === 50 && (await page.textContent('#listMore')).includes('15 kvar'), await cnt());
    await page.selectOption('#fwater', '').catch(() => {}); await W(300);
    await page.evaluate(() => scrollTo(0, 0));
    const tl = await page.$('#timeline'); const bb = tl && await tl.boundingBox();
    if (bb) { await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height - 3); await W(400); check('tidslinjen tar fram hela listan', await cnt() === 130, await cnt()); }
    await page.selectOption('#fcatch', 'yes'); await W(300);
    check('filter med få pass utan Visa fler', await cnt() === 1 && !(await page.$('#listMore')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Nytt pass med fångst, dag och väder'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await nyttPass(page); await page.fill('#e_water', 'Testsjön'); await page.fill('#e_spot', 'Udden');
    { const sd = await page.inputValue('#e_date'); check('slutdatum är startdatumet från början', sd && (await page.inputValue('#e_dateEnd')) === sd);
      await page.fill('#e_date', '2025-06-20'); await page.dispatchEvent('#e_date', 'change');
      check('slutdatum följer nytt startdatum', (await page.inputValue('#e_dateEnd')) === '2025-06-20'); }
    await page.fill('#e_date', '2025-07-01'); await page.fill('#e_dateEnd', '2025-07-03'); await page.dispatchEvent('#e_dateEnd', 'change');
    await page.fill('#e_date', '2025-06-30'); await page.dispatchEvent('#e_date', 'change');
    check('flerdygnspass behåller slutdatum', (await page.inputValue('#e_dateEnd')) === '2025-07-03');
    await page.fill('#e_date', '2025-07-01'); await page.dispatchEvent('#e_date', 'change');
    await page.fill('#e_lat', '56.9'); await page.fill('#e_lon', '14.8');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '21,5');
    await page.selectOption('.catchrow [data-k=cdate]', '2025-07-02'); await page.fill('.catchrow [data-k=time]', '04:10');
    await page.setInputFiles('.catchrow [data-photo-in]', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]); await W(500);
    check('två bilder på fisken', (await page.$$('.catchrow .cph')).length === 2);
    await page.click('#eSave'); await W(1000);
    for (const c of await page.$$('#list .card')) { if ((await c.innerText()).includes('21,5')) { await c.click(); break; } }
    await W(300);
    const t = await page.textContent('#viewSheet');
    check('passet visar fisken', t.includes('Karp') && t.includes('21,5'));
    check('fångstdag visas', t.includes('2 jul'));
    check('väder hämtat', !!(await page.$('#viewSheet .wxbox')));
    check('nytt PB markeras', t.includes('PB vikt'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Statistik och periodfilter'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'stats'); await W(300);
    const all = await page.$eval('.kpi b', e => +e.textContent);
    await page.selectOption('#speriod', '2024'); await W(200);
    const y = await page.$eval('.kpi b', e => +e.textContent);
    check('helår ger färre pass', y > 0 && y < all, { all, y });
    check('datumfält dolda vid helår', await page.$eval('#srange', e => e.hidden));
    await page.selectOption('#speriod', 'custom'); check('datumfält visas', await page.$eval('#srange', e => !e.hidden));
    await page.selectOption('#speriod', ''); await W(300);
    { const P = fixtures().passes.filter(p => !p.kind && !p.deleted && !p.pbOnly && !p.sample);
      const kpi = async () => page.textContent('#stats .kpis');
      const before = await kpi();
      await page.selectOption('#ssize', 'weight'); await W(200);
      check('intervallfält visas med enhet', await page.isVisible('#ssizeR') && (await page.textContent('#sunit')) === 'kg');
      await page.fill('#smin', '1000'); await W(700);
      check('inga fiskar över 1000 kg', /0 %\s*av passen gav fisk från 1\D?000 kg/.test(await kpi()) && await page.isVisible('.sznote'), (await kpi()).slice(0, 200));
      const w = P.flatMap(p => (p.catches || []).map(c => c.weight)).filter(x => x != null).sort((a, b) => a - b), mid = w[Math.floor(w.length / 2)];
      const n = P.filter(p => (p.catches || []).some(c => c.weight != null && c.weight >= mid)).length;
      await page.fill('#smin', String(mid).replace('.', ',')); await W(700);
      const k2 = await kpi();
      check('andel pass med fisk från vald vikt', k2.includes(Math.round(n / P.length * 100) + ' %'), [k2.slice(0, 160), n, P.length, mid]);
      if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT + '/storlek-dator.png' }); await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => scrollTo(0, 0)); await W(300); await page.screenshot({ path: process.env.SHOT + '/storlek-mobil.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await W(200); }
      await page.click('#szClear'); await W(400);
      check('visa alla storlekar återställer', (await kpi()) === before && !(await page.isVisible('#ssizeR'))); }
    await page.locator('.cols div[data-tip] >> nth=0').scrollIntoViewIfNeeded(); await W(300);
    await page.hover('.cols div[data-tip] >> nth=0'); await W(200);
    const tp = await page.textContent('.tipbox');
    check('musen över en stapel visar siffrorna', !(await page.$eval('.tipbox', e => e.hidden)) && /fisk(ar)? på \d+ pass/.test(tp), tp);
    await page.locator('.factor .frow[data-tip] >> nth=0').scrollIntoViewIfNeeded(); await W(300);
    await page.hover('.factor .frow[data-tip] >> nth=0'); await W(200);
    const tf = await page.textContent('.tipbox');
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/tip-dator.png' });
    check('rad i Vad ger fisk visar antal pass och fiskar', /\d+ av \d+ pass gav/.test(tf) && /per pass/.test(tf), tf);
    await page.mouse.move(2, 2); await W(200);
    check('rutan försvinner när musen går därifrån', await page.$eval('.tipbox', e => e.hidden));
    await page.locator('.cols div[data-tip] >> nth=1').scrollIntoViewIfNeeded(); await W(300);
    await page.click('.cols div[data-tip] >> nth=1'); await W(200); check('tryck visar siffrorna', !(await page.$eval('.tipbox', e => e.hidden)));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.locator('.cols div[data-tip] >> nth=2').scrollIntoViewIfNeeded(); await W(300); await page.click('.cols div[data-tip] >> nth=2'); await W(200); await page.screenshot({ path: process.env.SHOT + '/tip-mobil.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await W(200); }
    await page.mouse.click(5, 300); await W(200); check('tryck utanför stänger', await page.$eval('.tipbox', e => e.hidden));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Importera vatten från Google Maps'(b, base) {
    const { ctx, page } = await newApp(b, base);
    let geoN = 0; await ctx.route(/geocoding-api\.open-meteo\.com/, r => { geoN++; return r.fulfill({ json: { results: [
      { name: 'Bysjön', feature_code: 'PPL', latitude: 59.1, longitude: 15.1, admin1: 'Örebro', country_code: 'SE' },
      { name: 'Bysjön', feature_code: 'LK', latitude: 57.25, longitude: 14.75, admin2: 'Vetlanda', admin1: 'Jönköping', country_code: 'SE' } ] } }) });
    const csv = 'Title,Note,URL,Tags,Comment\n,,,,\n"Karpdammen",Bra nattfiske,https://www.google.com/maps/place/Karpdammen/@57.5,14.0,15z/data=!3m1!4b1!4m6!3m5!1s0x0:0x1!8m2!3d57.512345!4d14.054321,,\nBysjön,,https://www.google.com/maps/place/Bysj%C3%B6n/data=!4m2!3m1!1s0x465:0x9,,\nTestsjön,,https://www.google.com/maps/search/57.7,11.9,,\n';
    const gj = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [13.5, 56.25] }, properties: { location: { name: 'Gäddviken', address: 'Skåne' }, google_maps_url: 'x' } }] });
    const rev = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [12, 58] }, properties: { location: { name: 'Pizzerian' } } }] });
    await tab(page, 'vatten'); await page.click('#wImport'); await W(200);
    check('instruktion för Google Takeout', (await page.textContent('#wiBody')).includes('takeout.google.com'));
    await page.setInputFiles('#wiFile', { name: 'takeout-123.zip', mimeType: 'application/zip', buffer: zipStored([['Takeout/Sparat/Karpvatten.csv', Buffer.from(csv)], ['Takeout/Maps (dina platser)/Sparade platser.json', Buffer.from(gj)], ['Takeout/Maps (dina platser)/Recensioner.json', Buffer.from(rev)]]) });
    await W(1200);
    const txt = await page.textContent('#wiBody');
    check('listorna läses ur zip-filen', txt.includes('Karpvatten') && txt.includes('Sparade platser') && !txt.includes('Pizzerian'), txt.slice(0, 500));
    check('koordinater ur länken', txt.includes('57.51235') && txt.includes('56.25'), txt.slice(0, 600));
    check('befintligt vatten skapas inte', await page.isDisabled('.wirow:has([data-winame][value="Testsjön"]) [data-wion]') && txt.includes('Finns redan'));
    const o = await page.$$eval('.wirow:has([data-winame][value="Bysjön"]) [data-wigeo] option', l => l.map(x => x.textContent));
    check('bara ikryssade platser utan position söks', geoN === 1, geoN);
    check('sökförslag för plats utan koordinater, sjö först', o[0] === 'Utan position' && o[1].startsWith('Bysjön, sjö, Vetlanda'), o);
    await page.selectOption('.wirow:has([data-winame][value="Bysjön"]) [data-wigeo]', '0'); await W(200);
    check('vald sökträff märks', (await page.textContent('.wirow:has([data-winame][value="Bysjön"])')).includes('kontrollera'));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/wimport-m.png' }); await page.setViewportSize({ width: 1200, height: 850 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/wimport-d.png' }); }
    check('knappen räknar vattnen', (await page.textContent('#wiSave')).includes('3 vatten'), await page.textContent('#wiSave'));
    await page.click('#wiSave'); await W(600);
    const wi = (await idbAll(page, 'passes')).filter(x => x.kind === 'waterinfo' && x.src === 'import');
    check('vatten sparas med position', wi.length === 3 && wi.find(x => x.water === 'Karpdammen').lat === 57.512345 && wi.find(x => x.water === 'Bysjön').lat === 57.25, wi);
    check('inget nytt Testsjön', !wi.some(x => x.water === 'Testsjön'));
    check('vattnen syns under Vattendrag', await page.isVisible('#waterTable tr[data-w="Karpdammen"]') && (await page.textContent('#waterTable tr[data-w="Karpdammen"]')).includes('Ändra'));
    await page.click('#wImport'); await page.setInputFiles('#wiFile', { name: 'lista.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) }); await W(800);
    check('importerat vatten skapas inte igen', await page.isDisabled('.wirow:has([data-winame][value="Karpdammen"]) [data-wion]'));
    await page.click('#wiClose');
    await page.click('#waterTable tr[data-w="Karpdammen"] td:first-child'); await W(400);
    check('vattenvyn öppnas utan pass', (await page.textContent('#viewSheet h2')) === 'Karpdammen');
    await page.click('#viewSheet [data-close]'); await W(300);
    await nyttPass(page); await page.fill('#e_water', 'Karpdammen'); await page.dispatchEvent('#e_water', 'change'); await W(300);
    check('nytt pass får vattnets position', (await page.inputValue('#e_lat')).startsWith('57.51'), await page.inputValue('#e_lat'));
    page.on('dialog', d => d.accept()); await page.click('#editSheet [data-close]'); await W(400);
    await tab(page, 'vatten'); await page.click('#wNew'); await W(200);
    await page.fill('#nwName', 'testsjön'); await W(100);
    check('nytt vatten: namnet finns redan', await page.isDisabled('#nwSave') && (await page.textContent('#nwMsg')).includes('Testsjön finns redan'));
    await page.fill('#nwName', 'Gölen'); await page.click('#nwPos'); await W(400);
    await page.fill('#posIn', '58.1, 15.2'); await page.click('#posUse'); await page.click('#posSave'); await W(200);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/nyttvatten.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    await page.click('#nwSave'); await W(600);
    check('nytt vatten öppnas', (await page.textContent('#viewSheet h2')) === 'Gölen');
    const g = (await idbAll(page, 'passes')).find(x => x.kind === 'waterinfo' && x.water === 'Gölen');
    check('nytt vatten sparas med plats', g && g.lat === 58.1 && g.lon === 15.2, g);
    await page.click('#wvNewSwim'); await W(400); await page.fill('#sw_name', 'Bryggan'); await page.click('#eSave'); await W(600);
    check('swim i det nya vattnet', (await idbAll(page, 'passes')).some(x => x.kind === 'swim' && x.water === 'Gölen' && x.name === 'Bryggan'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Översiktskarta och miljöbilder'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(async () => { for (const p of passes.filter(p => p.water === 'Testsjön')) { p.lat = 56.9; p.lon = 14.8; await put('passes', p) } refresh() });
    await tab(page, 'vatten'); await W(400);
    check('översiktskartan visas', await page.isVisible('#wOvMap'));
    const pid = await page.evaluate(() => passes.filter(p => p.water === 'Testsjön' && p.spot === 'Udden').sort((a, b) => b.date.localeCompare(a.date))[0].id);
    await page.evaluate(id => openEdit(passes.find(p => p.id === id)), pid); await W(500);
    await page.setInputFiles('#ePhotos', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]); await W(600);
    const sels = await page.$$('#photoList select[data-env]');
    check('miljöbildval under passbilderna', sels.length >= 2);
    const opts = await page.$$eval('#photoList select[data-env]', s => [...s[s.length - 1].options].map(o => o.textContent));
    check('val för vattnet och swimmet', opts.includes('🌲 Miljöbild: vattnet') && opts.some(o => o.includes('Vattnet + Udden')), opts);
    const ids = await page.$$eval('#photoList select[data-env]', s => s.slice(-2).map(x => x.dataset.env));
    await page.selectOption(`#photoList select[data-env="${ids[0]}"]`, 'Udden');
    await page.selectOption(`#photoList select[data-env="${ids[1]}"]`, '__w');
    check('vald bild markeras', (await page.$$('#photoList .ph.isenv')).length === 2);
    await page.click('#eSave'); await W(900);
    let p = (await idbAll(page, 'passes')).find(x => x.id === pid);
    check('miljöbilderna sparas', p.env && p.env[ids[0]] === 'Udden' && p.env[ids[1]] === '', p.env);
    await page.evaluate(() => { closeSheets(); setTab('vatten') }); await W(400);
    check('bild i vattenlistan', !!(await page.$('#waterTable tr[data-w="Testsjön"] img.wthumb')));
    await page.evaluate(() => openWaterView('Testsjön')); await W(600);
    check('galleriet i vattenvyn', (await page.$$('#wvEnv figure')).length === 2 && (await page.textContent('#wvEnv')).includes('Udden'));
    check('bilden på swimmets kort', (await page.$$('[data-swim="Udden"] .thumbs img')).length >= 1 && !(await page.$('[data-swim="Bryggan"] .thumbs img')));
    await page.click('#wvEnv figure'); await W(300);
    check('miljöbilden öppnas stor', !!(await page.$('.phbox #pbImg')));
    await page.goBack(); await W(300);
    await page.evaluate(id => { closeSheets(); openEdit(passes.find(p => p.id === id)) }, pid); await W(500);
    await page.selectOption(`#photoList select[data-env="${ids[1]}"]`, '-'); await page.click('#eSave'); await W(900);
    p = (await idbAll(page, 'passes')).find(x => x.id === pid);
    check('miljöbild kan tas bort', p.env && !(ids[1] in p.env) && p.env[ids[0]] === 'Udden', p.env);
    await page.evaluate(async () => { closeSheets(); const q = { id: uid(), water: 'Testsjön', spot: 'Bryggan', date: todayStr(), start: '06:00', photos: [], catches: [], events: [], live: { started: new Date().toISOString() }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; await put('passes', q); all.push(q); refresh(); openLive() }); await W(500);
    await page.setInputFiles('#liEnv', { name: 'c.png', mimeType: 'image/png', buffer: PNG }); await W(700);
    const lp = (await idbAll(page, 'passes')).find(x => x.live && x.water === 'Testsjön');
    check('live: miljöbild sparas på vattnet och swimmet', lp && lp.photos.length === 1 && lp.env[lp.photos[0]] === 'Bryggan', lp);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Hitta miljöbilder i ett vatten'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const pid = await page.evaluate(() => passes.filter(p => p.water === 'Testsjön' && p.spot === 'Udden').sort((a, b) => b.date.localeCompare(a.date))[0].id);
    const before = await page.evaluate(() => envCands('Testsjön').length);
    await page.evaluate(id => openEdit(passes.find(p => p.id === id)), pid); await W(500);
    await page.setInputFiles('#ePhotos', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }, { name: 'c.png', mimeType: 'image/png', buffer: PNG }]); await W(700);
    const ids = await page.$$eval('#photoList select[data-env]', s => s.slice(-3).map(x => x.dataset.env));
    await page.selectOption(`#photoList select[data-env="${ids[2]}"]`, '__w');
    await page.click('#eSave'); await W(900);
    await page.evaluate(() => { closeSheets(); openWaterView('Testsjön') }); await W(600);
    check('knappen visar antalet förslag', (await page.textContent('#envFind')).includes(`(${before + 2})`));
    await page.click('#envFind'); await W(500);
    check('förslagen visas', (await page.$$('#wiDlg .efcell')).length === before + 2);
    check('redan vald miljöbild föreslås inte', !(await page.$(`#wiDlg img[data-photo="${ids[2]}"]`)));
    check('Spara är avstängt utan val', await page.isDisabled('#efSave'));
    await page.click(`#wiDlg .efcell:has(img[data-photo="${ids[0]}"]) .efpick`); await W(200);
    await page.click(`#wiDlg .efcell:has(img[data-photo="${ids[1]}"]) .efpick`); await W(200);
    await page.selectOption(`#wiDlg .efcell:has(img[data-photo="${ids[1]}"]) select`, 'Udden');
    check('två valda', (await page.$$('#wiDlg .efcell.on')).length === 2 && (await page.textContent('#wiDlg .efbar')).includes('2 valda'));
    await page.click(`#wiDlg .efcell:has(img[data-photo="${ids[0]}"]) .efzoom`); await W(300);
    check('bilden kan visas stor', !!(await page.$('#wiDlg .phbox #pbImg')));
    await page.goBack(); await W(300);
    check('bakåt stänger bara bilden', await page.isVisible('#wiDlg') && !(await page.$('.phbox')));
    await page.click('#efSave'); await W(800);
    const p = (await idbAll(page, 'passes')).find(x => x.id === pid);
    check('valen sparas som miljöbilder', p.env[ids[0]] === '' && p.env[ids[1]] === 'Udden' && p.env[ids[2]] === '', p.env);
    check('galleriet visar dem', (await page.$$('#wvEnv figure')).length === 3);
    const second = await page.$eval('#wvEnv figure[data-envi="1"] img', e => e.dataset.photo);
    await page.click('#wvEnv figure[data-envi="1"]'); await W(400);
    check('knappen I listan i bildvisningen', (await page.textContent('#pbCov')).includes('☆ I listan'));
    await page.click('#pbCov'); await W(500);
    check('vald bild sparas för vattnet', (await idbAll(page, 'passes')).find(x => x.kind === 'waterinfo' && x.water === 'Testsjön')?.thumb === second && (await page.textContent('#pbCov')).includes('★ I listan'));
    check('galleriet märker bilden', await page.$eval('#wvEnv figure[data-envi="1"]', e => e.classList.contains('isthumb')));
    await page.goBack(); await W(300);
    check('vattenlistan använder vald bild', await page.evaluate(id => waterThumb('Testsjön') === id, second));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Anteckningar och tips per vatten'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(400);
    check('tom ruta med förklaring', (await page.textContent('#wvNotes')).includes('tips du fått'));
    await page.click('#wnNew'); await W(300);
    await page.click('#eSave'); await W(200);
    check('tom anteckning sparas inte', !(await idbAll(page, 'passes')).some(x => x.kind === 'wnote'));
    await page.fill('#wn_date', '2026-06-12'); await page.fill('#wn_from', 'Kalle vid bryggan');
    await page.fill('#wn_text', 'Djupt vid vassen, 4 m.\nParkera vid ladan.');
    await page.setInputFiles('#ePhotos', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]); await W(600);
    check('två bilder i formuläret', (await page.$$('#photoList .ph')).length === 2);
    check('ingen fångstknapp på bilderna', !(await page.$('#photoList [data-newfish]')));
    await page.click('#eSave'); await W(700);
    let n = (await idbAll(page, 'passes')).find(x => x.kind === 'wnote');
    check('anteckningen sparas', n && n.water === 'Testsjön' && n.from === 'Kalle vid bryggan' && n.date === '2026-06-12' && n.photos.length === 2, n);
    const ph = await idbAll(page, 'photos');
    check('bilderna sparas', n.photos.every(id => ph.some(x => x.id === id)));
    check('vattenvyn visar anteckningen', !(await page.$('#editSheet:not([hidden])')) && (await page.textContent('#wvNotes .wnote')).includes('Parkera vid ladan') && (await page.textContent('.wnfrom')) === 'Tips från Kalle vid bryggan');
    check('radbrytning behålls', (await page.$eval('.wntext', e => getComputedStyle(e).whiteSpace)) === 'pre-wrap');
    await page.click('.wnote img[data-photo]'); await W(300);
    check('bilden öppnas stor', !!(await page.$('.phbox #pbImg')) && (await page.textContent('#pbCap')).includes('Kalle'));
    await page.goBack(); await W(300);
    check('bakåt stänger bara bilden', !(await page.$('.phbox')) && (await page.isVisible('#wvNotes')));
    if (process.env.SHOT) { for (const [wd, h, nm] of [[390, 844, 'mobil'], [1200, 850, 'dator']]) { await page.setViewportSize({ width: wd, height: h }); await W(300); await page.$eval('#wvNotes', e => { e.scrollIntoView(); document.querySelector('#viewSheet').scrollTop -= 90; }); await W(200); await page.screenshot({ path: process.env.SHOT + '/tips-' + nm + '.png' }); } await page.setViewportSize({ width: 1200, height: 850 }); }
    for (let i = 0; i < 3; i++) { await page.click('#wnNew'); await W(300); await page.fill('#wn_date', '2026-0' + (7 + i) + '-01'); await page.fill('#wn_text', 'Tips ' + i); await page.click('#eSave'); await W(500); }
    check('tre visas, knappen Visa alla', (await page.$$('.wnote')).length === 3 && (await page.textContent('#wnAll')).includes('4'));
    check('nyaste först', (await page.textContent('.wnote .wntext')) === 'Tips 2');
    await page.click('#wnAll'); await W(300);
    check('alla visas', (await page.$$('.wnote')).length === 4);
    await page.click('#wvPin'); await W(400);
    check('markör: platsväljaren öppnas', await page.isVisible('#posDlg') && (await page.textContent('#posTitle')).includes('markören'));
    await page.fill('#posIn', '56.9003, 14.8004'); await page.click('#posUse'); await page.click('#posSave'); await W(200);
    check('markör: platsen visas i formuläret', (await page.textContent('#wnPosTxt')).includes('56.90030'));
    await page.click('#eSave'); await W(600);
    let mk = (await idbAll(page, 'passes')).find(x => x.kind === 'wnote' && x.pos);
    check('markör utan text sparas med plats', mk && mk.pos.lat === 56.9003 && mk.pos.lon === 14.8004 && !mk.text, mk);
    await page.click('[data-wnedit="' + mk.id + '"]'); await W(400);
    await page.fill('#wn_text', 'Stenrevet, 2 m. Bra för spöt till vänster.'); await page.click('#eSave'); await W(600);
    check('markören visas på anteckningen', (await page.$$('.wnote [data-wnmap]')).length === 1);
    await page.click('[data-wnedit="' + mk.id + '"]'); await W(400); await page.click('#wnPosDel'); await page.click('#eSave'); await W(600);
    check('platsen kan tas bort', !(await idbAll(page, 'passes')).find(x => x.id === mk.id).pos);
    if (process.env.SHOT) { await page.click('[data-wnedit="' + n.id + '"]'); await W(400); for (const [wd, h, nm] of [[390, 844, 'mobil'], [1200, 850, 'dator']]) { await page.setViewportSize({ width: wd, height: h }); await W(300); await page.screenshot({ path: process.env.SHOT + '/tips-form-' + nm + '.png' }); } await page.setViewportSize({ width: 1200, height: 850 }); await page.click('#editSheet [data-close]'); await W(400); }
    await page.click('[data-wnedit="' + n.id + '"]'); await W(400);
    check('redigera visar texten', (await page.inputValue('#wn_text')).includes('Djupt vid vassen'));
    await page.click('#photoList button[data-id]'); await page.fill('#wn_text', 'Djupt vid vassen, 5 m.'); await page.click('#eSave'); await W(600);
    n = (await idbAll(page, 'passes')).find(x => x.id === n.id);
    check('ändringen sparas och bilden tas bort', n.text === 'Djupt vid vassen, 5 m.' && n.photos.length === 1, n);
    await page.click('#viewSheet [data-close]'); await W(300);
    check('vattenlistan visar antal', (await page.textContent('#waterTable tr[data-w="Testsjön"] .wncount')).includes('5 anteckningar'));
    await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(400);
    await page.click('[data-wnedit="' + n.id + '"]'); await W(400);
    await page.click('#eDel'); await page.click('#eDel'); await W(600);
    check('anteckningen tas bort', (await idbAll(page, 'passes')).find(x => x.id === n.id)?.deleted === true && (await page.$$('.wnote')).length === 4);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vattendrag, swims och nyckeltal'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(400);
    check('översikten öppnas', (await page.textContent('#viewSheet h2')) === 'Testsjön');
    check('swims från passen listas', (await page.$$('.swim')).length >= 3);
    await page.click('[data-swedit="Udden"]'); await W(200);
    await page.click('.seg [data-mode="area"]');
    for (const [a, o] of [[56.9, 14.8], [56.9, 14.801], [56.9006, 14.801]]) await page.evaluate(([a, o]) => window.__map._h.click({ latlng: { lat: a, lng: o } }), [a, o]);
    check('område räknas', (await page.textContent('#areaInfo')).includes('m²'));
    await page.click('#eSave'); await W(500);
    check('swim märkt med område', (await page.textContent('[data-swim="Udden"] .swimtag')).startsWith('Område'));
    await page.click('[data-swedit="N Swimmet"]'); await W(200); await page.fill('#sw_name', 'Norra viken'); await page.dispatchEvent('#sw_name', 'input');
    await page.click('#eSave'); await W(300);
    if (await page.isVisible('#eSave')) { await page.click('#eSave'); }   // "Slå ihop" visas bara om målet redan är utmarkerat
    await W(600);
    check('swims slogs ihop', !(await page.$('[data-swim="N Swimmet"]')) && !!(await page.$('[data-swim="Norra viken"]')));
    await page.click('[data-kpi="fish"]'); await W(300);
    check('fisklista öppnas', (await page.textContent('#viewSheet h2')).startsWith('Fiskar i'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Mäskning kopplas till pass'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const p = fixtures().passes.find(x => x.water === 'Testsjön');
    await tab(page, 'mask'); await page.click('#newMask'); await W(200);
    await page.fill('#e_water', 'Testsjön'); await page.fill('#e_date', p.date); await page.fill('.itemrow [data-k=bait]', 'Tigernötter'); await page.fill('.itemrow [data-k=amount]', '3');
    await page.click('#eSave'); await W(500);
    check('mäskning listas', (await page.textContent('#maskList')).includes('3 kg Tigernötter'));
    await tab(page, 'pass'); await page.selectOption('#fwater', 'Testsjön'); await W(200);
    for (const c of await page.$$('#list .card')) { if ((await c.getAttribute('data-id')) === p.id) { await c.click(); break; } }
    await W(300); check('passet visar mäskning före', (await page.textContent('#viewSheet')).includes('Mäskning före passet'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Bete kan rensas'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 390, height: 844 } });
    await nyttPass(page); await page.fill('#e_water', 'Rensjön'); await page.fill('#e_date', '2025-06-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=bait]', 'Boilie');
    check('rensknapp syns med bete', await page.isVisible('.catchrow .bt [data-clr]'));
    await page.click('.catchrow .bt [data-clr]');
    check('betet tömt', await page.$eval('.catchrow [data-k=bait]', i => i.value) === '');
    check('rensknapp dold när tomt', !(await page.isVisible('.catchrow .bt [data-clr]')));
    await page.click('#eSave'); await W(900);
    const p = (await idbAll(page, 'passes')).find(x => x.water === 'Rensjön');
    check('fisken sparad utan bete', p && p.catches[0].bait === '', p && p.catches[0]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Reggagränser förifyllda'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'rekord'); await W(200); await page.evaluate(() => document.querySelector('#regBox').open = true);
    check('karpgränsen är ifylld', await page.$eval('[data-reg=Karp]', i => i.value) === '12');
    check('färnans gräns är ifylld', await page.$eval('[data-reg="Färna"]', i => i.value) === '2,5');
    check('källan nämns', (await page.textContent('#regBody')).includes('gäller från 2023-06-14'));
    check('fredad art saknas', !(await page.$('[data-reg=Mal]')));
    await page.fill('[data-reg=Karp]', '15'); await page.click('#regSave'); await W(400);
    check('egen gräns sparas', await page.$eval('[data-reg=Karp]', i => i.value) === '15');
    await page.click('#regOfficial'); check('knapp fyller i officiella gränser', await page.$eval('[data-reg=Karp]', i => i.value) === '12');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Reggor och personliga rekord'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'rekord'); await W(200); await page.evaluate(() => document.querySelector('#regBox').open = true);
    await page.fill('#regPaste', 'Karp (Cyprinus carpio)\t10 000\nFärna (Squalius cephalus)\t2 000 g');
    await page.click('#regParse'); await page.click('#regSave'); await W(400);
    const labels = await page.$$eval('[data-reg]', x => x.map(i => i.dataset.reg));
    check('latinska namn slogs ihop', !labels.some(l => l.includes('(')));
    check('reggor räknas', (await page.textContent('#pbTable')).includes('gräns 10 kg'));
    check('rekordlista utan pass märks', (await page.textContent('#pbTable')).includes('Från rekordlistan'));
    await nyttPass(page); await page.fill('#e_water', 'Rekordsjön'); await page.fill('#e_date', '2010-05-05'); await page.click('#eAddCatch');
    await page.fill('.catchrow [data-k=species]', 'Gädda'); await page.fill('.catchrow [data-k=weight]', '9,5'); await page.click('#eSave'); await W(900);
    await tab(page, 'rekord'); await W(200);
    check('gammal rekordpost ersatt av riktigt pass', !(await page.textContent('#pbTable')).includes('Från rekordlistan'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Album'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('#list .card'); await page.click('#vEdit'); await page.setInputFiles('#ePhotos', { name: 'p.png', mimeType: 'image/png', buffer: PNG }); await W(400); await page.selectOption('#photoList [data-move]', { index: 1 }); await W(300); await page.click('#eSave'); await W(600);
    await tab(page, 'album'); await W(300);
    check('bilden syns i albumet', (await page.$$('.tile')).length === 1);
    const tb = await page.evaluate(() => { const t = document.querySelector('.tile .tpb'), i = document.querySelector('.tile img'); if (!t) return null; const a = t.getBoundingClientRect(), r = i.getBoundingClientRect(); return { tb: a.bottom, tt: a.top, ib: r.bottom, it: r.top }; });
    check('märkena ligger längst ner i bilden', tb && tb.tb <= tb.ib && tb.ib - tb.tb < 16 && tb.tt > tb.it + 40, tb);
    await page.click('.tile'); await W(200); check('helskärmsvisning öppnas', !!(await page.$('.lbx')));
    await page.goBack(); await W(300); check('bakåt stänger bildvisningen', !(await page.$('.lbx')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Individnamn i albumet'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(async () => {
      const t = new Date().toISOString(), cv = document.createElement('canvas'); cv.width = cv.height = 40; const x = cv.getContext('2d'); x.fillStyle = '#486'; x.fillRect(0, 0, 40, 40);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
      for (const id of ['ai1', 'ai2', 'ai3', 'ai4']) await put('photos', { id, blob });
      await put('passes', { id: 'aiI', kind: 'indiv', name: 'Skorpan <1>', species: 'Gräskarp', water: 'Albumsjön', createdAt: t, updatedAt: t });
      const f = (id, ph, o) => ({ id, species: 'Gräskarp', weight: 12.2, photos: [ph], ...o });
      await put('passes', { id: 'aiP', date: '2025-06-21', water: 'Albumsjön', photos: ['ai4'], catches: [f('a', 'ai1', { indiv: 'aiI' }), f('b', 'ai2', {}), f('c', 'ai3', { indiv: 'borta' })], createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh(); ui.aWater = 'Albumsjön';
    });
    await tab(page, 'album'); await W(300);
    const r = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.tile')].map(t => [t.querySelector('img').dataset.photo, t.querySelector('.capind')?.textContent || ''])));
    check('namnet syns på individens bild och på passbilden', r.ai1 === '🐟 Skorpan <1>' && r.ai4 === '🐟 Skorpan <1>', r);
    check('inget namn utan individ eller när individen är borta', r.ai2 === '' && r.ai3 === '', r);
    await page.click('.tile:has([data-photo=ai1])'); await W(200);
    check('namnet syns i den stora bilden', (await page.textContent('#lbxCap .capind').catch(() => '')) === '🐟 Skorpan <1>');
    if (process.env.SKARM) { for (const [n, w] of [['mobil', 390], ['dator', 1280]]) { await page.setViewportSize({ width: w, height: 800 }); await W(200); await page.screenshot({ path: `${process.env.SKARM}/stor-${n}.png` }); } await page.goBack(); await W(300);
      for (const [n, w] of [['mobil', 390], ['dator', 1280]]) { await page.setViewportSize({ width: w, height: 800 }); await page.locator('#album').scrollIntoViewIfNeeded(); await W(200); await page.screenshot({ path: `${process.env.SKARM}/album-${n}.png` }); } }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tillbaka dit man var efter ändring'(b, base) {
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      const { ctx, page } = await newApp(b, base); const n = vp.width + ' px: ';
      await page.setViewportSize(vp);
      await page.evaluate(async () => {
        const c = document.createElement('canvas'); c.width = c.height = 60; c.getContext('2d').fillRect(0, 0, 60, 60);
        const blob = await new Promise(r => c.toBlob(r, 'image/jpeg')), t = new Date().toISOString();
        for (let i = 0; i < 40; i++) { const m = String(12 - Math.floor(i / 4)).padStart(2, '0'); await put('photos', { id: 'nr' + i, blob });
          await put('passes', { id: 'np' + i, date: `2030-${m}-1${i % 4}`, water: 'Albumsjön', photos: ['nr' + i], catches: [], createdAt: t, updatedAt: t }); }
        await put('photos', { id: 'nrm', blob });
        await put('passes', { id: 'nm1', kind: 'mask', date: '2030-12-30', water: 'Albumsjön', items: [], photos: ['nrm'], createdAt: t, updatedAt: t });
        all = await getAll('passes'); refresh(); render();
      });
      const st = () => page.evaluate(() => ({ tab: ui.tab, y: Math.round(scrollY), w: ui.aWater, nav: NAV[NI].t, open: !$('#viewSheet').hidden || !$('#editSheet').hidden, lock: document.body.style.overflow }));
      const openAt = async id => { await page.click(`.tile:has(img[data-photo="${id}"])`); await W(250); await page.click('#lbxOpen'); await W(300); };
      await tab(page, 'album'); await W(200); await page.selectOption('#awater', 'Albumsjön'); await W(200);
      await page.locator('.tile:has(img[data-photo="nr30"])').scrollIntoViewIfNeeded(); await W(300);
      const a = await st(); check(n + 'albumet är nerscrollat', a.y > 300, a);
      await openAt('nr30'); await page.click('#vEdit'); await W(300); await page.fill('#e_notes', 'Ändrad'); await page.click('#eSave'); await W(700);
      let s = await st();
      check(n + 'sparat pass leder tillbaka till albumet', s.tab === 'album' && s.nav === 'tab' && !s.open && !s.lock, s);
      check(n + 'samma plats och filter i albumet', Math.abs(s.y - a.y) < 5 && s.w === 'Albumsjön', { a, s });
      check(n + 'ändringen sparades', await page.evaluate(() => passes.find(p => p.id === 'np30').notes === 'Ändrad'));
      await openAt('nr30'); await page.click('#vEdit'); await W(300); await page.click('#eDel'); await page.click('#eDel'); await W(600); s = await st();
      check(n + 'borttaget pass leder tillbaka till albumet', s.tab === 'album' && s.nav === 'tab' && !s.open && Math.abs(s.y - a.y) < 400 && !(await page.$('.tile img[data-photo="nr30"]')), s);
      await page.check('#amask'); await W(200); await openAt('nrm'); await page.click('#mEdit'); await W(300); await page.click('#eSave'); await W(700); s = await st();
      check(n + 'sparad mäskning leder tillbaka till albumet', s.tab === 'album' && !s.open, s);
      await page.evaluate(() => { setTab('vatten'); openWaterView('Albumsjön'); openView('np5'); }); await page.click('#vEdit'); await W(300); await page.click('#eSave'); await W(700);
      check(n + 'från vattendraget tillbaka till vattendraget', await page.evaluate(() => NAV[NI].t === 'water' && !$('#viewSheet').hidden && $('#editSheet').hidden));
      await page.evaluate(() => { closeSheets(); setTab('album'); openEdit(null); }); await page.fill('#e_water', 'Nysjön'); await page.click('#eSave'); await W(700); s = await st();
      check(n + 'nytt pass visas i passlistan', s.tab === 'pass' && !s.open, s);
      check(n + 'inga sidfel', !page.errors.length, page.errors); await ctx.close();
    }
  },
  async 'Zooma i bilder'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(async () => {
      const mk = async (id, hue) => { const c = document.createElement('canvas'); c.width = 1800; c.height = 1350; const x = c.getContext('2d');
        for (let i = 0; i < 18; i++) for (let j = 0; j < 14; j++) { x.fillStyle = `hsl(${hue + i * 6} 45% ${30 + (i + j) % 2 * 25}%)`; x.fillRect(i * 100, j * 100, 100, 100); x.fillStyle = '#fff'; x.font = '30px sans-serif'; x.fillText(i + ',' + j, i * 100 + 20, j * 100 + 60); }
        await put('photos', { id, blob: await new Promise(r => c.toBlob(r, 'image/jpeg', .9)) }); };
      await mk('zo-1', 180); await mk('zo-2', 20); const t = new Date().toISOString();
      await put('passes', { id: 'zp1', date: '2030-05-01', water: 'Zoomsjön', photos: ['zo-1', 'zo-2'], catches: [], createdAt: t, updatedAt: t });
      await put('passes', { id: 'zm1', kind: 'mask', date: '2030-04-30', water: 'Zoomsjön', items: [], photos: ['zo-1'], createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh(); render();
    });
    const cdp = await ctx.newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    const drag = async (from, to) => { await touch('touchStart', from); for (let i = 1; i <= 6; i++) await touch('touchMove', from.map((p, n) => [p[0] + (to[n][0] - p[0]) * i / 6, p[1] + (to[n][1] - p[1]) * i / 6])); await touch('touchEnd', []); await W(250); };
    const tapAt = async (x, y) => { await touch('touchStart', [[x, y]]); await touch('touchEnd', []); };
    const st = () => page.evaluate(() => { const i = document.querySelector('.lbx-img img'), a = i.parentElement, r = i.getBoundingClientRect(), q = a.getBoundingClientRect(); return { z: +(r.width / i.offsetWidth).toFixed(2), l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), aw: q.width, n: document.querySelector('.lbx-top span').textContent }; });
    await tab(page, 'pass'); await W(300);
    await page.click('#list [data-id="zp1"]'); await W(400);
    await page.click('#viewSheet .gallery img >> nth=0'); await W(400);
    check('bild i passvyn öppnas i bildrutan', (await st()).z === 1 && (await st()).n === '1 / 2' && !(await page.isVisible('#pbCov')));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/zoom-1-mobil.png' });
    await drag([[170, 400], [220, 400]], [[95, 400], [295, 400]]);
    let s = await st(); check('nyp zoomar in', s.z > 3 && s.z < 5, s);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/zoom-2-mobil.png' });
    await drag([[300, 420]], [[180, 420]]);
    let s2 = await st(); check('dra flyttar bilden utan att bläddra', s2.l < s.l - 60 && s2.n === '1 / 2' && s2.z === s.z, [s, s2]);
    await drag([[20, 420]], [[380, 420]]); await drag([[20, 420]], [[380, 420]]); await drag([[20, 420]], [[380, 420]]); await drag([[20, 420]], [[380, 420]]);
    s = await st(); check('bilden kan inte dras ur rutan', s.l === 0 && s.r >= s.aw, s);
    await tapAt(200, 420); await tapAt(200, 420); await W(500);
    s = await st(); check('dubbeltryck återställer', s.z === 1 && !!(await page.$('.phbox')), s);
    await tapAt(100, 420); await tapAt(100, 420); await W(500);
    s = await st(); check('dubbeltryck zoomar in där man trycker', s.z === 3 && Math.abs((100 - s.l) / 390 / 3 - 100 / 390) < .02, s);
    for (let i = 0; i < 3; i++) await page.click('.zctl [data-z=out]');
    s = await st(); check('minusknappen zoomar ut', s.z === 1 && await page.isDisabled('.zctl [data-z=out]'), s);
    await drag([[300, 420]], [[100, 420]]); await W(300);
    s = await st(); check('svep bläddrar när bilden inte är förstorad', s.n === '2 / 2' && s.z === 1, s);
    await page.click('.zctl [data-z=in]'); s = await st(); check('plusknappen zoomar in', s.z === 1.5, s);
    await page.keyboard.press('ArrowLeft'); await W(400); s = await st(); check('ny bild börjar utan zoom', s.n === '1 / 2' && s.z === 1, s);
    await page.goBack(); await W(400); check('bakåt stänger bara bilden, passet är kvar', !(await page.$('.phbox')) && await page.isVisible('#viewSheet'));
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.click('#viewSheet .gallery img >> nth=0'); await W(400);
    await page.mouse.move(500, 300); await page.mouse.wheel(0, -500); await W(150);
    s = await st(); check('mushjulet zoomar', s.z > 2.5 && s.z < 3, s);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/zoom-dator.png' });
    await page.mouse.down(); await page.mouse.move(650, 380, { steps: 5 }); await page.mouse.up(); await W(150);
    s2 = await st(); check('dra med musen flyttar bilden', s2.l - s.l === 150 && !!(await page.$('.phbox')), [s, s2]);
    await page.keyboard.press('0'); check('tangenten 0 återställer', (await st()).z === 1);
    await page.mouse.click(20, 400); await W(400); check('klick bredvid bilden stänger', !(await page.$('.phbox')));
    await page.goBack(); await W(400);
    await page.evaluate(() => openMaskView('zm1')); await W(400); await page.click('#viewSheet .gallery img'); await W(400);
    check('mäskningens bild går att zooma', !!(await page.$('.phbox .zctl'))); await page.keyboard.press('Escape'); await W(300); await page.goBack(); await W(300);
    await tab(page, 'album'); await W(300); await page.click('.tile'); await W(400);
    await page.mouse.dblclick(640, 400); await W(200); check('dubbelklick zoomar i albumet', (await st()).z === 3, await st());
    await page.goBack(); await W(300); check('bakåt stänger albumbilden', !(await page.$('.lbx')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Beten städas'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'stats'); await page.click('#baitClean'); await W(300);
    await page.fill('#bcQ', 'bröd'); await W(200);
    const before = (await page.$$('.bitem')).length;
    for (const c of await page.$$('.bitem input')) await c.check();
    await page.fill('#bcName', 'Bröd'); await page.click('#bcGo'); await W(600);
    check('brödvarianter slogs ihop', before > 1 && (await page.$$('.bitem')).length === 1, before);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Synk mellan enheter, krock och trasig fil'(b, base) {
    const drive = createDrive();
    const A = await newApp(b, base, drive), B = await newApp(b, base, drive, { import: false });
    await A.page.click('#syncPill'); await W(2500);
    check('dagboken sparad i Drive', (drive.json() || { passes: [] }).passes.length === fixtures().passes.length);
    await B.page.click('#syncPill'); await W(2500);
    check('andra enheten fick passen', (await B.page.textContent('#totals')).startsWith(String(fixtures().passes.length)));
    drive.hooks.onGet = f => { if (f.name !== 'fiskedagbok.json') return; drive.hooks.onGet = null; const j = JSON.parse(f.body.toString());
      j.passes.push({ id: 'from-other', date: '2025-08-08', water: 'Annan enhet', catches: [], photos: [], updatedAt: new Date().toISOString() }); f.body = Buffer.from(JSON.stringify(j)); f.v++; };
    await nyttPass(A.page); await A.page.fill('#e_water', 'Krocksjön'); await A.page.click('#eSave'); await W(2500);
    const j = drive.json();
    check('krock: båda ändringarna finns kvar', j.passes.some(p => p.water === 'Krocksjön') && j.passes.some(p => p.id === 'from-other'));
    check('daglig säkerhetskopia', drive.names().some(n => n.startsWith('fiskedagbok-backup-')));
    const jf = drive.file('fiskedagbok.json'); jf.body = Buffer.from('{trasig'); const w0 = drive.writes;
    await nyttPass(A.page); await A.page.fill('#e_water', 'Efter trasig'); await A.page.click('#eSave'); await W(1500);
    check('trasig fil skrivs inte över', jf.body.toString() === '{trasig' && drive.writes === w0);
    check('inga sidfel', !A.page.errors.length && !B.page.errors.length, [...A.page.errors, ...B.page.errors]); await A.ctx.close(); await B.ctx.close();
  },
  async 'Skydd mot rensning av lagringen'(b, base) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 } }); await setup(ctx, createDrive());
    await ctx.addInitScript(() => { window.__pz = false; window.__asks = 0;
      Object.defineProperty(navigator, 'storage', { configurable: true, value: { estimate: async () => ({ usage: 2 * 1048576 }), persisted: async () => window.__pz, persist: async () => { window.__asks++; return window.__pz; } } }); });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + '/index.html'); await W(500); if (await page.$('#welcome[open]')) await page.click('#wClose');
    check('frågar vid start', await page.evaluate(() => window.__asks) === 1);
    await tab(page, 'sync'); await W(300);
    check('varning när skyddet saknas', await page.isVisible('#storageInfo .pzwarn'), await page.textContent('#storageInfo'));
    await tab(page, 'pass'); await nyttPass(page); await page.fill('#e_water', 'Skyddssjön'); await page.click('#eSave'); await W(1200);
    check('frågar igen efter sparat pass', await page.evaluate(() => window.__asks) === 2);
    await page.evaluate(() => { window.__pz = true; }); await tab(page, 'sync'); await W(300);
    check('skyddad visas', !(await page.isVisible('#storageInfo .pzwarn')) && /skyddad/.test(await page.textContent('#storageInfo')));
    check('inga sidfel', !errors.length, errors); await ctx.close();
  },
  async 'Synk laddar bara ner dagboken när den ändrats'(b, base) {
    const drive = createDrive(), { ctx, page } = await newApp(b, base, drive);
    const sy = async () => { const n = drive.reads; await page.evaluate(() => sync()); await W(300); return drive.reads - n; };
    await page.click('#syncPill'); await W(2500); await sy();
    check('oförändrad dagbok laddas inte ner', await sy() === 0 && await page.evaluate(() => !syncErr));
    await nyttPass(page); await page.fill('#e_water', 'Egen ändring'); await page.click('#eSave'); await W(1500);
    check('egen ändring kommer upp', drive.json().passes.some(p => p.water === 'Egen ändring'));
    check('ingen nedladdning efter egen ändring', await sy() === 0);
    const f = drive.file('fiskedagbok.json'), j = drive.json(); j.passes.push({ id: 'annan', date: '2025-08-08', water: 'Annan enhet', catches: [], photos: [], updatedAt: new Date().toISOString() }); f.body = Buffer.from(JSON.stringify(j)); f.v++;
    check('ändring från annan enhet hämtas', await sy() === 1 && await page.evaluate(() => all.some(p => p.id === 'annan')));
    await page.evaluate(async () => { await del('passes', 'annan'); all = all.filter(p => p.id !== 'annan'); });
    check('saknas något här laddas dagboken ner', await sy() === 1 && await page.evaluate(() => all.some(p => p.id === 'annan')) && drive.json().passes.some(p => p.id === 'annan'));
    // Säkerhetskopian ska innehålla det som låg i molnet även när dagboken inte laddats ner
    const bk = [...drive.files.values()].find(x => x.name.startsWith('fiskedagbok-backup-')); if (bk) drive.files.delete(bk.id); await sy(); const before = drive.file('fiskedagbok.json').body.toString();
    await nyttPass(page); await page.fill('#e_water', 'Efter kopian'); await page.click('#eSave'); await W(1500);
    const nb = [...drive.files.values()].find(x => x.name.startsWith('fiskedagbok-backup-'));
    check('säkerhetskopian är den förra dagboken', !!nb && nb.body.toString() === before);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Synk raderar inte bilder i pass som sparas eller importeras under synken'(b, base) {
    const drive = createDrive(), ps = fixtures().passes.slice(0, 5);
    ps.forEach((p, i) => { p.photos = ['gammal' + i]; drive.add('photo-gammal' + i + '.jpg', PNG); });
    drive.add('fiskedagbok.json', Buffer.from(JSON.stringify({ app: 'fiskedagbok', version: 2, passes: ps })));
    const { ctx, page } = await newApp(b, base, drive, { import: false });
    await ctx.route(/drive\/v3\/files\/\w+\?alt=media/, async r => { const f = drive.files.get(r.request().url().match(/files\/(\w+)/)[1]); if (f && f.name.startsWith('photo-')) await W(700); await r.fallback(); });
    const start = () => page.evaluate(() => { gTok = 'tok'; gExp = Date.now() + 36e5; ls.set('fd_tok', 'tok'); ls.set('fd_exp', gExp); sync(); });
    const done = () => page.waitForFunction(() => !syncing && !unsynced(), null, { timeout: 20000 });
    const has = id => page.evaluate(id => getOne('photos', id).then(x => !!x), id);
    await nyttPass(page); await page.fill('#e_water', 'Synksjön');
    await (await page.$('#editSheet input[type=file][accept*=image]')).setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: PNG });
    await W(1500);   // utkastet sparar bilden i lagret innan synken börjar
    await start(); await W(900); check('synken pågår när passet sparas', await page.evaluate(() => syncing));
    await page.click('#eSave'); await W(300);
    const id = await page.evaluate(() => all.find(x => x.water === 'Synksjön').photos[0]);
    await done(); check('bilden finns kvar på enheten', await has(id)); check('bilden laddades upp', !!drive.file('photo-' + id + '.jpg'));
    // bilder som hör till en import ligger i lagret innan passen gör det
    await page.evaluate(() => { for (const x of ['b1', 'b2']) busyImport.add(x); return Promise.all(['b1', 'b2'].map(id => put('photos', { id, blob: new Blob(['x']) }))); });
    await start(); await W(200); await done(); check('bilder under import städas inte bort', await has('b1') && await has('b2'));
    await page.evaluate(() => { busyImport.clear(); return sync(); }); await done(); check('överblivna bilder städas fortfarande', !(await has('b1')) && await has(id));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Namn med HTML-tecken visas som text på kartorna'(b, base) {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 850 } }); await setup(ctx, createDrive()); await noGoalAsk(ctx);
    await ctx.route(/vendor\/leaflet\/leaflet\.(js|css)/, r => r.continue());   // riktiga Leaflet, inte låtsasversionen
    const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message));
    await page.goto(base + '/index.html'); await W(400);
    await page.evaluate(async () => { const n = 'A <i class="tolkad">b</i>', t = new Date().toISOString(), k = { lat: 56.9, lon: 14.8, updatedAt: t };
      for (const p of all) await del('passes', p.id);
      await put('passes', { id: 'h1', kind: 'waterinfo', water: n, ...k }); await put('passes', { id: 'h2', kind: 'swim', water: n, name: n, photos: [], ...k });
      await put('passes', { id: 'h3', kind: 'wnote', water: n, text: n, date: '2026-01-01', pos: { lat: 56.91, lon: 14.81 }, photos: [], updatedAt: t });
      await put('passes', { id: 'h4', kind: 'indiv', name: 'Kungen', species: 'Karp', water: n, updatedAt: t });
      await put('passes', { id: 'h6', kind: 'mask', water: n, spot: n, date: '2026-05-04', items: [], photos: [], ...k, lat: 56.901 });
      await put('passes', { id: 'h5', date: '2026-05-05', water: n, spot: n, photos: [], ...k, lat: 56.905, catches: [{ id: 'hc', species: 'Karp', weight: 10, indiv: 'h4', photos: [] }] }); });
    await page.reload(); await W(500);
    const tips = async where => { let seen = 0; for (const p of await page.$$('.leaflet-interactive')) { if (!(await p.isVisible())) continue; await p.hover({ force: true, timeout: 1000 }).catch(() => {}); await W(80);
        seen += await page.$$eval('.leaflet-tooltip', e => e.filter(x => x.textContent.includes('<i class=')).length); }
      check(where + ': namnet visas som text', seen > 0 && !(await page.$('.tolkad')), seen); };
    await tab(page, 'vatten'); await W(500); await tips('översiktskartan');
    await page.evaluate(() => openWaterView(swims[0].water)); await W(600); await tips('vattnets karta');
    await page.evaluate(() => openIndView('h4')); await W(600); await tips('individens karta');
    await page.evaluate(() => { closeSheets(); openPos({ pos: null }, { water: swims[0].water }, () => {}, {}); }); await W(600); await tips('välj plats');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Skyddet i webbläsaren (CSP)'(b, base) {
    const h = (await fetch(base + '/index.html')).headers;
    check('får inte bäddas in', /frame-ancestors 'none'/.test(h.get('content-security-policy')) && h.get('x-frame-options') === 'DENY');
    const { ctx, page } = await newApp(b, base); let out = 0;
    await ctx.route(/exempel-tjuv\.se/, r => { out++; r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: '' }); });
    const r = await page.evaluate(async () => {
      const d = document.createElement('div'); d.innerHTML = '<img src="data:," onerror="window.__kord=1">'; document.body.append(d);
      const s = document.createElement('script'); s.textContent = 'window.__kord=2'; document.body.append(s);
      const f = await fetch('https://exempel-tjuv.se/').then(() => 'skickat', () => 'stoppat');
      new Image().src = 'https://exempel-tjuv.se/x.png'; await new Promise(r => setTimeout(r, 400));
      return { kord: window.__kord || 0, f }; });
    check('inskjuten kod körs inte', r.kord === 0, r);
    check('inget skickas till okända adresser', r.f === 'stoppat' && out === 0, [r, out]);
    await ctx.close();
  },
  async 'Full lagring ger besked och inget hänger sig'(b, base) {
    const drive = createDrive(), { ctx, page } = await newApp(b, base, drive, { import: false });
    // När utrymmet är slut avbryts transaktionen med abort (inget error). Efterliknas genom att avbryta varje skrivning.
    await page.evaluate(() => { const org = IDBDatabase.prototype.transaction; window.__full = true;
      IDBDatabase.prototype.transaction = function (s, m) { const t = org.call(this, s, m); if (m === 'readwrite' && window.__full) { const os = t.objectStore.bind(t);
        Object.defineProperty(t, 'error', { get: () => new DOMException('fullt', 'QuotaExceededError') });
        t.objectStore = n => { const st = os(n), put = st.put.bind(st); st.put = v => { const r = put(v); r.addEventListener('success', () => t.abort()); return r; }; return st; }; } return t; }; });
    await nyttPass(page); await page.fill('#e_water', 'Fulla sjön'); await page.click('#eSave'); await W(700);
    check('säger att lagringen är full', (await page.$$eval('.toast', e => e.map(x => x.textContent).join(' '))).includes('Lagringen på enheten är full'));
    check('formuläret är kvar', await page.isVisible('#e_water') && (await page.inputValue('#e_water')) === 'Fulla sjön');
    drive.add('fiskedagbok.json', Buffer.from(JSON.stringify({ app: 'fiskedagbok', version: 2, passes: fixtures().passes.slice(0, 2) })));
    await page.evaluate(() => { gTok = 'tok'; gExp = Date.now() + 36e5; ls.set('fd_tok', 'tok'); ls.set('fd_exp', gExp); sync(); }); await W(1500);
    check('synken hänger inte', await page.evaluate(() => !syncing && syncErr.includes('Lagringen på enheten är full')), await page.evaluate(() => [syncing, syncErr]));
    await page.evaluate(() => { window.__full = false; }); await page.click('#eSave'); await W(700);
    check('går att spara när det finns plats', await page.evaluate(() => all.some(x => x.water === 'Fulla sjön')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Synk under ifyllning tar inte bort bilderna i formuläret'(b, base) {
    const drive = createDrive(); const { ctx, page } = await newApp(b, base, drive);
    await page.click('#syncPill'); await W(2500);
    await nyttPass(page); await page.fill('#e_water', 'Bildsjön');
    await page.setInputFiles('#ePhotos', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]); await W(1500);
    const ids = await page.$$eval('#photoList img[data-photo]', l => l.map(i => i.dataset.photo));
    await page.evaluate(() => document.getElementById('syncPill').click()); await W(3000);
    const stored = (await idbAll(page, 'photos')).map(x => x.id);
    check('bilderna finns kvar i lagret efter synk', ids.length === 2 && ids.every(id => stored.includes(id)), [ids, stored.length]);
    check('bilderna syns fortfarande i formuläret', await page.$$eval('#editSheet img[data-photo]', l => l.length > 0 && l.every(i => i.src.startsWith('blob:') && i.style.visibility !== 'hidden')));
    await page.click('#eSave'); await W(2500);
    check('bilderna sparas med passet', (await idbAll(page, 'passes')).some(p => p.water === 'Bildsjön' && [...(p.photos || []), ...(p.catches || []).flatMap(c => c.photos || (c.photo ? [c.photo] : []))].length === 2));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Offline'(b, base) {
    const drive = createDrive(); const { ctx, page } = await newApp(b, base, drive);
    await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await W(700);
    await page.click('#syncPill'); await W(2500);
    const TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/12/1100/2200';
    await ctx.route(/arcgisonline/, r => r.fulfill({ status: 200, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: PNG }));
    const tileLen = () => page.evaluate(u => fetch(u).then(r => r.ok ? r.arrayBuffer().then(b => b.byteLength) : 0).catch(() => -1), TILE);
    check('kartruta hämtas via appen', await tileLen() === PNG.length); await W(300);
    check('kartrutan sparas i appens cache', await page.evaluate(u => caches.open('mdb-kartrutor').then(c => c.match(u)).then(m => !!m), TILE));
    await ctx.setOffline(true); await page.reload(); await W(900);
    check('appen öppnas utan nät', (await page.textContent('h1')) === 'Metedagboken');
    check('sedd kartruta finns utan nät', await tileLen() === PNG.length);
    await nyttPass(page); await page.fill('#e_water', 'Offlinesjön'); await page.click('#eSave'); await W(800);
    check('väntande ändring visas', (await page.textContent('#syncTxt')).includes('väntar'));
    await ctx.setOffline(false); await W(4000);
    check('synkas när nätet kommer tillbaka', drive.json().passes.some(p => p.water === 'Offlinesjön'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Avbruten synk fortsätter själv efter skärmlås'(b, base) {
    const drive = createDrive(); const { ctx, page } = await newApp(b, base, drive);
    await page.click('#syncPill'); await W(2500);
    // Låtsas: skärmlås (visibilityState), wake lock och nätet som dör när telefonen sover
    await page.evaluate(async () => {
      window.__vis = 'visible'; Object.defineProperty(document, 'visibilityState', { get: () => window.__vis, configurable: true });
      window.__wl = { on: 0, off: 0 };
      Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { __wl.on++; const t = new EventTarget(); t.release = async () => { __wl.off++; t.dispatchEvent(new Event('release')); }; return t; } } });
      const real = window.fetch; window.__dead = false; window.__hang = false; window.__ups = 0; window.__left = 1;
      window.fetch = (u, o) => {
        if (window.__hang) return new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))));
        if (window.__dead) return Promise.reject(new TypeError('Failed to fetch'));
        if (String(u).includes('uploadType=multipart') && window.__left-- <= 0) { window.__dead = true; window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); return Promise.reject(new TypeError('Failed to fetch')); }
        return real(u, o); };
      const ids = ['lk1', 'lk2', 'lk3']; for (const id of ids) await put('photos', { id, blob: new Blob([id], { type: 'image/jpeg' }) });
      const p = { id: 'lasPass', date: '2026-06-01', water: 'Låssjön', catches: [], photos: ids, updatedAt: new Date().toISOString() }; await put('passes', p); all.push(p); refresh(); sync();
    });
    await W(1000);
    const up = () => [...drive.files.values()].filter(f => /^photo-lk\d/.test(f.name)).length, pill = () => page.textContent('#syncTxt');
    check('första bilden hann upp innan låset', up() === 1, up());
    check('inget synkfel, fortsätter strax', (await pill()).includes('fortsätter strax'), await pill());
    check('skärmen hölls tänd och släpptes', await page.evaluate(() => __wl.on === 1 && __wl.off === 1), await page.evaluate(() => __wl));
    await W(24000);
    check('inget synkfel fast försöken tog slut under låset', (await pill()).includes('fortsätter strax'), await pill());
    await page.evaluate(() => { __dead = false; __left = 99; __vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); }); await W(2500);
    check('resten laddas upp när telefonen öppnas', up() === 3 && drive.json().passes.some(p => p.id === 'lasPass'), up());
    check('synkad', (await pill()).startsWith('Synkad'), await pill());
    // Nätet borta med appen framme: fel först efter försöken, på svenska
    await page.evaluate(() => { __dead = true; sync(); }); await W(500);
    check('försöker igen innan fel visas', (await pill()).includes('fortsätter strax'), await pill());
    await W(23500); check('fel när inget försök lyckas', (await pill()) === 'Synkfel' && (await page.evaluate(() => syncErr)).includes('Ingen kontakt med Google Drive'), await pill());
    // Ett anrop som hängt sig avbryts och görs om
    const hung = await page.evaluate(async () => { __dead = false; __hang = true; sync(); await new Promise(r => setTimeout(r, 200)); const was = syncing; syncAbort.abort(); __hang = false; return was; });
    await W(4500); check('hängt anrop görs om', hung && (await pill()).startsWith('Synkad'), await pill());
    // Nätfel vid förnyad inloggning loggar inte ut, ett nej från tjänsten gör det
    const rt = await page.evaluate(async () => { ls.set('fd_dbx_rt', 'x'); __dead = true; try { await dbxRefresh(); } catch {} const a = ls.get('fd_dbx_rt'); const f = window.fetch; window.fetch = async () => new Response('{"error":"invalid_grant"}', { status: 400 }); let m = ''; try { await dbxRefresh(); } catch (e) { m = e.message; } window.fetch = f; return [a, ls.get('fd_dbx_rt'), m]; });
    check('nätfel loggar inte ut från Dropbox', rt[0] === 'x' && !rt[1] && rt[2] === 'login', rt);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Offline efter uppdatering och på svagt nät'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await W(1200);
    const own = (await page.evaluate(() => caches.keys()));
    check('appens cache finns', own.some(k => k.startsWith('metedagboken-')), own);
    check('kartbiblioteket sparas när appen installeras', await page.evaluate(() => Promise.all(['vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/leaflet/images/marker-icon.png'].map(u => caches.match(new URL(u, location.href).href))).then(m => m.every(Boolean))));
    check('kartbiblioteket hämtas från appen, inte från unpkg', !/unpkg\.com/.test(require('fs').readFileSync(path.join(ROOT, 'index.html'), 'utf8')) && /L\.version="1\.9\.4"|version:"1\.9\.4"|"1\.9\.4"/.test(require('fs').readFileSync(__dirname + '/../vendor/leaflet/leaflet.js', 'utf8')));
    check('markörbilderna finns', await page.evaluate(() => fetch('vendor/leaflet/images/marker-icon.png').then(r => r.ok && r.headers.get('content-type').includes('png'))));
    /* Svagt nät: förfrågningarna får aldrig något svar. Appen ska öppnas från det sparade inom några sekunder. */
    const host = new URL(base).host; let hung = 0;
    const hungU = [], weakR = u => new URL(u).host === host; await ctx.route(weakR, r => { hung++; hungU.push(r.request().url().replace(base, '') + ' ' + (r.request().serviceWorker() ? 'SW' : 'sida')); });
    const t0 = Date.now(); await page.reload({ waitUntil: 'commit', timeout: 30000 }).catch(() => {}); const tC = Date.now() - t0;
    await page.waitForFunction(() => document.readyState === 'complete' && typeof countVisit === 'function' && document.body.textContent.includes('Testsjön'), null, { timeout: 20000 }).catch(() => {});
    const ms = Date.now() - t0;
    check('öppnas på svagt nät inom 10 sekunder', ms < 10000 && (await page.textContent('body').catch(() => '')).includes('Testsjön'), { ms, tC, hung, hungU, h1: await page.evaluate(() => [document.readyState, typeof countVisit, document.body.textContent.includes('Testsjön'), document.body.textContent.slice(0, 200)]).catch(e => e.message), err: page.errors });
    await ctx.unroute(weakR); await page.reload(); await W(1500);
    check('varje fil sparas en gång', await page.evaluate(async k => (await (await caches.open(k)).keys()).every(r => !r.url.includes('?v=')), own.find(k => k.startsWith('metedagboken-'))));
    /* En annan av appens filer öppnad direkt får inte bli appens startsida */
    await page.goto(base + '/storfisk.json'); await W(500); await ctx.setOffline(true); await page.goto(base + '/').catch(() => {}); await W(1200);
    check('startsidan är appen även när en annan fil öppnats', (await page.textContent('h1').catch(() => '')) === 'Metedagboken');
    await ctx.setOffline(false); await page.reload(); await W(1000);
    await page.evaluate(async k => { const c = await caches.open(k); await c.put('js/borttagen.js?v=1', new Response('x')); await c.put('anthropic-sdk-1.8.0.js', new Response('sdk')); await c.put('https://fonts.gstatic.com/x.woff2', new Response('f')); }, own.find(k => k.startsWith('metedagboken-')));
    served.length = 0;
    /* Ny version av appen: den gamla cachen tas bort, men kartbiblioteket och resten ska följa med */
    const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').replace(/const VERSION = '[^']+'/, "const VERSION = 'test-ny'");
    const SWF = path.join(ROOT, 'sw.js'), swOrig = fs.readFileSync(SWF, 'utf8');
    const tU = Date.now(); try { fs.writeFileSync(SWF, swSrc); await page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); await reg.update(); });
    for (let n = 0; n < 60; n++) { const k = await page.evaluate(() => caches.keys()); if (k.includes('metedagboken-test-ny') && !k.some(x => x.startsWith('metedagboken-') && x !== 'metedagboken-test-ny')) break; await W(500); } console.log('    uppdatering tog', Date.now() - tU, 'ms'); } finally { fs.writeFileSync(SWF, swOrig); }
    const keys = await page.evaluate(() => caches.keys());
    check('ny version: bara den nya cachen finns kvar', keys.includes('metedagboken-test-ny') && keys.filter(k => k.startsWith('metedagboken-')).length === 1, await page.evaluate(async k => { const r = await navigator.serviceWorker.getRegistration(); return [k, r.active && r.active.state, r.waiting && r.waiting.state, r.installing && r.installing.state]; }, keys));
    const inNew = await page.evaluate(async () => (await (await caches.open('metedagboken-test-ny')).keys()).map(r => r.url));
    check('gammal kod följer inte med, men typsnitt och AI-biblioteket', !inNew.some(u => u.includes('borttagen')) && inNew.some(u => u.includes('x.woff2')) && inNew.some(u => u.includes('anthropic-sdk')), inNew);
    check('oförändrad musik och kartbibliotek hämtas inte igen', served.includes('/app.js') && !served.some(p => /wrapped\.mp3|vendor/.test(p)) && ['wrapped.mp3', 'vendor/leaflet/leaflet.js', 'storfisk.json'].every(f => inNew.includes(base + '/' + f)), served);
    await ctx.setOffline(true); await page.reload(); await W(1500);
    check('öppnas utan nät direkt efter en uppdatering', (await page.textContent('h1')) === 'Metedagboken' && await page.evaluate(() => !!window.L && typeof window.L.map === 'function'), await page.evaluate(() => typeof window.L));
    check('passen syns utan nät', (await page.$$('#list .card')).length > 0 || (await page.textContent('body')).includes('Testsjön'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Bakåt och framåt i webbläsaren'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const where = () => page.evaluate(() => { const v = document.querySelector('#viewSheet'), e = document.querySelector('#editSheet');
      return !e.hidden ? 'form' : !v.hidden ? 'vy:' + v.querySelector('h2').textContent.trim() : 'flik:' + document.querySelector('nav.tabs [aria-selected=true]').dataset.tab; });
    await tab(page, 'stats'); await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(300);
    await page.click('[data-kpi="fish"]'); await W(300);
    await page.goBack(); await W(300); check('bakåt: fisklista → vattendrag', (await where()) === 'vy:Testsjön');
    await page.goBack(); await W(300); check('bakåt: vattendrag → flik', (await where()) === 'flik:vatten');
    await page.goForward(); await W(300); check('framåt fungerar', (await where()) === 'vy:Testsjön');
    await page.click('#viewSheet [data-close]'); await W(300);
    await tab(page, 'pass'); await page.click('#list .card'); await page.click('#vEdit'); await W(200);
    await page.goBack(); await W(300); check('bakåt avbryter formulär', (await where()).startsWith('vy:'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Prognos med natt'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testsjön"] [data-pos]'); await W(300);
    await page.fill('#e_lat', '56.9'); await page.fill('#e_lon', '14.8'); await page.click('#posSave'); await W(3000);
    await tab(page, 'prognos'); await W(800);
    const heads = await page.$$eval('.fgrid .h', x => x.map(e => e.textContent));
    check('kolumnen Natt finns', heads.some(h => h.startsWith('Natt')), heads);
    const night = await page.$$eval('.fgrid .cell', x => x.filter(c => c.dataset.k.endsWith('4')).length);
    check('nätter har prognos', night >= 5, night);
    await (await page.$('.fgrid .cell[data-k$="4"]:not(.past)')).click(); await W(200);
    check('natten beskrivs som natten mot …', /natten mot|inatt/.test(await page.textContent('#why h2')), await page.textContent('#why h2'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Besöksräknare (GoatCounter)'(b, base) {
    const run = async (test) => {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
      await setup(ctx, createDrive()); const hits = [];
      await ctx.route(/goatcounter\.com/, r => { hits.push(new URL(r.request().url())); r.fulfill({ contentType: 'image/gif', body: '' }); });
      const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message));
      if (test) await page.addInitScript(() => localStorage.setItem('fd_counttest', '1'));
      await page.goto(base + '/index.html'); await W(700);
      return { ctx, page, hits };
    };
    const A = await run(false);
    check('räknar inte på localhost', A.hits.length === 0, A.hits.map(u => u.href)); await A.ctx.close();
    const { ctx, page, hits } = await run(true);
    const ps = () => hits.map(u => u.searchParams.get('p'));
    const flags = () => page.evaluate(() => ['fd_cnew', 'fd_cday', 'fd_cmon'].filter(k => localStorage.getItem(k)));
    await page.waitForSelector('#cntDlg[open]', { timeout: 8000 });
    check('frågar först: inget skickas eller sparas innan svar', hits.length === 0 && !(await flags()).length, [ps(), await flags()]);
    check('ja och nej ser likadana ut', await page.evaluate(() => { const f = id => { const c = getComputedStyle(document.querySelector(id)), r = document.querySelector(id).getBoundingClientRect(); return [c.backgroundColor, c.color, c.borderColor, Math.round(r.width), Math.round(r.height), Math.round(r.top)].join(); }; return f('#cntNo') === f('#cntYes'); }));
    check('länk till integritetspolicyn', (await page.getAttribute('#cntDlg a', 'href')) === 'integritet.html');
    await page.click('#cntYes'); await W(400);
    check('första besöket: öppnad, ny enhet, dag och månad', ['/app', 'enhet/ny', 'enhet/dag', 'enhet/manad'].every(x => ps().includes(x)) && hits.length === 4, ps());
    check('rätt adress och händelser märkta', hits.every(u => u.hostname === 'metedagboken.goatcounter.com' && u.pathname === '/count') && hits.filter(u => u.searchParams.get('e') === 'true').length === 3);
    check('inga dagboksdata skickas', hits.every(u => [...u.searchParams.keys()].every(k => ['p', 't', 'e', 's', 'r', 'rnd'].includes(k))), hits.map(u => u.search));
    hits.length = 0; await page.reload(); await W(700);
    check('samma dag igen: bara öppnad', ps().join() === '/app', ps());
    await page.evaluate(() => localStorage.setItem('fd_cday', '2000-01-01')); hits.length = 0; await page.reload(); await W(700);
    check('ny dag räknas en gång', ps().sort().join() === '/app,enhet/dag', ps());
    if (await page.$('#welcome[open]')) await page.click('#wClose');
    await tab(page, 'installn'); await W(200);
    check('valet finns i Inställningar och är på', await page.isChecked('#pCount'));
    await page.uncheck('#pCount'); check('avstängt: datumen tas bort', !(await flags()).length, await flags()); hits.length = 0; await page.reload(); await W(700);
    check('avstängt: inget skickas', hits.length === 0 && JSON.parse(await page.evaluate(() => localStorage.fd_prefs)).count === false && !(await page.$('#cntDlg[open]')), ps());
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    /* Nej, stängd ruta och den som stängt av räkningen i en äldre version */
    const N = await run(true); await N.page.waitForSelector('#cntDlg[open]', { timeout: 8000 }); await N.page.keyboard.press('Escape'); await W(300); await N.page.reload(); await W(1500);
    check('stängd utan svar räknas som nej, frågar inte igen', N.hits.length === 0 && !(await N.page.$('#cntDlg[open]')));
    await N.page.evaluate(() => { localStorage.setItem('fd_prefs', '{"noCount":true}'); localStorage.setItem('fd_cday', '2026-12-01'); }); await N.page.reload(); await W(1500);
    check('tidigare avstängt gäller som nej', N.hits.length === 0 && !(await N.page.$('#cntDlg[open]')) && await N.page.evaluate(() => prefs.count === false && !localStorage.getItem('fd_cday')));
    await N.ctx.close();
  },
  async 'Integritetspolicy'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await W(1200);
    await tab(page, 'installn'); check('länk i Inställningar', (await page.getAttribute('#pPolicy', 'href')) === 'integritet.html');
    const p2 = await ctx.newPage(), ext = []; p2.on('request', r => { if (!r.url().startsWith(base)) ext.push(r.url()); });
    await p2.goto(base + '/integritet.html');
    check('sidan öppnas utan anrop till andra', (await p2.textContent('h1')) === 'Integritetspolicy' && !ext.length, ext);
    await ctx.setOffline(true); await p2.reload(); check('policyn öppnas utan nät', (await p2.textContent('h1')) === 'Integritetspolicy');
    await page.reload(); await W(1200); check('appen öppnas fortfarande som appen utan nät', (await page.textContent('h1')) === 'Metedagboken');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Offline när värden skickar /index.html vidare till / (Cloudflare)'(b) {
    const srv = require('http').createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      if (/\/index\.html$/.test(p)) { r.writeHead(307, { Location: './' }); return r.end(); } if (p === '/integritet.html') { r.writeHead(307, { Location: '/integritet' }); return r.end(); }
      if (p.endsWith('/')) p += 'index.html'; if (p === '/integritet') p += '.html';
      const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { ...HEADERS, 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    });
    await new Promise(res => srv.listen(0, 'localhost', res)); const base = 'http://localhost:' + srv.address().port;
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(() => navigator.serviceWorker.ready); await W(1500);
    await ctx.setOffline(true); await page.goto(base + '/').catch(() => {}); await W(1200);
    check('öppnas utan nät direkt efter installationen', (await page.textContent('h1').catch(() => '')) === 'Metedagboken');
    await page.goto(base + '/integritet.html').catch(() => {}); check('policyn öppnas utan nät', (await page.textContent('h1').catch(() => '')) === 'Integritetspolicy');
    await ctx.close(); srv.close();
  },
  async 'Inställningar: tema och diagram på passkort'(b, base) {
    // de nyaste passen får väder i det gamla formatet (bara tryck och temperatur sparat)
    const fx = fixtures(); const L = fx.passes.filter(p => !p.pbOnly).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    L.forEach(p => { p.lat = 57.7; p.lon = 12.0; const time = Array.from({ length: 10 }, (_, i) => p.date + 'T' + String(8 + i).padStart(2, '0') + ':00');
      p.weather = { temp: 12, pressure: 1012, trend: 2, wind: 3, gust: 6, dir: 200, cloud: 40, precip: 0, code: 3, series: { time, temp: time.map((_, i) => 10 + i / 2), pressure: time.map((_, i) => 1010 + i / 3), from: 3, to: 6 } }; });
    const F2 = path.join(os.tmpdir(), 'metedagboken-fixtures-wx.json'); fs.writeFileSync(F2, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F2); await W(900);
    await tab(page, 'pass'); await W(400);
    const sp = () => page.$$eval('#list .spark', l => (l.find(e => e.innerHTML) || { textContent: '' }).textContent);
    check('tryck visas som standard', (await sp()).includes('hPa'), await sp());
    await tab(page, 'installn'); await W(200);
    await page.click('[data-pref=theme][data-v=light]');
    check('ljust tema', await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(255, 255, 255)');
    await page.click('[data-pref=theme][data-v=dark]');
    check('mörkt tema', await page.evaluate(() => getComputedStyle(document.body).backgroundColor) !== 'rgb(255, 255, 255)');
    await page.click('[data-pref=spark][data-v=wind]'); await W(200);
    check('exempeldiagram i inställningarna', /m\/s|hämtas/.test(await page.textContent('#prefDemo')), await page.textContent('#prefDemo'));
    await tab(page, 'pass');
    check('saknad serie hämtas i bakgrunden', await page.$$eval('#list .spark', l => l.some(e => e.textContent.includes('hämtas'))));
    await W(2500);
    check('vind efter hämtning', (await sp()).includes('m/s'), await sp());
    await tab(page, 'installn'); await page.click('[data-pref=spark][data-v=precip]'); await tab(page, 'pass'); await W(300);
    check('nederbörd på passkortet', /mm|Uppehåll/.test(await sp()), await sp());
    await tab(page, 'installn'); await page.click('[data-pref=spark][data-v=off]');
    await page.uncheck('input[data-pref=wx]'); await tab(page, 'pass'); await W(300);
    check('inget diagram', !(await page.$('#list .spark')));
    check('ingen väderrad', !(await page.$('#list .wx')));
    await page.reload(); await W(600);
    check('inställningar sparas', await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('fd_prefs')); return p.spark === 'off' && p.theme === 'dark' && !p.wx && !document.querySelector('#list .spark'); }));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vädret följer sommar- och vintertid'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { timezoneId: 'Europe/Stockholm' } });
    // Som Open-Meteo: fast förskjutning för hela svaret (den som gäller nu), temperaturen är UTC-timmen
    const now = new Date(), off = await page.evaluate(() => -new Date().getTimezoneOffset() * 60);
    await ctx.route(/(archive-)?api\.open-meteo\.com/, r => { const u = new URL(r.request().url()), s = u.searchParams.get('start_date'), e = u.searchParams.get('end_date');
      const time = [], T = [], days = []; for (let d = Date.parse(s + 'T00:00Z'); d <= Date.parse(e + 'T00:00Z'); d += 864e5) { days.push(new Date(d).toISOString().slice(0, 10));
        for (let h = 0; h < 24; h++) { const t = d + h * 36e5; time.push(new Date(t).toISOString().slice(0, 16)); T.push(new Date(t - off * 1000).getUTCHours()); } }
      const sun = z => days.map(d => new Date(Date.parse(d + 'T' + z + 'Z') + off * 1000).toISOString().slice(0, 16)), c = v => time.map(() => v);
      r.fulfill({ json: { timezone: 'Europe/Stockholm', utc_offset_seconds: off, hourly: { time, temperature_2m: T, relative_humidity_2m: c(80), pressure_msl: c(1010), wind_speed_10m: c(3), wind_gusts_10m: c(5), wind_direction_10m: c(200), cloud_cover: c(50), precipitation: c(1), weather_code: c(3) },
        daily: { time: days, sunrise: sun('02:53'), sunset: sun('19:02') } } }); });
    const wx = (date, start, end, dateEnd) => page.evaluate(p => fetchWeather(p), { date, start, end, dateEnd, lat: 59.45, lon: 16.8 });
    const y = now.getFullYear() - 1, so = await wx(y + '-08-08', '06:00', '10:00'), vi = await wx(y + '-01-15', '19:00', '23:00');
    const at = (w, h) => w.series.temp[w.series.time.findIndex(t => t.endsWith('T' + h))];
    check('sommarpass: 06:00 svensk tid är 04 UTC', at(so, '06:00') === 4 && so.sunrise === '04:53' && so.sunset === '21:02', [at(so, '06:00'), so.sunrise, so.sunset]);
    check('vinterpass: 23:00 svensk tid är 22 UTC', at(vi, '23:00') === 22 && vi.sunrise === '03:53', [at(vi, '23:00'), vi.sunrise]);
    check('dagarna före är hela dygn', [so, vi].every(w => w.pre.length === 3 && w.pre.every(d => d.precip === 24)), [so.pre.map(d => d.precip), vi.pre.map(d => d.precip)]);
    const pol = await page.evaluate(() => localTimes({ timezone: 'Europe/Stockholm', utc_offset_seconds: 3600, hourly: { time: ['2026-06-20T00:00'] }, daily: { sunrise: ['2026-06-20T00:00'], sunset: ['2026-06-21T00:00'] } }).daily);
    check('midnattssol lämnas orörd', pol.sunrise[0] === '2026-06-20T00:00' && pol.sunset[0] === '2026-06-21T00:00', pol);
    const ok = await wx('2025-10-25', '20:00', '08:00', '2025-10-26'), mr = await wx('2025-03-29', '20:00', '08:00', '2025-03-30');
    check('natten i oktober: inga dubbla timmar, all nederbörd med', new Set(ok.series.time).size === ok.series.time.length && ok.precip === 14 && at(ok, '08:00') === 7, [ok.precip, at(ok, '08:00')]);
    check('natten i mars: timmen 02 finns inte', !mr.series.time.includes('2025-03-30T02:00') && mr.precip === 12 && at(mr, '08:00') === 6, [mr.precip, at(mr, '08:00')]);
    // sparat väder från fel halvår hämtas om när kortet visas, övrigt lämnas i fred
    await page.evaluate(async w => { const mk = (id, date, f) => ({ id, date, start: '06:00', end: '10:00', water: 'Testsjön', lat: 59.45, lon: 16.8, photos: [], catches: [], updatedAt: f, weather: { ...w, dst: undefined, temp: 99, fetchedAt: f } });
      for (const p of [mk('fel', '2025-08-08', '2025-12-10T12:00:00Z'), mk('ratt', '2025-08-07', '2025-08-09T12:00:00Z')]) { p.weather.key = wxKey(p); await put('passes', p); } all = await getAll('passes'); refresh(); }, so);
    await tab(page, 'pass'); for (const id of ['ratt', 'fel']) { await page.$eval(`.card[data-id=${id}]`, e => e.scrollIntoView()); await W(1000); }
    const s = await page.evaluate(() => Object.fromEntries(passes.map(p => [p.id, p.weather && [p.weather.temp, p.weather.dst || 0]])));
    check('gammalt fel rättas, rätt väder rörs inte', s.fel[0] === 6 && s.fel[1] === 1 && s.ratt[0] === 99, s);
    await ctx.close();
  },
  async 'Vädret i Sverige från egen server'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, ctx: { timezoneId: 'Europe/Stockholm' } });
    const urls = [], om = []; let lage = 'ok';
    await ctx.route(/open-meteo\.com/, r => { om.push(r.request().url()); return r.fallback(); });
    await ctx.route(/metedagboken-vader\./, r => { const u = new URL(r.request().url()), t0 = +u.searchParams.get('fran'), n = +u.searchParams.get('timmar'); urls.push(u);
      if (lage === 'fel') return r.fulfill({ status: 502, json: { fel: 'nere' } });
      const time = Array.from({ length: n }, (_, i) => t0 + i * 3600), c = v => time.map(() => v);
      r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { hourly: { time, temperature_2m: time.map((t, i) => lage === 'tomt' && i > n - 5 ? null : t / 3600 % 24), relative_humidity_2m: c(80), pressure_msl: c(1010), wind_speed_10m: c(3), wind_gusts_10m: c(5), wind_direction_10m: c(200), cloud_cover: c(50), precipitation: c(1), weather_code: c(3) } } }); });
    const wx = (date, start, end, dateEnd, o) => page.evaluate(p => fetchWeather(p), { date, start, end, dateEnd, lat: 59.45, lon: 16.8, ...o });
    const at = (w, h) => w.series.temp[w.series.time.findIndex(t => t.endsWith('T' + h))], min = s => +s.slice(0, 2) * 60 + +s.slice(3);
    await page.evaluate(() => { wxDown = 0; }); urls.length = om.length = 0; // appen frågade redan vid start, innan servern svarade
    const so = await wx('2025-08-08', '06:00', '10:00'), vi = await wx('2025-01-15', '19:00', '23:00');
    check('rätt timme sommar och vinter', at(so, '06:00') === 4 && at(vi, '23:00') === 22, [at(so, '06:00'), at(vi, '23:00')]);
    check('historiken används, inte Open-Meteo', !om.length && urls.every(u => u.pathname === '/historik') && /öppna data/.test(so.source), [om, so.source]);
    check('dagarna före är hela dygn', [so, vi].every(w => w.pre.length === 3 && w.pre.every(d => d.precip === 24)), so.pre.map(d => d.precip));
    check('solen upp och ned', Math.abs(min(so.sunrise) - (4 * 60 + 57)) < 6 && Math.abs(min(so.sunset) - (20 * 60 + 58)) < 6, [so.sunrise, so.sunset]);
    const ok = await wx('2025-10-25', '20:00', '08:00', '2025-10-26'), mr = await wx('2025-03-29', '20:00', '08:00', '2025-03-30');
    check('nätterna då klockan ställs om', ok.precip === 14 && at(ok, '08:00') === 7 && mr.precip === 12 && at(mr, '08:00') === 6, [ok.precip, mr.precip]);
    urls.length = 0; const la = await wx('2025-07-01', '08:00', '20:00', '2025-07-14');
    check('långt pass delas i flera frågor', urls.length === 2 && la.precip === 13 * 24 + 13, [urls.length, la.precip]);
    const nat = await page.evaluate(() => [[55.6, 13], [57.64, 18.29], [65.83, 24.12], [58.4, 14.6], [55.68, 12.57], [56.03, 12.6], [60.1, 19.94], [59.9, 10.75], [55.1, 14.7], [65.85, 24.17], [51.5, 0]].map(a => +inSweden(...a)).join(''));
    check('Sveriges gräns', nat === '11110000000', nat);
    const ar = await page.evaluate(async () => { const j = await wxAround(59.45, 16.8, 1, 7); return { n: j.hourly.time.length, d: j.daily.time.length, a: j.hourly.time[0] === addDays(todayStr(), -1) + 'T00:00', b: j.hourly.time.at(-1) === addDays(todayStr(), 6) + 'T23:00' }; });
    check('prognosen: i går till och med sex dagar fram', ar.d === 8 && ar.a && ar.b && !om.length && urls.at(-1).pathname === '/prognos', ar);
    urls.length = 0; await wx('2025-08-08', '06:00', '10:00', '', { lat: 55.68, lon: 12.57 });
    check('utomlands: Open-Meteo direkt', !urls.length && om.length === 1, [urls.length, om.length]);
    lage = 'tomt'; await wx('2025-08-08', '06:00', '10:00'); check('luckor i svaret: reserven', om.length === 2);
    lage = 'fel'; urls.length = 0; const re = await wx('2025-08-08', '06:00', '10:00'); await wx('2025-08-09', '06:00', '10:00');
    check('servern nere: reserven, och servern får vila', om.length === 4 && urls.length === 1 && /historik \(ERA5\)/.test(re.source), [om.length, urls.length, re.source]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Platssökning med eget namnregister'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const filer = [], om = []; let nere = false; const rad = (...x) => x.join('\t');
    const F = { lan: ['+', rad('Långtjärnen', 's', 59, 12, 'Mo, Tanums kommun', 'SE')], lang: ['+'], 'lang-': [rad('Lång udde', 'v', 59, 12, 'X kommun', 'SE')],
      langt: [rad('Långtjärnen', 's', 59, 12, 'Mo, Tanums kommun', 'SE'), rad('Långtjärnen', 's', 61, 14.5, 'Venjan, Mora kommun', 'SE'), rad('Långtjärnen', 's', 57.2, 14.1, 'Voxtorp, Värnamo kommun', 'SE'), rad('Långtjärnsbäcken', 'a', 60, 13, 'Y kommun', 'SE')],
      kop: [rad('Köpenhamn', 'o', 58, 13, 'Vara kommun', 'SE'), rad('Köpenhamn', 'T', 55.68, 12.57, 'Huvudstadsregionen', 'DK', 1153615, 'Copenhagen'), rad('Köping', 'T', 59.5, 16, 'Köpings kommun', 'SE', 18000)],
      fur: [rad('Fúresø', 's', 55.8, 12.4, 'Huvudstadsregionen', 'DK')], rin: [rad('Västra Ringsjön', 's', 55.9, 13.4, 'Höörs kommun', 'SE'), rad('Ringsjön', 's', 57, 13, 'Marks kommun', 'SE')] };
    await ctx.route(/open-meteo\.com/, r => { om.push(r.request().url()); return r.fallback(); });
    await ctx.route(/metedagboken-vader\..*\/platser\//, r => { const f = decodeURIComponent(new URL(r.request().url()).pathname).split('/').pop().replace('.txt', ''); filer.push(f); const h = { 'access-control-allow-origin': '*' };
      return nere ? r.abort() : F[f] ? r.fulfill({ headers: h, contentType: 'text/plain; charset=utf-8', body: F[f].join('\n') }) : r.fulfill({ status: 404, headers: h, json: { fel: 'Finns inte' } }); });
    const s = q => page.evaluate(q => placeSearch(q).then(r => r.map(placeTxt)), q);
    await page.evaluate(async () => { const n = new Date().toISOString(); await put('passes', { id: 'h', date: '2026-06-01', water: 'Hemma', lat: 57.1, lon: 14, photos: [], catches: [], createdAt: n, updatedAt: n }); all = await getAll('passes'); refresh(); });
    const la = await s('långtjärnen'); check('närmast egna vatten först, delade filer följs', la[0] === 'Långtjärnen, sjö, Voxtorp, Värnamo kommun' && la.length === 3 && filer.join() === 'lan,lang,langt', [la, filer]);
    check('bara de första bokstäverna skickas', filer.every(f => f.length <= 5));
    check('kommunen i sökningen', (await s('Långtjärnen Mora')).join() === 'Långtjärnen, sjö, Venjan, Mora kommun');
    const ko = await s('Köpenhamn'); check('storstad utomlands före byar, annars Sverige först', ko[0] === 'Köpenhamn (Copenhagen), ort, Huvudstadsregionen, Danmark' && ko[1].includes('Vara'), ko);
    check('annat namn och utan prickar', (await s('furesö'))[0].startsWith('Fúresø') && (await s('kopenhamn')).length === 2);
    const ri = await s('Ringsjön'); check('Västra Ringsjön hittas på Ringsjön', ri.length === 2 && ri[0].startsWith('Ringsjön'), ri);
    check('Open-Meteo behövs inte när det finns träffar', !om.some(u => u.includes('geocoding')));
    check('ingen träff: reserven', (await s('qqqsjön'))[0].startsWith('Testsjön'));
    nere = true; check('servern nere: reserven', (await s('Åsnen'))[0].startsWith('Testsjön')); nere = false;
    await page.evaluate(() => openEdit(null)); await W(400);
    if (await page.$('#e_search')) { await page.fill('#e_search', 'långtjärnen'); await page.click('#eSearch'); await W(400);
      const t = await page.textContent('#geoRes'); check('källan visas', t.includes('Lantmäteriet och GeoNames'), t);
      await page.click('#geoRes button >> nth=0'); check('träffen sätter platsen', await page.$eval('#e_lat', e => e.value) === '57.2' && await page.$eval('#e_water', e => e.value) === 'Långtjärnen'); }
    else check('sökfältet finns', false);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Väderrutan: sol, måne, väder och fiskar'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { timezoneId: 'Europe/Stockholm' } });
    // astronomi: fullmåne 24 dec 2026 01:28 UTC, nymåne 9 dec 00:52 UTC; solnedgång jämförs med sunDay
    const a = await page.evaluate(() => { const su = sunDay('2026-06-21', 59.33, 18.07), t0 = new Date('2026-06-21T12:00').getTime(), ev = astroEvents(t0, t0 + 12 * 36e5, 59.33, 18.07).find(e => e.k === 'sol' && !e.up), d = new Date(ev.t);
      return { full: AST.phase(Date.parse('2026-12-24T01:28Z')), ny: AST.phase(Date.parse('2026-12-09T00:52Z')), kv: AST.phase(Date.parse('2026-12-17T05:43Z')), diff: Math.abs(d.getHours() * 60 + d.getMinutes() - su.ss) }; });
    check('månens fas räknas för tidpunkten', Math.abs(a.full - .5) < .01 && (a.ny < .01 || a.ny > .99) && Math.abs(a.kv - .25) < .015, a);
    check('solnedgången stämmer med sunDay', a.diff <= 3, a);
    // ett nattpass där vädret hämtades innan tiderna fylldes i (standardfönstret 16–10)
    await page.evaluate(async () => { const now = new Date().toISOString(), date = '2026-09-19';
      const time = Array.from({ length: 24 }, (_, i) => { const t = new Date(date + 'T13:00'); t.setHours(t.getHours() + i); return t.toLocaleDateString('sv-SE') + 'T' + pad2(t.getHours()) + ':00'; });
      const p = { id: 'vx1', date, dateEnd: '2026-09-20', start: '19:00', end: '12:00', water: 'Kyrkviken', lat: 59.33, lon: 14.53, photos: [], createdAt: now, updatedAt: now,
        catches: [{ id: 'c1', species: 'Karp', weight: 11.8, time: '23:40', count: 1 }, { id: 'c2', species: 'Karp', weight: 17.9, time: '05:55', date: '2026-09-20', count: 1 }],
        events: [{ id: 'e1', type: 'lost', cause: 'krok', time: '02:15', date: '' }],
        weather: { temp: 14, pressure: 1008, trend: 0, wind: 6, gust: 14, dir: 225, cloud: 80, precip: 1, code: 61, key: '59.330|14.530|2026-09-19|2026-09-20||', series: { time, pressure: time.map((_, i) => 1008 + i / 4), temp: time.map(() => 14), wind: time.map(() => 6), gust: time.map(() => 12), cloud: time.map(() => 80), precip: time.map(() => 0), from: 3, to: 21 } } };
      await put('passes', p); all = await getAll('passes'); refresh(); });
    await tab(page, 'pass'); await W(300);
    check('väderrutor långt ner ritas inte förrän de närmar sig skärmen', await page.$eval('.card[data-id=vx1] .spark', e => e.getBoundingClientRect().top < innerHeight + 600 || e.innerHTML === '<svg></svg>'));
    await page.$eval('.card[data-id=vx1]', e => e.scrollIntoView()); await W(1500);
    const st = await page.evaluate(() => { const p = passes.find(x => x.id === 'vx1'); return { key: p.weather.key === wxKey(p), start: p.weather.series.time[p.weather.series.from], code: Array.isArray(p.weather.series.code) }; });
    check('gammalt väder hämtas om med passets tider', st.key && st.start.endsWith('19:00') && st.code, st);
    const txt = await page.$eval('.card[data-id=vx1] .spark', e => e.textContent);
    check('klockslag för fångster och tappad fisk', ['23:40', '05:55', '02:15'].every(t => txt.includes(t)), txt);
    check('passets start och slut på tidsaxeln', txt.includes('19:00') && txt.includes('12:00'), txt);
    check('sol upp och ned', /↓ 19:1\d/.test(txt) && /↑ 06:[34]\d/.test(txt), txt);
    check('väderikoner och måne', await page.$eval('.card[data-id=vx1] .spark svg', s => s.innerHTML.includes('#8fd0ff') || s.innerHTML.includes('#eef2f7')) , '');
    check('tappad fisk har egen etikett', await page.$eval('.card[data-id=vx1] .spark', e => [...e.querySelectorAll('title')].some(t => t.textContent.startsWith('Tappad') && t.textContent.includes('02:15'))));
    await page.click('.card[data-id=vx1]'); await W(600);
    check('samma panel i passvyn med temperatur', await page.$eval('#viewSheet .chart.sky', e => e.textContent.includes('Lufttryck och temperatur') && e.textContent.includes('°')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Välkomstruta och nyheter'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, welcome: true, viewport: { width: 390, height: 844 } });
    check('välkomstrutan visas första gången', !!(await page.$('#welcome[open]')));
    const t = await page.textContent('#welcome');
    check('förklarar loggning, synk och hemskärm', ['Nytt pass', 'Dropbox', 'hemskärmen', 'Facebook'].every(x => t.includes(x)));
    check('rutan ryms på mobilen', await page.$eval('#welcome', d => d.getBoundingClientRect().right <= 390 && d.getBoundingClientRect().left >= 0));
    await page.click('#wSync'); await W(200);
    check('"Ställ in synk" öppnar synkfliken', !(await page.$('#welcome[open]')) && !(await page.$eval('#tab-sync', e => e.hidden)));
    await page.reload(); await W(500);
    check('visas inte igen', !(await page.$('#welcome[open]')));
    // befintlig användare med en ny nyhet
    await page.evaluate(() => localStorage.setItem('fd_news', 'gammal')); await page.reload(); await W(500);
    check('ny nyhet visas för befintliga användare', !!(await page.$('#welcome[open]')) && (await page.textContent('#welcome')).includes('Nytt i Metedagboken') && (await page.textContent('#welcome')).includes('På gång') === (await page.evaluate(() => NYHET.kommande.length > 0)));
    await page.click('#wClose'); await W(300); await page.reload(); await W(1000);
    check('nyheten visas bara en gång', !(await page.$('#welcome[open]')));
    await page.evaluate(() => localStorage.setItem('fd_news', '2026-12-05c')); await page.reload(); await W(1000);
    { const t = await page.textContent('#welcome');
      check('bara nyheter sedan senaste besöket', t.includes('Sedan ditt senaste besök') && /version 2026-12-(0[789]|[12]\d)/.test(t) && t.includes('fler ändringar tidigare') && !t.includes('Live-läge') && !t.includes('Omkrets'), t.slice(0, 300)); }
    await page.click('#wClose'); await W(300);
    await tab(page, 'installn'); await page.click('#pNews'); await W(200);
    check('hela loggen under Inställningar', (await page.textContent('#welcome')).includes('Omkrets') && (await page.textContent('#welcome')).includes('Inköpslista'));
    await page.click('#wClose'); await W(200);
    await tab(page, 'installn'); await page.click('#pWelcome'); await W(200);
    check('kan öppnas igen från Inställningar', (await page.textContent('#welcome')).includes('Välkommen'));
    await page.keyboard.press('Escape'); await W(200);
    check('stängs med Escape', !(await page.$('#welcome[open]')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Inköpslista med avbockning och synk'(b, base) {
    const drive = createDrive();
    const A = await newApp(b, base, drive, { import: false, viewport: { width: 390, height: 844 } }), page = A.page;
    await tab(page, 'shop'); await W(200);
    check('tom lista förklarar', (await page.textContent('#shopList')).includes('Listan är tom'));
    for (const t of ['Tigernötter', 'Krokar storlek 6', 'Pellets']) { await page.fill('#shopIn', t); await page.press('#shopIn', 'Enter'); await W(150); }
    const items = () => page.$$eval('#shopList li:not(.done) span', l => l.map(e => e.textContent));
    check('tre saker i ordning', JSON.stringify(await items()) === JSON.stringify(['Tigernötter', 'Krokar storlek 6', 'Pellets']), await items());
    check('fältet är tomt och redo för nästa', await page.$eval('#shopIn', e => e.value === '' && document.activeElement === e));
    check('antal syns på fliken', (await page.textContent('#shopBadge')) === '3');
    await page.fill('#shopIn', ' tigernötter '); await page.click('#shopForm button'); await W(200);
    check('dubblett läggs inte till', (await items()).length === 3);
    await page.check('#shopList li:has-text("Tigernötter") input'); await W(600);
    check('avbockad flyttas till Handlat', !(await items()).includes('Tigernötter') && (await page.textContent('.sdone')).includes('Tigernötter'));
    check('antal minskar', (await page.textContent('#shopBadge')) === '2');
    await page.fill('#shopIn', 'Tigernötter'); await page.press('#shopIn', 'Enter'); await W(200);
    check('handlad sak kan läggas tillbaka genom att skriva den igen', (await items()).includes('Tigernötter') && !(await page.$('.sdone')));
    await page.check('#shopList li:has-text("Pellets") input'); await W(600);
    await page.click('.sdone li:has-text("Pellets") input'); await W(300);
    check('urbockad kommer tillbaka', (await items()).includes('Pellets'));
    await page.click('#shopList li:has-text("Krokar") .sdel'); await W(300);
    check('ta bort', !(await items()).some(x => x.startsWith('Krokar')));
    await page.check('#shopList li:has-text("Pellets") input'); await W(600); await page.click('#shopClear'); await W(300);
    check('rensa handlat', !(await page.$('.sdone')) && (await items()).length === 1);
    await page.fill('#shopIn', 'Boilies https://www.testshop.se/beten/krill-15mm?x=1'); await page.press('#shopIn', 'Enter'); await W(200);
    const lnk = () => page.$$eval('#shopList .slink', l => l.map(a => [a.closest('li').querySelector('label span').textContent, a.getAttribute('href'), a.target, a.rel, a.textContent].join('|')));
    check('namn och länk i samma fält', JSON.stringify(await lnk()) === JSON.stringify(['Boilies|https://www.testshop.se/beten/krill-15mm?x=1|_blank|noopener noreferrer|🔗 testshop.se']), await lnk());
    await page.fill('#shopIn', 'https://testshop.se/p/rosa-popup-12mm.html'); await page.press('#shopIn', 'Enter'); await W(200);
    check('bara en länk får namn ur adressen', (await items()).includes('Rosa popup 12mm'), await items());
    await page.click('li:has-text("Tigernötter") [data-sed]'); await page.fill('[data-sform] [name=u]', 'javascript:alert(1)'); await page.click('[data-sform] [type=submit]'); await W(200);
    check('fel adress stoppas', !!(await page.$('[data-sform]')) && (await lnk()).length === 2);
    await page.fill('[data-sform] [name=u]', 'testshop.se/tigernotter'); await page.click('[data-sform] [type=submit]'); await W(200);
    check('länk läggs till på en sak som finns', (await lnk()).some(x => x.startsWith('Tigernötter|https://testshop.se/tigernotter|')), await lnk());
    check('ingen sidledsrullning på inköpslistan', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const t of ['Boilies', 'Rosa popup']) { await page.click(`#shopList li:has-text("${t}") [data-sdel]`); await W(150); }
    await page.reload(); await W(600); await tab(page, 'shop'); await W(200);
    check('sparas efter omladdning', (await lnk()).length === 1 && JSON.stringify(await items()) === '["Tigernötter"]', await items());
    check('förslag från tidigare', await page.$$eval('#shopSug option', o => o.map(x => x.value).includes('Pellets')));
    await page.click('#syncPill'); await W(2500);
    const B = await newApp(b, base, drive, { import: false }); await B.page.click('#syncPill'); await W(2500);
    await tab(B.page, 'shop'); await W(200);
    check('länken synkas', (await B.page.getAttribute('#shopList .slink', 'href')) === 'https://testshop.se/tigernotter');
    check('synkas till andra enheten', JSON.stringify(await B.page.$$eval('#shopList li:not(.done) span', l => l.map(e => e.textContent))) === '["Tigernötter"]');
    check('inga sidfel', !page.errors.length && !B.page.errors.length, [...page.errors, ...B.page.errors]); await A.ctx.close(); await B.ctx.close();
  },
  async 'Säsongshjul: egna planer'(b, base) {
    const drive = createDrive();
    const A = await newApp(b, base, drive), page = A.page;
    await tab(page, 'prognos'); await W(300);
    check('Mina planer visas under hjulet', (await page.textContent('#wPlans')).includes('Lägg in resor'));
    const d = n => page.evaluate(n => addDays(todayStr(), n), n);
    await page.click('#plNew'); await W(100);
    await page.fill('#plName', 'Resa till Frankrike'); await page.selectOption('#plType', 'resa');
    await page.fill('#plStart', await d(20)); await page.dispatchEvent('#plStart', 'change'); await page.fill('#plEnd', await d(26));
    await page.fill('#plWater', 'Étang test'); await page.click('#plSave'); await W(300);
    check('planen ritas i hjulet', (await page.$$('.wplb.pl-resa')).length === 1 && (await page.$$('.wplo.pl-resa')).length === 1);
    { const t = await page.textContent('.pllist'); check('planen listas med datum och nedräkning', t.includes('Resa till Frankrike') && /om \d+ (dagar|veckor)/.test(t) && t.includes('Étang test') && /Toppfönster|Inget toppfönster/.test(t), t); }
    await page.click('#plNew'); await page.fill('#plName', 'Fel'); await page.fill('#plStart', await d(5)); await page.fill('#plEnd', await d(2)); await page.click('#plSave'); await W(200);
    check('slut före start stoppas', (await page.$$('.plrow')).length === 1);
    await page.click('#plCancel');
    await page.click('.wplb'); await W(150);
    check('tryck på planen visar detaljer', (await page.textContent('#wInfo')).includes('7 dagar'), await page.textContent('#wInfo'));
    await page.click('[data-pledit]'); await page.fill('#plName', 'Frankrike'); await page.click('#plSave'); await W(300);
    check('planen kan ändras', (await page.textContent('.pllist')).includes('Frankrike') && !(await page.textContent('.pllist')).includes('Resa till'));
    // mäskningskampanj som pågår kommer med
    await page.evaluate(async () => { const t = todayStr(); await saveRec({ id: 'kamp1', kind: 'campaign', name: 'Höstmäskning', water: 'Sjön', spot: '', start: t, end: addDays(t, 10), every: 2, items: [] }); renderWheel(); });
    await W(200);
    // kampanj på ett vatten räknar ihop passen
    await page.evaluate(async () => { const t = todayStr(); await saveRec({ id: 'kp1', date: addDays(t, -3), start: '06:00', end: '16:00', water: 'Kampsjön', catches: [{ id: 'c1', species: 'Karp', weight: 12.4 }, { id: 'c2', species: 'Karp', weight: 9, angler: 'Olle' }] }); await saveRec({ id: 'kp2', date: addDays(t, -1), start: '06:00', end: '16:00', water: 'Kampsjön', catches: [] }); await saveRec({ id: 'kp3', date: addDays(t, -1), water: 'Annat vatten', catches: [{ id: 'c3', species: 'Karp', weight: 20 }] }); refresh(); });
    await page.click('#plNew'); await page.selectOption('#plType', 'kamp'); await W(50);
    check('kampanj börjar i dag', (await page.inputValue('#plStart')) === await d(0) && (await page.textContent('#plWLbl')) === 'Vatten');
    await page.fill('#plStart', await d(-10)); await page.fill('#plName', 'Höstkampanj'); await page.click('#plSave'); await W(200);
    check('kampanj utan vatten stoppas', !(await page.textContent('.pllist')).includes('Höstkampanj'));
    await page.fill('#plWater', 'Kampsjön'); await page.click('#plSave'); await W(300);
    { const t = await page.textContent('.pllist'); check('kampanjen räknar passen i vattnet', t.includes('Höstkampanj') && t.includes('2 pass · 1 fisk · största 12,4 kg karp · 20 h, 0,5 fisk/10 h') && (await page.$$('.wplb.pl-kamp')).length === 1, t); }
    await page.evaluate(async () => { const t = todayStr(); await saveRec({ id: 'kp4', date: addDays(t, -2), start: '06:00', end: '16:00', water: 'Kampsjön', catches: [{ id: 'c4', species: 'Braxen', weight: 14, count: 1 }, { id: 'c5', species: 'Spegelkarp', weight: 8 }] }); refresh(); });
    await page.click('.plrow:has-text("Höstkampanj") [data-pledit]'); await W(100);
    check('målart finns bara på kampanj', await page.isVisible('#plTarget') && (await page.selectOption('#plType', 'resa'), !(await page.isVisible('#plTarget'))));
    await page.selectOption('#plType', 'kamp'); await page.fill('#plTarget', 'Karp'); await page.click('#plSave'); await W(300);
    { const t = await page.textContent('.plrow:has-text("Höstkampanj")'); check('kampanj med målart räknar bara den', t.includes('Målart: Karp') && t.includes('3 pass · 2 karp · största 12,4 kg karp · 30 h, 0,7 per 10 h · 1 av annan art'), t); }
    check('mäskningskampanj visas som plan', (await page.textContent('.pllist')).includes('Höstmäskning') && (await page.$$('.wplb.pl-mask')).length === 1);
    await page.click('#syncPill'); await W(2500);
    const B = await newApp(b, base, drive, { import: false }); await B.page.click('#syncPill'); await W(2500);
    await tab(B.page, 'prognos'); await W(300);
    check('planen synkas', (await B.page.textContent('#wPlans')).includes('Frankrike'));
    page.once('dialog', x => x.accept()); await page.click('[data-pldel][aria-label="Ta bort Frankrike"]'); await W(300);
    check('planen kan tas bort', !(await page.textContent('#wPlans')).includes('Frankrike'));
    check('inga sidfel', !page.errors.length && !B.page.errors.length, [...page.errors, ...B.page.errors]); await A.ctx.close(); await B.ctx.close();
  },
  async 'Säsongshjul: mängd- och specimenfiske'(b, base) {
    if (/const SHOW_WHEEL=false/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'vatten.js'), 'utf8'))) {
      const { ctx, page } = await newApp(b, base); await tab(page, 'prognos'); await W(300);
      check('hjulet är avstängt och dolt', await page.$eval('#wheel', e => e.hidden && !e.innerHTML));
      check('inga sidfel', !page.errors.length, page.errors); await ctx.close(); return;
    }
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'prognos'); await W(300);
    check('hjulet ritas med en ring per art', await page.$$eval('.wseg', l => l.length) === 24 * (await page.$$eval('.wwins li', l => l.length)));
    { const t = await page.textContent('.wwins'); check('Färna och Karp finns', ['Färna', 'Karp'].every(x => t.includes(x)), t); }
    check('bästa perioder med datum', /\d+ (jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec)–\d+/.test(await page.textContent('.wwins')), await page.textContent('.wwins'));
    check('nu-visare och mitten', (await page.textContent('#wheel svg')).includes('Nu'));
    await page.click('[data-wmode=spec]'); await W(200);
    check('specimenläget visar storfiskgräns', (await page.textContent('.wwins')).includes('stor = minst'));
    check('rubrik Storfiskfönster', (await page.textContent('.wh3')) === 'Storfiskfönster');
    await page.click('.wseg[data-ws="0"][data-wk="10"]'); await W(150);
    check('tryck på fält visar detaljer', (await page.textContent('#wInfo')).includes('jun'), await page.textContent('#wInfo'));
    await W(400);
    check('Storfiskregistret används i specimenläget', (await page.textContent('#wheel')).includes('Sportfiskarnas Storfiskregistret') && await page.isChecked('#wsfr'));
    await page.click('.wwins li[data-wsp="1"]'); await W(150);
    check('art lyser upp i hjulet', await page.$eval('.wring[data-wr="1"]', e => e.classList.contains('on') && getComputedStyle(e.querySelector('.wseg')).fill === 'rgb(255, 45, 45)') && !!(await page.$('.wsvg.hl')) && !(await page.$('.wring[data-wr="0"].on')));
    await page.click('.wwins li[data-wsp="1"]'); await W(150);
    check('nytt tryck släcker', !(await page.$('.wsvg.hl')) && !(await page.$('.wring.on')));
    await page.click('.wwins li[data-wsp="0"]'); await W(150);
    await page.click('.wh3'); await W(150);
    check('tryck utanför släcker', !(await page.$('.wsvg.hl')) && !(await page.$('.wwins li.on')));
    await page.click('.wpick summary'); await W(150);
    await page.check('[data-wpick="Sutare"]'); await W(250);
    check('vald art visas i hjulet', (await page.$$eval('.wsp', e => e.map(x => x.textContent))).join() === 'Sutare' && !!(await page.$('.wpick[open]')));
    await page.selectOption('#wwater', { index: 1 }); await W(250);
    check('artvalet gäller oavsett vatten', (await page.$$eval('.wsp', e => e.map(x => x.textContent))).join() === 'Sutare');
    await page.selectOption('#wwater', ''); await W(200);
    await page.click('#wpickAuto'); await W(250);
    check('Visa mina vanligaste återställer', (await page.$$eval('.wsp', e => e.length)) > 1 && (await page.evaluate(() => (JSON.parse(localStorage.fd_prefs || '{}').wheelSp || []).length)) === 0);
    check('länk till Bli medlem', !!(await page.$('.sfrjoin a[href="https://www.sportfiskarna.se/medlem/bli-medlem/"]')));
    await page.click('.wseg[data-ws="0"][data-wk="8"]'); await W(150);
    check('detaljer visar reggor från registret', /Storfiskregistret: \d+ reggor/.test(await page.textContent('#wInfo')), await page.textContent('#wInfo'));
    await page.selectOption('#wlan', 'Skåne'); await W(200);
    check('län kan väljas', (await page.inputValue('#wlan')) === 'Skåne');
    await page.uncheck('#wsfr'); await W(200);
    check('registret kan slås av', !(await page.textContent('#wheel')).includes('Sportfiskarnas Storfiskregistret') && !(await page.$('#wlan')));
    await page.check('#wsfr'); await W(200); await page.selectOption('#wlan', ''); await W(200);
    await page.reload(); await W(600); await tab(page, 'prognos'); await W(300);
    check('läget sparas', (await page.textContent('.wh3')) === 'Storfiskfönster');
    // reggagräns styr vad som räknas som stor fisk
    await tab(page, 'rekord'); await W(200); await page.evaluate(() => document.querySelector('#regBox').open = true);
    await page.fill('#regPaste', 'Karp\t12 000'); await page.click('#regParse'); await page.click('#regSave'); await W(400);
    await tab(page, 'prognos'); await W(300);
    check('reggagränsen används för stor fisk', (await page.textContent('.wwins')).includes('minst 12 kg (regga)'), await page.textContent('.wwins'));
    await page.selectOption('#wwater', { index: 1 }); await W(200);
    check('filter på vatten', await page.$$eval('.wseg', l => l.length) > 0);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Sök fiskar utan fångstdag'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'pass'); await W(300);
    const expected = fixtures().passes.filter(p => p.dateEnd && p.dateEnd > p.date && !p.pbOnly && p.catches.some(c => c.species && !c.date));
    check('notis om saknad fångstdag', (await page.textContent('#dayNote')).includes('saknar fångstdag'), await page.textContent('#dayNote'));
    await page.click('#dayShow'); await W(300);
    const n0 = await page.$$eval('#list .card', l => l.length);
    check('filtret visar rätt pass', n0 === expected.length, n0 + ' av ' + expected.length);
    check('fisken märks "dag saknas"', await page.$$eval('#list .card', l => l.every(c => c.textContent.includes('dag saknas'))));
    await page.click('#list .card'); await W(300); await page.click('#vEdit'); await W(300);
    check('tom dag markeras i redigeringen', await page.$$eval('select[data-k=cdate].miss', l => l.length) > 0);
    for (const sel of await page.$$('select[data-k=cdate].miss')) await sel.selectOption({ index: 1 });
    check('markeringen försvinner när dagen är vald', !(await page.$('select[data-k=cdate].miss')));
    await page.click('#eSave'); await W(900);
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(400); }
    const n1 = await page.$$eval('#list .card', l => l.length);
    check('passet försvinner från listan när dagen är satt', n1 === n0 - 1, n0 + ' -> ' + n1);
    await page.click('#dayAll'); await W(300);
    check('visa alla pass igen', (await page.$$eval('#list .card', l => l.length)) > n1);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Wraps och riktmärke'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const addFish = async (spot, wraps, mark, weight) => {
      await nyttPass(page); await page.fill('#e_water', 'Wrapsjön'); await page.fill('#e_spot', spot); await page.fill('#e_date', '2025-06-10');
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', weight);
      await page.fill('.catchrow [data-k=wraps]', wraps);
      return async () => { await page.fill('.catchrow [data-k=mark]', mark); await page.click('#eSave'); await W(800); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    };
    let done = await addFish('Udden', '14', 'Vänstra eken', '12,5');
    check('meter visas medan man skriver (14 × 12 fot ≈ 51 m)', (await page.textContent('.catchrow [data-wm]')).includes('51 m'), await page.textContent('.catchrow [data-wm]'));
    await done();
    done = await addFish('Udden', '14', 'Vänstra eken', '9');
    check('riktmärket föreslås från tidigare fångst', await page.$$eval('#markList option', o => o.map(x => x.value).includes('Vänstra eken')));
    await done();
    await tab(page, 'installn'); await W(200);
    await page.fill('#pWrapFt', '13'); await page.press('#pWrapFt', 'Tab'); await W(200);
    check('wraplängd kan ändras', (await page.textContent('#pWrapM')).includes('3,96'), await page.textContent('#pWrapM'));
    await tab(page, 'pass'); await W(200);
    done = await addFish('Bryggan', '10', 'Bojen', '7'); await done();
    await page.click('#list .card:has-text("Bryggan")'); await W(300);
    check('passvyn visar wraps', (await page.textContent('#viewSheet')).includes('10 wraps mot Bojen') && (await page.textContent('#viewSheet')).includes('≈ 40 m'), await page.textContent('#viewSheet table'));
    await page.goBack(); await W(300);
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Wrapsjön"] td:first-child'); await W(400);
    const t = await page.textContent('.wraptab');
    check('sammanställning per riktmärke', t.includes('Vänstra eken') && t.includes('Bojen'), t);
    const row = await page.$$eval('.wraptab tbody tr', l => l.map(r => [...r.cells].map(c => c.textContent).join(' | ')));
    check('två fiskar på samma riktmärke och wraps', row.some(r => r.includes('Vänstra eken') && r.includes('≈ 51 m') && r.includes('| 2 |') && r.includes('12,5 kg')), row);
    check('tidigare fiskar behåller 12 fot', row.some(r => r.includes('Vänstra eken') && r.includes('51 m')) && row.some(r => r.includes('Bojen') && r.includes('40 m')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Riktmärke med bild och markering'(b, base) {
    const drive = createDrive();
    const { ctx, page } = await newApp(b, base, drive, { import: false, viewport: { width: 390, height: 844 } });
    await nyttPass(page); await page.fill('#e_water', 'Wrapsjön'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2025-06-10');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=wraps]', '14');
    check('kameraknappen kräver namn först', await page.$eval('[data-mkcam]', b => b.disabled));
    await page.fill('.catchrow [data-k=mark]', 'Vänstra eken'); await W(100);
    await page.click('[data-mkcam]'); await W(200);
    check('dialogen öppnas', !!(await page.$('#markDlg[open]')) && (await page.textContent('#markDlg')).includes('Vänstra eken'));
    check('kameran används på mobilen', await page.$eval('#mkCam', i => i.getAttribute('capture') === 'environment'));
    await page.setInputFiles('#mkPick', { name: 'sikt.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('#mkImg', { timeout: 5000 });
    check('spara kräver markering', await page.$eval('#mkSave', b => b.disabled));
    const box = await (await page.$('#mkImg')).boundingBox();
    await page.mouse.click(box.x + box.width * 0.25, box.y + box.height * 0.75); await W(200);
    const pos = await page.$eval('.mkpin', e => [parseFloat(e.style.left), parseFloat(e.style.top)]);
    check('markeringen hamnar där man tryckte', Math.abs(pos[0] - 25) < 3 && Math.abs(pos[1] - 75) < 3, pos);
    await page.click('#mkSave'); await W(400);
    check('miniatyr visas vid fisken', !!(await page.$('.catchrow .mkthumb img')));
    await page.click('#eSave'); await W(900);
    if (await page.$('#viewSheet:not([hidden])')) { check('passvyn visar miniatyren', !!(await page.$('#viewSheet .mkthumb'))); await page.goBack(); await W(300); }
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Wrapsjön"] td:first-child'); await W(400);
    await page.click('.wraptab .mkthumb'); await W(300);
    check('bilden kan visas från vattendraget', !!(await page.$('#markDlg[open] .mkpin')) && !(await page.$('#mkSave')));
    await page.click('#mkCancel'); await W(200);
    await page.click('#viewSheet [data-close]'); await W(300);
    await page.click('#syncPill'); await W(2500);
    const j = drive.json() || { passes: [] }, mk = j.passes.find(x => x.kind === 'mark');
    check('riktmärket och bilden synkas', !!mk && mk.name === 'Vänstra eken' && [...drive.files.values()].some(f => f.name.includes(mk.photos[0])), mk);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Ny individ från fliken och Target Fish'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await page.evaluate(async () => { const t = '2025-01-01T00:00:00.000Z', y = new Date().getFullYear();
      const cv = document.createElement('canvas'); cv.width = 600; cv.height = 400; const g = cv.getContext('2d'); g.fillStyle = '#3d5a4a'; g.fillRect(0, 0, 600, 400); g.fillStyle = '#b08a3c'; g.beginPath(); g.ellipse(300, 210, 210, 80, 0, 0, 7); g.fill();
      window.fiskB64 = cv.toDataURL('image/png').split(',')[1];
      await put('passes', { id: 'p1', date: (y - 1) + '-06-01', water: 'Tjärnen', photos: [], catches: [{ id: 'c1', species: 'Karp', weight: 9, count: 1, indiv: 'ivO' }], updatedAt: t });
      await put('passes', { id: 'ivO', kind: 'indiv', name: 'Gamling', species: 'Karp', water: 'Tjärnen', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh(); render(); });
    const PIC = Buffer.from(await page.evaluate(() => fiskB64), 'base64');
    const shot = async n => { if (!process.env.SHOT) return; for (const [k, w, h] of [['mobil', 390, 844], ['dator', 1200, 850]]) { await page.setViewportSize({ width: w, height: h }); await W(300); await page.screenshot({ path: `${process.env.SHOT}/tf-${n}-${k}.png` }); } };
    const outside = () => page.evaluate(() => JSON.stringify([passes.length, passes.flatMap(p => p.catches).length, Object.entries(PB).map(([k, v]) => [k, v.w && v.w.c.weight])]));
    const before = await outside();
    await tab(page, 'indiv'); await W(300);
    await page.click('#iNew'); await W(300);
    check('rutan Ny individ', (await page.textContent('#extTitle')) === 'Ny individ');
    await page.click('#xSave'); await W(150); check('art krävs', !!(await page.$('#extDlg[open]')));
    await page.fill('#nSp', 'Karp'); await page.click('#xSave'); await W(150);
    check('vatten krävs', !!(await page.$('#extDlg[open]')) && await page.evaluate(() => indivs.length) === 1);
    await page.fill('#nName', 'Stora <b>Berta'); await page.fill('#nWa', 'tjärnen'); await page.fill('#nNotes', 'Hack i stjärtfenan'); await page.check('#nTarget');
    await shot('ny-individ');
    await page.fill('#xAngler', 'Kalle'); await page.fill('#xWeight', '18,2');
    await page.setInputFiles('#xPh', { name: 'f.png', mimeType: 'image/png', buffer: PIC }); await page.waitForSelector('#xPhs [data-xs]');
    await page.fill('#xDate', ''); await page.click('#xSave'); await W(500);
    const b1 = await page.evaluate(() => { const i = indivs.find(x => x.name.includes('Berta')); return { id: i.id, sp: i.species, w: i.water, t: i.target, o: i.others, kind: i.kind }; });
    check('sparad med vattnets stavning, mål och fångst utan datum', b1.w === 'Tjärnen' && b1.sp === 'Karp' && b1.t.had.length === 0 && b1.o.length === 1 && !b1.o[0].date && b1.o[0].weight === 18.2 && b1.o[0].indiv === b1.id, b1);
    const body = () => page.textContent('#ivBody');
    check('individen öppnas', !!(await page.$('#indView[open]')) && (await body()).includes('Okänt datum') && (await body()).includes('Du har inte fångat den än') && !/NaN|Invalid|undefined/.test(await body()), await body());
    await shot('individ');
    await page.click('#ivCard'); await W(700); check('delakortet klarar okänt datum', (await page.textContent('#yrBody')).includes('okänt datum')); await page.keyboard.press('Escape'); await W(300);
    if (!(await page.$('#indView[open]'))) { await page.evaluate(id => openIndView(id), b1.id); await W(300); }
    // Datum i efterhand: bara den daterade räknas i kurvan
    await page.evaluate(async id => { await saveExt(id, { id: 'x2', indiv: id, species: 'Karp', date: '2024-07-01', weight: 17, photos: [] }); document.querySelector('#indView').close(); openIndView(id); }, b1.id); await W(300);
    check('fångst utan datum är inte med i kurvan', !(await page.$('#ivBody .gsvg')) && (await body()).includes('Första med datum') && !/NaN|Invalid/.test(await body()));
    // Art och vatten kan ändras när inget eget pass är kopplat
    await page.click('#ivEdit'); await page.fill('#ivSp', 'Spegelkarp'); await page.click('#ivSave'); await W(300);
    check('arten ändrad även på fångsterna', await page.evaluate(id => { const i = indivs.find(x => x.id === id); return i.species === baseName('Spegelkarp') && i.others.every(c => c.species === i.species); }, b1.id));
    await page.click('#ivEdit'); await page.fill('#ivSp', 'Karp'); await page.click('#ivSave'); await W(300);
    await page.click('#ivClose'); await W(200);
    await page.click('[data-iv="ivO"]'); await W(200); await page.click('#ivEdit'); check('inte när egna pass är kopplade', !(await page.$('#ivSp')));
    // En fisk man redan fångat blir mål: då krävs en ny fångst
    await page.click('#ivTarget'); await W(300); check('fånga igen', (await body()).includes('fånga den igen')); await page.click('#ivClose'); await W(200);
    await shot('fliken');
    await page.selectOption('#ishow', 'not'); await W(200); check('filter Inte fångade av mig', (await page.$$('#indivList [data-iv]')).length === 1 && (await page.textContent('#indivList')).includes('Berta'));
    await page.selectOption('#ishow', 'own'); await W(200); check('filter Fångade av mig', (await page.$$('#indivList [data-iv]')).length === 1 && (await page.textContent('#indivList')).includes('Gamling'));
    await page.selectOption('#ishow', 'target'); await W(200); check('filter Target Fish', (await page.$$('#indivList [data-iv]')).length === 2);
    check('statistik och rekord oförändrade', (await outside()) === before);
    // Idag: syns bland målen, även utan andra mål
    await tab(page, 'idag'); await W(400);
    const row = () => page.textContent(`[data-goaliv="${b1.id}"]`);
    check('bland målen på Idag', (await row()).includes('Berta') && (await row()).includes('Kvar') && (await page.$$('.gtarget')).length === 2, await page.textContent('#idag'));
    await page.$eval('.goalcard', e => e.scrollIntoView({ block: 'center' })); await shot('idag');
    // Sällskapets fångst räknas inte, den egna gör det
    const fang = angler => page.evaluate(async ([id, angler]) => { await put('passes', { id: 'p2', date: todayStr(), water: 'Tjärnen', photos: [], catches: [{ id: 'c2', species: 'Karp', weight: 18.5, count: 1, indiv: id, ...(angler ? { angler } : {}) }], updatedAt: new Date().toISOString() }); all = await getAll('passes'); refresh(); renderIdag(); }, [b1.id, angler]);
    await fang('Kalle'); check('sällskapets fångst når inte målet', (await row()).includes('Kvar'));
    await fang(''); check('egen fångst når målet', (await row()).includes('✓') && (await row()).includes('18,5 kg'), await row());
    check('gammal fångst räcker inte för fånga igen', (await page.textContent('[data-goaliv="ivO"]')).includes('Kvar'));
    await page.click(`[data-goaliv="${b1.id}"]`); await W(300); check('öppnar individen', (await body()).includes('Target Fish fångad'));
    await page.click('#ivTarget'); await W(300); await page.click('#ivClose'); await W(200); check('bort från målen', (await page.$$('.gtarget')).length === 1);
    // Utan fångst och utan namn
    await page.evaluate(() => openGoals(new Date().getFullYear())); await W(200); check('målrutan nämner Target Fish', (await page.textContent('#mqBody')).includes('Gamling')); await page.click('#glCancel');
    await tab(page, 'indiv'); await page.selectOption('#ishow', ''); await page.click('#iNew'); await W(200); await page.fill('#nSp', 'Gädda'); await page.fill('#nWa', 'Nya sjön'); await page.click('#xSave'); await W(400);
    check('utan fångst', await page.evaluate(() => { const i = indivs.find(x => x.water === 'Nya sjön'); return i.name === 'Gädda 1' && !i.others && !i.target; }) && !/NaN|Invalid|undefined/.test(await body())); await page.click('#ivClose'); await W(200);
    check('kortet säger Inga fångster än', (await page.textContent('#indivList')).includes('Inga fångster än'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Automatiska namn på individer'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    // Namnlösa individer (äldre data) får namn vid start, ett egnamn som ser ut som "Gräskarp 4" krockar inte
    await page.evaluate(async () => { const t = '2026-01-01T00:00:00.000Z';
      for (const r of [{ id: 'i1', kind: 'indiv', name: '', species: 'Gräskarp', water: 'A', createdAt: '2026-01-01' }, { id: 'i2', kind: 'indiv', name: 'gräskarp 4', species: 'Spegelkarp', water: 'A', createdAt: '2026-01-02' }, { id: 'i3', kind: 'indiv', species: 'Gräskarp', water: 'A', createdAt: '2026-01-03' }, { id: 'i4', kind: 'indiv', name: ' ', species: '', water: 'A', createdAt: '2026-01-04' }]) await put('passes', { ...r, updatedAt: t }); });
    await page.reload(); await W(1200);
    const nm = () => page.evaluate(() => Object.fromEntries(indivs.map(i => [i.id, i.name])));
    let n = await nm();
    check('namnlösa får namn vid start', n.i1 === 'Gräskarp 5' && n.i3 === 'Gräskarp 6' && n.i2 === 'gräskarp 4' && n.i4 === 'Fisk 1', n);
    // Ny individ utan namn från fångstformuläret
    await nyttPass(page); await page.fill('#e_water', 'A'); await page.fill('#e_date', '2026-06-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Gräskarp'); await page.fill('.catchrow [data-k=weight]', '9');
    await page.click('[data-indpick]'); await W(200);
    check('förslaget syns i fältet', (await page.getAttribute('#indNewName', 'placeholder')).includes('Gräskarp 7'));
    await page.click('#indNew'); await W(300);
    check('ny individ utan namn blir Gräskarp 7', (await page.textContent('[data-indpick]')).includes('Gräskarp 7'));
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    // Ta bort Gräskarp 6: numren byts inte om
    await page.evaluate(async () => { const i = indivs.find(x => x.id === 'i3'); await put('passes', { id: i.id, deleted: true, updatedAt: new Date().toISOString() }); all = await getAll('passes'); refresh(); });
    n = await nm(); check('numret står kvar när en annan tas bort', Object.values(n).includes('Gräskarp 7') && Object.values(n).includes('Gräskarp 5'), n);
    // Byt namn och töm namnet igen
    await tab(page, 'indiv'); await W(300);
    await page.click('[data-iv="i1"]'); await W(300);
    await page.click('#ivEdit'); await page.fill('#ivName', 'Stora gräsen'); await page.click('#ivSave'); await W(300);
    check('namnet kan bytas', (await nm()).i1 === 'Stora gräsen');
    await page.click('#ivEdit'); await page.fill('#ivName', ''); await page.click('#ivSave'); await W(300);
    check('tomt namn ger nästa lediga nummer', (await nm()).i1 === 'Gräskarp 8', await nm());
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Individer, återfångster och AI-jämförelse'(b, base) {
    const drive = createDrive();
    const { ctx, page } = await newApp(b, base, drive, { import: false });
    page.on('dialog', d => d.accept());
    const ai = { calls: [], status: 200 };
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
    await ctx.route(/api\.anthropic\.com/, async r => {
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const bd = JSON.parse(r.request().postData());
      if (bd.output_config?.format?.schema?.properties?.sides) return r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ id: 's', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: JSON.stringify({ sides: [{ image: 'B1', side: 'V' }] }) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 400, output_tokens: 20 } }) });
      ai.calls.push({ headers: r.request().headers(), body: bd });
      if (ai.status !== 200) return r.fulfill({ status: ai.status, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }) });
      if (ai.cut) return r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ id: 'msg_cut', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: '{"summary":"K1' }], stop_reason: 'schema_enforcement_failed', stop_sequence: null, usage: { input_tokens: 12000, output_tokens: 1500 } }) });
      const out = { summary: 'K1 är troligen samma fisk.', photoAdvice: 'Fota hela sidan rakt från sidan.', matches: [{ candidate: 'K1', score: 92, verdict: 'samma', reasons: ['Tre stora fjäll vid ryggfenans bas'], regions: [{ note: 'Fjällraden vid ryggfenan', query: { x: 10, y: 10, w: 20, h: 20 }, candidate: { x: 12, y: 11, w: 20, h: 20 } }] }] };
      r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 12000, output_tokens: 1500 } }) });
    });
    const fish = async (date, weight) => {
      await nyttPass(page); await page.fill('#e_water', 'Karpsjön'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', weight);
      await page.setInputFiles('.catchrow [data-photo-in]', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('.catchrow .cph .side');
      await page.click('.catchrow .cph .side'); await W(150);
    };
    const save = async () => { await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    await fish('2024-06-01', '10');
    check('sida på bilden', (await page.textContent('.catchrow .cph .side')) === 'Vänster');
    await page.click('[data-indpick]'); await W(200);
    check('väljaren öppnas', !!(await page.$('#indDlg[open]')) && (await page.textContent('#indDlg')).includes('Inga individer av arten i Karpsjön'));
    await page.fill('#indNewName', 'Stora spegeln'); await page.click('#indNew'); await W(300);
    check('fångsten kopplad till ny individ', (await page.textContent('[data-indpick]')).includes('Stora spegeln'));
    await save();
    await fish('2025-06-15', '11,2');
    await page.click('[data-indpick]'); await W(200);
    const cand = await page.textContent('.icand');
    check('kandidat med viktförändring', cand.includes('Stora spegeln') && cand.includes('+1,2 kg'), cand);
    await page.click('[data-icmp]'); await W(300);
    check('jämförelse sida vid sida', !!(await page.$('#cmpDlg[open]')) && (await page.$$('#cmpDlg .cview img')).length === 2);
    await page.click('#cflip'); check('spegelvänd', (await page.$eval('#cmpDlg .cpane:nth-child(2) .cinner', e => e.style.transform)).includes('scaleX(-1)'));
    await page.click('#cpick'); await W(300);
    check('vald från jämförelsen', (await page.textContent('[data-indpick]')).includes('Stora spegeln') && !(await page.$('#indDlg[open]')));
    await save();
    check('individ på passkortet', (await page.textContent('#list')).includes('🐟 Stora spegeln'));
    await tab(page, 'indiv'); await W(300);
    check('fliken Individer', (await page.textContent('#indivList')).includes('2 fångster') && (await page.textContent('#indivList')).includes('1'));
    await page.click('[data-iv]'); await W(300);
    check('tillväxtkurva', !!(await page.$('#indView[open] .gsvg circle')));
    check('tidslinje med viktökning', (await page.$$('#ivBody .ivtl [data-ivp]')).length === 2 && (await page.textContent('#ivBody .ivtl')).includes('+1,2') && (await page.textContent('#ivBody .ivtl')).includes('Återfångad efter'));
    check('vikt per år', (await page.textContent('#ivBody .kpis')).includes('per år'));
    { const n = (await page.$$('#ivBody .iphs img[data-photo]')).length;
      await page.click('#ivBody .iphs img[data-photo] >> nth=0'); await W(400);
      const cap = await page.textContent('#indView .phbox #pbCap');
      check('bild på individen öppnas stort i individfönstret', n >= 1 && await page.isVisible('#indView .phbox #pbImg') && /\d{4}-\d\d-\d\d/.test(cap) && !(await page.isVisible('#pbRot')), { n, cap });
      if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/individ-bild.png' });
      if (process.env.SHOT) { await page.click('#pbClose'); await W(300); await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/individ-mobil.png' }); await page.click('#ivBody .iphs img[data-photo] >> nth=0'); await W(400); await page.screenshot({ path: process.env.SHOT + '/individ-bild-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); await W(300); }
      await page.click('#pbClose'); await W(300);
      check('stängs utan att individfönstret stängs', !(await page.$('.phbox')) && !!(await page.$('#indView[open]')));
      await page.click('#ivCard'); await W(800);
      const sz = await page.$eval('#yrCanvas', c => c.width + 'x' + c.height);
      check('individen som bild att dela', sz === '1080x1920' && (await page.textContent('#yrBody')).includes('Dela Stora spegeln'), sz);
      if (process.env.SHOT) { await page.$eval('#yrCanvas', c => { const a = document.createElement('a'); a.id = 'dlx'; a.href = c.toDataURL('image/png'); document.body.append(a); }); const u = await page.$eval('#dlx', a => a.href); require('fs').writeFileSync(process.env.SHOT + '/individ-kort.png', Buffer.from(u.split(',')[1], 'base64')); }
      await page.keyboard.press('Escape'); await W(300); if (!(await page.$('#indView[open]'))) { await page.click('[data-iv]'); await W(300); } }
    await page.mouse.click(5, 5); await W(200);
    check('individfönstret stängs med klick utanför', !(await page.$('#indView[open]')));
    await page.click('[data-iv]'); await W(300);
    await page.click('#indView .dlgx'); await W(200);
    check('och med krysset', !(await page.$('#indView[open]')));
    await page.click('[data-iv]'); await W(300);
    await page.click('#ivBody h2'); await W(150);
    check('klick inne i fönstret stänger inte', !!(await page.$('#indView[open]')));
    await page.click('#ivEdit'); await page.fill('#ivNotes', 'Tre stora fjäll vid ryggfenan'); await page.click('#ivSave'); await W(300);
    check('kännetecken sparas', (await page.textContent('#ivBody')).includes('Tre stora fjäll'));
    await page.click('#ivClose');
    // AI: kräver egen nyckel
    await tab(page, 'pass'); await fish('2026-06-20', '12');
    await page.click('[data-indpick]'); await W(200);
    check('AI-knapp syns inte utan nyckel', !(await page.$('#indAI')));
    await page.click('#indClose'); await page.click('#editSheet [data-close]'); await W(300);
    await tab(page, 'installn'); await W(200);
    await page.fill('#pAiKey', 'sk-ant-test-123'); await page.click('#pAiSave'); await W(200);
    await tab(page, 'pass'); await fish('2026-06-20', '12');
    await page.click('[data-indpick]'); await W(200);
    await page.click('#indAI'); await page.waitForSelector('.aires', { timeout: 15000 });
    check('AI-resultat visas', (await page.textContent('.aires')).includes('92 %') && (await page.textContent('.aires')).includes('Tre stora fjäll'));
    check('kostnad visas', (await page.textContent('#aiStatus')).includes('kr'));
    const call = ai.calls.find(x => x.body.output_config?.format?.schema?.properties?.matches) || { headers: {}, body: {} };
    const imgs = (call.body.messages?.[0]?.content || []).filter(x => x.type === 'image').length;
    check('anrop till Claude med bilder', call.body.model === 'claude-opus-5-6' && imgs === 3, { model: call.body.model, imgs });
    check('egen nyckel och webbläsarläge', (call.headers['x-api-key'] === 'sk-ant-test-123' || call.headers['authorization'] === 'Bearer sk-ant-test-123') && call.headers['anthropic-dangerous-direct-browser-access'] === 'true', Object.fromEntries(Object.entries(call.headers).filter(([k]) => /api-key|anthropic|auth/.test(k))));
    check('strukturerat svar och reserv', call.body.output_config?.format?.type === 'json_schema' && call.body.fallbacks === 'default' && (call.headers['anthropic-beta'] || '').includes('server-side-fallback-2026-07-01'));
    check('kännetecknen skickas med', JSON.stringify(call.body).includes('Tre stora fjäll vid ryggfenan'));
    await page.click('[data-icmp]'); await W(300);
    check('AI:ns områden ritas i jämförelsen', (await page.$$('#cmpDlg .creg')).length === 2);
    await page.click('#cclose'); await page.click('#indClose');
    ai.cut = true; const before = ai.calls.length; await page.click('[data-indpick]'); await page.click('#indAI'); await W(2500);
    check('avbrutet svar ger begripligt fel', (await page.textContent('#aiStatus')).includes('inget användbart svar') && !(await page.$('.aires')), await page.textContent('#aiStatus'));
    check('avbrutet svar skickas inte om av sig självt', ai.calls.length === before + 1, ai.calls.length - before);
    await page.click('#indClose'); ai.cut = false;
    ai.status = 401; await page.click('[data-indpick]'); await page.click('#indAI'); await W(2500);
    check('fel nyckel ger begripligt fel', (await page.textContent('#aiStatus')).includes('godkände inte nyckeln'), await page.textContent('#aiStatus'));
    await page.click('#indClose'); await page.click('#editSheet [data-close]'); await W(300);
    await page.click('#syncPill'); await W(2500);
    const j = drive.json() || { passes: [] };
    check('individen synkas, nyckeln gör det inte', j.passes.some(x => x.kind === 'indiv' && x.name === 'Stora spegeln') && !JSON.stringify(j).includes('sk-ant-test'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Koppla till individ: förslag från fjällmönstret'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    await page.evaluate(async () => {
      const pat = seed => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const c = new OffscreenCanvas(900, 600), x = c.getContext('2d');
        x.fillStyle = '#6b6440'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#c8c0a0'; x.fillRect(80, 150, 740, 300);
        for (let i = 0; i < 700; i++) { const g = 40 + r() * 150 | 0; x.fillStyle = `rgb(${g},${g * .9 | 0},${g * .6 | 0})`; x.beginPath(); x.ellipse(90 + r() * 720, 160 + r() * 280, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); x.fill(); }
        return c; };
      const A = pat(12345), A2 = new OffscreenCanvas(900, 600), x = A2.getContext('2d'); x.fillStyle = '#333'; x.fillRect(0, 0, 900, 600); x.filter = 'brightness(1.15)'; x.drawImage(A, 0, 0, 900, 600, 60, 40, 810, 540);
      for (const [id, c] of [['A', A], ['A2', A2], ['B', pat(98765)], ['C', pat(55555)]]) await put('photos', { id: 'ph-' + id, blob: await c.convertToBlob({ type: 'image/jpeg', quality: .92 }) });
      const t = new Date().toISOString(), bx = [.05, .2, .95, .8];
      const mk = (id, d, ph, ind, box = true) => ({ id, date: d, water: 'Gräsdammen', photos: [], catches: [{ id: 'c' + id, species: 'Gräskarp', weight: 12, count: 1, photos: ['ph-' + ph], sides: box ? { ['ph-' + ph]: 'V' } : {}, boxes: box ? { ['ph-' + ph]: bx } : {}, ...(ind ? { indiv: ind } : {}) }], createdAt: t, updatedAt: t });
      await put('passes', mk('q1', '2020-05-10', 'B', 'iB')); await put('passes', mk('q2', '2021-05-10', 'A', 'iA')); await put('passes', mk('q3', '2022-06-24', 'A2'));
      await put('passes', mk('q4', '2023-06-01', 'C', '', false));
      for (const [id, n] of [['iA', 'Gräskarp 1'], ['iB', 'Gräskarp 2']]) await put('passes', { id, kind: 'indiv', name: n, species: 'Gräskarp', water: 'Gräsdammen', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh();
    });
    const open = async pid => { await tab(page, 'pass'); await W(300); await page.click(`#list [data-id="${pid}"]`); await W(400); await page.click('#vEdit'); await W(500); await page.click('[data-indpick]'); await W(500); };
    await open('q3');
    check('knappen Jämför fjällmönstret', await page.isVisible('#fjIndGo') && (await page.textContent('#fjSug')).includes('2 individer i Gräsdammen'), await page.textContent('#fjSug'));
    await page.click('#fjIndGo'); await page.waitForSelector('#fjSug .fjsug, #fjSug >> text=Klart', { timeout: 60000 }).catch(() => {}); await page.waitForFunction(() => /Klart/.test(document.querySelector('#fjSug')?.textContent || ''), null, { timeout: 60000 });
    const order = await page.$$eval('#indBody [data-icand]', l => l.map(x => x.dataset.icand).join(','));
    check('rätt individ överst', order === 'iA,iB', order);
    check('märkt Mest lik och Stark likhet', !!(await page.$('[data-icand="iA"] .fjtop')) && !!(await page.$('[data-icand="iA"] .fjres.stark')), await page.textContent('[data-icand="iA"]'));
    check('den andra har ingen tydlig likhet', !!(await page.$('[data-icand="iB"] .fjres.ingen')) && !(await page.$('[data-icand="iB"] .fjtop')));
    await page.click('[data-fjlines="iA"]'); await W(600);
    check('Visa linjerna ritar paret', await page.isVisible('.fjlbx canvas') && await page.$eval('.fjlbx canvas', c => c.width > 100));
    await page.click('#fjlClose'); await W(300);
    check('linjerna stängs, dialogen öppen', !(await page.$('.fjlbx')) && !!(await page.$('#indDlg[open]')));
    await page.click('[data-ipick="iA"]'); await W(300); await page.click('#eSave'); await W(1000);
    check('kopplad', await page.evaluate(() => passes.find(p => p.id === 'q3').catches[0].indiv) === 'iA');
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await open('q4');
    check('bild utan ruta: Märk bilden', await page.isVisible('#fjMarkMe') && !(await page.$('#fjIndGo')));
    check('inga sidfel', !page.errors.length, page.errors);
  },
  async 'Koppla till individ: fångster utan namn i fjällmönstret'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    await page.evaluate(async () => {
      const pat = seed => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const c = new OffscreenCanvas(900, 600), x = c.getContext('2d');
        x.fillStyle = '#6b6440'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#c8c0a0'; x.fillRect(80, 150, 740, 300);
        for (let i = 0; i < 700; i++) { const g = 40 + r() * 150 | 0; x.fillStyle = `rgb(${g},${g * .9 | 0},${g * .6 | 0})`; x.beginPath(); x.ellipse(90 + r() * 720, 160 + r() * 280, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); x.fill(); }
        return c; };
      const A = pat(12345), A2 = new OffscreenCanvas(900, 600), x = A2.getContext('2d'); x.fillStyle = '#333'; x.fillRect(0, 0, 900, 600); x.filter = 'brightness(1.15)'; x.drawImage(A, 0, 0, 900, 600, 60, 40, 810, 540);
      for (const [id, c] of [['A', A], ['A2', A2], ['B', pat(98765)], ['C', pat(55555)]]) await put('photos', { id: 'ph-' + id, blob: await c.convertToBlob({ type: 'image/jpeg', quality: .92 }) });
      const t = new Date().toISOString(), bx = [.05, .2, .95, .8];
      const mk = (id, d, ph, ind, box = true) => ({ id, date: d, water: 'Gräsdammen', photos: [], catches: [{ id: 'c' + id, species: 'Gräskarp', weight: 12, count: 1, photos: ['ph-' + ph], sides: box ? { ['ph-' + ph]: 'V' } : {}, boxes: box ? { ['ph-' + ph]: bx } : {}, ...(ind ? { indiv: ind } : {}) }], createdAt: t, updatedAt: t });
      await put('passes', mk('q1', '2020-05-10', 'B', 'iB')); await put('passes', mk('q2', '2021-05-10', 'A', '')); await put('passes', mk('q3', '2022-06-24', 'A2'));
      await put('passes', mk('q4', '2023-06-01', 'C', '', false));
      for (const [id, n] of [['iB', 'Gräskarp 2']]) await put('passes', { id, kind: 'indiv', name: n, species: 'Gräskarp', water: 'Gräsdammen', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh();
    });
    const open = async pid => { await tab(page, 'pass'); await W(300); await page.click(`#list [data-id="${pid}"]`); await W(400); await page.click('#vEdit'); await W(500); await page.click('[data-indpick]'); await W(500); };
    await open('q3');
    check('räknar även fångster utan namn', /1 individ och 1 fångst utan namn/.test(await page.textContent('#fjSug')), await page.textContent('#fjSug'));
    check('Märk fler bilder för den omärkta', (await page.textContent('#fjMarkMore')).includes('(1)'));
    check('inga namnlösa i listan före jämförelsen', !(await page.$('[data-nnyes]')));
    const go = async () => { await page.click('#fjIndGo'); await page.waitForFunction(() => /Klart/.test(document.querySelector('#fjSug')?.textContent || ''), null, { timeout: 60000 }); };
    await go();
    const order = await page.$$eval('#indBody [data-icand]', l => l.map(x => x.dataset.icand).join(','));
    check('fångsten utan namn överst', order === 'c:cq2,iB', order);
    check('Mest lik, datum och stark likhet', await page.$eval('[data-icand="c:cq2"]', x => /Mest lik/.test(x.textContent) && /2021-05-10/.test(x.textContent) && !!x.querySelector('.fjres.stark')));
    await page.click('[data-fjlines="c:cq2"]'); await W(500);
    check('Visa linjerna för fångst utan namn', await page.$eval('.fjlbx canvas', c => c.width > 100)); await page.click('#fjlClose'); await W(300);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/mobil.png' }); await page.setViewportSize({ width: 1200, height: 900 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/dator.png' }); }
    await page.click('[data-nnyes="c:cq2"]'); await page.fill('[data-nnbox="c:cq2"] input', 'Stora Berta'); await page.click('[data-nnnew="c:cq2"]'); await W(600);
    await page.click('#eSave'); await W(1000);
    const r = await page.evaluate(async () => { const n = indivs.find(i => i.name === 'Stora Berta'), db = await getAll('passes'), g = id => db.find(p => p.id === id).catches[0].indiv; return { id: n && n.id, a: g('q2'), b: g('q3'), other: g('q4') }; });
    check('båda fångsterna kopplade och sparade', !!r.id && r.a === r.id && r.b === r.id && !r.other, r);
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    /* fisk som redan har en individ: den andra fångsten kopplas till samma */
    await page.evaluate(async () => { const p = passes.find(x => x.id === 'q2'); delete p.catches[0].indiv; await put('passes', p); refresh(); });
    await open('q3'); await go(); await page.click('[data-nnyes="c:cq2"]'); await W(600);
    check('kopplas till fiskens individ', await page.evaluate(id => passes.find(p => p.id === 'q2').catches[0].indiv === id && indivs.length === 2, r.id));
    check('inga sidfel', !page.errors.length, page.errors);
  },
  async 'Sök återfångster med fjällmatchning'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    /* Påhittade "fiskar": ett fjällmönster med slumpade fläckar. A2 är samma mönster förskjutet, förminskat och ljusare (samma fisk, ny bild). */
    const img = await page.evaluate(async () => {
      const pat = seed => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const c = new OffscreenCanvas(900, 600), x = c.getContext('2d');
        x.fillStyle = '#6b6440'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#c8c0a0'; x.fillRect(80, 150, 740, 300);
        for (let i = 0; i < 700; i++) { const g = 40 + r() * 150 | 0; x.fillStyle = `rgb(${g},${g * .9 | 0},${g * .6 | 0})`; x.beginPath(); x.ellipse(90 + r() * 720, 160 + r() * 280, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); x.fill(); }
        return c; };
      const jpg = async c => { const b = await c.convertToBlob({ type: 'image/jpeg', quality: .92 }); return btoa(String.fromCharCode(...new Uint8Array(await b.arrayBuffer()))); };
      const A = pat(12345), B = pat(98765), C = pat(55555), A2 = new OffscreenCanvas(900, 600), x = A2.getContext('2d');
      x.fillStyle = '#333'; x.fillRect(0, 0, 900, 600); x.filter = 'brightness(1.15)'; x.drawImage(A, 0, 0, 900, 600, 60, 40, 810, 540);
      return { A: await jpg(A), A2: await jpg(A2), B: await jpg(B), C: await jpg(C) };
    });
    const fish = async (date, key) => {
      await nyttPass(page); await page.fill('#e_water', 'Gräsdammen'); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Gräskarp'); await page.fill('.catchrow [data-k=weight]', '12');
      await page.setInputFiles('.catchrow [data-photo-in]', { name: key + '.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(img[key], 'base64') }); await page.waitForSelector('.catchrow .cph');
      await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    };
    await fish('2020-05-10', 'A'); await fish('2020-08-22', 'B'); await fish('2022-06-24', 'A2'); await fish('2023-06-01', 'C');
    await tab(page, 'indiv'); await page.click('#iFind'); await W(300);
    check('sökrutan öppnas med vattnet', !!(await page.$('#fjDlg[open]')) && (await page.textContent('#fjInfo')).includes('4 bilder av gräskarp i Gräsdammen'), await page.textContent('#fjBody'));
    check('sök kräver ruta och sida', await page.isDisabled('#fjGo') && (await page.textContent('#fjMark')).includes('4 kvar'));
    await page.click('#fjMark'); await W(300);
    /* ruta från (60,120) till (840,480) i en 900×600-bild, vänster sida */
    const drag = async (fx0, fy0, fx1, fy1) => { await page.waitForFunction(() => { const i = document.querySelector('#fbImg'); return i && i.complete && i.naturalWidth > 0; });
      const r = await (await page.$('#fbImg')).boundingBox(); await page.mouse.move(r.x + r.width * fx0, r.y + r.height * fy0); await page.mouse.down();
      await page.mouse.move(r.x + r.width * (fx0 + fx1) / 2, r.y + r.height * (fy0 + fy1) / 2, { steps: 4 }); await page.mouse.move(r.x + r.width * fx1, r.y + r.height * fy1, { steps: 4 }); await page.mouse.up(); };
    await page.click('#fbSave'); await W(200);
    check('sparar inte utan ruta', !!(await page.$('#fbDlg[open]')) && (await page.textContent('#fbBody')).includes('Bild 1 av 4'));
    for (let k = 0; k < 4; k++) { await drag(.067, .2, .933, .8); await page.click('[data-fbs=V]'); await page.click('#fbSave'); await W(400); }
    check('rutan stängs efter sista bilden', !(await page.$('#fbDlg[open]')));
    const P = (await idbAll(page, 'passes')).filter(p => !p.kind && p.water === 'Gräsdammen');
    const bx = P.map(p => Object.values(p.catches[0].boxes || {})[0]);
    check('ruta och sida sparade på fångsten', P.length === 4 && P.every(p => Object.values(p.catches[0].sides || {})[0] === 'V') && bx.every(x => x && Math.abs(x[0] - .067) < .02 && Math.abs(x[3] - .8) < .02), bx);
    check('alla bilder klara', !(await page.$('#fjMark')) && (await page.textContent('#fjInfo')).includes('4 har ruta och sida'));
    await page.click('#fjGo'); await page.waitForSelector('.fjitem, #fjBody h3', { timeout: 120000 });
    const items = await page.$$eval('.fjitem', L => L.map(x => x.textContent));
    check('samma fisk hittas som stark träff', items.length >= 1 && items[0].includes('Stark') && items[0].includes('2020-05-10') && items[0].includes('2022-06-24'), items);
    check('olika fiskar visas inte', items.length === 1, items);
    check('bilderna ritas med linjer', await page.$eval('.fjcv', c => c.width > 300 && c.height === 260));
    const cached = (await idbAll(page, 'meta')).filter(m => /^fj2:|^fjp2:/.test(m.k)).length, fine = (await idbAll(page, 'meta')).filter(m => /^fj3:|^fjp3:/.test(m.k)).length;
    check('finare uträkning för varje bild och par', fine === cached && fine > 0, [cached, fine]);
    check('fjällpunkter och par sparas lokalt', cached >= 4 + 3, cached);
    if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT + '/aterfangst-dator.png' }); await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.click('#fjGo'); await page.waitForSelector('.fjitem', { timeout: 60000 }); await W(800); await page.$eval('.fjitem', e => e.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/aterfangst-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); await page.click('#fjGo'); await page.waitForSelector('.fjitem', { timeout: 60000 }); await W(500); }
    await page.click('[data-fjyes]'); await page.fill('[data-fjname]', 'Stora gräsen'); await page.click('[data-fjnew]'); await W(600);
    check('ny individ med båda fångsterna', (await page.textContent('.fjdone')).includes('Ny individ: Stora gräsen'));
    const iv = (await idbAll(page, 'passes')).find(x => x.kind === 'indiv' && x.name === 'Stora gräsen');
    const linked = (await idbAll(page, 'passes')).filter(p => !p.kind && (p.catches || []).some(c => iv && c.indiv === iv.id)).map(p => p.date).sort();
    check('fångsterna kopplade', JSON.stringify(linked) === '["2020-05-10","2022-06-24"]', linked);
    const st = (await idbAll(page, 'passes')).find(x => x.id === 'settings-fjall');
    check('svaret sparas för egna gränser', st && st.log.length === 1 && st.log[0][1] === 1 && st.log[0][0] >= 30 && st.log[0][2] === 9, st);
    const lim = await page.evaluate(() => [fjBase([1,2,3]), fjBase([5,6,7,7,7,8,9,12,20,38,6,7]), fjLimits(7), fjLimits(10)]);
    check('gränserna följer brusnivån', lim[0] === 9 && lim[1] === 7 && lim[2].strong === 18 && lim[2].maybe === 12 && lim[3].strong === 25 && lim[3].maybe === 17, lim);
    await page.click('#fjGo'); await W(500); await page.waitForFunction(() => !document.querySelector('#fjStop'), null, { timeout: 60000 });
    check('kopplade par visas inte igen', !(await page.$('.fjitem')) && (await page.textContent('#fjBody')).includes('Inga par'), await page.textContent('#fjBody'));
    await page.click('#fjClose'); await W(200);
    check('individen syns i fliken', (await page.textContent('#indivList')).includes('Stora gräsen'));
    /* Rutan går också att sätta i passformuläret */
    await tab(page, 'pass'); { const pid = (await idbAll(page, 'passes')).find(p => p.water === 'Gräsdammen' && p.date === '2022-06-24').id; await page.click(`#list .card[data-id="${pid}"]`); } await W(300); await page.click('#vEdit'); await page.waitForSelector('.catchrow .cph', { timeout: 5000 }).catch(() => {});
    check('rutknappen visar att rutan finns', await page.$eval('.catchrow .fbx', b => b.classList.contains('on')));
    await page.click('.catchrow .fbx'); await W(300);
    check('rutan öppnas från formuläret med sparad ruta', !!(await page.$('#fbDlg[open]')) && await page.isVisible('#fbRect') && (await page.$$('#fbRect .fbh')).length === 8);
    await drag(.933, .8, .96, .9); await W(100);
    await drag(.5, .5, .45, .45); await W(100);
    await page.click('#fbSave'); await W(300);
    const nb = await page.evaluate(() => Object.values(E.p.catches[0].boxes)[0]);
    check('hörnet dras och rutan flyttas', nb && Math.abs(nb[2] - (.96 - .05)) < .02 && Math.abs(nb[3] - (.9 - .05)) < .02 && Math.abs(nb[0] - (.067 - .05)) < .02 && Math.abs(nb[1] - (.2 - .05)) < .02, nb);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.$eval('.catchrow .cph', e => e.scrollIntoView({ block: 'center' })); await W(300); await page.screenshot({ path: process.env.SHOT + '/formular-mobil.png' }); await page.click('.catchrow .fbx'); await W(500); await page.screenshot({ path: process.env.SHOT + '/ruta-mobil.png' }); await page.click('#fbClose'); }
    check('inga sidfel', !page.errors.length, page.errors);
    await ctx.close();
  },
  async 'Byt sida i återfångstsökningen'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    /* Två fångster av samma fisk med bild från båda sidorna, och en annan fisk med bara vänster sida */
    const n = await page.evaluate(async () => {
      const pat = seed => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const c = new OffscreenCanvas(900, 600), x = c.getContext('2d');
        x.fillStyle = '#6b6440'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#c8c0a0'; x.fillRect(80, 150, 740, 300);
        for (let i = 0; i < 700; i++) { const g = 40 + r() * 150 | 0; x.fillStyle = `rgb(${g},${g * .9 | 0},${g * .6 | 0})`; x.beginPath(); x.ellipse(90 + r() * 720, 160 + r() * 280, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); x.fill(); }
        return c; };
      const moved = c => { const d = new OffscreenCanvas(900, 600), x = d.getContext('2d'); x.fillStyle = '#333'; x.fillRect(0, 0, 900, 600); x.filter = 'brightness(1.15)'; x.drawImage(c, 0, 0, 900, 600, 60, 40, 810, 540); return d; };
      const L = pat(12345), R = pat(424242), B = pat(98765);
      const imgs = { l1: L, l2: moved(L), r1: R, r2: moved(R), b: B, u: pat(777) };
      for (const [id, c] of Object.entries(imgs)) await put('photos', { id: 'ph-' + id, blob: await c.convertToBlob({ type: 'image/jpeg', quality: .92 }) });
      const box = [.067, .2, .933, .8], now = new Date().toISOString();
      const mk = (id, date, ph, sides) => ({ id, water: 'Sidviken', date, updatedAt: now, photos: [], catches: [{ id: 'c' + id, species: 'Gräskarp', weight: 10, photos: ph.map(x => 'ph-' + x),
        sides: Object.fromEntries(ph.map((x, i) => ['ph-' + x, sides[i]]).filter(x => x[1])), boxes: Object.fromEntries(ph.map(x => ['ph-' + x, box]).filter((x, i) => sides[i])) }] });
      const P = [mk('p1', '2021-06-01', ['l1', 'r1'], ['V', 'H']), mk('p2', '2023-07-02', ['l2', 'r2', 'u'], ['V', 'H', '']), mk('p3', '2022-05-05', ['b'], ['V'])];
      for (const p of P) { await put('passes', p); all.push(p); }
      refresh(); return passes.filter(p => p.water === 'Sidviken').length;
    });
    check('testpassen finns', n === 3, n);
    await tab(page, 'indiv'); await page.click('#iFind'); await W(300);
    await page.selectOption('#fjW', 'Sidviken'); await W(200);
    await page.click('#fjGo'); await page.waitForSelector('.fjitem, #fjBody h3', { timeout: 120000 }); await W(500);
    const btns = await page.$$eval('.fjitem [data-fjside]', L => L.map(b => b.textContent + (b.classList.contains('on') ? '*' : '')));
    check('ett par med val av sida', (await page.$$('.fjitem')).length === 1 && btns.length === 2 && btns.some(x => x.startsWith('Vänster')) && btns.some(x => x.startsWith('Höger')) && btns.filter(x => x.endsWith('*')).length === 1, btns);
    check('bilder utan sida nämns', (await page.textContent('.fjitem')).includes('1 bild av de här fångsterna saknar ruta eller sida'));
    const pts = async () => page.textContent('.fjitem .fjhead b');
    const s0 = await pts(), other = btns.find(x => !x.endsWith('*')).startsWith('Vänster') ? 'V' : 'H';
    const sig = () => page.$eval('.fjcv', c => c.toDataURL());
    const c0 = await sig();
    await page.click(`.fjitem [data-side=${other}]`); await W(1200);
    check('andra sidan visas', await page.$eval(`.fjitem [data-side=${other}]`, b => b.classList.contains('on')) && (await pts()).includes('matchande punkter') && (await sig()) !== c0, [s0, await pts()]);
    await page.click('[data-fjcmp]'); await W(400);
    const lbl = async () => page.$$eval('#cmpDlg .cbar .sub', L => L.map(x => x.textContent));
    const sideTxt = other === 'V' ? 'Vänster sida' : 'Höger sida', otherTxt = other === 'V' ? 'Höger sida' : 'Vänster sida';
    check('jämförelsen öppnas på vald sida', (await lbl()).every(x => x.includes(sideTxt)) && (await page.$$('#cmpDlg [data-cside]')).length === 2, await lbl());
    await page.click(`#cmpDlg [data-cside=${other === 'V' ? 'H' : 'V'}]`); await W(300);
    check('sidbyte i jämförelsen byter båda bilderna', (await lbl()).every(x => x.includes(otherTxt)), await lbl());
    if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT + '/jamfor-dator.png' }); await page.click('#cclose'); await page.$eval('.fjitem', e => e.scrollIntoView()); await W(200); await page.screenshot({ path: process.env.SHOT + '/sida-dator.png' });
      await page.setViewportSize({ width: 390, height: 844 }); await page.click('#fjGo'); await page.waitForSelector('.fjitem', { timeout: 60000 }); await W(800); await page.$eval('.fjitem', e => e.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/sida-mobil.png' });
      await page.click('[data-fjcmp]'); await W(400); await page.screenshot({ path: process.env.SHOT + '/jamfor-mobil.png' }); await page.click('#cclose'); }
    check('inga sidfel', !page.errors.length, page.errors);
    await ctx.close();
  },
  async 'Säsongsbokslut'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    const Y = new Date().getFullYear();
    await page.evaluate(async Y => {
      const t = new Date().toISOString();
      for (const p of all) await del('passes', p.id);
      const P = (id, date, water, start, end, catches) => put('passes', { id, date, water, start, end, photos: [], catches, updatedAt: t });
      const C = (id, species, weight, o = {}) => ({ id, species, weight, count: 1, bait: 'Boilies', ...o });
      await P('r1', `${Y - 1}-06-10`, 'Sjön', '06:00', '16:00', [C('k1', 'Karp', 9.5, { indiv: 'i1' })]);
      await P('r2', `${Y - 1}-07-10`, 'Sjön', '06:00', '16:00', []);
      await P('r3', `${Y}-06-12`, 'Sjön', '06:00', '11:00', [C('k2', 'Karp', 12.25, { indiv: 'i1' }), C('k3', 'Brax', 2.1, { bait: 'Majs' })]);
      await P('r4', `${Y}-08-02`, 'Ån', '18:00', '23:00', [C('k4', 'Karp', 6, { angler: 'Elsa' })]);
      await P('r5', `${Y}-09-01`, 'Ån', '', '', [C('k5', 'Gädda', 5, { bait: 'Mört' })]);
      await put('passes', { id: 'i1', kind: 'indiv', name: 'Karp 1', species: 'Karp', water: 'Sjön', createdAt: t, updatedAt: t });
      await put('passes', { id: 'settings-goals-' + Y, kind: 'settings', year: Y, rules: [{ id: 'g1', n: 1, sp: ['Karp'], kg: 12, scope: 'year' }, { id: 'g2', n: 1, sp: ['Karp'], kg: 20, scope: 'year' }], updatedAt: t });
      all = await getAll('passes'); refresh();
    }, Y);
    await tab(page, 'stats'); await W(300);
    check('knapp Bokslut i statistiken', await page.isVisible('#yrRap'));
    await page.evaluate(Y => openReport(Y), Y); await W(300);
    const kpi = async l => page.$eval('.rpkpi', (t, l) => { const r = [...t.querySelectorAll('tr')].find(r => r.querySelector('th').textContent.startsWith(l)); return [...r.querySelectorAll('td')].map(d => d.textContent.trim()); }, l);
    check('rubrik och jämförelse', (await page.textContent('#rpTitle')).includes(`jämfört med ${Y - 1}`));
    check('pass mot förra året', (await kpi('Pass')).join('|') === `3|2|+1`, await kpi('Pass'));
    check('sällskapets fisk räknas inte', (await kpi('Fiskar')).join('|') === `3|1|+2`, await kpi('Fiskar'));
    check('fisk per 10 h bara på pass med tider, ingen jämförelse när för få har tider', (await kpi('Fisk per 10 h')).join('|') === '22 av 3 pass|0,5|–', await kpi('Fisk per 10 h'));
    check('timmar anger hur många pass som har tider', (await kpi('Timmar vid vattnet')).join('|') === '102 av 3 pass|20|–', await kpi('Timmar vid vattnet'));
    check('största visar art och datum per år', (await kpi('Största')).join('|') === '12,25 kgKarp12 jun|9,5 kgKarp10 jun|+2,75 kg', await kpi('Största'));
    check('blankpass i procentenheter', (await kpi('Blankpass')).join('|') === '33 %|50 %|−17 %-enh', await kpi('Blankpass'));
    check('mål klart och inte nått', (await page.$$('.rpgoal.ok')).length === 1 && (await page.textContent('.rpgoals')).includes('Närmast: Karp 12,25 kg'));
    check('per vatten', /Sjön\s*1\s*5\s*2/.test(await page.textContent('.rap section:nth-of-type(4)')), await page.textContent('.rap section:nth-of-type(4)'));
    check('återfångad individ med viktökning', (await page.textContent('.rap')).includes('1 återfångade') && (await page.textContent('.rap')).includes('+2,75 kg'));
    check('nya personbästa', (await page.textContent('.rplist')).includes('Karp 12,25 kg') && !(await page.textContent('.rplist')).includes('6 kg'));
    await page.selectOption('#rpWater', 'Sjön'); await W(200);
    check('filter vatten', (await kpi('Pass')).join('|') === '1|2|−1' && (await page.textContent('#rpTitle')).includes('Sjön') && !(await page.$('.rpgoals')) && !(await page.textContent('.rap')).includes('Per vatten'), await kpi('Pass'));
    await page.selectOption('#rpWater', ''); await page.selectOption('#rpSp', 'Karp'); await W(200);
    check('filter art', (await kpi('Fiskar')).join('|') === '1|1|±0' && (await kpi('Blankpass')).join('|') === '67 %|50 %|+17 %-enh' && (await page.textContent('.rpnote')).includes('pass utan karp'), [await kpi('Fiskar'), await kpi('Blankpass')]);
    await page.selectOption('#rpSp', '');
    await page.selectOption('#rpCmp', 'none'); await W(200);
    check('ingen jämförelse', (await kpi('Pass')).length === 1 && !(await page.$('.rplg')));
    await page.selectOption('#rpYear', String(Y - 1)); await W(200);
    check('byt år', (await page.textContent('#rpTitle')).trim() === String(Y - 1) && (await kpi('Pass'))[0] === '2');
    check('fisk räknas efter fångstdatum', await page.evaluate(async Y => { await put('passes', { id: 'r6', date: `${Y - 1}-12-30`, water: 'Ån', photos: [], catches: [{ id: 'k6', species: 'Gädda', weight: 30, count: 1, date: `${Y - 2}-12-30` }], updatedAt: 'x' }); all = await getAll('passes'); refresh();
      return rapStats([Y - 1]).big.c.weight === 9.5 && rapStats([Y - 2]).big.c.weight === 30; }, Y));
    await page.goBack(); await W(300);
    check('bakåt stänger', !(await page.$('.rapov')));
    await page.evaluate(Y => openReport(Y), Y); await W(200); await page.click('#rpStory'); await W(400);
    check('Wrapped från bokslutet', !(await page.$('.rapov')) && await page.isVisible('#yrStory'));
    check('inga sidfel', page.errors.length === 0, page.errors);
    await page.context().close();
  },
  async 'Pass utan tider'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    const Y = new Date().getFullYear();
    await page.evaluate(async Y => {
      const t = new Date().toISOString();
      for (const p of all) await del('passes', p.id);
      await put('passes', { id: 'n1', date: `${Y}-06-10`, dateEnd: `${Y}-06-12`, water: 'Sjön', start: '', end: '', photos: [], phInfo: { x: { date: `${Y}-06-10 07:55` } },
        catches: [{ id: 'c1', species: 'Karp', weight: 10, count: 1, time: '09:15' }, { id: 'c2', species: 'Karp', weight: 11, count: 1, time: '16:40', date: `${Y}-06-12` }, { id: 'c3', species: 'Brax', weight: 2, count: 1, time: '22:00', date: `${Y}-06-11` }], updatedAt: t });
      await put('passes', { id: 'n2', date: `${Y}-07-01`, water: 'Ån', start: '06:00', end: '', photos: [], catches: [], updatedAt: t });
      await put('passes', { id: 'n3', date: `${Y}-08-01`, water: 'Ån', start: '06:00', end: '12:00', photos: [], catches: [], updatedAt: t });
      all = await getAll('passes'); refresh();
    }, Y);
    await tab(page, 'stats'); await W(300);
    check('notis i statistiken', (await page.textContent('.ntnote')).includes('2 pass saknar'));
    await page.click('#ntOpen'); await W(300);
    check('två pass i listan', (await page.$$('#wiDlg .ntrow')).length === 2);
    const r1 = '#wiDlg .ntrow[data-ntid="n1"]';
    check('ledtrådar från bilder och fiskar', (await page.textContent(r1)).includes('07:55') && (await page.textContent(r1)).includes('16:40'));
    check('inget ifyllt utan tryck', (await page.inputValue(r1 + ' [data-nt=start]')) === '' && (await page.inputValue(r1 + ' [data-nt=end]')) === '');
    await page.click(r1 + ' [data-ntfill=start]'); await page.click(r1 + ' [data-ntfill=end]'); await W(100);
    check('fyll i tar första klockslag första dagen och sista sista dagen', (await page.inputValue(r1 + ' [data-nt=start]')) === '07:55' && (await page.inputValue(r1 + ' [data-nt=end]')) === '16:40');
    await page.fill(r1 + ' [data-nt=start]', '07:30');
    await page.click(r1 + ' [data-ntsave]'); await W(300);
    check('sparat', await page.evaluate(() => { const p = all.find(x => x.id === 'n1'); return p.start === '07:30' && p.end === '16:40'; }) && (await page.$$('#wiDlg .ntrow')).length === 1);
    await page.click('#wiDlg .ntrow [data-ntskip]'); await W(200);
    check('vet inte döljer passet', (await page.$$('#wiDlg .ntrow')).length === 0 && (await page.textContent('#wiBody')).includes('Alla pass har'));
    await page.click('#ntClose'); await W(300);
    check('notisen borta', !(await page.$('.ntnote')));
    await page.evaluate(async Y => { await put('passes', { id: 'n4', date: `${Y}-09-01`, water: 'Ån', photos: [], catches: [], updatedAt: 'x' }); all = await getAll('passes'); refresh(); openReport(Y); }, Y); await W(300);
    check('knapp i bokslutet', (await page.textContent('#rpNt')).includes('1 pass'));
    await page.click('#rpNt'); await W(300);
    check('listan öppnas över bokslutet', (await page.$$('#wiDlg[open] .ntrow')).length === 1);
    await page.fill('#wiDlg [data-nt=start]', '10:00'); await page.fill('#wiDlg [data-nt=end]', '14:00'); await page.click('#wiDlg [data-ntsave]'); await W(300); await page.click('#ntClose'); await W(300);
    check('bokslutet uppdateras', !(await page.$('#rpNt')) && (await page.textContent('.rpnote')).includes('3 av 4'), await page.textContent('.rpnote'));
    check('inga sidfel', page.errors.length === 0, page.errors);
    await page.context().close();
  },
  async 'Pass utan tider: vanliga tider'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    await page.evaluate(async () => {
      const t = new Date().toISOString();
      for (const p of all) await del('passes', p.id);
      const P = (id, date, dateEnd, water, start, end, catches = []) => put('passes', { id, date, dateEnd, water, start, end, photos: [], catches, updatedAt: t });
      await P('k1', '2026-05-01', '2026-05-02', 'Kyrkviken', '17:00', '12:00'); await P('k2', '2026-05-10', '2026-05-11', 'Kyrkviken', '18:00', '13:00'); await P('k3', '2026-06-01', '2026-06-02', 'Kyrkviken', '17:30', '12:30');
      await P('d1', '2026-06-05', '', 'Kyrkviken', '06:00', '10:00');
      await P('u1', '2026-07-01', '2026-07-02', 'Kyrkviken', '', '');
      await P('u2', '2026-07-08', '2026-07-09', 'Kyrkviken', '', '', [{ id: 'c1', species: 'Karp', weight: 9, count: 1, time: '15:10' }]);
      await P('u3', '2026-07-20', '', 'Kyrkviken', '', '');
      await P('u4', '2026-07-21', '2026-07-22', 'Annat', '18:15', '');
      all = await getAll('passes'); refresh(); openNoTimes();
    }); await W(300);
    const row = id => `#wiDlg .ntrow[data-ntid="${id}"]`;
    check('förslag från samma vatten över natten', (await page.textContent(row('u1') + ' .ntsug')).includes('17:30–12:30') && (await page.textContent(row('u1') + ' .ntsug')).includes('3 pass'), await page.textContent(row('u1')));
    check('obs när en fisk är före förslaget', (await page.textContent(row('u2') + ' .ntsug.warn')).includes('15:10'));
    check('inget förslag för dagpass med för lite underlag', !(await page.$(row('u3') + ' .ntsug')));
    check('bara saknad tid föreslås, alla vatten som reserv', (await page.textContent(row('u4') + ' .ntsug')).includes('18:15–12:30') && !(await page.textContent(row('u4') + ' .ntsug')).includes(' i '), await page.textContent(row('u4') + ' .ntsug'));
    await page.click(row('u1') + ' [data-ntok]'); await W(300);
    check('godkänn sparar', await page.evaluate(() => { const p = all.find(x => x.id === 'u1'); return p.start === '17:30' && p.end === '12:30'; }) && !(await page.$(row('u1'))));
    check('godkänn alla utan obs', (await page.textContent('#ntAll')).includes('(1)'));
    await page.click('#ntAll'); await W(300);
    check('alla förslag utan obs sparade, obs kvar', await page.evaluate(() => all.find(x => x.id === 'u4').end === '12:30' && !all.find(x => x.id === 'u2').start) && !!(await page.$(row('u2'))) && !(await page.$('#ntAll')));
    check('inga sidfel', page.errors.length === 0, page.errors);
    await page.context().close();
  },
  async 'Omslagsbild för pass och individ'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    await page.evaluate(async () => {
      const t = new Date().toISOString(), img = async col => { const c = new OffscreenCanvas(60, 40), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 60, 40); return c.convertToBlob({ type: 'image/jpeg' }); };
      for (const [id, col] of [['p1', '#a00'], ['p2', '#0a0'], ['f1', '#00a'], ['a1', '#aa0'], ['b1', '#0aa']]) await put('photos', { id: 'ph-' + id, blob: await img(col) });
      await put('passes', { id: 'cp1', date: '2025-06-01', water: 'Omslagssjön', photos: ['ph-p1', 'ph-p2'], catches: [{ id: 'cc1', species: 'Karp', weight: 10, count: 1, photos: ['ph-f1'] }], createdAt: t, updatedAt: t });
      await put('passes', { id: 'cp2', date: '2024-06-01', water: 'Omslagssjön', photos: [], catches: [{ id: 'cc2', species: 'Karp', weight: 9, count: 1, photos: ['ph-a1'], sides: { 'ph-a1': 'V' }, indiv: 'ivC' }], createdAt: t, updatedAt: t });
      await put('passes', { id: 'cp3', date: '2025-07-01', water: 'Omslagssjön', photos: [], catches: [{ id: 'cc3', species: 'Karp', weight: 11, count: 1, photos: ['ph-b1'], sides: { 'ph-b1': 'V' }, indiv: 'ivC' }], createdAt: t, updatedAt: t });
      await put('passes', { id: 'ivC', kind: 'indiv', name: 'Karp 1', species: 'Karp', water: 'Omslagssjön', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh();
    });
    const first = () => page.$eval('#list [data-id="cp1"] .thumbs img', i => i.dataset.photo + (i.classList.contains('tcover') ? ' stor' : ''));
    await tab(page, 'pass'); await W(300);
    check('utan omslag: första bilden först och större', (await first()) === 'ph-p1 stor', await first());
    await page.click('#list [data-id="cp1"]'); await W(400); await page.click('#vEdit'); await W(500);
    check('första bilden märkt som omslag i formuläret', await page.$eval('#editSheet img[data-photo="ph-p1"]', i => i.classList.contains('iscover')));
    await page.click('#editSheet .catchrow img[data-photo="ph-f1"]'); await W(400);
    check('knappen Omslag i bildrutan', await page.isVisible('#pbCov') && (await page.textContent('#pbCov')).includes('☆'));
    await page.click('#pbCov'); await W(500);
    check('beskärningen öppnas när omslaget väljs', await page.isVisible('.crbox #crMain') && (await page.$$('.crbox .crp img')).length === 2);
    await page.fill('#crZoom', '2'); await page.dispatchEvent('#crZoom', 'input');
    { const m = await page.$('#crMain'), bb = await m.boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + bb.width / 2 + 60, bb.y + bb.height / 2 + 20, { steps: 4 }); await page.mouse.up(); }
    await page.click('#crOk'); await W(400);
    check('vald som omslag', !(await page.$('.crbox')) && (await page.textContent('#pbCov')).includes('★') && await page.isVisible('#pbCrop') && await page.$eval('#editSheet img[data-photo="ph-f1"]', i => i.classList.contains('iscover')));
    await page.click('#pbCrop'); await W(400); await page.click('#crCancel'); await W(300);
    check('Avbryt stänger bara beskärningen', !(await page.$('.crbox')) && await page.isVisible('#pbCov'));
    await page.click('#pbClose'); await W(300);
    check('bildrutan stängs efter beskärningen', !(await page.$('.phbox')));
    await page.click('#eSave'); await W(1200);
    { const p = await page.evaluate(() => passes.find(p => p.id === 'cp1')); check('sparat på passet med beskärning', p.cover === 'ph-f1' && p.coverCrop && p.coverCrop.z === 2 && p.coverCrop.x < .5, p.coverCrop); }
    await tab(page, 'pass'); await W(300);
    check('omslaget först i passlistan', (await first()) === 'ph-f1 stor', await first());
    check('omslaget beskuret i passlistan', await page.$eval('#list [data-id="cp1"] .tcov img', i => !!i.dataset.crop && i.style.position === 'absolute' && parseFloat(i.style.width) > 150));
    await page.click('#list [data-id="cp1"]'); await W(400);
    check('omslaget först i passvyn', await page.$eval('#viewSheet .gallery img', i => i.dataset.photo) === 'ph-f1');
    await page.click('#viewSheet [data-close]'); await W(300);
    // Individ: utan omslag är den senaste fångstens bild stor, välj den äldre som omslag
    await tab(page, 'indiv'); await W(300); await page.click('[data-iv="ivC"]'); await W(500);
    const hero = () => page.$eval('#ivBody .ivhero img[data-photo]', i => i.dataset.photo);
    check('individ utan omslag: senaste bilden', (await hero()) === 'ph-b1', await hero());
    await page.click('#ivBody .ivstrip img[data-photo="ph-a1"]'); await W(400);
    await page.click('#pbCov'); await W(500); await page.click('#crOk'); await W(500);
    check('individens omslag sparas', await page.evaluate(() => indivs.find(i => i.id === 'ivC').cover) === 'ph-a1');
    await page.click('#pbClose'); await W(300);
    check('omslaget är den stora bilden', (await hero()) === 'ph-a1', await hero());
    check('inga sidfel', !page.errors.length, page.errors);
  },
  async 'Individens historia'(b, base) {
    const { page } = await newApp(b, base, null, { import: false });
    // Tre fångster av samma fisk: bilder från båda sidorna, swim med position, etiketter. Datumen räknas från idag.
    await page.evaluate(async () => {
      const t = new Date().toISOString(), day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
      const img = async col => { const c = new OffscreenCanvas(60, 40), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 60, 40); return c.convertToBlob({ type: 'image/jpeg' }); };
      for (const [id, col] of [['a1', '#a00'], ['a2', '#0a0'], ['b1', '#00a'], ['c1', '#aa0'], ['c2', '#0aa']]) await put('photos', { id: 'ph-' + id, blob: await img(col) });
      await put('passes', { id: 'sw1', kind: 'swim', water: 'Gräsdammen', name: 'Udden', lat: 57.1, lon: 14.2, updatedAt: t });
      const C = [[day(1100), '23:40', 'Udden', 12.5, 100, 'Bröd', { 'ph-a1': 'V', 'ph-a2': 'H' }, []], [day(700), '05:20', 'Vassen', 15.1, 106, 'Majs', { 'ph-b1': 'V' }, ['ärr']], [day(200), '14:40', 'Udden', 17.3, 110, 'Bröd', { 'ph-c1': 'H', 'ph-c2': 'V' }, ['ärr']]];
      let k = 0; for (const [d, tm, sp, w, l, bait, sides, tags] of C) { await put('passes', { id: 'hp' + k, date: d, water: 'Gräsdammen', spot: sp, photos: [], catches: [{ id: 'hc' + k, species: 'Gräskarp', weight: w, length: l, count: 1, time: tm, bait, photos: Object.keys(sides), sides, tags, indiv: 'ivH' }], createdAt: t, updatedAt: t }); k++; }
      await put('passes', { id: 'ivH', kind: 'indiv', name: 'Gräskarp 1', species: 'Gräskarp', water: 'Gräsdammen', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh();
    });
    await tab(page, 'indiv'); await W(300); await page.click('[data-iv="ivH"]'); await W(500);
    const txt = () => page.textContent('#ivBody');
    check('stor bild överst', !!(await page.$('#ivBody .ivhero img[data-photo]')));
    check('samma sida genom åren, tre fångster', (await page.$$('#ivBody .ivstrip figure')).length === 3 && !!(await page.$('[data-ivside="V"][aria-pressed=true]')));
    const strip = () => page.$$eval('#ivBody .ivstrip img[data-photo]', l => l.map(i => i.dataset.photo).join(','));
    check('vänster sida', (await strip()) === 'ph-a1,ph-b1,ph-c2', await strip());
    await page.click('[data-ivside="H"]'); await W(300);
    check('höger sida, saknad bild visas som tom', (await strip()) === 'ph-a2,ph-c1' && (await page.textContent('#ivBody .ivstrip')).includes('Ingen bild från den sidan'), await strip());
    check('uppskattad vikt idag är märkt som gissning', /Uppskattad vikt idag: ≈1\d,\d kg/.test(await page.textContent('#ivBody .ivestbox')) && (await page.textContent('#ivBody .ivestbox')).includes('inte uppmätt'));
    { const tr = await page.$eval('#ivBody .gsvg .ivtrend', l => [+l.getAttribute('x1'), +l.getAttribute('y1')]); const last = await page.$$eval('#ivBody .gsvg g circle', c => { const x = c[c.length - 1]; return [+x.getAttribute('cx'), +x.getAttribute('cy')]; });
      check('trendlinjen börjar i senaste mätningen', Math.abs(tr[0] - last[0]) < .5 && Math.abs(tr[1] - last[1]) < .5, { tr, last }); }
    check('ihålig ring med gissning', !!(await page.$('#ivBody .gsvg .ivestc')) && (await page.textContent('#ivBody .gsvg')).includes('gissning'));
    await page.click('[data-ivkey="length"]'); await W(300);
    check('längd', (await page.textContent('#ivBody .gsvg')).includes('110 cm') && (await page.textContent('#ivBody .ivestbox')).includes('längd'));
    check('tidslinje', (await page.$$('#ivBody .ivtl li')).length === 3 && (await txt()).includes('Första fångsten') && (await txt()).includes('Återfångad efter 1 år och 1 månad') && (await page.textContent('#ivBody .ivtl')).includes('+2,6'), await page.textContent('#ivBody .ivtl'));
    check('etiketter och bete på fångsten', (await page.textContent('#ivBody .ivtl li:nth-child(2)')).includes('ärr') && (await page.textContent('#ivBody .ivtl li:nth-child(2)')).includes('Majs'));
    check('karta', !!(await page.$('#ivBody #ivMap')) && (await page.evaluate(() => window.__mapCalls.some(c => String(c).startsWith('tile:')))));
    check('så har den fångats', (await txt()).includes('Så har Gräskarp 1 fångats') && /Udden\s*2/.test(await page.textContent('#ivBody .ivpat')) && /natt\s*1/.test(await page.textContent('#ivBody .ivpat')), await page.textContent('#ivBody .ivpat'));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/historia-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    await page.click('#ivBody [data-ivopen="hp1"]'); await W(400);
    check('öppna passet', !(await page.$('#indView[open]')) && (await page.textContent('body')).includes('Majs'));
    // Senaste fångsten nyligen: ingen gissning
    await page.evaluate(async () => { const p = all.find(x => x.id === 'hp2'); p.date = new Date().toISOString().slice(0, 10); p.updatedAt = new Date().toISOString(); await put('passes', p); all = await getAll('passes'); refresh(); });
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); openIndView('ivH'); }); await W(400);
    check('ingen gissning när senaste fångsten är färsk', !(await page.$('#ivBody .ivestbox')) && !(await page.$('#ivBody .ivtrend')));
    check('inga sidfel', page.errors.length === 0, page.errors);
    await page.context().close();
  },
  async 'Andra fiskares fångster på individen'(b, base) {
    const drive = createDrive(); const { page } = await newApp(b, base, drive, { import: false });
    page.on('dialog', d => d.accept());
    await page.evaluate(async () => {
      const t = new Date().toISOString(), blob = await new OffscreenCanvas(60, 40).convertToBlob({ type: 'image/jpeg' }).catch(() => null);
      const mk = async (id, date, w) => { await put('photos', { id: 'ph-' + id, blob }); await put('passes', { id: 'p' + id, date, water: 'Gräsdammen', spot: 'Udden', photos: [], catches: [{ id: 'c' + id, species: 'Gräskarp', weight: w, length: 100, count: 1, photos: ['ph-' + id], sides: { ['ph-' + id]: 'V' }, boxes: { ['ph-' + id]: [0, 0, 1, 1] }, indiv: 'ivX' }], createdAt: t, updatedAt: t }); };
      const c = new OffscreenCanvas(60, 40); c.getContext('2d').fillRect(0, 0, 60, 40); const bl = await c.convertToBlob({ type: 'image/jpeg' });
      await mk('1', '2024-06-01', 12); await put('photos', { id: 'ph-1', blob: bl });
      await put('passes', { id: 'swX', kind: 'swim', water: 'Gräsdammen', name: 'Vassen', lat: 57.1, lon: 14.2, updatedAt: t });
      await put('passes', { id: 'ivX', kind: 'indiv', name: 'Bettan', species: 'Gräskarp', water: 'Gräsdammen', createdAt: t, updatedAt: t });
      await put('passes', { id: 'ivY', kind: 'indiv', name: 'Doris', species: 'Gräskarp', water: 'Gräsdammen', createdAt: t, updatedAt: t });
      all = await getAll('passes'); refresh(); render();
    });
    // Allt utanför individen ska vara oförändrat: statistik, PB, pass, bokslut och Wrapped
    const outside = () => page.evaluate(() => { const y = todayStr().slice(0, 4); return JSON.stringify([passes.length, passes.flatMap(p => p.catches).length, Object.entries(PB).map(([k, v]) => [k, v.w && v.w.c.weight]), rapHtml(y, 'none').length, rapHtml('2024', 'none').length, (p => catchCardInfo(p, p.catches[0]))(passes.find(p => p.id === 'p1'))]); });
    await tab(page, 'stats'); await W(300); const before = await outside();
    await tab(page, 'indiv'); await W(300); await page.click('[data-iv="ivX"]'); await W(300);
    check('ingen kurva med en fångst', !(await page.$('#ivBody .gsvg')));
    await page.click('#ivExt'); await W(200);
    await page.click('#xSave'); await W(200);
    check('tomt formulär stoppas', !!(await page.$('#extDlg[open]')));
    await page.fill('#xDate', '2025-08-10'); await page.fill('#xWeight', 'abc'); await page.click('#xSave'); await W(200);
    check('ogiltig vikt stoppas', !!(await page.$('#extDlg[open]')));
    await page.fill('#xAngler', 'Kalle'); await page.fill('#xTime', '06:15'); await page.fill('#xWeight', '16,25'); await page.fill('#xLength', '108,5'); await page.fill('#xSpot', 'Vassen'); await page.fill('#xBait', 'Majs'); await page.fill('#xNotes', 'Via Messenger');
    await page.setInputFiles('#xPh', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('#xPhs [data-xs]');
    await page.click('#xPhs [data-xs]'); check('sida', (await page.textContent('#xPhs [data-xs]')) === 'Vänster');
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/annan-form-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/annan-form-dator.png' }); }
    await page.click('#xSave'); await W(500);
    const body = () => page.textContent('#ivBody');
    check('tillväxtkurvan får punkten', (await page.$$('#ivBody .gsvg circle.ivext')).length === 1 && (await page.textContent('#ivBody .gsvg')).includes('16,3') && (await body()).includes('Gröna prickar'), await page.textContent('#ivBody .gsvg'));
    check('i tidslinjen med namn', (await page.$$('#ivBody .ivtl li')).length === 2 && (await page.textContent('#ivBody .ivtl li.ivx')).includes('fångad av Kalle') && (await page.textContent('#ivBody .ivtl li.ivx')).includes('+4,25') && (await page.textContent('#ivBody .ivtl li.ivx')).includes('Via Messenger'));
    check('nyckeltal', (await page.textContent('#ivBody .kpis')).includes('varav 1 av andra'));
    check('nålen på swimmet', (await page.$$('#ivBody #ivMap')).length === 1);
    if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT + '/annan-dator.png' }); await page.$eval('#ivBody .gsvg', e => e.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/annan-kurva-dator.png' }); await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.$eval('#ivBody .gsvg', e => e.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/annan-kurva-mobil.png' }); await page.$eval('#ivExt', e => e.scrollIntoView()); await W(200); await page.screenshot({ path: process.env.SHOT + '/annan-lista-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    check('statistik, PB, bokslut och delakort oförändrade', (await outside()) === before, [before, await outside()]);
    // Ändra
    await page.click('[data-ivxed]'); await W(200);
    check('värdena finns kvar', (await page.inputValue('#xWeight')) === '16,25' && (await page.inputValue('#xLength')) === '108,5' && (await page.inputValue('#xAngler')) === 'Kalle');
    await page.fill('#xWeight', '17'); await page.click('#xSave'); await W(400);
    check('ändrad, inte dubblerad', await page.evaluate(() => { const o = indivs.find(i => i.id === 'ivX').others; return o.length === 1 && o[0].weight === 17; }));
    // Vikt i gram: varning, rättas med ett tryck i formuläret och i individvyn
    await page.click('[data-ivxed]'); await W(200);
    for (const v of ['21390', '21 390']) { await page.fill('#xWeight', v); check('varning för gram: ' + v, (await page.textContent('#xWarn')).includes('21,39 kg') && await page.isVisible('#xFix'), await page.textContent('#xWarn')); }
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/varning-form.png' });
    await page.click('#xFix'); check('rättad i formuläret', (await page.inputValue('#xWeight')) === '21,39' && !(await page.isVisible('#xWarn')));
    await page.fill('#xWeight', '21390'); await page.click('#xSave'); await W(400);
    check('varning vid kurvan', (await page.textContent('#ivBody .wwarn')).includes('Fångst 2'));
    if (process.env.SHOT) { await page.$eval('#ivBody .wwarn', e => e.scrollIntoView()); await page.screenshot({ path: process.env.SHOT + '/varning-vy.png' }); }
    await page.click('[data-ivfix]'); await W(400);
    check('rättad vid kurvan', await page.evaluate(() => indivs.find(i => i.id === 'ivX').others[0].weight === 21.39) && !(await page.$('#ivBody .wwarn')));
    // Tre mätningar: trendlinjen syns genom hela diagrammet även när senaste fångsten är nära idag
    await page.evaluate(async () => { const o = indivs.find(i => i.id === 'ivX').others[0]; const d = new Date(); d.setDate(d.getDate() - 200);
      await saveExt('ivX', { ...o, id: 'x0', date: '2012-06-10', weight: 13.9, photos: [], angler: 'Pelle' }); await saveExt('ivX', { ...o, date: d.toISOString().slice(0, 10) });
      const p = passes.find(x => x.id === 'p1'); p.date = '2022-06-20'; p.catches[0].weight = 18.9; await put('passes', p); document.querySelector('#indView').close(); openIndView('ivX'); });
    await W(300);
    { const l = await page.$eval('#ivBody .ivreg', e => ['x1', 'x2', 'y1', 'y2'].map(k => +e.getAttribute(k))), ys = await page.$$eval('#ivBody .gsvg g circle', c => c.map(x => +x.getAttribute('cy')));
      check('trendlinje genom alla mätningar', l[1] - l[0] > 300 && l[3] < l[2], l); check('18,9 kg ligger klart över 13,9 kg', ys[0] - ys[1] > 50 && ys[1] - ys[2] > 20, ys); }
    if (process.env.SHOT) { await page.$eval('#ivBody .gsvg', e => e.scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/trend-dator.png' }); await page.setViewportSize({ width: 390, height: 844 }); await W(200); await page.$eval('#ivBody .gsvg', e => e.scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/trend-mobil.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    await page.evaluate(async () => { const i = indivs.find(i => i.id === 'ivX'); i.others = i.others.filter(x => x.id !== 'x0'); await saveRec(i); });
    // Avbruten: den nya bilden städas bort
    const nPh = () => page.evaluate(async () => (await getKeys('photos')).length); const n0 = await nPh();
    await page.click('#ivExt'); await W(200); await page.setInputFiles('#xPh', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('#xPhs [data-xs]'); await page.click('#xCancel'); await W(400);
    check('avbruten lämnar inget kvar', (await nPh()) === n0 && await page.evaluate(() => indivs.find(i => i.id === 'ivX').others.length === 1), [n0, await nPh()]);
    // Fjällmatchning, ruta och namnbyte på swimmet
    check('bilden finns i fjällsökningen', await page.evaluate(() => fjEntries('Gräsdammen', 'Gräskarp').length === 2 && fjWaters()[0].n === 2));
    await page.evaluate(async () => { const e = fjEntries('Gräsdammen', 'Gräskarp').find(x => x.p.ext); const box = { ...e, box: [0.1, 0.1, 0.9, 0.9], side: 'H' }; openFishBox([box], 0, null); }); await W(300);
    await page.click('#fbSave'); await W(300);
    check('rutan sparas på individen, inget låtsaspass', await page.evaluate(async () => { const o = indivs.find(i => i.id === 'ivX').others[0], L = await getAll('passes'); return o.sides[o.photos[0]] === 'H' && o.boxes[o.photos[0]].length === 4 && !L.some(x => !x.id); }));
    await page.evaluate(() => renameIndivSpots('Gräsdammen', 'Vassen', 'Stora vassen'));
    check('swimnamnet följer med', await page.evaluate(() => indivs.find(i => i.id === 'ivX').others[0].spot === 'Stora vassen'));
    await page.click('#ivClose'); await W(200);
    check('kortet i listan', (await page.textContent('[data-iv="ivX"]')).includes('2 fångster (1 av andra)'), await page.textContent('[data-iv="ivX"]'));
    // Synk: posten och bilden följer med, städningen tar inte bort bilden
    await page.click('#syncPill'); await W(3000);
    const r = await page.evaluate(async () => { const i = indivs.find(x => x.id === 'ivX'); return { ph: i.others[0].photos[0], local: (await getKeys('photos')).includes(i.others[0].photos[0]) }; });
    const j = drive.json() || { passes: [] };
    check('synkas med bild', r.local && !!j.passes.find(x => x.id === 'ivX')?.others?.length && [...drive.files.values()].some(f => f.name === 'photo-' + r.ph + '.jpg'), r);
    // Slå ihop, ta bort fångsten
    await page.evaluate(async () => { await mergeIndiv('ivX', 'ivY'); refresh(); openIndView('ivY'); }); await W(300);
    check('följer med vid ihopslagning', (await page.$$('#ivBody .ivtl li')).length === 2 && await page.evaluate(() => indivs.find(i => i.id === 'ivY').others[0].indiv === 'ivY'));
    await page.click('[data-ivxed]'); await W(200); await page.click('#xDel'); await page.click('#xDel'); await W(400);
    check('borttagen med bild', (await page.$$('#ivBody .ivtl li')).length === 1 && await page.evaluate(async id => !indivs.find(i => i.id === 'ivY').others && !(await getKeys('photos')).includes(id), r.ph));
    check('inga sidfel', page.errors.length === 0, page.errors);
    await page.context().close();
  },
  async 'Hitta fler fångster av en individ'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const calls = [];
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    await ctx.route(/api\.anthropic\.com/, async r => {
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      calls.push(JSON.parse(r.request().postData()));
      const out = { summary: 'K1 ser ut att vara samma fisk.', photoAdvice: '', matches: [{ candidate: 'K1', score: 88, verdict: 'samma', reasons: ['Samma fjällrad längs ryggen'], regions: [] }, { candidate: 'K2', score: 12, verdict: 'olik', reasons: ['Annan fjällbild'], regions: [] }] };
      r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 9000, output_tokens: 900 } }) });
    });
    const fish = async (date, weight, name) => {
      await nyttPass(page); await page.fill('#e_water', 'Kyrkviken'); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', weight);
      await page.setInputFiles('.catchrow [data-photo-in]', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('.catchrow .cph');
      if (name) { await page.click('[data-indpick]'); await page.fill('#indNewName', name); await page.click('#indNew'); await W(300); }
      await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    };
    await fish('2019-08-24', '7,65', 'Tjocka spegeln'); await fish('2021-07-02', '9,1'); await fish('2022-06-11', '4,2');
    await nyttPass(page); await page.fill('#e_water', 'Annan sjö'); await page.fill('#e_date', '2023-05-05'); await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp');
    await page.setInputFiles('.catchrow [data-photo-in]', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('.catchrow .cph');
    await page.click('[data-indpick]'); await W(200);
    check('väljaren visar inte individer från andra vatten', !(await page.$('#indDlg [data-ipick]')) && (await page.textContent('#indDlg')).includes('Annan sjö'));
    await page.click('#indClose'); await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'indiv'); await page.click('[data-iv]'); await W(300);
    check('okopplade fångster listas', (await page.$$('#ivBody [data-rlink]')).length === 2 && (await page.textContent('#ivBody')).includes('2 fångster av samma art'));
    check('utan nyckel ingen AI-knapp men tips', !(await page.$('#ivAI')) && (await page.textContent('#ivBody')).includes('egen Anthropic-nyckel'));
    await page.click('#ivClose');
    await page.evaluate(() => localStorage.setItem('fd_claude_key', 'sk-ant-test'));
    await page.click('[data-iv]'); await W(300);
    await page.click('#ivAI'); await page.waitForSelector('#ivBody .aires', { timeout: 15000 });
    const body = calls[0] || { messages: [{ content: [] }] }, cont = body.messages[0].content;
    check('individens bilder är frågan', cont.some(x => x.type === 'text' && x.text.includes('FRÅGAN är en känd individ: "Tjocka spegeln"')) && cont.filter(x => x.type === 'image').length === 3);
    const first = await page.textContent('#ivBody .icand');
    check('bästa träffen överst', first.includes('88 %') && first.includes('2021-07-02'), first);
    check('antal träffar visas', (await page.textContent('#ivAiSt')).includes('1 möjlig träff'));
    await page.click('#ivBody [data-rlink]'); await W(400);
    check('kopplad till individen', (await page.textContent('#ivBody .kpis')).includes('2') && (await page.$$('#ivBody .ivtl [data-ivp]')).length === 2);
    await page.click('#ivBody [data-rcmp]'); await W(300);
    check('jämför individen mot fångsten', !!(await page.$('#cmpDlg[open]')) && (await page.textContent('#cmpDlg')).includes('Tjocka spegeln'));
    await page.click('#cpick'); await W(400);
    check('koppla från jämförelsen', (await page.$$('#ivBody .ivtl [data-ivp]')).length === 3);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Sida på fiskbilden fastställs automatiskt'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const calls = [];
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    await ctx.route(/api\.anthropic\.com/, async r => {
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const bd = JSON.parse(r.request().postData()); calls.push(bd);
      const labels = bd.messages[0].content.filter(x => x.type === 'text' && /^B\d+:$/.test(x.text)).map(x => x.text.slice(0, -1));
      const sides = labels.map((l, n) => ({ image: l, side: n % 3 === 2 ? 'okand' : (n % 2 ? 'H' : 'V') }));
      r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ id: 's', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: JSON.stringify({ sides }) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 400 * labels.length, output_tokens: 30 } }) });
    });
    const fish = async (date, n) => {
      await nyttPass(page); await page.fill('#e_water', 'Kyrkviken'); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp');
      await page.setInputFiles('.catchrow [data-photo-in]', Array.from({ length: n }, (_, i) => ({ name: 'f' + i + '.png', mimeType: 'image/png', buffer: PNG }))); await page.waitForSelector('.catchrow .cph');
    };
    const save = async () => { await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    // utan nyckel: inget anrop, manuell knapp
    await fish('2020-06-01', 3); await W(500);
    check('utan nyckel frågas ingen AI', calls.length === 0 && (await page.textContent('.catchrow .cph .side')) === 'Sida?');
    await save();
    await page.evaluate(() => localStorage.setItem('fd_claude_key', 'sk-ant-test'));
    await fish('2021-06-01', 2);
    await page.waitForFunction(() => document.querySelector('.catchrow .cph .side')?.textContent === 'Vänster', null, { timeout: 8000 }).catch(() => {});
    const sides = await page.$$eval('.catchrow .cph .side', l => l.map(e => e.textContent));
    check('nya bilder får sida automatiskt', JSON.stringify(sides) === '["Vänster","Höger"]', sides);
    const sc = calls[0] || { messages: [{ content: [] }] };
    check('liten bild och låg ansträngning', sc.output_config?.effort === 'low' && sc.messages[0].content.filter(x => x.type === 'image').length === 2 && sc.model === 'claude-opus-5-6');
    await page.click('.catchrow .cph .side'); check('kan ändras för hand', (await page.textContent('.catchrow .cph .side')) === 'Höger');
    await save();
    await tab(page, 'installn'); await W(300);
    check('knapp för sparade bilder utan sida', (await page.textContent('#pSides')).includes('3 bilder'));
    await page.click('#pSides'); await page.waitForFunction(() => /Klart/.test(document.querySelector('#pSidesSt')?.textContent || ''), null, { timeout: 8000 });
    check('gamla bilder märks, osäkra lämnas', (await page.textContent('#pSidesSt')).includes('2 av 3 bilder'), await page.textContent('#pSidesSt'));
    await tab(page, 'pass'); await page.click('#list .card:has-text("2020")'); await page.click('#vEdit'); await W(300);
    const s2 = await page.$$eval('.catchrow .cph .side', l => l.map(e => e.textContent));
    check('sparat på fångsten', JSON.stringify(s2) === '["Vänster","Höger","Sida?"]', s2);
    // Live-läget: svaret skulle inte användas, så bilden ska inte skickas (användaren betalar för varje anrop)
    await page.reload(); await W(500); const before = calls.length;
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Kyrkviken'); await page.fill('#lsTarget', 'Karp'); await page.click('#lsGo'); await W(400);
    await page.click('[data-ev=fish]'); await W(200); await page.setInputFiles('#lfPh', { name: 'l.png', mimeType: 'image/png', buffer: PNG }); await W(1500);
    const live = (await idbAll(page, 'passes')).find(x => x.live);
    check('live-läget skickar inget till AI', calls.length === before && !!(live?.catches[0]?.photo || live?.catches[0]?.photos?.length), [calls.length - before, live?.catches]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Byt namn på och slå ihop vatten'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    page.on('dialog', d => d.accept());
    const pass = async (water, spot, date) => { await nyttPass(page); await page.fill('#e_water', water); await page.fill('#e_spot', spot); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.click('#eSave'); await W(800); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    await pass('Hagsjön', 'Udden', '2024-06-01'); await pass('Hagsjön', 'Viken', '2024-06-08'); await pass('Hagasjön', 'Udden', '2024-07-01'); await pass('Hagsjösjön', 'Bryggan', '2024-07-02');
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Hagsjön"] td:first-child'); await W(300);
    await page.click('#wvRename'); await W(200);
    check('visar vad som hör till vattnet', (await page.textContent('#markDlg')).includes('2 pass'));
    await page.fill('#wrName', 'Hagsjön norra'); await W(100);
    check('byt namn när namnet är nytt', (await page.textContent('#wrGo')) === 'Byt namn');
    await page.click('#wrGo'); await W(600);
    check('bytte namn', (await page.textContent('#viewSheet h2')).includes('Hagsjön norra'));
    await page.click('#wvRename'); await W(200);
    await page.fill('#wrName', 'hagasjön'); await W(100);
    check('slå ihop när vattnet finns', (await page.textContent('#wrGo')) === 'Slå ihop' && (await page.textContent('#wrInfo')).includes('Hagasjön'));
    await page.click('#wrGo'); await W(700);
    check('ihopslaget', (await page.textContent('#viewSheet h2')).includes('Hagasjön') && (await page.textContent('#viewSheet')).includes('3'));
    const swims = await page.$$eval('#viewSheet .swim h3', l => l.map(e => e.childNodes[0].textContent.trim()));
    check('swims med samma namn blir ett', swims.filter(x => x === 'Udden').length === 1 && swims.includes('Viken'), swims);
    await page.click('#viewSheet [data-close]'); await W(300);
    const waters = await page.$$eval('#waterTable tr[data-w]', l => l.map(r => r.dataset.w));
    check('Hagsjösjön orörd, Hagsjön borta', waters.includes('Hagsjösjön') && !waters.includes('Hagsjön') && !waters.includes('Hagsjön norra'), waters);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Förslagslistan visar alla alternativ'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await nyttPass(page); await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp');
    await page.click('#e_water'); await W(100);
    await page.click('.catchrow [data-k=species]'); await W(100);
    const st = await page.$eval('.catchrow [data-k=species]', i => [i.value, i.placeholder]);
    check('fältet töms och visar gamla värdet som gråtext', st[0] === '' && st[1] === 'Karp', st);
    await page.click('#e_water'); await W(100);
    check('gamla värdet tillbaka om inget väljs', (await page.$eval('.catchrow [data-k=species]', i => i.value)) === 'Karp');
    await page.click('.catchrow [data-k=species]'); await page.keyboard.type('Sutare'); await page.click('#e_water'); await W(100);
    check('nytt val gäller', (await page.$eval('.catchrow [data-k=species]', i => [i.value, i.placeholder].join('|'))) === 'Sutare|');
    await page.fill('.catchrow [data-k=species]', 'Egen art x'); await page.click('#e_water'); await page.click('.catchrow [data-k=species]'); await W(100);
    check('egen text töms inte', (await page.$eval('.catchrow [data-k=species]', i => i.value)) === 'Egen art x');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Djupkarta från Deeper och plats för betet'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    page.on('dialog', d => d.accept());
    // påhittad sjö: ca 300 x 200 m, djupast i mitten (7 m)
    const c0 = [57.7, 11.97], rows = ['latitude,longitude,depth,time'];
    for (let y = -100; y <= 100; y += 5) for (let x = -150; x <= 150; x += 3) { const r2 = (x / 150) ** 2 + (y / 100) ** 2; if (r2 > 1) continue;
      rows.push(`${(c0[0] + y / 111320).toFixed(7)},${(c0[1] + x / (111320 * Math.cos(c0[0] * Math.PI / 180))).toFixed(7)},${(0.5 + 6.5 * (1 - r2)).toFixed(2)},2025-05-01 10:00:00`); }
    rows.push('0,0,3.2,2025-05-01 10:00:01');
    const csv = Buffer.from(rows.join('\n'));
    await nyttPass(page); await page.fill('#e_water', 'Djupsjön'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2025-06-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '12');
    await page.click('#eSave'); await W(800); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Djupsjön"] td:first-child'); await W(300);
    check('tips om Deeper när djupkarta saknas', (await page.textContent('#viewSheet .depthbox')).includes('Lakebook'));
    await page.setInputFiles('#wvDFile', { name: 'lakebook.csv', mimeType: 'text/csv', buffer: csv }); await W(1200);
    const box = await page.textContent('#viewSheet .depthbox');
    check('djupdata importerad', /3\s125 mätpunkter/.test(box) && /0,\d–(7|6,\d) m/.test(box), box.slice(0, 200));
    const calls = await page.evaluate(() => window.__mapCalls);
    check('djupkarta och djupkurvor på kartan', calls.includes('imageOverlay') && calls.filter(c => c === 'polyline').length >= 3, calls.filter(c => !c.startsWith('tile')).slice(-12));
    // finare steg: kurvor, siffror och djupgrupper ner till 10 cm
    const opts = c => page.$$eval(`#viewSheet .${c} option`, l => l.map(o => o.value).join());
    check('siffrorna följer kurvavståndet', (await opts('dstep')) === 'auto,2,1,0.5,0.25,0.2,0.1' && (await opts('dlabstep')) === 'auto,2,1,0.5', await opts('dlabstep'));
    await page.selectOption('#viewSheet .dstep', '0.1'); await W(200); await page.selectOption('#viewSheet .dlabstep', '0.1'); await W(200);
    const st = await page.evaluate(() => { const g = depthFor('Djupsjön').grid, sh = { ...g, min: .3, max: 2 };
      const h = depthBins(sh, [.34, 1.1, 1.14, 1.3]), a = [labelStep(g), prefs.depthLab, h.includes('0–0,5 m'), h.includes('1–1,5 m')];
      prefs.depthBin = '0.1'; const h2 = depthBins(sh, [.34, 1.1, 1.14, 1.3]); delete prefs.depthBin;
      prefs.depthStep = '1'; a.push(h2.includes('1,1–1,2 m</span><span class="dbarv" style="width:100%"></span><b>2</b>'), h2.includes('0,3–0,4 m'), labelStep(g)); delete prefs.depthStep; delete prefs.depthLab; a.push(autoLab(sh), autoLab(g)); savePrefs(); return a.join(); });
    check('siffror och djupgrupper om 10 cm, 50 cm automatiskt i grunda vatten', st === '0.1,0.1,true,true,true,true,1,0.5,1', st);
    await page.evaluate(c => window.__map._h.click({ latlng: { lat: c[0], lng: c[1] } }), c0); await W(100);
    check('tryck på kartan visar djupet', /Djup ≈ <b>(7|6,\d) m/.test(await page.evaluate(() => window.__popup || '')), await page.evaluate(() => window.__popup));
    await page.click('#viewSheet [data-close]'); await W(300);
    // plats för betet
    await tab(page, 'pass'); await page.click('#list .card:has-text("Djupsjön")'); await page.click('#vEdit'); await W(300);
    await page.click('[data-cpos]'); await W(300);
    check('platsdialogen öppnas med karta och djupskala', !!(await page.$('#posDlg[open]')) && (await page.textContent('#posDlg')).includes('kurvor var'));
    await page.evaluate(c => window.__map._h.click({ latlng: { lat: c[0] + 20 / 111320, lng: c[1] } }), c0); await W(100);
    check('djup där betet ligger', /m djup/.test(await page.textContent('#posInfo')), await page.textContent('#posInfo'));
    await page.fill('#posIn', 'N 57° 42.000\' E 011° 58.200\''); await page.click('#posUse'); await W(100);
    check('koordinater i grader och minuter', (await page.textContent('#posInfo')).includes('57.70000, 11.97000'), await page.textContent('#posInfo'));
    const gpx = `<?xml version="1.0"?><gpx version="1.1"><wpt lat="57.7003" lon="11.9701"><name>Plats A</name></wpt><wpt lat="57.7300" lon="11.9000"><name>Långt bort</name></wpt></gpx>`;
    await page.setInputFiles('#posGpx', { name: 'boat.gpx', mimeType: 'application/gpx+xml', buffer: Buffer.from(gpx) }); await W(200);
    check('GPX-punkter, närmast först', (await page.textContent('#posWpts [data-wpt="0"]')).includes('Plats A'));
    await page.click('#posWpts [data-wpt="0"]'); await page.click('#posSave'); await W(200);
    check('plats och djup på fisken', (await page.textContent('[data-posinfo]')).includes('m djup') && (await page.textContent('[data-cpos]')).includes('Plats satt'));
    await page.click('#eSave'); await W(900);
    if (await page.$('#viewSheet:not([hidden])')) check('passvyn visar plats och djup', (await page.textContent('#viewSheet table')).includes('m djup'));
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Djupsjön"] td:first-child'); await W(300);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wvGpx')]);
    const txt = require('fs').readFileSync(await dl.path(), 'utf8');
    check('GPX-export av fångstpunkter', txt.includes('<wpt lat="57.700300" lon="11.970100">') && txt.includes('Karp 12 kg'), txt.slice(0, 300));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Prognos: blankpass och säsong räknas'(b, base) {
    // 30 sommarpass med gräskarp som mål, karp på 4 av dem, inga pass på vintern
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    const ps = []; for (let i = 0; i < 30; i++) { const m = 5 + (i % 5), d = 1 + (i % 27);
      const date = `2025-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      ps.push({ ...tpl, id: 'kv' + i, water: 'Kyrkviken', spot: 'Udden', date, dateEnd: '', start: '18:00', end: '22:00', target: 'Gräskarp', lat: 57.7, lon: 11.97,
        catches: i % 7 === 0 ? [{ id: 'kc' + i, species: 'Karp', weight: 12, count: 1, length: null, time: '20:00', date: '', bait: 'Boilie', notes: '' }] : [],
        weather: { temp: 18, pressure: 1013, trend: 0, wind: 3, gust: 6, dir: 200, cloud: 50, precip: 0, code: 3, sunrise: '04:30', sunset: '21:30' }, photos: [], sample: false }); }
    fx.passes = ps;
    const F3 = path.join(os.tmpdir(), 'metedagboken-fixtures-kv.json'); fs.writeFileSync(F3, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F3); await W(900);
    await tab(page, 'prognos'); await W(400);
    await page.selectOption('#pwater', 'Kyrkviken'); await W(300); await page.selectOption('#pspecies', 'Karp'); await W(800);
    const head = await page.textContent('#prognos');
    check('snittet räknar med blankpassen', /snitt på 1\d %/.test(head), head.slice(0, 160));
    const month = new Date().getMonth();
    if ([10, 11, 0, 1, 2].includes(month)) {
      const vals = await page.$$eval('#prognos .cell b', l => l.map(e => +e.textContent));
      check('karp på vintern får låg chans', vals.length > 10 && Math.max(...vals) <= 15, vals.slice(0, 10));
      check('notis om att egen data saknas för månaden', (await page.textContent('#prognos')).includes('tumregler för säsong') && (await page.textContent('#prognos')).includes('kallt'));
    }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Liknande dagar'(b, base) {
    // 6 pass med samma väder som "prognosen" (4 med egen fisk, 1 med bara sällskapets), 6 sommarpass med helt annat väder, ett pass i ett annat vatten
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly); const ps = [];
    const A = { temp: 6, pressure: 1012, trend: -2, wind: 4, gust: 8, dir: 225, cloud: 70, precip: 0, code: 3 };
    for (let i = 0; i < 6; i++) ps.push({ ...tpl, id: 'lk' + i, water: 'Kyrkviken', spot: i < 3 ? 'Udden' : 'Bryggan', date: `202${3 + i % 3}-12-0${1 + i}`, dateEnd: '', start: '13:00', end: '17:00', lat: 57.7, lon: 11.97, target: 'Karp',
      catches: i < 4 ? [{ id: 'lkc' + i, species: 'Karp', weight: 10 + i, count: 1, length: null, time: '15:00', date: '', bait: 'Tigernötter', notes: '' }] : i === 4 ? [{ id: 'lkc4', species: 'Karp', weight: 20, count: 1, angler: 'Kalle', length: null, time: '15:00', date: '', bait: 'Majs', notes: '' }] : [],
      weather: { ...A }, photos: [], sample: false });
    for (let i = 0; i < 6; i++) ps.push({ ...tpl, id: 'lo' + i, water: 'Kyrkviken', spot: 'Udden', date: `2025-07-1${i}`, dateEnd: '', start: '05:00', end: '09:00', lat: 57.7, lon: 11.97, target: 'Karp', catches: [],
      weather: { temp: 24, pressure: 1030, trend: 3, wind: 9, gust: 12, dir: 45, cloud: 0, precip: 0, code: 0 }, photos: [], sample: false });
    ps.push({ ...tpl, id: 'lx', water: 'Annan sjö', spot: '', date: '2024-12-03', dateEnd: '', start: '13:00', end: '17:00', lat: 58, lon: 12, target: 'Karp', catches: [], weather: { ...A }, photos: [], sample: false });
    fx.passes = ps;
    const F3 = path.join(os.tmpdir(), 'metedagboken-fixtures-lk.json'); fs.writeFileSync(F3, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F3); await W(900);
    const r = await page.evaluate(() => { passes.find(p => p.id === 'lo5').weather = null; const T = { temp: 6, pressure: 1012, trend: -2, wind: 4, dir: 225, cloud: 70, d: '2026-12-05' };
      const D = likeDays(T, 'Kyrkviken', '', false), D2 = likeDays(T, 'Kyrkviken', '', true), D3 = likeDays({ ...T, pressure: 990, temp: 25 }, 'Kyrkviken', '', false);
      return { n: D.top.length, yes: D.yes, base: D.base, baseY: D.baseY, noWx: D.noWx, bait: D.topB && D.topB.name, swim: D.topS && D.topS[0], big: D.big && D.big.c.weight, n2: D2.top.length, n3: D3.top.length,
        ids: D.top.map(x => x.p.id).sort().join(','), sc: D.top[0].sc }; });
    check('bara pass med liknande väder', r.n === 6 && r.ids === 'lk0,lk1,lk2,lk3,lk4,lk5', r);
    check('sällskapets fisk räknas inte', r.yes === 4 && r.baseY === 4 && r.big === 13, r);
    check('pass utan väder räknas inte men anges', r.base === 11 && r.noWx === 1, r);
    check('bete och swim', r.bait === 'Tigernötter' && r.swim === 'Udden', r);
    check('alla vatten tar med andra vatten', r.n2 === 7, r);
    check('helt annat väder ger inga', r.n3 === 0, r);
    await tab(page, 'prognos'); await W(400); await page.selectOption('#pwater', 'Kyrkviken'); await W(900);
    const t = await page.textContent('#likeDays');
    check('rutan visas under prognosen', /Liknande dagar i dagboken/.test(t) && /Prognos .*hPa/.test(t), t.slice(0, 200));
    await page.click('#likeDays [data-lkall="1"]'); await W(200);
    check('växeln Alla vatten', await page.$eval('#likeDays [data-lkall="1"]', e => e.classList.contains('on')));
    const card = await page.$('#likeDays [data-lkp]');
    if (card) { await card.click(); await W(500); check('passet öppnas', await page.$eval('#viewSheet', e => e.classList.contains('open') || e.open || getComputedStyle(e).display !== 'none').catch(() => false)); await page.evaluate(() => closeSheets()); await W(300); }
    await tab(page, 'idag'); await W(600);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Mäskning: blandningar, mäska igen, kampanj och analys'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    let promptAnswer = 'Höstmix';
    page.on('dialog', d => d.type() === 'prompt' ? d.accept(promptAnswer) : d.accept());
    const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
    const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    await tab(page, 'mask'); await page.click('#newMask'); await W(300);
    await page.fill('#e_water', 'Kyrkviken'); await page.fill('#e_spot', 'Udden');
    await page.fill('.itemrow [data-k=bait]', 'Tigernötter'); await page.fill('.itemrow [data-k=amount]', '2');
    await page.click('#eAddItem'); await page.fill('.itemrow:nth-child(2) [data-k=bait]', 'Pellets'); await page.fill('.itemrow:nth-child(2) [data-k=amount]', '1');
    await page.fill('#e_mwraps', '14'); await page.fill('#e_mmark', 'Kyrktornet');
    await page.fill('#e_coords', '57.70100, 11.97200'); await page.click('#eCoords'); await W(100);
    check('koordinater från bait boat', (await page.inputValue('#e_lat')) === '57.701' && (await page.inputValue('#e_lon')) === '11.972', [await page.inputValue('#e_lat'), await page.inputValue('#e_lon')]);
    await page.click('#eSaveMix'); await W(300);
    check('blandning sparad', (await page.textContent('#mixArea')).includes('Höstmix'));
    await page.click('#eSave'); await W(800);
    check('kortet visar wraps och riktmärke', (await page.textContent('#maskList')).includes('14 wraps mot Kyrktornet'));
    await page.click('[data-again]'); await W(300);
    check('snabbruta med dagens datum och förra mängden', (await page.inputValue('#mqDate')) === today && (await page.inputValue('#mqItems .qrow [data-k=amount]')) === '2');
    await page.fill('#mqItems .qrow [data-k=amount]', '3'); await page.click('#mqSave'); await W(500);
    check('mäska igen sparar en ny mäskning', (await page.$$('#maskList .mcard')).length === 2 && (await page.textContent('#maskList')).includes('3 kg Tigernötter'));
    check('plats och wraps följer med', (await page.$$eval('#maskList .mcard', l => l.filter(c => c.textContent.includes('14 wraps')).length)) === 2);
    // kampanj
    await page.click('#campNew'); await W(300);
    await page.fill('#cName', 'Udden inför passet'); await page.fill('#cWater', 'Kyrkviken'); await page.fill('#cSpot', 'Udden');
    await page.fill('#cStart', add(today, -2)); await page.fill('#cEnd', add(today, 6)); await page.selectOption('#cEvery', '2'); await page.fill('#cTarget', 'Karp');
    await page.click('#mqBody [data-mix]'); await W(200);
    check('blandning i kampanjen', (await page.inputValue('#cItems .qrow [data-k=bait]')) === 'Tigernötter' && (await page.textContent('#cSum')).includes('5 tillfällen'), await page.textContent('#cSum'));
    await page.click('#cSave'); await W(400);
    check('tidigare mäskningar i swimmet räknas, inget att göra idag', (await page.textContent('#campBox')).includes('2 av 5') && !(await page.textContent('#campBox')).includes('Att mäska idag'), (await page.textContent('#campBox')).slice(0, 200));
    await page.click('[data-cnow]'); await W(300); await page.click('#mqSave'); await W(500);
    const cb = await page.textContent('#campBox');
    check('mäskningskampanjen visar målarten', cb.includes('målart karp'), cb.slice(0, 200));
    { const r = await page.evaluate(() => { const c = campaigns.find(x => x.name.startsWith('Udden')), P = passes; passes = [{ id: 'x', date: c.start, water: c.water, spot: c.spot, catches: [{ species: 'Karp' }, { species: 'Braxen', count: 5 }] }]; const a = campResult(c).fish, b = campResult({ ...c, target: '' }).fish; passes = P; return [a, b]; }); check('resultatet räknar bara målarten', r[0] === 1 && r[1] === 6, r); }
    check('kampanjen räknar mäskningen', cb.includes('3 av 5') && cb.includes('10 kg hittills'), cb.slice(0, 200));
    await page.click('#campNew'); await W(300); await page.fill('#cName', 'Viken'); await page.fill('#cWater', 'Kyrkviken'); await page.fill('#cSpot', 'Viken');
    await page.fill('#cStart', today); await page.fill('#cEnd', add(today, 4)); await page.click('#cSave'); await W(400);
    check('att mäska idag', /Viken[\s\S]*Att mäska idag/.test(await page.textContent('#campBox')));
    // analys: pass med och utan mäskning
    const pass = async (date, fish) => { await tab(page, 'pass'); await nyttPass(page); await page.fill('#e_water', 'Kyrkviken'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', date);
      if (fish) { await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); }
      await page.click('#eSave'); await W(700); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    await pass(today, true); await pass(add(today, 1), true); await pass(add(today, -20), false); await pass(add(today, -25), false);
    await tab(page, 'mask'); await W(300);
    const an = await page.textContent('#maskAnalysis');
    check('analys med och utan mäskning', an.includes('Ger mäskningen något?') && /Med mäskning\s*2\s*100 %/.test(an) && /Utan mäskning\s*2\s*0 %/.test(an), an.slice(0, 400));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Hitta saknade pass: inga dubbletter'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const mk = async (d, s, e) => { await nyttPass(page); await page.fill('#e_water', 'Nattsjön'); await page.fill('#e_date', d); await page.fill('#e_start', s); await page.fill('#e_end', e);
      await page.fill('#e_lat', '57.1'); await page.fill('#e_lon', '13.2'); await page.click('#eSave'); await W(1200); };
    await mk('2024-06-01', '20:00', '06:00'); await mk('2024-09-10', '08:00', '12:00');
    await tab(page, 'sync'); await page.click('#findMissing'); await W(300);
    await page.setInputFiles('#fmFiles', [
      { name: 'natt.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2024-06-02T04:30', 57.1003, 13.2) },
      { name: 'dagen-efter.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2024-09-11T15:00', 57.1, 13.2004) }]); await W(1200);
    const txt = await page.textContent('#fmBody');
    check('nattpass utan slutdatum täcker morgonbilder', txt.includes('1 har redan pass') && (await page.$$('.fmcard')).length === 1, txt.slice(0, 500));
    check('pass dagen innan visas som möjlig dubblett', txt.includes('Du har ett pass 10 sep 2024 vid Nattsjön') && txt.includes('Samma tur, har redan pass'), txt.slice(0, 700));
    await page.click('.fmcard [data-fmadd]'); await W(1500);
    check('lägg bilderna i det befintliga passet', await page.inputValue('#e_date') === '2024-09-10' && (await page.$$('#photoList .ph')).length === 1 && (await page.textContent('#gpStatus')).includes('1 bild från turen lades till'), await page.textContent('#gpStatus'));
    await page.click('#eSave'); await W(1500);
    check('turen borta och tillbaka i listan', await page.$eval('#fmDlg', d => d.open) && !(await page.$('.fmcard')));
    check('bilden sparad i passet', (await idbAll(page, 'passes')).some(x => x.date === '2024-09-10' && (x.photos || []).length === 1));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Kontrollera felskrivna värden'(b, base) {
    const { ctx, page } = await newApp(b, base); page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Felsjön'); await page.fill('#e_date', '2025-05-01'); await page.fill('#e_dateEnd', '2025-06-20'); await page.fill('#e_start', '08:00'); await page.fill('#e_end', '10:00');
    await page.click('#eAddCatch'); await W(100); { const c = page.locator('.catchrow').last(); await c.locator('[data-k=species]').fill('Karp'); await c.locator('[data-k=weight]').fill('12500'); }
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'stats'); await W(400);
    check('notis om felskrivna värden', (await page.textContent('.chknote')).includes('2 värden ser felskrivna ut'), await page.textContent('.chknote'));
    await page.click('#chkOpen'); await W(300);
    const txt = await page.textContent('#wiBody');
    check('listan visar vikt och passlängd', /12\D?500 kg är mycket/.test(txt) && txt.includes('Passet räcker 50 dygn'), txt.slice(0, 400));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/chk.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    await page.locator('.chkrow:has-text("Passet räcker") [data-chkok]').click(); await W(300);
    check('stämmer döljer raden', (await page.$$('.chkrow')).length === 1);
    await page.click('[data-chkfix]'); await W(600);
    check('rätta öppnar passet', !(await page.$eval('#editSheet', e => e.hidden)) && (await page.inputValue('#e_water')) === 'Felsjön');
    await page.locator('.catchrow [data-k=weight]').fill('12,5'); await page.click('#eSave'); await W(1200);
    check('listan stängs när inget är kvar', !(await page.isVisible('#wiDlg')));
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'stats'); await W(300);
    check('ingen notis efter rättning', !(await page.$('.chknote')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Bakåt ur passformuläret mitt i en ändring'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await nyttPass(page); await W(300); await page.fill('#e_water', 'Testsjön');
    await page.goBack(); await W(300);
    await page.evaluate(() => { const i = document.querySelector('#e_water'); i?.dispatchEvent(new Event('input', { bubbles: true })); i?.dispatchEvent(new Event('change', { bubbles: true })); }); await W(300);
    check('inga sidfel efter stängt formulär', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Menyflikarna går att öppna i ny flik'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const href = await page.getAttribute('nav.tabs [data-tab=stats]', 'href');
    check('fliken är en länk', href === '#stats', href);
    await tab(page, 'stats'); await W(300);
    check('vanligt klick byter flik utan #', await page.getAttribute('nav.tabs [data-tab=stats]', 'aria-selected') === 'true' && !page.url().includes('#'), page.url());
    const p2 = await ctx.newPage(); p2.errors = []; p2.on('pageerror', e => p2.errors.push(e.message));
    await p2.goto(base + '/index.html#tackle'); await W(600);
    if (await p2.$('#welcome[open]')) await p2.click('#wClose');
    check('ny flik öppnas på rätt meny', await p2.getAttribute('nav.tabs [data-tab=tackle]', 'aria-selected') === 'true', await p2.getAttribute('nav.tabs [aria-selected=true]', 'data-tab'));
    check('# tas bort ur adressen', !p2.url().includes('#'), p2.url());
    check('inga sidfel', !page.errors.length && !p2.errors.length, [...page.errors, ...p2.errors]); await ctx.close();
  },
  async 'Sortera passlistan på fisk och passlängd'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const P = fixtures().passes.filter(p => !p.kind && !p.deleted);
    const mx = k => Math.max(...P.flatMap(p => (p.catches || []).map(c => c[k] || 0)));
    const topOf = (k, v) => P.find(p => (p.catches || []).some(c => c[k] === v));
    await tab(page, 'pass');
    await page.selectOption('#fsort', 'heavy'); await W(300);
    check('tyngsta fisken först', (await page.getAttribute('#list .card', 'data-id')) === topOf('weight', mx('weight')).id);
    await page.selectOption('#fsort', 'long'); await W(300);
    { const L = P.filter(p => (p.catches || []).some(c => c.length)).map(p => p.id); const first = await page.getAttribute('#list .card', 'data-id');
      check('längsta fisken först', L.length ? first === topOf('length', mx('length')).id : true, [first, mx('length')]); }
    await nyttPass(page); await page.fill('#e_water', 'Långsjön'); await page.fill('#e_date', '2025-07-01'); await page.fill('#e_dateEnd', '2025-07-05');
    await page.fill('#e_start', '18:00'); await page.fill('#e_end', '08:00'); await page.click('#eSave'); await W(1200);
    await page.selectOption('#fsort', 'dur'); await W(300);
    const c0 = await page.textContent('#list .card');
    check('längsta passet först med längden', c0.includes('Långsjön') && c0.includes('3,6 dygn'), c0.slice(0, 200));
    await page.selectOption('#fsort', 'short'); await W(300);
    check('kortaste passet först', !(await page.textContent('#list .card')).includes('Långsjön'));
    await tab(page, 'stats'); await page.click('#homeLink'); await W(300);
    check('appnamnet leder till startsidan', await page.getAttribute('nav.tabs [data-tab=idag]', 'aria-selected') === 'true' && await page.isVisible('#tab-idag'));
    await nyttPass(page); await page.fill('#e_water', 'Varningssjön'); await page.click('#eAddCatch');
    await page.fill('.catchrow [data-k=species]', 'Gräskarp'); await page.fill('.catchrow [data-k=weight]', '15200'); await W(150);
    check('varning för vikt i gram', await page.isVisible('.catchrow .wwarn') && (await page.textContent('.catchrow .wwarn')).includes('15,2 kg'), await page.textContent('.catchrow .wwarn'));
    await page.fill('.catchrow [data-k=weight]', '45'); await W(150);
    check('varning för ovanligt tung fisk', (await page.textContent('.catchrow .wwarn')).includes('ovanligt tungt för gräskarp'));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.catchrow').scrollIntoViewIfNeeded(); await W(200); await page.screenshot({ path: process.env.SHOT + '/vikt-mobil.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/vikt-dator.png' }); }
    await page.fill('.catchrow [data-k=weight]', '15,2'); await W(150);
    check('ingen varning för rimlig vikt', !(await page.isVisible('.catchrow .wwarn')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Bildens tid finns kvar efter sparning'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await nyttPass(page); await page.fill('#e_water', 'Testsjön'); await page.fill('#e_date', '2023-05-10');
    await page.setInputFiles('#ePhotos', [{ name: 'a1.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2023-05-10T05:40', 56.9005, 14.8) },
      { name: 'a2.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2023-05-10T07:10', 56.9004, 14.8002) }]); await W(1200);
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Sutare'); await page.fill('.catchrow [data-k=time]', '');
    await page.click('#eSave'); await W(1500);
    const sp = (await idbAll(page, 'passes')).find(x => x.water === 'Testsjön');
    check('bildernas tid sparas med passet', sp && Object.values(sp.phInfo || {}).map(h => h.date).sort().join() === '2023-05-10 05:40,2023-05-10 07:10', sp && sp.phInfo);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Testsjön")'); await W(500); await page.click('#vEdit'); await W(800);
    await page.selectOption('#photoList [data-move] >> nth=1', { index: 1 }); await W(300);
    check('bilden fyller i fiskens tid när den kopplas senare', await page.inputValue('.catchrow [data-k=time]') === '07:10', await page.inputValue('.catchrow [data-k=time]'));
    await page.click('#eSave'); await W(1500);
    const sp2 = (await idbAll(page, 'passes')).find(x => x.water === 'Testsjön');
    check('tiden ligger kvar på bilden hos fisken', sp2.catches[0].time === '07:10' && Object.keys(sp2.phInfo).length === 2);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'RAW-filer och hel mapp i Hitta saknade pass'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.click('#findMissing'); await W(300);
    const wide = Buffer.from(await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; c.getContext('2d').fillRect(0, 0, 10, 10); const b = await new Promise(r => c.toBlob(r, 'image/jpeg'));
      return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); }), 'base64');
    const fs = require('fs'), os = require('os'), path = require('path');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdb-raw-')); fs.mkdirSync(path.join(dir, '2023', 'juni'), { recursive: true }); fs.mkdirSync(path.join(dir, '2023', 'juli'), { recursive: true });
    fs.writeFileSync(path.join(dir, '2023', 'juni', 'DSC_0001.NEF'), rawTiff('2023-06-01T06:10', 56.9, 14.8, wide, 6));
    fs.writeFileSync(path.join(dir, '2023', 'juni', 'DSC_0002.ARW'), rawTiff('2023-06-01T07:40', 56.9001, 14.8, wide, 1));
    fs.writeFileSync(path.join(dir, '2023', 'juli', 'IMG_0003.NEF'), rawTiff('2023-07-02T05:00', 57.2, 15.1, wide, 1));
    fs.writeFileSync(path.join(dir, '2023', 'juli', 'IMG_0003.JPG'), jpgExif('2023-07-02T05:00', 57.2, 15.1));
    fs.writeFileSync(path.join(dir, '2023', 'juli', 'IMG_0003.xmp'), '<x/>');
    { const j = jpgExif('2023-08-15T19:30', 58.1, 13.2), h = Buffer.alloc(100); h.write('FUJIFILMCCD-RAW ', 0, 'latin1'); h.writeUInt32BE(100, 84); h.writeUInt32BE(j.length, 88);
      fs.writeFileSync(path.join(dir, 'DSCF0005.RAF'), Buffer.concat([h, j])); }
    check('knapp för att välja mapp', await page.isVisible('label:has(#fmDir)'));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(300); await page.screenshot({ path: process.env.SHOT + '/raw-mobil.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await W(200); }
    await page.setInputFiles('#fmDir', dir); await W(1500);
    const txt = await page.textContent('#fmBody');
    check('mapp med undermappar läses, RAW+JPEG räknas en gång', txt.includes('4 bilder lästa') && txt.includes('3 turer') && txt.includes('15 aug 2023'), txt.slice(0, 400));
    { const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'mdb-raw2-')); fs.writeFileSync(path.join(dir2, 'DSC_0100.NEF'), rawTiff('2022-05-20T08:00', 59.3, 18.0, wide, 1));
      await page.setInputFiles('#fmDir', dir2); await W(1200); const t2 = await page.textContent('#fmBody');
      check('nästa mapp läggs till i listan', t2.includes('4 turer') && t2.includes('20 maj 2022'), t2.match(/\d+ bilder lästa[^.]*/)?.[0]); fs.rmSync(dir2, { recursive: true, force: true }); }
    { const b64 = jpgExif('2021-04-10T10:00', 57.7, 12.0).toString('base64');
      await page.evaluate(b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), dt = new DataTransfer(); dt.items.add(new File([u], 'slappt.jpg', { type: 'image/jpeg' }));
        const d = document.getElementById('fmDlg'); d.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true })); d.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); }, b64);
      await W(1200); check('släppta filer läggs till', (await page.textContent('#fmBody')).includes('10 apr 2021')); }
    check('RAW ger tid och plats', /1 jun 2023 kl 06:10–07:40[\s\S]*2 bilder/.test(txt), txt.slice(0, 600));
    const card = page.locator('.fmcard', { hasText: '1 jun 2023' });
    await card.locator('img').first().scrollIntoViewIfNeeded(); await W(800);
    const sz = await card.locator('img').first().evaluate(i => i.src.startsWith('blob:') ? i.naturalWidth + 'x' + i.naturalHeight : 'ingen');
    check('miniatyr från RAW-filens förhandsbild, rättvänd', sz === '20x40', sz);
    await card.locator('[data-fmnew], button:has-text("Skapa pass")').first().click(); await W(1500);
    check('RAW-bilder läggs i passet som JPEG', (await page.$$('#photoList img[data-photo]')).length === 2 && await page.inputValue('#e_start') === '06:10');
    fs.rmSync(dir, { recursive: true, force: true });
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'CR3 och HEIC i Hitta saknade pass'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await tab(page, 'sync'); await page.click('#findMissing'); await W(300);
    const wide = Buffer.from(await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; c.getContext('2d').fillRect(0, 0, 10, 10); const b = await new Promise(r => c.toBlob(r, 'image/jpeg'));
      return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); }), 'base64');
    await page.setInputFiles('#fmFiles', [
      { name: 'IMG_1001.CR3', mimeType: 'application/octet-stream', buffer: cr3File('2023-05-04T06:15', 57.3, 15.2, wide, 6) },
      { name: 'IMG_1002.CR3', mimeType: 'application/octet-stream', buffer: cr3File('2023-05-04T07:05', 57.3001, 15.2, wide, 1) },
      { name: 'IMG_2001.HEIC', mimeType: 'image/heic', buffer: heicFile('2023-06-20T21:40', 58.4, 12.6) },
      { name: 'IMG_2002.HEIC', mimeType: 'image/heic', buffer: heicFile('2023-06-20T22:10', 58.4001, 12.6) },
      { name: 'IMG_2002.JPG', mimeType: 'image/jpeg', buffer: jpgExif('2023-06-20T22:10', 58.4001, 12.6) }]);
    await W(1500);
    const txt = await page.textContent('#fmBody');
    check('CR3 ger tid och plats', /4 maj 2023 kl 06:15–07:05[\s\S]*2 bilder/.test(txt), txt.slice(0, 500));
    check('HEIC ger tid och plats, HEIC+JPEG räknas en gång', /20 jun 2023 kl 21:40–22:10[\s\S]*2 bilder/.test(txt) && txt.includes('4 bilder lästa') && !txt.includes('CR3-filer'), txt.slice(0, 500));
    const card = page.locator('.fmcard', { hasText: '4 maj 2023' });
    await card.locator('img').first().scrollIntoViewIfNeeded(); await W(800);
    const sz = await card.locator('img').first().evaluate(i => i.src.startsWith('blob:') ? i.naturalWidth + 'x' + i.naturalHeight : 'ingen');
    check('miniatyr från CR3-filens förhandsbild, rättvänd', sz === '20x40', sz);
    await card.locator('[data-fmnew], button:has-text("Skapa pass")').first().click(); await W(1500);
    check('CR3-bilder läggs i passet som JPEG', (await page.$$('#photoList img[data-photo]')).length === 2 && await page.inputValue('#e_start') === '06:15');
    page.on('dialog', d => d.accept()); await page.click('#editSheet [data-close]'); await W(800);
    if (!(await page.isVisible('#fmDlg'))) { await tab(page, 'sync'); await page.click('#findMissing'); await W(500); }
    const hc = page.locator('.fmcard', { hasText: '20 jun 2023' });
    await hc.locator('[data-fmnew], button:has-text("Skapa pass")').first().click(); await W(1500);
    const st = await page.textContent('#gpStatus');
    check('HEIC som inte kan visas: JPEG-kopian läggs till och HEIC förklaras', (await page.$$('#photoList img[data-photo]')).length === 1 && /1 HEIC-bild kan inte visas/.test(st), st);
    check('passet får tiden från HEIC', await page.inputValue('#e_start') === '21:40');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Hitta saknade pass i bilder'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await nyttPass(page); await page.fill('#e_water', 'Testsjön'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2025-07-01');
    await page.fill('#e_lat', '56.9'); await page.fill('#e_lon', '14.8'); await page.click('#eSave'); await W(1200);
    await tab(page, 'sync'); await page.click('#findMissing'); await W(300);
    check('dialogen öppnas', await page.$eval('#fmDlg', d => d.open));
    const files = [
      { name: 'a1.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2023-05-10T05:40', 56.9005, 14.8) },
      { name: 'a2.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2023-05-10T07:10', 56.9004, 14.8002) },
      { name: 'har-pass.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2025-07-01T06:00', 56.9, 14.8) },
      { name: 'messenger.jpg', mimeType: 'image/jpeg', buffer: jpgExif(null) },
      { name: 'langt-bort.jpg', mimeType: 'image/jpeg', buffer: jpgExif('2023-05-10T06:00', 58.0, 15.0) },
      { name: 'Photos-001.zip', mimeType: 'application/zip', buffer: zipStored([['Photos/z1.jpg', jpgExif('2024-08-01T12:00')], ['Photos/z2.jpg', jpgExif('2024-08-01T12:30')]]) },
    ];
    await page.setInputFiles('#fmFiles', files); await W(1200);
    const txt = await page.textContent('#fmBody');
    check('bilder från zip och filer lästa', txt.includes('7 bilder lästa'), txt.slice(0, 600));
    check('dag med pass räknas som klar', txt.includes('1 har redan pass'));
    check('bild utan tagningstid hoppas över', txt.includes('1 saknar tagningstid'));
    check('tre förslag', (await page.$$('.fmcard')).length === 3, (await page.$$('.fmcard')).length);
    check('förslag nära känt vatten', /10 maj 2023 kl 05:40–07:10[\s\S]*2 bilder · nära Testsjön · Udden/.test(txt));
    check('förslag långt bort är eget', txt.includes('inget känt vatten i närheten'));
    check('förslag utan plats', txt.includes('plats saknas'));
    check('nyast först', (await page.textContent('.fmcard')).includes('1 aug 2024'));
    await page.locator('.fmcard').last().scrollIntoViewIfNeeded(); await W(600);
    check('miniatyrer i förslagen', (await page.$$('.fmcard img[src^="blob:"]')).length >= 3, (await page.$$('.fmcard img[src^="blob:"]')).length);
    await page.click('.fmcard img'); await W(300);
    check('tryck på bild visar den större', !!(await page.$('#fmDlg .fmbig img[src^="blob:"]')) && (await page.textContent('.fmbig')).includes('1 / 2'));
    await page.click('.fmbig .next'); await W(200);
    check('bläddra i turens bilder', (await page.textContent('.fmbig')).includes('2 / 2'));
    await page.click('#fmbX'); await W(100);
    await page.selectOption('#fmSort', 'old'); await W(200);
    check('äldst först', (await page.textContent('.fmcard')).includes('10 maj 2023'));
    await page.selectOption('#fmYear', '2024'); await W(200);
    check('filter per år', (await page.$$('.fmcard')).length === 1);
    const zipCard = (await page.$$('.fmcard'))[0]; await (await zipCard.$('[data-fmmask]')).click(); await W(1500);
    check('mäskning från bilderna', (await page.textContent('#editSheet h2')).includes('Ny mäskning') && await page.inputValue('#e_date') === '2024-08-01' && (await page.$$('#photoList .ph')).length === 2 && !(await page.$('#photoList [data-newfish]')) && !(await page.$('#eDel')), await page.textContent('#editSheet h2'));
    await page.fill('#e_water', 'Mäsksjön'); await page.click('#eSave'); await W(1500);
    check('mäskningen sparad och turen borta', (await idbAll(page, 'passes')).some(x => x.kind === 'mask' && x.date === '2024-08-01' && x.photos.length === 2) && await page.$eval('#fmDlg', d => d.open));
    check('avfärdat förslag försvinner', (await page.$$('.fmcard')).length === 2 && !(await page.textContent('#fmBody')).includes('plats saknas'));
    for (const c of await page.$$('.fmcard')) if ((await c.innerText()).includes('Testsjön')) { await (await c.$('[data-fmnew]')).click(); break; } await W(1500);
    check('nytt pass ifyllt från bilderna', await page.inputValue('#e_date') === '2023-05-10' && await page.inputValue('#e_start') === '05:40' && await page.inputValue('#e_end') === '07:10' && await page.inputValue('#e_water') === 'Testsjön',
      [await page.inputValue('#e_date'), await page.inputValue('#e_start'), await page.inputValue('#e_end'), await page.inputValue('#e_water')]);
    check('bilderna följer med', (await page.$$('#ePhotoList img, #editSheet .ph img, #editSheet [data-photo]')).length >= 2);
    await page.click('#photoList img[data-photo] >> nth=1'); await W(400);
    check('tryck på passbild visar den större', !!(await page.$('.phbox img[src^="blob:"]')) && (await page.textContent('.phbox')).includes('2 / 2') && (await page.textContent('.phbox')).includes('kl 07:10'), await page.textContent('.phbox'));
    await page.click('.phbox .prev'); await W(200);
    check('bläddra bland passbilderna', (await page.textContent('.phbox')).includes('1 / 2'));
    { const before = await page.getAttribute('#photoList img[data-photo] >> nth=0', 'data-photo');
      check('vrid-knapp på passbilden', await page.isVisible('#pbRot'));
      await page.click('#pbRot'); await W(600);
      const after = await page.getAttribute('#photoList img[data-photo] >> nth=0', 'data-photo');
      check('vriden bild får nytt id och visas', after && after !== before && !!(await page.$('.phbox img[src^="blob:"]')), [before, after]);
      await page.keyboard.press('Escape'); await W(300);
      const b64 = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; c.getContext('2d').fillRect(0, 0, 10, 10); const b = await new Promise(r => c.toBlob(r, 'image/jpeg'));
        return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }); });
      await page.setInputFiles('#ePhotos', { name: 'bred.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(b64, 'base64') }); await W(800);
      await page.click('#photoList img[data-photo] >> nth=-1'); await W(400);
      const sz = () => page.$eval('.phbox img', i => i.naturalWidth + 'x' + i.naturalHeight);
      const s0 = await sz(); await page.click('#pbRot'); await W(700); const s1 = await sz();
      if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await W(200); await page.screenshot({ path: process.env.SHOT + '/vrid.png' }); await page.setViewportSize({ width: 1280, height: 900 }); }
      check('vridningen byter bredd och höjd', s0 === '40x20' && s1 === '20x40', [s0, s1]);
      await page.keyboard.press('Escape'); await W(300);
      await page.click('#photoList [data-id] >> nth=-1'); await W(200);
      await page.click('#photoList img[data-photo] >> nth=0'); await W(300); }
    await page.keyboard.press('Escape'); await W(300);
    check('Escape stänger bara bilden', !(await page.$('.phbox')) && !(await page.$eval('#editSheet', e => e.hidden)));
    await page.click('#photoList img[data-photo] >> nth=0'); await W(300); await page.goBack(); await W(400);
    check('bakåt stänger bara bilden', !(await page.$('.phbox')) && !(await page.$eval('#editSheet', e => e.hidden)));
    await page.fill('#e_target', 'Karp');
    await page.click('#photoList [data-newfish] >> nth=1'); await W(300);
    check('bild blir fångst med bildens klockslag', (await page.$$('.catchrow')).length === 1 && await page.inputValue('.catchrow [data-k=time]') === '07:10' && await page.inputValue('.catchrow [data-k=species]') === 'Karp',
      [await page.inputValue('.catchrow [data-k=time]'), await page.inputValue('.catchrow [data-k=species]')]);
    check('bilden flyttad till fisken', (await page.$$('#photoList .ph')).length === 1 && (await page.$$('.catchrow .cph img')).length === 1);
    await page.fill('.catchrow [data-k=species]', '');
    await page.selectOption('#photoList [data-move]', { index: 1 }); await W(300);
    check('flera bilder till samma fisk, även utan art', (await page.$$('#photoList .ph')).length === 0 && (await page.$$('.catchrow .cph img')).length === 2);
    await page.fill('.catchrow [data-k=species]', 'Karp');
    await page.fill('.catchrow [data-k=weight]', '13,2');
    await page.click('#eSave'); await W(1500);
    check('tillbaka i Hitta saknade pass efter sparning', await page.$eval('#fmDlg', d => d.open));
    const txt2 = await page.textContent('#fmBody');
    check('skapat pass ger inget nytt förslag', (await page.$$('.fmcard')).length === 1 && txt2.includes('2 har redan pass'), txt2.slice(0, 400));
    await page.setInputFiles('#fmFiles', files); await W(1200);
    check('ny läsning: avfärdat och skapat syns inte igen', (await page.$$('.fmcard')).length === 1);
    const cam = { width: 100, height: 100, cameraMake: 'Google', cameraModel: 'Pixel 8' };
    await ctx.route(/photospicker\.googleapis\.com\/v1\/mediaItems/, r => r.fulfill({ json: { mediaItems: [
      { id: 'g1', type: 'PHOTO', createTime: '2023-06-15T04:20:00Z', mediaFile: { baseUrl: 'https://lh3.googleusercontent.com/g1', mimeType: 'image/jpeg', mediaFileMetadata: cam } },
      { id: 'g2', type: 'PHOTO', createTime: '2023-06-15T05:00:00Z', mediaFile: { baseUrl: 'https://lh3.googleusercontent.com/g2', mimeType: 'image/jpeg', mediaFileMetadata: { width: 100, height: 100 } } },
      { id: 'g3', type: 'PHOTO', createTime: '2025-07-01T05:00:00Z', mediaFile: { baseUrl: 'https://lh3.googleusercontent.com/g3', mimeType: 'image/jpeg', mediaFileMetadata: cam } }] } }));
    await page.click('#fmGoogle'); await W(2500);
    const g = await page.textContent('#fmBody');
    const gc = async () => { for (const c of await page.$$('.fmcard')) if ((await c.innerText()).includes('15 jun 2023')) return c; return null; };
    check('Google Foto: bara bilder med kamera används, läggs till i listan', !!(await gc()) && (await (await gc()).innerText()).includes('1 bild · plats saknas') && (await page.$$('.fmcard')).length === 2, g.slice(0, 900));
    await (await gc()).scrollIntoViewIfNeeded(); await W(800);
    check('Google Foto: miniatyr hämtas', !!(await (await gc()).$('img[src^="blob:"]')));
    await page.reload(); await W(800);
    await tab(page, 'sync'); await page.click('#findMissing'); await W(400);
    check('listan finns kvar efter omstart', (await page.$$('.fmcard')).length === 2 && (await page.textContent('#fmBody')).includes('Listan sparas tills du gått igenom den'));
    await W(400); await page.locator('.fmcard').last().scrollIntoViewIfNeeded(); await W(800); check('förhandsbilder visas efter omstart', (await page.$$('.fmcard img[src^="blob:"]')).length >= 2 && (await page.textContent('#fmBody')).includes('små förhandsbilder'), (await page.$$('.fmcard img[src^="blob:"]')).length);
    await page.click('.fmcard:has-text("inget känt vatten") img'); await W(400);
    check('stor bild efter omstart är förhandsbilden', !!(await page.$('#fmDlg .fmbig img[src^="blob:"]')) && (await page.textContent('.fmbig')).includes('förhandsbild'));
    await page.click('#fmbX'); await W(100);
    await (await (await gc()).$('[data-fmskip]')).click(); await W(200);
    await page.reload(); await W(800);
    await tab(page, 'sync'); await page.click('#findMissing'); await W(400);
    check('avfärdad tur är borta efter omstart', (await page.$$('.fmcard')).length === 1 && !(await gc()));
    await page.click('.fmcard [data-fmnew]'); await W(1200);
    check('pass från sparad lista utan bilder', await page.inputValue('#e_date') === '2023-05-10' && (await page.textContent('#gpStatus')).includes('fanns inte kvar'), await page.textContent('#gpStatus'));
    await page.evaluate(() => localStorage.removeItem('fd_draft'));
    await page.reload(); await W(800);
    await tab(page, 'sync'); await page.click('#findMissing'); await W(300);
    check('tur visas igen om passet inte sparades', (await page.$$('.fmcard')).length === 1);
    await page.click('#fmClear'); await W(200);
    check('Rensa listan tömmer', !(await page.$('.fmcard')) && await page.evaluate(() => !localStorage.fd_fmlist));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Röstanteckning som inte kommer igång'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await page.evaluate(() => { const ac = new AudioContext(), o = ac.createOscillator(); o.start();
      window.__tracks = []; const mic = async () => { const d = ac.createMediaStreamDestination(); o.connect(d); __tracks.push(...d.stream.getTracks()); return d.stream; };
      const fail = name => async () => { throw new DOMException('x', name); };
      window.__mic = m => { navigator.mediaDevices.getUserMedia = m === 'ok' ? mic : m === 'wait' ? () => new Promise(r => { window.__allow = async () => r(await mic()); }) : fail(m); };
      const MR = window.MediaRecorder; window.__bad = 0; window.__late = 0; window.__used = [];
      window.MediaRecorder = class extends MR {
        static isTypeSupported() { return true; }
        constructor(st, o) { super(st, o && o.mimeType && !MR.isTypeSupported(o.mimeType) ? undefined : o); }
        start(ms) { __used.push(1); if (__bad > 0) { __bad--; throw new DOMException('x', 'NotSupportedError'); }
          if (__late > 0) { __late--; setTimeout(() => { this.onerror?.(Object.assign(new Event('error'), { error: new DOMException('x', 'EncodingError') })); this.onstop?.(); }, 50); return; }
          super.start(ms); } }; });
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Röstsjön'); await page.click('#lsGo'); await W(400);
    const msg = async () => (await page.$('#liveMsg')) ? page.textContent('#liveMsg') : '';
    await page.evaluate(() => { __mic('ok'); __bad = 1; }); await page.click('#recBtn'); await W(500);
    check('nytt försök med nästa ljudformat när det första vägrar', !!(await page.$('.recpanel')));
    if (await page.$('#recCancel')) await page.click('#recCancel'); await W(300);
    await page.evaluate(() => { __late = 1; }); await page.click('#recBtn'); await W(500);
    check('nytt försök när formatet faller direkt efter start', !!(await page.$('.recpanel')));
    if (await page.$('#recCancel')) await page.click('#recCancel'); await W(300);
    await page.evaluate(() => { __late = 0; __bad = 99; }); await page.click('#recBtn'); await W(500);
    check('säger till när inget format fungerar', (await msg()).includes('NotSupportedError') && !(await page.$('.recpanel')), await msg());
    check('mikrofonen släpps', await page.evaluate(() => __tracks.every(t => t.readyState === 'ended')));
    await page.evaluate(() => { __bad = 0; __mic('NotAllowedError'); }); await page.click('#recBtn'); await W(300);
    check('nekad mikrofon förklaras och står kvar', (await msg()).includes('inte tillåten'), await msg());
    await page.evaluate(() => __mic('NotFoundError')); await page.click('#recBtn'); await W(300);
    check('ingen mikrofon', (await msg()).includes('ingen mikrofon'), await msg());
    await page.evaluate(() => __mic('wait')); await page.click('#recBtn'); await W(300);
    check('väntan på mikrofonen syns', (await msg()).includes('Väntar på mikrofonen'), await msg());
    if (await page.evaluate(() => !!window.__allow)) await page.evaluate(() => __allow()); await W(500);
    check('inspelningen börjar när mikrofonen tillåts', !!(await page.$('.recpanel')) && !(await msg()));
    if (await page.$('#recStop')) { await W(900); await page.click('#recStop'); await W(700); }
    check('och sparas', (await page.textContent('.livelog')).includes('(röst)'));
    await page.click('#recBtn'); await W(200); await page.click('#liveMin'); await W(200);
    await page.evaluate(() => __allow()); await W(400);
    check('ingen inspelning om live-läget stängts under väntan', await page.evaluate(() => !liveRec && __tracks.every(t => t.readyState === 'ended')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Kamerabild i live-läget försvinner inte'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    const img = { name: 'k.png', mimeType: 'image/png', buffer: PNG }, live = async () => (await idbAll(page, 'passes')).find(x => x.live);
    const cam = async sel => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click(sel)]); return fc; };
    await page.evaluate(() => { navigator.geolocation.getCurrentPosition = ok => { window.__gps = () => ok({ coords: { latitude: 59, longitude: 18, accuracy: 5 } }); };
      const s = window.createImageBitmap; window.createImageBitmap = async (...a) => { if (window.__slow) await new Promise(r => setTimeout(r, window.__slow)); return s(...a); }; });
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Kamerasjön'); await page.fill('#lsTarget', 'Karp'); await page.selectOption('#lsMode', 'bat'); await page.click('#lsGo'); await W(400);
    // GPS-läget kommer medan kameran är öppen: rutan ritas om, men filfältet och vikten ska finnas kvar
    await page.click('[data-ev=fish]'); await W(300); await page.fill('#lfW', '9,5');
    await page.evaluate(() => { window.__inp = document.querySelector('#lfPh'); });
    let fc = await cam('.lfcam');
    await page.evaluate(() => __gps()); await W(400);
    check('filfältet är kvar när rutan ritas om', await page.evaluate(() => __inp.isConnected));
    check('ifylld vikt är kvar', (await page.inputValue('#lfW')).replace('.', ',') === '9,5', await page.inputValue('#lfW'));
    // Klar trycks medan bilden sparas
    await page.evaluate(() => { window.__slow = 900; });
    await fc.setFiles(img); await W(200);
    check('visar att bilden sparas', (await page.textContent('#liveMsg')).includes('Sparar bilden'));
    await page.click('#lfDone'); await W(1500);
    let c = (await live()).catches[0];
    check('bilden hamnar på fisken fast Klar trycktes', c.photos?.length === 1 && c.weight === 9.5 && !!c.pos, c);
    // Bild i efterhand från händelselistan, till rätt fisk
    await page.evaluate(() => { window.__slow = 0; });
    await page.click('[data-ev=fish]'); await W(300); await page.evaluate(() => __gps()); await W(200); await page.click('#lfDone'); await W(300);
    fc = await cam('.livelog .lev:last-child [data-ph=fish]'); await fc.setFiles(img); await W(700);
    const cs = (await live()).catches;
    check('bild från händelselistan på rätt fisk', cs[0].photos.length === 2 && !cs[1].photos?.length && (await page.textContent('.livelog .lev:last-child [data-ph=fish]')).includes('2'), cs);
    await page.evaluate(() => { window.__slow = 900; });
    // Avsluta direkt efter kameran
    fc = await cam('label[data-ph=env]'); await fc.setFiles(img); await page.click('#liveEnd'); await W(1800);
    const p = (await idbAll(page, 'passes')).find(x => x.water === 'Kamerasjön');
    check('miljöbilden följer med när passet avslutas direkt', p.photos.length === 1 && !p.live, p.photos);
    await page.click('#eSave'); await W(1200); await page.evaluate(() => { window.__slow = 0; });
    // Android stänger appen medan kameran är öppen
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Kamerasjön'); await page.click('#lsGo'); await W(400);
    await page.click('[data-ev=fish]'); await W(300); await cam('.lfcam');
    await page.reload(); await W(900);
    check('förklarar att bilden inte följde med och öppnar fisken', (await page.textContent('#liveMsg')).includes('stängde appen') && !!(await page.$('#lfW')));
    await page.setInputFiles('#lfPh', { name: 'tom.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(0) }); await W(400);
    check('tom fil från kameran ger besked', (await page.textContent('#liveMsg')).includes('var tom'), await page.textContent('#liveMsg'));
    await page.setInputFiles('#lfPh', img); await W(700);
    check('nytt försök sparas och beskedet försvinner', (await live()).catches[0].photos?.length === 1 && await page.$eval('#liveMsg', e => e.hidden));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Ny version när appen legat i bakgrunden'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 390, height: 844 } });
    await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await W(1200);
    const resume = min => page.evaluate(m => { updAt = Date.now() - m * 60000; document.dispatchEvent(new Event('visibilitychange')); }, min);
    await resume(60); await W(1500); check('ingen rad när versionen är den senaste', !(await page.$('#updBar')));
    const SWF = path.join(ROOT, 'sw.js'), orig = fs.readFileSync(SWF, 'utf8');
    try {
      fs.writeFileSync(SWF, orig.replace(/const VERSION = '[^']+'/, "const VERSION = 'test-ny'"));
      await resume(1); await W(1500); check('frågar inte igen direkt', !(await page.$('#updBar')));
      await resume(60); await page.waitForSelector('#updBar', { timeout: 25000 }).catch(() => {});
      check('raden visas när appen tas fram igen', await page.isVisible('#updBar'));
      if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/nyver.png' });
      const r = await page.evaluate(() => { const x = document.querySelector('#updBar').getBoundingClientRect(), n = document.elementFromPoint(x.left + 20, x.bottom - 5); return { l: x.left, r: x.right, on: !!n.closest('#updBar') }; });
      check('raden får plats och täcks inte', r.l >= 0 && r.r <= 390 && r.on, r);
      await page.click('#updNo'); check('Senare tar bort raden', !(await page.$('#updBar')));
      await resume(60); await page.waitForSelector('#updBar', { timeout: 10000 }).catch(() => {});
      await Promise.all([page.waitForEvent('load'), page.click('#updGo')]); check('Uppdatera laddar om sidan', (await page.textContent('h1')) === 'Metedagboken');
    } finally { fs.writeFileSync(SWF, orig); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Android-appen i Samsung Internet'(b, base) {
    const ua = s => `Mozilla/5.0 (Linux; Android 16; SM-S931B) AppleWebKit/537.36 (KHTML, like Gecko) ${s}Chrome/136.0.0.0 Mobile Safari/537.36`;
    for (const [n, sam, hash, want, apk] of [['1.2 i Samsung', true, '#androidapp', 'Synka först', true], ['1.2 i Chrome', false, '#androidapp', 'Installera 1.4 ovanpå', true], ['1.3 utan Chrome', true, '#androidapp-1.3', 'slå på Chrome', false], ['1.3 i Chrome', false, '#androidapp-1.3', 'Söker kontakt', false]]) {
      const { ctx, page } = await newApp(b, base, null, { viewport: { width: 360, height: 780 }, ctx: { userAgent: ua(sam ? 'SamsungBrowser/29.0 ' : '') } });
      await page.goto(base + '/' + hash); await page.reload(); await W(800);
      await page.evaluate(async () => { const p = { id: 'lv', date: todayStr(), start: '10:00', water: 'Testsjön', live: true, events: [], catches: [], updatedAt: new Date().toISOString() }; await put('passes', p); passes.push(p); openLive(); }); await W(500);
      const t = await page.textContent('#sparCard'); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/spar-' + n.replace(/ /g, '-') + '.png' });
      check(n + ': rätt besked i rutan', t.includes(want) && !!(await page.$('#sparApk')) === apk && !!(await page.$('#sparInfo')) === !apk, t);
      check(n + ': knappen är ifylld', !(await page.innerHTML('#sparCard')).includes('${'));
      check(n + ': rätt besked vid Installera som app', (await page.textContent('#installInfo')).includes('Samsung Internet') === sam);
      check(n + ': inga sidfel', !page.errors.length, page.errors); await ctx.close(); }
  },
  async 'Min position utan svar'(b, base) {
    for (const v of ['1.3', '1.4']) {
      const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
      await page.goto(base + '/#androidapp-' + v); await page.reload(); await W(800);
      await page.evaluate(() => { navigator.geolocation.getCurrentPosition = (ok, no) => { window.__ok = ok; window.__no = no; }; const s = window.setTimeout; window.setTimeout = (f, ms, ...a) => s(f, ms >= 6000 ? ms / 20 : ms, ...a); });
      await page.evaluate(() => { openPos({}, { water: 'X' }, () => {}, { title: 'Var?', what: '', gps: true, noSwim: true }); }); await W(300);
      await page.click('#posGps'); check(v + ': knappen visar att den söker', (await page.textContent('#posGps')) === 'Hämtar position…');
      await page.waitForFunction(() => document.querySelector('#posGps').textContent.includes('Min position'), null, { timeout: 5000 }).catch(() => {});
      const t = await page.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent).join());
      check(v + ': säger varför', t.includes(v === '1.3' ? 'Installera 1.4' : 'Telefonen svarar inte'), t);
      await page.click('#posGps'); await page.evaluate(() => __ok({ coords: { latitude: 57.1, longitude: 14.2, accuracy: 8 } })); await W(200);
      check(v + ': svaret används', (await page.textContent('dialog[open]')).includes('57.1') || (await page.inputValue('#posIn')).includes('57.1'));
      await page.click('#posGps'); await page.evaluate(() => __no({ code: 1 })); await W(100);
      const n = await page.evaluate(() => [...document.querySelectorAll('.toast')].map(x => x.textContent).join()); check(v + ': nekad plats förklaras', n.includes(v === '1.3' ? 'Installera 1.4' : 'Tillåt Plats'), n);
      check(v + ': inga sidfel', !page.errors.length, page.errors); await ctx.close(); }
  },
  async 'Installera på Android och iPhone'(b, base) {
    const UA = { and: 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' };
    const errs = [];
    for (const os of ['and', 'ios', '']) {
      const { ctx, page } = await newApp(b, base, null, { import: false, viewport: os ? { width: 390, height: 844 } : undefined, ctx: os ? { userAgent: UA[os] } : {} });
      await tab(page, 'sync'); await W(200); const how = () => page.textContent('#instHow'), n = os || 'dator';
      check(n + ': båda knapparna, rätt telefon framhävd', await page.isVisible('#instAnd') && await page.isVisible('#instIos') && (await page.$$eval('#instAnd.primary,#instIos.primary', e => e.map(x => x.id).join())) === (os === 'and' ? 'instAnd' : os === 'ios' ? 'instIos' : ''));
      await page.click('#instIos'); check(n + ': iPhone visar stegen', (await how()).includes('Lägg till på hemskärmen'));
      await page.click('#instAnd'); check(n + ': Android visar stegen', !(await page.innerHTML('#instHow')).includes('${') && (await how()).includes('Rensa inte webbplatsdata') && (await page.getAttribute('#instIos', 'aria-expanded')) === 'false');
      if (process.env.SHOT) { await page.evaluate(() => document.querySelector('#instAnd').scrollIntoView({ block: 'start' })); await page.screenshot({ path: process.env.SHOT + '/inst-' + n + '.png' }); }
      const off = await page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); window.dispatchEvent(e); return document.querySelector('#installBtn').hidden; });
      check(n + ': webbläsarens installation bara på dator', off === !!os);
      if (os === 'and') { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#apkLink')]); const f = fs.readFileSync(await dl.path());
        check('appen laddas ner', dl.suggestedFilename() === 'metedagboken.apk' && f.length > 3e5 && f.slice(0, 2).toString() === 'PK', f.length); }
      else check(n + ': ingen nedladdning', !(await page.$('#apkLink')));
      await page.click('#instAnd'); check(n + ': går att stänga', await page.isHidden('#instHow'));
      errs.push(...page.errors); await ctx.close(); }
    check('inga sidfel', !errs.length, errs);
  },
  async 'Testappen är skild från den skarpa'(b, base) {
    const UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
    const drive = createDrive(), synk = async page => { await page.click('#syncPill'); await W(1500); };
    const skarp = await newApp(b, base, drive); await synk(skarp.page);
    check('skarpa appen har inget testmärke', !(await skarp.page.$('.testmark')) && await skarp.page.evaluate(() => !TESTAPP && APP_PKG === 'se.metedagboken.app' && APP_APK === 'metedagboken.apk'));
    const fore = drive.names(), body = drive.file('fiskedagbok.json').body.toString(), bilder = [...drive.files.values()].filter(f => f.name.startsWith('photo-')).length;
    const { ctx, page } = await newApp(b, base, drive, { import: false, viewport: { width: 390, height: 844 }, ctx: { userAgent: UA } });
    await page.evaluate(() => localStorage.setItem('fd_testapp', '1')); await page.reload(); await W(500);
    check('testappen är märkt', await page.isVisible('.testmark') && (await page.textContent('h1')).trim() === 'Metedagboken Test');
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/testapp.png' });
    await synk(page);
    check('testappen ser inte den skarpa dagboken', await page.evaluate(() => all.filter(p => !p.sample).length) === 0);
    await page.evaluate(async () => { const p = { id: 'provpass', date: '2026-12-01', water: 'Provsjön', catches: [], photos: [], updatedAt: new Date().toISOString() }; await put('passes', p); all.push(p); refresh(); await sync(); }); await W(800);
    const t = drive.file('test-fiskedagbok.json');
    check('testappen sparar i egen fil', !!t && JSON.parse(t.body.toString()).passes.some(p => p.id === 'provpass'), drive.names());
    check('den skarpa dagboken är orörd', drive.file('fiskedagbok.json').body.toString() === body && fore.every(n => drive.names().includes(n)) && [...drive.files.values()].filter(f => f.name.startsWith('photo-')).length === bilder);
    await skarp.page.evaluate(() => sync()); await W(1200);
    check('den skarpa ser inte testpasset och låter testfilen ligga', await skarp.page.evaluate(() => !all.some(p => p.id === 'provpass')) && !!drive.file('test-fiskedagbok.json'));
    check('testappen läser sin egen fil igen', await page.evaluate(async () => { await del('passes', 'provpass'); await del('meta', CLOUD_KEY); all = []; await sync(); return all.some(p => p.id === 'provpass'); }));
    await tab(page, 'sync'); await page.click('#instAnd'); check('hämtar testappens paket', (await page.getAttribute('#apkLink', 'href')) === 'ladda-ner/metedagboken-test.apk', await page.evaluate(() => [instOs, $('#instHow').hidden, $('#instHow').innerHTML.slice(0, 200)]));
    check('inga sidfel', !page.errors.length && !skarp.page.errors.length, [...page.errors, ...skarp.page.errors]); await ctx.close(); await skarp.ctx.close();
  },
  async 'Hjälplinje i kameran'(b, base) {
    const UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { userAgent: UA } });
    page.on('dialog', d => d.accept());
    const mock = () => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 480; c.height = 640; const g = c.getContext('2d'); setInterval(() => { g.fillStyle = '#8bc'; g.fillRect(0, 0, 480, 330); g.fillStyle = '#257'; g.fillRect(0, 330, 480, 310); g.fillRect(Math.random(), 0, 1, 1); }, 40);
      window.ImageCapture = undefined; navigator.mediaDevices.getUserMedia = async () => c.captureStream(25);
      // Telefonen rakt upp, vriden v grader medurs: riktningen uppåt i telefonens axlar är (-sin v, cos v)
      window.__luta = v => { const r = Math.PI / 180, u = [-Math.sin(v * r), Math.cos(v * r)], be = Math.asin(u[1]) / r, c1 = Math.cos(be * r); window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: be, gamma: c1 < 1e-6 ? 0 : Math.asin(Math.max(-1, Math.min(1, -u[0] / c1))) / r })); }; });
    const open = async () => { await nyttPass(page); await W(300); await page.click('#eAddCatch'); await W(200); await page.click('#catches label:has([data-photo-in])'); await page.click('[data-c=live]'); await page.waitForSelector('[data-c=shot]:not([disabled])'); };
    await mock(); await open(); check('avstängd från början', await page.isHidden('.camline') && await page.isVisible('[data-c=lin]')); await page.click('[data-c=lin]'); check('går att slå på', await page.isVisible('.camline'));
    const T = () => page.textContent('.camlvl'), luta = v => page.evaluate(v => __luta(v), v), rak = () => page.evaluate(() => document.querySelector('.camline').classList.contains('rak') && document.querySelector('.camshut').classList.contains('rak'));
    const ang = () => page.evaluate(() => Math.round(parseFloat(document.querySelector('.camline').style.getPropertyValue('--t'))));
    const shot = async n => { if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/' + n + '.png' }); };
    await luta(6); check('snett medurs: horisonten vrids moturs på skärmen', (await ang()) === -6 && (await T()) === '6° snett, vrid åt vänster' && !(await rak()), await T()); await shot('linje-sned');
    await luta(-4); check('snett moturs', (await ang()) === 4 && (await T()).includes('vrid åt höger'), await T());
    await luta(0.6); check('rakt blir grönt', await rak() && (await T()) === 'Rakt'); await shot('linje-rak');
    await luta(93); check('liggande telefon', (await ang()) === -3 && (await page.evaluate(() => document.querySelector('.camline').style.getPropertyValue('--q'))) === '-90deg', await T());
    check('skärmens rotation räknas in', await page.evaluate(() => { const a = camTilt(0, -90, 90), b = camTilt(0, 90, 270), c = camTilt(0, 0, 0); return a.q === 0 && Math.abs(a.t) < .01 && b.q === 0 && Math.abs(b.t) < .01 && c === null; }));
    await luta(8); await page.click('[data-c=shot]'); await W(150); check('sned bild tas inte direkt', !(await page.$('[data-c=ok]')) && (await T()).includes('när du håller rakt'));
    await luta(0); await W(300); await luta(0); await page.waitForSelector('[data-c=ok]'); check('bilden tas när telefonen är rak', true);
    await page.click('[data-c=re]'); await page.waitForSelector('[data-c=shot]:not([disabled])'); await luta(8); await page.click('[data-c=shot]'); await page.click('[data-c=shot]'); await page.waitForSelector('[data-c=ok]'); check('ett tryck till tar den ändå', true);
    await page.click('[data-c=re]'); await page.waitForSelector('[data-c=shot]:not([disabled])'); await W(1700); check('utan sensor sägs det', (await T()).includes('svarar inte'));
    await page.click('[data-c=lin]'); check('går att stänga av', await page.evaluate(() => document.querySelector('.camline').hidden && localStorage.getItem('fd_camlin') === '0'));
    await luta(8); await page.click('[data-c=shot]'); await page.click('[data-c=ok]'); await W(600); check('bilden sparas på fisken', (await page.$$('#catches .cph')).length === 1);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Kameran inne i appen på Android'(b, base) {
    const UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { userAgent: UA } });
    page.on('dialog', d => d.accept());
    const mock = () => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); setInterval(() => { g.fillStyle = '#2a6'; g.fillRect(0, 0, 640, 480); g.fillRect(Math.random(), 0, 1, 1); }, 40);
      window.__tr = []; window.__camErr = null; delete window.ImageCapture;
      navigator.mediaDevices.getUserMedia = async () => { if (window.__camErr) throw new DOMException('x', window.__camErr); const s = c.captureStream(25); __tr.push(...s.getTracks()); return s; }; });
    const off = () => page.evaluate(() => __tr.length > 0 && __tr.every(t => t.readyState === 'ended'));
    const snap = async () => { await page.waitForSelector('[data-c=shot]:not([disabled])'); await W(150); await page.click('[data-c=shot]'); await page.waitForSelector('[data-c=ok]'); };
    await mock();
    // Vanligt pass: fångstens bild
    await nyttPass(page); await W(300); await page.fill('#e_water', 'Kameraviken'); await page.click('#eAddCatch'); await W(200);
    await page.click('#catches label:has([data-photo-in])'); await W(200);
    check('val mellan kamera och galleri', (await page.textContent('.camdlg')).includes('Ta bild') && (await page.textContent('.camdlg')).includes('galleriet'));
    await page.click('[data-c=live]'); await snap();
    check('kameran släpps när bilden är tagen', await off());
    await page.click('[data-c=re]'); await snap(); await page.click('[data-c=ok]'); await W(700);
    check('bilden ligger på fångsten', (await page.$$('#catches .cph')).length === 1 && !(await page.$('.camdlg')));
    // Avbryt lämnar inget efter sig
    await page.click('#catches label:has([data-photo-in])'); await page.click('[data-c=live]'); await page.waitForSelector('[data-c=shot]:not([disabled])'); await page.keyboard.press('Escape'); await W(200);
    check('avbryt stänger och släpper kameran', !(await page.$('.camdlg')) && await off() && !(await page.$('#editSheet[hidden]')));
    // Galleriet går till telefonens väljare
    await page.click('#catches label:has([data-photo-in])');
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-c=gal]')]);
    await fc.setFiles([{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]); await W(700);
    check('flera bilder ur galleriet', (await page.$$('#catches .cph')).length === 3 && await page.evaluate(() => !localStorage.fd_cam));
    // Nekad kamera
    await page.evaluate(() => { window.__camErr = 'NotAllowedError'; });
    await page.click('#catches label:has([data-photo-in])'); await page.click('[data-c=live]'); await W(200);
    check('nekad kamera förklaras', (await page.textContent('.camdlg')).includes('inte tillåten'));
    const [f2] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-c=nat]')]);
    check('telefonens kamera som reserv', !!f2);
    // Android stänger appen under telefonens kamera
    await W(700); await page.reload(); await W(500);
    check('förklarar varför bilden saknas', (await page.textContent('body')).includes('men bilden följde inte med') && await page.inputValue('#e_water') === 'Kameraviken');
    await mock(); await page.click('#eSave'); await W(1200);
    check('bilderna sparades med passet', (await idbAll(page, 'passes')).find(x => x.water === 'Kameraviken').catches[0].photos.length === 3);
    // Live-läget: rakt till kameran
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Kameraviken'); await page.click('#lsGo'); await W(400);
    await page.click('[data-ev=fish]'); await W(300); await page.click('.lfcam'); await snap(); await page.click('[data-c=ok]'); await W(800);
    const lp = (await idbAll(page, 'passes')).find(x => x.live);
    check('live-läget: bilden på fisken', lp.catches[0].photos?.length === 1, lp.catches[0]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Röstanteckning och dela fångst'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await page.evaluate(() => { const ac = new AudioContext(), o = ac.createOscillator(); o.start();
      navigator.mediaDevices.getUserMedia = async () => { const d = ac.createMediaStreamDestination(); o.connect(d); return d.stream; }; });
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Röstsjön'); await page.fill('#lsTarget', 'Karp'); await page.click('#lsGo'); await W(400);
    check('knapp för röstanteckning', !!(await page.$('#recBtn')));
    await page.click('#recBtn'); await W(1300);
    check('inspelning pågår', (await page.textContent('.recpanel')).includes('Spelar in'));
    await page.click('#recStop'); await W(800);
    check('röstanteckningen i loggen', (await page.textContent('.livelog')).includes('(röst)') && !!(await page.$('.livelog [data-audio]')));
    const lp = (await idbAll(page, 'passes')).find(x => x.live), ae = lp.events.find(x => x.audio), blob = (await idbAll(page, 'photos')).find(x => x.id === ae.audio);
    check('ljudet sparat', blob && blob.size > 0 && ae.dur >= 1 && /^audio\//.test(ae.mime), { ae, blob });
    await page.click('#recBtn'); await W(600); await page.click('#recCancel'); await W(400);
    check('avbruten inspelning sparas inte', (await page.$$('.livelog [data-audio]')).length === 1);
    await page.click('[data-ev=fish]'); await W(200); await page.fill('#lfW', '18,2'); await page.click('#lfDone'); await W(300);
    await page.click('#liveEnd'); await W(500); await page.click('#eSave'); await W(1200);
    check('ljudet finns kvar efter att passet sparats', (await idbAll(page, 'photos')).some(x => x.id === ae.audio));
    await tab(page, 'pass'); await W(300);
    for (const c of await page.$$('#list .card')) { if ((await c.innerText()).includes('Röstsjön')) { await c.click(); break; } } await W(500);
    check('röstanteckningen i passvyn', !!(await page.$('#viewSheet [data-audio]')));
    await page.click('#viewSheet [data-cshare]'); await W(800);
    check('delningskort öppnas', await page.$eval('#yrDlg', d => d.open) && (await page.textContent('#yrBody')).includes('Dela fångsten'));
    const cv = await page.$eval('#yrCanvas', c => [c.width, c.height]);
    check('kortet är 9:16', cv[0] === 1080 && cv[1] === 1920, cv);
    await page.click('#yrBody [data-yf=feed]'); await W(600);
    check('kortet kan bli 4:5', (await page.$eval('#yrCanvas', c => c.height)) === 1350);
    check('vattennamnet döljs som standard', await page.$eval('#ccHide', e => e.checked));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Sedd fisk under passet'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Kyrkviken'); await page.fill('#lsSpot', 'Udden'); await page.fill('#lsTarget', 'Karp'); await page.click('#lsGo'); await W(400);
    check('ingen knapp när inställningen är av', !(await page.$('[data-ev=seen]')));
    await page.click('#liveMin'); await W(200);
    await tab(page, 'installn'); await W(200); await page.check('input[data-pref=seen]'); await W(200);
    await page.click('#liveBtn'); await W(300);
    await page.click('[data-ev=seen]'); await W(300);
    check('panel för sedd fisk', (await page.textContent('.seenpanel')).includes('Sedd fisk kl'));
    await page.click('[data-lsk=folj]'); await page.click('[data-lss="Karp"]'); await page.click('[data-lsn="1"]'); await page.click('[data-lsn="1"]'); await W(200);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/seen-live.png' });
    await page.click('#lsDone'); await W(300);
    check('sedd fisk i loggen', (await page.textContent('.livelog')).includes('Sedd fisk: Följare, Karp, 3 st'), await page.textContent('.livelog'));
    await page.click('#liveEnd'); await W(600);
    check('sedd fisk i formuläret', (await page.inputValue('.seenrow [data-s=kind]')) === 'folj' && (await page.inputValue('.seenrow [data-s=n]')) === '3');
    await page.locator('.seenrow').first().locator('[data-s=bait]').fill('Spinner 3');
    await page.click('#eAddCatch'); await W(100); { const c = page.locator('.catchrow').last(); await c.locator('[data-k=species]').fill('Gädda'); await c.locator('[data-k=weight]').fill('4'); await c.locator('[data-k=bait]').fill('Spinner 3'); }
    await page.click('#eAddSeen'); await W(100);
    const r = page.locator('.seenrow').last(); await r.locator('[data-s=time]').fill('05:30'); await r.locator('[data-s=kind]').selectOption('hopp'); await r.locator('[data-s=species]').fill('Brax');
    if (process.env.SHOT) { await r.scrollIntoViewIfNeeded(); await W(200); await page.screenshot({ path: process.env.SHOT + '/seen-form.png' }); }
    await page.click('#eSave'); await W(900);
    const ps = (await idbAll(page, 'passes')).find(x => x.water === 'Kyrkviken' && !x.kind);
    const se = (ps.events || []).filter(e => e.type === 'seen');
    check('två sedda sparas', se.length === 2 && se[0].n === 3 && se[1].kind === 'hopp' && se[1].species === 'Brax' && se[1].time === '05:30' && !se[1].n, se);
    if (!(await page.$('#viewSheet:not([hidden])'))) { await tab(page, 'pass'); await page.click('#list .card:has-text("Kyrkviken")'); await W(400); }
    const v = await page.textContent('#viewSheet');
    check('passvyn visar sedda', v.includes('2 sedda') && v.includes('Sedd fisk: Hopp/plask, Brax'), v.match(/Händelser[\s\S]{0,200}/)?.[0]);
    await page.goBack(); await W(300); await tab(page, 'stats'); await W(500);
    const st = await page.textContent('#stats');
    check('statistik för sedda', /4\s*sedda fiskar/.test(st) && /3\s*följare/.test(st) && /1\s*fångade på samma pass/.test(st), st.match(/Sedda fiskar[\s\S]{0,200}/)?.[0]);
    check('följare per bete', /Följare per bete[\s\S]*Spinner 3\s*3\s*1/.test(st), st.match(/Följare per bete[\s\S]{0,250}/)?.[0]);
    check('vad du såg', /Vad du såg[\s\S]*Följare\s*3[\s\S]*Hopp\/plask\s*1/.test(st));
    if (process.env.SHOT) { await page.evaluate(() => [...document.querySelectorAll('#stats h2')].find(h => h.textContent === 'Sedda fiskar')?.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/seen-stats.png' }); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Spårning under passet med GPS'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    let ans = ''; page.on('dialog', d => d.type() === 'prompt' ? d.accept(ans) : d.accept());
    check('syns inte utan Android-appen', await page.evaluate(() => { const p = { water: 'x' }; return sparCard(p) === '' && sparHtml(p) === ''; }));
    // Låtsasbrygga till Android-appen: spåret ligger i __spar och svaren har samma form som MainActivity.handle
    const bridge = () => { const S = window.__spar = JSON.parse(localStorage.getItem('__spar') || '{"on":null,"raw":{},"fel":null}'); const keep = () => localStorage.setItem('__spar', JSON.stringify(S)); S.keep = keep; S.cmds = [];
      window.MdbSpar = { postMessage(m) { const q = JSON.parse(m); S.cmds.push(q.cmd); if (S.tyst) return; let a = {}; const st = () => ({ pa: !!S.on, pass: S.on, batteri: 80, varfor: S.varfor || null });
        if (q.cmd === 'start') { if (S.fel) a = { fel: S.fel }; else { S.on = q.pass; S.raw[q.pass] = S.raw[q.pass] || []; a = st(); } }
        else if (q.cmd === 'stop') { S.on = null; a = st(); } else if (q.cmd === 'read') a = { rader: (S.raw[q.pass] || []).slice(q.fran) };
        else if (q.cmd === 'drop') delete S.raw[q.pass]; else a = st();
        keep(); setTimeout(() => this.onmessage({ data: JSON.stringify({ ...a, id: q.id }) }), 5); } }; };
    await ctx.addInitScript(bridge); await page.evaluate(bridge);
    const M = 1 / 111320;   // en meter i latitud
    await page.evaluate(async M => { for (const [n, m] of [['Nacken', 0], ['Stenen', 400], ['Långt bort', 5000]]) await setSwimPos('Spårån', n, { lat: 56 + m * M, lon: 14 }); }, M);
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Spårån'); await page.fill('#lsSpot', 'Nacken'); await page.fill('#lsTarget', 'Havsöring'); await page.click('#lsGo'); await W(500);
    check('erbjuds i passet', (await page.textContent('#sparCard')).includes('Följ mina rörelser'));
    await page.click('#sparGo'); const ask = await page.textContent('#sparDlg');
    check('frågan säger att det mäts med låst skärm och hur man raderar', ask.includes('även när skärmen är låst') && ask.includes('Ta bort spåret'));
    await page.click('#sparNo'); check('inget startas utan ja', await page.evaluate(() => !__spar.on && !livePass().track));
    await page.evaluate(() => { __spar.fel = 'nekad'; }); await page.click('#sparGo'); await page.click('#sparYes'); await W(200);
    check('nekad plats förklaras', (await page.textContent('#sparCard')).includes('telefonens inställningar') && !(await page.evaluate(() => livePass().track)));
    await page.evaluate(() => { __spar.fel = null; }); await page.click('#sparGo'); await W(200);
    check('startas', await page.evaluate(() => __spar.on === livePass().id) && (await page.textContent('#sparCard')).includes('Väntar på första positionen'));
    /* Tidigare i dag: vid Nacken 20 min, förbi en bäck, stopp 15 min på ett nytt ställe, Stenen 20 min. Ett GPS-hopp på vägen. */
    await page.evaluate(M => { const p = livePass(), id = p.id, L = __spar.raw[id]; let t = Date.now() - 75 * 6e4, m = 0; const d = new Date(t); p.date = localDate(d); p.start = d.toTimeString().slice(0, 5); window.__t0 = t;
      const add = (min, v) => { for (let i = 0; i < min * 6; i++) { L.push([t, 56 + m * M, 14 + (i % 3) * 2e-5, 6]); t += 1e4; m += v / 6; } };
      L.push({ e: 'start', t, b: 80 }); add(20, 0); add(4, 50); L.push([t - 5e3, 56.02, 14, 9]); add(15, 0); window.__stopp = t; add(4, 50); window.__sten = t; add(20, 0); }, M);
    await page.evaluate(() => sparPoll()); await W(500);
    let p = await page.evaluate(() => structuredClone(livePass()));
    check('nytt swim läggs in med tiden man kom fram', p.moves?.length === 1 && p.moves[0].spot === 'Stenen' && p.moves[0].gps, p.moves);
    const diff = await page.evaluate(m => (sparMs(m.date, m.time) - __sten) / 6e4, p.moves[0]);
    check('tiden stämmer på två minuter när', Math.abs(diff) <= 2, diff);
    check('syns i live-läget', (await page.textContent('.livehead')).includes('Stenen') && (await page.textContent('.livelog')).includes('Stenen (GPS)') && (await page.textContent('#sparCard')).includes('vid Stenen'));
    await page.evaluate(() => sparPoll()); await W(200);
    check('läggs inte in två gånger', await page.evaluate(() => livePass().moves.length === 1 && livePass().events.length === 1));
    await page.click('.livelog [data-lrm]'); await W(200); await page.evaluate(() => sparPoll()); await W(300);
    check('borttagen flytt kommer inte tillbaka', await page.evaluate(() => !livePass().moves && !livePass().events.length));
    await page.evaluate(() => { const p = livePass(); delete p.track.nej; return sparPoll(); }); await W(300);
    // Halvfärdig inmatning störs inte när telefonen svarar
    await page.click('[data-ev=fish]'); await W(200); await page.fill('#lfW', '3,1'); await page.evaluate(() => sparPoll()); await W(200);
    check('ifylld vikt är kvar när spåret uppdateras', (await page.inputValue('#lfW')) === '3,1'); await page.click('#lfDone'); await W(200);
    await page.click('#sparShow'); await W(200); check('spåret visas under passet', (await page.textContent('#sparView')).includes('Stenen')); await page.click('#sparView .dlgx');
    await page.click('#liveEnd'); await W(700); await page.click('#eSave'); await W(1000);
    p = (await idbAll(page, 'passes')).find(x => x.water === 'Spårån' && !x.kind);
    check('mätningen stoppas och spåret sparas', await page.evaluate(() => !__spar.on) && p.track.done && !p.track.live && p.track.seg.map(s => s.k + (s.spot || '')).join() === 'swimNacken,gang,stopp,gang,swimStenen', p.track.seg);
    check('GPS-hoppet räknas inte', p.track.dist > 330 && p.track.dist < 480 && p.track.pts.every(x => x[1] < 56.01), p.track.dist);
    check('spåret är utglesat', p.track.pts.length < 60, p.track.pts.length);
    await page.evaluate(id => openView(id), p.id); await W(300); await page.click('[data-spar]'); await W(200);
    check('tidslinjen har alla delar och fisken', await page.evaluate(() => { const t = document.querySelector('.spartl').textContent; return ['Nacken', 'Stopp', 'Stenen', 'Havsöring'].every(x => t.includes(x)); }));
    ans = 'Nya nacken'; await page.click('[data-sparswim]'); await W(500);
    check('stopp blir ett swim', await page.evaluate(id => { const q = passes.find(x => x.id === id); return swimPos('Spårån', 'Nya nacken') && passSpots(q).join() === 'Nacken,Nya nacken,Stenen'; }, p.id));
    { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sparShare')]); check('mätfilen laddas ner', JSON.parse(fs.readFileSync(await dl.path(), 'utf8')).rader.length > 300); }
    await page.click('#sparDel'); await W(500);
    check('spåret kan tas bort, passet finns kvar', await page.evaluate(id => { const q = passes.find(x => x.id === id); return q && !q.track && q.moves.length === 2 && !__spar.raw[id]; }, p.id) && !(await page.$('#sparView')));
    // Telefonen svarar inte när passet avslutas: spåret hämtas nästa gång
    await page.evaluate(() => closeSheets()); await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Spårån'); await page.click('#lsGo'); await W(400); await page.click('#sparGo'); await W(300);
    await page.evaluate(() => { const t = Date.now(); for (let i = 0; i < 30; i++) __spar.raw[livePass().id].push([t - 3e5 + i * 1e4, 56, 14, 5]); __spar.keep(); __spar.tyst = true; });
    await page.click('#liveEnd'); await W(5800); await page.click('#eSave'); await W(800); await page.reload(); await W(1500);
    check('spåret hämtas vid nästa start', await page.evaluate(() => { const L = passes.filter(x => x.track); return L.length === 1 && L[0].track.done && L[0].track.pts.length > 0 && !__spar.on; }));
    // Avbrutet pass lämnar inget kvar
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Spårån'); await page.click('#lsGo'); await W(400); await page.click('#sparGo'); await W(300); await page.click('#liveCancel'); await W(500);
    check('avbrutet pass raderar spåret', await page.evaluate(() => !__spar.on && Object.keys(__spar.raw).length === 1 && !passes.some(x => x.live)));
    // Bara förbi ett swim räknas inte, och ett glapp blir ett glapp
    const r = await page.evaluate(M => { const L = []; let t = 1e12, m = -300; for (let i = 0; i < 60; i++) { L.push([t, 56 + m * M, 14, 5]); t += 1e4; m += 12; } t += 40 * 6e4; for (let i = 0; i < 60; i++) { L.push([t, 56 + m * M, 14, 5]); t += 1e4; m += 12; }
      return sparPack(L, 'Spårån').seg.map(s => s.k + (s.spot || '')).join(); }, M);
    check('förbipassage och glapp', r === 'gang,glapp,gang', r);
    const r2 = await page.evaluate(M => { const L = [], S = 1e12, at = min => S + min * 6e4; for (let i = 0; i < 30; i++) L.push([S + i * 1e4, 56 + 400 * M, 14, 5]); const v = [...L, { e: 'vila', t: at(5), b: 70 }, [at(95), 56 + 403 * M, 14, 6]];
      return [v, v.filter(x => !x.e)].map(x => sparPack(x, 'Spårån').seg.map(s => s.k + Math.round((s.b - s.a) / 6e4)).join()); }, M);
    check('vilande telefon räknas som kvar, annars glapp', r2[0] === 'swim95' && r2[1] === 'swim5,glapp90', r2);
    // Riktiga Android-appen: kanalen kommer från webbläsaren som ett meddelande med en port
    { const { ctx: c2, page: p2 } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } }); p2.on('dialog', d => d.accept());
      await p2.goto(base + '/index.html#androidapp-1.3'); await p2.reload(); await W(1200);
      check('#androidapp städas ur adressen', !p2.url().includes('#'), p2.url());
      await p2.click('#liveBtn'); await W(200); await p2.fill('#lsWater', 'Spårån'); await p2.click('#lsGo'); await W(400);
      check('utan kontakt förklaras det', (await p2.textContent('#sparCard')).includes('Söker kontakt med appen') && (await p2.getAttribute('#sparInfo', 'href')).startsWith('intent://felsok#'));
      const hello = bad => p2.evaluate(bad => { const c = new MessageChannel(); window.__n = 0; window.__got = []; const st = p => ({ pa: !!window.__on, pass: window.__on || null, batteri: 70, varfor: null });
        c.port2.onmessage = e => { const q = JSON.parse(e.data); __got.push(q.cmd || 'hej'); if (!q.id) return; let a = st();
          if (q.cmd === 'start') { window.__on = q.pass; a = st(); } if (q.cmd === 'stop') { window.__on = null; a = st(); }
          if (q.cmd === 'read') { const t0 = Date.now() - 4e6, R = [...Array(3200)].map((_, i) => [t0 + i * 1000, 56 + i * 1e-6, 14, 5]).slice(q.fran, q.fran + 1500); a = { rader: R, mer: R.length === 1500 }; }
          c.port2.postMessage(JSON.stringify({ ...a, id: q.id })); };
        window.dispatchEvent(new MessageEvent('message', { data: '', origin: bad || 'android-app://localhost', ports: [c.port1] })); }, bad);
      for (const o of ['https://annan.se', 'null', 'android-app://annan.se', 'android-app://localhost.annan.se']) await hello(o); await W(200); check('annan avsändare släpps inte in', await p2.evaluate(() => !window.MdbSpar && document.querySelector('#sparCard').textContent.includes('Avvisad avsändare')));
      await hello(false); await W(300); check('kontakt med appen', (await p2.textContent('#sparCard')).includes('Följ mina rörelser') && await p2.evaluate(() => __got[0] === 'hej'));
      await p2.click('#sparGo'); await p2.click('#sparYes'); await W(600);
      await p2.evaluate(() => { window.__sv = sparCall('status'); }); await hello(false); await W(200); check('svar når fram när kanalen byts', await p2.evaluate(() => Promise.race([__sv.then(a => a.batteri === 70), new Promise(r => setTimeout(() => r(false), 500))])));
      check('spårning startas och långa spår hämtas i delar', await p2.evaluate(() => sparOn(livePass()) && sparRaw.L.length === 3200), await p2.evaluate(() => sparRaw.L.length));
      check('inga sidfel i appen', !p2.errors.length, p2.errors); await c2.close(); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Förslagslistor på Android'(b, base) {
    const UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { hasTouch: true, userAgent: UA } });
    page.on('dialog', d => d.accept());
    await page.evaluate(async () => { const n = new Date().toISOString(); const add = async r => { r.id = uid(); r.updatedAt = n; await put('passes', r); all.push(r); };
      await add({ date: '2026-06-01', water: 'Åsnen', spot: 'Udden', target: 'Karp', catches: [] });
      for (const w of ['Mörrumsån', 'Lilla Testdammen', 'Provvattnet']) await add({ kind: 'waterinfo', water: w, src: 'import' });
      await setSwimPos('Åsnen', 'Viken', { lat: 56.6, lon: 14.7 }); refresh(); render(); });
    check('vatten utan pass finns i listan', await page.evaluate(() => ['Mörrumsån', 'Lilla Testdammen', 'Provvattnet', 'Åsnen'].every(w => [...document.querySelector('#waterList').options].some(o => o.value === w))));
    await page.click('#liveBtn'); await W(200); check('ingen lista innan man trycker', !(await page.$('.flista')));
    const L = () => page.$$eval('.flista [role=option]', o => o.map(x => x.textContent)), shot = async n => { if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/' + n + '.png' }); };
    await page.tap('#lsWater'); await W(100);
    check('tryck visar alla vatten, även annan fisketyp', (await L()).join() === 'Lilla Testdammen,Provvattnet,Åsnen,Mörrumsån,Ronnebyån' && (await page.textContent('.flsub')) === 'Andra fisketyper', await L());
    check('värdet töms inte', (await page.inputValue('#lsWater')) === 'Mörrumsån'); await shot('forslag-alla');
    const hit = await page.evaluate(() => { const r = document.querySelector('.flista [role=option]').getBoundingClientRect(), i = document.querySelector('#lsWater').getBoundingClientRect(); const e = document.elementFromPoint(r.x + 20, r.y + 20); return !!e.closest('.flista') && Math.abs(r.left - i.left) < 3 && r.top >= i.bottom && r.top - i.bottom < 10; });
    check('listan ligger överst, precis under fältet', hit);
    await page.fill('#lsWater', ''); await page.type('#lsWater', 'mor'); check('filtreras medan man skriver, o hittar ö', (await L()).join() === 'Mörrumsån', await L()); await shot('forslag-skriv');
    await page.fill('#lsWater', ''); await page.type('#lsWater', 'test'); check('träff inne i namnet', (await L()).join() === 'Lilla Testdammen', await L());
    await page.fill('#lsWater', ''); await page.type('#lsWater', 'mö'); await page.tap('.flista [role=option]'); await W(100);
    check('valet hamnar i fältet och listan stängs', (await page.inputValue('#lsWater')) === 'Mörrumsån' && !(await page.$('.flista')));
    await page.tap('#lsWater'); await page.tap('.flista [data-v="Åsnen"]'); await page.tap('#lsSpot'); await W(100);
    check('swim för det valda vattnet', (await L()).includes('Udden') && (await L()).includes('Viken'), await L());
    await page.keyboard.press('Escape'); check('Esc stänger bara listan', !(await page.$('.flista')) && await page.evaluate(() => document.querySelector('#mqDlg').open));
    await page.fill('#lsTarget', ''); await page.type('#lsTarget', 'havsö'); check('målart', (await L()).includes('Havsöring'), await L()); await page.tap('.flista [role=option]');
    await page.tap('#lsRods'); check('stängs när man går vidare', !(await page.$('.flista')));
    await page.evaluate(() => { document.querySelector('#peopleList').innerHTML = '<option value="Anna"><option value="Bertil">'; });
    await page.tap('#lsCompany'); await W(100); await shot('forslag-sallskap'); await page.tap('.flista [data-v="Bertil"]'); await W(100);
    check('sällskap blir en namnlapp', (await page.textContent('#lsCompanyBox .pchips')).includes('Bertil') && (await page.inputValue('#lsCompany')) === '');
    await page.tap('#lsGo'); await W(400); check('passet startas med valen', await page.evaluate(() => { const p = livePass(); return p.water === 'Åsnen' && p.target === 'Havsöring'; }));
    await page.click('#liveCancel'); await W(400); await nyttPass(page); await W(300); await page.tap('#e_water'); await W(100);
    check('passformuläret', (await L()).includes('Provvattnet'), await L()); await shot('forslag-form');
    await page.tap('.flista [data-v="Provvattnet"]'); check('valt i formuläret', (await page.inputValue('#e_water')) === 'Provvattnet');
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Live-läge under passet'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Kyrkviken'); await page.fill('#lsSpot', 'Udden'); await page.fill('#lsTarget', 'Karp'); await page.click('#lsGo'); await W(400);
    check('live-läget öppnas', !(await page.$eval('#liveSheet', e => e.hidden)) && (await page.textContent('#liveSheet')).includes('Kyrkviken'));
    const big = await page.$eval('.lbtn.fish', e => e.getBoundingClientRect().height);
    check('stor fiskknapp', big >= 120, big);
    await page.click('[data-ev=run]'); await W(200); await page.click('[data-ev=lost]'); await W(200);
    check('snabbval efter tappad fisk', (await page.textContent('.lostpanel')).includes('Vad hände?') && !(await page.$('[data-ev=fish]')));
    await page.click('[data-llc=lina]'); await page.click('[data-lls="Karp"]'); await W(200);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/tapp-live.png' });
    check('orsak och art markeras', !!(await page.$('[data-llc=lina].primary')) && !!(await page.$('[data-lls="Karp"].primary')));
    await page.click('#llDone'); await W(200);
    check('tappet i loggen med orsak', (await page.textContent('.livelog')).includes('Tappad fisk: Linbrott, Karp (sedd)'));
    check('räknare för runs och tappade', /1\s*runs/.test(await page.textContent('.livecnt')) && /1\s*tappade/.test(await page.textContent('.livecnt')));
    await page.click('[data-ev=fish]'); await W(300);
    check('fiskpanel med målarten vald', (await page.textContent('.livefish')).includes('Fisk kl') && !!(await page.$('[data-lfsp="Karp"].primary')));
    await page.fill('#lfW', '12,5'); await page.click('#lfDone'); await W(300);
    check('fisken i loggen', (await page.textContent('.livelog')).includes('Karp 12,5 kg'));
    await page.click('[data-ev=rig]'); await page.fill('#liTxt', 'Pop-up 15 mm'); await page.click('#liOk'); await W(300);
    check('riggbyte med text', (await page.textContent('.livelog')).includes('Riggbyte – Pop-up 15 mm'));
    await page.click('#liveMin'); await W(200);
    check('knappen visar pågående pass', (await page.textContent('#liveBtn')).includes('Pass pågår'));
    await tab(page, 'pass'); await W(200);
    check('passkortet märkt pågår', (await page.textContent('#list')).includes('pågår'));
    await page.reload(); await W(800);
    check('pågående pass finns kvar efter omstart', (await page.textContent('#liveBtn')).includes('Pass pågår'));
    await page.click('#liveBtn'); await W(300);
    check('händelserna finns kvar', (await page.$$('.livelog .lev')).length === 4);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/swim-live.png' });
    await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: 57.123, longitude: 14.456 });
    await page.click('[data-ev=move]'); await W(200); await page.fill('#liTxt', 'Vassen'); await page.click('#liMvGps'); await W(400);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => document.querySelector('#liMvPos').scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/mvpin-live.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    check('nål där man står', (await page.textContent('#liMvPos')).includes('Nål satt'), await page.textContent('#liMvPos'));
    await page.click('#liMove'); await W(300);
    const vs = (await idbAll(page, 'passes')).find(x => x.kind === 'swim' && x.name === 'Vassen');
    check('nytt swim sparas med nålen', vs && Math.abs(vs.lat - 57.123) < 1e-4 && Math.abs(vs.lon - 14.456) < 1e-4, vs);
    check('flytta till annat swim', (await page.textContent('.livettl')).includes('Vassen') && (await page.textContent('.livelog')).includes('Flyttade till – Vassen'), await page.textContent('.livettl'));
    await page.click('#liveEnd'); await W(500);
    check('formuläret öppnas ifyllt', !(await page.$eval('#editSheet', e => e.hidden)) && (await page.inputValue('.catchrow [data-k=weight]')) === '12.5' && (await page.inputValue('#e_end')) !== '');
    check('flytten syns i formuläret', (await page.$$('.mvrow')).length === 1 && (await page.inputValue('.mvrow [data-m=spot]')) === 'Vassen' && (await page.inputValue('.mvrow [data-m=time]')) !== '');
    check('tappet syns i formuläret', (await page.inputValue('.lostrow [data-l=cause]')) === 'lina' && (await page.inputValue('.lostrow [data-l=species]')) === 'Karp');
    await page.click('#eSave'); await W(900);
    if (await page.$('#viewSheet:not([hidden])')) { check('passvyn visar händelser', (await page.textContent('#viewSheet')).includes('Händelser') && (await page.textContent('#viewSheet')).includes('Tappad fisk')); await page.goBack(); await W(300); }
    check('passkortet visar runs', (await page.textContent('#list')).includes('1 runs, 1 tappade') && !(await page.textContent('#list')).includes('pågår'));
    check('knappen tillbaka till Starta pass', (await page.textContent('#liveBtn')).includes('Starta pass'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Flera swim i samma pass'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false }); page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Gäddsjön'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2025-05-10');
    await page.fill('#e_start', '06:00'); await page.fill('#e_end', '12:00');
    await page.click('#eAddMove'); await W(100); await page.locator('.mvrow').last().locator('[data-m=spot]').fill('Vassen'); await page.locator('.mvrow').last().locator('[data-m=time]').fill('08:00'); await page.locator('.mvrow').last().locator('[data-m=time]').dispatchEvent('change');
    await page.click('#eAddMove'); await W(100); await page.locator('.mvrow').last().locator('[data-m=spot]').fill('Bryggan'); await page.locator('.mvrow').last().locator('[data-m=spot]').dispatchEvent('change'); await W(100);
    const fish = async (time, spot) => { await page.click('#eAddCatch'); await W(100); const r = page.locator('.catchrow').last(); await r.locator('[data-k=species]').fill('Gädda'); await r.locator('[data-k=weight]').fill('3');
      if (time) await r.locator('[data-k=time]').fill(time); if (spot) await r.locator('[data-k=spot]').selectOption(spot); };
    await page.locator('.mvrow').last().locator('[data-mvpin]').click(); await W(400);
    check('nålval för swimmet', (await page.textContent('#posTitle')).includes('Bryggan') && await page.isVisible('#posGps'));
    await page.fill('#posIn', '57.5, 14.5'); await page.click('#posUse'); await page.click('#posSave'); await W(200);
    check('knappen visar att nålen är satt', (await page.locator('.mvrow').last().locator('[data-mvpin]').textContent()).includes('✓'));
    await fish('07:00'); await fish('09:00'); await fish('', 'Bryggan');
    const o = await page.$$eval('.catchrow:first-child [data-k=spot] option', l => l.map(x => x.textContent));
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => document.querySelector('#eMoves').scrollIntoView({ block: 'start' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/swim-form.png' });
      await page.evaluate(() => document.querySelector('.catchrow [data-k=spot]').scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/swim-fisk.png' }); await page.setViewportSize({ width: 1280, height: 900 }); }
    check('swimval på fisken', o.join('|') === 'Efter klockslag: Udden|Udden|Vassen|Bryggan', o);
    await page.click('#eAddLost'); await W(100); await page.locator('.lostrow').last().locator('[data-l=time]').fill('10:00');
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'pass'); await page.click('#list .card:has-text("Gäddsjön")'); await W(400);
    const br = (await idbAll(page, 'passes')).find(x => x.kind === 'swim' && x.name === 'Bryggan');
    check('nålen sparas på swimmet', br && br.lat === 57.5 && br.lon === 14.5 && br.water === 'Gäddsjön', br);
    const v = await page.textContent('#viewSheet');
    check('passvyn visar swimmen', v.includes('Udden → Vassen → Bryggan') && /Udden från 06:00 → Vassen från 08:00 → Bryggan/.test(v), v.slice(0, 300));
    const sp = await page.$$eval('#viewSheet tr[data-cid] td:first-child .sub', l => l.map(e => e.textContent).filter(x => x.startsWith('📍')));
    check('fiskarna i rätt swim', sp.join('|') === '📍 Udden|📍 Vassen|📍 Bryggan', sp);
    await page.goBack(); await W(300);
    check('passkortet visar swimmen', (await page.textContent('#list')).includes('Udden → Vassen → Bryggan'));
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Gäddsjön"] td:first-child'); await W(500);
    const sw = n => page.textContent(`.swim[data-swim="${n}"]`);
    check('statistik per swim', /1 pass · 1 fisk/.test(await sw('Udden')) && /1 pass · 1 fisk/.test(await sw('Vassen')) && /1 pass · 1 fisk/.test(await sw('Bryggan')), [await sw('Udden'), await sw('Vassen')]);
    check('inga timmar utan klockslag på alla flyttar', !(await sw('Udden')).includes(' h när'));
    await page.click('.swim[data-swim="Vassen"] h3'); await W(300);
    check('pass i ett swim man flyttat till', (await page.textContent('.plist')).includes('Udden → Vassen → Bryggan'));
    await page.click('#viewSheet [data-close]'); await W(300);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Gäddsjön")'); await W(400); await page.click('#vEdit'); await W(500);
    check('flyttar finns kvar vid redigering', (await page.$$('.mvrow')).length === 2);
    await page.locator('.mvrow').last().locator('[data-m=time]').fill('11:00'); await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Gäddsjön"] td:first-child'); await W(500);
    check('timmar per swim', /2 h när/.test(await sw('Udden')) && /3 h när/.test(await sw('Vassen')) && /1 h när/.test(await sw('Bryggan')), [await sw('Udden'), await sw('Vassen'), await sw('Bryggan')]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tappade fiskar i passet och statistik'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false }); page.on('dialog', d => d.accept());
    const mk = async (date, fish, lost) => { await nyttPass(page); await page.fill('#e_water', 'Tappsjön'); await page.fill('#e_date', date); await page.fill('#e_target', 'Karp');
      for (const bait of fish) { await page.click('#eAddCatch'); await page.fill('.catchrow:last-child [data-k=species]', 'Karp'); await page.fill('.catchrow:last-child [data-k=bait]', bait); }
      for (const [cause, bait] of lost) { await page.click('#eAddLost'); await W(100); const r = page.locator('.lostrow').last(); await r.locator('[data-l=time]').fill('05:30'); if (cause) await r.locator('[data-l=cause]').selectOption(cause); await r.locator('[data-l=bait]').fill(bait); }
      await page.click('#eSave'); await W(800); if (await page.$('#viewSheet:not([hidden])')) await page.goBack(); await W(300); };
    await mk('2025-06-01', ['Boilie', 'Boilie'], [['krok', 'Boilie'], ['lina', 'Majs']]);
    await mk('2025-06-08', ['Majs'], [['krok', 'Boilie']]);
    await mk('2025-06-15', ['Boilie'], []); // inga tappade loggade: räknas inte
    await tab(page, 'pass'); await page.click('#list .card:has-text("Tappsjön") >> nth=-1'); await W(400);
    const v = await page.textContent('#viewSheet');
    check('passvyn visar tappade med orsak och bete', /Tappad fisk: Kroken släppte, bete Boilie/.test(v) && /Tappad fisk: Linbrott, bete Majs/.test(v) && /2 fisk · 0 runs · 2 tappade|0 fisk · 0 runs · 2 tappade/.test(v), v.match(/Händelser[\s\S]{0,200}/)?.[0]);
    await page.click('#vEdit'); await W(500);
    check('tappade finns kvar vid redigering', (await page.$$('.lostrow')).length === 2);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => document.querySelector('.lostrow').scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/tapp-form.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await page.evaluate(() => document.querySelector('.lostrow').scrollIntoView({ block: 'center' })); await W(200); await page.screenshot({ path: process.env.SHOT + '/tapp-form-dator.png' }); }
    await page.click('.lostrow:last-child [data-lrmf]'); await W(100);
    check('kan ta bort en tappad', (await page.$$('.lostrow')).length === 1);
    await page.click('#editSheet [data-close]'); await W(400); if (await page.$('#viewSheet:not([hidden])')) await page.goBack(); await W(300);
    await tab(page, 'stats'); await W(500);
    const s = await page.textContent('#stats');
    check('andel landade: alla fångster mot alla tapp', /79 %\s*av krokade fiskar landades/.test(s) && /11\s*landade\s*3\s*tappade/.test(s) && /tappade på 2 pass/.test(s), s.match(/Landade och tappade[\s\S]{0,300}/)?.[0]);
    check('per bete', /Boilie\s*3\s*2\s*60 %/.test(s) && /Majs\s*1\s*1\s*50 %/.test(s), s.match(/Landade av krokade[\s\S]{0,120}/)?.[0]);
    check('orsaker', /Kroken släppte\s*2/.test(s) && /Linbrott\s*1/.test(s));
    { const r = page.locator('#stats .landtab tr[data-tip]', { hasText: 'Boilie' }); await r.scrollIntoViewIfNeeded(); await W(200); await r.click(); await W(200);
      const tt = await page.textContent('.tipbox');
      check('tryck på tabellrad visar siffrorna', !(await page.$eval('.tipbox', e => e.hidden)) && tt.includes('Boilie: 3 av 5 krokade fiskar landades'), tt); }
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => [...document.querySelectorAll('#stats h2')].find(h => h.textContent.includes('Landade')).scrollIntoView()); await W(200); await page.screenshot({ path: process.env.SHOT + '/tapp-stat.png' }); await page.setViewportSize({ width: 1280, height: 900 }); await page.evaluate(() => [...document.querySelectorAll('#stats h2')].find(h => h.textContent.includes('Landade')).scrollIntoView()); await W(200); await page.screenshot({ path: process.env.SHOT + '/tapp-stat-dator.png' }); }
    await page.click('[data-lostby=sp]'); await W(300);
    check('byter till art', /Art\s*Landade/.test(await page.textContent('#stats')));
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Tappsjön"] td:first-child'); await W(500);
    check('vattenvyn visar landade och tappade', /57 %\s*av krokade fiskar landades/.test(await page.textContent('#viewSheet')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Spö för spö och is-läge'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { permissions: ['geolocation'], geolocation: { latitude: 57.1, longitude: 14.2, accuracy: 4 } } });
    page.on('dialog', d => d.accept());
    const txt = s => page.textContent(s);
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Kyrkviken'); await page.fill('#lsSpot', 'Udden'); await page.fill('#lsTarget', 'Karp'); await page.fill('#lsRods', '4'); await W(100);
    check('förklaring om spön vid start', (await txt('#lsRodsTxt')).includes('varje spö'));
    await page.click('#lsGo'); await W(400);
    const chips = await page.$$eval('.rodchip:not(.add) b', e => e.map(x => x.textContent));
    check('fyra spön, inte låst till vänster/mitten/höger', chips.join(',') === 'Spö 1,Spö 2,Spö 3,Spö 4', chips);
    await page.click('.rodchip >> nth=0'); await W(200);
    await page.fill('#reName', 'Vänster'); await page.fill('#reWraps', '14'); await page.fill('#reMark', 'Eken'); await page.fill('#reBait', 'Tigernöt'); await page.fill('#reRig', 'Ronnie rig'); await page.click('#reOk'); await W(300);
    check('spöt visar bete och wraps', (await txt('.rodchip >> nth=0')).includes('Vänster') && (await txt('.rodchip >> nth=0')).includes('Tigernöt') && (await txt('.rodchip >> nth=0')).includes('14 wraps'));
    await page.click('[data-ev=run]'); await W(200);
    check('välj spö efter run', (await page.$$('[data-rodpick]')).length === 5 && (await txt('.livefish')).includes('vilket spö'));
    await page.click('[data-rodpick] >> nth=0'); await W(300);
    check('run kopplas till spöt', /1\s*runs/.test(await txt('.livecnt')) && (await txt('.livelog')).includes('Run · Vänster'));
    await page.click('[data-ev=fish]'); await W(200); await page.click('[data-rodpick] >> nth=0'); await W(300);
    await page.fill('#lfW', '15'); await page.click('#lfDone'); await W(300);
    check('fisken får spöt i loggen', (await txt('.livelog')).includes('Fisk · Vänster: Karp 15 kg'));
    await page.click('.rodchip >> nth=0'); await W(200); await page.fill('#reBait', 'Scopex'); await page.click('#reOk'); await W(300);
    check('betesbyte efter fisk loggas som utlägg', (await txt('.livelog')).includes('Utlägg') && (await txt('.livelog')).includes('Scopex'));
    await page.click('[data-ev=run]'); await W(200); await page.click('#rpCancel'); await W(200);
    check('avbryt spöval loggar inget', /1\s*runs/.test(await txt('.livecnt')));
    await page.click('#liveEnd'); await W(600);
    check('formuläret har spön', (await page.$$('.rodf')).length === 4 && (await page.$$('.rodf >> nth=0 >> .rsetf')).length === 2);
    const rodId = await page.$eval('.rodf', e => e.dataset.rod);
    check('fisken kopplad till spöt med wraps och bete', (await page.inputValue('.catchrow [data-k=rod]')) === rodId && (await page.inputValue('.catchrow [data-k=wraps]')) === '14' && (await page.inputValue('.catchrow [data-k=bait]')) === 'Tigernöt');
    await page.click('#eSave'); await W(900);
    await page.click('#list .card >> nth=0'); await W(500);
    { const v = await txt('#viewSheet'); check('passvyn visar spöna', v.includes('Spön') && v.includes('Vänster') && v.includes('Scopex') && v.includes('🎣 Vänster · Ronnie rig'), v.slice(0, 600)); await page.goBack(); await W(300); }
    await tab(page, 'stats'); await W(400);
    check('statistik per bete', (await txt('#stats')).includes('Spön och utlägg') && (await txt('.rodtab')).includes('Tigernöt'));
    await page.click('[data-rodby=rig]'); await W(200);
    check('statistik per rigg', (await txt('.rodtab')).includes('Ronnie rig'));
    await page.click('[data-rodby=dist]'); await W(200);
    check('statistik per avstånd', (await txt('.rodtab')).includes('Udden · 14 wraps mot Eken'));
    // Is-läge: ett spö, positionen tas från telefonen
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Isviken'); await page.selectOption('#lsMode', 'is'); await page.fill('#lsRods', '1'); await page.click('#lsGo'); await W(400);
    check('hål i is-läget', (await txt('.rodchip >> nth=0')).includes('Hål 1'));
    await page.click('[data-ev=fish]'); await W(1200);
    check('ett spö väljs automatiskt', !(await page.$('[data-rodpick]')) && !!(await page.$('#lfW')));
    await page.click('#lfDone'); await W(300);
    check('fiskens position från telefonen', (await txt('.livelog')).includes('Hål 1') && (await txt('.livelog')).includes('📍'));
    await page.click('#liveEnd'); await W(600);
    check('is-läget i formuläret', !!(await page.$('#eForm[data-ft=is] .ftype [data-ft=is][aria-pressed=true]')) && (await page.isVisible('[data-cgps]')) && (await txt('.catchrow [data-posinfo]')).includes('±4 m'));
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    // Som förra gången i formuläret
    await tab(page, 'pass'); await nyttPass(page); await W(300);
    await page.fill('#e_water', 'Kyrkviken'); await page.dispatchEvent('#e_water', 'change'); await page.fill('#e_spot', 'Udden'); await page.dispatchEvent('#e_spot', 'change'); await W(200);
    await page.click('#eLastRods'); await W(200);
    check('som förra gången hämtar spöna', (await page.$$('.rodf')).length === 4 && (await page.inputValue('.rodf >> nth=0 >> [data-sk=bait]')) === 'Scopex', [(await page.$$('.rodf')).length, await page.evaluate(() => document.querySelector('#rodsBox').innerHTML.slice(0, 300)), page.errors]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Export till Excel och påminnelse om säkerhetskopia'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'idag'); await W(400);
    check('påminnelse om säkerhetskopia', (await page.textContent('#idag')).includes('Dags för säkerhetskopia'));
    await page.click('#bkLater'); await W(300);
    check('påminn om en vecka döljer rutan', !(await page.textContent('#idag')).includes('Dags för säkerhetskopia'));
    await page.evaluate(() => localStorage.removeItem('fd_backupsnooze'));
    await tab(page, 'sync'); await W(300);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exportCsv')]);
    const csv = fs.readFileSync(await dl.path(), 'utf8');
    const lines = csv.replace(/^﻿/, '').trim().split('\r\n');
    check('csv har rubrikrad med semikolon', lines[0].startsWith('Datum;Slutdatum;Start;Slut;Vattendrag;Swim'), lines[0].slice(0, 80));
    check('csv börjar med BOM för Excel', csv.charCodeAt(0) === 0xfeff);
    const fishRows = lines.slice(1).filter(l => /Gädda|Abborre|Karp|Mört|Braxen/.test(l));
    check('en rad per fisk med decimalkomma', fishRows.length > 0 && fishRows.some(l => /;\d+,\d+;/.test(l)), fishRows[0]);
    check('rekordlistans poster är inte med', !csv.includes('Rekordsjön'));
    await tab(page, 'idag'); await W(300);
    check('påminnelsen försvinner efter export', !(await page.textContent('#idag')).includes('Dags för säkerhetskopia'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Sällskap och fångstman'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Barnsjön'); await page.fill('#e_date', '2026-06-01');
    await page.fill('#e_company', 'Ellen ,  Hugo');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '30'); await page.fill('.catchrow [data-k=angler]', 'Ellen');
    await page.click('#eAddCatch'); await page.fill('.catchrow >> nth=1 >> [data-k=species]', 'Karp'); await page.fill('.catchrow >> nth=1 >> [data-k=weight]', '10');
    await page.click('#eAddCatch'); await page.fill('.catchrow >> nth=2 >> [data-k=species]', 'Karp'); await page.fill('.catchrow >> nth=2 >> [data-k=angler]', 'Ellen');
    await page.setInputFiles('.catchrow >> nth=2 >> [data-photo-in]', { name: 'e.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('.catchrow >> nth=2 >> .cph');
    await page.click('#eSave'); await W(900);
    await page.click('#list .card:has-text("Barnsjön")'); await W(500);
    const v = await page.textContent('#viewSheet');
    check('sällskapet visas i passet', v.includes('Med Ellen, Hugo'), v.slice(0, 300));
    check('fångstmannen visas på fisken', v.includes('Fångad av Ellen'));
    await page.goBack(); await W(300);
    await tab(page, 'rekord'); await W(400);
    const pb = await page.textContent('#pbTable');
    check('andras fiskar räknas inte som personligt rekord', pb.includes('10 kg') && !pb.includes('30 kg'), pb.slice(0, 200));
    await tab(page, 'stats'); await W(300);
    if (await page.$('#yrPlay')) { await page.click('#yrPlay'); await W(400); let t = '';
      for (let i = 0; i < 12 && !t.includes('inte bara ensam'); i++) { t = await page.textContent('#yrStory'); if (!t.includes('inte bara ensam')) { await page.click('.ys-next'); await W(250); } }
      check('wrapped: sällskapet visas', t.includes('Du fiskade inte bara ensam') && t.includes('1 av 1 pass med sällskap') && t.includes('Hugo') && t.includes('1 pass tillsammans'), t.slice(0, 300));
      check('wrapped: andras fiskar', t.includes('Ellen: 2 fiskar') && t.includes('Största Karp 30 kg'));
      check('wrapped: bild på andras fisk även utan vikt', (await page.$$('#yrStory .ys-ang img')).length === 1);
      await page.keyboard.press('Escape'); await W(200); }
    else check('wrapped-knapp finns', false);
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Barnsjön'); await page.fill('#lsCompany', 'Ellen'); await page.click('#lsGo'); await W(400);
    await page.click('[data-ev=fish]'); await W(300);
    check('välj fångstman i live-läget', (await page.$$('[data-lfang]')).length === 2);
    await page.click('[data-lfang="Ellen"]'); await W(300);
    check('fångstman vald', !!(await page.$('[data-lfang="Ellen"].primary')));
    await page.click('#lfDone'); await page.click('#liveEnd'); await W(600);
    check('fångstmannen följer med till formuläret', (await page.inputValue('.catchrow [data-k=angler]')) === 'Ellen' && (await page.textContent('#e_companyBox .pchips')) .includes('Ellen'));
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await nyttPass(page); await W(300); if (await page.isVisible('#eMore')) await page.click('#eMore');
    check('snabbknappar för sällskap', !!(await page.$('#e_companyBox [data-padd="Ellen"]')) && !!(await page.$('#e_companyBox [data-padd="Hugo"]')));
    await page.click('#e_companyBox [data-padd="Ellen"]'); await page.click('#e_companyBox [data-padd="Hugo"]');
    await page.fill('#e_company', 'Sara,'); await W(100);
    check('flera i sällskapet', (await page.$$('#e_companyBox .pchip')).length === 3 && (await page.inputValue('#e_company')) === '');
    await page.click('#e_companyBox [data-prm="0"]');
    check('ta bort ur sällskapet', (await page.textContent('#e_companyBox .pchips')) === 'Hugo✕Sara✕', await page.textContent('#e_companyBox .pchips'));
    await page.fill('#e_water', 'Barnsjön'); await page.fill('#e_date', '2026-06-02'); await page.click('#eSave'); await W(900);
    check('sällskapet sparas', (await idbAll(page, 'passes')).some(x => x.date === '2026-06-02' && x.company === 'Hugo, Sara'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Filtrera pass efter fångst'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.evaluate(async () => { const now = new Date().toISOString();
      await put('passes', { id: 'tbarn', date: '2026-07-01', water: 'Barnsjön', catches: [{ id: 'c1', species: 'Karp', weight: 5, angler: 'Ellen' }], updatedAt: now });
      await put('passes', { id: 'tnoll', date: '2026-07-02', water: 'Nollsjön', catches: [], updatedAt: now });
      all = await getAll('passes'); refresh(); render(); });
    await tab(page, 'pass'); await W(300);
    const P0 = (await idbAll(page, 'passes')).filter(p => !p.deleted && !p.kind), P = P0.filter(p => !p.pbOnly);
    const ph = c => (c.photos && c.photos.length) || c.photoId;
    const own = p => (p.catches || []).some(c => c.species && !c.angler), nph = p => (p.catches || []).some(c => c.species && !ph(c));
    const n = async v => { await page.selectOption('#fcatch', v); await W(250); return (await page.$$('#list .card')).length; };
    check('alla pass utan filter', await n('') === P0.length);
    check('pass med fångst', await n('yes') === P.filter(own).length, P.filter(own).length);
    const blank = await page.$$eval('#list .card h3', e => e.map(x => x.textContent));
    check('blankpass räknar inte bara andras fisk', await n('no') === P.length - P.filter(own).length && (await page.textContent('#list')).includes('Barnsjön') && (await page.textContent('#list')).includes('Nollsjön') && !blank.some(t => t.includes('Barnsjön')));
    check('fångst utan bild', await n('nophoto') === P.filter(nph).length && (await page.textContent('#list')).includes('Barnsjön'), P.filter(nph).length);
    check('antal i notisen', (await page.textContent('#fcNote')).includes(`${P.filter(nph).length} pass där minst en fisk saknar bild`));
    await page.click('#fcClear'); await W(250);
    check('Visa alla pass tar bort filtret', (await page.$$('#list .card')).length === P0.length && (await page.inputValue('#fcatch')) === '' && !(await page.textContent('#fcNote')));
    await page.selectOption('#fspecies', 'Karp'); await W(250);
    const noKarp = P.filter(p => !(p.catches || []).some(c => c.species === 'Karp' && !c.angler)).length;
    check('blankpass med art', await n('no') === noKarp, noKarp);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Etiketter på fisk'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Åsjön'); await page.fill('#e_date', '2026-05-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Piggvar');
    await page.fill('.catchrow [data-tagin]', 'stationär'); await page.press('.catchrow [data-tagin]', 'Enter'); await W(150);
    check('etikett blir en lapp', (await page.textContent('.catchrow .tagbox .pchips')).includes('stationär') && (await page.inputValue('.catchrow [data-tagin]')) === '');
    check('fokus kvar i etikettfältet', await page.evaluate(() => document.activeElement?.matches('[data-tagin]')));
    await page.click('#eAddCatch'); await page.fill('.catchrow >> nth=1 >> [data-k=species]', 'Piggvar');
    await page.fill('.catchrow >> nth=1 >> [data-tagin]', 'Stationär,'); await W(150);
    await page.click('#eAddCatch'); await page.fill('.catchrow >> nth=2 >> [data-k=species]', 'Öring');
    await page.fill('.catchrow >> nth=2 >> [data-tagin]', 'Vandrande');
    await page.click('#eSave'); await W(900);
    const P = (await idbAll(page, 'passes')).find(x => x.water === 'Åsjön');
    check('etiketterna sparas (även text kvar i fältet)', JSON.stringify(P.catches.map(c => c.tags)) === JSON.stringify([['stationär'], ['Stationär'], ['Vandrande']]), JSON.stringify(P.catches.map(c => c.tags)));
    if (!(await page.$('#viewSheet:not([hidden])'))) { await page.click('#list .card:has-text("Åsjön")'); await W(500); }
    check('etiketter visas i passvyn', (await page.$$('#viewSheet .ctag')).length === 3);
    await page.goBack(); await W(300);
    await nyttPass(page); await page.fill('#e_water', 'Tomsjön'); await page.fill('#e_date', '2026-05-02');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Piggvar');
    check('snabbknapp för tidigare etikett', !!(await page.$('.catchrow [data-tadd]')));
    await page.click('#eSave'); await W(900); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'pass'); await W(200);
    check('etikettfilter i passlistan', await page.isVisible('#ftag'));
    await page.selectOption('#ftag', 'Vandrande'); await W(300);
    const cards = await page.$$eval('#list .card', els => els.map(e => e.textContent));
    check('passlistan filtreras på etikett', cards.length === 1 && cards[0].includes('Åsjön'), cards.length);
    await page.selectOption('#ftag', ''); await W(200);
    await tab(page, 'stats'); await W(300);
    const opt = await page.$$eval('#stag option', o => o.map(x => x.value));
    check('stora och små bokstäver räknas som en etikett', opt.filter(v => v.toLowerCase() === 'stationär').length === 1, opt);
    await page.selectOption('#stag', opt.find(v => v.toLowerCase() === 'stationär')); await W(400);
    const st = await page.textContent('#stats');
    check('statistiken filtreras på etikett', st.includes('Bara fiskar med etiketten') && /\d+ fiskar utan etiketten/.test(st), st.slice(0, 300));
    await page.click('#tgClear'); await W(300);
    check('visa alla fiskar', !(await page.textContent('#stats')).includes('Bara fiskar med etiketten'));
    const csv = await page.evaluate(() => csvRows());
    const ci = csv[0].indexOf('Etiketter');
    check('CSV har kolumnen Etiketter', ci > 0 && csv.some(r => r[ci] === 'Vandrande'));
    await page.selectOption('#stag', '__m'); await W(400);
    await page.check('.bitem input >> nth=0'); await page.fill('#tcName', 'Stationär'); await page.click('#tcGo'); await W(600);
    const P2 = (await idbAll(page, 'passes')).find(x => x.water === 'Åsjön');
    check('byt namn på etikett', P2.catches[0].tags[0] === 'Stationär' && P2.catches[1].tags[0] === 'Stationär');
    await page.click('#viewSheet [data-close]'); await W(300);
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Ytterån'); await page.click('#lsGo'); await W(400);
    check('Starta fungerar direkt efter vattennamnet', !!(await page.$('#liveSheet:not([hidden])')));
    await page.click('[data-ev=fish]'); await W(300);
    check('etikettknappar i live-läget', (await page.$$('[data-lftag]')).length === 2);
    await page.click('[data-lftag="Vandrande"]'); await W(300);
    check('etikett vald i live', !!(await page.$('[data-lftag="Vandrande"].primary')));
    await page.fill('#lfTagNew', 'Blank'); await page.press('#lfTagNew', 'Enter'); await W(300);
    check('ny etikett i live', !!(await page.$('[data-lftag="Blank"].primary')));
    await page.click('#lfDone'); await page.click('#liveEnd'); await W(600);
    const chips = await page.textContent('.catchrow .tagbox .pchips');
    check('etiketterna följer med till formuläret', chips.includes('Vandrande') && chips.includes('Blank'), chips);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tacklebox med riggar'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await tab(page, 'tackle'); await W(300); await page.click('[data-tack=rigg]'); await W(200);
    check('tom tacklebox', (await page.textContent('#tackle')).includes('Tackleboxen är tom'));
    await page.click('#rigNew'); await page.fill('#rgName', 'Ronnie rig'); await page.fill('#rgHook', 'Curve Shank 6'); await page.fill('#rgLink', '20 cm stiff'); await page.fill('#rgLead', '3 oz'); await page.click('#rgSave'); await W(400);
    check('riggen sparas med recept', (await page.textContent('#tackle')).includes('Krok: Curve Shank 6') && (await page.textContent('#tackle')).includes('Sänke: 3 oz'));
    await page.click('#rigNew'); await page.fill('#rgName', 'ronnie RIG'); await page.click('#rgSave'); await W(300);
    check('samma namn två gånger stoppas', (await page.$$('.rigcard')).length === 1);
    await page.click('#rgCancel');
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Riggsjön'); await page.fill('#lsRods', '2'); await page.click('#lsGo'); await W(400);
    await page.click('.rodchip >> nth=0'); await W(200);
    check('riggen föreslås', (await page.$$eval('#rigList option', o => o.map(x => x.value))).includes('Ronnie rig'));
    await page.fill('#reRig', 'Ronnie rig'); await page.dispatchEvent('#reRig', 'input'); await W(100);
    check('receptet visas när riggen väljs', (await page.textContent('#reRec')).includes('Curve Shank 6'));
    await page.click('#reOk'); await W(300);
    await page.click('[data-ev=run]'); await W(200); await page.click('[data-rodpick] >> nth=0'); await W(300);
    await page.click('#liveEnd'); await W(600); await page.click('#eSave'); await W(900);
    await tab(page, 'tackle'); await W(300); await page.click('[data-tack=rigg]'); await W(200);
    check('riggens statistik', (await page.textContent('.rigcard')).includes('1 pass · 1 runs'));
    await page.click('[data-rigdel]'); await W(300);
    check('riggen kan tas bort', (await page.textContent('#tackle')).includes('Tackleboxen är tom'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tacklebox med beten i kategorier'(b, base) {
    const drive = createDrive();
    const { ctx, page } = await newApp(b, base, drive, { import: false, viewport: { width: 390, height: 844 } });
    const ask = []; page.on('dialog', d => { ask.push(d.message()); d.accept(); });
    await page.evaluate(async () => {
      const mk = (id, date, catches) => ({ id, date, water: 'Betessjön', photos: [], catches, updatedAt: '2026-01-01T00:00:00Z' });
      const L = [mk('tb1', '2026-06-01', [{ id: 'c1', species: 'Karp', weight: 12.4, bait: 'Tigernöt' }, { id: 'c2', species: 'Karp', weight: 9, bait: 'tigernöt' }, { id: 'c3', species: 'Karp', weight: 15, bait: 'Tigernöt', angler: 'Kalle' }]), mk('tb2', '2026-06-08', [{ id: 'c4', species: 'Karp', weight: 8, bait: 'Rosa popup' }, { id: 'c5', species: 'Sutare', weight: 3, bait: 'Fodermajs' }])];
      for (const p of L) await put('passes', p); all = all.filter(x => !x.sample).concat(L); refresh();
    });
    await tab(page, 'tackle'); await W(200);
    const txt = s => page.textContent(s), up = async () => { await page.click('#tbBack'); await W(200); }, open = async (c, sub) => { await page.click(`.tbtile[data-cat=${c}]`); await W(200); if (sub) { await page.click(`[data-subsel=${sub}]`); await W(150); } };
    check('huvudmenyerna', (await page.$$eval('[data-tack]', L => L.map(x => x.textContent).join())) === 'Mete,Spinn,Övrigt,Riggar');
    await page.click('#tbLoose'); await W(200);
    check('dagbokens beten visas som inte sorterade', /Fodermajs/.test(await txt('.tbloose')) && /Tigernöt/.test(await txt('.tbloose')) && !!(await page.$('[data-pick]')));
    check('alla färdiga kategorier går att välja innan de lagts till', await page.$$eval('#tbMoveTo option', L => { const v = L.map(x => x.value); return ['bcat-flugor', 'bcat-flugor-nymfer', 'bcat-jerkbaits', 'bcat-partiklar'].every(x => v.includes(x)) && !L[0].value; }));
    await up();
    const rdy = {}; for (const m of ['spinn', 'ovrigt', 'mete']) { await page.click(`[data-tack=${m}]`); await W(100); rdy[m] = await txt('.tbready'); }
    check('färdiga kategorier ligger i rätt huvudmeny', /Partiklar/.test(rdy.mete) && !/Skeddrag/.test(rdy.mete) && /Skeddrag.*Genomlöpare/.test(rdy.spinn) && !/Boilies/.test(rdy.spinn) && /Flugor/.test(rdy.ovrigt), rdy);
    await page.click('[data-ready=boilies]'); await W(300); await page.click('.tbmore summary'); await page.click('[data-ready=partiklar]'); await W(300);
    await open('bcat-boilies'); check('Boilies får undergruppen Popups', /Popups/.test(await txt('.tbsubs')));
    await page.evaluate(() => { all.find(x => x.id === 'bcat-boilies-bottenboilies').name = 'Bottenboilies'; renderTackle(); });
    check('gamla Bottenboilies visas som Boilies', /Boilies/.test(await txt('.tbsubs')) && !/Bottenboilies/.test(await txt('#tbBody')), await txt('.tbsubs'));
    await page.goBack(); await W(300);
    check('bakåtknappen går till rutorna', !!(await page.$('.tbtile')) && await page.evaluate(() => ui.tab) === 'tackle');
    await page.click('#tbLoose'); await W(200);
    check('kategorierna är grupperade efter huvudmeny i listan', (await page.$$eval('#tbMoveTo optgroup', L => L.map(x => x.label).join())) === 'Mete,Spinn,Övrigt');
    await page.check('[data-pick="tigernöt"]'); await page.check('[data-pick=fodermajs]'); await page.selectOption('#tbMoveTo', 'bcat-partiklar'); await page.click('#tbMoveGo'); await W(300);
    check('flyttade beten försvinner ur Inte sorterade', !/Tigernöt/.test(await txt('.tbloose')) && /Rosa popup/.test(await txt('.tbloose')));
    await up(); await open('bcat-partiklar'); const part = await txt('#tbBody');
    check('flera beten flyttas på en gång', /Tigernöt/.test(part) && /Fodermajs/.test(part), part);
    check('bara egna fiskar räknas', /2 beten · 3 fiskar/.test(part) && /2 fiskar, störst 12,4 kg/.test(part), part);
    await up(); await page.click('#tbLoose'); await W(200);
    await page.click('.tbloose .tbname'); await W(200); await page.click('#bvEdit'); await W(150);
    await page.selectOption('#btCat', 'bcat-boilies-popups'); await page.setInputFiles('#tbFile', { name: 'a.png', mimeType: 'image/png', buffer: PNG }); await W(400); await page.click('#rgSave'); await W(600);
    check('betets sida uppdateras efter ändring', /Boilies › Popups/.test(await txt('#baitView')) && !!(await page.$('#baitView img[data-photo][src^=blob]')));
    await page.click('#viewSheet [data-close]'); await W(400);
    { const r = await page.evaluate(async () => { await saveRec({ id: 'flu1', kind: 'bait', name: 'Sunray Shadow' }); ui.tack = 'spinn'; ui.tackCat = ''; ui.tackTo = ''; renderTackle(); return !!all.find(x => x.id === 'bcat-flugor'); });
      await page.click('#tbLoose'); await W(200); const g = await page.$$eval('#tbMoveTo optgroup', L => L.map(x => x.label).join());
      await page.check('[data-pick="sunray shadow"]'); await page.click('#tbMoveGo'); await W(150); const kvar = !!(await page.$('[data-pick="sunray shadow"]'));
      await page.selectOption('#tbMoveTo', 'bcat-flugor-streamers'); await page.click('#tbMoveGo'); await W(300);
      const e = await page.evaluate(() => [all.find(x => x.id === 'flu1').cat, bcats().by.has('bcat-flugor'), bcats().parentOf(bcats().by.get('bcat-flugor-streamers')).id].join());
      check('menyn man står i ligger först i listan', g === 'Spinn,Mete,Övrigt', g); check('inget flyttas utan vald kategori', kvar);
      check('en färdig kategori skapas när den väljs', !r && e === 'bcat-flugor-streamers,true,bcat-flugor', e);
      await page.evaluate(async () => { await tbKill(['flu1', 'bcat-flugor', 'bcat-flugor-torrflugor', 'bcat-flugor-nymfer', 'bcat-flugor-streamers']); ui.tack = 'mete'; ui.tackCat = ''; renderTackle(); }); await W(200); }
    check('när allt är sorterat visas rutorna', !!(await page.$('.tbtile')) && !(await page.$('#tbLoose')));
    await open('bcat-boilies');
    check('bete med bild i undergrupp', !!(await page.$('[data-sub=bcat-boilies-popups] img[data-photo][src^=blob]')) && /Rosa popup/.test(await txt('[data-sub=bcat-boilies-popups]')));
    await page.click('[data-sub=bcat-boilies-popups] [data-tbph]'); await W(200); check('bilden öppnas stor', !!(await page.$('.phbox #pbImg[src]'))); await page.click('#pbClose'); await W(200);
    await page.click('[data-subsel=bcat-boilies-popups]'); await W(150); check('+ Bete lägger i den valda undergruppen', await page.getAttribute('[data-badd]', 'data-badd') === 'bcat-boilies-popups');
    await up(); await page.click('#btNew'); await page.fill('#btName', 'Paranöt'); await page.selectOption('#btCat', 'bcat-partiklar'); await page.click('[data-ic=not]'); await page.click('#rgSave'); await W(300);
    check('nytt bete räknas i rutan', /3 beten/.test(await txt('[data-cat=bcat-partiklar]')));
    check('nya betet föreslås i betesfälten', (await page.$$eval('#baitAll option', o => o.map(x => x.value))).includes('Paranöt'));
    await page.click('#btNew'); await page.fill('#btName', 'paraNÖT'); await page.click('#rgSave'); await W(200);
    check('samma bete två gånger stoppas', !!(await page.$('#tbDlg[open]'))); await page.click('#rgCancel');
    await page.click('.tbmore summary'); await page.click('#bcNew'); await page.fill('#bcatName', 'Trolling'); await page.selectOption('#bcatMenu', 'spinn'); await page.click('#rgSave'); await W(300);
    check('egen kategori hamnar i vald huvudmeny', /Trolling/.test(await txt('.tbtiles')) && await page.getAttribute('[data-tack=spinn]', 'aria-pressed') === 'true');
    { const r = await page.evaluate(async () => { const f = () => [...new DOMParser().parseFromString('<select>' + bcatOptions(bcats(), '', 'mete') + '</select>', 'text/html').querySelectorAll('option')].map(o => o.textContent + '=' + o.value);
        await saveRec({ id: 'bcat-pellets', kind: 'bcat', name: 'Pellets', icon: 'pellets' }); const a = f().includes('– Hundfoder=bcat-pellets-hundfoder'); await bcatEnsure('bcat-pellets-hundfoder'); const T = bcats(), b = T.subs('bcat-pellets').map(x => x.name + x.icon).join();
        await tbKill(['bcat-pellets-hundfoder']); const c = f().some(x => /Hundfoder/.test(x)); await tbKill(['bcat-pellets']); return [a, b, c]; });
      check('ny färdig undergrupp går att välja i en kategori som redan finns', r[0] && r[1] === 'Hundfoderhundfoder' && !r[2], r); }
    await page.evaluate(() => { ui.tack = 'spinn'; ui.tackCat = ''; renderTackle(); }); await page.evaluate(() => { document.querySelector('.tbmore').open = true; }); await page.click('#bcNew'); await page.fill('#bcatName', 'Popper');
    { const o = await page.$$eval('#bcatPar optgroup', L => L.map(g => g.label + ':' + [...g.children].map(x => x.textContent).join())), r = await page.evaluate(() => bcats().by.has('bcat-ytbeten'));
      check('egen kategori kan ligga under alla kategorier', /^Spinn:.*Skeddrag.*Ytbeten/.test(o[0]) && /Partiklar/.test(o[1]) && /Flugor/.test(o[2]) && !/Popups|Nymfer/.test(o.join()), o);
      await page.selectOption('#bcatPar', 'bcat-ytbeten'); await page.click('#rgSave'); await W(300);
      check('huvudkategorin skapas när undergruppen sparas', !r && await page.evaluate(() => { const T = bcats(); return T.subs('bcat-ytbeten').map(x => x.name).join() === 'Popper'; }));
      await page.evaluate(async () => { await tbKill(['bcat-ytbeten', ...bcats().subs('bcat-ytbeten').map(x => x.id)]); renderTackle(); }); }
    await page.click('[data-tack=mete]'); await open('bcat-partiklar'); await page.click('[data-csub]'); await page.fill('#bcatName', 'Egen sort'); check('undergrupper har ingen egen huvudmeny', !(await page.isVisible('#bcatMenu'))); await page.click('#rgSave'); await W(300);
    check('egen undergrupp', /Egen sort/.test(await txt('.tbsubs')));
    await page.click('#tbAll'); await W(200);
    check('alla fångster i kategorin', (await page.$$('#baitView .frow2[data-c]')).length === 4 && /3 fiskar/.test(await txt('#baitView .tbct')));
    await page.goBack(); await W(300);
    await page.evaluate(async () => { const p = { id: 'tb3', date: '2026-06-10', water: 'Blanksjön', bait: 'tigernöt', photos: [], catches: [], updatedAt: '2026-01-01T00:00:00Z' }, m = { id: 'tbm', kind: 'mask', date: '2026-05-30', water: 'Betessjön', items: [{ id: 'i1', bait: 'Tigernöt', amount: 2, unit: 'kg' }], photos: [], updatedAt: '2026-01-01T00:00:00Z' }; for (const x of [p, m]) { await put('passes', x); all = all.concat(x); } refresh(); renderTackle(); });
    await page.click('.tbname:has-text("Tigernöt")'); await W(200);
    const bv = await txt('#baitView');
    check('betets fångster, pass utan fisk och mäskningar', (await page.$$('#baitView .frow2[data-c]')).length === 3 && /fångad av Kalle/.test(bv) && /2 fiskar/.test(bv) && /Blanksjön/.test(bv) && !!(await page.$('#baitView [data-m=tbm]')), bv);
    check('tyngst först', /15/.test(await txt('#baitView .frow2')));
    await page.click('[data-bs=d]'); await W(150); check('sorteringen byts utan nytt steg bakåt', await page.getAttribute('[data-bs=d]', 'aria-pressed') === 'true');
    await page.click('#baitView [data-c=c1]'); await W(300);
    check('fångsten öppnar passet med fisken markerad', !!(await page.$('#viewSheet tr[data-cid=c1].hlrow')));
    await page.goBack(); await W(300); check('bakåt från passet till betet', !!(await page.$('#baitView')) && await page.getAttribute('[data-bs=d]', 'aria-pressed') === 'true');
    await page.click('#baitView [data-p=tb3]'); await W(300); check('pass utan fisk öppnas', /Blanksjön/.test(await txt('#viewSheet h2'))); await page.goBack(); await W(300);
    await page.click('#baitView [data-m=tbm]'); await W(300); check('mäskningen öppnas', !(await page.$('#baitView')) && await page.isVisible('#viewSheet')); await page.goBack(); await W(300);
    await page.click('#bvEdit'); await W(150); await page.fill('#btName', 'Tigernötter'); await page.click('#rgSave'); await W(600);
    check('sidan följer med när betet byter namn', (await txt('#baitView h2')) === 'Tigernötter' && (await page.$$('#baitView .frow2[data-c]')).length === 3);
    await page.goBack(); await W(300); check('bakåt från betet till kategorin', !(await page.isVisible('#viewSheet')) && /Partiklar/.test(await txt('.tbcath')));
    check('namnbyte frågar och ändrar i dagboken', ask.some(x => /även i dagboken/.test(x)) && await page.evaluate(() => passes.find(p => p.id === 'tb1').catches.every(c => c.bait === 'Tigernötter')), ask);
    await page.evaluate(async () => { await renameBaits(new Set(['tigernötter', 'paranöt']), 'Nötter'); await mergeBaitRecs(new Set(['tigernötter', 'paranöt']), 'Nötter'); renderTackle(); });
    const mr = await page.evaluate(() => baitRecs().map(r => [r.name, r.cat, r.icon]));
    check('Städa beten slår ihop även i tackleboxen', mr.length === 3 && mr.some(r => r[0] === 'Nötter' && r[1] === 'bcat-partiklar' && r[2] === 'not'), mr);
    await page.click('[data-tack=rigg]'); await page.click('#rigNew'); await page.fill('#rgName', 'Ronnie rig'); await page.setInputFiles('#tbFile', { name: 'r.png', mimeType: 'image/png', buffer: PNG }); await W(400); await page.click('#rgSave'); await W(400);
    check('rigg med bild', !!(await page.$('.rigcard img[src^=blob]')));
    await page.click('[data-rigedit]'); await W(150); await page.fill('#rgHook', 'Nr 6'); await page.click('#rgSave'); await W(400);
    check('bilden är kvar när riggen ändras', !!(await page.$('.rigcard img[src^=blob]')) && /Nr 6/.test(await txt('.rigcard')));
    const ids = await page.evaluate(() => all.filter(x => !x.deleted && x.photos && ['bait', 'settings'].includes(x.kind)).flatMap(x => x.photos));
    check('bilderna räknas som använda (synk och säkerhetskopia)', ids.length === 2 && await page.evaluate(async L => { const k = await getKeys('photos'); return L.every(i => k.includes(i)) && all.flatMap(x => x.deleted ? [] : blobIds(x)).filter(i => L.includes(i)).length === 2; }, ids), ids);
    await page.click('[data-tack=mete]'); await W(150); await open('bcat-boilies'); await page.click('.tbacts [data-cedit]'); await W(150); await page.click('#tbDel'); await W(500);
    check('borttagen kategori: betena blir osorterade', !(await page.$('[data-cat=bcat-boilies]')) && /1 bete är inte sorterat/.test(await txt('#tbLoose')) && await page.evaluate(() => !NAV[NI].c));
    await page.fill('#tbQ', 'foder').catch(() => {}); await page.reload(); await W(500); await tab(page, 'tackle'); await W(200); await page.click('[data-tack=spinn]'); await W(100); check('huvudmenyn är sparad', /Trolling/.test(await txt('.tbtiles'))); await page.click('[data-tack=mete]'); await W(100); await open('bcat-partiklar');
    check('allt finns kvar efter omstart', /Fodermajs/.test(await txt('#tbBody')) && (await page.evaluate(() => baitRecs().length)) === 3);
    check('ingen sidledsrullning i mobil', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Mål för året efter årsskiftet'(b, base) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    await ctx.clock.install({ time: new Date('2027-01-03T10:00:00') });
    await setup(ctx, createDrive(), {});
    const page = await ctx.newPage(); page.errors = []; if (process.env.DBG) page.on('console', m => console.log('KONSOL', m.text())); page.on('pageerror', e => page.errors.push(e.message));
    await page.goto(base + '/index.html'); await W(400);
    if (await page.$('#welcome[open]')) await page.click('#wClose');
    await tab(page, 'sync'); await page.setInputFiles('#importFile', FIX); await W(900);
    await page.reload(); await W(500); if (await page.$('#welcome[open]')) { await page.click('#wClose'); await page.reload(); await W(500); }
    await W(1200);
    check('rutan för årets mål visas i januari', !!(await page.$('#mqDlg[open]')) && (await page.textContent('#mqBody')).includes('Mål för 2027'));
    await page.click('#glCancel'); await W(300); await tab(page, 'idag'); await W(300);
    check('ruta Nytt år, nya mål? på Idag i januari', (await page.textContent('#goalBan')).includes('Nytt år, nya mål?'));
    await page.click('#goalNy'); await W(300);
    await page.fill('#glPass', '2'); await page.fill('#glFish', '5');
    await page.click('#glAddRule'); await page.fill('.glrule [data-r=sp]', 'Karp'); await page.fill('.glrule [data-r=kg]', '20');
    check('förhandsvisning av fångstmålet', (await page.textContent('.glrule [data-rprev]')).startsWith('En karp över 20 kg'), await page.textContent('.glrule [data-rprev]'));
    await page.fill('[data-gt]', 'Fiska ett nytt vatten'); await page.click('#glSave'); await W(500);
    await tab(page, 'idag'); await W(400);
    const g = await page.textContent('.goalcard');
    check('målen visas på startsidan', g.includes('Mål för 2027') && g.includes('0 av 2') && g.includes('En karp över 20 kg') && g.includes('Fiska ett nytt vatten'), g);
    await page.click('[data-goaltxt]'); await W(400);
    check('eget mål kan bockas av', !!(await page.$('.goalrow.done [data-goaltxt]')));
    await nyttPass(page); await page.fill('#e_water', 'Målsjön'); await page.fill('#e_date', '2027-01-02');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '21'); await page.click('#eSave'); await W(900);
    await tab(page, 'idag'); await W(400);
    const g2 = await page.textContent('.goalcard');
    check('målen följs upp', g2.includes('1 av 2') && g2.includes('1 av 5') && g2.includes('21 kg ✓'), g2);
    await page.reload(); await W(1500);
    check('rutan visas inte igen', !(await page.$('#mqDlg[open]')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Fångstmål med framsteg och diagram'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 390, height: 844 } });
    await tab(page, 'idag'); await W(300);
    await page.click('#goalAdd'); await W(200);
    { const t = new Date(), y = t.getMonth() === 11 ? t.getFullYear() + 1 : t.getFullYear(); check('i december gäller nya mål nästa år', (await page.textContent('#mqTitle')).includes('Mål för ' + y), await page.textContent('#mqTitle')); }
    // 3 fiskar över 2 kg från 2 olika vatten, alla år
    await page.click('#glAddRule'); await page.fill('.glrule [data-r=n]', '3'); await page.fill('.glrule [data-r=kg]', '2'); await page.fill('.glrule [data-r=waters]', '2'); await page.selectOption('.glrule [data-r=scope]', 'all');
    check('texten byggs av valen', (await page.textContent('.glrule [data-rprev]')) === '3 fiskar över 2 kg från 2 olika vatten (alla år)', await page.textContent('.glrule [data-rprev]'));
    // en karp över 1000 kg (går inte att nå): närmast visas
    await page.click('#glAddRule'); const r2 = page.locator('.glrule').nth(1); await r2.locator('[data-r=sp]').fill('Karp'); await r2.locator('[data-r=kg]').fill('1000'); await r2.locator('[data-r=scope]').selectOption('all');
    await page.click('#glSave'); await W(500);
    const g = await page.textContent('.goalcard');
    check('fångstmålen visas med framsteg', g.includes('3 fiskar över 2 kg') && /\d+ av 3 fiskar( ✓)? · \d+ av 2 vatten/.test(g) && / %/.test(g), g);
    check('närmast-raden visar hur långt det är kvar', /Närmast: \S*karp [\d,]+ kg, [\d,\s]+ kg kvar/i.test(g), g);
    await page.click('.grule >> nth=1'); await W(150);
    check('diagram med mållinje och fiskar', !!(await page.$('.grule[open] .gchart .gcgoal')) && (await page.$$('.grule[open] .gcdot')).length > 0);
    await page.reload(); await W(800); await tab(page, 'idag'); await W(300);
    check('målen för alla år sparas', (await page.$$('.grule')).length === 2);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Fångstmål från ett visst vattendrag'(b, base) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    await ctx.clock.install({ time: new Date('2027-06-15T10:00:00') });
    await setup(ctx, createDrive(), {});
    const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(base + '/index.html'); await W(400); if (await page.$('#welcome[open]')) await page.click('#wClose');
    const add = (id, water, species, weight) => page.evaluate(async a => { const p = { id: a.id, water: a.water, date: '2027-06-10', catches: [{ id: 'c' + a.id, species: a.species, weight: a.weight }], updatedAt: '2027-06-10T18:00:00.000Z' }; await put('passes', p); all.push(p); refresh(); renderIdag(); }, { id, water, species, weight });
    await add('v1', 'Kyrkviken', 'Karp', 9); await add('v2', 'Storsjön', 'Gräskarp', 17);
    await tab(page, 'idag'); await W(300); await page.click('#goalAdd'); await W(200);
    await page.click('#glAddRule'); const r1 = page.locator('.glrule').nth(0);
    check('vattnen i dagboken går att välja', await page.evaluate(() => { const o = [...document.querySelectorAll('#glWaters option')].map(x => x.value); return o.includes('Kyrkviken') && o.includes('Storsjön'); }));
    await r1.locator('[data-r=waters]').fill('3'); await r1.locator('[data-r=sp]').fill('Gräskarp'); await r1.locator('[data-r=kg]').fill('15'); await r1.locator('[data-r=water]').fill('kyrkviken');
    check('målets text har vattnet', (await r1.locator('[data-rprev]').textContent()) === 'En gräskarp över 15 kg från Kyrkviken (2027)', await r1.locator('[data-rprev]').textContent());
    check('olika vatten stängs av när ett vatten är valt', await r1.locator('[data-r=waters]').isDisabled() && !(await r1.locator('[data-r=waters]').inputValue()) && await r1.locator('[data-rwnew]').isHidden());
    await page.click('#glAddRule'); const r2 = page.locator('.glrule').nth(1); await r2.locator('[data-r=water]').fill('Växjösjön');
    check('okänt vatten ger en upplysning', await r2.locator('[data-rwnew]').isVisible());
    await r2.locator('[data-r=sp]').fill('Karp'); await page.click('#glSave'); await W(500);
    const st = () => page.evaluate(() => goalProgress(2027).rows.map(r => r.rule.done));
    check('fisk från andra vatten räknas inte', JSON.stringify(await st()) === '[false,false]', await st());
    await add('v3', 'Växjösjön', 'Spegelkarp', 6); await W(200);
    check('målet uppfylls när fisken från rätt vatten finns', JSON.stringify(await st()) === '[false,true]' && (await page.textContent('.goalrow.done')).includes('En karp från Växjösjön'), await st());
    await add('v4', 'Kyrkviken', 'Gräskarp', 15.5); await W(200);
    check('viktmålet uppfylls från rätt vatten', JSON.stringify(await st()) === '[true,true]' && (await page.textContent('.goalcard')).includes('15,5 kg'), await st());
    await page.click('#goalEdit'); await W(200);
    check('vattnet är kvar när målen öppnas igen', (await page.locator('.glrule [data-r=water]').nth(0).inputValue()) === 'Kyrkviken');
    await page.click('#glCancel');
    await page.evaluate(() => openWaterRename('Kyrkviken')); await page.fill('#wrName', 'Kyrkviken norra'); await page.click('#wrGo'); await W(600);
    check('målet följer med när vattnet byter namn', await page.evaluate(() => getGoals(2027).rules[0].water) === 'Kyrkviken norra' && JSON.stringify(await st()) === '[true,true]' && (await idbAll(page, 'passes')).find(x => x.id === 'settings-goals-2027').rules[0].water === 'Kyrkviken norra');
    // namnbyte i december får inte flytta årets mål till nästa år
    await page.clock.setFixedTime(new Date('2027-12-20T10:00:00')); await page.evaluate(() => openWaterRename('Växjösjön')); await page.fill('#wrName', 'Växjö sjö'); await page.click('#wrGo'); await W(600);
    check('namnbyte i december låter årets mål stå kvar', await page.evaluate(() => { renderIdag(); return !!getGoals(2027) && !getGoals(2028) && getGoals(2027).rules[1].water === 'Växjö sjö'; }));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Mål satta i december flyttas till nästa år'(b, base) {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 850 }, colorScheme: 'dark' });
    await ctx.clock.install({ time: new Date('2026-12-15T10:00:00') });
    await setup(ctx, createDrive(), {});
    const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message));
    await page.goto(base + '/index.html'); await W(400); if (await page.$('#welcome[open]')) await page.click('#wClose');
    await page.evaluate(async () => { const r = { id: 'settings-goals-2026', kind: 'settings', year: 2026, pass: 30, updatedAt: '2026-12-11T18:00:00.000Z' }; await put('passes', r); all.push(r); refresh();
      const o = { id: 'settings-goals-2025', kind: 'settings', year: 2025, pass: 10, updatedAt: '2025-12-20T18:00:00.000Z' }; await put('passes', o); all.push(o); refresh(); renderIdag(); });
    await tab(page, 'idag'); await W(400);
    check('decembermålen visas som nästa års', (await page.textContent('.goalcard')).includes('Mål för 2027') && (await page.textContent('.goalcard')).includes('0 av 30'), await page.textContent('.goalcard'));
    check('2026-posten är flyttad', await page.evaluate(() => !getGoals(2026) && getGoals(2027).pass === 30 && getGoals(2025).pass === 10));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Anmälan till Storfiskregistret'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await tab(page, 'rekord'); await W(200); await page.evaluate(() => document.querySelector('#regBox').open = true);
    await page.fill('#regPaste', 'Karp\t12 000'); await page.click('#regParse'); await page.click('#regSave'); await W(400);
    const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
    await nyttPass(page); await page.fill('#e_water', 'Storsjön'); await page.fill('#e_date', today); await page.fill('#e_method', 'Mete');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '14,125'); await page.fill('.catchrow [data-k=length]', '82');
    await page.click('#eAddCatch'); await page.fill('.catchrow >> nth=1 >> [data-k=species]', 'Karp'); await page.fill('.catchrow >> nth=1 >> [data-k=weight]', '13'); await page.fill('.catchrow >> nth=1 >> [data-k=angler]', 'Ellen');
    await page.click('#eSave'); await W(900);
    await tab(page, 'idag'); await W(400);
    check('regga att anmäla på startsidan', (await page.textContent('#idag')).includes('En regga att anmäla') && (await page.textContent('#idag')).includes('Karp 14,125 kg'));
    await page.click('[data-sfrgo]'); await W(300);
    check('anmälan visar uppgifterna', (await page.textContent('#sfrList')).includes('14,125 kg') && (await page.textContent('#sfrList')).includes('82 cm') && (await page.textContent('#sfrList')).includes('Storsjön'));
    check('obligatoriska uppgifter som saknas', (await page.textContent('#sfrMiss')).includes('Kommun') && (await page.textContent('#sfrMiss')).includes('Fångstdjup') && (await page.textContent('#sfrMiss')).includes('Vågtyp'));
    check('länk till Sportfiskarnas formulär', (await page.getAttribute('#sfOpen', 'href')).includes('medlem.sportfiskarna.se'));
    await page.fill('#sfKommun', 'Växjö'); await page.fill('#sfDepth', '2,5'); await page.fill('#sfScale', 'Reuben Heaton'); await W(100);
    check('allt obligatoriskt ifyllt', (await page.textContent('#sfrMiss')).includes('Alla obligatoriska'));
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.click('#sfCopy'); await W(300);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    check('uppgifterna kopieras', clip.includes('Vikt: 14,125 kg') && clip.includes('Kommun: Växjö') && clip.includes('Fångstdjup: 2,5 m') && clip.includes('Fångstmetod: Mete'), clip);
    await page.click('#sfSent'); await W(500);
    check('markerad som anmäld försvinner från startsidan', !(await page.textContent('#idag')).includes('att anmäla'));
    await tab(page, 'pass'); await page.click('#list .card:has-text("Storsjön")'); await W(500);
    const v = await page.textContent('#viewSheet');
    check('anmäld syns på fisken', v.includes('Anmäld ' + today));
    check('andras fiskar får ingen anmälningsknapp', (await page.$$('#viewSheet [data-sfr]')).length === 1);
    await page.click('#viewSheet [data-sfr]'); await W(300);
    check('uppgifterna finns kvar', (await page.inputValue('#sfKommun')) === 'Växjö' && (await page.inputValue('#sfScale')) === 'Reuben Heaton');
    await page.click('#sfClose'); await W(200);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Ny version avbryter inte ett pass som skrivs'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Utkastsjön'); await page.fill('#e_date', '2026-05-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '11,5');
    await page.setInputFiles('.catchrow [data-photo-in]', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG }]); await W(1200);
    await page.addInitScript(() => { if (!sessionStorage.getItem('t_news')) { sessionStorage.setItem('t_news', '1'); localStorage.setItem('fd_news', '2026-12-05c'); } });
    await page.reload(); await W(1500);
    check('formuläret återställs efter omladdning', !(await page.$eval('#editSheet', e => e.hidden)) && (await page.inputValue('#e_water')) === 'Utkastsjön' && (await page.inputValue('.catchrow [data-k=weight]')) === '11.5');
    check('bilden finns kvar i utkastet', (await page.$$('.catchrow .cph')).length === 1);
    check('nyheterna väntar medan formuläret är öppet', !(await page.$('#welcome[open]')));
    await page.click('#eSave'); await W(3500);
    check('nyheterna visas när passet är sparat', !!(await page.$('#welcome[open]')));
    if (await page.$('#welcome[open]')) await page.click('#wClose');
    check('passet sparades med bilden', (await page.textContent('#list')).includes('Utkastsjön'));
    await page.reload(); await W(1200);
    check('inget utkast efter sparat pass', await page.$eval('#editSheet', e => e.hidden));
    await nyttPass(page); await page.fill('#e_water', 'Avbrutensjön'); await W(800);
    await page.click('#editSheet [data-close]'); await W(300); await page.reload(); await W(1200);
    check('inget utkast efter Avbryt', await page.$eval('#editSheet', e => e.hidden));
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Livesjön'); await page.dispatchEvent('#lsWater', 'change'); await W(300); await page.click('#lsGo'); await W(600);
    await page.reload(); await W(1200);
    check('live-läget öppnas igen efter omladdning', !(await page.$eval('#liveSheet', e => e.hidden)));
    await page.click('#liveMin'); await page.reload(); await W(1200);
    check('minimerat live-läge förblir minimerat', await page.$eval('#liveSheet', e => e.hidden));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tidigare platser att välja'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Prickviken'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2026-06-01');
    await page.fill('#e_lat', '57.1'); await page.fill('#e_lon', '14.2'); await page.dispatchEvent('#e_lon', 'change');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp');
    await page.click('.catchrow [data-cpos]'); await W(300);
    await page.fill('#posIn', '57.10050, 14.20080'); await page.click('#posUse'); await page.click('#posSave'); await W(200);
    await page.click('#eSave'); await W(900);
    await nyttPass(page); await W(300);
    check('tidigare platser listas under kartan', (await page.textContent('#prevPlaces')).includes('Prickviken'));
    await page.fill('#e_water', 'Prickviken'); await page.dispatchEvent('#e_water', 'change'); await W(200);
    check('platser för vattnet', (await page.textContent('#prevPlaces')).includes('Udden'));
    await page.fill('#e_lat', ''); await page.fill('#e_spot', '');
    await page.click('#prevPlaces [data-kp] >> nth=0'); await W(200);
    check('vald plats fyller i position och swim', (await page.inputValue('#e_lat')) === '57.1' && (await page.inputValue('#e_spot')) === 'Udden');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp');
    await page.click('.catchrow [data-cpos]'); await W(300);
    check('tidigare betesplatser i dialogen', (await page.textContent('#posPrev')).includes('Karp'));
    await page.click('#posPrev [data-prev] >> nth=0'); await W(100);
    check('vald betesplats visas', (await page.textContent('#posInfo')).includes('57.1005'));
    await page.click('#posSave'); await W(200);
    check('fisken får platsen', (await page.textContent('.catchrow [data-cpos]')).includes('Plats satt'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Kastvyn: fotot mot kartan'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    await ctx.route(/vendor\/leaflet\/leaflet\.(js|css)/, r => r.continue());   // riktiga Leaflet
    page.on('dialog', d => d.accept());
    /* Facit räknas här med egna vridmatriser, inte med appens kod. Kameran: 2 m över vattnet, riktning 40°, 2° nedåt, 26 mm (35 mm-motsvarighet), 1600 x 1200. */
    const R = Math.PI / 180, me = { lat: 57.1, lon: 14.2 }, W0 = 1600, H0 = 1200, fpx = 26 / 43.267 * Math.hypot(W0, H0);
    const truth = (brg, D, { head = 40, pitch = 2, roll = 0, h = 2 } = {}) => {
      const a = (brg - head) * R, X = Math.sin(a) * D, Z = Math.cos(a) * D, Y = h;   // y nedåt
      const p = pitch * R, y1 = Y * Math.cos(p) - Z * Math.sin(p), z1 = Z * Math.cos(p) + Y * Math.sin(p);
      const r = roll * R, x2 = X * Math.cos(r) - y1 * Math.sin(r), y2 = X * Math.sin(r) + y1 * Math.cos(r);
      return { x: x2 / z1 * fpx / W0 + .5, y: y2 / z1 * fpx / H0 + .5 };
    };
    const geo = (brg, D) => ({ lat: me.lat + D * Math.cos(brg * R) / 111320, lon: me.lon + D * Math.sin(brg * R) / (111320 * Math.cos(me.lat * R)) });
    const LM = [[15, 90], [45, 140], [66, 75]], refs = o => LM.map(([a, D]) => ({ ...truth(a, D, o), ...geo(a, D), water: true }));
    const land = [50, 15 * 12 * .3048];
    const run = (v, p) => page.evaluate(([v, p]) => { const s = kaSolve(v); return s.why ? s : { head: s.head, f: s.cam.f, err: s.err, q: kaToPic(v, s, p) }; }, [v, p]);
    const V = (o, x = {}) => ({ ...me, ar: H0 / W0, h: 2, f35: 26, hz: { roll: o.roll || 0 }, refs: refs(o), ...x });
    const px = (q, t) => Math.hypot((q.x - t.x) * W0, (q.y - t.y) * H0);
    let s = await run(V({}), geo(...land));
    check('riktningen stämmer med facit', Math.abs(s.head - 40) < .05, s);
    check('kastet landar på rätt bildpunkt', px(s.q, truth(...land)) < 2, [s, truth(...land)]);
    s = await run(V({}, { f35: null }), geo(...land));
    check('bildvinkeln räknas ut ur landmärken när den saknas', Math.abs(s.f / (fpx / W0) - 1) < .01 && px(s.q, truth(...land)) < 3, s);
    s = await run(V({}, { f35: null, refs: refs({}).slice(0, 2) }), geo(...land));
    check('två landmärken räcker utan bildvinkel', px(s.q, truth(...land)) < 3 && s.err == null, s);
    s = await run(V({ roll: 3 }), geo(...land));
    check('sned bild rättas med lutningen', px(s.q, truth(...land, { roll: 3 })) < 3, [s, truth(...land, { roll: 3 })]);
    s = await run(V({}, { refs: refs({}).slice(0, 1) }), geo(...land));
    check('ett landmärke räcker med bildvinkel', px(s.q, truth(...land)) < 2 && s.err == null, s);
    check('ett landmärke räcker inte utan bildvinkel', (await run(V({}, { f35: null, refs: refs({}).slice(0, 1) }), me)).why === 'två');
    const bad = refs({}); Object.assign(bad[2], geo(100, 75)); s = await run(V({}, { refs: bad }), geo(...land));
    check('landmärke på fel ställe upptäcks', s.err > 3, s);
    const back = await page.evaluate(([v, q]) => { const s = kaSolve(v), a = kaAng(s.cam, q.x - .5, (q.y - .5) * v.ar); return { brg: s.head + a.az, D: v.h / Math.tan(a.dep * Math.PI / 180) }; }, [V({}), truth(...land)]);
    check('bildpunkt tillbaka till kartan', Math.abs(back.brg - land[0]) < .05 && Math.abs(back.D - land[1]) < .5, back);
    const cmp = await page.evaluate(([a, l, p]) => kaCompare(a, l, p), [me, geo(50, 60), geo(45, 70)]);
    check('jämförelsen säger kortare och åt höger', Math.abs(cmp.lon - (60 * Math.cos(5 * R) - 70)) < .3 && Math.abs(cmp.side - 60 * Math.sin(5 * R)) < .3, cmp);

    // Hela flödet med ett ritat foto som har EXIF (26 mm)
    await page.evaluate(async ([me]) => { await put('passes', { id: 'ks1', kind: 'swim', water: 'Kastsjön', name: 'Udden', lat: me.lat, lon: me.lon, notes: '', photos: [], updatedAt: new Date().toISOString() }); }, [me]);
    await page.addInitScript(() => { let l; Object.defineProperty(window, 'L', { configurable: true, get: () => l, set: x => { l = x; setTimeout(() => x.Map?.addInitHook(function () { window.__m = this; })); } }); });
    await page.reload(); await W(500);
    const jpg = Buffer.from((await page.evaluate(([W0, H0, sky, refs]) => { const c = document.createElement('canvas'); c.width = W0; c.height = H0; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, H0); g.addColorStop(0, '#7fb2e0'); g.addColorStop(sky, '#dfeaf2'); x.fillStyle = g; x.fillRect(0, 0, W0, H0);
      const w = x.createLinearGradient(0, sky * H0, 0, H0); w.addColorStop(0, '#7d9db0'); w.addColorStop(1, '#27475a'); x.fillStyle = w; x.fillRect(0, sky * H0, W0, H0);
      x.fillStyle = '#3f5b3a'; x.beginPath(); x.moveTo(0, sky * H0 + 8); for (let i = 0; i <= 40; i++) x.lineTo(i * W0 / 40, sky * H0 - 40 - 22 * Math.sin(i * 1.3) - 14 * Math.sin(i * 2.9)); x.lineTo(W0, sky * H0 + 8); x.fill();
      for (const r of refs) { x.fillStyle = '#5a4a32'; x.fillRect(r.x * W0 - 7, r.y * H0 - 80, 14, 80); } return c.toDataURL('image/jpeg', .9).split(',')[1]; }, [W0, H0, truth(40, 1e6).y, refs({})])), 'base64');
    const t = Buffer.alloc(44); t.write('MM', 0); t.writeUInt16BE(42, 2); t.writeUInt32BE(8, 4); t.writeUInt16BE(1, 8); t.writeUInt16BE(0x8769, 10); t.writeUInt16BE(4, 12); t.writeUInt32BE(1, 14); t.writeUInt32BE(26, 18); t.writeUInt16BE(1, 26); t.writeUInt16BE(0xA405, 28); t.writeUInt16BE(3, 30); t.writeUInt32BE(1, 32); t.writeUInt16BE(26, 36);
    const app1 = Buffer.concat([Buffer.from([0xFF, 0xE1, 0, 0]), Buffer.from('Exif\0\0'), t]); app1.writeUInt16BE(app1.length - 2, 2);
    const foto = { name: 'udden.jpg', mimeType: 'image/jpeg', buffer: Buffer.concat([jpg.subarray(0, 2), app1, jpg.subarray(2)]) };
    await page.evaluate(() => openWaterView('Kastsjön')); await W(500);
    await page.click('[data-swkast="Udden"]'); await W(200);
    check('bildsteget öppnas först', await page.isVisible('#kastDlg #kaFile + *, #kastDlg .kafoto'));
    await page.setInputFiles('#kaFile', foto); await page.waitForSelector('#kaNext');
    check('platsen hämtas från swimmet', (await page.textContent('#kaPos')).includes('57.10000') && (await page.textContent('#kaPos')).includes('från swimmet'));
    await page.click('#kaNext'); check('höjden måste fyllas i', !(await page.$('#kaMap')));
    await page.fill('#kaH', '2'); await page.click('#kaNext'); await W(500);
    const tapPic = async q => { const r = await page.$eval('#kaIn', e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }); await page.mouse.click(r.x + q.x * r.w, r.y + q.y * r.h); await W(60); };
    const tapMap = async g => { await page.evaluate(g => { __m.setView([g.lat, g.lon], 17, { animate: false }); }, g); await W(80); const r = await page.$eval('#kaMap', e => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y }; }); const p = await page.evaluate(g => { const p = __m.latLngToContainerPoint([g.lat, g.lon]); return { x: p.x, y: p.y }; }, g); await page.mouse.click(r.x + p.x, r.y + p.y); await W(350); };
    const T = refs({}); let n = 0;
    for (const r of T) { await page.evaluate(() => { document.querySelector('#kastDlg').scrollTop = 0; }); await tapPic(r); if (!n++) check('hjälpen visar nästa steg', (await page.textContent('#kaHelp')).includes('samma plats på kartan')); await tapMap(r); }
    check('tre landmärken satta', (await page.$$('#kaLab .kref')).length === 3 && (await page.$$('.karef')).length === 3);
    const kq = await page.textContent('#kaQ'); check('passningen kontrolleras', /stämmer inom [01],\d°/.test(kq), kq);
    await page.fill('[data-krn="1"]', 'Bryggan <i>');
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-passa.png' });
    await page.click('#kaDone'); await W(500);
    let rec = (await idbAll(page, 'passes')).find(x => x.id === 'ks1');
    check('kastvyn sparas på swimmet med bilden', rec.views?.length === 1 && rec.photos.includes(rec.views[0].photo) && rec.views[0].f35 === 26, JSON.stringify(rec).slice(0, 400));
    await page.evaluate(() => { const e = document.querySelector('#kaLen'); e.value = 15; e.dispatchEvent(new Event('input')); }); await W(100);
    const lp = await page.$eval('.kalab.land', e => ({ x: parseFloat(e.style.left) / 100, y: parseFloat(e.style.top) / 100 }));
    await page.evaluate(() => { document.querySelector('#kastDlg').scrollTop = 0; });
    const bx = await page.$eval('#kaIn', e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }), goal = truth(...land);
    await page.mouse.move(bx.x + lp.x * bx.w, bx.y + lp.y * bx.h); await page.mouse.down(); await page.mouse.move(bx.x + goal.x * bx.w, bx.y + goal.y * bx.h, { steps: 4 }); await page.mouse.up(); await W(100);
    const mark = await page.evaluate(() => { let o = null; __m.eachLayer(l => { if (l instanceof L.CircleMarker && !(l instanceof L.Circle) && l.options.fillColor === '#ff7a1f' && l.options.radius === 8) o = l.getLatLng(); }); return o && { lat: o.lat, lon: o.lng }; });
    const miss = await page.evaluate(([a, b]) => distM(a, b), [mark, geo(...land)]);
    check('dra i bilden flyttar kastet på kartan till rätt plats', miss < 2, miss);
    check('texten visar meter och wraps', /55 m ut.*15 wraps.*åt NO/.test(await page.textContent('#kaRes')), await page.textContent('#kaRes'));
    check('namn skrivs som text, inte HTML', !(await page.$('#kastDlg .kalab i')) && (await page.textContent('#kaLab')).includes('Bryggan <i>'));
    check('avståndslinjerna finns i bilden och på kartan', (await page.$$('#kaSvg .karing')).length === 4 && await page.evaluate(() => { let n = 0; __m.eachLayer(l => { if (l instanceof L.Circle) n++; }); return n; }) === 4);
    if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT + '-kast.png' }); await page.click('#kaZoom'); await W(100); await page.screenshot({ path: process.env.SHOT + '-zoom.png' }); await page.setViewportSize({ width: 1280, height: 850 }); await page.click('#kaZoom'); await W(400); await page.screenshot({ path: process.env.SHOT + '-dator.png' }); await page.setViewportSize({ width: 390, height: 844 }); await W(200); }
    await page.fill('#kaName', 'Grundkanten'); await page.click('#kaSave'); await W(200);
    check('kastet sparas', (await page.textContent('#kaCasts')).includes('Grundkanten · 15 wraps'));
    check('bilden får plats i mobilen', await page.evaluate(() => document.querySelector('#kastDlg').scrollWidth <= innerWidth));
    await page.click('#kastDlg .dlgx'); await W(300);
    check('vyn stängs', !(await page.$('#kastDlg')));
    // följer med när swimmet slås ihop, och försvinner när bilden tas bort
    await page.evaluate(async () => { await put('passes', { id: 'ks2', kind: 'swim', water: 'Kastsjön', name: 'Udden 2', lat: null, lon: null, notes: '', photos: [], updatedAt: new Date().toISOString() }); all = await getAll('passes'); refresh(); await mergeSwims('Kastsjön', 'Udden', 'Udden 2'); });
    rec = (await idbAll(page, 'passes')).find(x => x.id === 'ks2'); check('kastvyn följer med när swims slås ihop', rec.views?.[0]?.casts?.[0]?.name === 'Grundkanten' && rec.photos.length === 1);
    await page.evaluate(() => { openWaterView('Kastsjön'); openKast('Kastsjön', 'Udden 2'); }); await W(400);
    check('sparad kastvy öppnas direkt', await page.isVisible('#kaRes') && (await page.textContent('#kaCasts')).includes('Grundkanten'));
    await page.click('#kaDel'); await W(300);
    rec = (await idbAll(page, 'passes')).find(x => x.id === 'ks2'); check('kastvyn kan tas bort utan att bilden försvinner', !rec.views && rec.photos.length === 1);
    // en ny bild som inte sparas städas bort
    await page.setInputFiles('#kaFile', foto); await page.waitForSelector('#kaNext'); const n1 = (await idbAll(page, 'photos')).length; await page.click('#kastDlg .dlgx'); await W(300);
    check('osparad bild tas bort när man stänger', (await idbAll(page, 'photos')).length === n1 - 1);
    check('inga sidfel', !page.errors.length, page.errors);
    await ctx.close();
  },
  async 'Hitta tillbaka med karta i realtid'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { permissions: ['geolocation'], geolocation: { latitude: 57.1003, longitude: 14.2, accuracy: 4 } } });
    page.on('dialog', d => d.accept());
    await nyttPass(page); await page.fill('#e_water', 'Isviken'); await page.fill('#e_spot', 'Udden'); await page.fill('#e_date', '2026-02-01');
    await page.fill('#e_lat', '57.1'); await page.fill('#e_lon', '14.2'); await page.dispatchEvent('#e_lon', 'change');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Gädda');
    await page.click('.catchrow [data-cpos]'); await W(300);
    await page.fill('#posIn', '57.10050, 14.20080'); await page.click('#posUse'); await page.click('#posSave'); await W(200);
    await page.click('#eSave'); await W(900);
    await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Isviken'); await page.dispatchEvent('#lsWater', 'change');
    await page.click('#lsNav'); await W(800);
    check('kartan öppnas från passtarten', !!(await page.$('#navDlg[open]')));
    const l = await page.textContent('#navList');
    check('tidigare platser sorterade efter avstånd', l.includes('Närmast dig') && l.includes('Gädda') && l.includes('Udden') && / m/.test(l), l);
    await page.click('#navList [data-np]:has-text("Gädda")'); await W(200);
    let t = await page.textContent('#navInfo');
    check('avstånd och riktning till vald plats', /\d+ m åt (N|NO|O|SO|S|SV|V|NV) \(\d+°\)/.test(t) && t.includes('Din position ±4 m'), t);
    await page.evaluate(() => { const e = new Event('deviceorientationabsolute'); Object.assign(e, { alpha: 270, absolute: true }); window.dispatchEvent(e); }); await W(200);
    t = await page.textContent('#navInfo');
    check('kompassen visar vart telefonen pekar', t.includes('Du pekar mot O (90°)'), t);
    await page.click('#navDlg .dlgx'); await W(200);
    check('kartan stängs', !(await page.$('#navDlg')));
    await page.click('#lsGo'); await W(500);
    await page.click('#liveNav'); await W(500);
    check('kartan finns i live-läget', !!(await page.$('#navDlg[open]')) && (await page.textContent('#navDlg')).includes('Isviken'));
    await page.click('#navDlg .dlgx'); await W(200);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Fisketyp anpassar passformuläret'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await tab(page, 'installn'); await W(200); await page.click('button[data-pref=form][data-v=enkel]'); await W(100);
    await nyttPass(page); await page.fill('#e_water', 'Typsjön'); await page.fill('#e_date', '2026-06-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.click('.catchrow [data-cmore]'); await page.fill('.catchrow [data-k=wraps]', '14');
    check('sjö från land är förvalt', !!(await page.$('.ftype [data-ft=""][aria-pressed=true]')) && (await page.isVisible('.catchrow .wraprow')) && !(await page.isVisible('[data-cgps]')));
    await page.click('.ftype [data-ft=is]'); await W(100);
    check('is döljer wraps och visar Min position nu', !(await page.isVisible('.catchrow .wraprow')) && (await page.isVisible('[data-cgps]')));
    await page.click('.ftype [data-ft=rinn]'); await W(100);
    check('rinnande vatten visar wraps', await page.isVisible('.catchrow .wraprow'));
    { const wl = () => page.$$eval('#waterListF option', o => o.map(x => x.value));
      await page.evaluate(() => { document.getElementById('waterList').innerHTML = ['Mörrumsån', 'Ringsjön', 'Öresund', 'Okänt vatten'].map(s => `<option>${s}</option>`).join(''); });
      await page.click('.ftype [data-ft=""]'); await W(100);
      check('sjö: inga åar eller hav i listan', JSON.stringify(await wl()) === JSON.stringify(['Ringsjön', 'Okänt vatten']) && (await page.getAttribute('#e_water', 'list')) === 'waterListF', await wl());
      await page.click('.ftype [data-ft=rinn]'); await W(100);
      check('å/älv: Mörrumsån och exempel', JSON.stringify(await wl()) === JSON.stringify(['Mörrumsån', 'Okänt vatten']) && (await page.getAttribute('#e_water', 'placeholder')).includes('Mörrumsån'), await wl());
      await page.click('.ftype [data-ft=kust]'); await W(100);
      check('kust: bara hav', JSON.stringify(await wl()) === JSON.stringify(['Öresund', 'Okänt vatten']) && (await page.getAttribute('#e_water', 'placeholder')).includes('Öresund'), await wl()); }
    await page.click('.ftype [data-ft=kust]'); await W(100);
    check('kust från land: wraps men ingen GPS-knapp', (await page.isVisible('.catchrow .wraprow')) && !(await page.isVisible('[data-cgps]')) && (await page.getAttribute('.ftype [data-ft=kust]', 'title')) === 'Kust från land');
    await page.click('.ftype [data-ft=bat]'); await page.click('#eSave'); await W(900);
    let p = await page.evaluate(() => new Promise(r => { const q = indexedDB.open('fiskedagbok'); q.onsuccess = () => { const g = q.result.transaction('passes').objectStore('passes').getAll(); g.onsuccess = () => r(g.result.find(x => x.water === 'Typsjön')); }; }));
    check('fisketypen sparas och dolda värden finns kvar', p && p.mode === 'bat' && p.catches[0].wraps === 14, p && [p.mode, p.catches[0].wraps]);
    await nyttPass(page); await page.fill('#e_water', 'Typsjön'); await page.dispatchEvent('#e_water', 'change'); await W(100);
    check('nytt pass föreslår samma fisketyp som förra gången', !!(await page.$('.ftype [data-ft=bat][aria-pressed=true]')));
    await page.click('#editSheet [data-close]'); await W(300);
    await tab(page, 'installn'); await W(200);
    await page.click('button[data-pref=form][data-v=avancerad]'); await W(100);
    await nyttPass(page); await page.click('.ftype [data-ft=is]'); await page.click('#eAddCatch'); await W(100);
    check('Visa alla fält visar wraps även på is', await page.isVisible('.catchrow .wraprow'));
    await page.click('#editSheet [data-close]'); await W(300);
    await page.click('#liveBtn'); await W(200);
    await page.fill('#lsWater', 'Typsjön'); await page.dispatchEvent('#lsWater', 'change'); await W(100);
    check('kust finns som fisketyp vid start', (await page.textContent('#lsMode')).includes('Kust från land'));
    check('fisketyp föreslås när passet startar', (await page.inputValue('#lsMode')) === 'bat' && (await page.textContent('#lsMode')).includes('Rinnande vatten'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Enkelt formulär med förval'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await tab(page, 'installn'); await W(200); await page.click('button[data-pref=form][data-v=enkel]'); await W(100);
    const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
    await nyttPass(page); await W(200);
    check('enkelt: få fält i passet', (await page.isVisible('#e_water')) && !(await page.isVisible('#e_target')) && !(await page.isVisible('#e_company')) && !(await page.isVisible('#e_wtemp')) && (await page.isVisible('#eMore')));
    await page.fill('#e_water', 'Enkelsjön'); await page.fill('#e_date', today); await page.fill('#e_lat', '57.2'); await page.fill('#e_lon', '14.3'); await page.dispatchEvent('#e_lon', 'change');
    await page.click('#eAddCatch'); await W(100);
    check('enkelt: art, vikt och bete syns, längd döljs', (await page.isVisible('.catchrow [data-k=weight]')) && (await page.isVisible('.catchrow [data-k=bait]')) && !(await page.isVisible('.catchrow [data-k=length]')) && !(await page.isVisible('.catchrow [data-k=angler]')));
    check('förval: klockslaget nu när passet är idag', /^\d\d:\d\d$/.test(await page.inputValue('.catchrow [data-k=time]')));
    await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '12'); await page.fill('.catchrow [data-k=bait]', 'Scopex');
    await page.click('.catchrow [data-cmore]'); await page.fill('.catchrow [data-k=length]', '80');
    await page.click('#eAddCatch'); await W(100);
    check('förval: art och bete från förra fisken', (await page.inputValue('.catchrow >> nth=1 >> [data-k=species]')) === 'Karp' && (await page.inputValue('.catchrow >> nth=1 >> [data-k=bait]')) === 'Scopex');
    check('Mer… är kvar på fisken efter ny rad', await page.isVisible('.catchrow >> nth=0 >> [data-k=length]'));
    await page.click('#eMore'); await W(100);
    check('Mer om passet visar resten', (await page.isVisible('#e_target')) && (await page.isVisible('#e_company')));
    await page.fill('#e_method', 'Bottenmete');
    await page.click('#eSave'); await W(900);
    await page.click('#list .card:has-text("Enkelsjön")'); await W(400);
    await page.click('#viewSheet [data-edit], #viewSheet button:has-text("Redigera")').catch(() => {}); await W(400);
    if (!(await page.$eval('#editSheet', e => e.hidden))) {
      check('fält med värde syns i Enkelt', (await page.isVisible('#e_method')) && (await page.isVisible('.catchrow >> nth=0 >> [data-k=length]')) && !(await page.isVisible('#e_company')));
      check('kartan är hopfälld när platsen är känd', (await page.isVisible('#ePlaceEdit')) && !(await page.isVisible('#e_lat')));
      await page.click('#ePlaceEdit'); await W(150);
      check('Ändra plats visar kartan', await page.isVisible('#e_lat'));
      await page.click('#editSheet [data-close]'); await W(300);
      if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    } else check('redigera öppnas', false);
    await nyttPass(page); await page.fill('#e_water', 'Enkelsjön'); await page.dispatchEvent('#e_water', 'change'); await W(200);
    check('förval: metod från förra passet i vattnet', (await page.inputValue('#e_method')) === 'Bottenmete' && (await page.textContent('#eMoreTxt')).includes('Bottenmete'));
    await page.click('#eMoreTxt [data-mfocus=e_method]'); await W(150);
    check('klick på förvalet öppnar fältet', (await page.isVisible('#e_method')) && (await page.evaluate(() => document.activeElement.id)) === 'e_method');
    await page.click('#editSheet [data-close]'); await W(300);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Omkrets på fisken'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await nyttPass(page); await page.fill('#e_water', 'Kyrkviken'); await page.fill('#e_date', '2025-06-01');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Karp'); await page.fill('.catchrow [data-k=weight]', '15,2'); await page.fill('.catchrow [data-k=length]', '88'); await page.fill('.catchrow [data-k=girth]', '79,5');
    await page.click('#eSave'); await W(900);
    if (!(await page.$('#viewSheet:not([hidden])'))) await page.click('#list .card:has-text("Kyrkviken")');
    await W(300);
    const t = await page.textContent('#viewSheet table');
    check('omkrets visas i passvyn', t.includes('Omkrets') && t.includes('79,5 cm'), t);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Lufttemperatur i fler steg'(b, base) {
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    const T = [-9, -7, -3, -1, 2, 4, 7, 9, 12, 14, 17, 19, 22, 24, 27, 29, 31, 33];
    fx.passes = T.map((t, i) => ({ ...tpl, id: 'lt' + i, water: 'Kyrkviken', spot: 'Udden', date: `2025-${String(1 + (i % 12)).padStart(2, '0')}-1${i % 10}`, dateEnd: '', start: '18:00', end: '22:00', target: 'Karp', lat: 57.7, lon: 11.97, sample: false,
      catches: i % 2 ? [] : [{ id: 'lc' + i, species: 'Karp', weight: 10 + i, count: 1, length: null, time: '20:00', date: '', bait: '', notes: '' }], weather: { temp: t, pressure: 1013, trend: 0, wind: 3, gust: 6, dir: 200, cloud: 50, precip: 0, code: 3 }, photos: [] }));
    const F5 = path.join(os.tmpdir(), 'metedagboken-fixtures-lufttemp.json'); fs.writeFileSync(F5, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F5); await W(900);
    await tab(page, 'stats'); await W(800);
    const f = page.locator('.factor', { has: page.locator('h3', { hasText: 'Lufttemperatur' }) });
    const rows = await f.locator('.fl').allTextContents();
    const want = ['Under −5°', '−5–0°', '0–5°', '5–10°', '10–15°', '15–20°', '20–25°', '25–30°', 'Över 30°'];
    check('lufttemperatur har nio steg i ordning', rows.length === 9 && want.every((w, i) => rows[i].startsWith(w + '2 pass')), rows);
    if (process.env.SHOT) { await f.scrollIntoViewIfNeeded(); await f.screenshot({ path: process.env.SHOT + '/lufttemp-mobil.png' });
      await page.setViewportSize({ width: 1280, height: 900 }); await W(400); await page.addStyleTag({ content: 'nav.tabs{visibility:hidden}' }); await f.screenshot({ path: process.env.SHOT + '/lufttemp-dator.png' }); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Tid på dygnet räknas på timmar'(b, base) {
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    const wx = { temp: 18, pressure: 1013, trend: 0, wind: 3, gust: 6, dir: 200, cloud: 50, precip: 0, code: 3, sunrise: '04:40', sunset: '21:50' };
    const C = (id, time, date) => ({ id, species: 'Karp', weight: 12, count: 1, length: null, time, date: date || '', bait: '', notes: '' });
    const P = (id, date, dateEnd, start, end, catches) => ({ ...tpl, id, water: 'Kyrkviken', spot: 'Udden', date, dateEnd, start, end, target: 'Karp', lat: 57.7, lon: 11.97, sample: false, catches, weather: wx, photos: [] });
    fx.passes = [
      P('td1', '2025-07-10', '2025-07-12', '18:00', '10:00', [C('a', '02:00', '2025-07-11'), C('b', '12:30', '2025-07-11'), C('c', '04:30', '2025-07-12')]),
      P('td2', '2025-08-01', '', '20:00', '06:00', [C('d', '01:00')]),
      P('td3', '2025-08-09', '', '', '', [C('e', '23:00')]),
      P('td4', '2025-08-15', '', '07:00', '12:00', [C('f', '')]),
    ];
    const F6 = path.join(os.tmpdir(), 'metedagboken-fixtures-tod.json'); fs.writeFileSync(F6, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 }, ctx: { timezoneId: 'Europe/Stockholm' } });
    page.on('dialog', d => d.accept());
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F6); await W(900);
    await tab(page, 'stats'); await W(800);
    const f = page.locator('.todfac');
    const rows = await f.locator('.fl').allTextContents();
    const get = n => rows.find(r => r.startsWith(n)) || '';
    const hrs = rows.reduce((s, r) => s + (+(r.match(/(\d+) tim/) || [0, 0])[1]), 0);
    check('fisk per dygnsdel efter klockslag', get('Natt').includes('· 2 fisk') && get('Gryning').includes('· 1 fisk') && get('Förmiddag').includes('· 1 fisk') && get('Eftermiddag').includes('· 0 fisk'), rows);
    check('dagen är delad i två', rows.length === 5 && !get('Dag'), rows);
    const w = await page.evaluate(() => { const s = sunDay('2025-12-21', 57.7, 11.97), x = todSpans(s), n = sunDay('2025-06-21', 68.4, 18.8); return { fm: x[1], em: x[2], a: todAt(x[1][1] - 5, s), b: todAt(x[1][1] + 5, s), n: [todAt(600, n), todAt(1000, n)], pn: todAt(720, sunDay('2025-12-21', 69, 20)) }; });
    check('halvorna är lika långa även på vintern', w.fm && w.em && w.fm[1] === w.em[0] && w.fm[1] - w.fm[0] === w.em[1] - w.em[0] && w.fm[1] - w.fm[0] > 45 && w.a === 1 && w.b === 2, w);
    check('midnattssol delas i två, polarnatt är natt', w.n[0] === 1 && w.n[1] === 2 && w.pn === 4, w);
    check('timmar från flerdygnspass och nattpass räknas', hrs >= 54 && hrs <= 56, { hrs, rows });
    const note = await f.locator('.todnote').textContent();
    check('pass utan tid och fisk utan klockslag förklaras', note.includes('3 pass räknas') && note.includes('1 pass utan start- och sluttid') && note.includes('1 fisk saknar klockslag'), note);
    const tt = await f.locator('.todtimes').innerText();
    check('klockslag per dygnsdel visas', /Längsta dagen/.test(tt) && /Kortaste dagen/.test(tt) && /Gryning\s+\d\d:\d\d–\d\d:\d\d/.test(tt) && /Sol upp/.test(tt), tt);
    const lg = await page.evaluate(() => { const s = sunDay('2025-07-10', 57.7, 11.97); return todSpans(s).map(todSpanTxt).concat(todClock(s.sr), todClock(s.ss)); });
    check('längsta dagen i tabellen stämmer med solen', tt.includes('10 jul 2025') && tt.includes(lg[0]) && tt.includes(lg[1]) && tt.includes(lg[2]) && tt.includes(lg[5]), { lg, tt });
    check('gamla Tid på dygnet-rutan är borta', (await page.locator('.factor h3', { hasText: 'Tid på dygnet' }).count()) === 1);
    if (process.env.SHOT) {
      /* Fler pass för skärmdumpen: helger med två nätter, mest fisk på natten */
      const tm = ['23:40', '01:15', '02:50', '03:30', '05:10', '06:20', '11:00', '15:30', '20:45', '00:30', '04:10', '22:15'];
      fx.passes = Array.from({ length: 24 }, (_, i) => { const d = `2025-${String(5 + (i % 5)).padStart(2, '0')}-${String(3 + i).padStart(2, '0')}`, d2 = new Date(Date.parse(d) + 2 * 864e5).toISOString().slice(0, 10);
        return P('ts' + i, d, d2, '16:00', '11:00', [0, 1, 2].slice(0, 1 + (i % 3)).map(k => C('tc' + i + k, tm[(i * 3 + k * 5) % tm.length], new Date(Date.parse(d) + (k ? 864e5 : 864e5 * 2)).toISOString().slice(0, 10)))) });
      fs.writeFileSync(F6, JSON.stringify(fx)); await tab(page, 'sync'); await page.setInputFiles('#importFile', F6); await W(900); await tab(page, 'stats'); await W(800);
      await page.addStyleTag({ content: '.toast,#toast,.snack{display:none!important}' }); await page.evaluate(() => document.querySelector('.todfac').scrollIntoView({ block: 'center' })); await W(300); await f.screenshot({ path: process.env.SHOT + '/tod-mobil.png' });
      await page.setViewportSize({ width: 1280, height: 900 }); await W(400); await page.addStyleTag({ content: 'nav.tabs{visibility:hidden}' }); await page.locator('.factors').screenshot({ path: process.env.SHOT + '/tod-dator.png' }); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Startsidan Idag och avbryt pass'(b, base) {
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    const yr = new Date().getFullYear();
    fx.passes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ({ ...tpl, id: 'id' + i, water: 'Kyrkviken', spot: 'Udden', date: `${yr - 1}-0${5 + (i % 4)}-1${i}`, dateEnd: '', start: '18:00', end: '22:00', target: 'Karp', lat: 57.7, lon: 11.97, sample: false,
      catches: i % 3 ? [] : [{ id: 'ic' + i, species: 'Karp', weight: 10 + i, count: 1, length: null, time: '20:00', date: '', bait: '', notes: '' }], weather: { temp: 18, pressure: 1013, trend: 0, wind: 3, gust: 6, dir: 200, cloud: 50, precip: 0, code: 3 }, photos: [] }));
    const F4 = path.join(os.tmpdir(), 'metedagboken-fixtures-idag.json'); fs.writeFileSync(F4, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 844 } });
    page.on('dialog', d => d.accept());
    check('appen öppnas på Idag', !(await page.$eval('#tab-idag', e => e.hidden)) && !!(await page.$('#idStart')));
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F4); await W(900);
    await tab(page, 'shop'); await page.fill('#shopIn', 'Tigernötter'); await page.press('#shopIn', 'Enter'); await W(200);
    await tab(page, 'idag'); await W(1500);
    const t = await page.textContent('#idag');
    check('prognos idag', /Prognos idag[\s\S]*\d+ %/.test(t), t.slice(0, 300));
    check('inköpslistan', t.includes('1 sak: Tigernötter'));
    check('senaste passet', t.includes('Senaste passet') && t.includes('Kyrkviken'));
    check('säsongen', t.includes('Säsongen'));
    await page.click('[data-go=shop]'); await W(200);
    check('kortet leder till fliken', !(await page.$eval('#tab-shop', e => e.hidden)));
    await tab(page, 'idag'); await page.click('#idStart'); await W(200);
    await page.fill('#lsWater', 'Kyrkviken'); await page.click('#lsGo'); await W(300);
    await page.click('[data-ev=fish]'); await page.click('#lfDone'); await W(200);
    await page.click('#liveMin'); await W(300);
    check('pågående pass på startsidan', (await page.textContent('#idag')).includes('Pass pågår'));
    await page.click('#idLive'); await W(300);
    await page.click('#liveCancel'); await W(500);
    check('avbrutet pass tas bort', !(await page.textContent('#idag')).includes('Pass pågår') && (await page.textContent('#liveBtn')).includes('Starta pass'));
    await tab(page, 'pass'); await W(200);
    check('inget kvar i passlistan', !(await page.textContent('#list')).includes('pågår') && (await page.$$('#list .card')).length === 10 + (await page.$$eval('#list .card .ex', l => l.filter(e => e.textContent === 'exempel').length)));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Årsrapport och anpassad startsida'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    const yr = String(new Date().getFullYear());
    const pass = async (date, sp, w, water) => { await nyttPass(page); await page.fill('#e_water', water); await page.fill('#e_date', date);
      await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', sp); await page.fill('.catchrow [data-k=weight]', w); await page.fill('.catchrow [data-k=bait]', 'Boilie');
      await page.setInputFiles('.catchrow [data-photo-in]', { name: 'f.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('.catchrow .cph');
      await page.click('#eSave'); await W(800); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    await pass(yr + '-05-10', 'Karp', '12,5', 'Hemliga sjön'); await pass(yr + '-06-11', 'Karp', '9', 'Hemliga sjön'); await pass(yr + '-06-20', 'Sutare', '3,1', 'Andra sjön');
    await tab(page, 'stats'); await W(300);
    check('knapp för årsrapporten', (await page.textContent('#yrBox')).includes('Mitt fiskeår ' + yr) || new Date().getMonth() === 0);
    await page.evaluate(y => openYear(y), yr).catch(async () => { await page.click('#yrOpen'); }); await W(1500);
    const dim = await page.$eval('#yrCanvas', c => [c.width, c.height]);
    check('story 1080×1920', dim[0] === 1080 && dim[1] === 1920, dim);
    check('sammanfattning', (await page.textContent('#yrSum')).includes('3 pass, 3 fiskar') && (await page.textContent('#yrSum')).includes('Hemliga sjön'));
    await page.click('[data-yf=feed]'); await W(1200);
    check('inlägg 1080×1350', JSON.stringify(await page.$eval('#yrCanvas', c => [c.width, c.height])) === '[1080,1350]');
    await page.check('#yrHide'); await W(1200);
    check('dölj vattennamn', !(await page.textContent('#yrSum')).includes('Hemliga sjön'));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#yrSave')]);
    const buf = require('fs').readFileSync(await dl.path());
    check('sparar JPG', dl.suggestedFilename() === `Mitt-fiskear-${yr}.jpg` && buf[0] === 0xFF && buf[1] === 0xD8 && buf.length > 20000, [dl.suggestedFilename(), buf.length]);
    await page.click('#yrDlg .dlgx'); await W(200);
    await tab(page, 'stats'); await W(200);
    await page.evaluate(() => { const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__played = this.src; return pl.call(this); }; });
    if (await page.$('#yrPlay')) { await page.click('#yrPlay'); await W(500);
      await page.keyboard.press('Escape'); await W(200);
      await page.click('#yrBox .yrbanner b'); await W(400);
      check('tryck på bannern öppnar storyn', !(await page.$eval('#yrStory', e => e.hidden)));
      check('musik: startar när storyn öppnas', /^blob:|wrapped\.mp3$/.test(await page.evaluate(() => window.__played || '')), await page.evaluate(() => window.__played));
      check('musik: ljudknapp i story', (await page.textContent('#yrStory .ys-snd')) === '🔊');
      check('musik: wrapped.mp3 finns', (await page.evaluate(async () => { const r = await fetch('wrapped.mp3'); const b = await r.arrayBuffer(); return r.ok && b.byteLength > 100000; })));
      await page.click('#yrStory .ys-snd'); await W(100);
      check('musik: kan stängas av och kommer ihåg det', (await page.textContent('#yrStory .ys-snd')) === '🔇' && (await page.evaluate(() => localStorage.getItem('fd_ysmute'))) === '1');
      await page.click('#yrStory .ys-snd'); await W(100);
      check('bläddra: story öppnas', !(await page.$eval('#yrStory', e => e.hidden)) && (await page.textContent('#yrStory')).includes('Ditt fiskeår ' + yr));
      await page.click('.ys-next'); await W(300); check('nästa bild', (await page.textContent('#yrStory')).includes('fiskar'));
      await page.click('.ys-next'); await W(300); check('årets största med bild', (await page.textContent('#yrStory')).includes('Karp') && (await page.textContent('#yrStory')).includes('12,5 kg') && !!(await page.$('#yrStory .ys-bg')));
      await page.keyboard.press('Escape'); await W(200); check('stängs med Esc', await page.$eval('#yrStory', e => e.hidden)); }
    // anpassa startsidan
    await tab(page, 'installn'); await W(200);
    await page.uncheck('[data-idag=shop]'); await page.uncheck('[data-idag=start]'); await W(100);
    await tab(page, 'idag'); await W(500);
    const t = await page.textContent('#idag');
    check('dolda delar syns inte', !t.includes('Inköpslista') && !(await page.$('#idStart')) && t.includes('Senaste passet'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vattenföring från SMHI'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { import: false });
    // påhittad station: normalt 10 m³/s, men 3 m³/s i juni 2025 och stigande sista dagarna
    const rows = []; const d0 = new Date('1995-01-01T12:00:00Z'), d1 = new Date(); let calls = 0;
    for (let d = new Date(d0); d < d1; d.setUTCDate(d.getUTCDate() + 1)) { const iso = d.toISOString().slice(0, 10);
      let q = 10 + 4 * Math.sin((d.getUTCMonth() / 12) * 2 * Math.PI); if (iso >= '2025-06-01' && iso <= '2025-06-30') q = 3; if (iso >= '2025-07-01' && iso <= '2025-07-31') q = 25;
      rows.push(`${iso};${q.toFixed(2)};G;`); }
    const csv = 'Stationsnamn;StationsId\nTESTÅN;999\n\nDatum (svensk sommartid);Vattenföring (Dygn);Kvalitet;;\n' + rows.join('\n');
    await ctx.route(/opendata-download-hydroobs\.smhi\.se/, r => { calls++; const u = r.request().url();
      if (u.endsWith('/parameter/1.json')) return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ station: [
        { key: '999', name: 'TESTFORS', catchmentName: 'TESTÅN', latitude: 57.70, longitude: 11.98, active: true },
        { key: '998', name: 'LÅNGTBORTA', catchmentName: 'NORRÅN', latitude: 65.0, longitude: 20.0, active: true },
        { key: '997', name: 'NEDLAGD', catchmentName: 'TESTÅN', latitude: 57.70, longitude: 11.97, active: false }] }) });
      if (u.includes('/station/998/period/corrected-archive/data.csv')) return r.fulfill({ contentType: 'text/csv', headers: { 'access-control-allow-origin': '*' }, body: csv.replace(/;(\d+\.\d+);G;/g, (m, q) => ';' + (q * 2).toFixed(2) + ';G;') });
      if (u.includes('/station/999/period/corrected-archive/data.csv')) return r.fulfill({ contentType: 'text/csv', headers: { 'access-control-allow-origin': '*' }, body: csv });
      r.fulfill({ status: 404, body: '' }); });
    const pass = async (date, fish) => { await nyttPass(page); await page.fill('#e_water', 'Testån'); await page.fill('#e_date', date);
      if (fish) { await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Havsöring'); }
      await page.click('#eSave'); await W(700); if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); } };
    for (const [d, f] of [['2025-06-05', true], ['2025-06-12', true], ['2025-06-20', false], ['2025-07-05', false], ['2025-07-15', false], ['2025-09-10', true]]) await pass(d, f);
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testån"] td:first-child'); await W(300);
    check('erbjuder koppling till SMHI', (await page.textContent('#wvFlow')).includes('Koppla till SMHI-station'));
    await page.click('#wvFlowLink'); await W(500);
    await page.fill('#wvStQ', 'testån'); await W(200);
    const opts = await page.$$eval('#wvStList [data-st]', l => l.map(b => b.dataset.st));
    check('bara aktiva stationer som matchar', JSON.stringify(opts) === '["999"]', opts);
    await page.click('#wvStList [data-st="999"]'); await W(1200);
    const t = await page.textContent('#wvFlow');
    check('flöde nu och jämfört med normalt', /m³\/s/.test(t) && t.includes('% av normalt') && t.includes('TESTFORS'), t.slice(0, 200));
    check('diagram', !!(await page.$('#wvFlow svg path')));
    check('fångst vid lågt och högt flöde', /Lågt\s*3\s*67 %/.test(t) && /Högt\s*2\s*0 %/.test(t), t.match(/Flöde[\s\S]{0,200}/)?.[0]);
    await page.click('#viewSheet [data-close]'); await W(300);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Testån") >> nth=-1'); await W(300);
    check('passvyn visar flödet', /Vattenföring passdagen: 3 m³\/s \(lågt/.test(await page.textContent('#viewSheet')), (await page.textContent('#viewSheet')).match(/Vattenföring[^\n]{0,80}/)?.[0]);
    await page.goBack(); await W(300);
    await tab(page, 'idag'); await W(800);
    check('startsidan visar flödet', (await page.textContent('#idag')).includes('Vattenföring · Testån'));
    await tab(page, 'pass'); await nyttPass(page); await page.fill('#e_water', 'Testån'); await page.fill('#e_spot', 'Nedre'); await page.fill('#e_date', '2025-06-08'); await page.click('#eSave'); await W(700);
    if (await page.$('#viewSheet:not([hidden])')) { await page.goBack(); await W(300); }
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testån"] td:first-child'); await W(800);
    check('station per swim listas', (await page.textContent('#wvFlow')).includes('Station per swim') && (await page.textContent('.swstrow')).includes('Samma som vattnet'));
    await page.click('[data-swst="Nedre"]'); await W(600);
    check('karta med stationer', !(await page.$eval('#wvStMap', e => e.hidden)));
    await page.click('#wvStList [data-st="998"]'); await W(1200);
    check('swimmet har egen station', (await page.textContent('.swstrow')).includes('SMHI LÅNGTBORTA'));
    await page.click('#viewSheet [data-close]'); await W(300);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Nedre")'); await W(300);
    check('passet i swimmet räknas mot swimmets station', /Vattenföring passdagen: 6 m³\/s[\s\S]*LÅNGTBORTA/.test(await page.textContent('#viewSheet')), (await page.textContent('#viewSheet')).match(/Vattenföring[^\n]{0,120}/)?.[0]);
    await page.goBack(); await W(300);
    await tab(page, 'pass'); await nyttPass(page); await page.fill('#e_water', 'Testån'); await page.fill('#e_date', '2025-07-20'); await page.click('#eSave'); await W(700);
    if (!(await page.$('#viewSheet:not([hidden])'))) await page.locator('#list .card', { has: page.locator('.dblock b', { hasText: /^20$/ }) }).filter({ hasText: 'Testån' }).first().click();
    await W(1200);
    check('nytt pass får flödet direkt i passvyn', /Vattenföring passdagen: 25 m³\/s \(högt/.test(await page.textContent('#viewSheet')), (await page.textContent('#viewSheet')).match(/Vattenföring[^\n]{0,80}/)?.[0]);
    await page.goBack(); await W(300);
    const before = calls; await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testån"] td:first-child'); await W(600);
    check('data sparas lokalt, ingen ny hämtning', calls === before, [before, calls]);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vattenföring dagarna före och tips om station'(b, base) {
    const rows = []; for (let d = new Date('1995-01-01T12:00:00Z'); d < new Date(); d.setUTCDate(d.getUTCDate() + 1)) { const iso = d.toISOString().slice(0, 10);
      let q = 10; if (iso >= '2025-06-01' && iso <= '2025-06-30') q = 3; if (iso >= '2025-07-01' && iso <= '2025-07-31') q = 25; rows.push(`${iso};${q.toFixed(2)};G;`); }
    const csv = 'Stationsnamn;StationsId\nTESTÅN;999\n\nDatum;Vattenföring (Dygn);Kvalitet;;\n' + rows.join('\n');
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    fx.passes = [{ ...tpl, id: 'tf1', water: 'Testån', spot: '', date: '2025-07-02', dateEnd: '', start: '06:00', end: '10:00', target: 'Havsöring', lat: 57.701, lon: 11.981, sample: false, photos: [], weather: null, catches: [] }];
    const F = path.join(os.tmpdir(), 'metedagboken-fixtures-flode.json'); fs.writeFileSync(F, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false });
    await ctx.route(/opendata-download-hydroobs\.smhi\.se/, r => { const u = r.request().url(), H = { 'access-control-allow-origin': '*' };
      if (u.endsWith('/parameter/1.json')) return r.fulfill({ contentType: 'application/json', headers: H, body: JSON.stringify({ station: [{ key: '999', name: 'TESTFORS', catchmentName: 'TESTÅN', latitude: 57.70, longitude: 11.98, active: true }] }) });
      if (u.includes('/station/999/')) return r.fulfill({ contentType: 'text/csv', headers: H, body: csv });
      r.fulfill({ status: 404, body: '' }); });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F); await W(3000);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Testån")'); await W(1500);
    const h = await page.textContent('#flowHint');
    check('tips när en SMHI-station ligger nära', h.includes('SMHI mäter vattenföringen i Testån') && h.includes('TESTFORS'), h);
    await page.click('#flowHint button'); await W(800);
    check('öppnar vattnet och stationsväljaren', !!(await page.$('#wvStList [data-st="999"]')));
    await page.click('#wvStList [data-st="999"]'); await W(1200);
    await page.click('#viewSheet [data-close]'); await W(1500);
    check('tillbaka till passet', (await page.textContent('#viewSheet h1, #viewSheet h2')).includes('Testån'));
    const t = await page.textContent('#viewSheet');
    check('flöde i rutan under passet', /25 m³\/s\s*vattenföring, högt/.test(t), t.match(/[\d,]+ m³\/s\s*vattenföring[^\n]{0,60}/)?.[0]);
    check('flöde per dag före', (await page.$$eval('#viewSheet .preflow', l => l.map(e => e.textContent.trim()))).join('|') === '3 m³/s|3 m³/s ↗|25 m³/s', await page.$$eval('#viewSheet .preflow', l => l.map(e => e.textContent)));
    check('sammanfattning av flödet', /vattenföringen steg 733 %/.test(t), t.match(/Dagarna före[\s\S]{0,160}/)?.[0]);
    check('inget tips när station finns', !(await page.textContent('#flowHint')).trim());
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vattenstånd och havstemperatur vid kusten'(b, base) {
    // påhittad station: 0 cm, men -30 cm i juni 2025 och +40 cm i juli 2025; havet 14° vid ytan och 5° på 9 m
    const lv = [], tp = []; for (let h = Date.UTC(2014, 0, 1); h < Date.now() - 36e5; h += 36e5) { const s = new Date(h).toISOString().replace('T', ' ').slice(0, 19), d = s.slice(0, 10);
      const v = d >= '2025-06-01' && d <= '2025-06-30' ? -30 : d >= '2025-07-01' && d <= '2025-07-31' ? 40 : 0; lv.push(`${s};${v.toFixed(1)};G;0`);
      if (d >= '2025-01-01') tp.push(`${s};14.0;G;0`, `${s};5.0;G;9`); }
    const head = (n, u) => `﻿Stationsnamn;Stationsid;Stationens latitud;Stationens longitud\nTesthamn;35105;57.7;11.98\n\nParameternamn;Enhet\n${n};${u}\n\nDatum Tid (UTC);${n};Kvalitet;Mätdjup (m);;Tidsutsnitt\n`;
    const L = head('Havsvattenstånd', 'cm') + lv.join('\n'), Tc = head('Havstemperatur', '°C') + tp.join('\n');
    const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly);
    const mk = (id, date, fish) => ({ ...tpl, id, water: 'Testfjorden', spot: '', mode: 'kust', date, dateEnd: '', start: '06:00', end: '10:00', target: 'Havsöring', lat: 57.701, lon: 11.981, sample: false, photos: [], weather: null,
      catches: fish ? [{ id: id + 'c', species: 'Havsöring', weight: 2, count: 1, length: null, time: '08:00', date: '', bait: '', notes: '' }] : [] });
    fx.passes = [mk('k1', '2025-07-02', true), mk('k2', '2025-07-01', true), mk('k3', '2025-06-10', false), mk('k4', '2025-06-15', false)];
    const F = path.join(os.tmpdir(), 'metedagboken-fixtures-kust.json'); fs.writeFileSync(F, JSON.stringify(fx));
    const { ctx, page } = await newApp(b, base, null, { import: false }); let calls = 0;
    await ctx.route(/opendata-download-ocobs\.smhi\.se/, r => { calls++; const u = r.request().url(), H = { 'access-control-allow-origin': '*' };
      const st = [{ key: '35105', name: 'Testhamn', latitude: 57.70, longitude: 11.98, active: true }, { key: '1', name: 'Fjärran', latitude: 65.0, longitude: 22.0, active: true }, { key: '2', name: 'Nedlagd', latitude: 57.70, longitude: 11.98, active: false }];
      if (/parameter\/[56]\.json$/.test(u)) return r.fulfill({ contentType: 'application/json', headers: H, body: JSON.stringify({ station: st }) });
      if (u.includes('/parameter/6/station/35105/period/corrected-archive/data.csv')) return r.fulfill({ contentType: 'text/csv', headers: H, body: L });
      if (u.includes('/parameter/5/station/35105/period/corrected-archive/data.csv')) return r.fulfill({ contentType: 'text/csv', headers: H, body: Tc });
      r.fulfill({ status: 404, body: '' }); });
    await tab(page, 'sync'); await page.setInputFiles('#importFile', F); await W(3000);
    await tab(page, 'pass'); await page.click('#list .card:has-text("Testfjorden")'); await W(1500);
    const h = await page.textContent('#seaHint');
    check('tips om station för vattenstånd', h.includes('SMHI mäter vattenståndet vid Testhamn'), h);
    check('inget tips om vattenföring vid kusten', !(await page.textContent('#flowHint')).trim());
    await page.click('#seaHint button'); await W(800);
    const opts = await page.$$eval('#wvSeaList [data-sst]', l => l.map(b => b.dataset.sst));
    check('stationer, närmast först, bara aktiva', JSON.stringify(opts) === '["35105","1"]', opts);
    check('ingen vattenföring för kustvatten', !(await page.textContent('#wvFlow')).trim());
    await page.click('#wvSeaList [data-sst="35105"]'); await W(2500);
    const wv = await page.textContent('#wvSea');
    check('vattenstånd nu och temperatur', wv.includes('Testhamn') && /\d cm/.test(wv) && wv.includes('14°'), wv.slice(0, 300));
    check('diagram över vattenståndet', !!(await page.$('#wvSea svg path')));
    check('fångst vid högt och lågt vatten', /Lågt\s*2\s*0 %/.test(wv) && /Högt\s*2\s*100 %/.test(wv), wv.match(/Fångst och vattenstånd[\s\S]{0,300}/)?.[0]);
    check('fångst efter havstemperatur', /10–15°\s*4\s*50 %/.test(wv), wv.match(/Havstemperatur under passet[\s\S]{0,200}/)?.[0]);
    await page.click('#viewSheet [data-close]'); await W(1500);
    const t = await page.textContent('#viewSheet');
    check('passvyn visar vattenstånd och havet', /Under passet: vattenstånd \+40 cm \(högt, \+40 cm mot normalt\), stigande · havet 14°/.test(t), t.match(/Under passet[^\n]{0,140}/)?.[0]);
    check('vattenstånd i väderrutan', /\+40 cm\s*vattenstånd, högt, stigande/.test(t) && /14°\s*i havet/.test(t), t.match(/\+40 cm\s*vattenstånd[^\n]{0,40}/)?.[0]);
    const pre = await page.$$eval('#viewSheet .presea', l => l.map(e => e.textContent.trim()));
    check('vattenstånd per dag före', pre.length === 3 && pre[0].startsWith('−30 cm') && pre[1].startsWith('−30 cm ↗') && pre[2].includes('14° i havet'), pre);
    check('sammanfattning av vattenståndet', /vattenståndet steg 70 cm/.test(t), t.match(/Dagarna före[\s\S]{0,200}/)?.[0]);
    check('inget tips när station finns', !(await page.textContent('#seaHint')).trim());
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => document.querySelector('#viewSheet .presea')?.scrollIntoView({ block: 'center' })); await page.screenshot({ path: process.env.SHOT + '/kust-pass.png' }); }
    await page.goBack(); await W(300);
    const before = calls; await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Testfjorden"] td:first-child'); await W(1000);
    check('arkivet sparas lokalt, ingen ny hämtning', calls === before, [before, calls]);
    await page.click('#viewSheet [data-close]'); await W(300); await tab(page, 'stats'); await page.selectOption('#swater', 'Testfjorden'); await W(500);
    const sv = await page.textContent('.factors');
    check('vattenstånd i statistiken', /Vattenstånd \(kust\)[\s\S]*Lågt[\s\S]*Högt/.test(sv) && sv.includes('Vattenståndet inför passet'), sv.match(/Vattenstånd[\s\S]{0,200}/)?.[0]);
    if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => [...document.querySelectorAll('.factor h3')].find(h => h.textContent.startsWith('Vattenstånd'))?.scrollIntoView({ block: 'center' })); await W(300); await page.screenshot({ path: process.env.SHOT + '/kust-stats.png' }); await page.setViewportSize({ width: 1200, height: 850 }); }
    if (process.env.SHOT) { await page.evaluate(() => document.querySelector('#wvSea')?.scrollIntoView()); await W(300); await page.screenshot({ path: process.env.SHOT + '/kust-vatten.png' }); }
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vädret dagarna före och vind mot swimmet'(b, base) {
    wxOpts.dir = 270; // västlig vind hela tiden
    try {
      const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly), now = new Date().toISOString();
      const sw = (name, lon) => ({ id: 'sw-' + name, kind: 'swim', water: 'Vindsjön', name, lat: 57.700, lon, notes: '', photos: [], updatedAt: now });
      const ps = [];
      for (let i = 0; i < 8; i++) { const east = i < 5; ps.push({ ...tpl, id: 'vs' + i, water: 'Vindsjön', spot: east ? 'Östra' : 'Västra', date: `2025-0${5 + (i % 4)}-1${i}`, dateEnd: '', start: '18:00', end: '22:00', target: 'Karp', lat: 57.700, lon: east ? 11.975 : 11.965, sample: false, photos: [], weather: null,
        catches: east && i % 2 === 0 ? [{ id: 'vc' + i, species: 'Karp', weight: 10, count: 1, length: null, time: '20:00', date: '', bait: '', notes: '' }] : [] }); }
      fx.passes = [sw('Östra', 11.975), sw('Västra', 11.965), ...ps];
      const F5 = path.join(os.tmpdir(), 'metedagboken-fixtures-vind.json'); fs.writeFileSync(F5, JSON.stringify(fx));
      const { ctx, page } = await newApp(b, base, null, { import: false });
      await tab(page, 'sync'); await page.setInputFiles('#importFile', F5); await W(4000);
      await tab(page, 'pass'); await page.locator('#list .card', { has: page.locator('.dblock b', { hasText: /^10$/ }) }).filter({ hasText: 'Vindsjön' }).first().click(); await W(500);
      const t = await page.textContent('#viewSheet');
      check('dagarna före visas', t.includes('Dagarna före') && (await page.$$('#viewSheet .preday')).length === 3, t.match(/Dagarna före[\s\S]{0,200}/)?.[0]);
      check('västlig vind som blåste mot östra swimmet', /Västlig vind 3 dagar i rad[^·]*blåste mot ditt swim/.test(t), t.match(/Västlig[^\n]{0,120}/)?.[0]);
      check('vindpil', !!(await page.$('#viewSheet .warr')));
      await page.goBack(); await W(300);
      await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Vindsjön"] td:first-child'); await W(500);
      const v = await page.textContent('#viewSheet');
      check('statistik mot och från swimmet', /Vind mot swimmet\s*5\s*60 %/.test(v) && /Vind från swimmet\s*3\s*0 %/.test(v), v.match(/Vinden dagarna före[\s\S]{0,400}/)?.[0]);
      await page.click('#viewSheet [data-close]'); await W(300);
      await page.click('#liveBtn'); await W(200); await page.fill('#lsWater', 'Vindsjön'); await page.press('#lsWater', 'Tab'); await page.fill('#lsSpot', 'Östra'); await page.press('#lsSpot', 'Tab'); await W(800);
      const r = await page.textContent('#lsRecent');
      check('senaste dagarna när passet startas', r.includes('Senaste dagarna vid Vindsjön') && /blåste mot ditt swim/.test(r) && (await page.$$('#lsRecent .preday')).length === 3, r.slice(0, 200));
      await page.fill('#lsSpot', 'Västra'); await page.press('#lsSpot', 'Tab'); await W(600);
      check('byter när swimmet byts', /blåste från ditt swim/.test(await page.textContent('#lsRecent')));
      await page.click('#lsGo'); await W(800);
      check('i live-läget', (await page.textContent('#liveRecent')).includes('Senaste dagarna vid Vindsjön'));
      check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    } finally { wxOpts.dir = null; }
  },
  async 'Vind per swim när man flyttar'(b, base) {
    wxOpts.dir = 270;
    try {
      const fx = fixtures(); const tpl = fx.passes.find(p => !p.pbOnly), now = new Date().toISOString();
      const sw = (name, lon) => ({ id: 'sw-' + name, kind: 'swim', water: 'Vindsjön', name, lat: 57.700, lon, notes: '', photos: [], updatedAt: now });
      const fish = (id, spot) => ({ id, species: 'Karp', weight: 10, count: 1, length: null, time: '21:00', date: '', bait: '', notes: '', spot });
      const ps = [0, 1].map(i => ({ ...tpl, id: 'fm' + i, water: 'Vindsjön', spot: 'Östra', moves: [{ id: 'mv' + i, spot: 'Västra', date: '', time: '20:00' }], date: `2025-06-1${i}`, dateEnd: '', start: '18:00', end: '23:00', target: 'Karp', lat: 57.700, lon: 11.970,
        catches: [fish('fa' + i, 'Västra'), ...(i === 0 ? [fish('fb' + i, 'Västra')] : [])], events: [] }));
      fx.passes = [sw('Östra', 11.975), sw('Västra', 11.965), ...ps];
      const F = path.join(os.tmpdir(), 'metedagboken-fixtures-vindflytt.json'); fs.writeFileSync(F, JSON.stringify(fx));
      const { ctx, page } = await newApp(b, base, null, { import: false });
      await tab(page, 'sync'); await page.setInputFiles('#importFile', F); await W(4000);
      await tab(page, 'pass'); await page.locator('#list .card', { has: page.locator('.dblock b', { hasText: /^10$/ }) }).filter({ hasText: 'Vindsjön' }).first().click(); await W(500);
      const t = await page.textContent('#viewSheet');
      check('vinden per swim i passet', /mot Östra, från Västra/.test(t), t.match(/Västlig[^\n]{0,160}/)?.[0]);
      await page.goBack(); await W(300);
      await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Vindsjön"] td:first-child'); await W(500);
      const v = await page.textContent('#viewSheet');
      check('varje swim räknas för sig', /Vind mot swimmet\s*2\s*0 %/.test(v) && /Vind från swimmet\s*2\s*3 fiskar|Vind från swimmet\s*2\s*100 %/.test(v), v.match(/Vinden dagarna före[\s\S]{0,400}/)?.[0]);
      check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    } finally { wxOpts.dir = null; }
  },
  async 'Vikter visas exakt'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await nyttPass(page); await page.fill('#e_water', 'Provån'); await page.fill('#e_date', '2025-11-20');
    await page.click('#eAddCatch'); await page.fill('.catchrow [data-k=species]', 'Färna'); await page.fill('.catchrow [data-k=weight]', '2,675'); await page.click('#eSave'); await W(800);
    check('passkortet visar 2,675 kg', (await page.textContent('#list')).includes('2,675 kg'));
    await tab(page, 'rekord'); await W(200);
    check('rekordet visar 2,675 kg', (await page.textContent('#pbTable')).includes('2,675 kg'));
    await tab(page, 'vatten'); await page.click('#waterTable tr[data-w="Provån"] td:first-child'); await W(300);
    check('vattendragsöversikten visar 2,675 kg', (await page.textContent('#viewSheet .wv-kpis')).includes('2,675 kg'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Fel, tips och önskemål'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await tab(page, 'sync'); await W(200);
    const href = await page.getAttribute('#fbGroup', 'href');
    check('länk till Facebook-gruppen', href === 'https://www.facebook.com/groups/912973525177235', href);
    check('gruppens namn visas', (await page.textContent('#tab-sync')).includes('Metedagboken – Testning och diskussion'));
    await page.click('#fbCopy'); await W(200);
    const t = await page.$$eval('.toast', x => x.map(e => e.textContent).join(' '));
    const ver = (await page.textContent('#appVer')).match(/Appversion (\S+)/)[1];
    check('kopierad info innehåller appversion', t.includes('Metedagboken ' + ver), t);
    check('utvecklarinställningar dolda för användare', await page.$eval('#cidBox', e => e.hidden));
    await page.goto(page.url().split('?')[0] + '?admin'); await W(500); await tab(page, 'sync'); await W(200);
    check('utvecklarinställningar syns med ?admin', await page.$eval('#cidBox', e => !e.hidden));
    await page.goto(page.url().split('?')[0] + '?admin=0'); await W(500);
    check('?admin=0 döljer dem igen', await page.$eval('#cidBox', e => e.hidden));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Synk via Dropbox'(b, base) { await cloudScenario(b, base, 'dropbox'); },
  async 'Synk via OneDrive'(b, base) { await cloudScenario(b, base, 'onedrive'); },
  async 'Mobil: meny längst ner'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 390, height: 844 } });
    const nav = await page.$eval('nav.tabs', n => { const r = n.getBoundingClientRect(); return { pos: getComputedStyle(n).position, bottom: Math.round(r.bottom) }; });
    check('menyn ligger längst ner', nav.pos === 'fixed' && nav.bottom === 844, nav);
    check('sidhuvudet är smalt', await page.$eval('header.top', h => h.getBoundingClientRect().height < (document.documentElement.classList.contains('jul') ? 90 : 70)));
    check('antal pass visas på Idag', /\d+ pass · \d+ fångster/.test(await (await tab(page, 'idag'), page.textContent('.idtot'))));
    check('Mäskning dold tills Mer öppnas', !(await page.isVisible('nav.tabs [data-tab=mask]')));
    await page.click('#tabMore'); await W(150);
    check('Mer visar övriga flikar', await page.isVisible('nav.tabs [data-tab=mask]') && await page.isVisible('nav.tabs [data-tab=installn]'));
    await page.click('nav.tabs [data-tab=rekord]'); await W(300);
    check('vald flik under Mer öppnas och panelen stängs', !(await page.isHidden('#tab-rekord')) && !(await page.isVisible('nav.tabs [data-tab=mask]')) && await page.$eval('#tabMore', b => b.classList.contains('cur')));
    await page.click('#tabMore'); await W(150); await page.click('header.top h1'); await W(150);
    check('klick utanför stänger Mer', !(await page.isVisible('nav.tabs [data-tab=mask]')));
    const nb = await page.$eval('#newBtn', b => { const r = b.getBoundingClientRect(); return r.bottom > 780 && r.left > 150 && r.right < 240; });
    check('plusknappen sitter i menyn', nb);
    const shot = async n => { if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '/' + n + '.png' }); };
    await page.click('#newBtn'); await W(250); await shot('plus-mobil');
    check('plusknappen ger val mellan live och efterhand', await page.isVisible('#plusLive') && await page.isVisible('#plusNew') && await page.$eval('#editSheet', e => e.hidden));
    await page.click('header.top h1'); await W(150); check('klick utanför stänger valet', !(await page.isVisible('#plusBox')));
    await page.click('#newBtn'); await page.keyboard.press('Escape'); check('Esc stänger valet', !(await page.isVisible('#plusBox')));
    await page.click('#tabMore'); await page.click('#newBtn'); check('Mer stängs när valet öppnas', !(await page.isVisible('nav.tabs [data-tab=mask]')) && await page.isVisible('#plusBox'));
    await page.click('#newBtn'); check('ett tryck till stänger valet', !(await page.isVisible('#plusBox')));
    await page.click('#newBtn'); await page.click('#plusLive'); await W(300); check('Starta pass öppnar live-starten', await page.isVisible('#lsGo') && !(await page.isVisible('#plusBox')));
    await page.fill('#lsWater', 'Plussjön'); await page.click('#lsGo'); await W(500); check('passet är igång', await page.evaluate(() => livePass()?.water === 'Plussjön'));
    await page.evaluate(() => closeLive()); await W(200); await page.click('#newBtn'); await W(200); await shot('plus-mobil-pagar');
    check('pågående pass kan fortsättas', (await page.textContent('#plusLive')).includes('Fortsätt')); await page.click('#plusLive'); await W(300); check('live-läget öppnas igen', await page.isVisible('#liveSheet'));
    await page.evaluate(() => closeLive()); await W(200); await page.click('#newBtn'); await page.click('#plusNew'); await W(400);
    check('Logga i efterhand öppnar nytt pass', !(await page.$eval('#editSheet', e => e.hidden)));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    const D = await newApp(b, base, null, { import: false });
    check('datorn har flikraden kvar', await D.page.isVisible('nav.tabs [data-tab=mask]') && !(await D.page.isVisible('#tabMore')) && await D.page.isVisible('.tagline'));
    await D.page.click('#newBtn'); await W(300); check('datorn öppnar formuläret direkt', !(await D.page.isVisible('#plusBox')) && await D.page.isVisible('#e_water'));
    await D.ctx.close();
  },
  async 'Öppnad i Messenger: hjälp att öppna i Chrome'(b, base) {
    const UA = 'Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/480.0.0.0;]';
    const { ctx, page } = await newApp(b, base, null, { import: false, viewport: { width: 390, height: 800 }, ctx: { userAgent: UA, isMobile: true, hasTouch: true } });
    await W(900);
    check('rutan visas vid start', await page.isVisible('#iabDlg[open]'));
    const txt = await page.textContent('#iabBody');
    check('rutan nämner Messenger och Chrome', txt.includes('Messenger') && txt.includes('Öppna i Chrome'), txt);
    const href = await page.getAttribute('#iabChrome', 'href');
    check('Chrome-länken är en Android-intent till sidan', href.startsWith('intent://') && href.includes('package=com.android.chrome') && href.includes('scheme=https'), href);
    await page.click('#iabClose'); await W(200);
    await tab(page, 'sync'); await W(300);
    check('notis under Synk & backup', await page.isVisible('.iabnote'));
    const url = page.url();
    await page.click('#sNow'); await W(400);
    check('inloggning stoppas med förklaring', await page.isVisible('#iabDlg[open]') && await page.isVisible('#iabGo'));
    await page.click('#iabClose'); await W(300);
    check('Avbryt loggar inte in', page.url() === url && !(await page.isVisible('#iabDlg[open]')));
    await page.reload(); await W(1200);
    check('rutan visas bara en gång per besök', !(await page.isVisible('#iabDlg[open]')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    const N = await newApp(b, base, null, { import: false }); await W(900);
    check('vanlig webbläsare: ingen ruta', !(await N.page.isVisible('#iabDlg[open]')) && !(await N.page.evaluate(() => inAppBrowser())));
    await N.ctx.close();
  },
  async 'Gamla adressen: Metedagboken har flyttat'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 390, height: 800 }, ctx: { isMobile: true, hasTouch: true } });
    check('ingen ruta på vanlig adress', !(await page.isVisible('#moveDlg[open]')) && !(await page.$('.movenote')));
    await page.evaluate(() => { localStorage.setItem('fd_movetest', '1'); localStorage.setItem('fd_lastshow', new Date().toISOString()); }); await page.reload(); await W(1200);
    check('rutan öppnas vid start', await page.isVisible('#moveDlg[open]'));
    const txt = await page.textContent('#moveBody');
    check('synkvägen med samma konto', txt.includes('Synka här först') && txt.includes('samma Google Drive-konto') && await page.isVisible('#mvSync'), txt);
    check('länk till nya adressen', (await page.getAttribute('#mvOpen', 'href')) === 'https://metedagboken.se/');
    await page.screenshot({ path: '/tmp/flytt-mobil.png' });
    await page.click('#mvLater'); await W(200);
    await tab(page, 'idag'); await W(300);
    check('notis på Idag', await page.isVisible('.movenote'));
    await page.click('#mvHow'); await W(200);
    check('Så flyttar du öppnar rutan', await page.isVisible('#moveDlg[open]'));
    await page.click('#mvLater'); await page.reload(); await W(1200);
    check('öppnas av sig själv bara en gång per dag', !(await page.isVisible('#moveDlg[open]')) && await page.isVisible('.movenote'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
    const N = await newApp(b, base, null, { google: false });
    await N.page.evaluate(() => localStorage.setItem('fd_movetest', '1')); await N.page.reload(); await W(1200);
    const t2 = await N.page.textContent('#moveBody');
    check('utan synk: säkerhetskopia och import', await N.page.isVisible('#mvExport') && t2.includes('Importera fil'), t2);
    const dl = N.page.waitForEvent('download'); await N.page.click('#mvExport');
    check('exporten laddas ner', /metedagboken-.*\.json$/.test((await dl).suggestedFilename()));
    await N.page.screenshot({ path: '/tmp/flytt-dator.png' });
    check('inga sidfel', !N.page.errors.length, N.page.errors); await N.ctx.close();
  },
  async 'Mobil: inget hamnar utanför skärmen'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 375, height: 800 }, ctx: { isMobile: true, hasTouch: true } });
    const over = [];
    for (const t of ['pass', 'mask', 'shop', 'album', 'prognos', 'stats', 'vatten', 'rekord', 'sync', 'installn']) {
      await tab(page, t); await W(250);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth); if (sw > 376) over.push(t + ':' + sw);
    }
    check('ingen sidled-scroll på någon flik', !over.length, over);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
};

// Dropbox och OneDrive: inloggning via omdirigering, synk mellan två enheter, krock och tyst förnyelse av inloggningen
async function cloudScenario(b, base, prov) {
  const { createCloud, setupDropbox, setupOneDrive } = require('./mock');
  const cloud = createCloud(), name = prov === 'dropbox' ? 'Dropbox' : 'OneDrive';
  const open = async (doImport) => {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 850 }, colorScheme: 'dark' }); await noGoalAsk(ctx);
    await setup(ctx, createDrive()); await (prov === 'dropbox' ? setupDropbox : setupOneDrive)(ctx, cloud);
    const page = await ctx.newPage(); page.errors = []; if (process.env.DBG) page.on('console', m => console.log('KONSOL', m.text())); page.on('pageerror', e => page.errors.push(e.message + (process.env.DBG ? ' @ ' + (e.stack || '').split('\n').slice(0, 3).join(' | ') : '')));
    await page.addInitScript(() => { localStorage.setItem('fd_cid', 'test.apps.googleusercontent.com'); localStorage.setItem('fd_dbxkey', 'test-dbx-key'); localStorage.setItem('fd_odid', 'test-od-id'); });
    await page.goto(base + '/index.html'); await W(400);
    if (doImport) { await tab(page, 'sync'); await page.setInputFiles('#importFile', FIX); await W(900); }
    await tab(page, 'sync'); await W(200);
    await page.click(`[data-prov="${prov}"]`); await W(200);
    await Promise.all([page.waitForURL(u => u.toString().startsWith(base), { timeout: 15000 }).catch(() => {}), page.click('#sNow')]);
    await W(3000);
    return { ctx, page };
  };
  const A = await open(true);
  check(`${name}: inloggning via omdirigering`, (await A.page.textContent('#syncBox')).includes('Inloggad med ' + name), await A.page.textContent('#syncBox'));
  check(`${name}: synktiden visar dag`, /Synkad i dag \d\d:\d\d/.test(await A.page.textContent('#syncTxt')) && /Senast synkad i dag \d\d:\d\d/.test(await A.page.textContent('#syncBox')), await A.page.textContent('#syncTxt'));
  check(`${name}: adressen städad efter inloggning`, !A.page.url().includes('code='), A.page.url());
  check(`${name}: dagboken sparad i molnet`, (cloud.json() || { passes: [] }).passes.length === fixtures().passes.length);
  const B = await open(false);
  check(`${name}: andra enheten fick passen`, (await B.page.textContent('#totals')).startsWith(String(fixtures().passes.length)), await B.page.textContent('#totals'));
  cloud.hooks.onGet = f => { if (f.name !== 'fiskedagbok.json') return; cloud.hooks.onGet = null; const j = JSON.parse(f.body.toString());
    j.passes.push({ id: 'other-' + prov, date: '2025-08-08', water: 'Annan enhet', catches: [], photos: [], updatedAt: new Date().toISOString() }); f.body = Buffer.from(JSON.stringify(j)); f.rev++; };
  await tab(A.page, 'pass'); await nyttPass(A.page); await A.page.fill('#e_water', 'Krock ' + name); await A.page.click('#eSave'); await W(2500);
  const j = cloud.json();
  check(`${name}: krock hanteras, båda ändringarna finns`, j.passes.some(p => p.water === 'Krock ' + name) && j.passes.some(p => p.id === 'other-' + prov));
  check(`${name}: daglig säkerhetskopia`, cloud.names().some(n => n.startsWith('fiskedagbok-backup-')));
  cloud.tokens.clear(); await A.page.evaluate(p => localStorage.setItem(p === 'dropbox' ? 'fd_dbx_exp' : 'fd_od_exp', '0'), prov);
  await nyttPass(A.page); await A.page.fill('#e_water', 'Efter förnyelse ' + name); await A.page.click('#eSave'); await W(2500);
  check(`${name}: inloggningen förnyas utan att fråga`, cloud.refreshes > 0 && cloud.json().passes.some(p => p.water === 'Efter förnyelse ' + name), cloud.refreshes);
  check(`${name}: inga sidfel`, !A.page.errors.length && !B.page.errors.length, [...A.page.errors, ...B.page.errors]);
  await A.ctx.close(); await B.ctx.close();
}

(async () => {
  const only = process.argv.slice(2).join(' ').toLowerCase();
  const srv = await serve(); const base = 'http://localhost:' + srv.address().port;
  const browser = await chromium.launch();
  for (const [name, fn] of Object.entries(scenarios)) {
    if (only && !name.toLowerCase().includes(only)) continue;
    console.log('\n' + name);
    try { await fn(browser, base); } catch (e) { check('kördes utan krasch', false, e.message.split('\n')[0]); }
  }
  await browser.close(); srv.close();
  console.log(`\n${pass} godkända, ${fail} misslyckade` + (fail ? ':\n - ' + failures.join('\n - ') : ''));
  process.exit(fail ? 1 : 0);
})();
