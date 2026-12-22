# Metedagboken

Metedagboken är loggboken för specimen- och karpmetare. Det är en webbapp (PWA) som körs i webbläsaren på mobil och dator, kan installeras på hemskärmen och fungerar offline.

Appen har ingen egen server. Allt sparas i användarens webbläsare (IndexedDB) och synkas till användarens eget Google Drive eller Dropbox. Sidan är dold för sökmotorer (`noindex, nofollow`).

Återkoppling och diskussion sker i Facebook-gruppen **Metedagboken – Testning och diskussion**.

## Funktioner

- **Pass**: vattendrag, swim, datum (även flera dygn), tid, målart, metod, bete och rigg, vattentemperatur, egen väderanteckning och anteckningar.
- **Startsidan Idag**: dagens prognos, säsongen, att mäska idag, inköpslistan, senaste passet och året hittills. Delarna väljs under Inställningar.
- **Mitt fiskeår**: årets höjdpunkter som en bild (JPG, story 9:16 eller inlägg 4:5) att dela, med möjlighet att dölja vattennamn.
- **Live-läge**: starta passet vid vattnet och logga fisk, runs, tappade fiskar, mäskning, riggbyten och anteckningar med stora knappar. Passet sparas löpande och fylls i automatiskt när det avslutas.
- **Spö för spö**: varje spö (valfritt antal) får egna wraps, riktmärke, bete, rigg och plats, och byten under passet sparas med klockslag. I live-läget väljer du spö när du loggar fisk eller run. Statistiken visar runs och fisk per 10 timmar per bete, rigg, avstånd och spö.
- **Båt och is**: välj "Fiske från" på passet, så sparas telefonens position på varje fisk och run.
- **Fångst**: art, antal, längd, vikt, dag och tid, bete, wraps och riktmärke (med bild från kastplatsen och markering), notering och flera bilder per fisk.
- **Väder i efterhand** från Open-Meteo för passets tid och plats (historik från 1940), plus månfas.
- **Vädret dagarna före**: temperatur, vind, regn och tryck de tre dagarna före passet, och om vinden legat på mot swimmet (kräver utmarkerade swims eller djupkarta). Statistik per vatten för vind mot, längs och från swimmet.
- **Swims**: markera en punkt eller ett område på satellitkartan, med bilder och beskrivning. Slå ihop swims genom att dra dem till varandra.
- **Mäskning**: datum och tid, beten och mängder, metod, wraps och riktmärke, koordinater (bait boat/GPS), karta och bilder. Mäska igen med en knapptryckning, sparade blandningar, mäskningskampanjer med påminnelse om när det är dags, och analysen "Ger mäskningen något?". Kopplas till passen efteråt.
- **Vattendrag**: översikt med karta, swims, pass och klickbara nyckeltal.
- **Vattenföring från SMHI** (rinnande vatten): koppla ett vatten eller en swim till en mätstation och se flödet, om det är lågt/normalt/högt för årstiden, trenden och hur fisket gått vid olika flöden. Flödet syns också per dag under "Dagarna före", när du startar ett pass och i live-läget. Ligger en station inom 4 km föreslår appen den. Data hämtas direkt från SMHI:s öppna data.
- **Djupkarta**: importera mätdata från Deeper Lakebook (CSV) per vatten. Djupkarta och djupkurvor visas på satellitkartan, och djupet syns där betet låg.
- **Plats för betet**: ange var betet låg på kartan, med koordinater eller från en GPX-fil (bait boat, GPS). Fångstpunkterna kan exporteras som GPX.
- **Statistik och prognos**: vad som ger fisk (tryck, trend, tid på dygnet, vind, moln, månfas, vattentemperatur, förmäskning, säsong), filtrerbart på period, vatten och art, och chans till fångst de kommande 7 dagarna.
- **Individer och återfångster**: koppla fångster till enskilda fiskar, med tillväxtkurva, viktförändring och bildjämförelse sida vid sida. Frivillig AI-jämförelse av fjällmönster med Claude via användarens egen Anthropic-nyckel (sparas bara på enheten, debiteras användarens eget konto).
- **Säsongshjul (beta)** under Prognos: årets halvmånader per art, i läget Mängdfiske eller Specimenfiske (stor fisk = reggagränsen), med toppfönster och nu-visare. Utgår från grunddata (`SEASON_PRIOR` i app.js) som successivt ändras efter egna registreringar.
- **Personliga rekord och reggor** enligt Sportfiskarnas Storfiskregister (minimivikterna läggs in i appen).
- **Tacklebox**: spara riggar med krok, tafs och sänke. De föreslås när du lägger ut ett spö, med statistik per rigg.
- **Sällskap och fångstman**: vilka du fiskade med och vem som fick fisken. Andras fiskar räknas inte som dina rekord.
- **Mål för året**: sätts i januari (eller när som helst) och följs upp på startsidan.
- **Export till Excel** (CSV) och påminnelse om säkerhetskopia efter 30 dagar utan synk eller export.
- **Inköpslista**: skriv upp det du behöver köpa när du kommer på det och bocka av när du handlat. Synkas mellan enheter.
- **Album** med alla fångstbilder och en tidslinje på passlistan.
- **Inställningar** per enhet: ljust eller mörkt tema, vad diagrammet på passkorten visar (lufttryck, temperatur, vind, moln eller nederbörd) och om väderrad och bilder visas.
- **Synk** mellan mobil och dator via en egen appmapp i ditt Google Drive eller Dropbox, och bilder från Google Foto. Dagböckerna ligger alltid hos användaren själv.

## Filer

Appen består av vanliga statiska filer i repots rot. Det finns inget byggsteg.

| Fil | Innehåll |
| --- | --- |
| `index.html` | Sidans struktur och dialoger |
| `app.js` | All logik: dagbok, kartor, väder, statistik, synk, ändringslogg |
| `app.css` | Utseendet, ljust och mörkt tema |
| `sw.js` | Service worker som gör att appen öppnas utan nät |
| `manifest.webmanifest` och ikonerna | Gör att appen kan installeras med egen ikon |
| `anthropic-sdk-1.8.0.js` | Anthropics JavaScript-bibliotek (Apache-2.0, licens i `vendor/anthropic-sdk/LICENSE`). Laddas bara när någon använder AI-jämförelsen |
| `tests/` | Automatiska tester (se nedan) |
| `.github/workflows/test.yml` | Kör testerna på GitHub vid varje push |
| `CLAUDE.md` | Arbetsanteckningar för Claude |
| `FUNKTIONER.md` | Hur varje funktion är byggd (slås upp vid behov) |

Externa källor som appen hämtar direkt från användarens webbläsare:

- **Open-Meteo**: väder i efterhand och prognos.
- **SMHI hydroobs**: vattenföring per dygn.
- **Leaflet 1.9.4** (från unpkg): kartor.

## Publicering

Appen publiceras med **GitHub Pages** från grenen `main`, mappen `/ (root)` (**Settings → Pages → Deploy from a branch**). En push till `main` ligger ute efter någon minut.

Öppna adressen på telefonen och välj **Lägg till på hemskärmen** för att installera appen.

## Ny version

1. Byt versionsnummer på alla fyra ställen. Formatet är `ÅÅÅÅ-MM-DD` plus en bokstav, till exempel `2026-12-07c`:
   - `index.html`: texten "Appversion …" samt `?v=` på `app.js` och `app.css`
   - `sw.js`: `VERSION`

   Det går enklast med `sed`, till exempel:
   ```
   sed -i 's/2026-12-07c/2026-12-08a/g' index.html sw.js
   ```
   Versionsnumret i `?v=` gör att webbläsaren aldrig blandar en ny sida med gammal kod, och ett nytt `VERSION` i `sw.js` byter offline-cachen.
2. Lägg till en post överst i `NYHETER` i `app.js`: `{id:'<version>',punkter:[...]}`. Användaren ser bara poster som är nyare än sitt senaste besök. Överst i `app.js` finns också `VALKOMMEN`, som visas en gång för nya användare. Båda kan öppnas igen under **Inställningar**.
3. Kör testerna och pusha till `main`.

## Tester

Mappen `tests/` innehåller tester som kör appen i en riktig webbläsare (Playwright med Chromium) med påhittad testdata. Open-Meteo, Google Drive och Dropbox ersätts av låtsasversioner i `tests/mock.js`, och testdatan ligger i `tests/fixtures.js`.

```
npm install
npx playwright install chromium
npm test
```

Med `node tests/run.js <filter>` körs bara de tester vars namn matchar filtret. `npm start` startar en enkel lokal server på <http://localhost:8000>.

Testerna körs också automatiskt med **GitHub Actions** vid varje push och pull request (fliken **Actions**). En grön bock betyder att alla tester gick igenom.

## Synk (görs en gång av den som driver appen)

Nycklarna står överst i `app.js` och gäller då för alla användare. De kan också klistras in per enhet under **Synk & backup → Inställningar för synk**, där samma steg finns beskrivna i appen.

- **Dropbox** (`DROPBOX_APP_KEY`): skapa en app på <https://www.dropbox.com/developers/apps> med *Scoped access* och *App folder*, ge den `files.content.read` och `files.content.write`, och lägg till appens adress som redirect URI. Dropbox-appar i utvecklingsläge räcker till 500 användare.
- **Google Drive och Google Foto** (`GOOGLE_CLIENT_ID`): skapa ett projekt på <https://console.cloud.google.com/>, aktivera **Google Drive API** och **Google Photos Picker API**, lägg till scopes `.../auth/drive.appdata` och `.../auth/photospicker.mediaitems.readonly`, och skapa en klient av typen *Web application* med `https://<ditt-användarnamn>.github.io` under **Authorized JavaScript origins**. Google visar "Google har inte verifierat appen". Välj **Avancerat → Fortsätt**.
- **OneDrive** (`ONEDRIVE_CLIENT_ID`): förberett men tomt. Så länge nyckeln är tom visas alternativet inte.

## Bra att veta

- Vid krock gäller den senast ändrade versionen av en post. Raderade poster sparas som en markering så att raderingen följer med i synken.
- Google-inloggningen gäller ungefär en timme, sedan trycker man på **Synka** igen. Dropbox håller sig inloggad.
- Exportera en säkerhetskopia (.json, med bilder) då och då under **Synk & backup**.
- Prognosen är statistik på dina egna pass. Med färre än 25 pass vägs allmänna tumregler in.
- AI-jämförelsen använder bara användarens egen Anthropic-nyckel, som sparas på enheten och aldrig synkas.

**Lägg aldrig exportfiler, säkerhetskopior eller annan personlig data i repot.** Det är publikt. `.gitignore` stoppar de vanligaste filnamnen.

## Licens

Alla rättigheter förbehållna, se `LICENSE`. Tredjepartsbiblioteken i `vendor/` och `anthropic-sdk-1.8.0.js` har egna licenser.
