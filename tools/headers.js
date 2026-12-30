/* Svarshuvuden för appen. Används av tools/bygg.js (skrivs till dist/_headers, som Cloudflare läser) och av testservern i
   tests/run.js, så att reglerna alltid provas. GitHub Pages kan inte skicka egna huvuden.
   CSP: vilka adresser appen får hämta från och prata med. Börjar appen använda en ny tjänst måste den läggas till här.
   Service workern lyder också under connect-src, så allt den hämtar (kartrutor, typsnitt) måste stå där och inte bara under
   img-src eller font-src. Kod direkt i HTML (onclick="…", <script>…</script>) är spärrad. */
const TILES = 'https://server.arcgisonline.com https://tile.openstreetmap.org';
const GOOGLE_PHOTOS = 'https://*.googleusercontent.com';
const CSP = {
  'default-src': "'self'",
  'script-src': "'self' https://accounts.google.com/gsi/client",
  'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
  'font-src': "'self' https://fonts.gstatic.com",
  'img-src': `'self' data: blob: ${TILES} ${GOOGLE_PHOTOS} https://metedagboken.goatcounter.com`,
  'media-src': "'self' blob: data:",
  'worker-src': "'self'",
  'connect-src': ["'self' data: blob:", TILES, 'https://fonts.googleapis.com https://fonts.gstatic.com',
    'https://accounts.google.com https://www.googleapis.com https://photospicker.googleapis.com', GOOGLE_PHOTOS,   // Google: inloggning, Drive, Foto
    'https://api.dropboxapi.com https://content.dropboxapi.com', 'https://login.microsoftonline.com https://graph.microsoft.com',
    'https://metedagboken-vader.simon-kjaeldgaardgreising.workers.dev',   // vädret i Sverige, se wxOpen
    'https://api.open-meteo.com https://archive-api.open-meteo.com https://geocoding-api.open-meteo.com',
    'https://opendata-download-hydroobs.smhi.se https://opendata-download-ocobs.smhi.se',
    'https://api.anthropic.com', 'https://metedagboken.goatcounter.com'].join(' '),
  'frame-src': 'https://accounts.google.com',
  'object-src': "'none'",
  'base-uri': "'none'",
  'form-action': "'self'",
  'frame-ancestors': "'none'",
};
module.exports = {
  // Gäller alla filer
  ALL: {
    'X-Robots-Tag': 'noindex, nofollow',
    'Content-Security-Policy': Object.entries(CSP).map(([k, v]) => k + ' ' + v).join('; '),
    'X-Frame-Options': 'DENY',
  },
};
