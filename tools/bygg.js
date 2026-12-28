/* Bygger appen till mappen dist/ för publicering (Cloudflare: "npm run build", sedan "npx wrangler deploy", se wrangler.jsonc).
   Egna js- och css-filer minifieras (kommentarer bort, lokala namn förkortas). Namn på toppnivå behålls,
   eftersom filerna är vanliga skript som delar globala namn. sw.js kopieras som den är.
   Bara filer som appen behöver tas med: inga tester, verktyg, anteckningar eller CLAUDE.md. */
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const { ALL } = require('./headers');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist');
const BANNER = '/*! Metedagboken. Copyright (c) Simon. Alla rättigheter förbehållna. Se LICENSE. */';

// Det som publiceras. Mappar tas med i sin helhet.
const FILES = ['index.html', 'integritet.html', 'app.css', 'app.js', 'sw.js', 'manifest.webmanifest', 'storfisk.json', 'wrapped.mp3',
  'anthropic-sdk-1.8.0.js', 'LICENSE', 'apple-touch-icon.png', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const DIRS = ['js', 'vendor', '.well-known', 'ladda-ner'];   // .well-known/assetlinks.json kopplar Android-appen till sidan
// Minifieras inte: redan minifierade bibliotek och service workern
const KEEP = /^(vendor\/|anthropic-sdk-|sw\.js$)/;

function files(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? files(dir + '/' + e.name) : [dir + '/' + e.name]);
}

fs.rmSync(OUT, { recursive: true, force: true });
let before = 0, after = 0;
for (const rel of [...FILES, ...DIRS.flatMap(files)]) {
  const src = path.join(ROOT, rel), dst = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const ext = path.extname(rel);
  if (KEEP.test(rel) || !['.js', '.css'].includes(ext)) { fs.copyFileSync(src, dst); continue; }
  const code = fs.readFileSync(src, 'utf8');
  const res = esbuild.transformSync(code, { loader: ext.slice(1), minify: true, legalComments: 'none', charset: 'utf8' });
  fs.writeFileSync(dst, BANNER + '\n' + res.code);
  before += code.length; after += res.code.length;
}
// Värdens inställningar: skyddet i tools/headers.js för alla filer, och service workern ska alltid hämtas färsk
fs.writeFileSync(path.join(OUT, '_headers'), [
  '/*', ...Object.entries(ALL).map(([k, v]) => `  ${k}: ${v}`), '',
  '/sw.js', '  Cache-Control: no-cache', '',
  '/ladda-ner/*', '  Content-Type: application/vnd.android.package-archive', '  Cache-Control: no-cache', ''].join('\n'));
console.log(`Byggt till dist/: egen kod ${Math.round(before / 1024)} kB → ${Math.round(after / 1024)} kB`);
