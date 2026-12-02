# Metedagboken

Metedagboken – loggboken för specimen- och karpmetare. Körs i webbläsaren (mobil och dator) och består av en enda fil, `index.html`.

- **Pass**: vattendrag, swim, datum (även flera dygn), tid, målart, metod, bete och rigg, vattentemperatur, egen väderanteckning och anteckningar.
- **Startsidan Idag**: dagens prognos, säsongen, att mäska idag, inköpslistan, senaste passet och året hittills. Delarna väljs under Inställningar.
- **Mitt fiskeår**: årets höjdpunkter som en bild (JPG, story 9:16 eller inlägg 4:5) att dela, med möjlighet att dölja vattennamn.
- **Live-läge**: starta passet vid vattnet och logga fisk, runs, tappade fiskar, mäskning, riggbyten och anteckningar med stora knappar. Passet sparas löpande och fylls i automatiskt när det avslutas.
- **Fångst**: art, antal, längd, vikt, dag och tid, bete, wraps och riktmärke (med bild från kastplatsen och markering), notering och flera bilder per fisk.
- **Väder i efterhand** från Open-Meteo för passets tid och plats (historik från 1940), plus månfas.
- **Vädret dagarna före**: temperatur, vind, regn och tryck de tre dagarna före passet, och om vinden legat på mot swimmet (kräver utmarkerade swims eller djupkarta). Statistik per vatten för vind mot, längs och från swimmet.
- **Swims**: markera en punkt eller ett område på satellitkartan, med bilder och beskrivning. Slå ihop swims genom att dra dem till varandra.
- **Mäskning**: datum och tid, beten och mängder, metod, wraps och riktmärke, koordinater (bait boat/GPS), karta och bilder. Mäska igen med en knapptryckning, sparade blandningar, mäskningskampanjer med påminnelse om när det är dags, och analysen "Ger mäskningen något?". Kopplas till passen efteråt.
- **Vattendrag**: översikt med karta, swims, pass och klickbara nyckeltal.
- **Vattenföring från SMHI** (rinnande vatten): koppla ett vatten till en mätstation och se flödet, om det är lågt/normalt/högt för årstiden, trenden och hur fisket gått vid olika flöden. Data hämtas direkt från SMHI:s öppna data.
- **Djupkarta**: importera mätdata från Deeper Lakebook (CSV) per vatten. Djupkarta och djupkurvor visas på satellitkartan, och djupet syns där betet låg.
- **Plats för betet**: ange var betet låg på kartan, med koordinater eller från en GPX-fil (bait boat, GPS). Fångstpunkterna kan exporteras som GPX.
- **Statistik och prognos**: vad som ger fisk (tryck, trend, tid på dygnet, vind, moln, månfas, vattentemperatur, förmäskning, säsong), filtrerbart på period, vatten och art, och chans till fångst de kommande 7 dagarna.
- **Individer och återfångster**: koppla fångster till enskilda fiskar, med tillväxtkurva, viktförändring och bildjämförelse sida vid sida. Frivillig AI-jämförelse av fjällmönster med Claude via användarens egen Anthropic-nyckel (sparas bara på enheten, debiteras användarens eget konto).
- **Säsongshjul (beta)** under Prognos: årets halvmånader per art, i läget Mängdfiske eller Specimenfiske (stor fisk = reggagränsen), med toppfönster och nu-visare. Utgår från grunddata (`SEASON_PRIOR` i app.js) som successivt ändras efter egna registreringar.
- **Personliga rekord och reggor** enligt Sportfiskarnas Storfiskregister (minimivikterna läggs in i appen).
- **Inköpslista**: skriv upp det du behöver köpa när du kommer på det och bocka av när du handlat. Synkas mellan enheter.
- **Album** med alla fångstbilder och en tidslinje på passlistan.
- **Inställningar** per enhet: ljust eller mörkt tema, vad diagrammet på passkorten visar (lufttryck, temperatur, vind, moln eller nederbörd) och om väderrad och bilder visas.
- **Synk** mellan mobil och dator via en egen appmapp i ditt Google Drive eller Dropbox, och bilder från Google Foto. Dagböckerna ligger alltid hos användaren själv.

## 1. Publicera appen (GitHub Pages, gratis)

1. Skapa ett repo på GitHub, t.ex. `fiskedagbok`, och lägg upp `index.html`.
2. Gå till **Settings → Pages** och välj **Deploy from a branch**, branch `main`, mapp `/ (root)`.
3. Efter någon minut ligger appen på `https://<ditt-användarnamn>.github.io/fiskedagbok/`.
4. Öppna adressen på telefonen och välj **Lägg till på hemskärmen**.

## 2. Aktivera Google-synk och Google Foto (en gång, ca 10 min)

1. Gå till <https://console.cloud.google.com/> och skapa ett projekt.
2. **APIs & Services → Library**: aktivera **Google Drive API** och **Google Photos Picker API**.
3. **Google Auth Platform**:
   - *Branding*: appnamn och din e-post.
   - *Audience*: External. Lägg till ditt Gmail-konto under **Test users**.
   - *Data access*: lägg till scopes `.../auth/drive.appdata` och `.../auth/photospicker.mediaitems.readonly`.
4. **Clients → Create client → Web application**. Under **Authorized JavaScript origins** lägger du till `https://<ditt-användarnamn>.github.io`.
5. Kopiera **Client ID** och skriv in det i `GOOGLE_CLIENT_ID` högst upp i skriptet i `index.html`. Alternativt klistrar du in det under **Synk & backup** i appen på varje enhet.

Google visar "Google har inte verifierat appen". Välj **Avancerat → Fortsätt**. Appen är bara din och kan bara se sina egna filer i Drive.

## Bra att veta

- Data ligger lokalt i webbläsaren (IndexedDB) och synkas till Drive när du är inloggad. Inloggningen gäller ungefär en timme. Därefter trycker du på **Synka** i sidhuvudet.
- Vid krock gäller den senast ändrade versionen av ett pass.
- Exportera en säkerhetskopia (.json, med bilder) då och då under **Synk & backup**.
- Prognosen är statistik på dina egna pass. Med färre än 25 pass vägs allmänna tumregler in.

## Välkomstruta och nyheter

Överst i `app.js` finns två textblock:

- `VALKOMMEN` visas en gång för den som öppnar appen för första gången.
- `NYHETER` är ändringsloggen. Lägg till en post överst med appversionen som `id`, så ser befintliga användare bara det som är nytt sedan deras senaste besök.

Båda kan öppnas igen under **Inställningar**.

## Filer som hör till appen

GitHub Pages behöver de här filerna i repots rot:

- `index.html` – sidans struktur
- `app.js` – appens funktioner
- `app.css` – utseendet
- `sw.js` – gör att appen fungerar offline
- `anthropic-sdk-1.8.0.js` – Anthropics officiella JavaScript-bibliotek (Apache-2.0, licens i `LICENSE-anthropic-sdk.txt`), laddas bara när någon använder AI-jämförelsen
- `manifest.webmanifest` och ikonerna (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`) – gör att appen kan installeras med egen ikon

Ladda alltid upp `index.html`, `app.js` och `app.css` tillsammans när du uppdaterar, så att de hör till samma version. `index.html` hämtar `app.js?v=…` och `app.css?v=…` med versionsnumret, så att webbläsaren aldrig blandar en ny sida med gammal kod. Byt versionsnumret där (och i `sw.js`) vid varje ny version.

## Tester

Mappen `tests/` innehåller automatiska tester som kör igenom appen i en riktig webbläsare med påhittad testdata (ingen riktig dagboksdata) och låtsasversioner av Google, väder och karta:

```
npm install
npx playwright install chromium
npm test
```

Testerna körs också automatiskt på GitHub vid varje uppladdning (fliken **Actions**). En grön bock betyder att allt fungerar.

Lägg aldrig upp exportfiler eller säkerhetskopior av dagboken i repot – det är publikt.
