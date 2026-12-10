/* Metedagboken – gör att appen öppnas även utan nät.
   Själva appen hämtas från nätet när det finns (så nya versioner kommer direkt) och från cachen annars. */
const VERSION = '2026-12-10b';
const CACHE = 'metedagboken-' + VERSION;
const TILES = 'mdb-kartrutor';   // kartrutor du tittat på, så att kartan syns vid vattnet utan nät
const TILE_MAX = 3000;            // ungefär 50–100 MB, de äldsta rensas bort
const CORE = ['./', './index.html', './app.js', './js/bilder-vader.js', './js/lista.js', './js/vatten.js', './js/individer.js', './js/aterfangst.js', './js/fjall.js', './js/fjall-worker.js', './js/statistik.js', './js/live.js', './js/formular.js', './js/synk.js', './js/import.js', './js/start.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png', './wrapped.mp3', './storfisk.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('metedagboken-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Kartbilder: från nätet när det går (och sparas), annars från cachen
  if (/(^|\.)arcgisonline\.com$|(^|\.)tile\.openstreetmap\.org$/.test(url.hostname) && /\/tile\/|\.png$/.test(url.pathname)) {
    e.respondWith(tile(req));
    return;
  }
  // Inloggning, synk och väder går alltid direkt mot nätet
  if (/googleapis\.com|accounts\.google\.com|googleusercontent\.com|open-meteo\.com|arcgisonline\.com|openstreetmap\.org/.test(url.hostname)) return;

  // Själva sidan: nätet först, cachen om man är offline
  if (req.mode === 'navigate' || (url.origin === location.origin && /\/(index\.html)?$/.test(url.pathname))) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
        return res;
      }).catch(() => caches.match('./index.html').then(m => m || caches.match('./')))
    );
    return;
  }

  // Appens kod och utseende: nätet först så att nya versioner alltid följs åt, cachen offline
  if (url.origin === location.origin && /\.(js|css)$/.test(url.pathname) && !url.pathname.endsWith('/sw.js')) {
    e.respondWith(
      fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Ikoner, kartbibliotek och typsnitt: cachen först, uppdateras i bakgrunden
  if (url.origin === location.origin || /unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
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
