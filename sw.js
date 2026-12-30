/* Metedagboken – gör att appen öppnas även utan nät.
   Själva appen hämtas från nätet när det finns (så nya versioner kommer direkt) och från cachen annars. */
const VERSION = '2026-12-30b';
const CACHE = 'metedagboken-' + VERSION;
const TILES = 'mdb-kartrutor';   // kartrutor du tittat på, så att kartan syns vid vattnet utan nät
const TILE_MAX = 3000;            // ungefär 50–100 MB, de äldsta rensas bort
const CORE = ['./', './index.html', './integritet.html', './app.js', './js/bilder-vader.js', './js/lista.js', './js/vatten.js', './js/platssok.js', './js/individer.js', './js/aterfangst.js', './js/fjall.js', './js/fjall-worker.js', './js/statistik.js', './js/live.js', './js/tackle.js', './js/spar.js', './js/kast.js', './js/forslag.js', './js/kamera.js', './js/formular.js', './js/synk.js', './js/import.js', './js/start.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png', './wrapped.mp3', './storfisk.json',
  // Kartbiblioteket Leaflet 1.9.4 ligger i appen (vendor/leaflet, BSD-licens), så kartan fungerar även när unpkg är nere
  './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css', './vendor/leaflet/images/layers.png', './vendor/leaflet/images/layers-2x.png',
  './vendor/leaflet/images/marker-icon.png', './vendor/leaflet/images/marker-icon-2x.png', './vendor/leaflet/images/marker-shadow.png'];

// Sparas först när de används, men följer med till nästa version (byts filnamnet ska det bytas här också)
const LATER = ['./anthropic-sdk-1.8.0.js'];
// Stora filer som sällan ändras: finns samma fil redan sparad hämtas den inte igen
const STATIC = /\.(mp3|png|json)$|\/vendor\//;
const HOME = new URL('./', self.location).pathname;

// Typsnitten ligger hos Google. De sparas också, så att appen ser ut som vanligt utan nät.
const EXT = ['https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap'];
// Så länge väntar appen på nätet innan den tar det sparade (svagt nät vid vattnet ska inte ge en tom skärm)
const WAIT = 3000;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), olds = [];
    for (const k of await caches.keys()) if (k.startsWith('metedagboken-') && k !== CACHE) olds.push(await caches.open(k));
    // En fil i taget: misslyckas en (tillfälligt nätfel) sparas resten ändå. addAll sparar inget alls om en enda fil fallerar.
    await Promise.all(CORE.map(u => withTimeout(save(c, u, olds), 30000).catch(() => {})));
    // Det som förra versionen sparat och den här använder (typsnitt, filer som inte gick att hämta nu) följer med, så att inget försvinner
    // vid en uppdatering. Resten, till exempel förra versionens kod, lämnas så att lagret inte växer för varje version.
    const own = new Set([...CORE, ...LATER].map(u => new URL(u, self.location).href));
    for (const old of olds) {
      for (const req of await old.keys()) if ((own.has(req.url) || new URL(req.url).origin !== location.origin) && !(await c.match(req))) { const res = await old.match(req); if (res) await c.put(req, res).catch(() => {}); }
    }
    await Promise.all(EXT.map(async u => { if (await c.match(u)) return; try { const res = await withTimeout(fetch(u, { mode: 'no-cors' }), WAIT * 3); if (res.ok || res.type === 'opaque') await c.put(u, res); } catch {} }));
    await self.skipWaiting();
  })());
});

/* Cloudflare skickar /index.html vidare till / (och /integritet.html till /integritet). Ett svar som har vidarebefordrats
   får inte användas för att öppna en sida, så det sparas som ett vanligt svar. Annars öppnas appen inte utan nät direkt efter en uppdatering. */
async function save(c, u, olds = []) {
  if (STATIC.test(u)) for (const o of olds) {
    const m = await o.match(u), tag = m && m.headers.get('ETag'); if (!tag) continue;
    const r = await fetch(u, { headers: { 'If-None-Match': tag } });   // 304 = oförändrad
    if (r.status === 304) return c.put(u, m);
    if (r.ok && !r.redirected) return c.put(u, r);
    break;
  }
  const res = await fetch(new Request(u, { cache: 'reload' }));
  if (!res.ok) throw new Error('HTTP ' + res.status);
  await c.put(u, res.redirected ? new Response(await res.blob(), { status: res.status, headers: res.headers }) : res);
}

const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, err => { clearTimeout(t); rej(err); }); });
// Nätet först, men efter WAIT ms (eller direkt utan nät) det sparade. Nätsvaret sparas ändå när det kommer.
async function netFirst(req, net, cached) {
  try { return await withTimeout(net, WAIT); }
  catch (err) { const m = await cached(); if (m) return m; return net; }
}

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('metedagboken-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('.apk')) return;   // Android-appen laddas ner av webbläsaren och sparas inte här
  // Kartbilder: från nätet när det går (och sparas), annars från cachen
  if (/(^|\.)arcgisonline\.com$|(^|\.)tile\.openstreetmap\.org$/.test(url.hostname) && /\/tile\/|\.png$/.test(url.pathname)) {
    e.respondWith(tile(req));
    return;
  }
  // Inloggning, synk och väder går alltid direkt mot nätet (men inte typsnitten från fonts.googleapis.com, de sparas längre ner)
  if (url.hostname !== 'fonts.googleapis.com' && /googleapis\.com|accounts\.google\.com|googleusercontent\.com|open-meteo\.com|metedagboken-vader\.|arcgisonline\.com|openstreetmap\.org/.test(url.hostname)) return;

  // Integritetspolicyn är en egen sida och får inte sparas som appens startsida
  if (url.origin === location.origin && /\/integritet(\.html)?$/.test(url.pathname)) {
    e.respondWith(netFirst(req, fetch(req), () => caches.match('./integritet.html')));
    return;
  }

  // En annan fil öppnad direkt i webbläsaren: får inte heller sparas som startsida
  const home = url.origin === location.origin && (url.pathname === HOME || url.pathname === HOME + 'index.html');
  if (req.mode === 'navigate' && !home) {
    e.respondWith(netFirst(req, fetch(req), () => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
    return;
  }

  // Själva sidan: nätet först, cachen om man är offline
  if (home) {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
      return res;
    });
    e.respondWith(netFirst(req, net, () => caches.match('./index.html').then(m => m || caches.match('./'))));
    return;
  }

  // Appens kod och utseende: nätet först så att nya versioner alltid följs åt, cachen offline
  if (url.origin === location.origin && /\.(js|css)$/.test(url.pathname) && !url.pathname.endsWith('/sw.js')) {
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.origin + url.pathname, copy)); } return res; });   // utan ?v=, så att varje fil bara sparas en gång
    e.respondWith(netFirst(req, net, () => caches.match(req, { ignoreSearch: true })));
    return;
  }

  // Ikoner, kartbibliotek och typsnitt: cachen först, uppdateras i bakgrunden
  if (url.origin === location.origin || /unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit || Response.error());
      return hit || withTimeout(net, WAIT * 2).catch(() => Response.error());
    })));
  }
});

/* Kartrutor hämtas med CORS så att de kan sparas utan att ta orimligt mycket plats.
   Bara rutor du faktiskt tittat på sparas, inga hela områden laddas ner i förväg. */
let tilePuts = 0;
async function tile(req) {
  const c = await caches.open(TILES);
  try {
    const res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
    if (res.ok) {
      c.put(req.url, res.clone()).then(() => { if (++tilePuts % 100 === 0) trimTiles(c); }).catch(() => {});
      return res;
    }
    return (await c.match(req.url)) || res;
  } catch (err) {
    const hit = await c.match(req.url);
    if (hit) return hit;
    try { return await fetch(req); } catch (e2) { return new Response('', { status: 504 }); }
  }
}
async function trimTiles(c) {
  const keys = await c.keys();
  for (let i = 0; i < keys.length - TILE_MAX; i++) await c.delete(keys[i]);
}
