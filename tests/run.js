#!/usr/bin/env node
// Automatiska tester för Metedagboken. Kör: node tests/run.js  (kräver Playwright med Chromium)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const { setup, createDrive, PNG } = require('./mock');
const { fixtures } = require('./fixtures');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const FIX = path.join(os.tmpdir(), 'metedagboken-fixtures.json');
fs.writeFileSync(FIX, JSON.stringify(fixtures()));

let pass = 0, fail = 0; const failures = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✓ ' + name); } else { fail++; failures.push(name); console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info) : '')); } }

function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, 'localhost', () => res(srv));
  });
}

async function newApp(browser, base, drive, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1200, height: 850 }, colorScheme: 'dark', ...(opts.ctx || {}) });
  await setup(ctx, drive || createDrive());
  const page = await ctx.newPage(); page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if (opts.google !== false) await page.addInitScript(() => localStorage.setItem('fd_cid', 'test.apps.googleusercontent.com'));
  await page.goto(base + '/index.html'); await page.waitForTimeout(400);
  if (opts.import !== false) { await page.click('[data-tab=sync]'); await page.setInputFiles('#importFile', FIX); await page.waitForTimeout(900); }
  return { ctx, page };
}
const W = ms => new Promise(r => setTimeout(r, ms));

const scenarios = {
  async 'Import och passlista'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const n = fixtures().passes.length;
    check('alla testpass importerades', (await page.textContent('#totals')).startsWith(String(n)), await page.textContent('#totals'));
    check('exempelpass ersattes', !(await page.$('.ex')) || !(await page.textContent('#list')).includes('exempel'));
    check('tidslinje visas', await page.$eval('#timeline', e => !e.hidden));
    check('blankpass märks', (await page.textContent('#list')).includes('Blankpass'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Nytt pass med fångst, dag och väder'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('#newBtn'); await page.fill('#e_water', 'Testsjön'); await page.fill('#e_spot', 'Udden');
    await page.fill('#e_date', '2025-07-01'); await page.fill('#e_dateEnd', '2025-07-03'); await page.dispatchEvent('#e_dateEnd', 'change');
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
    await page.click('[data-tab=stats]'); await W(300);
    const all = await page.$eval('.kpi b', e => +e.textContent);
    await page.selectOption('#speriod', '2024'); await W(200);
    const y = await page.$eval('.kpi b', e => +e.textContent);
    check('helår ger färre pass', y > 0 && y < all, { all, y });
    check('datumfält dolda vid helår', await page.$eval('#srange', e => e.hidden));
    await page.selectOption('#speriod', 'custom'); check('datumfält visas', await page.$eval('#srange', e => !e.hidden));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Vattendrag, swims och nyckeltal'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('[data-tab=vatten]'); await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(400);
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
    await page.click('[data-tab=mask]'); await page.click('#newMask'); await W(200);
    await page.fill('#e_water', 'Testsjön'); await page.fill('#e_date', p.date); await page.fill('.itemrow [data-k=bait]', 'Tigernötter'); await page.fill('.itemrow [data-k=amount]', '3');
    await page.click('#eSave'); await W(500);
    check('mäskning listas', (await page.textContent('#maskList')).includes('3 kg Tigernötter'));
    await page.click('[data-tab=pass]'); await page.selectOption('#fwater', 'Testsjön'); await W(200);
    for (const c of await page.$$('#list .card')) { if ((await c.getAttribute('data-id')) === p.id) { await c.click(); break; } }
    await W(300); check('passet visar mäskning före', (await page.textContent('#viewSheet')).includes('Mäskning före passet'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Reggor och personliga rekord'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('[data-tab=rekord]'); await W(200); await page.evaluate(() => document.querySelector('#regBox').open = true);
    await page.fill('#regPaste', 'Karp (Cyprinus carpio)\t10 000\nFärna (Squalius cephalus)\t2 000 g');
    await page.click('#regParse'); await page.click('#regSave'); await W(400);
    const labels = await page.$$eval('[data-reg]', x => x.map(i => i.dataset.reg));
    check('latinska namn slogs ihop', !labels.some(l => l.includes('(')));
    check('reggor räknas', (await page.textContent('#pbTable')).includes('gräns 10 kg'));
    check('rekordlista utan pass märks', (await page.textContent('#pbTable')).includes('Från rekordlistan'));
    await page.click('#newBtn'); await page.fill('#e_water', 'Rekordsjön'); await page.fill('#e_date', '2010-05-05'); await page.click('#eAddCatch');
    await page.fill('.catchrow [data-k=species]', 'Gädda'); await page.fill('.catchrow [data-k=weight]', '9,5'); await page.click('#eSave'); await W(900);
    await page.click('[data-tab=rekord]'); await W(200);
    check('gammal rekordpost ersatt av riktigt pass', !(await page.textContent('#pbTable')).includes('Från rekordlistan'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Album'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('#list .card'); await page.click('#vEdit'); await page.setInputFiles('#ePhotos', { name: 'p.png', mimeType: 'image/png', buffer: PNG }); await W(400); await page.click('#eSave'); await W(600);
    await page.click('[data-tab=album]'); await W(300);
    check('bilden syns i albumet', (await page.$$('.tile')).length === 1);
    await page.click('.tile'); await W(200); check('helskärmsvisning öppnas', !!(await page.$('.lbx')));
    await page.goBack(); await W(300); check('bakåt stänger bildvisningen', !(await page.$('.lbx')));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Beten städas'(b, base) {
    const { ctx, page } = await newApp(b, base);
    await page.click('[data-tab=stats]'); await page.click('#baitClean'); await W(300);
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
    await A.page.click('#newBtn'); await A.page.fill('#e_water', 'Krocksjön'); await A.page.click('#eSave'); await W(2500);
    const j = drive.json();
    check('krock: båda ändringarna finns kvar', j.passes.some(p => p.water === 'Krocksjön') && j.passes.some(p => p.id === 'from-other'));
    check('daglig säkerhetskopia', drive.names().some(n => n.startsWith('fiskedagbok-backup-')));
    const jf = drive.file('fiskedagbok.json'); jf.body = Buffer.from('{trasig'); const w0 = drive.writes;
    await A.page.click('#newBtn'); await A.page.fill('#e_water', 'Efter trasig'); await A.page.click('#eSave'); await W(1500);
    check('trasig fil skrivs inte över', jf.body.toString() === '{trasig' && drive.writes === w0);
    check('inga sidfel', !A.page.errors.length && !B.page.errors.length, [...A.page.errors, ...B.page.errors]); await A.ctx.close(); await B.ctx.close();
  },
  async 'Offline'(b, base) {
    const drive = createDrive(); const { ctx, page } = await newApp(b, base, drive);
    await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await W(700);
    await page.click('#syncPill'); await W(2500);
    await ctx.setOffline(true); await page.reload(); await W(900);
    check('appen öppnas utan nät', (await page.textContent('h1')) === 'Metedagboken');
    await page.click('#newBtn'); await page.fill('#e_water', 'Offlinesjön'); await page.click('#eSave'); await W(800);
    check('väntande ändring visas', (await page.textContent('#syncTxt')).includes('väntar'));
    await ctx.setOffline(false); await W(4000);
    check('synkas när nätet kommer tillbaka', drive.json().passes.some(p => p.water === 'Offlinesjön'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Bakåt och framåt i webbläsaren'(b, base) {
    const { ctx, page } = await newApp(b, base);
    const where = () => page.evaluate(() => { const v = document.querySelector('#viewSheet'), e = document.querySelector('#editSheet');
      return !e.hidden ? 'form' : !v.hidden ? 'vy:' + v.querySelector('h2').textContent.trim() : 'flik:' + document.querySelector('nav.tabs [aria-selected=true]').dataset.tab; });
    await page.click('[data-tab=stats]'); await page.click('[data-tab=vatten]'); await page.click('#waterTable tr[data-w="Testsjön"] td:first-child'); await W(300);
    await page.click('[data-kpi="fish"]'); await W(300);
    await page.goBack(); await W(300); check('bakåt: fisklista → vattendrag', (await where()) === 'vy:Testsjön');
    await page.goBack(); await W(300); check('bakåt: vattendrag → flik', (await where()) === 'flik:vatten');
    await page.goForward(); await W(300); check('framåt fungerar', (await where()) === 'vy:Testsjön');
    await page.click('#viewSheet [data-close]'); await W(300);
    await page.click('[data-tab=pass]'); await page.click('#list .card'); await page.click('#vEdit'); await W(200);
    await page.goBack(); await W(300); check('bakåt avbryter formulär', (await where()).startsWith('vy:'));
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
  async 'Mobil: inget hamnar utanför skärmen'(b, base) {
    const { ctx, page } = await newApp(b, base, null, { viewport: { width: 375, height: 800 }, ctx: { isMobile: true, hasTouch: true } });
    const over = [];
    for (const t of ['pass', 'mask', 'album', 'prognos', 'stats', 'vatten', 'rekord', 'sync']) {
      await page.click(`[data-tab=${t}]`); await W(250);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth); if (sw > 376) over.push(t + ':' + sw);
    }
    check('ingen sidled-scroll på någon flik', !over.length, over);
    check('inga sidfel', !page.errors.length, page.errors); await ctx.close();
  },
};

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
