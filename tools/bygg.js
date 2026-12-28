/* Bygger appen till mappen dist/ för publicering (Cloudflare: "npm run build", sedan "npx wrangler deploy", se wrangler.jsonc).
   Egna js- och css-filer minifieras (kommentarer bort, lokala namn förkortas). Namn på toppnivå behålls,
   eftersom filerna är vanliga skript som delar globala namn. sw.js kopieras som den är.
   "npm run build:test" bygger testappen (test.metedagboken.se): samma kod och samma bygge, bara namn, ikoner och Android-paketet byts.
   Bara filer som appen behöver tas med: inga tester, verktyg, anteckningar eller CLAUDE.md. */
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const { ALL } = require('./headers');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist');
const TEST = process.argv[2] === 'test', APK = TEST ? 'metedagboken-test.apk' : 'metedagboken.apk';
const BANNER = '/*! Metedagboken. Copyright (c) Simon. Alla rättigheter förbehållna. Se LICENSE. */';

// Det som publiceras. Mappar tas med i sin helhet.
const FILES = ['index.html', 'integritet.html', 'app.css', 'app.js', 'sw.js', 'manifest.webmanifest', 'storfisk.json', 'wrapped.mp3',
  'anthropic-sdk-1.8.0.js', 'LICENSE', 'apple-touch-icon.png', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const DIRS = ['js', 'vendor', '.well-known'];   // .well-known/assetlinks.json kopplar Android-appen till sidan
// Minifieras inte: redan minifierade bibliotek och service workern
const KEEP = /^(vendor\/|anthropic-sdk-|sw\.js$)/;

function files(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? files(dir + '/' + e.name) : [dir + '/' + e.name]);
}

fs.rmSync(OUT, { recursive: true, force: true });
let before = 0, after = 0;
for (const rel of [...FILES, 'ladda-ner/' + APK, ...DIRS.flatMap(files)]) {
  const src = path.join(ROOT, rel), dst = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const ext = path.extname(rel);
  if (KEEP.test(rel) || !['.js', '.css'].includes(ext)) { fs.copyFileSync(src, dst); continue; }
  const code = fs.readFileSync(src, 'utf8');
  const res = esbuild.transformSync(code, { loader: ext.slice(1), minify: true, legalComments: 'none', charset: 'utf8' });
  fs.writeFileSync(dst, BANNER + '\n' + res.code);
  before += code.length; after += res.code.length;
}
// Testappens namn, ikoner (testapp/) och paketnamn. Varje byte måste träffa, annars stoppas bygget.
if (TEST) {
  const byt = (rel, ...pairs) => {
    const f = path.join(OUT, rel); let s = fs.readFileSync(f, 'utf8');
    for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${rel}: hittar inte ${a}`); s = s.replace(a, b); }
    fs.writeFileSync(f, s);
  };
  byt('manifest.webmanifest', ['"name": "Metedagboken"', '"name": "Metedagboken Test"'], ['"short_name": "Metedagboken"', '"short_name": "Mete Test"']);
  byt('index.html', ['<title>Metedagboken<', '<title>Metedagboken Test<'], ['-title" content="Metedagboken"', '-title" content="Mete Test"'], ['application-name" content="Metedagboken"', 'application-name" content="Metedagboken Test"']);
  byt('.well-known/assetlinks.json', ['"se.metedagboken.app"', '"se.metedagboken.app.test"']);
  for (const f of files('testapp')) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, path.basename(f)));
}
// Värdens inställningar: skyddet i tools/headers.js för alla filer, och service workern ska alltid hämtas färsk
fs.writeFileSync(path.join(OUT, '_headers'), [
  '/*', ...Object.entries(ALL).map(([k, v]) => `  ${k}: ${v}`), '',
  '/sw.js', '  Cache-Control: no-cache', '',
  '/ladda-ner/*', '  Content-Type: application/vnd.android.package-archive', '  Cache-Control: no-cache', ''].join('\n'));
console.log(`Byggt ${TEST ? 'testappen ' : ''}till dist/: egen kod ${Math.round(before / 1024)} kB → ${Math.round(after / 1024)} kB`);
