# Metedagboken – arbetsanteckningar för Claude

Läses automatiskt i nya Claude-sessioner med det här repot. Håll den uppdaterad: när en ny version släpps, uppdatera "Läget nu" och "Idéer".

## Om projektet
- PWA (loggbok) för karp- och specimenmetare. Publiceras med GitHub Pages från `main`, mappen roten.
- Ägaren är svensk. **All text i appen och alla svar ska vara på svenska.** Svara kort och konkret.
- Ingen server. Data ligger i webbläsaren (IndexedDB) och synkas till användarens egen Google Drive eller Dropbox. Ägaren vill inte ha GDPR-ansvar, så ingen egen server och ingen hantering av andras data.
- Sidan ska inte synas i sökmotorer (meta `noindex, nofollow`).
- Återkoppling går via Facebook-gruppen "Metedagboken – Testning och diskussion", inte GitHub.

## Arbetssätt
- Gör ändringen, testa, höj versionen, uppdatera ändringsloggen och pusha direkt till `main`. Ägaren laddar inte längre upp filer för hand.
- Ta en sak i taget och kontrollera efteråt att inget annat gått sönder.
- Bygg inga nya funktioner utan ägarens klartecken. Idéer sparas i listan längre ner.
- **Lägg aldrig exportfiler, säkerhetskopior eller personlig data i repot** (se `.gitignore`).
- Ingen data som bygger på antaganden eller uppskattningar (till exempel beräknad vattentemperatur). Bara uppmätt eller officiell data.
- AI-funktionen använder enbart användarens egen Anthropic-nyckel (`fd_claude_key` i localStorage, synkas aldrig). Ägaren får aldrig debiteras.

## Version och ändringslogg
- Versionen står i `index.html` (Appversion-texten och `?v=` på `app.css` och varje skript, 13 ställen) och i `sw.js` (`VERSION`). Formatet är `ÅÅÅÅ-MM-DD` plus en bokstav, till exempel `2026-12-07c`. Datumet ska vara dagens datum (svensk tid). Tar bokstäverna slut fortsätter man med två efter z (`2026-12-08za`, `zb` …), aldrig med nästa dag, eftersom ändringsloggen visar datumet. (Undantag: 2026-12-09a–h släpptes den 8 december; nästa version den 9 december blir 09i.) Byt alla med `sed -i 's/GAMMAL/NY/g' index.html sw.js`.
- Ändringsloggen ligger i `NYHETER` överst i `app.js`, nyaste först: `{id:'<version>',punkter:[...]}`. Användaren ser bara poster som är nyare än sitt senaste besök.

## Tester
- `npm install`, sedan `node tests/run.js [filter]` (Playwright med Chromium). Alla tester ska vara gröna före push.
- `tests/mock.js` innehåller låtsas-API:er för Open-Meteo, Drive och Dropbox. `wxOpts.dir` styr vindriktningen. Övriga externa tjänster mockas med `ctx.route` i testet.
- Kontrollera utseendet med skärmdumpar i mobilbredd (390 px) och datorbredd.

## Struktur
- `index.html`, `app.css`, `sw.js` (offline-cache) och `manifest.webmanifest`.
- Koden är vanliga skript (inte moduler) som delar samma globala namn och laddas i ordning från `index.html`:
  - `app.js`: NYHETER, inloggningsnycklar, grundfunktioner (`$`, `esc`, `fmt`, datum) och lagring (IndexedDB).
  - `js/bilder-vader.js`: EXIF, RAW/CR3/HEIC, väder, fångstmodellen, personbästa.
  - `js/lista.js`: passlistan, tidslinjen, beten.
  - `js/vatten.js`: säsongshjulet (`SHOW_WHEEL`), dagarna före och vind mot swim, vattenföring, vattenstånd, djupkarta, hitta tillbaka, tidigare platser, namnbyte på vatten.
  - `js/individer.js`: individer, AI-jämförelse, fliken Individer, inköpslista, välkomstruta, inställningar.
  - `js/statistik.js`: statistik, prognos, vattendrag och rekord, album, Mitt fiskeår, dela fångst.
  - `js/live.js`: Idag, live-läget, spön, CSV, sällskap, tacklebox, mål, Storfiskregistret.
  - `js/formular.js`: mäskning och kampanjer, passvyn, passformuläret.
  - `js/synk.js`: Google, Drive, Dropbox, OneDrive.
  - `js/import.js`: Hitta saknade pass, importera vatten.
  - `js/start.js`: säkerhetskopia, exempeldata, bakåtknappen, offline, uppstart.
  - Kod som körs direkt när en fil laddas får bara använda namn från samma eller tidigare filer (funktioner anropade från händelser går bra). Ny fil: lägg till den i `index.html` och i `CORE` i `sw.js`.
- `anthropic-sdk-1.8.0.js` är Anthropics SDK, inbäddad och laddad med `import()` vid behov. Licensen finns i `LICENSE-anthropic-sdk.txt`.
- Alla poster ligger i IndexedDB-lagret `passes` och skiljs åt med `kind`:
  - pass (ingen `kind`), `swim`, `mask`, `shop`, `mark`, `indiv`, `depth`, `campaign`, `waterinfo`, `settings`
  - Raderade poster sparas som `{id,deleted,updatedAt}` så att raderingen följer med i synken.
- Inställningar per enhet ligger i localStorage `fd_prefs`.
- Externa källor:
  - Open-Meteo (väder i efterhand och prognos; dagarna före hämtas med start 3 dagar före passet)
  - SMHI hydroobs parameter 1 (vattenföring per dygn, station per vatten eller per swim)
  - SMHI ocobs parameter 6 och 5 (havsvattenstånd och havstemperatur per timme)
  - Leaflet 1.9.4 från unpkg

## Läget nu (version 2026-12-09i)
- Individens bilder: i `openIndView` öppnar tryck på `.iphs img` `openPhotoBox(ids,i,{parent:d,noRot:true,cap})` med alla bilder (vänster, höger, utan sida). `openPhotoBox` tar `o.parent` (lägg rutan i en öppen dialog, annars hamnar den bakom), `o.cap(id)` och `o.noRot`.
- Individen som bild: `#ivCard` (Dela som bild) öppnar `openIndivCard(id)` i `#yrDlg`, ritad av `drawIndiv(cv,i,o)` i `js/statistik.js` (samma stil som `drawCatch`): bild (standard tyngsta fångstens), namn, art, nyckeltal, viktkurva, fångster; story/inlägg, dölj vattennamn.
- Kontroll av felskrivna värden: `checkItems()` hittar pass längre än 7 dygn och fångster där `weightWarn` varnar; `openCheck()` visar listan i `#wiDlg` (`.chkrow`, `[data-chkok]` Stämmer sparas i `fd_chkok` med nyckel som innehåller värdena, `[data-chkfix]` Rätta öppnar passet med `E.fromChk` och listan öppnas igen vid stängning). Notisen `.chknote`/`#chkOpen` i statistiken.
- Vind per swim: `windRel(p,dir,spot)`; `preSummary` ger `rels` (ett per swim) när passet har flyttar, `preTxt` visar "mot Udden, från Vassen", `preWindStats` räknar en rad per pass och swim med fiskarna från det swimmet (`spotOf`). Vattenföring och vattenstånd är fortfarande per pass (`p.spot`).
- Importera vatten: `wiGeo` söker bara position för ikryssade rader, en i taget (`S.geoBusy`), och körs igen när en rad kryssas i, byter namn eller Markera alla.
- CR3 och HEIC i Hitta saknade pass: `bmffBoxes` (ISOBMFF), `cr3Parts`/`cr3Exif`/`cr3Preview` (CMT1/2/4 och PRVW/THMB), `heicExif` (iinf/iloc/Exif). `tiff(v,t,kind)` med kind 'exif'/'gps' när IFD0 är EXIF- eller GPS-IFD, ger även `orient`. HEIC visas via `shrink` eller `imgJpeg` (bara där webbläsaren kan avkoda, Safari); annars fel med `heic:true` som räknas i `fmAddPhotos`. `notJpeg(f)` = RAW eller HEIC (JPEG med samma namn och tid behålls).
- Omslagsbild för pass och individ: skiss visad (stjärnmärkt bild i formuläret, knappen ★ Omslag i bildrutan bredvid Vrid, omslaget först och större i passlistan). Inte byggt, väntar på klartecken.
- `#editSheet` har change/input-lyssnare i capture-fasen som stoppar händelser när `E` är null (fält som ändrats när formuläret stängs med bakåt gav sidfel). `knownPlaces` tar med `waterinfo` med position (importerade/nya vatten). `navPts` tar med `seen`-händelser med `pos`.
- Statistik för sedda fiskar: `seenStatsHtml(L,sp,mini)` efter Landade och tappade i statistiken och kort i vattenvyn. Bara pass med `seen`-händelser; KPI sedda/följare/fångade på samma pass, Vad du såg (per `kind`), Följare per bete (följarnas bete mot fångade på samma bete i pass med följare), När fisken syntes (4-timmarsblock). Sedd fisk har `bait` (formulärets `[data-s=bait]`; live och formulär tar bete och spö från ett ensamt spö).
- Sedd fisk: händelse `type:'seen'` i `p.events` med `kind` (nycklar i `SEEN_KINDS`), `species`, `n` (antal, bara om >1), `note`, `spot`; text `seenTxt`. Av/på `prefs.seen` (Inställningar → Under passet, standard av). `seenOn(p)` = inställningen eller passet har sedda. Live: knappen `data-ev=seen`, panelen `.seenpanel` (`liveSeen`, `[data-lsk]`, `[data-lss]`, `[data-lsn]`, `#lsDone`, `#lsSkip`, stängs efter 45 s med `liveSeenTimer`). Formuläret: `renderSeen` (`#seenList`, `.lostrow.seenrow` med `[data-s=…]`, `#eAddSeen`, `[data-srmf]`), läses i `collect`. Ingen uppskattad storlek (bara observation).
- + Nytt vatten (`#wNew`, `openNewWater` i `#wiDlg`): namn (stoppas om det finns), valfri plats via `pinWater`, sparas som `waterinfo` med `src:'import'` och öppnar vattenvyn (där `#wvNewSwim` finns).
- Statistikens faktorer (`FACTORS`) har även `sealvl`/`seatr` (från `p.sea.cls`/`tr`) och `flowlvl`/`flowtr` (från `p.flow`), via `featPass` (`seaCls`, `seaTr`, `flowCls`, `flowTr`) och `LVL3`/`TR3`. Prognosen saknar dem (null) och påverkas inte.
- Importera vatten (`#wImport` i fliken Vattendrag, dialogen `#wiDlg`, `openWaterImport`/`wiRender`/`wiSave`, tillstånd `wiState`): `placesFrom(name,blob)` läser Takeout-zip (Sparat/*.csv per lista, Sparade platser.json; filer med review/recension hoppas över), CSV (`parseCsvText`, koordinater ur länken med `gmCoords`: !3d!4d, @lat,lon, /search/, q=), GeoJSON, KML/KMZ och GPX (wpt). `unzipFiles(file,re)` är generisk (`unzipImages` bygger på den). Vatten som finns (`allWaters`, normS) kan inte kryssas i; inom 300 m av känt vatten kryssas ur (`wiNear`). Saknas position: förslag från Open-Meteos geokodning (`wiGeo`, `GEO_KIND`, väljs aldrig automatiskt) eller `pinWater` (openPos med `center/zoom`). Sparas som `waterinfo` med `src:'import'`, `lat`, `lon`. `wiOf`/`wiPos` används av `waterCenter` (och därmed `waterPos`) och av `#e_water` onchange. `renderWaters` visar importerade vatten utan pass (`o.imp`, knappen `[data-wipos]`). Delad listlänk från Google Maps kan inte läsas (ingen server, CORS).
- Nål för swim man flyttar till: `setSwimPos(w,name,pos)` skapar/uppdaterar swim-posten, `pinSwim(w,name,cur,done)` öppnar `openPos` med `o={title,what,gps,noSwim}` (`#posGps` = Min position). Live: `#liMvGps`/`#liMvMap` i flytta-panelen, `liveMovePos` sparas på swimmet i `liveMove`. Formuläret: `[data-mvpin]` (`.mvpinb`) per flytt, väntande nålar i `E.mvPins[moveId]`, sparas i `save()`.
- Menyflikarna är länkar `<a href="#flik" data-tab>` (CSS `nav.tabs :is(button,a)`), så högerklick/Ctrl-klick öppnar i ny flik. Vanligt klick gör `preventDefault` och `setTab`. Vid start läses `location.hash` om den är en giltig flik och tas bort med `replaceState`.
- Dra och släpp i `#fmDlg` (klass `.fmdrop` under dragningen): `dropFiles(ents)` går igenom mappar rekursivt via `webkitGetAsEntry`/`readEntries`; jpg, RAW och zip (bara släppt direkt). Flera mappar en i taget slås ihop av `fmSet`.
- RAW i Hitta saknade pass (CR3 och HEIC, se ovan): `RAW_EXT`/`isRaw`, `exifInfo` läser även TIFF-baserade RAW (`tiffMagic`, 256 kB och sedan 2 MB) och RAF (`rafJpeg`: JPEG med EXIF på offset 84/88). `rawPreview(file)` går igenom IFD-kedjan och SubIFD (0x14A) och tar största JPEG (0x201/0x202 eller komprimering 6), plus orientering 0x112. `fmFileJpeg(it)` ger visbar JPEG (förminskad, rättvänd, cache `it.jpg`) och används av `fmImgUrl` och `fmAddPhotos`. RAW+JPEG med samma namn och tid räknas en gång (JPEG behålls).
- Välj mapp: `#fmDir` (`webkitdirectory`, inte på iPhone/iPad), bara jpg och RAW tas med.
- Lightroom Classic-katalogen (.lrcat, SQLite) är utredd men inte byggd (kräver sql.js).
- Synkens städning av lokala bilder hoppar över `busyBlobIds()` (öppet formulär: `E.newBlobs`, `E.swimBlobs`, `blobIds(E.p)`, utkastets `blobIds` och `fd_draft`). Förut blev bilderna i ett osparat pass tomma efter en autosynk. `photoURL` faller också tillbaka på `E.newBlobs`.
- Storleksfilter i statistiken: `#ssize` (weight/length/girth) och `#ssizeR` med `#smin`/`#smax` (ui.sSize, sMin, sMax, `syncSizeUi`). `sizeFilter()` ger `{k,ok,txt}`; `renderStats` kopierar passen med bara fiskar inom intervallet, så all statistik räknar som vanligt. Notis `.sznote` med antal fiskar utan värdet och `#szClear`. Landade och tappade döljs när filtret är på (tappade har ingen vikt).
- Appnamnet i sidhuvudet är länken `#homeLink` (`.homelink`) som går till fliken Idag (`setTab('idag')`).
- Passlistans sortering `#fsort`: även `heavy`/`long` (`fishMax(p,k)`, följer artfiltret), `dur`/`short` (`passLen(p)` i timmar; utan klockslag hela dygn). Vid `dur`/`short` visas längden först i kortets meta.
- Varning för felskriven vikt/längd: `weightWarn(sp,w,l)` (≥100 kg = troligen gram, ≥250 cm = troligen mm, mer än 4 × artens gräns i `REG_OFFICIAL`; namn som slutar på karp räknas som Karp utom gräs/silver/marmor/guld/koi). `.wwarn[data-ww]` i fiskraden, uppdateras vid input. Sparar ändå.
- Vrid bilder: `rotateBlob(b,deg)` (canvas, ny JPEG), `rotateInForm(id)` byter bilden mot en vriden kopia med nytt id (pass- och fiskbilder, `c.sides` och `phInfo` följer med); knappen `#pbRot` i `openPhotoBox`, dold om `!rotatable(id)`. Gamla bilden tas bort vid sparning.
- Siffrorna bakom statistiken: `[data-tip]` (+`tabindex=0`) på staplar (Säsong, När hugger det?), rader i Vad ger fisk (`.frow`) och tabellrader (`passRowTip` för vind/vattenföring/vattenstånd, landtab, orsaker). En gemensam `tipBox` (`.tipbox`, fixed): hovring när `(hover:hover) and (pointer:fine)`, annars tryck (tryck igen eller utanför stänger), även fokus; scroll/resize/Escape stänger.
- Bildens tid och plats sparas i `p.phInfo[id]={date,lat,lon}` (`phSet`, `phGet`, `phFill(c,id)` fyller bara tomma fält); sätts av `addBlob`, Google Foto-väljaren och fiskens bildfiler, används av `[data-move]` och `[data-newfish]`. Rensas till använda bilder i `save()`. Äldre pass saknar tiden (shrink tar bort EXIF).
- Slutdatum (`#e_dateEnd`) visar startdatumet från början och följer med när startdatumet ändras, om det inte är ett flerdygnspass; sparas bara om det är senare än startdatumet.
- Appikonerna ritas med `tools/ikoner.js` (samma flöte som `drawYear`/`drawCatch`).
- Flera swim i samma pass: `p.moves=[{id,spot,date,time}]` (flyttar efter `p.spot`, klockslag valfritt), `c.spot`/`e.spot` valt swim på fisk och tapp. `passSpots`, `spotAt(p,date,time)`, `spotOf(p,c)`, `inSpot`, `spotsTxt`, `spotHours` (bara när alla flyttar har klockslag och passet start/slut), `renameSpot` (namnbyte och sammanslagning av swim). Formuläret `renderMoves` (`#eMoves`, `.mvrow` med `[data-m=…]`, `#eAddMove`, `[data-mvrm]`), swimval `spotSel` på fisk (`data-k=spot`) och tapp (`data-l=spot`) när passet har flera swim. Live: knappen `data-ev=move` (`liveInput='move'`, `[data-lmv]`, `#liMove`), händelse `move`, rubriken visar nuvarande swim. Vind, vattenföring, vattenstånd och Hitta saknade pass använder fortfarande `p.spot`.
- Hitta saknade pass sparar förhandsbilder (ca 480 px) i `meta` med nyckeln `fmth:`+`fmPk` (`fmThumbGet`, `fmThumbPut`, städas med `fmThumbClear` när listan rensas eller är klar). `fmLive(it)` = bildfilen finns eller Google-länken gäller (55 min). `fmImgUrl` faller tillbaka på förhandsbilden (stor vy märks med `it.small`). Fullstora bilder till passet kräver att samma bilder väljs igen (`fmSet` slår ihop).
- Tappad fisk i passformuläret får inte spö automatiskt (bara bete från ett ensamt spö), som en fångst.
- Tappade fiskar: händelser `type:'lost'` i `p.events` med `cause` (nycklar i `LOST_CAUSES`), `species` (sedd), `bait`, `rig`, `rod`, `note`; text via `lostTxt`. I passformuläret `renderLost` (`#lostList`, `.lostrow` med `[data-l=…]`, `#eAddLost`, ta bort `[data-lrmf]`), läses i `collect`. I live-läget öppnas panelen `.lostpanel` efter Tappad fisk (`liveLost`, `[data-llc]`, `[data-lls]`, `#llDone`, `#llSkip`, stängs efter 45 s med `liveLostTimer`); bete och rigg tas från spöet. Statistik `landStatsHtml(L,sp,mini)`: bara pass med live-händelser eller minst ett tapp, andras fiskar räknas inte, grupper `ui.sLostBy` (`[data-lostby]`), orsaker; kort version i vattenvyn.
- Vattenstånd och havstemperatur vid kusten (SMHI ocobs, `OCOBS`): `wi.sea={id,name,tid,tname}` på waterinfo-posten (vattenståndsstation, parameter 6; temperaturstation, parameter 5, väljs automatiskt inom 30 km med `seaTempNear`), per swim `wi.seaSwims`. `seaFor(w,spot)` ger stationen. Hela arkivet (CSV, UTC) hämtas med `seaSeries(par,id)` och sparas i `meta` som `{h:Int32Array timmar sedan 1970, v:Float32Array}`, förnyas efter 12 h; temperatur från grundaste mätdjupet. `fillPassSea(w)` sparar `p.sea` (lvl, lmin, lmax, cls lågt/normalt/högt mot halvmånadens kvartiler, dev, tr mot 3 dagar före, pre per dag, temp, tpre). Visas i passvyn, väderrutan, Dagarna före (`.presea`), start/live (`showRecent`), vattenvyn `#wvSea` (`renderSeaBox`, `pickSeaStation`, statistik efter nivå, trend och `TBINS`). Tips `#seaHint` för kustpass utan station (inom 50 km). Kustvatten (`waterType`) visar inte vattenföringen. `stationFor` ger null om waterinfo saknar flödesstation.
- Vattenlistan per fisketyp: `waterType(w)` ('rinn'/'kust'/'sjo'/null; från passens mode, `stationFor`, sedan namnets slut) och `fillWaterListF(m,inp)` fyller `#waterListF` (vatten av annan känd typ bort, okända kvar) och sätter exempel `WEX`. Anropas från `setFtype`, när passformuläret öppnas och för `#lsMode`.
- Fisketypen `kust` (Kust från land) finns i `MODES`; knapparna i formuläret visar `MODES_SHORT` (Sjö, Å/älv, Kust, Båt, Is) med hela namnet som title. Kust döljer `.ft-gps` som Sjö från land.
- Mäskning från Hitta saknade pass: `[data-fmmask]` anropar `fmMask`, som öppnar `openMaskEdit(m,false,true)` (tredje argumentet = ny) med `fmAddPhotos` och `E.fmSkip`; `saveMask` avfärdar turen. I mäskningsformuläret visas inte + Fångst och fiskvalet under bilderna.
- Hitta saknade pass, Lägg bilderna i det passet: `[data-fmadd]` med `data-pid` (passet från `fmMaybe`) anropar `fmAddTo`, som öppnar passet med `fmAddPhotos` (delas med `fmCreate`) och sätter `E.fmSkip`; `save()` avfärdar turen med `fmDoSkip`.
- Passbildernas val `[data-move]` listar alla fiskar (`opts()` i `renderPhotos`, även utan art) och byggs om vid `pointerdown`/`focus` efter `collect()`.
- Sällskap som namnlappar: `peopleBox(id,ph)` + `bindPeople(id,initial)` (namnen i `box._names`, snabbknappar `[data-padd]`, ta bort `[data-prm]`), läses med `peopleVal(id)` (lappar + det som står kvar i fältet). Används för `e_company` och `lsCompany`.
- Efter ett pass från Hitta saknade pass öppnas listan igen: `fmCreate` sätter `E.fromFm` och sparar `fmUi.scroll`, `closeSheets` anropar `openFindMissing` som återställer scrollen.
- Större bild i passformuläret: `openPhotoBox(ids,i)` (klass `.lbx.phbox`), öppnas av en global klicklyssnare på `#editSheet img[data-photo]` (passbilder, fiskbilder, swimbilder). Eget historiksteg; popstate-hanteraren anropar `phBoxPop` först så att bakåt bara stänger bilden.
- Hitta saknade pass sparar listan i `fd_fmlist` (bara tid, plats, filnamn och Google-`gp`, inte bilderna) via `fmSave`, läses med `fmLoad` i `openFindMissing` och tas bort när inget förslag är kvar eller med `#fmClear`. `fmSet` slår ihop nya bilder med den sparade listan (samma `fmPk` = datum, tid och filnamn räknas en gång). Avfärdade bilder sparas en och en i `fd_photoskip2` (`fmDoSkip`); en tur är avfärdad när minst hälften av bilderna är det (`fmIsSkipped`). Gamla `fd_photoskip` (per tur) gäller fortfarande.
- Artval i säsongshjulet: `prefs.wheelSp` (max 6, gäller oavsett vattenfilter; tomt = de mest fångade som förut). Listan `.wpick` (details, öppen-läget i `ui.wPickOpen`) har egna arter först med antal, sedan `SEASON_PRIOR` och Storfiskregistrets arter. `#wpickAuto` tömmer valet.
- Tvingat mörkt läge i Android (Samsung, Chrome) färgade om appen: ljusa bakgrunder blev mörka och mörka kanter ljusa. Därför `<meta name="color-scheme" content="light dark">`, inga ljusa bakgrundsbilder som ikoner och ingen mörk `stroke` som textkant. Testa med `chromium.launch({args:['--enable-features=WebContentsForceDark']})`.
- Artnamnen i hjulet (`.wsp`, vikt 500) ligger på en mörk rundad ruta `.wspbg`, storlek efter ringbredden (`min(18, band*.62)`).
- Plusset på `#newBtn` i mobilen är en inbyggd SVG `.plusi` (dold på datorn), knappen har `gap:0` så att den dolda texten inte knuffar plusset.
- Markerad art i säsongshjulet: `ui.wSp` (artnamn). Tryck på `.wwins li[data-wsp]` växlar, tryck på ett fält (`.wseg`) markerar dess ring, tryck någon annanstans släcker (global klicklyssnare före `bindWheel`). Ringarna ligger i `g.wring[data-wr]`, bågarna `.wwin[data-wr]`; `.wsvg.hl` tonar ner övriga, `.on` blir röd (#ff2d2d) med pulserande glöd.
- Storfiskregistret i säsongshjulet (Specimenfiske): `storfisk.json` (gjord med `tools/storfisk.py` från en CSV som inte ligger i repot) har antal reggor per art och halvmånad, hela landet och per län (län med minst 10). `loadSfr` hämtar den vid behov (i sw.js CORE), `sfrFor` ger en utjämnad profil (spegel/fjäll/läderkarp räknas som karp, län kräver 30 reggor, annars hela Sverige, under 20 ignoreras). Väger som 4 pass (tumreglerna 2). Av/på `prefs.wheelSfr` (`#wsfr`), län `prefs.wheelLan` (`#wlan`). Under hjulet källtext och `.sfrjoin` med länk till Bli medlem. Datan saknar vikt (bara art, län, vatten, metod, bete, datum).
- Mobil (max 700 px): `nav.tabs` blir meny längst ner (Idag, Pass, plats för `#newBtn`, Statistik, `#tabMore`). Övriga flikar ligger i `#tabMoreBox` (`.tabmore`, `display:contents` på datorn) och visas med `moreOpen`. `#newBtn` placeras med CSS som rund plusknapp i menyn, `#liveBtn` blir en rund ▶. Siffrorna visas i `.idtot` på Idag. Testerna byter flik med `tab(page, namn)`.
- Reggagränser: `REG_OFFICIAL` (Sportfiskarnas minimivikter från 2023-06-14, utan fredade och längdmätta arter) används när användaren inte sparat egna (`regSettings` ger `official:true`). Knappen `#regOfficial` fyller i dem för den som har egna.
- Betesfälten har rensknapp: `.clrw` med `[data-clr]` (en gemensam klicklyssnare). Listfälten (datalist) är svåra att tömma i mobilen.
- Sammanfattningen bredvid Mer om passet (`#eMoreTxt`) har knappar `[data-mfocus]` som öppnar och fokuserar fältet. Den ritas bara om när innehållet ändras.
- Bild till fångst: `[data-newfish]` under passbilderna (`renderPhotos`) skapar en fisk med bilden. Tid och plats kommer från `E.phInfo` (sätts av `addBlob(b,hint)`).
- Dubblettskydd i Hitta saknade pass: `fmCovered` räknar samma dag eller inom 6 timmar från passets tider (`fmWin`, nattpass utan slutdatum går över midnatt), plats från passet eller swimmet (`fmPassPos`). `fmMaybe` visar pass inom 2,5 dygn som möjlig dubblett.
- Hitta saknade pass i bilder (`openFindMissing`, dialogen `#fmDlg`, knappen `#findMissing` under Synk & backup): bildfiler och zip (`unzipImages`) ger EXIF-tid (bara DateTimeOriginal, `out.orig` i `exifInfo`) och GPS. Google Foto-kopplingen ger bara `createTime` (Google tar bort platsen), och bilder utan `cameraMake/cameraModel` hoppas över. `fmCluster` delar upp i turer, `fmCovered` jämför med passen (samma dag, inom 5 km), avfärdade i `fd_photoskip`. `fmCreate` öppnar ett ifyllt nytt pass, inget sparas automatiskt. Miniatyrer laddas lat (`fmThumbs`, `fmImgUrl`; Google-bilder hämtas med `gfetch` och gäller en timme), större vy `fmBig`, sortering och årsfilter i `fmUi`.
- Dela en fångst som bild: `openCatchCard(pid,cid,photoId)` och `drawCatch` (samma stil som `drawYear`, dialogen `#yrDlg`). Knappar `[data-cshare]` i passvyn och `#lbxShare` i albumet. Vattennamnet dolt som standard.
- Röstanteckning i live-läget: `recStart`/`recStop` (MediaRecorder), händelse `note` med `audio` (id i lagret `photos`), `mime`, `dur`. `blobIds(p)` = bilder + ljud och används för synk och städning, `photoIds` bara för bilder. `playAudio` sätter om blobtypen.
- Synkknappen visar dag via `syncWhen` ("i dag 21:14", "i går 21:14", "3 dec 21:14").
- Hitta tillbaka (`openNav(water)`, `navPts`): helskärmskarta med `watchPosition`, kompass via `deviceorientation(absolute)`/`webkitCompassHeading` (iOS kräver `requestPermission`), avstånd och bäring till vald plats. Knappar `#liveNav` och `#lsNav`. `rmMap` tar bort Leaflet-kartor utan fel mitt i zoomanimation.
- Fisketyp `p.mode`: '' sjö från land, 'rinn', 'bat', 'is' (`MODES`, `gpsMode`, `suggestMode`, `setFtype`). Fält döljs med CSS via `#eForm[data-ft]` och klasserna `ft-wr`/`ft-gps`, värdena ligger kvar. `prefs.form` är 'enkel' (standard) eller 'avancerad' (ersatte allFields). I Enkelt får tomma passfält klassen `adv` (visas med #eMore) och tomma fiskfält `cadv` (visas med [data-cmore]); platsen fälls ihop (#ePlace.collapsed). Testerna kör avancerat som standard (mock.js).
- Musik i Wrapped: `wrapped.mp3` (eget stycke, se MUSIK.md och tools/komponera-wrapped.py), förhämtas som blob (`ysPrefetch`), av/på `fd_ysmute`, `navigator.audioSession.type=ambient` för iPhones tysta läge, i sw.js CORE.
- Wrapped (`openYearStory`) har bilden "Du fiskade inte bara ensam" med sällskap (`p.company`) och andras fiskar (`c.angler`).
- Utkast av passformuläret i `fd_draft` (sparas 0,5 s efter ändring, bilder i `photos`, återställs vid start, max 14 dagar). Nyheter och mål väntar med `whenIdle` tills inget formulär eller dialog är öppet. Live-läget öppnas igen via `fd_liveopen`.
- Tidigare platser: `knownPlaces` (swims och pass) visas som prickar och knappar `#prevPlaces` i `initMap`, `baitPlaces` (fisk, utlägg, mäskning) i `openPos`.
- Anmälan till Storfiskregistret som test: `openSfr`, uppgifter i `c.sfr` (kommun, depth, scale, witness, sent, skip), påminnelse på Idag i en månad. Länk till https://medlem.sportfiskarna.se/web_regfish_new.php. Koppling till medlemskontot går inte: bara egen inloggning med lösenord, inget API eller OAuth.
- Senast tillagt: CSV-export (`exportCsv`), påminnelse om säkerhetskopia på Idag (`fd_lastexport`, `fd_lastshow`, `fd_backupsnooze`), sällskap `p.company` och fångstman `c.angler` (andras fiskar räknas inte i PB eller mål), fliken Tacklebox (`settings-rigs`), mål för året (`settings-goals-ÅÅÅÅ`, ruta i januari, `fd_goalask`).
- Utrett 2026-12-03: Storfiskregistret har inget API, anmälan görs i webbformulär på medlem.sportfiskarna.se och någon bekräftelse nämns inte. iFiske har ett API men specifikationen kräver NDA. Inget av dem är byggt.
- Fältet Bete / rigg på passnivå (`p.bait`) är borttaget ur formuläret. Gamla värden behålls och visas.
- Senast tillagt: spö för spö (`p.rods` med uppsättningar `sets` och byten med klockslag, `c.rod`/`ev.rod` på fisk och händelser), läget Från land/Båt/Is (`p.mode`) där telefonens GPS sparas på fisk och runs, statistiken "Spön och utlägg" (runs och fisk per 10 timmar), och kartrutor som sparas offline i service workerns cache `mdb-kartrutor` (bara rutor man tittat på, max 3000).
- Utrett:
  - SMHI:s mätningar av vattentemperatur i vattendrag lades ner senast 2003.
  - SMHI:s modellerade värden (Vattenwebb, S-HYPE) slutar 2024-12-31.
  - Vattenstånd mäts bara på 10 platser, mest stora sjöar.
  - Därför finns ingen automatisk vattentemperatur.

## Idéer (bygg inte utan klartecken)
- Välja vilken bild som ska företräda ett pass, en individ osv. Ägaren vill ha det, skiss visad 2026-12-09 (se Läget nu), inte byggt.
- Leaflet lokalt i stället för från unpkg (leaflet.js, leaflet.css och markörbilder i `vendor/leaflet/` med licensen, i `CORE`). Förklarat för ägaren, inte beställt.
- Förråd (lager) för mäskning.
- Planering i säsongshjulet.
- Mer ur Storfiskregistret (beten, vatten, region). Rådatan finns hos ägaren, inte i repot.
- Specimenkartan: var reggor gjorts, och storfiskvatten inom vald radie från telefonens position. Rådatan har vattennamn + län men inga koordinater (3 701 vatten, 2 165 med bara en regga), så namnen måste matchas mot SMHI:s sjöregister (SVAR); osäkra matchningar utelämnas. Kräver nytt ja från Sportfiskarna (gällande tillstånd: art och vecka) och en lägsta gräns (förslag 5 reggor) så att enskildas ställen inte pekas ut.
- Vattentemperatur från temperatur.nu (riktiga givare). Inte utrett, väntar på ägarens svar.
- Dela erfarenheter från ett vatten med andra. Nej tills vidare.
- Dela ett pass med kompisar ("suga på karamellen"): knapp i passet som öppnar delamenyn med en länk som innehåller passet (utan server; bilder som fil). Mottagaren lägger till det i sin dagbok med dubblettkoll som i Hitta saknade pass. Rollerna vänds: fiskar med mottagaren som fångstman blir hans egna, avsändarens blir andras fiskar, avsändaren hamnar i sällskapet. Ingen avisering i appen (kräver server) och ingen e-post sparas.
- Fiskekort per vatten med giltighetsdatum, påminnelse och länk till iFiske. Ägaren: vänta med det tills vidare.
