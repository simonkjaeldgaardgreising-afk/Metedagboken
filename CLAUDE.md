# Metedagboken – arbetsanteckningar för Claude

Läses automatiskt i nya Claude-sessioner med det här repot, så håll den kort: bara regler, filöversikt och fallgropar. Hur varje funktion är byggd och varför står i `FUNKTIONER.md`.

- **Innan du ändrar en funktion:** sök i `FUNKTIONER.md` (`grep -n -i "omslag" FUNKTIONER.md`), på funktionens namn, id eller klass. Varje funktion är en punkt på en rad. Läs inte hela filen, den är nästan 50 kB.
- **När en ny version släpps:** lägg en punkt överst i `FUNKTIONER.md` (eller rätta den som finns) och uppdatera versionen under "Läget nu" här. Skriv bara här om det är en ny regel, en ny fil eller en ny fallgrop.

## Om projektet
- PWA (loggbok) för karp- och specimenmetare. Publiceras med GitHub Pages från `main`, mappen roten.
- Ägaren är svensk. **All text i appen och alla svar ska vara på svenska.** Svara kort och konkret.
- Ingen server. Data ligger i webbläsaren (IndexedDB) och synkas till användarens egen Google Drive eller Dropbox. Ägaren vill inte ha GDPR-ansvar, så ingen egen server och ingen hantering av andras data.
- Sidan ska inte synas i sökmotorer (meta `noindex, nofollow`).
- Återkoppling går via Facebook-gruppen "Metedagboken – Testning och diskussion", inte GitHub.

## Arbetssätt
- Gör ändringen, testa, höj versionen, uppdatera ändringsloggen och pusha till grenen `test` (testappen, test.metedagboken.se). När ägaren har provat och sagt ja: slå ihop exakt samma ändring till `main` (skarpa appen). Skillnader mellan apparna får bara gå genom `TESTAPP` i `app.js` och `tools/bygg.js test`.
- Hämta alltid `origin/main` och `origin/test` först: flera trådar arbetar samtidigt, och `test` kan innehålla annat som ägaren inte godkänt än. Slå därför ihop din egen ändring till `main`, inte hela `test`. Har `main` kommit längre: slå ihop `main` till `test`.
- Ta en sak i taget och kontrollera efteråt att inget annat gått sönder.
- Ägarens regel (2026-12-28): en testapp ska vara exakt likadan som den skarpa i grunden (samma kod, samma bygge, båda via Chrome). Prova aldrig något i en app som är byggd på ett annat sätt.
- Bygg inga nya funktioner utan ägarens klartecken. Idéer sparas i listan längre ner.
- **Lägg aldrig exportfiler, säkerhetskopior eller personlig data i repot** (se `.gitignore`).
- Ingen data som bygger på antaganden eller uppskattningar (till exempel beräknad vattentemperatur). Bara uppmätt eller officiell data.
- AI-funktionen använder enbart användarens egen Anthropic-nyckel (`fd_claude_key` i localStorage, synkas aldrig). Ägaren får aldrig debiteras.

## Version och ändringslogg
- Versionen står i `index.html` (Appversion-texten och `?v=` på `app.css` och varje skript, 19 ställen) och i `sw.js` (`VERSION`). Formatet är `ÅÅÅÅ-MM-DD` plus en bokstav, till exempel `2026-12-07c`. Datumet ska vara dagens datum (svensk tid). Tar bokstäverna slut fortsätter man med två efter z (`2026-12-08za`, `zb` …), aldrig med nästa dag, eftersom ändringsloggen visar datumet. (Undantag: 2026-12-09a–h släpptes den 8 december.) Byt alla med `sed -i 's/GAMMAL/NY/g' index.html sw.js`.
- Ändringsloggen ligger i `NYHETER` överst i `app.js`, nyaste först: `{id:'<version>',punkter:[...]}`. Användaren ser bara poster som är nyare än sitt senaste besök.

## Bygge och publicering
- `npm run build` (`tools/bygg.js`, esbuild) bygger `dist/`: egna js/css minifieras (namn på toppnivå behålls, filerna är vanliga skript), `sw.js`, `vendor/` och SDK:n kopieras som de är, plus `_headers` (från `tools/headers.js`: noindex och CSP; sw.js utan cache). Tester, verktyg och anteckningar tas inte med. Ny fil i appen: lägg till den i `FILES`/`DIRS` i `tools/bygg.js` om den inte ligger i `js/` eller `vendor/`.
- `npm run build:test` bygger testappen: samma filer, men namn, ikoner (`testapp/`, ritas av `tools/testikoner.py`) och paketnamnet i `assetlinks.json` byts. Cloudflare kör den från grenen `test` med `npx wrangler deploy -c wrangler.test.jsonc` (egen worker, `metedagboken-test`).
- `MDB_ROOT=dist node tests/run.js` kör testerna mot bygget (2026-12-21: 947 av 947 gröna).
- Flytt planerad (2026-12-21, Simons beslut): Cloudflare (Workers med statiska filer, `wrangler.jsonc`, namnet `metedagboken`) med metedagboken.se (köpt hos one.com). Cloudflare bygger från repot: build `npm run build`, deploy `npx wrangler deploy` (publicerar `dist/`). GitHub Pages-adressen ska fungera tills användarna flyttat sina dagböcker.

- Android-paketet för Google Play (TWA, `se.metedagboken.app`) ligger i `android/`, se `android/LÄSMIG.md`. Signeringsnyckeln får aldrig in i repot. `.well-known/assetlinks.json` kopplar paketet till sidan, byt inte namn på den och ta inte bort den. Testarna laddar ner `ladda-ner/metedagboken.apk` (Synk & backup): lägg dit det nya paketet när appen ändras.

## Tester
- `npm install`, sedan `node tests/run.js [filter]` (Playwright med Chromium). Kör bara berörda tester under arbetet (filter = del av testets namn). Hela sviten körs en gång före push och ska vara grön. Ändras bara anteckningar behövs inga tester.
- `tests/mock.js` innehåller låtsas-API:er för Open-Meteo, Drive och Dropbox. `wxOpts.dir` styr vindriktningen. Övriga externa tjänster mockas med `ctx.route` i testet.
- Kontrollera utseendet med skärmdumpar i mobilbredd (390 px) och datorbredd.

## Struktur
- `index.html`, `app.css`, `sw.js` (offline-cache) och `manifest.webmanifest`.
- Koden är vanliga skript (inte moduler) som delar samma globala namn och laddas i ordning från `index.html`:
  - `app.js`: NYHETER, inloggningsnycklar, grundfunktioner (`$`, `esc`, `fmt`, datum) och lagring (IndexedDB).
  - `js/bilder-vader.js`: EXIF, RAW/CR3/HEIC, väder, fångstmodellen, personbästa.
  - `js/lista.js`: passlistan, tidslinjen, beten.
  - `js/vatten.js`: säsongshjulet (`SHOW_WHEEL`), dagarna före och vind mot swim, vattenföring, vattenstånd, djupkarta, hitta tillbaka, tidigare platser, namnbyte på vatten.
  - `js/platssok.js`: platssökning på namn (`placeSearch`, `geoSearch`).
  - `js/individer.js`: individer, AI-jämförelse, fliken Individer, inköpslista, välkomstruta, inställningar.
  - `js/aterfangst.js`: Sök återfångster (fjällmatchning), ruta och sida på fiskbilder. Räknandet sker i `js/fjall-worker.js`, som laddar `js/fjall.js` (SIFT + RANSAC i ren JavaScript, utan beroenden). De två sista laddas inte av `index.html` men ligger i `CORE`.
  - `js/statistik.js`: statistik, prognos, vattendrag och rekord, album, Mitt fiskeår, dela fångst.
  - `js/live.js`: Idag, live-läget, spön, CSV, sällskap, mål, Storfiskregistret.
  - `js/tackle.js`: Tacklebox med riggar, beten, betets kategorier, bilder och ikoner (`TB_ICONS`).
  - `js/spar.js`: spårning under passet (GPS i Android-appen), swim-avkänning, tidslinje och karta. Syns bara i Android-appen, fungerar från 1.3.
  - `js/kast.js`: Kastvyn (fotot mot kartan), sparas i `views` på swimmet. Nya ställen som slår ihop swims måste anropa `mergeViews()`.
  - `js/forslag.js`: egna förslagslistor i stället för `<datalist>`, bara på Android.
  - `js/kamera.js`: kameran inne i appen på Android. Nya bildfält (`accept="image/*"`) får den automatiskt.
  - `js/formular.js`: mäskning och kampanjer, passvyn, passformuläret.
  - `js/synk.js`: Google, Drive, Dropbox, OneDrive.
  - `js/import.js`: Hitta saknade pass, importera vatten.
  - `js/start.js`: säkerhetskopia, exempeldata, bakåtknappen, offline, uppstart.
  - Kod som körs direkt när en fil laddas får bara använda namn från samma eller tidigare filer (funktioner anropade från händelser går bra). Ny fil: lägg till den i `index.html` och i `CORE` i `sw.js`.
- `anthropic-sdk-1.8.0.js` är Anthropics SDK, inbäddad och laddad med `import()` vid behov (namnet står även i `LATER` i `sw.js`). Licensen finns i `vendor/anthropic-sdk/LICENSE`. Appens egen licens (`LICENSE`) är "Alla rättigheter förbehållna".
- Alla poster ligger i IndexedDB-lagret `passes` och skiljs åt med `kind`:
  - pass (ingen `kind`), `swim`, `wnote`, `mask`, `shop`, `mark`, `indiv`, `depth`, `campaign`, `waterinfo`, `bait`, `bcat`, `settings`
  - Raderade poster sparas som `{id,deleted,updatedAt}` så att raderingen följer med i synken.
- Inställningar per enhet ligger i localStorage `fd_prefs`.
- Externa källor:
  - Egen väderserver för Sverige (`wxOpen`, worker `metedagboken-vader`, byggs från grenen claude/project-thread-vwr3mg, ta inte bort den)
  - Open-Meteo (utanför Sverige och som reserv, väder i efterhand och prognos; dagarna före hämtas med start 3 dagar före passet)
  - SMHI hydroobs parameter 1 (vattenföring per dygn, station per vatten eller per swim)
  - SMHI ocobs parameter 6 och 5 (havsvattenstånd och havstemperatur per timme)
  - Leaflet 1.9.4 (ligger i `vendor/leaflet/`)

## Läget nu
- Version 2027-01-01a (bara i testappen). Detaljer i `FUNKTIONER.md`.
- Testappen ligger på test.metedagboken.se (Cloudflare, worker `metedagboken-test`, bygger bara grenen `test`, låst till ägaren; bara `/.well-known/assetlinks.json` är öppen).
- Appen ligger på metedagboken.se (Cloudflare, låst med Cloudflare Access för testarna). GitHub Pages-adressen är kvar tills testarna flyttat, sedan görs repot privat.

## Fallgropar
- Ny extern adress (karta, API, typsnitt): lägg till den i `tools/headers.js`, annars spärras den på metedagboken.se. Skriv ingen kod direkt i HTML (`onclick="…"`), den körs inte där.
- Ändras vad appen sparar eller skickar, eller vilka tjänster den använder: uppdatera integritetspolicyn `integritet.html` och datumet där. Börjar besöksräkningen samla in mer måste appen fråga om lov igen.
- Svar från Open-Meteo ska alltid gå genom `localTimes()`, annars blir tiderna en timme fel över sommar-/vintertid.
- Bilder som är på väg att sparas skyddas av `busyBlobIds()`. Nya ställen som håller osparade bilder måste läggas till där, annars städar synken bort dem.
- Leaflets `bindTooltip` och `bindPopup` tolkar text som HTML: använd alltid `esc()` på namn, datum och annan text ur dagboken.
- Ingen `isolation`/`z-index` på sidhuvudet: det gömmer plusknappen i mobilen.
- Androids tvingade mörka läge färgar om ljusa bakgrundsbilder och mörk `stroke`. Undvik dem.
- `openPhotoBox` ovanpå en öppen dialog kräver `o.parent`, annars hamnar rutan bakom.
- Statistik, PB och mål räknar bara egna fiskar (inte `c.angler`).
- Gissa aldrig vilken sida av fisken som syns. Enda godkända uppskattningen i appen är individens gissade vikt, och den är märkt som gissning.
- Nya fält på passet eller fisken ska följa med vid namnbyte, vridna bilder och synk. Se hur `env`, `cover` och `boxes` hanteras.
- Avböjt av ägaren: fiskens skick som fält, egna vattenmätningar, egna fält, kostnad per fisk. Automatisk vattentemperatur går inte (utrett, se `FUNKTIONER.md`).

## Idéer (bygg inte utan klartecken)
- Automatisk fiskruta (detektor) i stället för att dra själv. Frivillig export av bara siffror (poäng + svar) så att standardgränserna kan justeras.
- Förråd (lager) för mäskning.
- Mer ur Storfiskregistret (beten, vatten, region). Rådatan finns hos ägaren, inte i repot.
- Specimenkartan: var reggor gjorts, och storfiskvatten inom vald radie från telefonens position. Rådatan har vattennamn + län men inga koordinater (3 701 vatten, 2 165 med bara en regga), så namnen måste matchas mot SMHI:s sjöregister (SVAR); osäkra matchningar utelämnas. Kräver nytt ja från Sportfiskarna (gällande tillstånd: art och vecka) och en lägsta gräns (förslag 5 reggor) så att enskildas ställen inte pekas ut.
- Vattentemperatur från temperatur.nu (riktiga givare). Inte utrett, väntar på ägarens svar.
- Dela erfarenheter från ett vatten med andra. Nej tills vidare.
- Dela ett pass med kompisar ("suga på karamellen"): knapp i passet som öppnar delamenyn med en länk som innehåller passet (utan server; bilder som fil). Mottagaren lägger till det i sin dagbok med dubblettkoll som i Hitta saknade pass. Rollerna vänds: fiskar med mottagaren som fångstman blir hans egna, avsändarens blir andras fiskar, avsändaren hamnar i sällskapet. Ingen avisering i appen (kräver server) och ingen e-post sparas.
- Fiskekort per vatten med giltighetsdatum, påminnelse och länk till iFiske. Ägaren: vänta med det tills vidare.
