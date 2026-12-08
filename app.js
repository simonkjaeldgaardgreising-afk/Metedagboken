{
/* Google Client ID står i GOOGLE_CLIENT_ID längre ner (efter NYHETER). Dropbox app key och Microsoft (OneDrive) client ID står här under. */
/* Tomma = alternativet visas inte för användarna. */
const DROPBOX_APP_KEY='xji7m9mcuhyg1tb';
const ONEDRIVE_CLIENT_ID='';
/* =====================================================================
   VÄLKOMSTRUTA OCH NYHETER – ändra texterna här
   - VALKOMMEN visas en gång för den som besöker sidan för första gången.
   - NYHETER är ändringsloggen. Lägg till en post överst med nytt id (appversionen),
     så ser befintliga användare det som är nytt sedan deras senaste besök.
   Texterna får innehålla enkel HTML som <b>fet</b> och <br>.
   ===================================================================== */
const FB_GROUP='https://www.facebook.com/groups/912973525177235';
const VALKOMMEN={
  titel:'Välkommen till Metedagboken',
  intro:'Loggboken för dig som metar karp och andra specimenfiskar. Logga pass och fångster, så hämtar appen vädret i efterhand och visar vad som ger fisk för just dig.',
  delar:[
    {ikon:'🎣',rubrik:'Så loggar du',text:'Tryck <b>+ Nytt pass</b>. Välj vatten och plats på kartan, datum och tid, och lägg till fångster med vikt, bete och bilder. Väder, lufttryck och månfas hämtas automatiskt för platsen och tiden.<br>Under <b>Vattendrag</b> markerar du dina swims, under <b>Mäskning</b> loggar du förmäskning, och <b>Statistik</b> och <b>Prognos</b> visar vad som fungerar.'},
    {ikon:'🔄',rubrik:'Synka mellan mobil och dator',text:'Allt sparas först i den här webbläsaren. För att ha samma dagbok på flera enheter, och som säkerhetskopia, går du till <b>Synk &amp; backup</b> och loggar in med <b>Dropbox</b> (enklast) eller <b>Google</b>. Dagboken sparas i ditt eget konto och ingen annan kan se den.'},
    {ikon:'📱',rubrik:'Lägg den på hemskärmen',text:'<b>iPhone:</b> Dela-knappen → Lägg till på hemskärmen.<br><b>Android:</b> menyn ⋮ → Installera app eller Lägg till på startskärmen.<br>Appen fungerar även utan nät vid vattnet och synkar när du får täckning.'},
    {ikon:'🧭',rubrik:'Säsongshjulet (beta)',text:'Under <b>Prognos</b> visar hjulet när på året du har störst chans på fisk, och på stor fisk, för varje art. Det utgår från grunddata som successivt ändras efter dina egna registreringar.'},
    {ikon:'💬',rubrik:'Frågor, fel och idéer',text:`Gå med i Facebook-gruppen <a href="${FB_GROUP}" target="_blank" rel="noopener"><b>Metedagboken – Testning och diskussion</b></a>.`},
  ],
};
/* Ändringslogg, nyast först. Lägg till en ny post överst med appens versionsnummer som id.
   Befintliga användare ser bara posterna som är nyare än den de såg senast. */
const NYHETER=[
  {id:'2026-12-09g',punkter:['Importerade och nya vatten syns bland tidigare platser på kartan när du registrerar ett pass, och i Hitta tillbaka.','Positioner för sedda fiskar (båt och is) syns i Hitta tillbaka.','Rättat: att gå bakåt ur passformuläret mitt i en ändring kunde ge fel i bakgrunden.']},
{id:'2026-12-09f',punkter:['Statistik över sedda fiskar: hur många du sett, hur många följare, vad du såg, när fisken syntes och följare per bete jämfört med fångade fiskar. Visas när du loggat sedda fiskar.','Sedd fisk har fått ett betesfält. Med ett enda spö fylls betet i av sig självt.']},
{id:'2026-12-09e',punkter:['Sedd fisk: logga fisk du ser men inte fångar, som följare, hopp, bubblor eller fisk i ytan, med art och antal. Slå på det under Inställningar → Under passet. Då får du en knapp i live-läget och + Sedd fisk i passformuläret.']},
{id:'2026-12-09d',punkter:['+ Nytt vatten under Vattendrag: lägg upp ett vatten med namn och plats utan att registrera ett pass. Swim lägger du sedan till inne i vattnet med + Nytt swim.']},
{id:'2026-12-09c',punkter:['Vattenstånd vid kusten och vattenföring i rinnande vatten finns nu med under Vad ger fisk? i statistiken: andel pass med fisk vid lågt, normalt och högt vatten, och om det steg eller sjönk inför passet.','Importera vatten (under Vattendrag): ta in dina sparade platser och listor från Google Maps via Google Takeout, eller KML/KMZ från My Maps, GeoJSON och GPX. Vatten som redan finns skapas inte igen. Saknas positionen i filen kan du välja bland sökträffar eller sätta platsen på kartan.']},
{id:'2026-12-09b',punkter:['Byter du swim under passet kan du sätta en nål för det nya swimmet direkt: där du står eller på kartan. Det går både i live-läget och i passformuläret, även för swim som inte fanns förut.']},
{id:'2026-12-09a',punkter:['Menyflikarna går att öppna i en ny webbläsarflik med högerklick eller Ctrl-klick (Cmd-klick på Mac).']},
{id:'2026-12-08z',punkter:['Hitta saknade pass: välj flera mappar en i taget, de läggs till i listan. På datorn kan du också dra flera mappar och bilder till rutan på en gång.']},
  {id:'2026-12-08y',punkter:['Hitta saknade pass läser RAW-filer (till exempel NEF, CR2, ARW, DNG, ORF och RAF, men inte CR3). Tid, plats och förhandsbild tas ur filen. Finns samma bild som både RAW och JPEG räknas den en gång.','Välj en hel mapp med undermappar i Hitta saknade pass, på datorn.']},
  {id:'2026-12-08x',punkter:['Rättat: bilder i ett pass som du höll på att fylla i kunde bli tomma efter en stund. Synken städade bort dem eftersom passet inte var sparat än. Bilderna fanns kvar när passet sparades, men nu syns de hela tiden.']},
  {id:'2026-12-08w',punkter:['Statistiken kan begränsas till fiskar av en viss storlek. Välj vikt, längd eller omkrets och skriv ett intervall, till exempel 3–4 kg eller bara från 10 kg. Då visar all statistik vad som ger just de fiskarna. Fiskar utan vikt (eller längd) räknas inte med när filtret är på.']},
  {id:'2026-12-08v',punkter:['Tryck på Metedagboken uppe till vänster för att komma till startsidan.']},
  {id:'2026-12-08u',punkter:['Sortera passlistan på tyngsta fisk, längsta fisk, längsta pass och kortaste pass. Bra för att hitta felskrivna vikter eller datum.','Varning när en vikt eller längd ser felskriven ut, till exempel gram i stället för kilo eller en ovanligt tung fisk för arten. Värdet sparas ändå som du skrev.']},
  {id:'2026-12-08t',punkter:['Vrid bilder: tryck på en bild i passet och sedan ↻ Vrid.','Statistiken visar siffrorna bakom staplar och tabellrader: håll musen över på datorn, tryck i mobilen. Till exempel hur många fiskar och pass en procentsats bygger på.','Bildernas tid och plats sparas med passet. Kopplar du en bild till en fisk senare fylls dag och tid i, även efter att passet sparats. Gäller bilder som läggs in från och med nu.','Slutdatum utgår från startdatumet, så du kan stega fram därifrån.','Ny appikon med samma flöte som på delningsbilderna.']},
  {id:'2026-12-08s',punkter:['Flera swim i samma pass. Tryck + Flyttade till annat swim under Swim i passet och skriv vart du flyttade, gärna med klockslag. Med klockslag hamnar fiskarna i rätt swim av sig själva, annars väljer du swim på fisken. I live-läget finns knappen Flytta.','Statistiken per swim räknar fiskarna där de fångades, och visar timmar per swim när flyttarna har klockslag.']},
  {id:'2026-12-08r',punkter:['Hitta saknade pass visar bilderna även efter en omstart och när Google Fotos länkar slutat gälla: små förhandsbilder sparas i telefonen. För bilder i full storlek i passet väljer du samma bilder igen. Bilder du redan tittat på i listan före den här versionen behöver väljas en gång till.','En tappad fisk som läggs till i passet knyts inte längre automatiskt till spöet, precis som en fångst. Välj spö i listan om du vill.']},
  {id:'2026-12-08q',punkter:['Tappade fiskar går att lägga till i efterhand: tryck + Tappad fisk under Fångst i passet och fyll i tid, orsak, bete och art om du såg den.','I live-läget får du snabbval efter Tappad fisk: vad hände (kroken släppte, linbrott, fastnade …) och vilken art du såg. Du kan hoppa över.','Ny statistik, Landade och tappade: hur stor del av de krokade fiskarna du landar, per bete, rigg, spö och art, och varför de tappades. Syns också per vatten.']},
  {id:'2026-12-08p',punkter:['Vattenstånd och havstemperatur vid kusten från SMHI. Öppna ett kustvatten under Vatten och koppla det till en mätstation (den närmaste föreslås). Då syns vattenståndet och havstemperaturen under passet och dagarna före, om vattnet stiger eller sjunker, och hur fisket gått vid högt och lågt vatten och vid olika temperatur. Gamla pass i vattnet får värdena i efterhand.']},
  {id:'2026-12-08o',punkter:['Listan med vatten följer fisketypen: väljer du Sjö visas inte åar och hav, väljer du Å/älv visas inte sjöar och så vidare. Vatten appen inte vet typen på visas alltid. Typen tas från dina tidigare pass och SMHI-stationer, annars från namnet (till exempel -ån, -sjön, -sundet). Exemplet i fältet ändras också.']},
  {id:'2026-12-08n',punkter:['Ny fisketyp: Kust från land. Välj Kust överst i passet eller när du startar ett pass. Knapparna för fisketyp har fått kortare namn: Sjö, Å/älv, Kust, Båt och Is.']},
  {id:'2026-12-08m',punkter:['Hitta saknade pass: Skapa mäskning gör en mäskning av bilderna, med datum, klockslag, plats och bilder ifyllda. Fyll i vad du mäskade med och spara, så är du tillbaka i listan.']},
  {id:'2026-12-08l',punkter:['Hitta saknade pass: när appen frågar om det är samma tur som ett pass du har finns knappen Lägg bilderna i det passet. Passet öppnas med bilderna tillagda, och när du sparat kommer du tillbaka till listan.']},
  {id:'2026-12-08k',punkter:['Flera bilder till samma fångst: under varje passbild finns Koppla till fisk…, där alla fiskar i passet går att välja, även en ny fisk utan art. Gör till exempel en fångst av första bilden med + Fångst och koppla sedan resten av bilderna till samma fisk.']},
  {id:'2026-12-08j',punkter:['Sällskap: lägg till flera personer. Välj eller skriv ett namn så läggs det till, och ta bort med krysset. De du fiskat med oftast visas som knappar. Gäller både i passet och när du startar ett pass.']},
  {id:'2026-12-08i',punkter:['Hitta saknade pass: när du sparat eller stängt ett pass som du skapat från listan kommer du tillbaka till listan, på samma ställe. Turen du just gjorde klar är borta.']},
  {id:'2026-12-08h',punkter:['Tryck på en bild i passformuläret för att se den större, till exempel för att se vilket swim den togs vid. Bläddra mellan passets bilder med pilarna eller genom att svepa. Tiden när bilden togs visas under.']},
  {id:'2026-12-08g',punkter:['<b>Hitta saknade pass minns listan</b>: förslagen finns kvar tills du gått igenom dem, även om appen stängs. Nya bilder läggs till i listan. Turer du avfärdat kommer inte tillbaka, även om du väljer bilderna igen i en annan uppsättning.']},
  {id:'2026-12-08f',punkter:['<b>Välj arter i säsongshjulet</b>: under Arter väljer du upp till sex arter, även sådana du inte fångat. Valet gäller för alla vatten. Väljer du inga visas de du fångat mest, som förut.']},
  {id:'2026-12-08e',punkter:['Telefoner med tvingat mörkt läge (till exempel Samsung) ändrade appens färger, så att artnamnen i säsongshjulet blev suddiga och plusknappen röd med svart plus. Nu talar appen om att den redan har ett mörkt läge, och artnamnen ligger på en mörk ruta.']},
  {id:'2026-12-08d',punkter:['Plusset på knappen i mobilmenyn sitter nu verkligen mitt i.']},
  {id:'2026-12-08c',punkter:['Artnamnen i säsongshjulet är tunnare och anpassar storleken efter ringarna, så de inte flyter ihop i mobilen. Plusset på knappen i mobilmenyn sitter nu mitt i.']},
  {id:'2026-12-08b',punkter:['<b>Lys upp en art i säsongshjulet</b>: tryck på arten i listan bredvid hjulet, eller i dess ring, så lyser den rött och de andra tonas ner. Tryck igen eller utanför för att släcka.']},
  {id:'2026-12-08a',punkter:['<b>Säsongshjulet lär sig av Storfiskregistret</b>: i läget Specimenfiske bygger hjulet nu på när storfiskarna faktiskt registrerats de senaste 20 åren, för hela Sverige eller ditt län. Datan används med tillstånd från Sportfiskarna. Rutan Storfiskregistret slår av det.']},
  {id:'2026-12-07z',punkter:['<b>Ny meny i mobilen</b>: menyn ligger nu längst ner där tummen når. Idag, Pass och Statistik finns direkt, resten under Mer. Den stora plusknappen i mitten startar ett nytt pass.','Sidhuvudet är mycket smalare, så mer av dagboken får plats. Antal pass och fångster står nu under datumet på Idag.','På datorn är allt som förut.']},
  {id:'2026-12-07y',punkter:['<b>Gör en bild till en fångst</b>: tryck + Fångst under en bild i passet. Då skapas en fisk med bilden och klockslaget när bilden togs. Fyll i art och vikt.']},
  {id:'2026-12-07x',punkter:['<b>Hitta saknade pass</b> hittar fler pass du redan har: nattpass räknas till morgonen efter, och bilder upp till 6 timmar före eller efter passet räknas till det. Finns ett pass några dagar ifrån på samma ställe frågar appen om det är samma tur.']},
  {id:'2026-12-07w',punkter:['<b>Förifyllda uppgifter går att ändra direkt</b>: tryck på till exempel Målart Karp bredvid Mer om passet, så öppnas fältet.']},
  {id:'2026-12-07v',punkter:['<b>Bete går att tömma</b>: tryck på krysset i fältet Bete om du inte minns vilket bete fisken tog.']},
  {id:'2026-12-07u',punkter:['<b>Reggagränserna är ifyllda</b> med Sportfiskarnas minimivikter för Storfiskregistret (gäller från 2023-06-14). Har du sparat egna gränser ligger de kvar, och knappen Fyll i Sportfiskarnas gränser hämtar de officiella.']},
  {id:'2026-12-07t',punkter:['Hitta saknade pass visar nu bilderna i varje förslag, även från Google Foto. Tryck på en bild för att se den större och bläddra genom turen.','Förslagen visas nyast först. Du kan sortera på äldst först eller flest bilder, välja år och visa fler i omgångar.']},
  {id:'2026-12-07s',punkter:['<b>Hitta saknade pass i bilder</b> (under Synk & backup): välj bilder från dina fisketurer, så visar appen turer som saknar pass. Bildfiler ger tid och plats, och en zip-fil från Google Foto går att välja direkt. Från Google Foto-kopplingen kommer bara datumet. Dagar som redan har pass och bilder utan kamerans tagningstid hoppas över. Inget skapas av sig självt: tryck Skapa pass, fyll i och spara.']},
  {id:'2026-12-07r',punkter:['<b>Enkelt formulär</b>: passet visar nu bara det viktigaste, som plats, tid, art, vikt, bete och bild. Resten finns bakom Mer om passet och Mer… på varje fisk. Fält du redan fyllt i visas alltid. Kartan fälls ihop när platsen är känd.','Förval sparar tryck: ny fisk får klockslaget nu, samma art och bete som förra fisken, och metod och målart hämtas från förra passet i vattnet.','Vill du se alla fält väljer du Avancerat under Inställningar. Hade du Visa alla fält på har du redan Avancerat.']},
  {id:'2026-12-07q',punkter:['<b>Dela en fångst som bild</b>: tryck 📤 Dela som bild vid fisken i passet, eller 📤 Dela i albumet. Kortet görs i samma stil som Mitt fiskeår, som story eller inlägg. Vattennamnet är dolt från början.','<b>Röstanteckning i live-läget</b>: tryck 🎙️ Röstanteckning, prata in vad som hände och tryck Stoppa och spara. Lyssna med ▶ i loggen och på passet. Ljudet synkas som bilderna.','Synkknappen visar nu dag också, till exempel "Synkad i går 21:14".']},
  {id:'2026-12-07p',punkter:['Tryck var som helst på bannern Mitt fiskeår för att bläddra genom året, precis som med ▶ Bläddra.']},
  {id:'2026-12-07o',punkter:['<b>Musik i Mitt fiskeår</b>: när du bläddrar genom året spelas ett eget stycke gjort för Metedagboken. Stäng av och slå på med 🔊 uppe till höger, appen kommer ihåg valet. På iPhone är det tyst när ljudet är avstängt med knappen på sidan.']},
  {id:'2026-12-07n',punkter:['Mitt fiskeår: bilden Du fiskade inte bara ensam visar nu bilder på alla fiskar som de du fiskade med fick, även fiskar utan vikt.']},
  {id:'2026-12-07m',punkter:['<b>Fisketyp</b>: välj Sjö från land, Rinnande vatten, Båt eller Is överst i passet och när du startar ett pass. Formuläret anpassas: vid is och båt döljs wraps och riktmärke, och knappen Min position nu visas. Appen föreslår samma fisketyp som förra gången i vattnet, eller Rinnande vatten om vattnet är kopplat till SMHI. Vill du se allt slår du på Visa alla fält under Inställningar.']},
  {id:'2026-12-07l',punkter:['<b>Hitta tillbaka</b>: en karta i realtid för is och båt. Den visar var du står, åt vilket håll telefonen pekar och dina tidigare platser i vattnet (hål, utlägg, fiskar, runs, mäskningar och swims), närmast först. Välj en plats så visas avståndet och en pil åt rätt håll. Öppna den med 🧭 Karta under passet eller med Hitta tillbaka när du startar ett pass. På iPhone trycker du på Slå på kompass.']},
  {id:'2026-12-07k',punkter:['<b>Du fiskade inte bara ensam</b>: Mitt fiskeår (bläddra) har en ny bild om sällskapet under året, med vilka du fiskade med flest pass och fiskarna som de du fiskade med fick, med deras största fisk.']},
  {id:'2026-12-07j',punkter:['Kryssrutorna i inställningarna (bl.a. Startsidan Idag) ligger nu ihop med sin text på bred skärm.']},
  {id:'2026-12-07i',punkter:[
    '<b>Inget avbrott när en ny version kommer</b>: passet du skriver sparas löpande som utkast, även bilderna. Om sidan laddas om (ny version eller telefonen stänger appen i bakgrunden) öppnas formuläret igen med allt ifyllt. Nyheterna visas först när du har sparat eller stängt.',
    'Ett pågående livepass öppnas igen efter omladdning om det var öppet.',
    '<b>Tidigare platser</b>: när du väljer position på kartan visas platser du använt förut som prickar och som knappar under kartan. Tryck på en för att välja den igen. I dialogen Var låg betet? visas tidigare fisk, utlägg och mäskningar i samma vatten.'
  ]},
  {id:'2026-12-07h',punkter:[
    '<b>Anmälan till Storfiskregistret (test)</b>: reggor får knappen 🏆 Anmäl till Storfiskregistret. Appen visar alla uppgifter, markerar det som saknas (t.ex. kommun, fångstdjup och vågtyp), kopierar dem och öppnar Sportfiskarnas formulär. När du markerat fisken som anmäld syns det på fisken.',
    'Reggor som inte är anmälda visas på startsidan fram till sista dagen att anmäla, en månad efter fångsten.',
  ]},
  {id:'2026-12-07g',punkter:[
    '<b>Export till Excel</b>: under Synk &amp; backup finns nu en CSV-fil med en rad per fisk, med väder, bete, rigg, spö och plats.',
    '<b>Påminnelse om säkerhetskopia</b> på startsidan om dagboken inte synkats eller exporterats på 30 dagar.',
    '<b>Sällskap och fångstman</b>: skriv vilka du fiskade med, och vem som fick fisken om det inte var du. Andras fiskar räknas inte som dina personliga rekord. I live-läget väljer du fångstman med en knapp.',
    '<b>Tacklebox</b>: en ny flik där du sparar riggar med krok, tafs och sänke. De föreslås när du lägger ut ett spö, och du ser hur varje rigg fiskar.',
    '<b>Mål för året</b>: i januari får du sätta mål för antal pass, fiskar, reggor, storleksmål per art och egna mål. Startsidan visar hur det går. Målen kan också ändras när som helst.',
  ]},
  {id:'2026-12-07f',punkter:[
    'Fältet <b>Bete / rigg</b> för hela passet är borttaget, eftersom bete och rigg nu anges per spö. Det du skrivit in på gamla pass finns kvar och syns i passet och i statistiken.',
  ]},
  {id:'2026-12-07e',punkter:[
    '<b>Spö för spö</b>: ange hur många spön du fiskar med när du startar passet, så får varje spö egna wraps, riktmärke, bete, rigg och plats. Tryck på spöt för att ändra det. Byter du bete eller rigg under passet sparas bytet med klockslag.',
    'När du trycker <b>Fisk</b>, <b>Run</b> eller <b>Tappad fisk</b> väljer du vilket spö det gällde. Fisken får spöts wraps, bete och rigg automatiskt. Spöna kan också fyllas i efteråt i passet, och <b>Som förra gången</b> hämtar senaste uppsättningen i swimmet.',
    '<b>Båt och is</b>: välj "Fiske från" när du startar passet. Då sparas telefonens position på varje fisk och run, och spöna (hålen) kan få sin plats med <b>Min position</b>.',
    'Under Statistik visar <b>Spön och utlägg</b> runs och fisk per 10 timmar i vattnet för varje bete, rigg, avstånd och spö.',
  ]},
  {id:'2026-12-07d',punkter:[
    '<b>Kartan utan nät</b>: kartbilder du har tittat på sparas i appen, så att swimkartan syns även vid vattnet utan täckning. Öppna gärna kartan över vattnet hemma innan du åker.',
    'Rättat hjälptexten för Google-synk.',
  ]},
  {id:'2026-12-07c',punkter:[
    '<b>Vattenföring dagarna före</b>: i rinnande vatten visas flödet för varje dag före passet, och om det steg eller sjönk inför passet. Det syns också när du startar ett pass.',
    'Fiskar du i en å eller älv där SMHI mäter flödet får du ett tips i passet om att koppla vattnet till mätstationen.',
  ]},
  {id:'2026-12-07b',punkter:[
    '<b>Senaste dagarnas väder</b> visas också när du startar ett pass och i live-läget, så du ser hur vinden legat på innan du väljer swim.',
  ]},
  {id:'2026-12-07a',punkter:[
    '<b>Vädret dagarna före</b>: passvyn visar temperatur, vind, regn och tryck de tre dagarna före passet, och om vinden legat på mot ditt swim. Under Vattendrag ser du hur fisket gått när vinden blåst mot, längs eller från swimmet.',
  ]},
  {id:'2026-12-06d',punkter:[
    '<b>Vattenföring på gamla pass</b>: för vatten kopplade till SMHI räknas flödet fram även för gamla pass, och syns nu i väderrutan i passvyn.',
    '<b>Djupkartan i högre upplösning</b>: rutor om 2 m i stället för 4 m, valbart avstånd mellan djupkurvorna ända ner till 10 cm, och djupsiffror på kurvorna. Har du redan importerat en karta: importera filen igen med <b>Ersätt djupdata</b>.',
  ]},
  {id:'2026-12-06c',punkter:[
    '<b>Station per swim</b>: i långa vattendrag som Emån kan varje swim kopplas till sin närmaste SMHI-station. Stationerna visas som prickar på en karta när du väljer.',
  ]},
  {id:'2026-12-06b',punkter:[
    '<b>Ändringsloggen</b> visar nu bara det som är nytt sedan ditt senaste besök. Hela loggen finns under Inställningar → Visa alla nyheter.',
  ]},
  {id:'2026-12-06a',punkter:[
    '<b>Vattenföring från SMHI</b> för rinnande vatten som Mörrumsån och Emån: koppla vattnet till en mätstation under Vattendrag och se flödet nu, om det är lågt eller högt för årstiden, och hur fisket gått vid olika flöden.',
  ]},
  {id:'2026-12-05f',punkter:[
    '<b>Mitt fiskeår</b>: bläddra genom året med dina fiskbilder, och skapa en snygg bild med årets höjdpunkter att dela i sociala medier, som story eller inlägg. Vattennamnen kan döljas. Finns under Statistik, och på startsidan i december och januari.',
  ]},
  {id:'2026-12-05d',punkter:[
    '<b>Startsidan Idag</b>: appen öppnar nu på en översikt med dagens prognos, säsongen, att mäska idag, inköpslistan, senaste passet och året hittills. Härifrån startar du också passet.',
  ]},
  {id:'2026-12-05c',punkter:[
    '<b>Omkrets</b> kan nu anges på fiskarna, bredvid längd och vikt. Det behövs bl.a. vid anmälan av sportfiskerekord.',
    '<b>Live-läge</b>: tryck <b>▶ Starta pass</b> när du kommer till vattnet. Logga fisk, runs, tappade fiskar, mäskning och riggbyten med stora knappar. Skärmen hålls tänd, och när du avslutar är passet redan ifyllt. Ångrar du dig finns <b>Avbryt pass</b>.',
  ]},
  {id:'2026-12-05a',punkter:[
    '<b>Mäskning</b>: <b>Mäska igen</b> med en knapptryckning, sparade blandningar, wraps, riktmärke och koordinater från bait boat. Nytt: <b>mäskningskampanjer</b> som visar när det är dags att mäska, och analysen <b>Ger mäskningen något?</b>.',
  ]},
  {id:'2026-12-04d',punkter:[
    '<b>Säsongshjulet (beta)</b> under Prognos: se när på året det brukar gå bäst för dina arter, i läget Mängdfiske eller Specimenfiske. Hjulet utgår från grunddata som successivt ändras efter dina egna registreringar, och kan i framtiden även bygga på annan data som går att slå på och av.',
  ]},
  {id:'2026-12-04c',punkter:[
    '<b>Bättre prognos</b>: blankpass med en närbesläktad målart (t.ex. gräskarp) räknas nu med, och säsong och kyla vägs in för månader där du har få egna pass. Karp i december får alltså inte längre hög chans.',
  ]},
  {id:'2026-12-04a',punkter:[
    '<b>Djupkarta från Deeper</b>: exportera mätdata från Lakebook och importera filen under Vattendrag, så visas djupkarta och djupkurvor på sjön. Tryck på kartan för att se djupet.',
    '<b>Plats för betet</b>: med bait boat eller GPS kan du ange var betet låg, på kartan, med koordinater eller från en GPX-fil. Appen visar djupet och avståndet från swimmet, och fångstpunkterna syns på vattnets karta.',
  ]},
  {id:'2026-12-03n',punkter:[
    '<b>Listor med förslag</b> (art, bete, vatten m.m.) visar nu alla alternativ när du trycker i ett fält som redan är ifyllt.',
  ]},
  {id:'2026-12-03m',punkter:[
    '<b>Byt namn på eller slå ihop vatten</b>: öppna ett vatten under Vattendrag och tryck Byt namn / slå ihop, t.ex. för att rätta en felstavning.',
  ]},
  {id:'2026-12-03l',punkter:[
    '<b>Popup-fönster</b> stängs nu genom att trycka utanför dem eller på ✕ i hörnet.',
  ]},
  {id:'2026-12-03j',punkter:[
    '<b>Hitta fler fångster av en individ</b>: på individens sida listas fångster av samma art som inte är kopplade, så du kan jämföra och koppla dem. Med egen Anthropic-nyckel kan AI leta åt dig.',
  ]},
  {id:'2026-12-03i',punkter:[
    '<b>Individer och återfångster</b>: koppla fångster till en individ, t.ex. "Stora spegeln", och se tillväxtkurva, viktförändring och alla fångster av fisken under nya fliken <b>Individer</b>. Märk varje fiskbild med vilken sida som syns och jämför bilder sida vid sida.',
  ]},
  {id:'2026-12-03h',punkter:[
    '<b>Bild på riktmärket</b>: ta en bild från där du kastar och markera riktmärket i bilden, så hittar du samma kastlinje nästa gång. Bilden visas vid fisken och under Vattendrag.',
  ]},
  {id:'2026-12-03f',punkter:[
    '<b>Fiskar utan fångstdag</b>: i flerdygnspass märks fiskar som saknar dag med "dag saknas", och under Pass kan du visa bara de passen och fylla i dagen.',
  ]},
  {id:'2026-12-03e',punkter:[
    '<b>Inköpslista</b>: skriv upp det du behöver köpa när du kommer på det och bocka av när du handlat. Listan synkas mellan mobil och dator och föreslår saker du köpt förut.',
    '<b>Inställningar</b>: välj ljust eller mörkt läge, vad diagrammet på passkorten visar (lufttryck, temperatur, vind, moln eller nederbörd) och om väderrad och bilder ska synas på korten.',
    '<b>Synka med Dropbox</b> i stället för Google. Du förblir inloggad och slipper logga in igen varje timme. Under Synk &amp; backup finns en jämförelse av alternativen.',
    '<b>Facebook-gruppen</b> Metedagboken – Testning och diskussion är platsen för frågor, fel och idéer. Knappen <b>Kopiera appversion och enhet</b> under Synk &amp; backup hjälper dig att beskriva ett fel.',
    '<b>Prognosen</b> visar nu även natten, och vikter visas alltid exakt som du skrivit dem.',
    '<b>Anpassa startsidan</b> under Inställningar: välj vad som ska visas på Idag.',
    '<b>Sidan på fiskbilden fastställs automatiskt</b> om du har lagt in en Anthropic-nyckel. Gamla bilder kan märkas på en gång under Inställningar.',
    '<b>AI-jämförelse (frivillig)</b>: har du ett eget konto hos Anthropic kan Claude jämföra fjällmönster och kännetecken åt dig. Lägg in din nyckel under Inställningar. Kostnaden dras från ditt eget konto.',
    '<b>Wraps</b>: ange antal wraps och riktmärke på fisken, så ser du under Vattendrag vilka avstånd som ger fisk i varje swim. Under Inställningar väljer du hur långt ett wrap är (standard 12 fot).',
    '<b>Rättat</b>: diagrammet på passkorten kunde ritas för smalt så att texten klipptes av.',
    'Välkomstinformationen finns kvar under <b>Inställningar</b>.',
  ]},
];
const NYHET={titel:'Nytt i Metedagboken',id:NYHETER[0].id,kommande:[
    '<b>Planering i hjulet</b>: lägg in egna planer, t.ex. resor eller mäskningsperioder, ovanpå din statistik.',
  ],kommandeNot:'Har du önskemål? Skriv i Facebook-gruppen.'};
/* ===================================================================== */
const GOOGLE_CLIENT_ID='334392087461-85qs6kjn9njbnfv36rjgk1qok228fmgb.apps.googleusercontent.com';

const SPECIES=['Gädda','Abborre','Gös','Öring','Havsöring','Lax','Regnbåge','Harr','Röding','Sik','Braxen','Karp','Sutare','Mört','Id','Asp','Ål','Lake','Torsk','Makrill','Hornfisk'];
const MON=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];
const DAYS=['sön','mån','tis','ons','tor','fre','lör'];
const WMO={0:'Klart',1:'Mest klart',2:'Halvklart',3:'Mulet',45:'Dimma',48:'Rimfrostdimma',51:'Lätt duggregn',53:'Duggregn',55:'Tätt duggregn',56:'Underkylt duggregn',57:'Underkylt duggregn',61:'Lätt regn',63:'Regn',65:'Kraftigt regn',66:'Underkylt regn',67:'Underkylt regn',71:'Lätt snöfall',73:'Snöfall',75:'Kraftigt snöfall',77:'Kornsnö',80:'Regnskurar',81:'Regnskurar',82:'Kraftiga skurar',85:'Snöbyar',86:'Kraftiga snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel'};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const fmt=(n,d=1)=>n==null||!isFinite(n)?'':n.toLocaleString('sv-SE',{maximumFractionDigits:d});
const pct=x=>Math.round(x*100)+' %';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pad2=n=>String(n).padStart(2,'0');
const localDate=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const todayStr=()=>localDate(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const hm=s=>{if(!s)return null;const [h,m]=s.split(':').map(Number);return h*60+(m||0)};
const toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)};
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}};

/* ---------- storage ---------- */
let dbh;
const openDB=()=>new Promise((res,rej)=>{const r=indexedDB.open('fiskedagbok',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('passes',{keyPath:'id'});d.createObjectStore('photos',{keyPath:'id'});d.createObjectStore('meta',{keyPath:'k'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=(store,mode,fn)=>new Promise((res,rej)=>{const t=dbh.transaction(store,mode);const s=t.objectStore(store);const r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)});
const getAll=s=>tx(s,'readonly',st=>st.getAll());
const put=(s,v)=>tx(s,'readwrite',st=>st.put(v));
const del=(s,k)=>tx(s,'readwrite',st=>st.delete(k));
const getOne=(s,k)=>tx(s,'readonly',st=>st.get(k));
const getKeys=s=>tx(s,'readonly',st=>st.getAllKeys());
const urlCache=new Map();
async function photoURL(id){if(urlCache.has(id))return urlCache.get(id);const p=await getOne('photos',id)||(E&&E.newBlobs&&E.newBlobs.has(id)?{blob:E.newBlobs.get(id)}:null);if(!p)return null;const u=URL.createObjectURL(p.blob);urlCache.set(id,u);return u}
/* Bilder som används av ett öppet formulär eller ett sparat utkast men inte finns i något sparat pass än.
   Synkens städning får inte ta bort dem, annars blir bilderna i formuläret tomma. */
function busyBlobIds(){const s=new Set();
  if(E){for(const id of E.newBlobs?.keys()||[])s.add(id);for(const id of E.swimBlobs?.keys()||[])s.add(id);if(E.p){try{for(const id of blobIds(E.p))s.add(id)}catch{}}for(const id of E.passDraft?.blobIds||[])s.add(id)}
  try{const d=JSON.parse(ls.get('fd_draft')||'null');for(const id of d?.blobIds||[])s.add(id)}catch{}
  return s}
async function hydrateImgs(root){for(const img of root.querySelectorAll('img[data-photo]')){const u=await photoURL(img.dataset.photo);if(u)img.src=u;else img.style.visibility='hidden'}}
async function shrink(file,max=1800,q=.84){
  const bmp=await createImageBitmap(file,{imageOrientation:'from-image'}).catch(()=>null);
  if(!bmp)return file;
  const k=Math.min(1,max/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',q));
}
const cPhotos=c=>c.photos&&c.photos.length?c.photos:(c.photoId?[c.photoId]:[]);
const setCPhotos=(c,arr)=>{c.photos=arr;if(arr.length)c.photoId=arr[0];else delete c.photoId};
const photoIds=p=>[...(p.photos||[]),...(p.catches||[]).flatMap(cPhotos)];
/* Röstanteckningar (ljud) ligger i samma lager som bilderna och synkas på samma sätt. */
const audioIds=p=>(p.events||[]).map(e=>e.audio).filter(Boolean);
const blobIds=p=>[...photoIds(p),...audioIds(p)];

/* all = every record incl. deletion markers; passes = what is shown */
let all=[],passes=[],masks=[],swims=[];
const refresh=()=>{passes=all.filter(p=>!p.deleted&&!p.kind);masks=all.filter(p=>!p.deleted&&p.kind==='mask');swims=all.filter(p=>!p.deleted&&p.kind==='swim');shop=all.filter(p=>!p.deleted&&p.kind==='shop');marks=all.filter(p=>!p.deleted&&p.kind==='mark');indivs=all.filter(p=>!p.deleted&&p.kind==='indiv');depths=all.filter(p=>!p.deleted&&p.kind==='depth');campaigns=all.filter(p=>!p.deleted&&p.kind==='campaign');waterinfo=all.filter(p=>!p.deleted&&p.kind==='waterinfo')};
let waterinfo=[];
let campaigns=[];
let depths=[];
let indivs=[];
let marks=[];
let shop=[];
/* Sportfiskarnas minimivikter för Storfiskregistret (gäller från 2023-06-14). Fredade arter och arter som mäts i längd är utelämnade. Används tills användaren sparat egna gränser. */
const REG_OFFICIAL_DATE='2023-06-14';
const REG_OFFICIAL=[['Abborre','Perca fluviatilis',1.6],['Asp','Leuciscus aspius',5],['Berggylta','Labrus bergylta',1.4],['Bergskädda','Microstomus kitt',0.3],['Björkna','Blicca bjoerkna',0.8],['Bleka','Pollachius pollachius',4],['Blå gaffelmakrill','Trachinotus ovatus',0.25],['Blågylta','Labrus mixtus',0.55],['Blåkäft','Helicolenus dactylopterus',0.25],['Blåkäxa','Etmopterus spinax',0.5],['Blålånga','Molva dypterygia',0.25],['Bonito','Sarda sarda',0.25],['Braxen','Abramis brama',4.4],['Brunsnultra/brungylta','Acantholabrus palloni',0.25],['Bäckröding','Salvelinus fontinalis',1],['Faren','Abramis ballerus',0.6],['Fenknot','Chelidonichthys lucernus',0.35],['Fjällbrosme','Phycis blennoides',0.25],['Fjärsing','Trachinus draco',0.45],['Färna','Leuciscus cephalus',2.5],['Glyskolja','Trisopterus minutus',0.25],['Gråhaj','Galeorhinus galeus',0.25],['Gråsej','Pollachius virens',6],['Gräskarp','Ctenopharyngodon idella',8],['Guldlax','Argentina silus',0.25],['Gädda','Esox lucius',12],['Gös','Sander lucioperca',6.5],['Harr','Thymallus thymallus',1.5],['Havsabborre','Dicentrarchus labrax',1],['Havsbraxen','Brama brama',0.25],['Havskatt','Anarhichas lupus',4.5],['Havsmus','Chimaera monstrosa',0.25],['Havsål','Conger conger',0.25],['Havsöring','Salmo trutta',7],['Hornsimpa','Triglopsis quadricornis',0.25],['Hågäl/Ringhaj','Galeus melastomus',0.25],['Id','Leuciscus idus',2.7],['Indianlax','Oncorhynchus nerka',0.25],['Insjölax','Salmo salar',8],['Insjööring','Salmo trutta',6],['Kanadaröding','Salvelinus namaycush',4],['Karp','Cyprinus carpio',12],['Klorocka','Amblyraja radiata',0.25],['Klumpfisk','Mola mola',0.25],['Knot','Chelidonichthys gurnardus',0.4],['Kolja','Melanogrammus aeglefinus',1.2],['Kolmule','Micromesistius poutassou',0.25],['Kummel','Merluccius merluccius',0.25],['Lake','Lota lota',4],['Lax','Salmo salar',14],['Lerskädda','Hippoglossoides platessoides',0.25],['Lubb','Brosme brosme',10],['Långa','Molva molva',9],['Makrill','Scomber scombrus',1.2],['Marulk','Lophius piscatorius',1],['Mindre kungsfisk','Sebastes viviparus',0.45],['Mört','Rutilus rutilus',0.8],['Näbbgädda','Belone belone',0.8],['Paddtorsk','Raniceps raninus',0.3],['Pigghaj','Squalus acanthias',5],['Piggvar','Scophthalmus maximus',1],['Puckellax','Oncorhynchus gorbuscha',0.25],['Regnbåge','Oncorhynchus mykiss',6],['Ruda','Carassius carassius',1.8],['Röding','Salvelinus alpinus',4],['Rödknot','Aspitrigla cuculus',0.25],['Rödspätta','Pleuronectes platessa',1.4],['Rödtunga','Glyptocephalus cynoglossus',0.25],['Rötsimpa','Myoxocephalus scorpius',0.4],['Sandskädda','Limanda limanda',0.45],['Sarv','Scardinius erythrophthalmus',1.2],['Sik','Coregonus maraena',2.5],['Sill/strömming','Clupea harengus',0.35],['Silverruda','Carassius gibelio',1.8],['Skoläst','Coryphaenoides rupestris',0.25],['Skrubbskädda','Platichthys flesus',1],['Skäggtorsk','Trisopterus luscus',0.25],['Slätvar','Scophthalmus rhombus',1],['Strupsnittsöring','Oncorhynchus clarkii',0.25],['Stäm','Leuciscus leuciscus',0.25],['Större kungsfisk','Sebastes norvegicus',0.25],['Sutare','Tinca tinca',3.2],['Svart smörbult','Gobius niger',0.25],['Svartmunnad smörbult','Neogobius melanostomus',0.25],['Taggmakrill','Trachurus trachurus',0.4],['Tjockläppad multe','Chelon labrosus',2.5],['Torsk','Gadus morhua',17],['Tunga','Solea solea',0.25],['Tunnläppad multe','Liza ramada',0.25],['Tånglake','Zoarces viviparus',0.25],['Vimma','Vimba vimba',1],['Vitling','Merlangius merlangus',0.8],['Vitrocka','Dipturus lintea',6],['Vrakfisk','Polyprion americanus',0.25],['Ål','Anguilla anguilla',1.8]];
const regOfficial=()=>({limits:Object.fromEntries(REG_OFFICIAL.map(r=>[r[0],r[2]])),latin:Object.fromEntries(REG_OFFICIAL.map(r=>[r[0],r[1]])),official:true});
const REG_ID='settings-reglimits';
const regSettings=()=>all.find(x=>x.id===REG_ID&&!x.deleted)||regOfficial();
let ui={tab:'pass',q:'',water:'',species:''+'',sort:'new',sWater:'',sSpecies:'',pWater:'',pSpecies:'',mWater:'',sPeriod:'',sFrom:'',sTo:'',aWater:'',aSpecies:'',aYear:'',aMask:false};
/* appen öppnas på startsidan Idag, utom när man kommer tillbaka från en inloggning (då samma flik som förut) */
try{ui.tab=/[?&#](code|state|error)=/.test(location.href)?(ls.get('fd_tab')||'idag'):'idag'}catch{ui.tab='idag'}
/* Öppnad från en flik-länk (t.ex. #stats i en ny webbläsarflik): börja där och ta bort #flik ur adressen */
try{const h=location.hash.slice(1);if(/^[a-z]+$/.test(h)&&document.querySelector(`nav.tabs [data-tab="${h}"]`)){ui.tab=h;history.replaceState(history.state,'',location.pathname+location.search)}}catch{}
/* Inställningar per enhet */
const IDAG_PARTS=[['start','Starta pass och logga i efterhand'],['mask','Att mäska idag'],['year','Mitt fiskeår (december och januari)'],['prognos','Prognos idag'],['season','Säsongen'],['shop','Inköpslista'],['last','Senaste passet'],['flow','Vattenföring (vatten kopplade till SMHI)'],['ytd','Året hittills']];
const PREF_DEF={theme:'auto',spark:'pressure',thumbs:true,wx:true,wrapFt:12,idag:{},seen:false};
let prefs={...PREF_DEF};try{prefs={...PREF_DEF,...JSON.parse(ls.get('fd_prefs')||'{}')}}catch{}
/* Formulär: enkelt (standard) eller avancerat. Den som hade Visa alla fält på får avancerat. */
if(prefs.form!=='enkel'&&prefs.form!=='avancerad')prefs.form=prefs.allFields?'avancerad':'enkel';
const advForm=()=>prefs.form==='avancerad';
const savePrefs=()=>ls.set('fd_prefs',JSON.stringify(prefs));
function applyTheme(){document.documentElement.style.colorScheme=prefs.theme==='auto'?'':prefs.theme;document.documentElement.dataset.theme=prefs.theme}
applyTheme();

/* ---------- EXIF (date + GPS from photos) ---------- */
/* RAW-filer: de flesta (NEF, CR2, ARW, DNG, ORF, PEF, RW2 …) är byggda som TIFF, med EXIF och en inbyggd JPEG-förhandsbild.
   Bara början av filen läses för tid och plats. RAF (Fujifilm) har en hel JPEG med EXIF på en känd plats.
   CR3 (Canon) och HEIC/HEIF (iPhone) är ISOBMFF-filer: lådor med storlek och typ. CR3 har EXIF i CMT1/CMT2/CMT4 och en JPEG-förhandsbild i PRVW.
   HEIC har EXIF som ett eget objekt (iinf/iloc), men bilden är HEVC och kan bara visas där webbläsaren klarar det (Safari). */
const RAW_EXT=/\.(nef|nrw|cr2|arw|srf|sr2|dng|orf|rw2|pef|raf|3fr|erf|kdc|mrw|srw|iiq|cr3)$/i;
const isRaw=f=>!!f&&RAW_EXT.test(f.name||'');
const isCr3=f=>/\.cr3$/i.test(f.name||'');
const isHeic=f=>!!f&&/\.(heic|heif)$/i.test(f.name||'');
const notJpeg=f=>isRaw(f)||isHeic(f);
const fourcc=(v,o)=>String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));
/* Lådorna mellan start och end i en ISOBMFF-fil (läser bara huvudena) */
async function bmffBoxes(file,start,end){const out=[];let o=start;
  while(o+8<=end&&out.length<500){const h=new DataView(await file.slice(o,o+16).arrayBuffer());if(h.byteLength<8)break;
    let size=h.getUint32(0),hd=8;if(size===1&&h.byteLength>=16){size=Number(h.getBigUint64(8));hd=16}else if(size===0)size=end-o;if(size<hd)break;
    out.push({type:fourcc(h,4),data:o+hd,end:Math.min(o+size,end)});o+=size}
  return out}
const bmffUuid=async(file,b)=>[...new Uint8Array(await file.slice(b.data,b.data+16).arrayBuffer())].map(x=>x.toString(16).padStart(2,'0')).join('');
/* CR3: metadata (CMT1 = IFD0, CMT2 = EXIF, CMT4 = GPS) och förhandsbilden PRVW (ca 1600 px) eller THMB (160 px) */
async function cr3Parts(file){const top=await bmffBoxes(file,0,file.size),out={};
  const moov=top.find(b=>b.type==='moov');
  if(moov)for(const b of await bmffBoxes(file,moov.data,moov.end))if(b.type==='uuid'&&await bmffUuid(file,b)==='85c0b687820f11e08111f4ce462b6a48')
    for(const c of await bmffBoxes(file,b.data+16,b.end))if(/^(CMT[124]|THMB)$/.test(c.type))out[c.type]=c;
  for(const b of top)if(b.type==='uuid'&&await bmffUuid(file,b)==='eaf42b5e1c984b88b9fbb7dc406e4d16')
    for(const o of [24,16]){const c=(await bmffBoxes(file,b.data+o,b.end)).find(c=>c.type==='PRVW');if(c){out.PRVW=c;break}}
  return out}
async function cr3Exif(file){const P=await cr3Parts(file),dv=async b=>b?new DataView(await file.slice(b.data,b.end).arrayBuffer()):null,out={};
  const c1=await dv(P.CMT1),c2=await dv(P.CMT2),c4=await dv(P.CMT4);
  if(c2)Object.assign(out,tiff(c2,0,'exif'));if(c1){const i=tiff(c1,0);if(!out.date&&i.date)out.date=i.date;if(i.orient)out.orient=i.orient}if(c4)Object.assign(out,tiff(c4,0,'gps'));
  return out.date||out.lat!=null?out:null}
async function cr3Preview(file){const P=await cr3Parts(file);
  for(const b of [P.PRVW,P.THMB]){if(!b)continue;const h=new Uint8Array(await file.slice(b.data,Math.min(b.data+64,b.end)).arrayBuffer());
    for(let i=0;i+2<h.length;i++)if(h[i]===0xFF&&h[i+1]===0xD8&&h[i+2]===0xFF){const ex=await cr3Exif(file).catch(()=>null);return {blob:file.slice(b.data+i,b.end,'image/jpeg'),orient:ex&&ex.orient||1}}}
  return null}
/* HEIC/HEIF: EXIF-objektet hittas via iinf (typ Exif) och iloc (var i filen det ligger) */
async function heicExif(file){
  const meta=(await bmffBoxes(file,0,Math.min(file.size,64<<20))).find(b=>b.type==='meta');if(!meta||meta.end-meta.data>(4<<20))return null;
  const v=new DataView(await file.slice(meta.data,meta.end).arrayBuffer());
  const kids=(s,e)=>{const r=[];let o=s;while(o+8<=e){const sz=v.getUint32(o);if(sz<8)break;r.push({t:fourcc(v,o+4),s:o+8,e:Math.min(o+sz,e)});o+=sz}return r};
  const K=kids(4,v.byteLength),iinf=K.find(k=>k.t==='iinf'),iloc=K.find(k=>k.t==='iloc');if(!iinf||!iloc)return null;
  let o=iinf.s+4;o+=v.getUint8(iinf.s)?4:2;let exifId=null;
  for(const b of kids(o,iinf.e)){if(b.t!=='infe')continue;const ver=v.getUint8(b.s);if(ver<2)continue;const w=ver===2?2:4,id=w===2?v.getUint16(b.s+4):v.getUint32(b.s+4);if(fourcc(v,b.s+4+w+2)==='Exif'){exifId=id;break}}
  if(exifId==null)return null;
  o=iloc.s;const lv=v.getUint8(o);o+=4;const a=v.getUint8(o),c=v.getUint8(o+1);o+=2;const offS=a>>4,lenS=a&15,baseS=c>>4,idxS=lv?c&15:0;
  const rd=n=>{const x=n===2?v.getUint16(o):n===4?v.getUint32(o):n===8?Number(v.getBigUint64(o)):0;o+=n;return x};
  const cnt=rd(lv<2?2:4);
  for(let i=0;i<cnt;i++){const id=rd(lv<2?2:4),cm=lv?rd(2)&15:0;rd(2);const base=rd(baseS),ec=rd(2);let first=null;
    for(let j=0;j<ec;j++){if(lv&&idxS)rd(idxS);const eo=rd(offS),el=rd(lenS);if(!first)first={eo,el}}
    if(id!==exifId)continue;if(cm!==0||!first)return null;
    const st=base+first.eo,d=new DataView(await file.slice(st,st+Math.min(first.el||1<<20,1<<20)).arrayBuffer());return tiff(d,4+d.getUint32(0))}
  return null}
const tiffMagic=v=>{const b=v.getUint16(0);if(b!==0x4949&&b!==0x4D4D)return false;const m=v.getUint16(2,b===0x4949);return m===42||m===0x4F52||m===0x5352||m===0x55};
async function rafJpeg(file){const h=await file.slice(0,92).arrayBuffer();if(new TextDecoder().decode(h.slice(0,8))!=='FUJIFILM')return null;const v=new DataView(h);const off=v.getUint32(84),len=v.getUint32(88);return off&&len?file.slice(off,off+len,'image/jpeg'):null}
/* Läser IFD-kedjan i en TIFF-baserad RAW och ger den största inbyggda JPEG-bilden och orienteringen */
async function rawPreview(file){
  if(/\.raf$/i.test(file.name)){const j=await rafJpeg(file);return j?{blob:j,orient:1}:null}
  if(isCr3(file))return await cr3Preview(file).catch(()=>null);
  for(const size of [1<<20,8<<20]){try{
    const v=new DataView(await file.slice(0,Math.min(size,file.size)).arrayBuffer());if(!tiffMagic(v))return null;
    const le=v.getUint16(0)===0x4949,u16=o=>v.getUint16(o,le),u32=o=>v.getUint32(o,le);
    const val=(e)=>{const ty=u16(e+2),n=u32(e+4);return ty===3?(n===1?u16(e+8):null):ty===4?(n===1?u32(e+8):null):null};
    const cands=[],seen=new Set();let orient=1;
    const walk=(off,depth)=>{while(off&&!seen.has(off)&&depth<6){seen.add(off);const n=u16(off),T={};
        for(let i=0;i<n;i++){const e=off+2+i*12;T[u16(e)]=e}
        if(depth===0&&T[0x112]&&orient===1)orient=val(T[0x112])||1;
        if(T[0x201]&&T[0x202])cands.push({off:val(T[0x201]),len:val(T[0x202])});
        if(T[0x103]&&val(T[0x103])===6&&T[0x111]&&T[0x117])cands.push({off:val(T[0x111]),len:val(T[0x117])});
        if(T[0x14A]){const e=T[0x14A],k=u32(e+4),p=k===1?e+8:u32(e+8);for(let j=0;j<k;j++)walk(u32(p+j*4),depth+1)}
        off=u32(off+2+n*12);depth++}};
    walk(u32(4),0);
    const ok=cands.filter(c=>c.off&&c.len>100&&c.off+c.len<=file.size).sort((a,b)=>b.len-a.len);
    for(const c of ok){const b=file.slice(c.off,c.off+c.len,'image/jpeg');const h=new Uint8Array(await b.slice(0,2).arrayBuffer());if(h[0]===0xFF&&h[1]===0xD8)return {blob:b,orient}}
    return null}catch(e){if(!(e instanceof RangeError))return null}}
  return null}
/* Visbar JPEG för en bild i Hitta saknade pass: vanliga bilder som de är, RAW via den inbyggda förhandsbilden (förminskad och rättvänd) */
/* Reserv när createImageBitmap inte klarar formatet men <img> gör det (HEIC i Safari) */
async function imgJpeg(f,max){const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
  const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('jpeg')),'image/jpeg',.84))}finally{URL.revokeObjectURL(u)}}
async function fmFileJpeg(it){const f=it.file;if(it.jpg)return it.jpg;
  if(isHeic(f)){let b=await shrink(f,1800);if(b===f)b=await imgJpeg(f,1800).catch(()=>f);if(b===f){const e=new Error('HEIC-bilden kan inte visas i den här webbläsaren');e.heic=true;throw e}return it.jpg=b}
  if(!isRaw(f))return f;
  const pr=await rawPreview(f);if(!pr)throw new Error('Ingen förhandsbild i RAW-filen');
  let b=await shrink(pr.blob);const deg={3:180,6:90,8:270}[pr.orient];if(deg)b=await rotateBlob(b,deg);return it.jpg=b}
async function exifInfo(file){
  try{
    const h=new DataView(await file.slice(0,12).arrayBuffer());
    if(h.byteLength>=12&&fourcc(h,4)==='ftyp')return fourcc(h,8)==='crx '?await cr3Exif(file):await heicExif(file);
    if(/\.raf$/i.test(file.name||'')){const j=await rafJpeg(file);return j?await exifInfo(j):null}
    for(const size of [262144,2<<20]){const v0=new DataView(await file.slice(0,Math.min(size,file.size)).arrayBuffer());
      if(!tiffMagic(v0))break;try{return tiff(v0,0)}catch(e){if(!(e instanceof RangeError))return null}}
    const v=new DataView(await file.slice(0,262144).arrayBuffer());
    if(v.getUint16(0)!==0xFFD8)return null;
    let o=2;
    while(o<v.byteLength-10){const m=v.getUint16(o),len=v.getUint16(o+2);if(m===0xFFE1&&v.getUint32(o+4)===0x45786966)return tiff(v,o+10);if((m&0xFF00)!==0xFF00)break;o+=2+len}
  }catch{}
  return null;
}
function tiff(v,t,kind){
  const le=v.getUint16(t)===0x4949,u16=p=>v.getUint16(p,le),u32=p=>v.getUint32(p,le);
  const ifd=off=>{const n=u16(t+off),tags={};for(let i=0;i<n;i++){const e=t+off+2+i*12;tags[u16(e)]={count:u32(e+4),vo:e+8}}return tags};
  const str=g=>{const p=g.count>4?t+u32(g.vo):g.vo;let s='';for(let i=0;i<g.count-1;i++)s+=String.fromCharCode(v.getUint8(p+i));return s};
  const rat=g=>{const p=t+u32(g.vo),a=[];for(let i=0;i<g.count;i++)a.push(u32(p+i*8)/(u32(p+i*8+4)||1));return a};
  const out={},i0=ifd(u32(t+4));
  const ex=kind==='exif'?i0:!kind&&i0[0x8769]?ifd(u32(i0[0x8769].vo)):null;
  if(ex){const d=ex[0x9003]||ex[0x9004];if(d){out.date=str(d);out.orig=true}}
  if(!kind&&!out.date&&i0[0x0132])out.date=str(i0[0x0132]);
  if(!kind&&i0[0x112])out.orient=u16(i0[0x112].vo);
  if(out.date&&/^\d{4}:\d\d:\d\d \d\d:\d\d/.test(out.date))out.date=out.date.slice(0,4)+'-'+out.date.slice(5,7)+'-'+out.date.slice(8,10)+' '+out.date.slice(11,16);else delete out.date;
  const gi=kind==='gps'?i0:!kind&&i0[0x8825]?ifd(u32(i0[0x8825].vo)):null;
  if(gi){const g=gi;if(g[2]&&g[4]){const dms=a=>a[0]+a[1]/60+a[2]/3600;let la=dms(rat(g[2])),lo=dms(rat(g[4]));if(g[1]&&String.fromCharCode(v.getUint8(g[1].vo))==='S')la=-la;if(g[3]&&String.fromCharCode(v.getUint8(g[3].vo))==='W')lo=-lo;if(la||lo){out.lat=la;out.lon=lo}}}
  return out;
}

/* ---------- weather ---------- */
const HOURLY='temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,cloud_cover,precipitation,weather_code';
const compass=d=>d==null?'':['N','NO','O','SO','S','SV','V','NV'][Math.round(((d%360)+360)%360/45)%8];
function moon(dateStr){
  const t=new Date(dateStr+'T12:00:00Z').getTime()/864e5+2440587.5;
  let p=((t-2451550.1)/29.530588853)%1;if(p<0)p+=1;
  const names=['Nymåne','Tilltagande skära','Första kvarter','Tilltagande måne','Fullmåne','Avtagande måne','Sista kvarter','Avtagande skära'];
  return {phase:p,name:names[Math.round(p*8)%8],illum:Math.round((1-Math.cos(2*Math.PI*p))/2*100)};
}
function passWindow(p){
  const multi=p.dateEnd&&p.dateEnd>p.date;
  const sh=p.start?parseInt(p.start):multi?16:8;
  let endDate=multi?p.dateEnd:p.date,eh=p.end?parseInt(p.end):multi?10:p.start?Math.min(sh+4,23):16;
  if(!multi&&p.end&&eh<sh)endDate=addDays(p.date,1);
  return {from:p.date+'T'+pad2(sh)+':00',to:endDate+'T'+pad2(eh)+':00',endDate};
}
async function fetchWeather(p){
  const lat=+p.lat,lon=+p.lon,date=p.date,pw=passWindow(p);
  const qs=`latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&start_date=${addDays(date,-3)}&end_date=${pw.endDate}&hourly=${HOURLY}&daily=sunrise,sunset&timezone=auto&wind_speed_unit=ms`;
  const age=(new Date(todayStr())-new Date(date))/864e5;
  const fc='https://api.open-meteo.com/v1/forecast?'+qs, ar='https://archive-api.open-meteo.com/v1/archive?'+qs;
  const order=age<0?[fc]:age<60?[fc,ar]:[ar,fc];
  let lastErr;
  for(const u of order){
    try{
      const r=await fetch(u);const j=await r.json();
      if(!r.ok||j.error)throw new Error(j.reason||('HTTP '+r.status));
      const w=summarize(j,p);
      if(w)return {...w,source:u.includes('archive')?'Open-Meteo historik (ERA5)':'Open-Meteo',fetchedAt:new Date().toISOString(),key:wxKey(p)};
      lastErr=new Error('Inga värden för den tiden');
    }catch(e){lastErr=e}
  }
  throw lastErr;
}
const wxKey=p=>[(+p.lat).toFixed(3),(+p.lon).toFixed(3),p.date,p.dateEnd||'',p.start||'',p.end||''].join('|');
function windowStats(h,idx){
  const vals=k=>idx.map(i=>h[k][i]).filter(v=>v!=null);
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  let sx=0,sy=0;idx.forEach(i=>{const d=h.wind_direction_10m[i];if(d!=null){sx+=Math.sin(d*Math.PI/180);sy+=Math.cos(d*Math.PI/180)}});
  const i0=idx[0],pr0=h.pressure_msl[i0],prb=i0>=3?h.pressure_msl[i0-3]:null;
  const t=vals('temperature_2m'),codes=vals('weather_code');
  return {temp:avg(t),tmin:Math.min(...t),tmax:Math.max(...t),pressure:avg(vals('pressure_msl')),trend:pr0!=null&&prb!=null?pr0-prb:null,wind:avg(vals('wind_speed_10m')),gust:Math.max(0,...vals('wind_gusts_10m')),dir:(sx||sy)?(Math.atan2(sx,sy)*180/Math.PI+360)%360:null,cloud:avg(vals('cloud_cover')),humidity:avg(vals('relative_humidity_2m')),precip:vals('precipitation').reduce((x,y)=>x+y,0),code:codes.length?Math.max(...codes):null};
}
function preFromHourly(h,date){const pre=[];for(let k=3;k>=1;k--){const d=addDays(date,-k),ix=[];h.time.forEach((t,i)=>{if(t.startsWith(d)&&h.temperature_2m[i]!=null)ix.push(i)});if(ix.length<12)continue;
    const st=windowStats(h,ix),pr=ix.map(i=>h.pressure_msl[i]).filter(v=>v!=null);pre.push({date:d,temp:st.temp,tmin:st.tmin,tmax:st.tmax,wind:st.wind,gust:st.gust,dir:st.dir,cloud:st.cloud,precip:st.precip,code:st.code,pressure:st.pressure,dp:pr.length>1?pr[pr.length-1]-pr[0]:null})}
  return pre}
function summarize(j,p){
  const h=j.hourly;if(!h||!h.time)return null;
  const pw=passWindow(p);
  const idx=[];h.time.forEach((t,i)=>{if(t>=pw.from&&t<=pw.to&&h.temperature_2m[i]!=null)idx.push(i)});
  if(!idx.length)return null;
  const a=Math.max(0,idx[0]-3),b=Math.min(h.time.length-1,idx[idx.length-1]+3);
  const sl=k=>(h[k]||[]).slice(a,b+1);
  const series={time:h.time.slice(a,b+1),temp:sl('temperature_2m'),pressure:sl('pressure_msl'),wind:sl('wind_speed_10m'),gust:sl('wind_gusts_10m'),cloud:sl('cloud_cover'),precip:sl('precipitation'),from:idx[0]-a,to:idx[idx.length-1]-a};
  const di=j.daily&&j.daily.time?j.daily.time.indexOf(p.date):-1;
  if(!p.start)series.approx=true;
  /* dagarna före passet, en sammanfattning per dygn */
  const pre=preFromHourly(h,p.date);
  return {...windowStats(h,idx),sunrise:di>=0&&j.daily.sunrise[di]?j.daily.sunrise[di].slice(11,16):null,sunset:di>=0&&j.daily.sunset[di]?j.daily.sunset[di].slice(11,16):null,series,pre};
}
const catchIdx=(s,c)=>{for(let i=s.from;i<=s.to;i++)if((!c.date||s.time[i].slice(0,10)===c.date)&&+s.time[i].slice(11,13)===parseInt(c.time))return i;return -1};
const passDays=p=>{const out=[];if(!p.date)return out;let d=p.date;const end=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;while(d<=end&&out.length<31){out.push(d);d=addDays(d,1)}return out};
const dayLbl=d=>{const x=new Date(d+'T12:00:00');return DAYS[x.getDay()]+' '+x.getDate()+' '+MON[x.getMonth()]};
const catchDate=(c,p)=>c.date||p.date;
const trendTxt=t=>t==null?'':t>1.5?'↗ stigande':t<-1.5?'↘ fallande':'→ stabilt';
function wxLine(p){
  const w=p.weather;
  if(!w){const parts=[p.wxNote?`<span style="white-space:normal">${esc(p.wxNote)}</span>`:'',p.lat!=null&&!p.pbOnly?'<span class="nowx">Väder ej hämtat</span>':'',p.moon?`<span>${esc(p.moon.name)}</span>`:''].filter(Boolean);return parts.length?`<div class="wx">${parts.join('')}</div>`:''}
  return `<div class="wx"><span>${esc(WMO[w.code]||'')} ${fmt(w.temp,0)}°</span><span>${fmt(w.wind,0)}${w.gust>w.wind+2?'–'+fmt(w.gust,0):''} m/s ${compass(w.dir)}</span><span>${fmt(w.pressure,0)} hPa ${trendTxt(w.trend)}</span>${w.precip>0.1?`<span>${fmt(w.precip)} mm</span>`:''}${p.moon?`<span>${esc(p.moon.name)}</span>`:''}</div>`;
}

/* ---------- catch model ---------- */
function todClass(mid,sr,ss){if(mid==null)return null;if(Math.abs(mid-sr)<=120)return 0;if(Math.abs(mid-ss)<=120)return 2;if(mid>sr&&mid<ss)return 1;return 3}
function featPass(p){
  const w=p.weather||{},m=p.moon||moon(p.date);
  let mid=null;
  if(p.start){const s=hm(p.start);let e=p.end?hm(p.end):s+180;if(e<s)e+=1440;mid=((s+e)/2)%1440}
  if(p.dateEnd&&p.dateEnd>p.date)mid=null;
  return {premask:premaskFor(p.water,p.date),waterTemp:p.waterTemp??null,trend:w.trend??null,pressure:w.pressure??null,wind:w.wind??null,dir:w.dir??null,cloud:w.cloud??null,precip:p.weather?w.precip:null,temp:w.temp??null,moonp:m.phase,month:+p.date.slice(5,7)-1,tod:todClass(mid,hm(w.sunrise)??360,hm(w.sunset)??1140),seaCls:p.sea?.cls??null,seaTr:p.sea?.tr??null,flowCls:p.flow?.cls??null,flowTr:p.flow?.tr??null};
}
const LVL3={'lågt':0,'normalt':1,'högt':2},TR3={'sjunkande':0,'stabilt':1,'stigande':2};
const FACTORS=[
  {k:'trend',name:'Lufttryckstrend',bins:['Fallande','Stabilt','Stigande'],f:x=>x.trend==null?null:x.trend<-1.5?0:x.trend>1.5?2:1},
  {k:'tod',name:'Tid på dygnet',bins:['Gryning','Dag','Skymning','Natt'],f:x=>x.tod},
  {k:'press',name:'Lufttryck',bins:['Lågtryck <1005','Normalt','Högtryck >1020'],f:x=>x.pressure==null?null:x.pressure<1005?0:x.pressure>1020?2:1},
  {k:'wind',name:'Vindstyrka',bins:['Svag <2 m/s','Måttlig 2–5','Frisk 5–8','Hård >8'],f:x=>x.wind==null?null:x.wind<2?0:x.wind<5?1:x.wind<8?2:3},
  {k:'dir',name:'Vindriktning',bins:['N','NO','O','SO','S','SV','V','NV'],f:x=>x.dir==null||x.wind<1?null:Math.round(x.dir/45)%8},
  {k:'cloud',name:'Molnighet',bins:['Klart','Halvklart','Mulet'],f:x=>x.cloud==null?null:x.cloud<30?0:x.cloud<=70?1:2},
  {k:'rain',name:'Nederbörd',bins:['Uppehåll','Regn'],f:x=>x.precip==null?null:x.precip>0.2?1:0},
  {k:'temp',name:'Lufttemperatur',bins:['Under 5°','5–10°','10–15°','15–20°','Över 20°'],f:x=>x.temp==null?null:x.temp<5?0:x.temp<10?1:x.temp<15?2:x.temp<20?3:4},
  {k:'moon',name:'Månfas',bins:['Nymåne','Tilltagande','Fullmåne','Avtagande'],f:x=>x.moonp==null?null:x.moonp<.125||x.moonp>=.875?0:x.moonp<.375?1:x.moonp<.625?2:3},
  {k:'premask',name:'Förmäskning',bins:['Ej förmäskat','Förmäskat senaste 7 dagarna'],f:x=>x.premask},
  {k:'wtemp',name:'Vattentemperatur',bins:['Under 10°','10–15°','15–20°','20–24°','Över 24°'],f:x=>x.waterTemp==null?null:x.waterTemp<10?0:x.waterTemp<15?1:x.waterTemp<20?2:x.waterTemp<24?3:4},
  {k:'sealvl',name:'Vattenstånd (kust)',bins:['Lågt','Normalt','Högt'],f:x=>LVL3[x.seaCls]??null},
  {k:'seatr',name:'Vattenståndet inför passet',bins:['Sjunkande','Stabilt','Stigande'],f:x=>TR3[x.seaTr]??null},
  {k:'flowlvl',name:'Vattenföring',bins:['Låg','Normal','Hög'],f:x=>LVL3[x.flowCls]??null},
  {k:'flowtr',name:'Vattenföringen inför passet',bins:['Sjunkande','Stabil','Stigande'],f:x=>TR3[x.flowTr]??null},
  {k:'season',name:'Säsong',bins:['Vinter','Vår','Sommar','Höst'],f:x=>[0,0,1,1,1,2,2,2,3,3,3,0][x.month]}
];
/* General rules of thumb, used only while you have few own passes (fades out by 25 passes). */
const PRIOR={trend:[.3,.1,-.3],tod:[.4,-.2,.4,0],wind:[0,.2,0,-.4],cloud:[-.15,0,.15],moon:[.1,0,.1,0]};
/* Flera swim i samma pass: p.moves=[{id,spot,date,time}] är flyttar efter passets första swim (p.spot); klockslaget är valfritt.
   En fisk eller händelse hör till c.spot om det är valt, annars till swimmet man flyttat till vid klockslaget, annars p.spot. */
const passSpots=p=>{const out=[];for(const s of [p.spot,...(p.moves||[]).map(m=>m.spot)])if(s&&!out.some(x=>normS(x)===normS(s)))out.push(s);return out};
const mvKey=(m,p)=>(m.date||p.date)+' '+(m.time||'');
function spotAt(p,date,time){let s=p.spot||'';if(!time)return s;const k=(date||p.date)+' '+time;
  for(const m of (p.moves||[]).filter(m=>m.time&&m.spot).sort((a,b)=>mvKey(a,p).localeCompare(mvKey(b,p))))if(mvKey(m,p)<=k)s=m.spot;return s}
const spotOf=(p,c)=>c.spot||spotAt(p,c.date,c.time);
const inSpot=(p,n)=>passSpots(p).some(s=>normS(s)===normS(n));
const spotsTxt=p=>passSpots(p).join(' → ');
/* Timmar per swim i ett pass: bara när passet har start och slut och alla flyttar har klockslag */
function spotHours(p){const o=new Map();if(!p.start||!p.end)return o;const ms=(p.moves||[]).filter(m=>m.spot);if(ms.some(m=>!m.time))return o;
  const t=k=>new Date(k.replace(' ','T')+':00').getTime()/36e5;let endD=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;if(endD===p.date&&p.end<p.start)endD=addDays(p.date,1);
  const a=t(p.date+' '+p.start),b=t(endD+' '+p.end);if(!(b>a))return o;
  const seg=[[a,p.spot||'']].concat(ms.map(m=>[t(mvKey(m,p)),m.spot]).filter(x=>x[0]>a&&x[0]<b).sort((x,y)=>x[0]-y[0]));
  seg.forEach(([s,n],i)=>{const e=i+1<seg.length?seg[i+1][0]:b;if(n){const k=normS(n);o.set(k,(o.get(k)||0)+(e-s))}});return o}
/* Byter namn på ett swim överallt i en post: passets swim, flyttar, fiskar och händelser */
function renameSpot(x,from,to){let ch=false;const f=normS(from);
  if(normS(x.spot)===f){x.spot=to;ch=true}
  for(const m of x.moves||[])if(normS(m.spot)===f){m.spot=to;ch=true}
  for(const c of x.catches||[])if(c.spot&&normS(c.spot)===f){c.spot=to;ch=true}
  for(const e of x.events||[])if(e.spot&&normS(e.spot)===f){e.spot=to;ch=true}
  return ch}
const success=(p,sp)=>(p.catches||[]).some(c=>!sp||c.species===sp);
const cnt=c=>c.count>1?c.count:1;
const nCatch=(p,sp)=>(p.catches||[]).filter(c=>!sp||c.species===sp).reduce((s,c)=>s+cnt(c),0);
/* Vilka pass räknas som försök på arten? Pass med arten som mål eller fångst, pass utan mål och pass
   med en närbesläktad målart (t.ex. gräskarp när man tittar på karp). Annars syns bara lyckade pass. */
const spGroup=s=>{const t=baseName(s||'').toLowerCase();return /karp/.test(t)?'karp':t};
const relTarget=(t,sp)=>!t||spGroup(t)===spGroup(sp);
const modelPasses=(list,sp)=>list.filter(p=>!p.pbOnly&&!p.live&&(!sp||success(p,sp)||relTarget(p.target,sp)));
/* Kallvattenkänsliga arter: tumregel för luft- och vattentemperatur */
const WARM_SP=new Set(['karp','gräskarp','sutare','ruda','ål','sarv','braxen']);
const TEMP_PRIOR={temp:[-1.3,-.5,0,.2,.2],wtemp:[-1.4,-.3,.15,.25,.1]};
function buildModel(list,sp){
  const rows=list.map(p=>({x:featPass(p),y:success(p,sp)?1:0,c:nCatch(p,sp)}));
  const n=rows.length,ys=rows.reduce((s,r)=>s+r.y,0);
  const base=(ys+1)/(n+2);
  const stats={};
  for(const F of FACTORS){const s=F.bins.map(()=>({n:0,y:0,c:0}));for(const r of rows){const b=F.f(r.x);if(b!=null){s[b].n++;s[b].y+=r.y;s[b].c+=r.c}}stats[F.k]=s}
  const monthN=Array(12).fill(0);for(const r of rows)if(r.x.month!=null)monthN[r.x.month]++;
  return {n,ys,base,stats,rows,sp,monthN};
}
/* Säsongens tumregel för arten (månad), som tonas ut när man har egna pass just den månaden */
function seasonPrior(M,month){
  if(!M.sp||month==null)return 0;const pk=priorKey(M.sp);if(!pk)return 0;
  const prof=SEASON_PRIOR[pk].mangd,mean=prof.reduce((a,b)=>a+b,0)/12,cl=v=>Math.min(.95,Math.max(.03,.04+.9*v));
  const nM=M.monthN[month]||0,w=6/(nM+6);
  return .8*(logit(cl(prof[month]))-logit(cl(mean)))*w;
}
const logit=x=>Math.log(x/(1-x));
const smooth=(s,base)=>(s.y+5*base)/(s.n+5);
function predict(M,x){
  let lo=logit(M.base);const reasons=[];
  const warm=M.sp&&WARM_SP.has((priorKey(M.sp)||baseName(M.sp)).toLowerCase());
  for(const F of FACTORS){
    const b=F.f(x);if(b==null)continue;
    const s=M.stats[F.k][b];
    const own=.35*(logit(smooth(s,M.base))-logit(M.base));
    /* tumreglerna tonas ut när man har egna pass i just det här läget, inte totalt */
    const pw=Math.max(0,1-s.n/12);
    let pr=(PRIOR[F.k]?.[b]||0)*pw;
    if(warm&&TEMP_PRIOR[F.k])pr+=TEMP_PRIOR[F.k][b]*pw;
    if(F.k==='season')pr+=seasonPrior(M,x.month);
    lo+=own+pr;
    if(Math.abs(own+pr)>.02)reasons.push({F,b,s,own,pr,d:own+pr});
  }
  const p=Math.min(.92,Math.max(.05,1/(1+Math.exp(-lo))));
  reasons.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
  return {p,reasons};
}
function informativeness(M,F){return M.stats[F.k].reduce((s,b)=>s+b.n*(smooth(b,M.base)-M.base)**2,0)}

/* ---------- personal bests ---------- */
function computePB(){
  const best={};
  for(const p of passes)for(const c of p.catches||[]){
    const s=(c.species||'').trim();if(!s||c.angler)continue;
    const b=best[s]||(best[s]={count:0,w:null,l:null});
    b.count++;
    b.count+=cnt(c)-1;if(c.count>1)continue;
    if(c.weight!=null&&(!b.w||c.weight>b.w.c.weight))b.w={c,p};
    if(c.length!=null&&(!b.l||c.length>b.l.c.length))b.l={c,p};
  }
  return best;
}
let PB={};
const baseName=n=>(n||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
const latinOf=n=>((n||'').match(/\(([^)]+)\)/)||[])[1]||'';
const regLimit=sp=>{const L=regSettings().limits||{};const t=baseName(sp).toLowerCase();const k=Object.keys(L).find(k=>baseName(k).toLowerCase()===t);return k?L[k]:null};
/* Slår ihop gränser sparade som "Abborre (Perca fluviatilis)" med "Abborre"; det latinska namnet sparas separat */
function mergeRegLimits(st){
  const L=st.limits||{},lat={...(st.latin||{})},out={};let changed=false;
  const canon=n=>{const b=baseName(n);const hit=[...SPECIES,...speciesList(),...Object.keys(out)].find(x=>x.toLowerCase()===b.toLowerCase());return hit||b.charAt(0).toUpperCase()+b.slice(1)};
  for(const [k,v] of Object.entries(L)){const c=canon(k);if(c!==k)changed=true;const la=latinOf(k);if(la&&!lat[c])lat[c]=la;if(out[c]==null||(v!=null&&k.includes('(')))out[c]=v}
  return {changed,limits:out,latin:lat};
}
const isRegga=c=>{if(c.weight==null||c.count>1)return false;const l=regLimit(c.species);return l!=null&&c.weight>=l};
function pbTags(c){const b=PB[(c.species||'').trim()];let s=isRegga(c)?'<span class="pb reg">Regga</span>':'';if(!b)return s;if(b.w&&b.w.c===c)s+='<span class="pb">PB vikt</span>';if(b.l&&b.l.c===c)s+='<span class="pb">PB längd</span>';return s}
/* Wraps: antal spölängder ut till riktmärket. Wraplängden (fot) sparas på fisken så att
   avståndet inte ändras om man senare byter inställning. */
const FT=0.3048;
const wrapM=c=>c.wraps!=null?c.wraps*(c.wrapFt||prefs.wrapFt||12)*FT:null;
const wrapTxt=c=>c.wraps==null?'':`${fmt(c.wraps)} wraps${c.mark?' mot '+esc(c.mark):''} <span class="sub">(≈ ${fmt(wrapM(c),0)} m)</span>`;
/* Riktmärken med bild: en post (kind 'mark') per vatten, swim och namn, med en bild tagen
   från platsen och en markering (x,y i procent) där riktmärket syns. */
const findMark=(w,sw,n)=>n?marks.find(m=>normS(m.water)===normS(w)&&normS(m.swim)===normS(sw)&&normS(m.name)===normS(n))||marks.find(m=>normS(m.water)===normS(w)&&normS(m.name)===normS(n)):null;
const markThumb=m=>m&&m.photos&&m.photos[0]?`<button type="button" class="mkthumb" data-mkv="${esc(m.id)}" aria-label="Visa bild på ${esc(m.name)}"><img data-photo="${esc(m.photos[0])}" alt=""><span class="mkdot" style="left:${m.x}%;top:${m.y}%"></span></button>`:'';
function bindMarkThumbs(root){root.querySelectorAll('[data-mkv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=marks.find(x=>x.id===b.dataset.mkv);if(m)openMark(m.water,m.swim,m.name,null,true)})}
function openMark(water,swim,name,onDone,viewOnly){
  const d=$('#markDlg');if(d.open)d.close();
  const ex=findMark(water,swim,name);
  const st={photo:ex&&ex.photos?ex.photos[0]:null,blob:null,x:ex?ex.x:null,y:ex?ex.y:null,edit:!viewOnly||!ex};
  const draw=()=>{
    const img=st.photo?`<div class="mkimg${st.edit?' edit':''}"><img id="mkImg" ${st.blob?`src="${urlCache.get(st.photo)}"`:`data-photo="${esc(st.photo)}"`} alt="Bild mot ${esc(name)}">${st.x!=null?`<span class="mkpin${st.y>72?' up':''}" style="left:${st.x}%;top:${st.y}%"><span>${esc(name)}</span></span>`:''}</div>`:`<div class="mkempty">Ingen bild ännu. Ställ dig där du kastar ifrån och ta en bild mot riktmärket.</div>`;
    $('#mkBody').innerHTML=`<h2 id="mkTitle" tabindex="-1" autofocus>${esc(name)}</h2><p class="sub" style="margin:0 0 10px">${esc(water||'')}${swim?' · '+esc(swim):''}</p>${img}
      ${st.edit?`${st.photo?`<p class="sub mkhelp">${st.x==null?'<b>Tryck på bilden där riktmärket är.</b>':'Tryck någon annanstans på bilden för att flytta markeringen.'}</p>`:''}
      <div class="row mkbtns"><label class="btn">📷 Ta bild<input type="file" accept="image/*" capture="environment" id="mkCam" hidden></label><label class="btn">Välj bild<input type="file" accept="image/*" id="mkPick" hidden></label></div>
      <div class="row wbtns">${ex?'<button type="button" class="btn" id="mkDel">Ta bort bilden</button>':''}<button type="button" class="btn" id="mkCancel">Avbryt</button><button type="button" class="btn primary" id="mkSave"${st.photo&&st.x!=null?'':' disabled'}>Spara</button></div>`
      :`<div class="row wbtns"><button type="button" class="btn" id="mkEdit">Ändra</button><button type="button" class="btn primary" id="mkCancel">Stäng</button></div>`}`;
    hydrateImgs($('#mkBody'));
    const im=$('#mkBody .mkimg.edit');if(im)im.onclick=e=>{const r=$('#mkImg').getBoundingClientRect();st.x=+((e.clientX-r.left)/r.width*100).toFixed(1);st.y=+((e.clientY-r.top)/r.height*100).toFixed(1);st.x=Math.max(0,Math.min(100,st.x));st.y=Math.max(0,Math.min(100,st.y));draw()};
    const pick=async inp=>{const f=inp.files[0];inp.value='';if(!f)return;const b=await shrink(f);const id=uid();urlCache.set(id,URL.createObjectURL(b));st.photo=id;st.blob=b;st.x=st.y=null;draw()};
    if($('#mkCam'))$('#mkCam').onchange=e=>pick(e.target);if($('#mkPick'))$('#mkPick').onchange=e=>pick(e.target);
    $('#mkCancel').onclick=()=>d.close();
    if($('#mkEdit'))$('#mkEdit').onclick=()=>{st.edit=true;draw()};
    if($('#mkSave'))$('#mkSave').onclick=async()=>{
      const now=new Date().toISOString();
      if(st.blob)await put('photos',{id:st.photo,blob:st.blob});
      const rec=ex?structuredClone(ex):{id:uid(),kind:'mark',water,swim:swim||'',name,createdAt:now};
      const old=ex&&ex.photos?ex.photos[0]:null;
      Object.assign(rec,{photos:[st.photo],x:st.x,y:st.y,updatedAt:now});
      await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();
      if(old&&old!==st.photo){await del('photos',old);urlCache.delete(old)}
      d.close();toast('Riktmärket sparades');autoSync();if(onDone)onDone(rec)};
    if($('#mkDel'))$('#mkDel').onclick=async()=>{if(!confirm('Ta bort bilden på riktmärket?'))return;const now=new Date().toISOString();const t={id:ex.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==ex.id).concat(t);refresh();for(const id of ex.photos||[])await del('photos',id);d.close();toast('Bilden togs bort');autoSync();if(onDone)onDone(null)};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}
const catchTxt=c=>[(c.count>1?c.count+' × ':'')+esc(c.species||'Okänd'),c.length!=null?fmt(c.length)+' cm':'',c.weight!=null?fmt(c.weight,3)+' kg':''].filter(Boolean).join(' ');
/* Passets längd i timmar för sortering: med klockslag exakt, annars hela dygn (0 för en dag utan tider) */
const passLen=p=>{const days=p.dateEnd&&p.dateEnd>p.date?Math.round((new Date(p.dateEnd+'T12:00:00')-new Date(p.date+'T12:00:00'))/864e5):0;
  if(p.start&&p.end){let d=hm(p.end)-hm(p.start)+days*1440;if(d<0)d+=1440;return d/60}return days*24};
const fishMax=(p,k)=>Math.max(0,...(p.catches||[]).filter(c=>!ui.species||c.species===ui.species).map(c=>c[k]||0));
const biggest=p=>Math.max(0,...(p.catches||[]).map(c=>c.weight??((c.length||0)**3/100000)));
const watersList=()=>[...new Set(passes.map(p=>p.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
const speciesList=()=>[...new Set(passes.flatMap(p=>(p.catches||[]).map(c=>c.species)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
const opts=(arr,sel,first)=>`<option value="">${first}</option>`+arr.map(w=>`<option${w===sel?' selected':''}>${esc(w)}</option>`).join('');

/* ---------- render ---------- */
/* Gamla poster från rekordlistan tas bort när samma fisk finns i ett riktigt pass */
function pbDuplicates(){
  const real=passes.filter(p=>!p.pbOnly&&!p.sample);
  return passes.filter(p=>p.pbOnly).filter(pb=>(pb.catches||[]).every(pc=>real.some(p=>(p.catches||[]).some(c=>
    normS(c.species)===normS(pc.species)&&((c.weight!=null&&pc.weight!=null&&Math.abs(c.weight-pc.weight)<=0.05)||(normS(p.water)===normS(pb.water)&&(p.date===pb.date||c.date===pb.date)))))));
}
let pbCleaning=false;
async function cleanPbDuplicates(){
  if(pbCleaning)return;const dup=pbDuplicates();if(!dup.length)return;
  pbCleaning=true;
  try{const now=new Date().toISOString();
    for(const p of dup){const t={id:p.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==p.id).concat(t)}
    refresh();toast(`${dup.length} gammal${dup.length>1?'a':''} rekordpost${dup.length>1?'er':''} togs bort, de riktiga passen gäller nu`);render();autoSync();
  }finally{pbCleaning=false}
}
function render(){
  if(!pbCleaning&&passes.some(p=>p.pbOnly)&&pbDuplicates().length)setTimeout(cleanPbDuplicates,0);
  PB=computePB();
  const waters=watersList(),species=speciesList();
  const nC=passes.reduce((s,p)=>s+nCatch(p),0);
  $('#totals').innerHTML=[[passes.length,'pass'],[nC,'fångster'],[waters.length,'vattendrag'],[Object.keys(PB).length,'arter']].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('');
  $('#fwater').innerHTML=opts(waters,ui.water,'Alla vattendrag');
  $('#fspecies').innerHTML=opts(species,ui.species,'Alla arter');
  $('#swater').innerHTML=opts(waters,ui.sWater,'Alla vattendrag');
  $('#sspecies').innerHTML=opts(species,ui.sSpecies,'Alla arter');
  {const yrs=[...new Set(passes.filter(p=>!p.pbOnly).map(p=>p.date.slice(0,4)))].sort().reverse();
   if(ui.sPeriod&&ui.sPeriod!=='custom'&&!yrs.includes(ui.sPeriod))ui.sPeriod='';
   $('#speriod').innerHTML=`<option value="">Hela perioden</option>${yrs.map(y=>`<option value="${y}"${y===ui.sPeriod?' selected':''}>Helår ${y}</option>`).join('')}<option value="custom"${ui.sPeriod==='custom'?' selected':''}>Mellan två datum…</option>`;
   $('#srange').hidden=ui.sPeriod!=='custom';$('#sfrom').value=ui.sFrom;$('#sto').value=ui.sTo}
  fillPeopleList();
  $('#speciesList').innerHTML=[...new Set([...SPECIES,...species])].map(s=>`<option>${esc(s)}</option>`).join('');
  $('#waterList').innerHTML=[...new Set([...waters,...masks.map(m=>m.water).filter(Boolean)])].map(s=>`<option>${esc(s)}</option>`).join('');
  const hasSample=passes.some(p=>p.sample);
  $('#sampleNote').innerHTML=hasSample?`<div class="notice"><span>Pass märkta <b>exempel</b> visar hur dagboken ser ut ifylld och synkas inte. Ta bort dem när du lagt in egna.</span><button class="btn small" id="rmSample">Ta bort exempel</button></div>`:'';
  if(hasSample)$('#rmSample').onclick=async()=>{for(const p of all.filter(p=>p.sample))await del('passes',p.id);all=all.filter(p=>!p.sample);refresh();render()};
  {const sec=!!document.querySelector(`#tabMoreBox [data-tab="${ui.tab}"]`);$('#tabMore').classList.toggle('cur',sec)}
  document.querySelectorAll('nav.tabs [data-tab]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.tab===ui.tab);if(b.closest('#tabMoreBox')&&getComputedStyle(b.parentElement).display!=='contents')return;if(b.dataset.tab===ui.tab){const n=b.parentElement;const l=b.offsetLeft-n.offsetLeft,r=l+b.offsetWidth;if(l<n.scrollLeft||r>n.scrollLeft+n.clientWidth)n.scrollLeft=Math.max(0,l-40)}});
  ['idag','pass','mask','tackle','shop','album','prognos','stats','vatten','rekord','indiv','sync','installn'].forEach(t=>$('#tab-'+t).hidden=t!==ui.tab);
  if(ui.tab!=='pass')buildTimeline();
  fillBaitAll();
  const TABFN={idag:1,indiv:1,shop:1,tackle:1,pass:1,mask:1,album:1,prognos:1,stats:1,vatten:1,rekord:1,sync:1,installn:1};if(!(ui.tab in TABFN)){ui.tab='pass';$('#tab-pass').hidden=false}
  {const ry=renderYearBox;try{ry()}catch{}}
  ({idag:renderIdag,indiv:renderIndivs,shop:renderShop,tackle:renderTackle,pass:renderList,mask:renderMask,album:renderAlbum,prognos:renderPrognos,stats:renderStats,vatten:renderWaters,rekord:renderPB,sync:renderSync,installn:renderPrefs})[(ui.tab in TABFN)?ui.tab:'pass']();
  shopBadge();liveBtnUI();
  syncUI();
}
/* ---------- tidslinje (som i Google Foto) ---------- */
let TL=null;
const monLong=d=>{const x=new Date(d+'T12:00:00');return MON[x.getMonth()].charAt(0).toUpperCase()+MON[x.getMonth()].slice(1)+' '+x.getFullYear()};
function buildTimeline(){
  const tl=$('#timeline');
  const cards=ui.tab==='pass'?[...document.querySelectorAll('#list .card')]:[];
  const on=cards.length>=8&&(ui.sort==='new'||ui.sort==='old');
  tl.hidden=!on;document.body.classList.toggle('has-tl',on);
  TL=on?{cards:cards.map(c=>{const p=passes.find(x=>x.id===c.dataset.id);return {el:c,date:p?p.date:''}}),key:''}:null;
  if(on)layoutTimeline();
}
function layoutTimeline(){
  if(!TL)return;
  const tl=$('#timeline'),list=$('#list');
  const hb=document.querySelector('header.top').getBoundingClientRect().bottom,nv=document.querySelector('nav.tabs'),nav=getComputedStyle(nv).position==='fixed'?0:nv.getBoundingClientRect().bottom;
  tl.style.top=Math.max(hb,nav,list.getBoundingClientRect().top,0)+10+'px';
  const H=tl.clientHeight,lr=list.getBoundingClientRect(),lt=lr.top+scrollY,lh=Math.max(1,list.scrollHeight);
  TL.H=H;TL.lt=lt;TL.lh=lh;TL.top=Math.max(nav,0)+10;
  const key=H+'|'+lh+'|'+TL.cards.length;
  if(key!==TL.key){
    TL.key=key;let html='',lastY=-99,lastD=-99,lastYear='',lastMon='';
    for(const c of TL.cards){
      c.off=c.el.getBoundingClientRect().top+scrollY-lt;c.y=Math.max(0,Math.min(H,c.off/lh*H));
      const yr=c.date.slice(0,4),mo=c.date.slice(0,7);
      if(yr!==lastYear){lastYear=yr;if(c.y-lastY>=18){html+=`<span class="tl-y" style="top:${c.y.toFixed(1)}px">${yr}</span>`;lastY=c.y}}
      if(mo!==lastMon){lastMon=mo;if(c.y-lastD>=5){html+=`<i class="tl-d" style="top:${c.y.toFixed(1)}px"></i>`;lastD=c.y}}
    }
    tl.querySelector('.tl-marks').innerHTML=html;
  }
  // nuvarande läge = kortet överst i fönstret
  const vt=scrollY+TL.top+4;let cur=TL.cards[0];for(const c of TL.cards){if(lt+c.off<=vt)cur=c;else break}
  const y=Math.max(0,Math.min(H,(vt-lt)/lh*H));
  const cb=tl.querySelector('.tl-cur');cb.style.top=y.toFixed(1)+'px';cb.querySelector('span').textContent=cur&&cur.date?monLong(cur.date):'';
}
function tlAt(y){if(!TL)return null;let best=TL.cards[0];for(const c of TL.cards){if(c.y<=y)best=c;else break}return best}
function tlScrollTo(y){if(!TL)return;const c=tlAt(y);if(!c)return;window.scrollTo({top:Math.max(0,TL.lt+c.off-TL.top-8),behavior:'instant'})}
{
  const tl=$('#timeline'),hv=tl.querySelector('.tl-hover');let drag=false;
  const yOf=e=>e.clientY-tl.getBoundingClientRect().top;
  tl.addEventListener('pointerdown',e=>{if(e.button>0)return;drag=true;tl.classList.add('dragging');try{tl.setPointerCapture(e.pointerId)}catch{}tlScrollTo(yOf(e));e.preventDefault()});
  tl.addEventListener('pointermove',e=>{const y=yOf(e),c=tlAt(y);if(c){hv.hidden=false;hv.style.top=Math.max(0,Math.min(TL.H,y))+'px';hv.textContent=monLong(c.date)}if(drag)tlScrollTo(y)});
  const stop=()=>{drag=false;tl.classList.remove('dragging')};
  tl.addEventListener('pointerup',stop);tl.addEventListener('pointercancel',stop);
  tl.addEventListener('pointerleave',()=>{if(!drag)hv.hidden=true});
  let tlRaf=0;window.addEventListener('scroll',()=>{if(!TL||tlRaf)return;tlRaf=requestAnimationFrame(()=>{tlRaf=0;layoutTimeline()})},{passive:true});
}
/* Vattendrag utan position: en samlad påminnelse i stället för text på varje pass */
const missingPos=()=>{const m={};for(const p of passes){if(p.pbOnly||p.sample||p.lat!=null)continue;const w=p.water||'Okänt';(m[w]=m[w]||[]).push(p)}
  return Object.entries(m).filter(([w])=>!passes.some(p=>p.water===w&&p.lat!=null)).map(([w,ps])=>({w,n:ps.length})).sort((a,b)=>b.n-a.n)};
/* Flerdygnspass där en fisk saknar fångstdag */
const isMulti=p=>!!(p.dateEnd&&p.dateEnd>p.date);
const noDay=p=>isMulti(p)&&!p.pbOnly?(p.catches||[]).filter(c=>c.species&&!c.date):[];
function dayNote(){
  const el=$('#dayNote');if(!el)return;
  const L=passes.filter(p=>noDay(p).length),n=L.reduce((t,p)=>t+noDay(p).length,0);
  if(ui.noDay){el.innerHTML=`<div class="notice"><span>Visar <b>${L.length}</b> pass där ${n} ${n===1?'fisk':'fiskar'} saknar fångstdag. Öppna passet, tryck Redigera och välj dag på fisken.</span><button class="btn small" id="dayAll">Visa alla pass</button></div>`;$('#dayAll').onclick=()=>{ui.noDay=false;renderList()};return}
  if(!L.length){el.innerHTML='';return}
  el.innerHTML=`<div class="notice"><span>${n} ${n===1?'fisk':'fiskar'} i ${L.length} flerdygnspass saknar fångstdag.</span><button class="btn small" id="dayShow">Visa dem</button></div>`;
  $('#dayShow').onclick=()=>{ui.noDay=true;renderList();window.scrollTo({top:$('#list').offsetTop-120,behavior:'smooth'})};
}
function posNote(){
  const el=$('#posNote');const miss=missingPos();const n=miss.reduce((t,x)=>t+x.n,0);
  const key=miss.length+'|'+n;
  if(!miss.length||ls.get('fd_posnote')===key){el.innerHTML='';return}
  el.innerHTML=`<div class="notice"><span>${miss.length} vattendrag saknar position, så ${n} pass saknar väder. Med väder blir statistik och prognos mycket bättre.</span><span class="row"><button class="btn small primary" id="posGo">Sätt positioner</button><button class="btn small" id="posHide">Dölj</button></span></div>`;
  $('#posGo').onclick=openMissingPos;$('#posHide').onclick=()=>{ls.set('fd_posnote',key);el.innerHTML=''};
}
function openMissingPos(){
  navPush({t:'missing'});
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  const miss=missingPos();
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button></div></div>
  <div class="wrap"><h2 style="font-size:clamp(28px,4.5vw,40px);margin-top:18px">Vattendrag utan position</h2>
  <p class="sub" style="margin:4px 0 12px">Sätt en ungefärlig position per vattendrag, så hämtas väder för alla dess pass. Börja uppifrån, där gör det mest nytta.</p>
  ${miss.length?`<div class="plist">${miss.map(x=>`<div class="prow" style="grid-template-columns:minmax(0,1fr) auto auto;cursor:default"><b>${esc(x.w)}</b><span class="sub">${x.n} pass</span><button type="button" class="btn small" data-mp="${esc(x.w)}">Sätt plats</button></div>`).join('')}</div>`:'<p>Alla vattendrag har position.</p>'}
  <p style="height:30px"></p></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack();
  sh.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>openWaterPos(b.dataset.mp));
}
/* ---------- beten: förslag och städning ---------- */
const normB=x=>(x||'').trim().replace(/\s+/g,' ').toLowerCase();
function baitUsage(){
  const m=new Map();const add=(name,k)=>{const n=normB(name);if(!n)return;let o=m.get(n);if(!o){o={key:n,names:{},pass:0,fish:0,mask:0};m.set(n,o)}o.names[name.trim()]=(o.names[name.trim()]||0)+1;o[k]++};
  for(const p of passes){add(p.bait,'pass');for(const c of p.catches||[])add(c.bait,'fish')}
  for(const x of masks)for(const it of x.items||[])add(it.bait,'mask');
  return [...m.values()].map(o=>({...o,name:Object.entries(o.names).sort((a,b)=>b[1]-a[1])[0][0],total:o.pass+o.fish+o.mask})).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'sv'));
}
function fillBaitAll(){const el=$('#baitAll');if(el)el.innerHTML=[...new Set([...baitUsage().map(b=>b.name),...BAITS])].map(b=>`<option>${esc(b)}</option>`).join('')}
function openBaitClean(q){
  navPush({t:'baits'});
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  const all0=baitUsage();q=q||'';
  const list=all0.filter(b=>!q||b.key.includes(normB(q)));
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button></div></div>
  <div class="wrap"><h2 style="font-size:clamp(28px,4.5vw,40px);margin-top:18px">Städa beten</h2>
  <p class="sub" style="margin:4px 0 12px">Kryssa i beten som är samma sak, skriv vad de ska heta och tryck Slå ihop. Fungerar också för att byta namn på ett enda bete. Ändringen görs i alla pass, fångster och mäskningar.</p>
  <input id="bcQ" type="search" placeholder="Filtrera, t.ex. bröd" value="${esc(q)}" style="max-width:360px">
  <div class="blist">${list.map(b=>`<label class="bitem"><input type="checkbox" value="${esc(b.key)}"><span><b>${esc(b.name)}</b>${Object.keys(b.names).length>1?`<span class="sub"> även skrivet: ${esc(Object.keys(b.names).filter(n=>n!==b.name).join(', '))}</span>`:''}<span class="sub" style="display:block">${[b.pass?b.pass+' pass':'',b.fish?b.fish+' fisk':'',b.mask?b.mask+' mäskning'+(b.mask>1?'ar':''):''].filter(Boolean).join(' · ')}</span></span></label>`).join('')||'<p class="sub">Inga beten hittades.</p>'}</div>
  <p style="height:110px"></p></div>
  <div class="mergebar" id="bcBar" hidden><span id="bcSel"></span><span class="row" style="flex:1 1 280px"><input id="bcName" list="baitAll" placeholder="Nytt namn" style="flex:1 1 180px;width:auto"><button class="btn small primary" id="bcGo">Slå ihop</button></span></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';
  fillBaitAll();
  sh.querySelector('[data-close]').onclick=()=>navBack();
  const q0=$('#bcQ');q0.oninput=()=>{const v=q0.value;openBaitClean(v);const n=$('#bcQ');n.focus();n.setSelectionRange(v.length,v.length)};
  const upd=()=>{const sel=[...sh.querySelectorAll('.bitem input:checked')].map(i=>i.value);const bar=$('#bcBar');bar.hidden=!sel.length;
    if(!sel.length)return;const objs=all0.filter(b=>sel.includes(b.key));
    $('#bcSel').textContent=sel.length===1?`Byt namn på ${objs[0].name}:`:`Slå ihop ${sel.length} beten till:`;
    if(!$('#bcName').dataset.touched)$('#bcName').value=objs.sort((a,b)=>b.total-a.total)[0].name;
    $('#bcGo').textContent=sel.length===1?'Byt namn':'Slå ihop'};
  sh.querySelectorAll('.bitem input').forEach(i=>i.onchange=upd);
  $('#bcName').oninput=()=>{$('#bcName').dataset.touched=1};
  $('#bcGo').onclick=async()=>{
    const sel=new Set([...sh.querySelectorAll('.bitem input:checked')].map(i=>i.value));const name=$('#bcName').value.trim().replace(/\s+/g,' ');
    if(!sel.size||!name){toast('Skriv ett namn');return}
    const now=new Date().toISOString();let changed=0;
    for(const x of [...passes,...masks]){let ch=false;
      if(x.bait!=null&&sel.has(normB(x.bait))&&x.bait!==name){x.bait=name;ch=true}
      for(const c of x.catches||[])if(sel.has(normB(c.bait))&&c.bait!==name){c.bait=name;ch=true}
      for(const it of x.items||[])if(sel.has(normB(it.bait))&&it.bait!==name){it.bait=name;ch=true}
      if(ch){x.updatedAt=now;await put('passes',x);changed++}}
    refresh();autoSync();toast(`${sel.size>1?sel.size+' beten slogs ihop till':'Bytte namn till'} ${name}, ${changed} poster ändrade`);openBaitClean($('#bcQ').value);
  };
}
function renderList(){
  const q=ui.q.toLowerCase();
  let L=passes.filter(p=>(!ui.noDay||noDay(p).length)&&(!ui.water||p.water===ui.water)&&(!ui.species||(p.catches||[]).some(c=>c.species===ui.species))&&(!q||JSON.stringify([p.water,p.spot,p.method,p.notes,p.catches,p.bait,p.target,p.wxNote]).toLowerCase().includes(q)));
  const key=p=>p.date+(p.start||'');
  L.sort({new:(a,b)=>key(b).localeCompare(key(a)),old:(a,b)=>key(a).localeCompare(key(b)),most:(a,b)=>nCatch(b)-nCatch(a),big:(a,b)=>biggest(b)-biggest(a),
    heavy:(a,b)=>fishMax(b,'weight')-fishMax(a,'weight'),long:(a,b)=>fishMax(b,'length')-fishMax(a,'length'),dur:(a,b)=>passLen(b)-passLen(a),short:(a,b)=>passLen(a)-passLen(b)}[ui.sort]||((a,b)=>key(b).localeCompare(key(a))));
  posNote();dayNote();
  const el=$('#list');
  if(!L.length){el.innerHTML=`<div class="empty">${passes.length?'Inga pass matchar filtret.':'Inga pass ännu. Tryck <b>+ Nytt pass</b> för att logga ditt första.'}</div>`;buildTimeline();return}
  el.innerHTML=L.map(p=>{
    const d=new Date(p.date+'T12:00:00');const cs=p.catches||[];
    const d2=p.dateEnd&&p.dateEnd>p.date?new Date(p.dateEnd+'T12:00:00'):null;
    return `<article class="card" data-id="${esc(p.id)}">
      <div class="dblock"><b${d2?' style="font-size:26px"':''}>${d.getDate()}${d2?'–'+d2.getDate():''}</b><span>${MON[d.getMonth()]}${d2&&d2.getMonth()!==d.getMonth()?'–'+MON[d2.getMonth()]:''} ${d.getFullYear()}</span></div>
      <div><h3>${esc(p.water||'Okänt vatten')}${passSpots(p).length?` <small>· ${esc(spotsTxt(p))}</small>`:''}${p.sample?'<span class="ex">exempel</span>':''}${p.pbOnly?'<span class="ex">rekordlista</span>':''}${p.live?'<span class="ex livetag">pågår</span>':''}</h3>
        <div class="meta">${[(ui.sort==='dur'||ui.sort==='short')&&passLen(p)?`<b>${passLen(p)>=48?fmt(passLen(p)/24,1)+' dygn':fmt(passLen(p),1)+' h'}</b>`:'',p.start&&p.end?esc(p.start)+'–'+esc(p.end):esc(p.start||''),d2?(Math.round((d2-d)/864e5)+' natt'+(d2-d>864e5*1.5?'er':'')):'',p.target?'Mål: '+esc(p.target):'',masksBefore(p,7).length?'Förmäskat':'',(p.events||[]).some(e=>e.type==='run'||e.type==='lost')?`${(p.events||[]).filter(e=>e.type==='run').length} runs, ${(p.events||[]).filter(e=>e.type==='lost').length} tappade`:'',esc(p.method||''),p.waterTemp!=null?'Vatten '+fmt(p.waterTemp)+'°':''].filter(Boolean).join(' · ')}</div>
        ${prefs.wx?wxLine(p):''}
        <div class="chips">${cs.length?cs.map(c=>`<span class="chip">${catchTxt(c)}${pbTags(c)}${d2&&c.species&&!c.date&&!p.pbOnly?'<span class="pb noday">dag saknas</span>':''}${c.indiv?`<span class="pb ind">🐟 ${esc(indivName(c.indiv))}</span>`:''}</span>`).join(''):'<span class="chip zero">Blankpass</span>'}</div>
        ${(()=>{const ph=prefs.thumbs?photoIds(p):[];return ph.length?`<div class="thumbs">${ph.slice(0,6).map(id=>`<img data-photo="${esc(id)}" alt="">`).join('')}${ph.length>6?`<span class="tmore">+${ph.length-6}</span>`:''}</div>`:''})()}
      </div>
      ${prefs.spark!=='off'?`<div class="spark" data-spark="${esc(p.id)}"></div>`:''}
    </article>`}).join('');
  el.querySelectorAll('.card').forEach(c=>c.onclick=()=>{const q=passes.find(x=>x.id===c.dataset.id);if(q&&q.live)openLive();else openView(c.dataset.id)});
  el.querySelectorAll('[data-spark]').forEach(s=>drawSpark(s,passes.find(x=>x.id===s.dataset.spark)));
  hydrateImgs(el);
  buildTimeline();
}
/* Diagram på passkortet: användaren väljer vad som visas under Inställningar */
const SPARK={
  pressure:{name:'Lufttryck',key:'pressure',lbl:(s,w)=>`${fmt(s.pressure[s.to],0)} hPa${w&&w.trend!=null?' '+trendTxt(w.trend).split(' ')[0]:''}`},
  temp:{name:'Lufttemperatur',key:'temp',lbl:s=>{const v=s.temp.slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(Math.min(...v),0)}–${fmt(Math.max(...v),0)}°`:''}},
  wind:{name:'Vind och byar',key:'wind',lbl:s=>{const v=s.wind.slice(s.from,s.to+1).filter(x=>x!=null),g=(s.gust||[]).slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(v.reduce((x,y)=>x+y,0)/v.length,0)} m/s${g.length?` (byar ${fmt(Math.max(...g),0)})`:''}`:''}},
  cloud:{name:'Molnighet',key:'cloud',lbl:s=>{const v=s.cloud.slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(v.reduce((x,y)=>x+y,0)/v.length,0)} % moln`:''}},
  precip:{name:'Nederbörd',key:'precip',lbl:s=>{const t=s.precip.slice(s.from,s.to+1).reduce((x,y)=>x+(y||0),0);return t<0.1?'Uppehåll':`${fmt(t,1)} mm`}},
};
const sparkHas=(p,m)=>{const s=p.weather&&p.weather.series;return !!(s&&Array.isArray(s[SPARK[m].key]))};
function drawSpark(box,p){
  const m=SPARK[prefs.spark]?prefs.spark:'pressure',def=SPARK[m];
  const s=p.weather&&p.weather.series;
  if(!s){box.innerHTML='';return}
  if(!sparkHas(p,m)){box.innerHTML=`<p class="sub sparkmiss">${esc(def.name)} hämtas…</p>`;wxBackfill(p,box);return}
  const draw=()=>{
    if(!box.firstChild)box.innerHTML='<svg></svg>'; /* en tom ruta är dold (:empty) och har då ingen bredd */
    const W=box.clientWidth,H=box.clientHeight||84,pad=16;if(W<40)return;
    const arr=s[def.key],n=s.time.length-1||1,x=i=>pad/2+i*(W-pad)/n;
    const vals=arr.filter(v=>v!=null);if(!vals.length){box.innerHTML='';return}
    let lo,hi;
    if(m==='cloud'){lo=0;hi=100}
    else if(m==='precip'){lo=0;hi=Math.max(1,...vals)}
    else if(m==='wind'){lo=0;hi=Math.max(4,...vals,...(s.gust||[]).filter(v=>v!=null))}
    else{lo=Math.min(...vals);hi=Math.max(...vals);const mn=m==='pressure'?1:2;if(hi-lo<mn){const c=(hi+lo)/2;lo=c-mn/2;hi=c+mn/2}}
    const y=v=>H-18-(v-lo)/(hi-lo||1)*(H-34);
    const line=a=>a.map((v,i)=>v==null?'':(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
    let g='';
    if(m==='precip'){const bw=Math.max(2,(W-pad)/n*.7);g=arr.map((v,i)=>v>0.05?`<rect x="${(x(i)-bw/2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H-18-y(v)).toFixed(1)}" rx="1.5" fill="var(--lake2)"/>`:'').join('')||`<line x1="${pad/2}" x2="${W-pad/2}" y1="${H-18}" y2="${H-18}" stroke="var(--line)"/>`}
    else if(m==='cloud'){const d=line(arr);g=`<path d="${d}L${x(n).toFixed(1)} ${H-18}L${x(0).toFixed(1)} ${H-18}Z" fill="var(--lake2)" opacity=".18"/><path d="${d}" fill="none" stroke="var(--lake2)" stroke-width="2.2" stroke-linejoin="round"/>`}
    else{if(m==='wind'&&s.gust)g=`<path d="${line(s.gust)}" fill="none" stroke="var(--lake2)" stroke-width="1.5" stroke-dasharray="3 3" opacity=".6"/>`;g+=`<path d="${line(arr)}" fill="none" stroke="${m==='temp'?'var(--fly)':'var(--lake2)'}" stroke-width="2.2" stroke-linejoin="round"/>`}
    const cx=(p.catches||[]).filter(c=>c.time).map(c=>{const i=catchIdx(s,c);return i>=0?x(i):null}).filter(v=>v!=null);
    box.innerHTML=`<svg role="img" aria-label="${esc(def.name)} under passet"><rect x="${x(s.from)}" y="4" width="${Math.max(2,x(s.to)-x(s.from))}" height="${H-22}" fill="var(--soft)" rx="4"/>
     ${g}
     ${cx.map(v=>`<circle cx="${v}" cy="${H-12}" r="4" fill="var(--fly)"/>`).join('')}
     <text x="${x(s.from)}" y="${H-1}">${esc(s.time[s.from].slice(11,16))}</text><text x="${W-4}" y="14" text-anchor="end">${esc(def.lbl(s,p.weather))}</text></svg>`;
  };
  draw();if(window.ResizeObserver){let lw=box.clientWidth;new ResizeObserver(()=>{if(box.isConnected&&box.clientWidth!==lw){lw=box.clientWidth;draw()}}).observe(box)}
}
/* Pass med väder från före version 2026-12-02h har bara tryck och temperatur sparat.
   Övriga serier hämtas i bakgrunden, ett pass i taget, för de kort som visas. */
const wxQ=[],wxQd=new Set();let wxQrun=false;
function wxBackfill(p,box){
  if(p.lat==null||p.sample||wxQd.has(p.id))return;wxQd.add(p.id);wxQ.push(p.id);
  if(!wxQrun)wxRun();
}
async function wxRun(){
  wxQrun=true;
  while(wxQ.length){
    if(!navigator.onLine){wxQ.length=0;break}
    const id=wxQ.shift(),p=passes.find(x=>x.id===id);if(!p)continue;
    const box=document.querySelector(`[data-spark="${CSS.escape(id)}"]`);
    if(!box){wxQd.delete(id);continue}
    try{p.weather=await fetchWeather(p);p.updatedAt=new Date().toISOString();await put('passes',p);
      const b=document.querySelector(`[data-spark="${CSS.escape(id)}"]`);if(b)drawSpark(b,p)}
    catch{const b=document.querySelector(`[data-spark="${CSS.escape(id)}"]`);if(b)b.innerHTML=''}
    await sleep(250);
  }
  wxQrun=false;autoSync();
}

/* ---------- säsongshjulet ---------- */
/* Lanserat som beta. Sätt till false för att dölja hjulet. */
const SHOW_WHEEL=true;
/* Tumregler per art och månad (jan–dec), 0–1. Används när egen data saknas och tonas ut när
   egen statistik växer. "mangd" = chans till fisk, "spec" = chans till stor fisk.
   Kan ersättas med statistik från Storfiskregistret (senaste 20 åren). */
const SEASON_PRIOR={
  karp:{mangd:[.1,.1,.15,.3,.6,.8,.9,.9,.8,.5,.2,.1],spec:[.05,.05,.1,.3,.8,.9,.5,.5,.8,.9,.4,.1]},
  'gräskarp':{mangd:[0,0,.05,.15,.4,.8,1,1,.7,.3,.05,0],spec:[0,0,.05,.15,.4,.8,1,1,.7,.3,.05,0]},
  'gädda':{mangd:[.5,.5,.7,.8,.6,.5,.4,.4,.6,.8,.8,.6],spec:[.6,.9,1,.7,.3,.2,.1,.1,.3,.7,.8,.7]},
  sutare:{mangd:[0,0,.05,.2,.8,1,.9,.7,.4,.15,.05,0],spec:[0,0,.05,.3,1,.9,.5,.4,.3,.1,0,0]},
  braxen:{mangd:[.1,.1,.2,.4,.7,.9,.9,.8,.7,.5,.3,.1],spec:[.1,.1,.2,.5,.9,.7,.5,.5,.7,.8,.4,.2]},
  'färna':{mangd:[.6,.6,.6,.5,.5,.6,.7,.7,.7,.7,.6,.6],spec:[.9,1,.8,.5,.3,.3,.3,.3,.4,.6,.8,.9]},
  abborre:{mangd:[.4,.4,.5,.5,.5,.6,.7,.8,.9,.8,.6,.5],spec:[.7,.7,.8,.6,.3,.2,.2,.3,.6,.9,1,.8]},
  'mört':{mangd:[.5,.5,.6,.7,.6,.6,.6,.6,.7,.7,.6,.5],spec:[.7,.8,1,.8,.3,.2,.2,.2,.4,.7,.8,.8]},
  id:{mangd:[.3,.3,.5,.8,.7,.6,.6,.6,.6,.5,.4,.3],spec:[.4,.6,.9,1,.5,.3,.3,.3,.4,.6,.6,.5]},
  'gös':{mangd:[.2,.2,.3,.4,.5,.7,.9,.9,.8,.6,.4,.2],spec:[.3,.3,.4,.4,.5,.6,.6,.6,.8,1,.8,.4]},
  'ål':{mangd:[0,0,0,.1,.4,.8,1,1,.7,.3,0,0],spec:[0,0,0,.1,.4,.8,1,1,.7,.3,0,0]},
  'havsöring':{mangd:[.6,.6,.8,.9,.5,.2,.1,.1,.3,.7,.8,.7],spec:[.6,.6,.8,.8,.4,.2,.1,.1,.3,.8,.9,.7]},
  ruda:{mangd:[0,0,.05,.2,.6,.9,1,.9,.5,.2,0,0],spec:[0,0,.05,.3,.8,1,.7,.6,.4,.1,0,0]},
  sarv:{mangd:[.1,.1,.2,.4,.7,.9,1,.9,.7,.4,.2,.1],spec:[.1,.1,.3,.6,.9,.8,.6,.6,.6,.5,.2,.1]},
};
/* Storfiskregistret (storfisk.json, gjord med tools/storfisk.py): antal registreringar per art och halvmånad, hela landet och per län.
   Används i Specimenfiske i stället för tumreglerna. Med tillstånd från Sportfiskarna. */
let SFR=null,sfrWait=null;
function loadSfr(){if(SFR||sfrWait)return sfrWait;sfrWait=fetch('storfisk.json').then(r=>r.ok?r.json():null).then(j=>{SFR=j;if(j&&(ui.tab==='prognos'||ui.tab==='idag'))render()}).catch(()=>{sfrWait=null});return sfrWait}
const sfrOn=()=>prefs.wheelSfr!==false;
function sfrFor(s){if(!SFR||!SFR.arter)return null;const t=baseName(s).toLowerCase(),k0=/(spegel|fjäll|läder)karp/.test(t)?'karp':t;
  const k=Object.keys(SFR.arter).find(a=>a.toLowerCase()===k0);if(!k)return null;const A=SFR.arter[k];
  const lan=prefs.wheelLan||'',L=lan&&A.lan&&A.lan[lan],useL=L&&L.reduce((a,b)=>a+b,0)>=30;const seg=useL?L:A.seg,n=seg.reduce((a,b)=>a+b,0);if(n<20)return null;
  const sm=seg.map((v,k)=>.25*seg[(k+23)%24]+.5*v+.25*seg[(k+1)%24]),mx=Math.max(...sm)||1;
  return {name:k,n,seg,lan:useL?lan:'',prof:sm.map(v=>v/mx)}}
const priorKey=s=>{const t=baseName(s).toLowerCase();if(SEASON_PRIOR[t])return t;if(/(spegel|fjäll|läder)karp/.test(t))return 'karp';return null};
const HALF=24,segOf=d=>(+d.slice(5,7)-1)*2+(+d.slice(8,10)>15?1:0);
const segLbl=(k,end)=>{const m=Math.floor(k/2);if(!end)return (k%2?16:1)+' '+MON[m];return (k%2?new Date(2001,m+1,0).getDate():15)+' '+MON[m]};
function bigLimit(s){
  const l=regLimit(s);if(l!=null)return {kg:l,how:'regga'};
  const ws=[];for(const p of passes)for(const c of p.catches||[])if(baseName(c.species||'').toLowerCase()===baseName(s).toLowerCase()&&c.weight!=null&&!(c.count>1))ws.push(c.weight);
  if(ws.length>=8){ws.sort((a,b)=>a-b);return {kg:ws[Math.floor(ws.length*.75)],how:'din översta fjärdedel'}}
  if(ws.length){return {kg:Math.max(...ws)*.7,how:'70 % av ditt rekord'}}
  return null;
}
function wheelData(mode,water,years){
  if(mode==='spec'&&sfrOn()&&!SFR)loadSfr();
  const now=todayStr(),from=years?addDays(now,-365*years):'';
  const L=passes.filter(p=>!p.pbOnly&&p.date&&(!water||p.water===water)&&(!from||p.date>=from));
  const isSp=(c,s)=>baseName(c.species||'').toLowerCase()===baseName(s).toLowerCase();
  const cnt=new Map();for(const p of L)for(const c of p.catches||[])if(c.species){const k=baseName(c.species);cnt.set(k,(cnt.get(k)||0)+(c.count||1))}
  for(const p of L)if(p.target&&!cnt.has(baseName(p.target)))cnt.set(baseName(p.target),0);
  const pick=(prefs.wheelSp||[]).filter(Boolean);
  const species=pick.length?pick.slice(0,6):[...cnt.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
  return species.map(s=>{
    const lim=mode==='spec'?bigLimit(s):null;
    const watersWith=new Set(L.filter(p=>(p.catches||[]).some(c=>isSp(c,s))).map(p=>p.water));
    const rel=L.filter(p=>(p.target&&baseName(p.target).toLowerCase()===s.toLowerCase())||(p.catches||[]).some(c=>isSp(c,s))||(!p.target&&watersWith.has(p.water)));
    const n=Array(HALF).fill(0),hit=Array(HALF).fill(0),fish=Array(HALF).fill(0),best=Array(HALF).fill(null),wat=Array.from({length:HALF},()=>new Map());
    for(const p of rel){const k=segOf(p.date);n[k]++;
      const cs=(p.catches||[]).filter(c=>isSp(c,s)),good=mode==='spec'?cs.filter(c=>lim&&c.weight!=null&&c.weight>=lim.kg):cs;
      if(good.length){hit[k]++;wat[k].set(p.water,(wat[k].get(p.water)||0)+1)}
      fish[k]+=good.reduce((t,c)=>t+(c.count||1),0);
      for(const c of cs)if(c.weight!=null&&!(c.count>1)&&(!best[k]||c.weight>best[k].weight))best[k]={weight:c.weight,water:p.water,date:catchDate(c,p)}}
    const tot=n.reduce((a,b)=>a+b,0),hits=hit.reduce((a,b)=>a+b,0);
    const pk=priorKey(s),prof=pk?SEASON_PRIOR[pk][mode]:null,sfr=mode==='spec'&&sfrOn()?sfrFor(s):null;
    const base=tot?Math.max(.02,hits/tot):(mode==='spec'?.1:.4);
    const pri=k=>sfr?base*(.3+1.4*sfr.prof[k]):prof?base*(.3+1.4*prof[Math.floor(k/2)]):base;
    const A=sfr?4:2; /* grunddatans vikt i antal pass: tonas ut när egna pass blir fler. Storfiskregistret väger mer än tumreglerna. */
    const sc=[],eff=[];
    for(let k=0;k<HALF;k++){const a=(k+HALF-1)%HALF,b=(k+1)%HALF;
      const N=n[k]+.5*(n[a]+n[b]),Hh=hit[k]+.5*(hit[a]+hit[b]);
      sc.push((Hh+A*pri(k))/(N+A));eff.push(N)}
    const mx=Math.max(...sc)||1;
    /* toppfönster: sammanhängande halvmånader nära artens bästa */
    const top=sc.map(v=>v>=.75*mx);const wins=[];
    if(top.some(x=>!x)){let st=top.findIndex((x,i)=>!x&&top[(i+1)%HALF]);
      for(let i=1;i<=HALF;i++){const k=(st+i)%HALF;if(top[k]&&!top[(k+HALF-1)%HALF])wins.push([k,k]);else if(top[k])wins[wins.length-1][1]=k}}
    else wins.push([0,HALF-1]);
    return {s,lim,n,hit,fish,best,wat,sc,eff,mx,wins,tot,hits,prior:!!(prof||sfr),sfr};
  });
}
function renderWheel(){
  const el=$('#wheel');if(!el)return;
  el.hidden=!SHOW_WHEEL;if(!SHOW_WHEEL){el.innerHTML='';return}
  const mode=prefs.wheel==='spec'?'spec':'mangd';
  const water=ui.wWater||'',years=ui.wYears==null?0:ui.wYears;
  const D=wheelData(mode,water,years);
  const waters=watersList();
  /* artval: oberoende av vattenfiltret. Egna arter först, sedan tumreglernas och Storfiskregistrets */
  const pick=(prefs.wheelSp||[]).filter(Boolean),own=new Map();
  for(const p of passes)if(!p.pbOnly)for(const c of p.catches||[])if(c.species){const k=baseName(c.species);own.set(k,(own.get(k)||0)+(c.count||1))}
  const seen=new Set(),pool=[];const add=s=>{const k=s.toLowerCase();if(!seen.has(k)){seen.add(k);pool.push(s)}};
  [...own.entries()].sort((a,b)=>b[1]-a[1]).forEach(([s])=>add(s));
  [...Object.keys(SEASON_PRIOR).map(k=>k[0].toUpperCase()+k.slice(1)),...(SFR?Object.keys(SFR.arter):[])].sort((a,b)=>a.localeCompare(b,'sv')).forEach(add);pick.forEach(add);
  const pickOn=s=>pick.some(x=>x.toLowerCase()===s.toLowerCase());
  const spCtl=`<details class="wpick"${ui.wPickOpen?' open':''}><summary>Arter: ${pick.length?esc(pick.join(', ')):'dina vanligaste'}</summary><div class="wpickbox"><p class="sub">Välj upp till 6 arter. Valet gäller för alla vatten. Väljer du inga visas de du fångat mest.</p>${pick.length?'<button type="button" class="btn small" id="wpickAuto">Visa mina vanligaste</button>':''}<div class="wpicklist">${pool.map(s=>`<label><input type="checkbox" data-wpick="${esc(s)}"${pickOn(s)?' checked':''}${!pickOn(s)&&pick.length>=6?' disabled':''}> ${esc(s)}${own.get(s)?` <span class="wpn">${own.get(s)} st</span>`:''}</label>`).join('')}</div></div></details>`;
  const lans=SFR?[...new Set(Object.values(SFR.arter).flatMap(a=>Object.keys(a.lan||{})))].sort((a,b)=>a.localeCompare(b,'sv')):[];
  const sfrCtl=mode==='spec'?`<label class="wsfr"><input type="checkbox" id="wsfr"${sfrOn()?' checked':''}> Storfiskregistret</label>${sfrOn()&&lans.length?`<select id="wlan" aria-label="Län för Storfiskregistret"><option value="">Hela Sverige</option>${lans.map(l=>`<option${prefs.wheelLan===l?' selected':''}>${esc(l)}</option>`).join('')}</select>`:''}`:'';
  const head=`<h2 class="sec">Säsongshjulet <span class="beta">Beta</span></h2>
   <p class="sub" style="margin-top:-4px">När på året det brukar gå bäst för dina arter. Ju starkare färg, desto bättre.</p>
   <details class="wabout"><summary>Hur fungerar hjulet?</summary><p>Hjulet utgår från en <b>grunddata</b>: allmänna erfarenheter av när olika arter brukar ta, och när de stora fiskarna brukar fångas. Den ändras successivt efter <b>dina egna registreringar</b>. Ju fler pass du loggar en viss tid på året, desto mer bygger hjulet på dina egna resultat och desto mindre på grunddatan. Randiga fält visar var det ännu finns få egna pass.</p><p>I läget <b>Specimenfiske</b> bygger grunddatan på Sportfiskarnas Storfiskregister: när reggorna av varje art registrerats de senaste 20 åren, för hela Sverige eller ett län. Det går att slå av med rutan Storfiskregistret. Datan används med tillstånd från Sportfiskarna. Om ett län har för få reggor av en art används hela Sverige.</p><p class="sub">Hjulet är en betaversion. Berätta gärna i Facebook-gruppen om något ser konstigt ut.</p></details>
   <div class="wctl"><div class="pseg" role="radiogroup"><button type="button" role="radio" aria-checked="${mode==='mangd'}" data-wmode="mangd">Mängdfiske</button><button type="button" role="radio" aria-checked="${mode==='spec'}" data-wmode="spec">Specimenfiske</button></div>
   <select id="wwater" aria-label="Vattendrag">${opts(waters,water,'Alla vattendrag')}</select>
   <select id="wyears" aria-label="Period"><option value="0"${!years?' selected':''}>Alla år</option><option value="3"${years==3?' selected':''}>Senaste 3 åren</option><option value="5"${years==5?' selected':''}>Senaste 5 åren</option></select>${sfrCtl}</div>${spCtl}`;
  if(!D.length){el.innerHTML=head+'<div class="empty">Logga pass med fångster så visas hjulet här.</div>';bindWheel();return}
  const S=600,c=S/2,R0=82,R1=232,band=(R1-R0)/D.length,ang=k=>(k/HALF)*2*Math.PI-Math.PI/2;
  const pt=(r,a)=>[(c+r*Math.cos(a)).toFixed(2),(c+r*Math.sin(a)).toFixed(2)];
  const arc=(r0,r1,a0,a1)=>{const[p1x,p1y]=pt(r1,a0),[p2x,p2y]=pt(r1,a1),[p3x,p3y]=pt(r0,a1),[p4x,p4y]=pt(r0,a0),lg=a1-a0>Math.PI?1:0;return `M${p1x} ${p1y}A${r1} ${r1} 0 ${lg} 1 ${p2x} ${p2y}L${p3x} ${p3y}A${r0} ${r0} 0 ${lg} 0 ${p4x} ${p4y}Z`};
  const col=mode==='spec'?'var(--fly)':'var(--lake2)';
  let g='';
  const hl=D.findIndex(d=>d.s===ui.wSp);
  D.forEach((d,i)=>{const r0=R0+i*band+1.5,r1=R0+(i+1)*band-1.5;g+=`<g class="wring${i===hl?' on':''}" data-wr="${i}">`;
    for(let k=0;k<HALF;k++){const v=d.sc[k]/d.mx,op=(.06+.94*Math.pow(v,1.6)).toFixed(3),a0=ang(k)+.004,a1=ang(k+1)-.004;
      g+=`<path d="${arc(r0,r1,a0,a1)}" fill="${col}" fill-opacity="${op}" data-ws="${i}" data-wk="${k}" class="wseg${ui.wSel&&ui.wSel[0]===i&&ui.wSel[1]===k?' sel':''}"/>`;
      if(d.eff[k]<3)g+=`<path d="${arc(r0,r1,a0,a1)}" fill="url(#whatch)" pointer-events="none"/>`}
    const [lx,ly]=pt((r0+r1)/2,ang(0)),fs=Math.min(18,band*.62),tw=d.s.length*fs*.56+10,th=Math.min(band-4,fs*1.3);g+=`<rect class="wspbg" x="${(+lx-tw/2).toFixed(1)}" y="${(+ly-th/2).toFixed(1)}" width="${tw.toFixed(1)}" height="${th.toFixed(1)}" rx="${(th/2).toFixed(1)}"/><text x="${lx}" y="${(+ly+Math.min(18,band*.62)*.36).toFixed(1)}" text-anchor="middle" class="wsp" style="font-size:${Math.min(18,band*.62).toFixed(1)}px">${esc(d.s)}</text></g>`});
  /* toppfönster som bågar utanför ringarna */
  D.forEach((d,i)=>{for(const [a,b] of d.wins){const len=((b-a+HALF)%HALF)+1;if(len>=HALF)continue;const r=R1+8+i*5;const a0=ang(a)+.01,a1=ang(a+len)-.01;const[x0,y0]=pt(r,a0),[x1,y1]=pt(r,a1);
    g+=`<path d="M${x0} ${y0}A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" opacity="${(1-i*.12).toFixed(2)}" class="wwin${i===hl?' on':''}" data-wr="${i}"/>`}});
  /* månader */
  for(let m=0;m<12;m++){const a=ang(m*2);const[x0,y0]=pt(R0-4,a),[x1,y1]=pt(R1+40,a);g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--line)" stroke-width="1"/>`;
    const[tx,ty]=pt(R1+52,ang(m*2+1));g+=`<text x="${tx}" y="${(+ty+5).toFixed(1)}" text-anchor="middle" class="wmon">${MON[m]}</text>`}
  /* nu-visare */
  const t=new Date(),doy=(t-new Date(t.getFullYear(),0,1))/864e5,yl=(new Date(t.getFullYear()+1,0,1)-new Date(t.getFullYear(),0,1))/864e5,an=doy/yl*2*Math.PI-Math.PI/2;
  {const[x0,y0]=pt(R0-6,an),[x1,y1]=pt(R1+44,an);g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="4" fill="var(--ink)"/>`}
  const nk=segOf(todayStr());
  const nowBest=D.filter(d=>d.wins.some(([a,b])=>((nk-a+HALF)%HALF)<=((b-a+HALF)%HALF))).map(d=>d.s);
  const nextTxt=(()=>{if(nowBest.length)return '';let best=null;for(const d of D)for(const [a] of d.wins){const w=((a-nk+HALF)%HALF);if(w>0&&(!best||w<best.w))best={w,s:d.s}}return best?`${esc(best.s)} om ${Math.max(1,Math.round(best.w*15.2/7))} v`:''})();
  const center=`<text x="${c}" y="${c-16}" text-anchor="middle" class="wc1">Nu</text>${nowBest.length?nowBest.slice(0,3).map((s,i)=>`<text x="${c}" y="${c+10+i*24}" text-anchor="middle" class="wc2">${esc(s)}</text>`).join(''):`<text x="${c}" y="${c+6}" text-anchor="middle" class="wc3">Inget toppfönster</text><text x="${c}" y="${c+28}" text-anchor="middle" class="wc3">${nextTxt?'Nästa: '+nextTxt:''}</text>`}`;
  const svg=`<svg viewBox="0 0 ${S} ${S}" class="wsvg${hl>=0?' hl':''}" role="img" aria-label="Säsongshjul"><defs><pattern id="whatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="7" fill="var(--card)" opacity=".35"/></pattern></defs>${g}${center}</svg>`;
  const winTxt=D.map((d,i)=>{const w=d.wins.filter(([a,b])=>((b-a+HALF)%HALF)+1<HALF);return `<li data-wsp="${i}" class="${i===hl?'on':''}" role="button" tabindex="0" aria-pressed="${i===hl}"><b>${esc(d.s)}</b>${mode==='spec'?`<span class="sub"> · stor = ${d.lim?`minst ${fmt(d.lim.kg,3)} kg (${d.lim.how})`:'ingen vikt loggad'}</span>`:''}<br>${w.length?w.map(([a,b])=>`${segLbl(a)}–${segLbl(b,true)}`).join(', '):'Jämnt över året'}${d.tot<10?` <span class="sub">· ${d.sfr?`mest Storfiskregistret (${d.sfr.n} reggor${d.sfr.lan?' i '+esc(d.sfr.lan):''})`:'mest tumregler'}, få egna pass</span>`:''}</li>`}).join('');
  const sfrNote=mode==='spec'&&sfrOn()&&SFR?`<p class="sub">Grunddata: ${esc(SFR.kalla)}, ${SFR.n.toLocaleString('sv-SE')} registreringar ${esc(SFR.fran.slice(0,4))}–${esc(SFR.till.slice(0,4))}. Tack till alla som reggar sina fiskar!</p><p class="sfrjoin">Inte medlem i Sportfiskarna? Medlemskapet stöttar fiskevården och Storfiskregistret. <a href="https://www.sportfiskarna.se/medlem/bli-medlem/" target="_blank" rel="noopener">Bli medlem</a></p>`:'';
  el.innerHTML=head+`<div class="wgrid"><div>${svg}</div><div><h3 class="wh3">${mode==='spec'?'Storfiskfönster':'Bästa perioder'}</h3><ul class="wwins">${winTxt}</ul>
    <p class="sub">Ringarna inifrån och ut: ${D.map(d=>esc(d.s)).join(', ')}. Randiga fält bygger på färre än 3 pass. Tryck på en art för att lysa upp den, och på ett fält för detaljer.</p>${sfrNote}<div id="wInfo"></div></div></div>`;
  bindWheel(D,mode);
}
/* tryck utanför arterna i säsongshjulet släcker markeringen */
document.addEventListener('click',e=>{if(ui.wSp==null||e.target.closest('.wwins li[data-wsp],.wseg'))return;ui.wSp=null;const W=$('#wheel');if(!W)return;
  W.querySelector('.wsvg')?.classList.remove('hl');W.querySelectorAll('.on[data-wr],.on[data-wsp]').forEach(x=>{x.classList.remove('on');if(x.dataset.wsp)x.setAttribute('aria-pressed',false)})});
function bindWheel(D,mode){
  $('#wheel').querySelectorAll('[data-wmode]').forEach(b=>b.onclick=()=>{prefs.wheel=b.dataset.wmode;savePrefs();ui.wSel=null;renderWheel()});
  const ww=$('#wwater');if(ww)ww.onchange=e=>{ui.wWater=e.target.value;ui.wSel=null;renderWheel()};
  const wy=$('#wyears');if(wy)wy.onchange=e=>{ui.wYears=+e.target.value;ui.wSel=null;renderWheel()};
  const wp=$('#wheel .wpick');if(wp)wp.ontoggle=()=>{ui.wPickOpen=wp.open};
  $('#wheel').querySelectorAll('[data-wpick]').forEach(x=>x.onchange=()=>{const s=x.dataset.wpick;let a=(prefs.wheelSp||[]).filter(v=>v.toLowerCase()!==s.toLowerCase());if(x.checked)a.push(s);prefs.wheelSp=a.slice(0,6);savePrefs();ui.wSel=null;renderWheel()});
  const wa=$('#wpickAuto');if(wa)wa.onclick=()=>{prefs.wheelSp=[];savePrefs();ui.wSel=null;renderWheel()};
  const wf=$('#wsfr');if(wf)wf.onchange=e=>{prefs.wheelSfr=e.target.checked;savePrefs();renderWheel()};
  const wl=$('#wlan');if(wl)wl.onchange=e=>{prefs.wheelLan=e.target.value;savePrefs();renderWheel()};
  if(!D)return;
  const lite=i=>{const s=D[i]&&D[i].s;ui.wSp=ui.wSp===s?null:s;const on=ui.wSp!=null;const W=$('#wheel');
    W.querySelector('.wsvg').classList.toggle('hl',on);
    W.querySelectorAll('[data-wr]').forEach(x=>x.classList.toggle('on',on&&+x.dataset.wr===i));
    W.querySelectorAll('[data-wsp]').forEach(x=>{const o=on&&+x.dataset.wsp===i;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)})};
  $('#wheel').querySelectorAll('[data-wsp]').forEach(li=>{li.onclick=e=>{if(!e.target.closest('a'))lite(+li.dataset.wsp)};li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();lite(+li.dataset.wsp)}}});
  const show=(i,k)=>{const d=D[i];if(!d)return;const nm=mode==='spec'?'stora fiskar':'pass med fångst';
    const bw=[...d.wat[k].entries()].sort((a,b)=>b[1]-a[1])[0];
    $('#wInfo').innerHTML=`<div class="winfo"><b>${esc(d.s)}, ${segLbl(k)}–${segLbl(k,true)}</b><br>${d.n[k]?`${d.n[k]} pass, ${d.hit[k]} ${nm} (${Math.round(d.hit[k]/d.n[k]*100)} %)${d.fish[k]?`, ${d.fish[k]} fiskar`:''}`:'Inga egna pass den här perioden'}${d.best[k]?`<br>Största: ${fmt(d.best[k].weight,3)} kg, ${esc(d.best[k].water||'')} ${esc(d.best[k].date||'')}`:''}${bw?`<br>Bäst i: ${esc(bw[0])}`:''}${d.sfr?`<br>Storfiskregistret: ${d.sfr.seg[k]} reggor${d.sfr.lan?' i '+esc(d.sfr.lan):''} den här halvmånaden (${esc(SFR.fran.slice(0,4))}–${esc(SFR.till.slice(0,4))})`:''}${d.eff[k]<3?`<br><span class="sub">Lite data: färgen bygger mest på ${d.sfr?'Storfiskregistret':d.prior?'allmänna tumregler':'närliggande perioder'}.</span>`:''}</div>`};
  $('#wheel').querySelectorAll('.wseg').forEach(p=>p.onclick=()=>{ui.wSel=[+p.dataset.ws,+p.dataset.wk];$('#wheel').querySelectorAll('.wseg.sel').forEach(x=>x.classList.remove('sel'));p.classList.add('sel');if(ui.wSp!==D[ui.wSel[0]].s)lite(ui.wSel[0]);show(ui.wSel[0],ui.wSel[1])});
  if(ui.wSel)show(ui.wSel[0],ui.wSel[1]);
}

/* ---------- vädret dagarna före passet och vinden mot swimmet ---------- */
const angDiff=(a,b)=>{const d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d};
const bearing=(a,b)=>{const y=Math.sin((b.lon-a.lon)*Math.PI/180)*Math.cos(b.lat*Math.PI/180),x=Math.cos(a.lat*Math.PI/180)*Math.sin(b.lat*Math.PI/180)-Math.sin(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.cos((b.lon-a.lon)*Math.PI/180);return (Math.atan2(y,x)*180/Math.PI+360)%360};
/* Sjöns mitt: djupkartans mitt, annars medelpunkten av utmarkerade swims */
function waterCenter(w){const g=depthFor(w);if(g){const G=g.grid;return {lat:G.lat0+G.ny*G.dLat/2,lon:G.lon0+G.nx*G.dLon/2}}
  const ss=swims.filter(s=>normS(s.water)===normS(w)&&s.lat!=null);if(ss.length<2)return wiPos(w);return {lat:ss.reduce((t,s)=>t+ +s.lat,0)/ss.length,lon:ss.reduce((t,s)=>t+ +s.lon,0)/ss.length}}
/* Hur vinden står mot swimmet: 'mot' (blåser in mot swimmet), 'från' eller 'längs' */
function windRel(p,dir,spot=p.spot){if(dir==null)return null;const c=waterCenter(p.water),s=findSwim(p.water,spot),sp=s&&s.lat!=null?{lat:+s.lat,lon:+s.lon}:null;if(!c||!sp||distM(c,sp)<25)return null;
  const d=angDiff((dir+180)%360,bearing(c,sp));return d<=60?'mot':d>=120?'från':'längs'}
const DIRL=['nordlig','nordostlig','ostlig','sydostlig','sydlig','sydvästlig','västlig','nordvästlig'];
const dirWord=d=>d==null?'':DIRL[Math.round(((d%360)+360)%360/45)%8];
/* Sammanfattning: dominerande vind de dagar före passet då det blåste mer än 2 m/s */
function preSummary(p){const pre=p.weather&&p.weather.pre;if(!pre||!pre.length)return null;
  let sx=0,sy=0;for(const d of pre)if(d.dir!=null&&d.wind>=1){sx+=Math.sin(d.dir*Math.PI/180)*d.wind;sy+=Math.cos(d.dir*Math.PI/180)*d.wind}
  const dir=sx||sy?(Math.atan2(sx,sy)*180/Math.PI+360)%360:null;
  let run=0;for(let k=pre.length-1;k>=0;k--){const d=pre[k];if(d.dir!=null&&dir!=null&&angDiff(d.dir,dir)<=45&&d.wind>=2)run++;else break}
  const wind=pre.reduce((t,d)=>t+(d.wind||0),0)/pre.length,rain=pre.reduce((t,d)=>t+(d.precip||0),0);
  const dp=pre.reduce((t,d)=>t+(d.dp||0),0),tt=pre.length>1&&pre[0].temp!=null&&pre[pre.length-1].temp!=null?pre[pre.length-1].temp-pre[0].temp:null;
  const on=run>=2&&wind>=2;
  /* Flera swim i passet: vinden mot vart och ett av dem (bara de som har en nål) */
  const rels=on&&(p.moves||[]).length?passSpots(p).map(s=>({spot:s,rel:windRel(p,dir,s)})).filter(x=>x.rel):[];
  return {dir,run,wind,rain,dp,tt,rel:on?windRel(p,dir):null,rels}}
function preTxt(p){const S=preSummary(p);if(!S)return '';const parts=[];
  if(S.dir!=null&&S.wind>=2)parts.push(`${dirWord(S.dir).replace(/^./,c=>c.toUpperCase())} vind${S.run>=2?` ${S.run} dagar i rad`:''}, i snitt ${fmt(S.wind,0)} m/s${S.rels&&S.rels.length>1?', '+S.rels.map(x=>x.rel==='mot'?`<b>mot ${esc(x.spot)}</b>`:x.rel==='från'?`från ${esc(x.spot)}`:`längs ${esc(x.spot)}`).join(', '):S.rel==='mot'?', <b>blåste mot ditt swim</b>':S.rel==='från'?', blåste från ditt swim':S.rel==='längs'?', längs ditt swim':''}`);
  else parts.push('Svag vind');
  if(S.rain>=1)parts.push(`${fmt(S.rain,0)} mm regn`);if(Math.abs(S.dp)>=4)parts.push(`trycket ${S.dp>0?'steg':'föll'} ${fmt(Math.abs(S.dp),0)} hPa`);if(S.tt!=null&&Math.abs(S.tt)>=3)parts.push(`${S.tt>0?'varmare':'kallare'} (${S.tt>0?'+':''}${fmt(S.tt,0)}°)`);
  return parts.join(' · ')}
const arrow=d=>d==null?'':`<span class="warr" style="transform:rotate(${Math.round(d+180)}deg)" title="Vind från ${dirWord(d)}">↑</span>`;
function flowPreTxt(p){const fp=p.flow&&p.flow.pre;if(!fp)return '';const ds=Object.keys(fp).sort();if(!ds.length||p.flow.q==null)return '';
  const q0=fp[ds[0]],ch=q0?(p.flow.q-q0)/q0*100:0;return Math.abs(ch)<8?'vattenföringen stabil':`vattenföringen ${ch>0?'steg':'sjönk'} ${fmt(Math.abs(ch),0)} %`}
function preBox(p){const pre=p.weather&&p.weather.pre;if(!pre||!pre.length)return '';const dl=d=>{const x=new Date(d+'T12:00:00');return DAYS[x.getDay()]+' '+x.getDate()+'/'+(x.getMonth()+1)};
  const fp=p.flow&&p.flow.pre||{},ft=flowPreTxt(p);
  const fl=d=>{const q=fp[d.date];if(q==null)return '';const nx=fp[addDays(d.date,1)]??(addDays(d.date,1)===p.date?p.flow.q:null);
    const tr=nx==null?'':nx>q*1.04?' ↗':nx<q*.96?' ↘':'';return `<span class="preflow">${fq(q)} m³/s${tr}</span>`};
  const sp=p.sea&&p.sea.pre||{},stp=p.sea&&p.sea.tpre||{},st=seaPreTxt(p);
  const sl=d=>{const v=sp[d.date],tv=stp[d.date];if(v==null&&tv==null)return '';const nx=v==null?null:sp[addDays(d.date,1)]??(addDays(d.date,1)===p.date?p.sea.lvl:null);
    const tr=nx==null?'':nx>v+3?' ↗':nx<v-3?' ↘':'';return `<span class="presea">${v!=null?cmS(v)+tr:''}${v!=null&&tv!=null?' · ':''}${tv!=null?fmt(tv,1)+'° i havet':''}</span>`};
  return `<h3 style="font-size:20px;margin-top:18px">Dagarna före</h3><p class="sub" style="margin:2px 0 8px">${preTxt(p)}${ft?' · '+ft:''}${st?' · '+st:''}</p>
   <div class="pregrid">${pre.map((d,k)=>`<div class="preday"><span class="sub">${pre.length-k} ${pre.length-k===1?'dag':'dagar'} före<br>${esc(dl(d.date))}</span><b>${fmt(d.tmin,0)}–${fmt(d.tmax,0)}°</b><span>${esc(WMO[d.code]||'')}</span>
     <span class="prewind">${arrow(d.dir)} ${fmt(d.wind,0)} m/s ${esc(compass(d.dir))}${d.gust>d.wind+3?` <span class="sub">(byar ${fmt(d.gust,0)})</span>`:''}</span>
     <span class="sub">${d.precip>=.2?fmt(d.precip,1)+' mm · ':''}${fmt(d.pressure,0)} hPa${d.dp!=null&&Math.abs(d.dp)>=2?(d.dp>0?' ↗':' ↘'):''}</span>${fl(d)}${sl(d)}</div>`).join('')}</div>`}
/* Senaste dagarnas väder vid ett vatten, för start av pass och live-läget */
const recentCache=new Map();
function waterPos(w,spot){const s=spot?findSwim(w,spot):null;if(s&&s.lat!=null)return {lat:+s.lat,lon:+s.lon};
  const p=passes.filter(x=>normS(x.water)===normS(w)&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];if(p)return {lat:+p.lat,lon:+p.lon};return waterCenter(w)}
async function recentPre(w,spot){const pos=waterPos(w,spot);if(!pos)return null;const key=pos.lat.toFixed(2)+'|'+pos.lon.toFixed(2)+'|'+todayStr();
  if(!recentCache.has(key)){const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.lat.toFixed(4)}&longitude=${pos.lon.toFixed(4)}&hourly=${HOURLY}&past_days=3&forecast_days=1&timezone=auto&wind_speed_unit=ms`);
    const j=await r.json();if(!j.hourly)throw new Error(j.reason||'Inget svar');recentCache.set(key,preFromHourly(j.hourly,todayStr()))}
  return recentCache.get(key)}
async function showRecent(el,w,spot){if(!el)return;if(!w){el.innerHTML='';return}
  if(!waterPos(w,spot)){el.innerHTML=`<p class="sub">Vädret de senaste dagarna visas när vattnet har en position.</p>`;return}
  el.innerHTML='<p class="sub">Hämtar vädret de senaste dagarna…</p>';
  try{const pre=await recentPre(w,spot);if(!pre||!pre.length){el.innerHTML='';return}
    const fake={water:w,spot,date:todayStr(),weather:{pre}};
    const st=stationFor(w,spot);if(st&&st.id){try{const days=await flowSeries(st.id),last=days[days.length-1];if(last&&last[0]>=addDays(todayStr(),-4)){const pf=preFlow(days,todayStr());fake.flow={q:flowAt(days,addDays(todayStr(),-1))??last[1],pre:pf}}}catch{}}
    const ss=seaFor(w,spot);if(ss){try{const L=await seaSeries(6,ss.id),T=ss.tid?await seaSeries(5,ss.tid).catch(()=>null):null;const lh=L.h[L.h.length-1];
      if(lh*36e5>Date.now()-4*864e5)fake.sea={lvl:r1(L.v[L.v.length-1]),pre:seaPre(L,todayStr()),tpre:T?seaPre(T,todayStr(),1):{}}}catch{}}
    el.innerHTML=preBox(fake).replace('>Dagarna före<','>Senaste dagarna vid '+esc(w)+'<').replace(/före<br>/g,'sedan<br>')}
  catch{el.innerHTML='<p class="sub">Kunde inte hämta vädret de senaste dagarna. Är du uppkopplad?</p>'}}

/* Siffrorna bakom en rad i pass-tabellerna (vind, vattenföring, vattenstånd), visas med tipBox */
const passRowTip=(l,r)=>r.n?` data-tip="${esc(l)}: ${r.ok} av ${r.n} pass gav fisk (${Math.round(r.ok/r.n*100)} %). ${r.fish} fisk${r.fish===1?'':'ar'}, ${fmt(r.fish/r.n,1)} per pass." tabindex="0"`:'';
/* Statistik per vatten: hur vinden de senaste dagarna stått mot swimmet */
/* En rad per pass och swim: har passet flera swim räknas varje swim för sig med vinden mot just det swimmet och fiskarna som togs där. */
function preWindStats(w){const ps=passes.filter(p=>normS(p.water)===normS(w)&&!p.pbOnly&&!p.live);const rows=[];
  for(const p of ps){const S=preSummary(p);if(!S)continue;
    if(S.rels&&S.rels.length){for(const x of S.rels){const k=normS(x.spot),f=(p.catches||[]).filter(c=>normS(spotOf(p,c))===k).reduce((t,c)=>t+cnt(c),0);rows.push({rel:x.rel,fish:f})}}
    else if(S.rel)rows.push({rel:S.rel,fish:nCatch(p)})}
  if(rows.length<4)return '';const keys=[['mot','Vind mot swimmet'],['längs','Vind längs swimmet'],['från','Vind från swimmet']];
  const st=keys.map(([k,l])=>{const L=rows.filter(r=>r.rel===k),n=L.length;return {l,n,ok:L.filter(r=>r.fish).length,fish:L.reduce((t,r)=>t+r.fish,0)}});const mx=Math.max(.1,...st.map(r=>r.n?r.fish/r.n:0));
  return `<h2 class="sec">Vinden dagarna före</h2><p class="sub">Dina ${rows.length} pass här där vinden låg på från samma håll minst två dagar före passet, uppdelade på om den blåste mot, längs eller från swimmet. Flyttade du under passet räknas varje swim för sig, med fiskarna som togs där. Ljusa rader bygger på färre än 5 pass.</p>
   <div class="scroll"><table class="matab"><thead><tr><th></th><th>Pass</th><th>Med fångst</th><th>Fiskar per pass</th></tr></thead><tbody>${st.map(r=>`<tr${r.n<5?' class="thin"':''}${passRowTip(r.l,r)}><td>${r.l}</td><td class="n">${r.n}</td><td class="n">${r.n?Math.round(r.ok/r.n*100)+' %':'–'}</td><td><span class="mabar"><i style="width:${r.n?Math.round(r.fish/r.n/mx*100):0}%"></i></span> ${r.n?fmt(r.fish/r.n,1):'–'}</td></tr>`).join('')}</tbody></table></div>`}

/* ---------- vattenföring från SMHI (rinnande vatten) ---------- */
/* Varje vatten kan kopplas till en mätstation hos SMHI (kind 'waterinfo'). Dygnsvärden hämtas från SMHI:s
   öppna data (hela historiken i en fil, fram till igår) och sparas lokalt i 12 timmar. */
const SMHI='https://opendata-download-hydroobs.smhi.se/api/version/1.0/parameter/1';
const winfo=w=>waterinfo.find(x=>normS(x.water)===normS(w));
let smhiStations=null;const flowMem=new Map();
async function smhiStationList(){
  if(smhiStations)return smhiStations;
  const c=await getOne('meta','smhi-stations');if(c&&Date.now()-c.v.t<7*864e5){smhiStations=c.v.list;return smhiStations}
  const r=await fetch(SMHI+'.json');if(!r.ok)throw new Error('SMHI svarade inte');const j=await r.json();
  smhiStations=(j.station||[]).filter(s=>s.active).map(s=>({id:s.key,name:s.name,river:s.catchmentName||'',lat:s.latitude,lon:s.longitude}));
  await put('meta',{k:'smhi-stations',v:{t:Date.now(),list:smhiStations}});return smhiStations;
}
function parseSmhiCsv(t){const out=[];for(const l of t.split(/\r?\n/)){const m=l.match(/^(\d{4}-\d{2}-\d{2});(-?[\d.]+);/);if(m)out.push([m[1],+m[2]])}return out}
async function flowSeries(id,force){
  if(flowMem.has(id)&&!force)return flowMem.get(id);
  const k='smhi-flow-'+id,c=await getOne('meta',k);
  if(c&&!force&&(Date.now()-c.v.t<12*36e5||!navigator.onLine)){flowMem.set(id,c.v.days);return c.v.days}
  try{const r=await fetch(`${SMHI}/station/${id}/period/corrected-archive/data.csv`);if(!r.ok)throw new Error('SMHI svarade inte');
    const days=parseSmhiCsv(await r.text());if(!days.length)throw new Error('Inga värden från stationen');
    await put('meta',{k,v:{t:Date.now(),days}});flowMem.set(id,days);return days}
  catch(e){if(c){flowMem.set(id,c.v.days);return c.v.days}throw e}
}
/* Normalt flöde för en dag på året: median av samma datum ±3 dagar de senaste 30 åren */
function flowNormal(days,date){const md=date.slice(5),y0=+date.slice(0,4);const v=[];
  for(const [d,q] of days){const y=+d.slice(0,4);if(y<y0-30||y>=y0)continue;const dd=Math.abs((new Date('2001-'+d.slice(5))-new Date('2001-'+md))/864e5);if(dd<=3||dd>=362)v.push(q)}
  if(v.length<20)return null;v.sort((a,b)=>a-b);return {med:v[Math.floor(v.length/2)],p25:v[Math.floor(v.length*.25)],p75:v[Math.floor(v.length*.75)]}}
const flowAt=(days,date)=>{let lo=0,hi=days.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(days[m][0]===date)return days[m][1];if(days[m][0]<date)lo=m+1;else hi=m-1}return null};
function flowInfo(days,date){const q=flowAt(days,date);if(q==null)return null;const q3=flowAt(days,addDays(date,-3)),n=flowNormal(days,date);
  const cls=!n?null:q<n.p25?'lågt':q>n.p75?'högt':'normalt';const tr=q3==null?null:q>q3*1.08?'stigande':q<q3*.92?'sjunkande':'stabilt';
  return {q,cls,tr,pct:n?Math.round(q/n.med*100):null,med:n?n.med:null}}
const flowTxt=f=>f?`${fmt(f.q,f.q<10?2:1)} m³/s${f.cls?` (${f.cls}${f.pct!=null?', '+f.pct+' % av normalt':''})`:''}${f.tr?', '+f.tr:''}`:'';
/* Flödet de tre dagarna före ett datum, {datum: m³/s} */
function preFlow(days,date){const o={};for(let k=3;k>=1;k--){const d=addDays(date,-k),q=flowAt(days,d);if(q!=null)o[d]=q}return o}
const fq=q=>fmt(q,q<10?2:1);
/* Station för ett pass: swimmets egen station om den är vald, annars vattnets */
function stationFor(w,spot){const wi=winfo(w);if(!wi)return null;const o=spot&&wi.swims?Object.entries(wi.swims).find(([k])=>normS(k)===normS(spot)):null;
  return o?{id:o[1].station,name:o[1].stationName,swim:o[0]}:wi.station?{id:wi.station,name:wi.stationName}:null}
/* Sparar flödet på passen i ett vatten så att det syns i passvyn och statistiken */
async function fillPassFlow(w){let n=0;const now=new Date().toISOString(),cache=new Map();
  for(const p of passes.filter(x=>normS(x.water)===normS(w)&&!x.pbOnly&&!x.live)){const st=stationFor(w,p.spot);if(!st||(p.flow&&p.flow.station===st.id&&p.flow.pre))continue;
    let days=cache.get(st.id);if(!days){try{days=await flowSeries(st.id)}catch{continue}cache.set(st.id,days)}
    const f=flowInfo(days,p.date);if(!f)continue;p.flow={station:st.id,stationName:st.name,q:f.q,cls:f.cls,tr:f.tr,pct:f.pct,pre:preFlow(days,p.date)};p.updatedAt=now;await put('passes',p);n++}
  if(n){refresh();autoSync()}return n}
function flowSvg(days,from,to,list){const pts=days.filter(([d])=>d>=from&&d<=to);if(pts.length<5)return '';
  const W=640,Hh=150,ml=40,mb=22,t0=new Date(from).getTime(),t1=new Date(to).getTime(),X=d=>ml+(new Date(d).getTime()-t0)/(t1-t0)*(W-ml-8);
  const qs=pts.map(p=>p[1]),lo=0,hi=Math.max(...qs)*1.1,Y=q=>8+(1-(q-lo)/(hi-lo||1))*(Hh-mb-8);
  const path=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  const marks=(list||[]).filter(p=>p.date>=from&&p.date<=to).map(p=>`<circle cx="${X(p.date).toFixed(1)}" cy="${Hh-mb+6}" r="4.5" fill="${nCatch(p)?'var(--fly)':'var(--mute)'}"><title>${esc(p.date)}: ${nCatch(p)?nCatch(p)+' fisk':'blankpass'}</title></circle>`).join('');
  const mo=[];for(let d=new Date(from);d<=new Date(to);d.setMonth(d.getMonth()+1)){const s=d.toISOString().slice(0,7)+'-01';if(s>=from)mo.push(s)}
  return `<svg viewBox="0 0 ${W} ${Hh}" class="gsvg" role="img" aria-label="Vattenföring"><text x="${ml-6}" y="${Y(hi/1.1)+4}" text-anchor="end" class="gax">${fmt(hi/1.1,0)}</text><text x="${ml-6}" y="${Y(0)}" text-anchor="end" class="gax">0</text>${mo.map(m=>`<line x1="${X(m)}" x2="${X(m)}" y1="8" y2="${Hh-mb}" stroke="var(--line)"/><text x="${X(m)+3}" y="${Hh-4}" class="gax">${MONL[+m.slice(5,7)-1]}</text>`).join('')}<path d="${path}" fill="none" stroke="var(--lake2)" stroke-width="2.2"/>${marks}</svg>`}
async function renderFlowBox(w,list){
  const el=$('#wvFlow');if(!el)return;const wi0=winfo(w),wi=wi0&&wi0.station?wi0:null;
  if(!wi&&waterType(w)==='kust'){el.innerHTML='';return}
  if(!wi){el.innerHTML=`<h2 class="sec">Vattenföring</h2><p class="sub">Är det ett rinnande vatten? Koppla det till en mätstation hos SMHI så visas flödet nu, vad som är normalt för årstiden och hur fisket gått vid olika flöden.</p><button type="button" class="btn small" id="wvFlowLink">Koppla till SMHI-station</button><div id="wvFlowPick"></div>`;
    $('#wvFlowLink').onclick=()=>pickStation(w,list);return}
  el.innerHTML=`<h2 class="sec">Vattenföring <span class="sub" style="font-size:15px;font-weight:400">· SMHI ${esc(wi.stationName)}</span></h2><p class="sub">Hämtar…</p>`;
  let days;try{days=await flowSeries(wi.station)}catch(e){el.innerHTML=`<h2 class="sec">Vattenföring</h2><p class="err">Kunde inte hämta data från SMHI (${esc(e.message)}).</p>`;return}
  const last=days[days.length-1],f=flowInfo(days,last[0]);
  await fillPassFlow(w);
  const ps=passes.filter(p=>normS(p.water)===normS(w)&&!p.pbOnly&&!p.live&&p.flow);
  const psMain=ps.filter(p=>p.flow.station===wi.station);
  const grp=(name,keys,fn)=>{const rows=keys.map(k=>{const L=ps.filter(p=>fn(p)===k),n=L.length;return {k,n,ok:L.filter(p=>nCatch(p)).length,fish:L.reduce((t,p)=>t+nCatch(p),0)}});const mx=Math.max(.1,...rows.map(r=>r.n?r.fish/r.n:0));
    return `<h3 class="wsub">${name}</h3><div class="scroll"><table class="matab"><thead><tr><th></th><th>Pass</th><th>Med fångst</th><th>Fiskar per pass</th></tr></thead><tbody>${rows.map(r=>`<tr${r.n<5?' class="thin"':''}${passRowTip(r.k[0].toUpperCase()+r.k.slice(1),r)}><td>${r.k[0].toUpperCase()+r.k.slice(1)}</td><td class="n">${r.n}</td><td class="n">${r.n?Math.round(r.ok/r.n*100)+' %':'–'}</td><td><span class="mabar"><i style="width:${r.n?Math.round(r.fish/r.n/mx*100):0}%"></i></span> ${r.n?fmt(r.fish/r.n,1):'–'}</td></tr>`).join('')}</tbody></table></div>`};
  const sws=swimNames(w);
  el.innerHTML=`<h2 class="sec">Vattenföring <span class="sub" style="font-size:15px;font-weight:400">· SMHI ${esc(wi.stationName)}</span></h2>
    <div class="kpis"><div class="kpi"><b>${fmt(f.q,f.q<10?2:1)} m³/s</b><span>${esc(last[0])}</span></div>${f.cls?`<div class="kpi"><b>${f.cls[0].toUpperCase()+f.cls.slice(1)}</b><span>${f.pct} % av normalt för årstiden</span></div>`:''}${f.tr?`<div class="kpi"><b>${f.tr[0].toUpperCase()+f.tr.slice(1)}</b><span>jämfört med för 3 dagar sedan</span></div>`:''}</div>
    ${flowSvg(days,addDays(last[0],-120),last[0],psMain)}
    <p class="sub">Senaste 4 månaderna vid ${esc(wi.stationName)}. Prickar är dina pass: orange med fångst, grå blankpass.</p>
    ${sws.length?`<h3 class="wsub" style="margin-top:14px">Station per swim</h3><p class="sub" style="margin:0 0 6px">I långa vattendrag kan swimmen ligga närmare en annan station. Passen i ett swim räknas då mot den.</p>
      <div class="swst">${sws.map(n=>{const o=stationFor(w,n);return `<div class="swstrow"><span><b>${esc(n)}</b><br><span class="sub">${o.swim?'SMHI '+esc(o.name):'Samma som vattnet ('+esc(wi.stationName)+')'}</span></span><button type="button" class="btn small" data-swst="${esc(n)}">Välj station</button></div>`}).join('')}</div>`:''}
    ${ps.length>=4?`<h3 class="wsub" style="margin-top:18px">Fångst och vattenföring</h3><p class="sub">Dina ${ps.length} pass här, efter flödet passdagen jämfört med det normala för årstiden vid passets station. Ljusa rader bygger på färre än 5 pass.</p>${grp('Flöde',['lågt','normalt','högt'],p=>p.flow.cls)}${grp('Trend',['sjunkande','stabilt','stigande'],p=>p.flow.tr)}`:''}
    <div class="row" style="margin-top:8px"><button type="button" class="btn small" id="wvFlowChange">Byt station för vattnet</button><button type="button" class="btn small" id="wvFlowDel">Koppla bort</button></div><div id="wvFlowPick"></div>
    <p class="sub" style="font-size:12px">Källa: SMHI, öppna data (vattenföring per dygn). De senaste värdena är preliminära.</p>`;
  $('#wvFlowChange').onclick=()=>pickStation(w,list);
  el.querySelectorAll('[data-swst]').forEach(b=>b.onclick=()=>pickStation(w,list,b.dataset.swst));
  $('#wvFlowDel').onclick=async()=>{if(wi.sea){const rec=structuredClone(wi);for(const k of ['station','stationName','river','swims'])delete rec[k];await saveRec(rec)}else{const t={id:wi.id,deleted:true,updatedAt:new Date().toISOString()};await put('passes',t);all=all.filter(x=>x.id!==wi.id).concat(t);refresh();autoSync()}renderFlowBox(w,list)};
}
let stMap=null;
async function pickStation(w,list,swim){
  const box=$('#wvFlowPick');box.innerHTML='<p class="sub">Hämtar SMHI:s stationer…</p>';box.scrollIntoView({block:'nearest'});
  let st;try{st=await smhiStationList()}catch(e){box.innerHTML=`<p class="err">Kunde inte hämta stationer från SMHI. Är du uppkopplad?</p>`;return}
  const wi=winfo(w),cur=swim?stationFor(w,swim):wi?{id:wi.station}:null;
  const swRec=swim?findSwim(w,swim):null;
  const ref=swRec&&swRec.lat!=null?{lat:+swRec.lat,lon:+swRec.lon,lbl:swim}:(()=>{const sw=swims.find(s=>normS(s.water)===normS(w)&&s.lat!=null);if(sw)return {lat:+sw.lat,lon:+sw.lon,lbl:w};const p=passes.find(x=>normS(x.water)===normS(w)&&x.lat!=null);return p?{lat:+p.lat,lon:+p.lon,lbl:w}:null})();
  const choose=async s=>{const ex=winfo(w),now=new Date().toISOString();
    const rec=ex?structuredClone(ex):{id:uid(),kind:'waterinfo',water:w,createdAt:now};
    if(swim){rec.swims={...(rec.swims||{})};if(s.id===rec.station)delete rec.swims[swim];else rec.swims[swim]={station:s.id,stationName:s.name}}
    else Object.assign(rec,{station:s.id,stationName:s.name,river:s.river});
    for(const p of passes.filter(x=>normS(x.water)===normS(w)&&x.flow&&(!swim||normS(x.spot)===normS(swim))))delete p.flow;
    await saveRec(rec);if(stMap){rmMap(stMap);stMap=null}toast(swim?`${swim} kopplat till ${s.name}`:`${w} kopplat till ${s.name}`);renderFlowBox(w,list)};
  const draw=q=>{const qq=normS(q||'');let SL=st.map(s=>({...s,dist:ref?distM(ref,{lat:s.lat,lon:s.lon}):null}));
    if(qq)SL=SL.filter(s=>normS(s.name+' '+s.river).includes(qq));const rv=wi&&wi.river?normS(wi.river):'',same=s=>rv&&normS(s.river)===rv?0:1;if(ref)SL.sort((a,b)=>same(a)-same(b)||a.dist-b.dist);else SL.sort((a,b)=>same(a)-same(b)||a.name.localeCompare(b.name,'sv'));
    const top=SL.slice(0,8);
    $('#wvStList').innerHTML=top.map((s,k)=>`<button type="button" class="stbtn${cur&&cur.id===s.id?' cur':''}" data-st="${esc(s.id)}"><span class="stno">${k+1}</span><b>${esc(s.name)}</b> <span class="sub">${esc(s.river)}${s.dist!=null?` · ${s.dist<10000?fmt(s.dist/1000,1):fmt(s.dist/1000,0)} km bort`:''}${cur&&cur.id===s.id?' · vald':''}</span></button>`).join('')||'<p class="sub">Ingen station matchar.</p>';
    $('#wvStList').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>choose(st.find(x=>x.id===b.dataset.st)));
    /* karta med stationerna som numrerade prickar */
    if(stMap){rmMap(stMap);stMap=null}
    const mb=$('#wvStMap');if(!window.L||!top.length){mb.hidden=true;return}mb.hidden=false;
    stMap=L.map(mb,{scrollWheelZoom:true,wheelPxPerZoomLevel:90});addBase(stMap);const b=[];
    top.forEach((s,k)=>{const m=L.circleMarker([s.lat,s.lon],{radius:11,color:'#fff',weight:2,fillColor:cur&&cur.id===s.id?'#2f9e44':'#1971c2',fillOpacity:.95});
      if(m.bindTooltip)m.bindTooltip(`${k+1}. ${s.name}`,{permanent:k<4,direction:'top',offset:[0,-8]});m.on('click',()=>choose(s));m.addTo(stMap);b.push([s.lat,s.lon])});
    if(ref){L.circleMarker([ref.lat,ref.lon],{radius:8,color:'#fff',weight:2,fillColor:'#ff7a1f',fillOpacity:1}).addTo(stMap);b.push([ref.lat,ref.lon])}
    if(b.length>1)stMap.fitBounds(b.slice(0,ref?5:4).concat(ref?[[ref.lat,ref.lon]]:[]),{padding:[30,30],maxZoom:13});else stMap.setView(b[0],11);
    setTimeout(()=>stMap&&stMap.invalidateSize&&stMap.invalidateSize(),60)};
  box.innerHTML=`<div class="stpick"><h3 class="wsub" style="margin:10px 0 0">${swim?'Station för swimmet '+esc(swim):'Station för '+esc(w)}</h3>
    <input id="wvStQ" placeholder="Sök station eller å, t.ex. Emån" autocomplete="off">
    <p class="sub" style="margin:6px 0">${ref?`${wi&&wi.river?'Stationer i '+esc(wi.river[0]+wi.river.slice(1).toLowerCase())+' först, de närmast':'Närmast'} ${esc(ref.lbl)} överst. Orange prick är ${swim&&swRec&&swRec.lat!=null?'swimmet':'vattnet'}, blå prickar är stationer. Tryck på en prick eller i listan.`:'Vattnet har ingen position, sök på namn.'}</p>
    <div id="wvStMap" class="stmap" hidden></div><div id="wvStList"></div>
    ${swim&&wi&&cur&&cur.swim?`<button type="button" class="btn small" id="wvStReset">Använd vattnets station (${esc(wi.stationName)})</button>`:''}</div>`;
  $('#wvStQ').oninput=e=>draw(e.target.value);draw('');
  if($('#wvStReset'))$('#wvStReset').onclick=()=>choose({id:wi.station,name:wi.stationName,river:wi.river});
}

/* ---------- vattenstånd och havstemperatur från SMHI (kust) ---------- */
/* Ett vatten kan kopplas till en station för havsvattenstånd (parameter 6, cm i RH2000, timvärden). Havstemperaturen
   (parameter 5) tas från närmaste temperaturstation inom 30 km. Hela arkivet hämtas en gång per station och sparas lokalt
   (förnyas efter 12 timmar när det behövs). Tiderna i filerna är UTC och sparas som timmar sedan 1970. */
const OCOBS='https://opendata-download-ocobs.smhi.se/api/version/latest/parameter/';
const seaSt={},seaMem=new Map();
async function seaStationList(par){
  if(seaSt[par])return seaSt[par];
  const k='ocobs-st-'+par,c=await getOne('meta',k);if(c&&Date.now()-c.v.t<7*864e5)return seaSt[par]=c.v.list;
  const r=await fetch(OCOBS+par+'.json');if(!r.ok)throw new Error('SMHI svarade inte');const j=await r.json();
  const list=(j.station||[]).filter(s=>s.active).map(s=>({id:String(s.key),name:s.name,lat:s.latitude,lon:s.longitude}));
  await put('meta',{k,v:{t:Date.now(),list}});return seaSt[par]=list}
function parseOcobs(txt){const rows=[],cnt=new Map();
  for(const l of txt.split(/\r?\n/)){const m=l.match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):00:00;(-?[\d.]+);([A-Z]*);([\d.]*)/);if(!m)continue;
    const d=m[7]===''?0:+m[7];cnt.set(d,(cnt.get(d)||0)+1);rows.push([Date.UTC(+m[1],m[2]-1,+m[3],+m[4])/36e5,+m[5],d])}
  /* flera mätdjup för temperaturen: det grundaste som har mest data (inom 3 m) */
  const ds=[...cnt.keys()].sort((a,b)=>a-b),shallow=ds.filter(d=>d<=ds[0]+3),dep=shallow.sort((a,b)=>cnt.get(b)-cnt.get(a))[0];
  const f=rows.filter(x=>x[2]===dep).sort((a,b)=>a[0]-b[0]);
  const h=new Int32Array(f.length),v=new Float32Array(f.length);let n=0;for(const x of f){if(n&&h[n-1]===x[0])continue;h[n]=x[0];v[n]=x[1];n++}
  return {h:h.slice(0,n),v:v.slice(0,n),depth:dep??0}}
async function seaSeries(par,id,force){const k='ocobs-'+par+'-'+id;
  if(seaMem.has(k)&&!force)return seaMem.get(k);
  const c=await getOne('meta',k);
  if(c&&!force&&(Date.now()-c.v.t<12*36e5||!navigator.onLine)){seaMem.set(k,c.v);return c.v}
  try{const r=await fetch(`${OCOBS}${par}/station/${id}/period/corrected-archive/data.csv`);if(!r.ok)throw new Error('SMHI svarade inte');
    const s=parseOcobs(await r.text());if(!s.h.length)throw new Error('Inga värden från stationen');s.t=Date.now();
    await put('meta',{k,v:s});seaMem.set(k,s);return s}
  catch(e){if(c){seaMem.set(k,c.v);return c.v}throw e}}
const msH=ms=>Math.floor(ms/36e5),mean=v=>v.reduce((a,x)=>a+x,0)/v.length;
const hIdx=(s,h)=>{let lo=0,hi=s.h.length;while(lo<hi){const m=(lo+hi)>>1;if(s.h[m]<h)lo=m+1;else hi=m}return lo};
function seaRange(s,a,b){const out=[];for(let i=hIdx(s,a);i<s.h.length&&s.h[i]<=b;i++)out.push(s.v[i]);return out}
function seaDay(s,d){const a=msH(new Date(d+'T00:00').getTime()),v=seaRange(s,a,a+23);return v.length>=6?mean(v):null}
const halfM=d=>(+d.slice(5,7)-1)*2+(+d.slice(8,10)>15?1:0);
/* Normalt vattenstånd per halvmånad vid stationen (alla år) */
function seaNormals(s){if(s.norm)return s.norm;const B=Array.from({length:24},()=>[]);
  for(let i=0;i<s.h.length;i++){const d=new Date(s.h[i]*36e5);B[d.getUTCMonth()*2+(d.getUTCDate()>15?1:0)].push(s.v[i])}
  return s.norm=B.map(a=>{if(a.length<200)return null;a.sort((x,y)=>x-y);return {p25:a[Math.floor(a.length*.25)],med:a[a.length>>1],p75:a[Math.floor(a.length*.75)]}})}
function seaLvlInfo(L,lvl,date){const o={};const n=seaNormals(L)[halfM(date)];
  if(n){o.cls=lvl<n.p25?'lågt':lvl>n.p75?'högt':'normalt';o.dev=Math.round(lvl-n.med)}
  const l3=seaDay(L,addDays(date,-3));if(l3!=null)o.tr=lvl>l3+5?'stigande':lvl<l3-5?'sjunkande':'stabilt';return o}
const r1=x=>Math.round(x*10)/10;
function seaPre(s,date,dec){const o={};for(let k=3;k>=1;k--){const d=addDays(date,-k),x=seaDay(s,d);if(x!=null)o[d]=dec?r1(x):Math.round(x)}return o}
/* Vattenstånd och temperatur under passet */
function seaPassInfo(p,L,T){const pw=passWindow(p),a=msH(new Date(pw.from).getTime()),b=msH(new Date(pw.to).getTime()),o={};
  if(L){const v=seaRange(L,a,b);if(v.length){o.lvl=r1(mean(v));o.lmin=r1(Math.min(...v));o.lmax=r1(Math.max(...v));o.ld=r1(v[v.length-1]-v[0]);Object.assign(o,seaLvlInfo(L,o.lvl,p.date));o.pre=seaPre(L,p.date)}}
  if(T){const v=seaRange(T,a,b);if(v.length){o.temp=r1(mean(v));o.tpre=seaPre(T,p.date,1)}}
  return o.lvl!=null||o.temp!=null?o:null}
/* Station för ett pass: swimmets egen om den är vald, annars vattnets */
function seaFor(w,spot){const wi=winfo(w);if(!wi||!wi.sea)return null;const o=spot&&wi.seaSwims?Object.entries(wi.seaSwims).find(([k])=>normS(k)===normS(spot)):null;
  return o?{...o[1],swim:o[0]}:wi.sea}
async function seaTempNear(pos){try{const T=await seaStationList(5);const n=T.map(s=>({s,d:distM(pos,{lat:s.lat,lon:s.lon})})).sort((a,b)=>a.d-b.d)[0];return n&&n.d<=30000?n.s:null}catch{return null}}
async function fillPassSea(w){let n=0;const now=new Date().toISOString(),cache=new Map();
  const get=async(par,id)=>{const k=par+'-'+id;if(!cache.has(k)){let s=null;try{s=await seaSeries(par,id)}catch{}cache.set(k,s)}return cache.get(k)};
  for(const p of passes.filter(x=>normS(x.water)===normS(w)&&!x.pbOnly&&!x.live)){const st=seaFor(w,p.spot);if(!st||(p.sea&&p.sea.station===st.id))continue;
    const L=await get(6,st.id),T=st.tid?await get(5,st.tid):null;if(!L&&!T)continue;
    const o=seaPassInfo(p,L,T);if(!o)continue;p.sea={station:st.id,stationName:st.name,tStation:st.tid||null,tName:st.tname||null,...o};p.updatedAt=now;await put('passes',p);n++}
  if(n){refresh();autoSync()}return n}
const cmS=x=>(x>0?'+':x<0?'−':'')+fmt(Math.abs(x),0)+' cm';
const seaTxt=s=>s?[s.lvl!=null?`vattenstånd ${cmS(s.lvl)}${s.cls?` (${s.cls}${s.dev!=null?', '+cmS(s.dev)+' mot normalt':''})`:''}${s.tr?', '+s.tr:''}`:'',s.temp!=null?`havet ${fmt(s.temp,1)}°`:''].filter(Boolean).join(' · '):'';
function seaPreTxt(p){const s=p.sea;if(!s||!s.pre||s.lvl==null)return '';const ds=Object.keys(s.pre).sort();if(!ds.length)return '';const ch=s.lvl-s.pre[ds[0]];
  return Math.abs(ch)<5?'vattenståndet stabilt':`vattenståndet ${ch>0?'steg':'sjönk'} ${fmt(Math.abs(ch),0)} cm`}
async function seaHint(p){if(p.mode!=='kust'&&waterType(p.water)!=='kust')return '';const pos=waterPos(p.water,p.spot);if(!pos)return '';const st=await seaStationList(6);
  const near=st.map(s=>({s,d:distM(pos,{lat:s.lat,lon:s.lon})})).sort((a,b)=>a.d-b.d)[0];if(!near||near.d>50000)return '';
  return `<div class="flowhint"><span>🌊 SMHI mäter vattenståndet vid ${esc(near.s.name)} (${fmt(near.d/1000,near.d<10000?1:0)} km bort). Koppla ${esc(p.water)} till stationen så syns vattenstånd och havstemperatur här, under passet och dagarna före.</span><button type="button" class="btn small">Koppla</button></div>`}
function seaSvg(L,from,to,list){const pts=[];for(let d=from;d<=to;d=addDays(d,1)){const x=seaDay(L,d);if(x!=null)pts.push([d,x])}if(pts.length<5)return '';
  const W=640,Hh=150,ml=56,mb=22,t0=new Date(from).getTime(),t1=new Date(to).getTime(),X=d=>ml+(new Date(d).getTime()-t0)/(t1-t0)*(W-ml-8);
  const qs=pts.map(p=>p[1]),lo=Math.min(0,...qs)-5,hi=Math.max(0,...qs)+5,Y=q=>8+(1-(q-lo)/(hi-lo||1))*(Hh-mb-8);
  const path=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  const marks=(list||[]).filter(p=>p.date>=from&&p.date<=to).map(p=>`<circle cx="${X(p.date).toFixed(1)}" cy="${Hh-mb+6}" r="4.5" fill="${nCatch(p)?'var(--fly)':'var(--mute)'}"><title>${esc(p.date)}: ${nCatch(p)?nCatch(p)+' fisk':'blankpass'}</title></circle>`).join('');
  const mo=[];for(let d=new Date(from);d<=new Date(to);d.setMonth(d.getMonth()+1)){const s=d.toISOString().slice(0,7)+'-01';if(s>=from)mo.push(s)}
  return `<svg viewBox="0 0 ${W} ${Hh}" class="gsvg" role="img" aria-label="Vattenstånd"><line x1="${ml}" x2="${W-8}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 4"/><text x="${ml-6}" y="${Y(hi-5)+4}" text-anchor="end" class="gax">${cmS(hi-5)}</text><text x="${ml-6}" y="${Y(0)+4}" text-anchor="end" class="gax">0</text><text x="${ml-6}" y="${Y(lo+5)+4}" text-anchor="end" class="gax">${cmS(lo+5)}</text>${mo.map(m=>`<line x1="${X(m)}" x2="${X(m)}" y1="8" y2="${Hh-mb}" stroke="var(--line)"/><text x="${X(m)+3}" y="${Hh-4}" class="gax">${MONL[+m.slice(5,7)-1]}</text>`).join('')}<path d="${path}" fill="none" stroke="var(--lake2)" stroke-width="2.2"/>${marks}</svg>`}
const TBINS=['under 5°','5–10°','10–15°','15–20°','över 20°'],tBin=t=>t==null?null:TBINS[t<5?0:t<10?1:t<15?2:t<20?3:4];
async function renderSeaBox(w,list){
  const el=$('#wvSea');if(!el)return;const wi=winfo(w),st=wi&&wi.sea;
  if(!st){if(waterType(w)!=='kust'){el.innerHTML='';return}
    el.innerHTML=`<h2 class="sec">Vattenstånd och havstemperatur</h2><p class="sub">Koppla vattnet till en mätstation hos SMHI så visas vattenståndet och havstemperaturen nu, under dina pass och dagarna före, och hur fisket gått vid högt och lågt vatten.</p><button type="button" class="btn small" id="wvSeaLink">Koppla till SMHI-station</button><div id="wvSeaPick"></div>`;
    $('#wvSeaLink').onclick=()=>pickSeaStation(w,list);return}
  el.innerHTML=`<h2 class="sec">Vattenstånd <span class="sub" style="font-size:15px;font-weight:400">· SMHI ${esc(st.name)}</span></h2><p class="sub">Hämtar…</p>`;
  let L,T=null;try{L=await seaSeries(6,st.id)}catch(e){el.innerHTML=`<h2 class="sec">Vattenstånd</h2><p class="err">Kunde inte hämta data från SMHI (${esc(e.message)}).</p><div class="row"><button type="button" class="btn small" id="wvSeaDel">Koppla bort</button></div>`;$('#wvSeaDel').onclick=()=>seaUnlink(w,list);return}
  if(st.tid)try{T=await seaSeries(5,st.tid)}catch{}
  await fillPassSea(w);
  const lh=L.h[L.h.length-1],lv=L.v[L.v.length-1],ld=new Date(lh*36e5),lday=ld.toISOString().slice(0,10),li=seaLvlInfo(L,lv,lday);
  const lt=T&&T.h.length?{v:T.v[T.v.length-1],d:new Date(T.h[T.h.length-1]*36e5)}:null;
  const ps=passes.filter(p=>normS(p.water)===normS(w)&&!p.pbOnly&&!p.live&&p.sea);
  const grp=(name,keys,fn)=>{const rows=keys.map(k=>{const L2=ps.filter(p=>fn(p)===k),n=L2.length;return {k,n,ok:L2.filter(p=>nCatch(p)).length,fish:L2.reduce((a,p)=>a+nCatch(p),0)}});const mx=Math.max(.1,...rows.map(r=>r.n?r.fish/r.n:0));
    return `<h3 class="wsub">${name}</h3><div class="scroll"><table class="matab"><thead><tr><th></th><th>Pass</th><th>Med fångst</th><th>Fiskar per pass</th></tr></thead><tbody>${rows.map(r=>`<tr${r.n<5?' class="thin"':''}${passRowTip(r.k[0].toUpperCase()+r.k.slice(1),r)}><td>${r.k[0].toUpperCase()+r.k.slice(1)}</td><td class="n">${r.n}</td><td class="n">${r.n?Math.round(r.ok/r.n*100)+' %':'–'}</td><td><span class="mabar"><i style="width:${r.n?Math.round(r.fish/r.n/mx*100):0}%"></i></span> ${r.n?fmt(r.fish/r.n,1):'–'}</td></tr>`).join('')}</tbody></table></div>`};
  const sws=swimNames(w),tm=d=>d.toLocaleString('sv-SE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const lvlPs=ps.filter(p=>p.sea.lvl!=null),tPs=ps.filter(p=>p.sea.temp!=null);
  el.innerHTML=`<h2 class="sec">Vattenstånd <span class="sub" style="font-size:15px;font-weight:400">· SMHI ${esc(st.name)}</span></h2>
    <div class="kpis"><div class="kpi"><b>${cmS(lv)}</b><span>${esc(tm(ld))}</span></div>${li.cls?`<div class="kpi"><b>${li.cls[0].toUpperCase()+li.cls.slice(1)}</b><span>${cmS(li.dev)} mot normalt för årstiden</span></div>`:''}${li.tr?`<div class="kpi"><b>${li.tr[0].toUpperCase()+li.tr.slice(1)}</b><span>jämfört med för 3 dagar sedan</span></div>`:''}${lt?`<div class="kpi"><b>${fmt(lt.v,1)}°</b><span>havet vid ${esc(st.tname)}</span></div>`:''}</div>
    ${seaSvg(L,addDays(lday,-90),lday,ps.filter(p=>p.sea.station===st.id))}
    <p class="sub">Dygnsmedel de senaste 3 månaderna vid ${esc(st.name)} (cm i höjdsystemet RH2000, 0 ≈ medelvattenstånd). Prickar är dina pass: orange med fångst, grå blankpass.</p>
    ${sws.length?`<h3 class="wsub" style="margin-top:14px">Station per swim</h3><p class="sub" style="margin:0 0 6px">Ett swim kan ligga närmare en annan station. Passen i swimmet räknas då mot den.</p>
      <div class="swst">${sws.map(n=>{const o=seaFor(w,n);return `<div class="swstrow"><span><b>${esc(n)}</b><br><span class="sub">${o.swim?'SMHI '+esc(o.name):'Samma som vattnet ('+esc(st.name)+')'}</span></span><button type="button" class="btn small" data-seast="${esc(n)}">Välj station</button></div>`}).join('')}</div>`:''}
    ${lvlPs.length>=4?`<h3 class="wsub" style="margin-top:18px">Fångst och vattenstånd</h3><p class="sub">Dina ${lvlPs.length} pass här, efter vattenståndet under passet jämfört med det normala för årstiden vid stationen. Ljusa rader bygger på färre än 5 pass.</p>${grp('Vattenstånd',['lågt','normalt','högt'],p=>p.sea.cls)}${grp('Trend',['sjunkande','stabilt','stigande'],p=>p.sea.tr)}`:''}
    ${tPs.length>=4?`${grp('Havstemperatur under passet',TBINS,p=>tBin(p.sea.temp))}`:''}
    <div class="row" style="margin-top:8px"><button type="button" class="btn small" id="wvSeaChange">Byt station för vattnet</button><button type="button" class="btn small" id="wvSeaDel">Koppla bort</button></div><div id="wvSeaPick"></div>
    <p class="sub" style="font-size:12px">Källa: SMHI, öppna data (havsvattenstånd och havstemperatur, timvärden${st.tid?`, temperatur från ${esc(st.tname)}`:', ingen temperaturstation inom 30 km'}). Data före juli 2019 och de senaste värdena är inte kvalitetskontrollerade.</p>`;
  $('#wvSeaChange').onclick=()=>pickSeaStation(w,list);
  el.querySelectorAll('[data-seast]').forEach(b=>b.onclick=()=>pickSeaStation(w,list,b.dataset.seast));
  $('#wvSeaDel').onclick=()=>seaUnlink(w,list);
}
async function seaUnlink(w,list){const wi=winfo(w);if(!wi)return;const now=new Date().toISOString();
  if(wi.station){const rec=structuredClone(wi);delete rec.sea;delete rec.seaSwims;await saveRec(rec)}
  else{const t={id:wi.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==wi.id).concat(t);refresh();autoSync()}
  renderSeaBox(w,list)}
let seaMapL=null;
async function pickSeaStation(w,list,swim){
  const box=$('#wvSeaPick');box.innerHTML='<p class="sub">Hämtar SMHI:s stationer…</p>';box.scrollIntoView({block:'nearest'});
  let st;try{st=await seaStationList(6)}catch(e){box.innerHTML=`<p class="err">Kunde inte hämta stationer från SMHI. Är du uppkopplad?</p>`;return}
  const wi=winfo(w),cur=swim?seaFor(w,swim):wi&&wi.sea?wi.sea:null;
  const swRec=swim?findSwim(w,swim):null;
  const ref=swRec&&swRec.lat!=null?{lat:+swRec.lat,lon:+swRec.lon,lbl:swim}:(()=>{const pos=waterPos(w);return pos?{lat:pos.lat,lon:pos.lon,lbl:w}:null})();
  const choose=async s=>{const ex=winfo(w),now=new Date().toISOString();
    const tp=await seaTempNear(ref&&swim?ref:{lat:s.lat,lon:s.lon});
    const val={id:s.id,name:s.name,tid:tp?tp.id:null,tname:tp?tp.name:null};
    const rec=ex?structuredClone(ex):{id:uid(),kind:'waterinfo',water:w,createdAt:now};
    if(swim){rec.seaSwims={...(rec.seaSwims||{})};if(rec.sea&&s.id===rec.sea.id)delete rec.seaSwims[swim];else rec.seaSwims[swim]=val}
    else rec.sea=val;
    for(const p of passes.filter(x=>normS(x.water)===normS(w)&&x.sea&&(!swim||normS(x.spot)===normS(swim))))delete p.sea;
    await saveRec(rec);if(seaMapL){rmMap(seaMapL);seaMapL=null}toast(swim?`${swim} kopplat till ${s.name}`:`${w} kopplat till ${s.name}`);renderSeaBox(w,list)};
  const draw=q=>{const qq=normS(q||'');let SL=st.map(s=>({...s,dist:ref?distM(ref,{lat:s.lat,lon:s.lon}):null}));
    if(qq)SL=SL.filter(s=>normS(s.name).includes(qq));if(ref)SL.sort((a,b)=>a.dist-b.dist);else SL.sort((a,b)=>a.name.localeCompare(b.name,'sv'));
    const top=SL.slice(0,8);
    $('#wvSeaList').innerHTML=top.map((s,k)=>`<button type="button" class="stbtn${cur&&cur.id===s.id?' cur':''}" data-sst="${esc(s.id)}"><span class="stno">${k+1}</span><b>${esc(s.name)}</b> <span class="sub">${s.dist!=null?`${s.dist<10000?fmt(s.dist/1000,1):fmt(s.dist/1000,0)} km bort`:''}${cur&&cur.id===s.id?' · vald':''}</span></button>`).join('')||'<p class="sub">Ingen station matchar.</p>';
    $('#wvSeaList').querySelectorAll('[data-sst]').forEach(b=>b.onclick=()=>choose(st.find(x=>x.id===b.dataset.sst)));
    if(seaMapL){rmMap(seaMapL);seaMapL=null}
    const mb=$('#wvSeaMap');if(!window.L||!top.length){mb.hidden=true;return}mb.hidden=false;
    seaMapL=L.map(mb,{scrollWheelZoom:true,wheelPxPerZoomLevel:90});addBase(seaMapL);const b=[];
    top.forEach((s,k)=>{const m=L.circleMarker([s.lat,s.lon],{radius:11,color:'#fff',weight:2,fillColor:cur&&cur.id===s.id?'#2f9e44':'#1971c2',fillOpacity:.95});
      if(m.bindTooltip)m.bindTooltip(`${k+1}. ${s.name}`,{permanent:k<4,direction:'top',offset:[0,-8]});m.on('click',()=>choose(s));m.addTo(seaMapL);b.push([s.lat,s.lon])});
    if(ref){L.circleMarker([ref.lat,ref.lon],{radius:8,color:'#fff',weight:2,fillColor:'#ff7a1f',fillOpacity:1}).addTo(seaMapL);b.push([ref.lat,ref.lon])}
    if(b.length>1)seaMapL.fitBounds(b.slice(0,ref?3:4).concat(ref?[[ref.lat,ref.lon]]:[]),{padding:[30,30],maxZoom:12});else seaMapL.setView(b[0],10);
    setTimeout(()=>seaMapL&&seaMapL.invalidateSize&&seaMapL.invalidateSize(),60)};
  box.innerHTML=`<div class="stpick"><h3 class="wsub" style="margin:10px 0 0">${swim?'Station för swimmet '+esc(swim):'Station för '+esc(w)}</h3>
    <input id="wvSeaQ" placeholder="Sök station, t.ex. Kalmar" autocomplete="off">
    <p class="sub" style="margin:6px 0">${ref?`Närmast ${esc(ref.lbl)} överst. Orange prick är ${swim&&swRec&&swRec.lat!=null?'swimmet':'vattnet'}, blå prickar är stationer för vattenstånd. Havstemperaturen tas från närmaste station som mäter den.`:'Vattnet har ingen position, sök på namn.'}</p>
    <div id="wvSeaMap" class="stmap" hidden></div><div id="wvSeaList"></div>
    ${swim&&cur&&cur.swim&&wi&&wi.sea?`<button type="button" class="btn small" id="wvSeaReset">Använd vattnets station (${esc(wi.sea.name)})</button>`:''}</div>`;
  $('#wvSeaQ').oninput=e=>draw(e.target.value);draw('');
  if($('#wvSeaReset'))$('#wvSeaReset').onclick=()=>choose({id:wi.sea.id,name:wi.sea.name,lat:0,lon:0});
}

/* ---------- djupkarta (Deeper) och positioner för betet ---------- */
/* En djupkarta (kind 'depth') per vatten: mätpunkter från t.ex. Deeper Lakebook samlas i ett rutnät
   (några meter per ruta) med djupet i cm (Int16, -1 = ingen data), sparat som base64 så att det synkas. */
const M_LAT=111320,mLon=lat=>111320*Math.cos(lat*Math.PI/180);
const distM=(a,b)=>{const dy=(b.lat-a.lat)*M_LAT,dx=(b.lon-a.lon)*mLon((a.lat+b.lat)/2);return Math.hypot(dx,dy)};
const depthFor=w=>depths.find(d=>normS(d.water)===normS(w));
function parseDepthFile(text){
  const lines=text.replace(/^﻿/,'').split(/\r?\n/).filter(l=>l.trim());if(!lines.length)return [];
  const h=lines[0],delim=[';','\t',','].map(d=>[d,h.split(d).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const cells=l=>l.split(delim).map(x=>x.trim().replace(/^"|"$/g,''));
  const hd=cells(h).map(x=>x.toLowerCase());const hasHead=hd.some(x=>/[a-zåäö]/.test(x)&&!/^[-\d.,e]+$/.test(x));
  const find=re=>hd.findIndex(x=>re.test(x));
  let la=0,lo=1,de=2,ft=false;
  if(hasHead){la=find(/^lat|latitud/);lo=find(/^lon|^lng|longitud/);de=find(/depth|djup/);ft=de>=0&&/ft|feet|fot/.test(hd[de]);if(la<0||lo<0||de<0)throw new Error('Hittar inte kolumnerna för latitud, longitud och djup i filen.')}
  const num=x=>{if(x==null||x==='')return NaN;return +(delim===','?x:x.replace(',','.'))};
  const out=[];
  for(const l of lines.slice(hasHead?1:0)){const c=cells(l);const a=num(c[la]),b=num(c[lo]);let d=num(c[de]);
    if(!isFinite(a)||!isFinite(b)||!isFinite(d)||(a===0&&b===0)||Math.abs(a)>90||Math.abs(b)>180)continue;
    d=Math.abs(d)*(ft?.3048:1);if(d<=0||d>300)continue;out.push([a,b,d])}
  return out;
}
const DEPTH_CELL=2,DEPTH_MAX_CELLS=200000;
function buildDepthGrid(pts){
  let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;for(const [a,b] of pts){if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b}
  const latm=(a0+a1)/2;let cell=DEPTH_CELL,nx,ny;
  for(;;){nx=Math.max(2,Math.ceil((b1-b0)*mLon(latm)/cell)+3);ny=Math.max(2,Math.ceil((a1-a0)*M_LAT/cell)+3);if(nx*ny<=DEPTH_MAX_CELLS)break;cell*=1.25}
  const dLat=cell/M_LAT,dLon=cell/mLon(latm),lat0=a0-dLat,lon0=b0-dLon;
  const sum=new Float64Array(nx*ny),cnt=new Uint32Array(nx*ny);
  for(const [a,b,d] of pts){const x=Math.floor((b-lon0)/dLon),y=Math.floor((a-lat0)/dLat);if(x<0||y<0||x>=nx||y>=ny)continue;sum[y*nx+x]+=d;cnt[y*nx+x]++}
  let v=new Float32Array(nx*ny).fill(-1);for(let i=0;i<v.length;i++)if(cnt[i])v[i]=sum[i]/cnt[i];
  /* fyll små luckor mellan mätlinjerna, men gissa inte långt utanför där det mätts */
  const passes0=Math.max(3,Math.round(12/cell));
  for(let pass=0;pass<passes0;pass++){const nv=v.slice();for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;if(v[i]>=0)continue;let s=0,n=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if((dx||dy)&&xx>=0&&yy>=0&&xx<nx&&yy<ny&&v[yy*nx+xx]>=0){s+=v[yy*nx+xx];n++}}
      if(n>=3)nv[i]=s/n}v=nv}
  { const sm=v.slice();for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;if(v[i]<0)continue;let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<nx&&yy<ny&&v[yy*nx+xx]>=0){s+=v[yy*nx+xx];n++}}sm[i]=s/n}v=sm }
  const i16=new Int16Array(nx*ny);let mn=Infinity,mx=0;for(let i=0;i<v.length;i++){if(v[i]<0){i16[i]=-1;continue}const cm=Math.round(v[i]*100);i16[i]=Math.min(32000,cm);if(v[i]<mn)mn=v[i];if(v[i]>mx)mx=v[i]}
  const by=new Uint8Array(i16.buffer);let bin='';for(let i=0;i<by.length;i+=0x8000)bin+=String.fromCharCode.apply(null,by.subarray(i,i+0x8000));
  return {lat0,lon0,dLat,dLon,nx,ny,cell:+cell.toFixed(1),vals:btoa(bin),min:+mn.toFixed(2),max:+mx.toFixed(2)};
}
const gridCache=new Map();
function gridVals(g){const k=g.vals.length+'|'+g.vals.slice(0,64)+g.vals.slice(-64);if(gridCache.has(k))return gridCache.get(k);const bin=atob(g.vals),by=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)by[i]=bin.charCodeAt(i);const v=new Int16Array(by.buffer);gridCache.set(k,v);return v}
function gridPoints(g){const v=gridVals(g),out=[];for(let y=0;y<g.ny;y++)for(let x=0;x<g.nx;x++){const d=v[y*g.nx+x];if(d>=0)out.push([g.lat0+(y+.5)*g.dLat,g.lon0+(x+.5)*g.dLon,d/100])}return out}
function depthAt(g,lat,lon){if(!g)return null;const v=gridVals(g);const fx=(lon-g.lon0)/g.dLon-.5,fy=(lat-g.lat0)/g.dLat-.5;const x0=Math.floor(fx),y0=Math.floor(fy);
  const at=(x,y)=>x>=0&&y>=0&&x<g.nx&&y<g.ny?v[y*g.nx+x]:-1;const c=[[x0,y0],[x0+1,y0],[x0,y0+1],[x0+1,y0+1]].map(([x,y])=>at(x,y));
  if(c.every(d=>d>=0)){const tx=fx-x0,ty=fy-y0;return ((c[0]*(1-tx)+c[1]*tx)*(1-ty)+(c[2]*(1-tx)+c[3]*tx)*ty)/100}
  const ok=c.filter(d=>d>=0);return ok.length?ok.reduce((a,b)=>a+b,0)/ok.length/100:null}
const DEPTH_COLS=[[205,245,255],[110,200,240],[40,120,200],[20,60,150],[8,20,80]];
function depthColor(t){t=Math.max(0,Math.min(1,t))*(DEPTH_COLS.length-1);const i=Math.min(DEPTH_COLS.length-2,Math.floor(t)),f=t-i,a=DEPTH_COLS[i],b=DEPTH_COLS[i+1];return [0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*f))}
function depthImage(g){const v=gridVals(g),cv=document.createElement('canvas');cv.width=g.nx;cv.height=g.ny;const ctx=cv.getContext('2d'),im=ctx.createImageData(g.nx,g.ny);
  for(let y=0;y<g.ny;y++)for(let x=0;x<g.nx;x++){const d=v[y*g.nx+x],o=((g.ny-1-y)*g.nx+x)*4;if(d<0){im.data[o+3]=0;continue}const c=depthColor((d/100-g.min)/Math.max(.1,g.max-g.min));im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=175}
  ctx.putImageData(im,0,0);return cv.toDataURL('image/png')}
const autoStep=g=>{const r=g.max-g.min;return r<=4?.25:r<=10?.5:r<=25?1:r<=60?2:5};
const contourStep=g=>{const v=prefs.depthStep;return v&&v!=='auto'?+v:autoStep(g)};
/* Mjukad kopia av rutnätet för kurvorna, så att täta kurvor inte blir taggiga */
const smoothCache=new Map();
function smoothVals(g,passes=1){const k=g.vals.length+'|'+g.vals.slice(-48)+'|'+passes;if(smoothCache.has(k))return smoothCache.get(k);
  let v=Float32Array.from(gridVals(g));const W=[1,2,1,2,4,2,1,2,1];
  for(let r=0;r<passes;r++){const out=new Float32Array(v.length);
  for(let y=0;y<g.ny;y++)for(let x=0;x<g.nx;x++){const i=y*g.nx+x;if(v[i]<0){out[i]=-1;continue}let s=0,n=0,q=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++,q++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<g.nx&&yy<g.ny){const d=v[yy*g.nx+xx];if(d>=0){s+=d*W[q];n+=W[q]}}}out[i]=s/n}v=out}
  smoothCache.set(k,v);return v}
/* Djupkurvor med marching squares på rutnätet */
function contours(g){const step=contourStep(g),v=smoothVals(g,step<.25?3:step<.5?2:1),S=step*100,lv0=Math.ceil(g.min/step);const P=(x,y)=>[g.lat0+(y+.5)*g.dLat,g.lon0+(x+.5)*g.dLon];
  const lev=new Map();
  const T={1:['l','t'],2:['t','r'],3:['l','r'],4:['r','b'],5:[['l','t'],['r','b']],6:['t','b'],7:['l','b'],8:['l','b'],9:['t','b'],10:[['t','r'],['l','b']],11:['r','b'],12:['l','r'],13:['t','r'],14:['l','t']};
  for(let y=0;y<g.ny-1;y++)for(let x=0;x<g.nx-1;x++){const a=v[y*g.nx+x],b=v[y*g.nx+x+1],c=v[(y+1)*g.nx+x+1],d=v[(y+1)*g.nx+x];if(a<0||b<0||c<0||d<0)continue;
    const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);
    for(let k=Math.max(lv0,Math.ceil(lo/S));k*S<hi;k++){const L0=k*S;const idx=(a>L0?1:0)|(b>L0?2:0)|(c>L0?4:0)|(d>L0?8:0);if(idx===0||idx===15)continue;
      const lerp=(p,q,vp,vq)=>{const t=(L0-vp)/((vq-vp)||1);return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
      const A=P(x,y),B=P(x+1,y),Cc=P(x+1,y+1),D=P(x,y+1);
      const e={t:()=>lerp(A,B,a,b),r:()=>lerp(B,Cc,b,c),b:()=>lerp(D,Cc,d,c),l:()=>lerp(A,D,a,d)};
      const tt=T[idx];let arr=lev.get(k);if(!arr){arr=[];lev.set(k,arr)}
      for(const pr of Array.isArray(tt[0])?tt:[tt])arr.push([e[pr[0]](),e[pr[1]]()])}}
  return [...lev.entries()].sort((a,b)=>a[0]-b[0]).map(([k,segs])=>({lv:+(k*step).toFixed(2),segs}))}
/* Etikettintervall: siffror på var annan, var femte eller var tionde kurva beroende på tätheten */
const labelStep=st=>st>=1?st:1;
function addDepthLayers(m,g,opt={}){
  if(!window.L||!g)return {};
  const bounds=[[g.lat0,g.lon0],[g.lat0+g.ny*g.dLat,g.lon0+g.nx*g.dLon]];
  const img=L.imageOverlay?L.imageOverlay(depthImage(g),bounds,{opacity:.85,className:'depthimg'}):null;
  const cl=L.layerGroup?L.layerGroup():null;
  if(cl){const st=contourStep(g),ls=labelStep(st),cs=contours(g);
    for(const c of cs){const major=Math.abs(c.lv/ls-Math.round(c.lv/ls))<1e-6;const pl=L.polyline(c.segs,{color:'#fff',weight:major?1.7:.7,opacity:major?.85:.55,interactive:false});pl.addTo(cl);
      /* djupsiffror utspridda längs de tjockare kurvorna */
      if(major&&L.marker&&L.divIcon){const n=c.segs.length,cnt=Math.min(st<.25?3:5,Math.max(1,Math.round(n/80))),used=[];
        for(let q=0;q<cnt;q++){const sg=c.segs[Math.floor((q+.5)*n/cnt)];if(!sg)continue;const pt=[(sg[0][0]+sg[1][0])/2,(sg[0][1]+sg[1][1])/2];
          if(used.some(u=>Math.abs(u[0]-pt[0])<g.dLat*12&&Math.abs(u[1]-pt[1])<g.dLon*12))continue;used.push(pt);
          L.marker(pt,{icon:L.divIcon({className:'dlab',html:fmt(c.lv,c.lv%1?1:0),iconSize:null}),interactive:false,keyboard:false}).addTo(cl)}}}}
  if(img&&opt.img!==false)img.addTo(m);if(cl&&opt.lines!==false)cl.addTo(m);
  return {img,lines:cl,bounds};
}
function depthLegend(g,sel){const st=contourStep(g);return `<div class="dlegend"><span>${fmt(g.min,1)} m</span><span class="dbar" style="background:linear-gradient(90deg,${DEPTH_COLS.map(c=>`rgb(${c})`).join(',')})"></span><span>${fmt(g.max,1)} m</span>${sel?`<label class="sub">kurvor var <select class="dstep" aria-label="Avstånd mellan djupkurvor">${[['auto','auto ('+(autoStep(g)<1?fmt(autoStep(g)*100,0)+' cm':fmt(autoStep(g),0)+' m')+')'],['2','2 m'],['1','1 m'],['0.5','50 cm'],['0.25','25 cm'],['0.1','10 cm']].map(([v,l])=>`<option value="${v}"${String(prefs.depthStep||'auto')===v?' selected':''}>${l}</option>`).join('')}</select></label>`:`<span class="sub">· kurvor var ${st<1?fmt(st*100,0)+' cm':fmt(st,1)+' m'}</span>`}</div>`}
async function importDepth(w,file,merge){
  const text=await file.text();let pts=parseDepthFile(text);
  if(pts.length<20)throw new Error(pts.length?`Bara ${pts.length} mätpunkter med position hittades. Exportera från Lakebook en karta gjord i läget Boat, Bait boat eller Shore.`:'Hittade inga mätpunkter med position och djup i filen.');
  const ex=depthFor(w);const n=pts.length;if(merge&&ex)pts=pts.concat(gridPoints(ex.grid));
  const grid=buildDepthGrid(pts);const now=new Date().toISOString();
  const rec=ex?structuredClone(ex):{id:uid(),kind:'depth',water:w,createdAt:now};
  Object.assign(rec,{grid,points:(merge&&ex?(ex.points||0):0)+n,source:file.name,importedAt:now,updatedAt:now});
  await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync();return {n,grid};
}

/* ---------- hitta tillbaka ----------
   Karta i realtid: din position (GPS), vilket håll telefonen pekar (kompass) och tidigare platser i vattnet
   (hål, utlägg, fiskar, runs, mäskningar, swims). Välj en plats för att se avstånd och riktning dit. */
const VADERSTR=['N','NO','O','SO','S','SV','V','NV'];
const dirName=b=>VADERSTR[Math.round(((b%360)+360)%360/45)%8];
function bearingDeg(a,b){const r=Math.PI/180,f1=a.lat*r,f2=b.lat*r,dl=(b.lon-a.lon)*r;
  const y=Math.sin(dl)*Math.cos(f2),x=Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl);return (Math.atan2(y,x)/r+360)%360}
const distTxt=m=>m<1000?`${Math.round(m)} m`:`${fmt(m/1000,m<10000?2:1)} km`;
function navPts(water){
  const ws=water?[water]:[...new Set(passes.map(p=>p.water).filter(Boolean))];
  const L=[];
  for(const w of ws){L.push(...baitPlaces(w,'',null).map(x=>({...x,water:w})));
    for(const p of passes)if(normS(p.water)===normS(w))for(const e of p.events||[])if(e.pos&&e.pos.lat!=null&&['run','lost','note','mask','seen'].includes(e.type))
      L.push({lat:+e.pos.lat,lon:+e.pos.lon,date:e.date||p.date,spot:p.spot||'',water:w,label:`${e.date||p.date} ${EV[e.type]?.[1]||''}${e.rod&&rodName(p,e.rod)?' · '+rodName(p,e.rod):''}`,kind:'run'})}
  const W=new Set(ws.map(normS));
  L.push(...knownPlaces().filter(x=>W.has(normS(x.water))));
  return dedupePts(L,3)}
function openNav(water){
  water=(water||'').trim();
  $('#navDlg')?.remove();
  const d=document.createElement('dialog');d.id='navDlg';d.className='navdlg';
  d.innerHTML=`<div class="navhead"><div><b>🧭 Hitta tillbaka</b><br><span class="sub">${water?esc(water):'Alla vatten'}</span></div><button type="button" class="btn ghost dlgx" aria-label="Stäng">✕</button></div>
    <div id="navMap" class="navmap"></div>
    <div id="navInfo" class="navinfo"></div>
    <div class="navbtns"><button type="button" class="btn small" id="navFollow" aria-pressed="true">Följ min position</button><button type="button" class="btn small" id="navCompass">Slå på kompass</button></div>
    <div id="navList" class="poswpts"></div>`;
  document.body.append(d);
  const st={me:null,acc:null,head:null,headSrc:'',target:null,follow:true,watch:null},pts=navPts(water);
  let m=null,meMk=null,accC=null,line=null,tMk=null;
  const info=()=>{
    const el=$('#navInfo');if(!el)return;
    const headTxt=st.head!=null?`Du pekar mot ${dirName(st.head)} (${Math.round(st.head)}°)`:'Kompassen är av: kartan har norr uppåt';
    const meTxt=st.me?`Din position ±${st.acc||'?'} m · ${headTxt}`:'Väntar på din position …';
    let t='';
    if(st.target){const x=st.target;
      if(st.me){const dm=distM(st.me,x),b=bearingDeg(st.me,x),rel=st.head!=null?b-st.head:b;
        const near=dm<=Math.max(5,(st.acc||0));
        t=`<div class="navtgt"><span class="navarrow${near?' here':''}" style="transform:rotate(${near?0:rel}deg)">${near?'◎':'⬆'}</span><div><b>${esc(x.label)}</b><br>${near?'Du är framme (inom GPS-osäkerheten)':`<span class="navdist">${distTxt(dm)}</span> åt ${dirName(b)} (${Math.round(b)}°)${st.head!=null?'':'<br><span class="sub">Pilen visar riktningen med norr uppåt</span>'}`}</div></div>`}
      else t=`<div class="navtgt"><div><b>${esc(x.label)}</b><br><span class="sub">Avstånd visas när din position har hittats</span></div></div>`}
    else t=pts.length?'<p class="sub" style="margin:0">Välj en plats på kartan eller i listan för att se avstånd och riktning dit.</p>':'<p class="sub" style="margin:0">Inga sparade platser här ännu. Platser sparas när du loggar fisk, runs och spön med position.</p>';
    el.innerHTML=`<p class="sub" style="margin:0 0 6px">${meTxt}</p>${t}`;
    const cone=d.querySelector('.navcone');if(cone){cone.style.display=st.head!=null?'':'none';cone.style.transform=`rotate(${st.head||0}deg)`}
  };
  const list=()=>{const el=$('#navList');if(!el)return;
    const L=st.me?pts.slice().sort((a,b)=>distM(st.me,a)-distM(st.me,b)):pts;
    el.innerHTML=L.length?`<p class="sub" style="margin:6px 0">${st.me?'Närmast dig':'Tidigare platser'}:</p>`+L.slice(0,12).map((x,i)=>`<button type="button" class="btn small${st.target===x?' primary':''}" data-np="${i}"><i class="pdot" style="background:${ptColor(x.kind)}"></i>${esc(x.label)}${st.me?` · ${distTxt(distM(st.me,x))}`:''}</button>`).join(''):'';
    el.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>pick(L[+b.dataset.np]))};
  const drawTarget=()=>{if(!m)return;
    if(tMk){m.removeLayer(tMk);tMk=null}if(line){m.removeLayer(line);line=null}
    if(!st.target)return;
    tMk=L.circleMarker([st.target.lat,st.target.lon],{radius:11,color:'#ff7a1f',weight:3,fill:false,interactive:false}).addTo(m);
    if(st.me)line=L.polyline([[st.me.lat,st.me.lon],[st.target.lat,st.target.lon]],{color:'#ff7a1f',weight:3,dashArray:'6 6',interactive:false}).addTo(m)};
  const pick=x=>{st.target=x;drawTarget();info();list();
    if(m&&st.me&&!st.follow)m.fitBounds([[st.me.lat,st.me.lon],[x.lat,x.lon]],{padding:[40,40],maxZoom:19})};
  const onPos=g=>{const first=!st.me;st.me={lat:g.coords.latitude,lon:g.coords.longitude};st.acc=Math.round(g.coords.accuracy||0)||null;
    if(st.headSrc!=='kompass'&&g.coords.heading!=null&&!isNaN(g.coords.heading)&&(g.coords.speed||0)>0.7){st.head=g.coords.heading;st.headSrc='gps'}
    if(m){const ll=[st.me.lat,st.me.lon];
      if(!meMk){meMk=L.marker(ll,{icon:L.divIcon({className:'navme',html:'<div class="navme-in"><i class="navcone"></i><b></b></div>',iconSize:[64,64],iconAnchor:[32,32]}),interactive:false,keyboard:false}).addTo(m);
        accC=L.circle(ll,{radius:st.acc||10,color:'#4dabf7',weight:1,fillOpacity:.12,interactive:false}).addTo(m)}
      else{meMk.setLatLng(ll);accC.setLatLng(ll);accC.setRadius?.(st.acc||10)}
      if(st.follow)m.setView(ll,first?Math.max(m.getZoom?.()||0,17):(m.getZoom?.()||17),{animate:false});
      drawTarget()}
    info();if(first||!list.t||Date.now()-list.t>4000){list.t=Date.now();list()}};
  const onErr=()=>{if(!st.me){const el=$('#navInfo');if(el)el.innerHTML='<p class="sub" style="margin:0">Kunde inte hämta din position. Tillåt platsåtkomst för sidan i telefonens inställningar.</p>'}};
  const onOri=e=>{let h=null;
    if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;
    else if((e.absolute||e.type==='deviceorientationabsolute')&&e.alpha!=null)h=360-e.alpha;
    if(h==null||isNaN(h))return;
    h=(h+(screen.orientation?.angle||window.orientation||0)+360)%360;st.head=h;st.headSrc='kompass';
    const b=$('#navCompass');if(b&&!b.hidden)b.hidden=true;
    if(!onOri.t||Date.now()-onOri.t>120){onOri.t=Date.now();info()}};
  const startCompass=()=>{window.addEventListener('deviceorientationabsolute',onOri);window.addEventListener('deviceorientation',onOri)};
  const needPerm=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
  startCompass();if(!needPerm)$('#navCompass').hidden=true;
  $('#navCompass').onclick=async()=>{try{const r=await DeviceOrientationEvent.requestPermission();if(r==='granted')$('#navCompass').hidden=true;else toast('Kompassen fick inte tillåtelse')}catch{toast('Kompassen gick inte att starta')}};
  $('#navFollow').onclick=()=>{st.follow=!st.follow;$('#navFollow').setAttribute('aria-pressed',st.follow);if(st.follow&&st.me&&m)m.setView([st.me.lat,st.me.lon])};
  const close=()=>{if(st.watch!=null)navigator.geolocation?.clearWatch(st.watch);window.removeEventListener('deviceorientationabsolute',onOri);window.removeEventListener('deviceorientation',onOri);
    const mm=m;m=null;meMk=accC=line=tMk=null;try{mm&&rmMap(mm)}catch{}d.close();d.remove()};
  d.querySelector('.dlgx').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});
  if(d.showModal)d.showModal();else d.setAttribute('open','');
  if(window.L){
    const c=pts.length?[pts[0].lat,pts[0].lon]:[62.5,16];
    m=L.map('navMap',{zoomControl:true}).setView(c,pts.length?16:4);addBase(m);
    if(pts.length>1)m.fitBounds(pts.map(x=>[x.lat,x.lon]),{padding:[30,30],maxZoom:18});
    addPtDots(m,pts,pick);
    m.on('dragstart',()=>{if(st.follow){st.follow=false;$('#navFollow').setAttribute('aria-pressed','false')}});
    setTimeout(()=>m&&m.invalidateSize(),200);
  }else $('#navMap').hidden=true;
  if(navigator.geolocation)st.watch=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:2000,timeout:30000});
  else onErr();
  info();list();
}
/* ---------- tidigare platser ----------
   Platser du redan satt, så att de kan väljas igen och visas som prickar på kartan.
   betesplatser: fiskarnas c.pos, spönas s.pos och mäskningarnas position. platser: swims och passens positioner. */
function dedupePts(L,m=5){const out=[];for(const x of L){if(x.lat==null||x.lon==null||isNaN(x.lat)||isNaN(x.lon))continue;const o=out.find(y=>distM(y,x)<m);if(o){o.n++;if((x.date||'')>(o.date||''))Object.assign(o,{...x,n:o.n});}else out.push({...x,lat:+x.lat,lon:+x.lon,n:1})}return out}
function baitPlaces(water,spot,exclude){
  const L=[],w=normS(water);
  for(const p of passes){if(normS(p.water)!==w)continue;
    for(const c of p.catches||[])if(c.pos&&c.pos!==exclude)L.push({lat:c.pos.lat,lon:c.pos.lon,date:catchDate(c,p),spot:p.spot||'',label:`${catchDate(c,p)} ${c.species||'Fisk'}${c.weight!=null?' '+fmt(c.weight,3)+' kg':''}`,kind:'fisk'});
    for(const r of p.rods||[])for(const s of r.sets)if(s.pos&&s.pos!==exclude)L.push({lat:s.pos.lat,lon:s.pos.lon,date:p.date,spot:p.spot||'',label:`${p.date} ${r.name}${s.bait?' · '+s.bait:''}`,kind:'spö'})}
  for(const m of masks)if(normS(m.water)===w&&m.lat!=null)L.push({lat:+m.lat,lon:+m.lon,date:m.date,spot:m.spot||'',label:`${m.date} mäskning${m.spot?' · '+m.spot:''}`,kind:'mäsk'});
  const out=dedupePts(L);const sp=normS(spot);
  return out.sort((a,b)=>(normS(b.spot)===sp)-(normS(a.spot)===sp)||(b.date||'').localeCompare(a.date||''))}
function knownPlaces(){
  const L=[];
  for(const s of swims)if(s.lat!=null)L.push({lat:+s.lat,lon:+s.lon,water:s.water,spot:s.name,label:`${s.name} (${s.water})`,kind:'swim',date:'9999'});
  for(const p of passes)if(p.lat!=null&&!p.sample)L.push({lat:+p.lat,lon:+p.lon,water:p.water,spot:p.spot||'',label:`${p.water}${p.spot?' · '+p.spot:''}`,kind:'pass',date:p.date});
  for(const w of waterinfo)if(w.lat!=null&&w.water)L.push({lat:+w.lat,lon:+w.lon,water:w.water,spot:'',label:w.water,kind:'pass',date:''});
  return dedupePts(L,25)}
const ptColor=k=>({swim:'#2f7d32',fisk:'#ff7a1f','spö':'#4dabf7','mäsk':'#c08a3e',pass:'#4dabf7'})[k]||'#4dabf7';
function addPtDots(m,pts,onPick){return pts.map(x=>{const mk=L.circleMarker([x.lat,x.lon],{radius:6,color:'#fff',weight:1.5,fillColor:ptColor(x.kind),fillOpacity:.9,bubblingMouseEvents:false}).addTo(m);
  mk.bindTooltip(x.label,{direction:'top'});mk.on('click',()=>onPick(x));return mk})}
/* Var betet låg: c.pos = {lat, lon}. Sätts på kartan, med klistrade koordinater eller från en GPX-fil. */
function parseCoords(t){t=(t||'').trim();if(!t)return null;
  const at=t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);if(at)return {lat:+at[1],lon:+at[2]};
  const dm=t.match(/([NS])?\s*(\d{1,2})[°\s]+(\d{1,2}(?:[.,]\d+)?)['′]?\s*([NS])?[\s,;]+([EWÖV])?\s*(\d{1,3})[°\s]+(\d{1,2}(?:[.,]\d+)?)['′]?\s*([EWÖV])?/i);
  if(dm){const lat=(+dm[2]+(+dm[3].replace(',','.'))/60)*(/s/i.test(dm[1]||dm[4]||'')?-1:1),lon=(+dm[6]+(+dm[7].replace(',','.'))/60)*(/[wv]/i.test(dm[5]||dm[8]||'')?-1:1);return {lat,lon}}
  let m=t.includes('.')?t.match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/):t.match(/(-?\d+(?:,\d+)?)\s*[;\s]\s*(-?\d+(?:,\d+)?)/);
  if(!m)return null;const lat=+m[1].replace(',','.'),lon=+m[2].replace(',','.');if(!isFinite(lat)||!isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;return {lat,lon}}
function parseGpx(text){const doc=new DOMParser().parseFromString(text,'application/xml');const out=[];
  for(const el of doc.querySelectorAll('wpt,rtept,trkpt')){const lat=+el.getAttribute('lat'),lon=+el.getAttribute('lon');if(!isFinite(lat)||!isFinite(lon))continue;
    out.push({lat,lon,name:(el.querySelector('name')?.textContent||'').trim(),kind:el.tagName})}
  const w=out.filter(x=>x.kind==='wpt');return w.length?w:out.slice(-50)}
/* Sätt (eller flytta) nålen för ett swim. Swimmet skapas om det inte finns. */
async function setSwimPos(w,name,pos){w=(w||'').trim();name=(name||'').trim();if(!w||!name||!pos)return;
  const rec=structuredClone(findSwim(w,name)||{id:uid(),kind:'swim',water:w,name,lat:null,lon:null,notes:'',photos:[]});
  rec.lat=pos.lat;rec.lon=pos.lon;rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh()}
const pinSwim=(w,name,cur,done)=>openPos({pos:cur||swimPos(w,name)},{water:w,spot:name},done,{title:'Var ligger '+(name||'swimmet')+'?',what:'swimmet ligger',gps:true,noSwim:true});
const swimPos=(w,sp)=>{const s=findSwim(w,sp);if(!s||s.lat==null)return null;return {lat:+s.lat,lon:+s.lon}};
function posInfo(pos,w,sp){if(!pos)return '';const parts=[];const s=swimPos(w,sp);if(s){const d=distM(s,pos);parts.push(`${fmt(d,0)} m från swimmet (≈ ${fmt(d/((prefs.wrapFt||12)*FT),1)} wraps)`)}
  const g=depthFor(w);const dd=g?depthAt(g.grid,pos.lat,pos.lon):null;if(dd!=null)parts.push(`${fmt(dd,1)} m djup`);return parts.join(' · ')}
const posTxt=p=>`${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;
let posMap=null;
function openPos(c,p,done,o={}){
  const d=$('#posDlg');let pos=c.pos?{...c.pos}:null,wpts=[],mk=null;
  const w=p.water||'',sp=p.spot||'';const g=depthFor(w);const sw=o.noSwim?null:swimPos(w,sp);
  $('#posBody').innerHTML=`<h2 id="posTitle" tabindex="-1" autofocus>${esc(o.title||'Var låg betet?')}</h2>
    <p class="sub" style="margin:0 0 8px">${c.species?esc(c.species)+(c.weight!=null?', '+fmt(c.weight,3)+' kg':'')+' · ':''}${esc(w)}${sp?' · '+esc(sp):''}</p>
    <div id="posMap" class="posmap"></div>${g?depthLegend(g.grid):''}
    <p class="sub" id="posHelp">${o.help?esc(o.help)+' ':''}Tryck på kartan där ${o.what||'betet låg'}, klistra in koordinater från bait boat eller GPS, eller hämta en punkt från en GPX-fil.</p>
    <p id="posInfo" class="posinfo"></p>
    <div class="row posrow">${o.gps?'<button type="button" class="btn" id="posGps">📍 Min position</button>':''}<input id="posIn" placeholder="t.ex. 57.70812, 11.97461" autocomplete="off"><button type="button" class="btn" id="posUse">Använd</button><label class="btn">GPX-fil<input type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" id="posGpx" hidden></label></div>
    <div id="posPrev" class="poswpts"></div>
    <div id="posWpts" class="poswpts"></div>
    <div class="row wbtns">${c.pos?'<button type="button" class="btn" id="posDel">Ta bort plats</button>':''}<button type="button" class="btn" id="posCancel">Avbryt</button><button type="button" class="btn primary" id="posSave">Spara</button></div>`;
  const show=()=>{$('#posInfo').innerHTML=pos?`<b>📍 ${posTxt(pos)}</b>${posInfo(pos,w,sp)?'<br>'+esc(posInfo(pos,w,sp)):''}`:'<span class="sub">Ingen plats vald.</span>';$('#posSave').disabled=!pos;
    if(posMap&&window.L&&pos){if(mk)mk.setLatLng([pos.lat,pos.lon]);else{mk=L.circleMarker([pos.lat,pos.lon],{radius:9,color:'#fff',weight:2,fillColor:'#ff7a1f',fillOpacity:1});mk.addTo(posMap)}}};
  const prev=baitPlaces(w,sp,c.pos);
  const pick=x=>{pos={lat:+(+x.lat).toFixed(6),lon:+(+x.lon).toFixed(6)};if(posMap)posMap.setView([pos.lat,pos.lon],17);show()};
  if(prev.length){$('#posPrev').innerHTML=`<p class="sub" style="margin:6px 0">Tidigare platser i ${esc(w)} (prickarna på kartan)${sp?', '+esc(sp)+' först':''}:</p>`+prev.slice(0,12).map((x,i)=>`<button type="button" class="btn small" data-prev="${i}"><i class="pdot" style="background:${ptColor(x.kind)}"></i>${esc(x.label)}${x.n>1?` (${x.n})`:''}</button>`).join('');
    $('#posPrev').querySelectorAll('[data-prev]').forEach(b=>b.onclick=()=>pick(prev[+b.dataset.prev]))}
  const center=pos||sw||(()=>{const r=passes.find(x=>normS(x.water)===normS(w)&&x.lat!=null);return r?{lat:+r.lat,lon:+r.lon}:p.lat!=null?{lat:+p.lat,lon:+p.lon}:g?{lat:g.grid.lat0+g.grid.ny*g.grid.dLat/2,lon:g.grid.lon0+g.grid.nx*g.grid.dLon/2}:o.center||null})();
  if(posMap){rmMap(posMap);posMap=null}
  if(window.L&&center){posMap=L.map('posMap',{scrollWheelZoom:true,wheelPxPerZoomLevel:90}).setView([center.lat,center.lon],pos||sw?17:center===o.center?(o.zoom||13):15);addBase(posMap);
    if(g)addDepthLayers(posMap,g.grid);
    if(sw)L.circleMarker([sw.lat,sw.lon],{radius:7,color:'#fff',weight:2,fillColor:'#2f7d32',fillOpacity:1}).addTo(posMap);
    addPtDots(posMap,prev,pick);
    posMap.on('click',e=>{pos={lat:+e.latlng.lat.toFixed(6),lon:+e.latlng.lng.toFixed(6)};show()});
    setTimeout(()=>posMap&&posMap.invalidateSize&&posMap.invalidateSize(),60)}
  else{$('#posMap').hidden=true;$('#posHelp').textContent='Vattnet har ingen position ännu, så kartan kan inte visas. Klistra in koordinater eller hämta en punkt från en GPX-fil.'}
  if($('#posGps'))$('#posGps').onclick=async()=>{try{const g=await gpsPos();pos={lat:g.lat,lon:g.lon};if(posMap)posMap.setView([pos.lat,pos.lon],17);show()}catch(e){toast(e.message)}};
  $('#posUse').onclick=()=>{const r=parseCoords($('#posIn').value);if(!r){toast('Kunde inte läsa koordinaterna');return}pos={lat:+r.lat.toFixed(6),lon:+r.lon.toFixed(6)};if(posMap)posMap.setView([pos.lat,pos.lon],17);show()};
  $('#posGpx').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;wpts=parseGpx(await f.text());
    if(!wpts.length){toast('Hittade inga punkter i filen');return}
    const ref=sw||center;if(ref)wpts.sort((a,b)=>distM(ref,a)-distM(ref,b));
    $('#posWpts').innerHTML=`<p class="sub" style="margin:6px 0">${wpts.length} punkter${ref?', närmast först':''}:</p>`+wpts.slice(0,30).map((x,i)=>`<button type="button" class="btn small" data-wpt="${i}">${esc(x.name||'Punkt '+(i+1))}${ref?` · ${fmt(distM(ref,x),0)} m`:''}</button>`).join('');
    $('#posWpts').querySelectorAll('[data-wpt]').forEach(b=>b.onclick=()=>{const x=wpts[+b.dataset.wpt];pos={lat:+x.lat.toFixed(6),lon:+x.lon.toFixed(6)};if(posMap)posMap.setView([pos.lat,pos.lon],17);show()})};
  $('#posCancel').onclick=()=>d.close();
  $('#posSave').onclick=()=>{d.close();done(pos)};
  if($('#posDel'))$('#posDel').onclick=()=>{d.close();done(null)};
  d.onclose=()=>{if(posMap){rmMap(posMap);posMap=null}};
  if(d.showModal)d.showModal();else d.setAttribute('open','');show();
}
function gpxDownload(name,pts){
  const x=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Metedagboken" xmlns="http://www.topografix.com/GPX/1/1">\n${pts.map(p=>`  <wpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}"><name>${x(p.name)}</name>${p.desc?`<desc>${x(p.desc)}</desc>`:''}</wpt>`).join('\n')}\n</gpx>\n`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([xml],{type:'application/gpx+xml'}));a.download=name.replace(/[^\wåäöÅÄÖ .-]+/g,'_')+'.gpx';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}

/* ---------- byt namn på vatten eller slå ihop två ---------- */
const allWaters=()=>[...new Set(all.filter(x=>!x.deleted&&x.water).map(x=>x.water.trim()))].sort((a,b)=>a.localeCompare(b,'sv'));
function openWaterRename(w){
  const d=$('#markDlg');if(d.open)d.close();
  const recs=all.filter(x=>!x.deleted&&x.water===w);
  const cnt=k=>recs.filter(x=>(x.kind||'')===k).length;
  const parts=[[cnt(''),'pass'],[cnt('mask'),'mäskningar'],[cnt('swim'),'swims'],[cnt('indiv'),'individer'],[cnt('mark'),'riktmärken']].filter(x=>x[0]).map(x=>x.join(' ')).join(', ');
  $('#mkBody').innerHTML=`<h2 tabindex="-1" autofocus>Byt namn på ${esc(w)}</h2>
    <p class="sub" style="margin:0 0 12px">${parts||'Inget sparat'} hör till vattnet.</p>
    <label class="wrlab">Nytt namn<input id="wrName" list="wrList" value="${esc(w)}" autocomplete="off"></label>
    <datalist id="wrList">${allWaters().filter(x=>x!==w).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <p class="sub" id="wrInfo">Skriv rätt namn. Väljer du ett vatten som redan finns slås de ihop.</p>
    <div class="row wbtns"><button type="button" class="btn" id="wrCancel">Avbryt</button><button type="button" class="btn primary" id="wrGo">Byt namn</button></div>`;
  const upd=()=>{const t=$('#wrName').value.trim(),ex=allWaters().find(x=>x!==w&&normS(x)===normS(t));
    $('#wrGo').textContent=ex?'Slå ihop':'Byt namn';$('#wrGo').disabled=!t||t===w;
    $('#wrInfo').innerHTML=ex?`<b>${esc(ex)}</b> finns redan. Allt från ${esc(w)} flyttas dit, och swims med samma namn slås ihop. Gör bara detta om det verkligen är samma vatten.`:'Skriv rätt namn. Väljer du ett vatten som redan finns slås de ihop.'};
  $('#wrName').oninput=upd;upd();
  $('#wrCancel').onclick=()=>d.close();
  $('#wrGo').onclick=async()=>{const t0=$('#wrName').value.trim();if(!t0||t0===w)return;const ex=allWaters().find(x=>x!==w&&normS(x)===normS(t0)),to=ex||t0;
    if(ex&&!confirm(`Slå ihop ${w} med ${ex}? Det går inte att ångra automatiskt.`))return;
    const now=new Date().toISOString();let n=0;
    for(const r of all.filter(x=>!x.deleted&&x.water===w)){
      if(r.kind==='swim'){const tgt=all.find(x=>!x.deleted&&x.kind==='swim'&&x.water===to&&normS(x.name)===normS(r.name));
        if(tgt){tgt.photos=[...(tgt.photos||[]),...(r.photos||[]).filter(id=>!(tgt.photos||[]).includes(id))];if(tgt.lat==null&&r.lat!=null){tgt.lat=r.lat;tgt.lon=r.lon;if(r.area)tgt.area=r.area}
          if(r.notes&&!(tgt.notes||'').includes(r.notes))tgt.notes=[tgt.notes,r.notes].filter(Boolean).join('\n\n');tgt.updatedAt=now;await put('passes',tgt);
          const t={id:r.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==r.id).concat(t);continue}}
      r.water=to;r.updatedAt=now;await put('passes',r);n++}
    for(const k of ['water','sWater','pWater','mWater','aWater','iWater','wWater'])if(ui[k]===w)ui[k]=to;
    refresh();autoSync();d.close();toast(ex?`${w} slogs ihop med ${to}`:`Bytte namn till ${to}`);render();openWaterView(to)};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- individer och återfångster ---------- */
/* En individ (kind 'indiv') är en enskild fisk. Fångster kopplas med c.indiv. Varje fiskbild
   kan märkas med vilken sida som syns (c.sides[bild] = 'V' eller 'H'), eftersom fjällmönstret
   skiljer sig mellan sidorna. */
const SIDE_LBL={'':'Sida?','V':'Vänster','H':'Höger'};
const indivName=id=>(indivs.find(x=>x.id===id)||{}).name||'Okänd individ';
function indivCatches(id){const L=[];for(const p of passes)for(const c of p.catches||[])if(c.indiv===id)L.push({p,c,d:catchDate(c,p)});return L.sort((a,b)=>(a.d+(a.c.time||'')).localeCompare(b.d+(b.c.time||'')))}
function indivPhotos(id,side){const L=[];for(const x of indivCatches(id).reverse())for(const ph of cPhotos(x.c)){const s=(x.c.sides||{})[ph]||'';L.push({id:ph,side:s,d:x.d,w:x.c.weight})}
  return side?[...L.filter(x=>x.side===side),...L.filter(x=>!x.side),...L.filter(x=>x.side&&x.side!==side)]:L}
function indivStats(id){const L=indivCatches(id),ws=L.filter(x=>x.c.weight!=null);const last=L[L.length-1],first=L[0];
  const big=ws.reduce((m,x)=>!m||x.c.weight>m.c.weight?x:m,null);
  let perYear=null;if(ws.length>=2){const a=ws[0],b=ws[ws.length-1];const yrs=(new Date(b.d)-new Date(a.d))/31557600000;if(yrs>=.5)perYear=(b.c.weight-a.c.weight)/yrs}
  return {L,n:L.length,first,last,big,lastW:ws.length?ws[ws.length-1].c.weight:null,perYear}}
async function saveRec(rec){rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync()}
async function newIndiv(name,c,p){const rec={id:uid(),kind:'indiv',name:name.trim(),species:baseName(c.species||''),water:p.water||'',notes:'',createdAt:new Date().toISOString()};await saveRec(rec);return rec}
/* Kandidater: samma art, helst samma vatten, ordnade efter hur rimlig vikten är och hur nyligen fisken fångades */
function indivCandidates(c,p){
  const sp=baseName(c.species||'').toLowerCase();
  return indivs.filter(i=>baseName(i.species||'').toLowerCase()===sp&&normS(i.water)===normS(p.water)).map(i=>{const st=indivStats(i.id);
    const sameW=normS(i.water)===normS(p.water);
    let wd=.5;if(c.weight!=null&&st.lastW!=null)wd=Math.abs(c.weight-st.lastW)/Math.max(st.lastW,.1);
    const days=st.last?Math.abs((new Date(p.date||todayStr())-new Date(st.last.d))/864e5):9999;
    return {i,st,sameW,score:(sameW?0:2)+Math.min(wd,1.5)+Math.min(days/3650,.5)}}).sort((a,b)=>a.score-b.score);
}
function wChange(c,st){if(c.weight==null||st.lastW==null)return '';const d=c.weight-st.lastW;return ` <span class="${d>=0?'up':'down'}">${d>=0?'+':''}${fmt(d,3)} kg</span>`}
function photoTile(ph,cls=''){return ph?`<span class="iph ${cls}"><img data-photo="${esc(ph.id)}" alt="">${ph.side?`<em>${SIDE_LBL[ph.side]}</em>`:''}</span>`:'<span class="iph none">Ingen bild</span>'}

/* Välj individ för en fångst. done(id) anropas med id, null (ingen individ) eller undefined (avbrutet). */
function openIndPick(c,p,done){
  const d=$('#indDlg');let ai=null;
  const myPh=cPhotos(c).map(id=>({id,side:(c.sides||{})[id]||''}));
  const draw=()=>{
    const cands=indivCandidates(c,p);
    const aiFor=id=>ai&&ai.matches?ai.matches.find(m=>m.id===id):null;
    const order=ai&&ai.matches?[...cands].sort((a,b)=>((aiFor(b.i.id)||{}).score||0)-((aiFor(a.i.id)||{}).score||0)):cands;
    $('#indBody').innerHTML=`<h2 id="indTitle" tabindex="-1" autofocus>Vilken fisk är det?</h2>
      <p class="sub" style="margin:0 0 10px">${esc(c.species||'')}${c.weight!=null?', '+fmt(c.weight,3)+' kg':''}${c.length!=null?', '+fmt(c.length)+' cm':''} · ${esc(p.water||'')}${p.date?' · '+esc(p.date):''}</p>
      <div class="iphs">${myPh.length?myPh.slice(0,3).map(x=>photoTile(x)).join(''):'<p class="sub">Fisken har inga bilder. Lägg till en bild på hela sidan så blir det lättare att känna igen den.</p>'}</div>
      ${claudeKey()&&myPh.length&&cands.length?`<div class="aibox"><button type="button" class="btn" id="indAI">🔍 Jämför med AI</button><span class="sub" id="aiStatus">${ai?esc(ai.note||''):'Claude jämför fjällmönster och kännetecken mot de mest troliga individerna. Debiteras ditt Anthropic-konto.'}</span>${ai&&ai.summary?`<p class="aisum">${esc(ai.summary)}</p>`:''}${ai&&ai.photoAdvice?`<p class="sub">📸 ${esc(ai.photoAdvice)}</p>`:''}</div>`:''}
      <h3 class="wsub">${cands.length?'Möjliga individer i '+esc(p.water||'vattnet'):'Inga individer av arten i '+esc(p.water||'vattnet')+' ännu'}</h3>
      <div class="icands">${order.slice(0,12).map(({i,st,sameW})=>{const m=aiFor(i.id),ph=indivPhotos(i.id,myPh[0]?.side)[0];
        return `<div class="icand${c.indiv===i.id?' sel':''}">${photoTile(ph)}<div class="icinfo"><b>${esc(i.name)}</b>${sameW?'':` <span class="sub">· ${esc(i.water||'')}</span>`}<br><span class="sub">${st.n} ${st.n===1?'fångst':'fångster'}${st.last?' · senast '+esc(st.last.d)+(st.lastW!=null?', '+fmt(st.lastW,3)+' kg':''):''}</span>${wChange(c,st)}
          ${m?`<div class="aires ${m.verdict}"><b>${m.score} %</b> ${{samma:'troligen samma fisk',mojlig:'möjlig',olik:'troligen inte samma'}[m.verdict]||''}${m.reasons&&m.reasons.length?`<ul>${m.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}</div>`:''}</div>
          <div class="icbtns">${myPh.length&&ph?`<button type="button" class="btn small" data-icmp="${esc(i.id)}">Jämför</button>`:''}<button type="button" class="btn small primary" data-ipick="${esc(i.id)}">${c.indiv===i.id?'Vald':'Välj'}</button></div></div>`}).join('')}</div>
      <div class="inew"><input id="indNewName" placeholder="Namn på ny individ, t.ex. Stora spegeln" value=""><button type="button" class="btn" id="indNew">+ Ny individ</button></div>
      <div class="row wbtns">${c.indiv?'<button type="button" class="btn" id="indNone">Ta bort koppling</button>':''}<button type="button" class="btn primary" id="indClose">Stäng</button></div>`;
    hydrateImgs($('#indBody'));
    $('#indClose').onclick=()=>{d.close();done(undefined)};
    if($('#indNone'))$('#indNone').onclick=()=>{d.close();done(null)};
    $('#indNew').onclick=async()=>{const n=$('#indNewName').value.trim();if(!n){toast('Skriv ett namn på individen');$('#indNewName').focus();return}const rec=await newIndiv(n,c,p);d.close();toast(`${n} skapad`);done(rec.id)};
    $('#indBody').querySelectorAll('[data-ipick]').forEach(b=>b.onclick=()=>{d.close();done(b.dataset.ipick)});
    $('#indBody').querySelectorAll('[data-icmp]').forEach(b=>b.onclick=()=>{const m=aiFor(b.dataset.icmp);openCompare(myPh,indivPhotos(b.dataset.icmp,myPh[0]?.side),{title:indivName(b.dataset.icmp),regions:m&&m.regions,onPick:()=>{d.close();done(b.dataset.icmp)}})});
    if($('#indAI'))$('#indAI').onclick=async()=>{const btn=$('#indAI');btn.disabled=true;$('#aiStatus').textContent='Claude analyserar bilderna, det kan ta en halv minut…';
      try{ai=await aiIdentify(c,p,myPh,cands.slice(0,5));draw()}catch(e){btn.disabled=false;$('#aiStatus').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* Jämför bilder sida vid sida: zooma och panorera båda samtidigt, spegelvänd vid behov */
function openCompare(left,right,o={}){
  const d=$('#cmpDlg');const st={li:0,ri:0,z:1,x:0,y:0,flip:false};
  const regs=(o.regions||[]);
  const pane=(arr,i,k)=>{const ph=arr[i];return `<div class="cpane"><div class="cview" data-cv="${k}">${ph?`<div class="cinner"><div class="cfit"><img data-photo="${esc(ph.id)}" alt="">${(i===0?regs:[]).map((r,n)=>{const b=k==='l'?r.query:r.candidate;return b?`<span class="creg" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%"><em>${n+1}</em></span>`:''}).join('')}</div></div>`:'<p class="sub">Ingen bild</p>'}</div>
    <div class="cbar">${arr.length>1?`<button type="button" class="btn small" data-cprev="${k}">‹</button>`:''}<span class="sub">${ph?[k==='l'?esc(o.leftLbl||'Ny fångst'):esc(ph.d||''),ph.side?SIDE_LBL[ph.side]+' sida':'',ph.w!=null?fmt(ph.w,3)+' kg':''].filter(Boolean).join(' · '):''}${arr.length>1?` (${i+1}/${arr.length})`:''}</span>${arr.length>1?`<button type="button" class="btn small" data-cnext="${k}">›</button>`:''}</div></div>`};
  const apply=()=>d.querySelectorAll('.cinner').forEach((el,n)=>{el.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.z})${n===1&&st.flip?' scaleX(-1)':''}`});
  const draw=()=>{
    $('#cmpBody').innerHTML=`<h2 tabindex="-1" autofocus>Jämför${o.title?' med '+esc(o.title):''}</h2>
      <div class="cgrid">${pane(left,st.li,'l')}${pane(right,st.ri,'r')}</div>
      ${regs.length?`<ol class="cregs">${regs.map(r=>`<li>${esc(r.note||'')}</li>`).join('')}</ol>`:''}
      <div class="row cctl"><label class="sub">Zoom <input type="range" min="1" max="6" step="0.1" value="${st.z}" id="cz"></label><button type="button" class="btn small" id="cflip">${st.flip?'Normal':'Spegelvänd höger'}</button><button type="button" class="btn small" id="creset">Återställ</button></div>
      <p class="sub" style="margin:4px 0 0">Dra i en bild för att flytta båda. Nyp eller använd reglaget för att zooma.</p>
      <div class="row wbtns">${o.onPick?'<button type="button" class="btn primary" id="cpick">Det är samma fisk</button>':''}<button type="button" class="btn" id="cclose">Stäng</button></div>`;
    hydrateImgs($('#cmpBody'));apply();
    $('#cz').oninput=e=>{st.z=+e.target.value;apply()};
    $('#cflip').onclick=()=>{st.flip=!st.flip;draw()};$('#creset').onclick=()=>{st.z=1;st.x=st.y=0;draw()};
    $('#cclose').onclick=()=>d.close();if($('#cpick'))$('#cpick').onclick=()=>{d.close();o.onPick()};
    d.querySelectorAll('[data-cprev],[data-cnext]').forEach(b=>b.onclick=()=>{const k=b.dataset.cprev||b.dataset.cnext,arr=k==='l'?left:right,dir=b.dataset.cprev?-1:1;if(k==='l')st.li=(st.li+dir+arr.length)%arr.length;else st.ri=(st.ri+dir+arr.length)%arr.length;draw()});
    const pts=new Map();let base=null;
    d.querySelectorAll('.cview').forEach(v=>{
      v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});base={x:st.x,y:st.y,z:st.z,pts:new Map(pts)}};
      v.onpointermove=e=>{if(!pts.has(e.pointerId)||!base)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        const P=[...pts.values()],B=[...base.pts.values()];
        if(P.length>=2&&B.length>=2){const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);st.z=Math.max(1,Math.min(6,base.z*dist(P[0],P[1])/Math.max(10,dist(B[0],B[1]))));const r=$('#cz');if(r)r.value=st.z}
        else{const b0=base.pts.get(e.pointerId);if(b0){st.x=base.x+(e.clientX-b0.x);st.y=base.y+(e.clientY-b0.y)}}
        apply()};
      v.onpointerup=v.onpointercancel=e=>{pts.delete(e.pointerId);base=pts.size?{x:st.x,y:st.y,z:st.z,pts:new Map(pts)}:null};
      v.onwheel=e=>{e.preventDefault();st.z=Math.max(1,Math.min(6,st.z*(e.deltaY<0?1.12:1/1.12)));const r=$('#cz');if(r)r.value=st.z;apply()};
    });
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- AI-identifiering med Claude (frivillig, användarens egen nyckel) ---------- */
/* Nyckeln sparas bara på den här enheten och skickas bara till Anthropic. Den synkas aldrig. */
const claudeKey=()=>ls.get('fd_claude_key')||'';
const AI_MODEL='claude-opus-5-5';
let anthropicMod=null;
async function anthropicClient(){
  if(!anthropicMod){try{anthropicMod=(await import('./anthropic-sdk-1.8.0.js')).default}catch(e){throw new Error(navigator.onLine?'AI-biblioteket saknas på webbplatsen. Filen anthropic-sdk-1.8.0.js behöver laddas upp tillsammans med de andra filerna.':'Du är offline. AI-jämförelsen kräver nät.')}}
  return new anthropicMod({apiKey:claudeKey(),dangerouslyAllowBrowser:true,maxRetries:1,timeout:180000});
}
/* Bilden skalas ned till högst 1568 px på längsta sidan, vilket räcker för fjällmönster */
async function photoB64(id,max=1568){
  const blob=(E&&E.newBlobs&&E.newBlobs.get(id))||(await getOne('photos',id))?.blob;if(!blob)return null;
  const bmp=await createImageBitmap(blob).catch(()=>null);if(!bmp)return null;
  const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);
  cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
  return cv.toDataURL('image/jpeg',.88).split(',')[1];
}
const AI_SCHEMA={type:'object',additionalProperties:false,required:['matches','summary','photoAdvice'],properties:{
  summary:{type:'string'},photoAdvice:{type:'string'},
  matches:{type:'array',items:{type:'object',additionalProperties:false,required:['candidate','score','verdict','reasons','regions'],properties:{
    candidate:{type:'string'},score:{type:'integer'},verdict:{type:'string',enum:['samma','mojlig','olik']},
    reasons:{type:'array',items:{type:'string'}},
    regions:{type:'array',items:{type:'object',additionalProperties:false,required:['note','query','candidate'],properties:{note:{type:'string'},
      query:{type:'object',additionalProperties:false,required:['x','y','w','h'],properties:{x:{type:'number'},y:{type:'number'},w:{type:'number'},h:{type:'number'}}},
      candidate:{type:'object',additionalProperties:false,required:['x','y','w','h'],properties:{x:{type:'number'},y:{type:'number'},w:{type:'number'},h:{type:'number'}}}}}}}}}}};
const AI_SYSTEM=`Du hjälper sportfiskare att känna igen enskilda fiskar (oftast karp) som fångats igen. Du jämför en fisk (FRÅGAN) med ett antal kandidater utifrån bilder. FRÅGAN kan vara en ny fångst som ska jämföras med kända individer, eller en känd individ som ska jämföras med andra fångster.
Gå noggrant igenom det som är unikt för individen: fjällmönster (särskilt hos spegelkarp: storlek, form och placering av enskilda fjäll längs ryggen, sidolinjen, stjärtspolen och vid fenorna), luckor och oregelbundenheter i fjällraderna, ärr, skador och läkta sår, fenornas form och skador, munnens form och skador, färgteckning och kroppsform.
Jämför bara samma sida av fisken med varandra. Om bilderna visar olika sidor, eller om bilderna är för dåliga för en säker bedömning, säg det och sätt en låg poäng.
Vikt och längd kan ändras mellan fångsterna (tillväxt, lek, årstid), så väg bara in dem som stöd.
Poäng 0–100 = hur säker du är på att det är samma individ. verdict: "samma" (minst 80), "mojlig" (40–79), "olik" (under 40).
reasons: 1–4 korta, konkreta skäl på svenska som fiskaren själv kan kontrollera i bilderna.
regions: upp till 3 områden som matchar (eller skiljer sig), som rutor i procent av bildens bredd och höjd (x,y = övre vänstra hörnet), i FRÅGANS första bild (query) och i kandidatens första bild (candidate), med en kort förklaring (note).
summary: en eller två meningar på svenska. photoAdvice: ett kort tips om hur bilderna kan bli bättre för igenkänning, eller tom sträng.`;
async function aiIdentify(c,p,myPh,cands){
  const key=claudeKey();if(!key)throw new Error('Lägg in din API-nyckel under Inställningar.');
  if(!navigator.onLine)throw new Error('Du är offline. AI-jämförelsen kräver nät.');
  const side=myPh[0]?.side||'';
  const content=[{type:'text',text:`FRÅGAN är en ny fångst: ${c.species||''}${c.weight!=null?', '+c.weight+' kg':''}${c.length!=null?', '+c.length+' cm':''}, ${p.water||''}, ${p.date||''}. Bilder:`}];
  for(const ph of myPh.slice(0,2)){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`Ny fångst, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}
  const ids=[];
  for(const [n,{i,st}] of cands.entries()){const label='K'+(n+1);ids.push([label,i.id]);
    content.push({type:'text',text:`KANDIDAT ${label}: "${i.name}", ${st.n} tidigare fångster${st.last?', senast '+st.last.d+(st.lastW!=null?', '+st.lastW+' kg':''):''}.${i.notes?' Kännetecken enligt fiskaren: '+i.notes:''} Bilder:`});
    for(const ph of indivPhotos(i.id,side).slice(0,2)){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`${label}, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}, ${ph.d}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}}
  return aiCall(content,ids);
}
async function aiCall(content,ids){
  content.push({type:'text',text:`Bedöm varje kandidat (${ids.map(x=>x[0]).join(', ')}) och svara enligt schemat. Ange kandidaten med dess etikett, t.ex. "K1".`});
  const {j,usd,tokens}=await aiRequest({system:AI_SYSTEM,content,schema:AI_SCHEMA,effort:'high',max:16000});
  const map=Object.fromEntries(ids);
  return {summary:j.summary,photoAdvice:j.photoAdvice,matches:(j.matches||[]).filter(m=>map[m.candidate]).map(m=>({...m,id:map[m.candidate],score:Math.max(0,Math.min(100,Math.round(m.score)))})),
    note:`Klart. Kostnad ungefär ${fmt(usd*11,1)} kr (${tokens.toLocaleString('sv')} tokens). Du bestämmer själv vilken fisk det är.`};
}
/* Ett anrop till Claude med strukturerat svar. Returnerar tolkat svar och ungefärlig kostnad i dollar. */
async function aiRequest({system,content,schema,effort,max}){
  const client=await anthropicClient(),Anthropic=anthropicMod;
  let r;
  try{
    r=await client.beta.messages.create({model:AI_MODEL,max_tokens:max,betas:['server-side-fallback-2026-07-01'],fallbacks:'default',
      output_config:{effort,format:{type:'json_schema',schema}},system,messages:[{role:'user',content}]});
  }catch(e){
    if(e instanceof Anthropic.AuthenticationError||e instanceof Anthropic.PermissionDeniedError)throw new Error('Anthropic godkände inte nyckeln. Kontrollera den under Inställningar.');
    if(e instanceof Anthropic.RateLimitError)throw new Error('För många anrop just nu, eller slut på krediter i ditt Anthropic-konto. Försök igen om en stund.');
    if(e instanceof Anthropic.APIConnectionError)throw new Error('Kunde inte nå Anthropic. Kontrollera nätet och försök igen.');
    if(e instanceof Anthropic.APIError)throw new Error('Anthropic svarade med ett fel: '+(e.message||e.status));
    throw e;
  }
  if(r.stop_reason==='refusal')throw new Error('Claude avböjde att göra jämförelsen.');
  const txt=(r.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
  let j;try{j=JSON.parse(txt)}catch{throw new Error('Kunde inte läsa svaret från Claude. Försök igen.')}
  const u=r.usage||{},usd=((u.input_tokens||0)+(u.cache_creation_input_tokens||0))*4e-6+(u.cache_read_input_tokens||0)*2e-7+(u.output_tokens||0)*2e-5;
  return {j,usd,tokens:(u.input_tokens||0)+(u.output_tokens||0)};
}

/* Vilken sida av fisken syns? Avgörs av Claude på en nedskalad bild, flera bilder per anrop. */
const SIDE_SCHEMA={type:'object',additionalProperties:false,required:['sides'],properties:{sides:{type:'array',items:{type:'object',additionalProperties:false,required:['image','side'],properties:{image:{type:'string'},side:{type:'string',enum:['V','H','okand']}}}}}};
const SIDE_SYSTEM=`Du avgör vilken sida av en fisk som syns på fångstbilder från sportfiske. Regel: ligger eller hålls fisken med ryggen uppåt och huvudet pekar åt vänster i bilden syns fiskens vänstra sida (V). Pekar huvudet åt höger syns högra sidan (H). Om fisken ligger med buken uppåt blir det omvänt. Om bilden inte visar en fisk från sidan, visar flera fiskar som går åt olika håll, eller om du är osäker: "okand". Svara för varje bild med dess etikett.`;
async function aiSides(ids){
  if(!claudeKey()||!navigator.onLine||!ids.length)return {map:{},usd:0};
  const content=[],labels=[];
  for(const [n,id] of ids.entries()){const b=await photoB64(id,768);if(!b)continue;const l='B'+(n+1);labels.push([l,id]);content.push({type:'text',text:l+':'});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}
  if(!labels.length)return {map:{},usd:0};
  content.push({type:'text',text:`Vilken sida syns på ${labels.map(x=>x[0]).join(', ')}?`});
  const {j,usd}=await aiRequest({system:SIDE_SYSTEM,content,schema:SIDE_SCHEMA,effort:'low',max:4000});
  const lm=Object.fromEntries(labels),map={};
  for(const x of j.sides||[])if(lm[x.image]&&(x.side==='V'||x.side==='H'))map[lm[x.image]]=x.side;
  return {map,usd};
}
/* Nya bilder i redigeringen får sida automatiskt om man har en nyckel. Man kan alltid ändra själv. */
async function autoSides(c,ids){
  if(!claudeKey()||!ids.length)return;
  try{const {map}=await aiSides(ids);if(!E||!E.p.catches.includes(c))return;let n=0;c.sides=c.sides||{};
    for(const id of ids)if(map[id]&&!c.sides[id]&&cPhotos(c).includes(id)){c.sides[id]=map[id];n++}
    if(n){collect();renderCatches();toast(n===1?`Sidan fastställdes: ${SIDE_LBL[map[ids.find(i=>map[i])]]}`:`Sidan fastställdes på ${n} bilder`)}}
  catch(e){console.warn('Sida kunde inte fastställas',e)}
}
/* Märk sida på alla sparade fiskbilder som saknar det */
const photosWithoutSide=()=>{const L=[];for(const p of passes)if(!p.sample)for(const c of p.catches||[])for(const id of cPhotos(c))if(!(c.sides||{})[id])L.push({p,c,id});return L};
async function fillSides(btn,st){
  const L=photosWithoutSide();if(!L.length)return;btn.disabled=true;let done=0,set=0,usd=0;
  try{for(let i=0;i<L.length;i+=10){const part=L.slice(i,i+10);st.textContent=`Tittar på bild ${i+1}–${Math.min(i+10,L.length)} av ${L.length}…`;
      const r=await aiSides(part.map(x=>x.id));usd+=r.usd;const touched=new Set();
      for(const x of part)if(r.map[x.id]){x.c.sides=x.c.sides||{};x.c.sides[x.id]=r.map[x.id];touched.add(x.p);set++}
      const now=new Date().toISOString();for(const p of touched){p.updatedAt=now;await put('passes',p)}done+=part.length}
    st.textContent=`Klart. ${set} av ${done} bilder fick en sida, resten var osäkra. Kostnad ungefär ${fmt(usd*11,1)} kr.`;}
  catch(e){st.innerHTML=`<span class="err">${esc(e.message)}</span>`}
  refresh();autoSync();btn.disabled=false;
}

/* Leta efter samma individ bland andra fångster: individens bilder är FRÅGAN, fångsterna kandidater */
function recapCandidates(i){
  const sp=baseName(i.species||'').toLowerCase(),st=indivStats(i.id),L=[];
  for(const p of passes)if(!p.pbOnly&&normS(p.water)===normS(i.water))for(const c of p.catches||[])if(!c.indiv&&cPhotos(c).length&&baseName(c.species||'').toLowerCase()===sp&&!(c.count>1)){
    const wd=c.weight!=null&&st.lastW!=null?Math.abs(c.weight-st.lastW)/Math.max(st.lastW,.1):.5;
    L.push({p,c,d:catchDate(c,p),score:Math.min(wd,1.5)})}
  return L.sort((a,b)=>a.score-b.score||b.d.localeCompare(a.d));
}
async function aiFindRecaptures(i,batch){
  if(!claudeKey())throw new Error('Lägg in din API-nyckel under Inställningar.');
  if(!navigator.onLine)throw new Error('Du är offline. AI-jämförelsen kräver nät.');
  const st=indivStats(i.id),ref=indivPhotos(i.id).slice(0,3);
  const content=[{type:'text',text:`FRÅGAN är en känd individ: "${i.name}", ${i.species||''}, ${i.water||''}, ${st.n} fångster${st.lastW!=null?', senast '+st.lastW+' kg':''}.${i.notes?' Kännetecken enligt fiskaren: '+i.notes:''} Bilder:`}];
  for(const ph of ref){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`${i.name}, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}, ${ph.d}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}
  const ids=[];
  for(const [n,x] of batch.entries()){const label='K'+(n+1);ids.push([label,x.c.id]);
    content.push({type:'text',text:`KANDIDAT ${label}: fångst ${x.d}, ${x.p.water||''}${x.c.weight!=null?', '+x.c.weight+' kg':''}${x.c.length!=null?', '+x.c.length+' cm':''}. Bild:`});
    const ph=cPhotos(x.c)[0],b=await photoB64(ph);if(b)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}
  return aiCall(content,ids);
}

/* ---------- fliken Individer ---------- */
function renderIndivs(){
  const el=$('#indivList');
  const ws=[...new Set(indivs.map(i=>i.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv')),sps=[...new Set(indivs.map(i=>i.species).filter(Boolean))].sort();
  $('#iwater').innerHTML=opts(ws,ui.iWater||'','Alla vattendrag');$('#ispecies').innerHTML=opts(sps,ui.iSpecies||'','Alla arter');$('#isort').value=ui.iSort||'recent';
  const L=indivs.filter(i=>(!ui.iWater||i.water===ui.iWater)&&(!ui.iSpecies||i.species===ui.iSpecies)).map(i=>({i,st:indivStats(i.id)}));
  const srt={recent:(a,b)=>(b.st.last?.d||'').localeCompare(a.st.last?.d||''),most:(a,b)=>b.st.n-a.st.n,big:(a,b)=>(b.st.big?.c.weight||0)-(a.st.big?.c.weight||0),name:(a,b)=>a.i.name.localeCompare(b.i.name,'sv')}[ui.iSort||'recent'];
  L.sort(srt);
  const recaps=L.reduce((t,x)=>t+Math.max(0,x.st.n-1),0),top=[...L].sort((a,b)=>b.st.n-a.st.n)[0];
  el.innerHTML=`<div class="kpis" style="margin:14px 0"><div class="kpi"><b>${L.length}</b><span>individer</span></div><div class="kpi"><b>${recaps}</b><span>återfångster</span></div>${top&&top.st.n>1?`<div class="kpi"><b>${top.st.n}×</b><span>${esc(top.i.name)}</span></div>`:''}</div>
   ${L.length?`<div class="igrid">${L.map(({i,st})=>{const ph=indivPhotos(i.id)[0];return `<button type="button" class="icard" data-iv="${esc(i.id)}">${photoTile(ph)}<span class="icb"><b>${esc(i.name)}</b><span class="sub">${esc(i.species||'')} · ${esc(i.water||'')}</span><span>${st.n} ${st.n===1?'fångst':'fångster'}${st.lastW!=null?' · '+fmt(st.lastW,3)+' kg':''}</span>${st.last?`<span class="sub">Senast ${esc(st.last.d)}</span>`:''}</span></button>`}).join('')}</div>`
   :`<div class="empty">Inga individer än. När du registrerar en fisk trycker du <b>Koppla till individ…</b> och ger den ett namn. Fångar du den igen kopplar du den nya fångsten till samma individ, så får du tillväxtkurva och historik.${claudeKey()?'':' Har du ett konto hos Anthropic kan du också låta AI jämföra fjällmönstren, se Inställningar.'}</div>`}`;
  hydrateImgs(el);
  el.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>openIndView(b.dataset.iv));
  $('#iwater').onchange=e=>{ui.iWater=e.target.value;renderIndivs()};$('#ispecies').onchange=e=>{ui.iSpecies=e.target.value;renderIndivs()};$('#isort').onchange=e=>{ui.iSort=e.target.value;renderIndivs()};
}
function growthSvg(L,key,unit){
  const pts=L.filter(x=>x.c[key]!=null).map(x=>({t:new Date(x.d+'T12:00:00').getTime(),v:x.c[key],d:x.d}));if(pts.length<2)return '';
  const W=640,H=220,ml=46,mr=16,mt=16,mb=30;const t0=pts[0].t,t1=pts[pts.length-1].t||t0+1;let lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v));const pad=Math.max((hi-lo)*.15,hi*.03,.2);lo-=pad;hi+=pad;
  const X=t=>ml+(t-t0)/Math.max(1,t1-t0)*(W-ml-mr),Y=v=>mt+(1-(v-lo)/(hi-lo))*(H-mt-mb);
  const path=pts.map((p,n)=>(n?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.v).toFixed(1)).join('');
  const y0=new Date(t0).getFullYear(),y1=new Date(t1).getFullYear();let yt='';for(let y=y0;y<=y1+1;y++){const t=new Date(y,0,1).getTime();if(t>=t0&&t<=t1)yt+=`<line x1="${X(t)}" x2="${X(t)}" y1="${mt}" y2="${H-mb}" stroke="var(--line)"/><text x="${X(t)+3}" y="${H-10}" class="gax">${y}</text>`}
  const ticks=[lo+pad,(lo+hi)/2,hi-pad].map(v=>`<text x="${ml-6}" y="${Y(v)+4}" text-anchor="end" class="gax">${fmt(v,key==='weight'?1:0)}</text><line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="2 4"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="gsvg" role="img" aria-label="${key==='weight'?'Vikt':'Längd'} över tid">${ticks}${yt}<path d="${path}" fill="none" stroke="var(--${key==='weight'?'fly':'lake2'})" stroke-width="2.5"/>${pts.map(p=>`<circle cx="${X(p.t)}" cy="${Y(p.v)}" r="5" fill="var(--${key==='weight'?'fly':'lake2'})"><title>${p.d}: ${fmt(p.v,3)} ${unit}</title></circle>`).join('')}</svg>`;
}
function openIndView(id){
  const d=$('#indView');const i=indivs.find(x=>x.id===id);if(!i)return;
  const RS={limit:10,res:null,done:0,note:''};
  const draw=()=>{const st=indivStats(id),L=st.L;
    const span=st.first&&st.last&&st.first!==st.last?Math.round((new Date(st.last.d)-new Date(st.first.d))/864e5):0;
    const byS={V:[],H:[],'':[]};for(const ph of indivPhotos(id))byS[ph.side].push(ph);
    $('#ivBody').innerHTML=`<div class="ivhead"><h2 id="ivTitle" tabindex="-1" autofocus>${esc(i.name)}</h2><button type="button" class="btn small" id="ivEdit">Ändra</button></div>
      <p class="sub" style="margin:0 0 12px">${esc(i.species||'')} · ${esc(i.water||'')}</p>
      <div class="kpis"><div class="kpi"><b>${st.n}</b><span>${st.n===1?'fångst':'fångster'}</span></div>${st.big?`<div class="kpi"><b>${fmt(st.big.c.weight,3)} kg</b><span>tyngst, ${esc(st.big.d)}</span></div>`:''}${st.perYear!=null?`<div class="kpi"><b>${st.perYear>=0?'+':''}${fmt(st.perYear,2)} kg</b><span>per år</span></div>`:''}${span?`<div class="kpi"><b>${span>730?fmt(span/365.25,1)+' år':span+' d'}</b><span>mellan första och senaste</span></div>`:''}</div>
      ${i.notes?`<p class="ivnotes"><b>Kännetecken:</b> ${esc(i.notes)}</p>`:''}
      ${growthSvg(L,'weight','kg')?`<h3 class="wsub">Vikt över tid</h3>${growthSvg(L,'weight','kg')}`:'<p class="sub">Tillväxtkurvan visas när fisken är vägd vid minst två fångster.</p>'}
      ${growthSvg(L,'length','cm')?`<h3 class="wsub">Längd över tid</h3>${growthSvg(L,'length','cm')}`:''}
      <h3 class="wsub">Fångster</h3><div class="scroll"><table><thead><tr><th>Datum</th><th>Vikt</th><th>Längd</th>${L.some(x=>x.c.girth!=null)?'<th>Omkrets</th>':''}<th>Swim</th><th>Bete</th></tr></thead><tbody>${L.map((x,n)=>{const pw=n?L.slice(0,n).reverse().find(y=>y.c.weight!=null):null;const dw=pw&&x.c.weight!=null?x.c.weight-pw.c.weight:null;
        return `<tr data-ivp="${esc(x.p.id)}"><td class="n">${esc(x.d)}</td><td class="n">${x.c.weight!=null?fmt(x.c.weight,3)+' kg':'–'}${dw!=null?` <span class="${dw>=0?'up':'down'}">${dw>=0?'+':''}${fmt(dw,3)}</span>`:''}</td><td class="n">${x.c.length!=null?fmt(x.c.length)+' cm':'–'}</td>${L.some(y=>y.c.girth!=null)?`<td class="n">${x.c.girth!=null?fmt(x.c.girth)+' cm':'–'}</td>`:''}<td>${esc(x.p.spot||'–')}</td><td>${esc(x.c.bait||'')}</td></tr>`}).join('')}</tbody></table></div>
      ${['V','H',''].filter(s=>byS[s].length).map(s=>`<h3 class="wsub">${s?SIDE_LBL[s]+' sida':'Bilder utan angiven sida'}</h3><div class="iphs">${byS[s].map(ph=>photoTile(ph)).join('')}</div>`).join('')}
      ${(()=>{const rc=recapCandidates(i);if(!rc.length)return `<h3 class="wsub">Hitta fler fångster av ${esc(i.name)}</h3><p class="sub">Det finns inga andra ${esc((i.species||'fiskar').toLowerCase())} med bild i ${esc(i.water||'samma vatten')} som inte redan är kopplade till en individ.</p>`;
        const aiOn=claudeKey()&&indivPhotos(id).length,res=RS.res,shown=RS.res?rc.filter(x=>RS.res[x.c.id]).sort((a,b)=>RS.res[b.c.id].score-RS.res[a.c.id].score):rc.slice(0,RS.limit);
        return `<h3 class="wsub">Hitta fler fångster av ${esc(i.name)}</h3>
        <p class="sub" style="margin:0 0 8px">${rc.length} ${rc.length===1?'fångst':'fångster'} av samma art med bild i ${esc(i.water||'samma vatten')} är inte kopplade till någon individ.${aiOn?'':(claudeKey()?' Lägg till en bild på individen för att kunna söka med AI.':' Med en egen Anthropic-nyckel (Inställningar) kan AI leta åt dig.')}</p>
        ${aiOn?`<div class="aibox"><div class="row"><button type="button" class="btn" id="ivAI">🔍 Sök med AI${RS.done?' bland '+Math.min(8,rc.length-RS.done)+' till':' bland de '+Math.min(8,rc.length)+' troligaste'}</button>${RS.res?'<button type="button" class="btn ghost" id="ivAIclr">Visa alla</button>':''}</div><span class="sub" id="ivAiSt">${esc(RS.note||'Claude jämför individens bilder med fångsterna, 8 åt gången. Debiteras ditt Anthropic-konto.')}</span></div>`:''}
        <div class="icands">${shown.map(x=>{const m=res&&res[x.c.id];return `<div class="icand">${photoTile({id:cPhotos(x.c)[0],side:(x.c.sides||{})[cPhotos(x.c)[0]]||''})}<div class="icinfo"><b>${esc(x.d)}</b> <span class="sub">· ${esc(x.p.water||'')}${x.p.spot?' · '+esc(x.p.spot):''}</span><br><span class="sub">${x.c.weight!=null?fmt(x.c.weight,3)+' kg':'ej vägd'}${x.c.length!=null?', '+fmt(x.c.length)+' cm':''}${x.c.bait?' · '+esc(x.c.bait):''}</span>
          ${m?`<div class="aires ${m.verdict}"><b>${m.score} %</b> ${{samma:'troligen samma fisk',mojlig:'möjlig',olik:'troligen inte samma'}[m.verdict]||''}${m.reasons&&m.reasons.length?`<ul>${m.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}</div>`:''}</div>
          <div class="icbtns">${indivPhotos(id).length?`<button type="button" class="btn small" data-rcmp="${esc(x.c.id)}">Jämför</button>`:''}<button type="button" class="btn small primary" data-rlink="${esc(x.c.id)}">Koppla</button></div></div>`}).join('')}</div>
        ${!RS.res&&rc.length>RS.limit?`<button type="button" class="btn small" id="ivMore">Visa fler (${rc.length-RS.limit})</button>`:''}`})()}
      <div class="row wbtns"><button type="button" class="btn" id="ivMerge">Slå ihop med…</button><button type="button" class="btn" id="ivDel">Ta bort individ</button><button type="button" class="btn primary" id="ivClose">Stäng</button></div>`;
    hydrateImgs($('#ivBody'));
    $('#ivClose').onclick=()=>d.close();
    const findC=cid=>recapCandidates(i).find(x=>x.c.id===cid);
    if($('#ivMore'))$('#ivMore').onclick=()=>{RS.limit+=20;draw()};
    if($('#ivAIclr'))$('#ivAIclr').onclick=()=>{RS.res=null;draw()};
    $('#ivBody').querySelectorAll('[data-rcmp]').forEach(b=>b.onclick=()=>{const x=findC(b.dataset.rcmp);if(!x)return;const m=RS.res&&RS.res[x.c.id];
      openCompare(indivPhotos(id),cPhotos(x.c).map(ph=>({id:ph,side:(x.c.sides||{})[ph]||'',d:x.d,w:x.c.weight})),{title:x.d,leftLbl:i.name,regions:m&&m.regions,onPick:()=>link(x)})});
    const link=async x=>{x.c.indiv=id;x.p.updatedAt=new Date().toISOString();await put('passes',x.p);refresh();autoSync();if(RS.res)delete RS.res[x.c.id];toast(`Fångsten ${x.d} kopplades till ${i.name}`);draw();if(ui.tab==='indiv')renderIndivs();if(ui.tab==='pass')renderList()};
    $('#ivBody').querySelectorAll('[data-rlink]').forEach(b=>b.onclick=()=>{const x=findC(b.dataset.rlink);if(x)link(x)});
    if($('#ivAI'))$('#ivAI').onclick=async()=>{const rc=recapCandidates(i),batch=rc.slice(RS.done,RS.done+8);if(!batch.length){RS.done=0;return draw()}
      $('#ivAI').disabled=true;$('#ivAiSt').textContent=`Claude jämför ${batch.length} fångster, det kan ta en halv minut…`;
      try{const r=await aiFindRecaptures(i,batch);RS.res=RS.res||{};for(const m of r.matches)RS.res[m.id]=m;RS.done+=batch.length;if(RS.done>=rc.length)RS.done=0;
        const hits=r.matches.filter(m=>m.verdict!=='olik').length;RS.note=(hits?`${hits} ${hits===1?'möjlig träff':'möjliga träffar'}. `:'Inga troliga träffar bland dessa. ')+r.note;draw();$('#ivAI')?.scrollIntoView({block:'start'})}
      catch(e){$('#ivAI').disabled=false;$('#ivAiSt').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
    $('#ivBody').querySelectorAll('[data-ivp]').forEach(r=>r.onclick=()=>{d.close();openView(r.dataset.ivp)});
    $('#ivEdit').onclick=()=>{$('#ivBody').insertAdjacentHTML('afterbegin',`<div class="ivform"><label>Namn<input id="ivName" value="${esc(i.name)}"></label><label>Kännetecken<textarea id="ivNotes" rows="3" placeholder="T.ex. tre stora fjäll vid ryggfenan, hack i stjärtfenan">${esc(i.notes||'')}</textarea></label><div class="row"><button type="button" class="btn primary" id="ivSave">Spara</button></div></div>`);$('#ivEdit').remove();
      $('#ivSave').onclick=async()=>{const n=$('#ivName').value.trim();if(!n){toast('Namnet kan inte vara tomt');return}i.name=n;i.notes=$('#ivNotes').value.trim();await saveRec(i);draw();if(ui.tab==='indiv')renderIndivs()}};
    $('#ivDel').onclick=async()=>{if(!confirm(`Ta bort ${i.name}? Fångsterna finns kvar men kopplas loss från individen.`))return;const now=new Date().toISOString();
      for(const p of passes)if((p.catches||[]).some(c=>c.indiv===id)){for(const c of p.catches)if(c.indiv===id)delete c.indiv;p.updatedAt=now;await put('passes',p)}
      const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t);refresh();d.close();autoSync();render();toast('Individen togs bort')};
    $('#ivMerge').onclick=()=>{const others=indivs.filter(x=>x.id!==id&&baseName(x.species||'').toLowerCase()===baseName(i.species||'').toLowerCase()&&normS(x.water)===normS(i.water));if(!others.length){toast('Det finns inga andra individer av samma art i samma vatten');return}
      $('#ivBody').insertAdjacentHTML('beforeend',`<div class="ivform"><label>Slå ihop ${esc(i.name)} med<select id="ivMt">${others.map(o=>`<option value="${esc(o.id)}">${esc(o.name)} (${indivStats(o.id).n} fångster)</option>`).join('')}</select></label><p class="sub">Alla fångster flyttas till den valda individen och ${esc(i.name)} tas bort.</p><div class="row"><button type="button" class="btn primary" id="ivMgo">Slå ihop</button></div></div>`);
      $('#ivMgo').onclick=async()=>{const to=$('#ivMt').value,tgt=indivs.find(x=>x.id===to);const now=new Date().toISOString();
        for(const p of passes)if((p.catches||[]).some(c=>c.indiv===id)){for(const c of p.catches)if(c.indiv===id)c.indiv=to;p.updatedAt=now;await put('passes',p)}
        if(i.notes&&!(tgt.notes||'').includes(i.notes)){tgt.notes=[tgt.notes,i.notes].filter(Boolean).join('\n');await saveRec(tgt)}
        const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t);refresh();autoSync();d.close();render();toast(`Ihopslagen med ${tgt.name}`);openIndView(to)};
      $('#ivMt').scrollIntoView({block:'center'})};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- inköpslista ---------- */
/* Sakerna sparas som egna poster (kind 'shop') bland passen, så de synkas som allt annat. */
const shopKey=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
let shopSyncT;const shopSync=()=>{clearTimeout(shopSyncT);shopSyncT=setTimeout(autoSync,1500)};
async function shopPut(it){it.updatedAt=new Date().toISOString();await put('passes',it);all=all.filter(x=>x.id!==it.id).concat(it);refresh();shopSync()}
async function shopDel(ids){const now=new Date().toISOString();for(const id of ids){const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t)}refresh();shopSync()}
function shopBadge(){const n=shop.filter(x=>!x.done).length,b=$('#shopBadge');if(b){b.hidden=!n;b.textContent=n}const m=$('#moreBadge');if(m){m.hidden=!n;m.textContent=n}}
async function shopAdd(text){
  text=text.trim().replace(/\s+/g,' ');if(!text)return;
  const k=shopKey(text),same=shop.find(x=>shopKey(x.text)===k);
  if(same&&!same.done){toast(`${same.text} står redan på listan`);return}
  {let h=[];try{h=JSON.parse(ls.get('fd_shophist')||'[]')}catch{}h=[text,...h.filter(x=>shopKey(x)!==k)].slice(0,150);ls.set('fd_shophist',JSON.stringify(h))}
  if(same){same.done=false;same.doneAt=null;same.text=text;same.addedAt=new Date().toISOString();await shopPut(same)}
  else await shopPut({id:uid(),kind:'shop',text,done:false,addedAt:new Date().toISOString(),createdAt:new Date().toISOString()});
  renderShop();shopBadge();
}
function renderShop(){
  const open=shop.filter(x=>!x.done).sort((a,b)=>(a.addedAt||'').localeCompare(b.addedAt||''));
  const done=shop.filter(x=>x.done).sort((a,b)=>(b.doneAt||'').localeCompare(a.doneAt||''));
  const row=x=>`<li class="sitem${x.done?' done':''}"><label><input type="checkbox" data-shop="${esc(x.id)}"${x.done?' checked':''}><span>${esc(x.text)}</span></label><button type="button" class="sdel" data-sdel="${esc(x.id)}" aria-label="Ta bort ${esc(x.text)}">×</button></li>`;
  $('#shopList').innerHTML=`${open.length?`<ul class="slist">${open.map(row).join('')}</ul>`:`<div class="empty">${done.length?'Allt är handlat.':'Listan är tom. Skriv upp det du behöver köpa när du kommer på det, och bocka av när du handlat.'}</div>`}
   ${done.length?`<div class="sdone"><div class="row" style="justify-content:space-between;align-items:center"><h3>Handlat (${done.length})</h3><button type="button" class="btn small" id="shopClear">Rensa handlat</button></div><ul class="slist">${done.slice(0,50).map(row).join('')}</ul><p class="sub">Bocka ur en sak för att lägga tillbaka den på listan.</p></div>`:''}`;
  /* förslag: sådant du skrivit förut men som inte står på listan nu */
  let hist=[];try{hist=JSON.parse(ls.get('fd_shophist')||'[]')}catch{}
  const seen=new Set(open.map(o=>shopKey(o.text))),sug=[];for(const t of [...hist,...shop.map(x=>x.text)]){const k=shopKey(t);if(!seen.has(k)){seen.add(k);sug.push(t)}}
  $('#shopSug').innerHTML=sug.map(t=>`<option value="${esc(t)}">`).join('');
  $('#shopList').querySelectorAll('[data-shop]').forEach(c=>c.onchange=async()=>{const it=shop.find(x=>x.id===c.dataset.shop);if(!it)return;it.done=c.checked;it.doneAt=c.checked?new Date().toISOString():null;if(!c.checked)it.addedAt=new Date().toISOString();await shopPut(it);c.closest('li').classList.toggle('done',c.checked);setTimeout(()=>{renderShop();shopBadge()},c.checked?350:0)});
  $('#shopList').querySelectorAll('[data-sdel]').forEach(b=>b.onclick=async()=>{await shopDel([b.dataset.sdel]);renderShop();shopBadge()});
  const cl=$('#shopClear');if(cl)cl.onclick=async()=>{await shopDel(done.map(x=>x.id));toast('Handlade saker borttagna');renderShop();shopBadge()};
}
$('#shopForm').onsubmit=async e=>{e.preventDefault();const i=$('#shopIn');const v=i.value;i.value='';await shopAdd(v);i.focus()};

/* ---------- välkomstruta och nyheter ---------- */
function showWelcome(kind){
  const d=$('#welcome');if(!d||d.open)return;
  if((kind==='news'||kind==='newsall')&&NYHET){
    const seen=ls.get('fd_news')||'',valid=/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(seen);
    let E2=kind==='newsall'?NYHETER:valid?NYHETER.filter(n=>n.id>seen):NYHETER.slice(0,1);if(!E2.length)E2=NYHETER.slice(0,1);
    const more=kind!=='newsall'&&E2.length>8;if(more)E2=E2.slice(0,8);
    const dl=id=>{const d=new Date(id.slice(0,10)+'T12:00:00');return d.getDate()+' '+['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'][d.getMonth()]};
    $('#wBody').innerHTML=`<h2 id="wTitle" tabindex="-1" autofocus>${NYHET.titel}</h2><p class="sub" style="margin:-2px 0 8px">${kind==='newsall'?'Alla ändringar, senaste först.':valid&&E2.length>1?'Sedan ditt senaste besök.':''}</p>
      ${E2.map((n,k)=>`${E2.length>1?`<h3 class="wver">${dl(n.id)} <span class="sub">· version ${esc(n.id)}</span></h3>`:''}<ul class="wnews">${n.punkter.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}
      ${more?'<p class="sub">…och fler ändringar tidigare. Hela loggen finns under Inställningar.</p>':''}
      ${(NYHET.kommande||[]).length?`<h3 class="wsub">På gång</h3><ul class="wnews">${NYHET.kommande.map(x=>`<li>${x}</li>`).join('')}</ul>${NYHET.kommandeNot?`<p class="sub">${NYHET.kommandeNot}</p>`:''}`:''}
      <div class="row wbtns"><button type="button" class="btn primary" id="wClose">Okej</button></div>`;
  }else{
    const V=VALKOMMEN;
    $('#wBody').innerHTML=`<h2 id="wTitle" tabindex="-1" autofocus>${V.titel}</h2><p class="wintro">${V.intro}</p>
      ${V.delar.map(x=>`<div class="wpart"><span class="wico" aria-hidden="true">${x.ikon}</span><div><h3>${x.rubrik}</h3><p>${x.text}</p></div></div>`).join('')}
      <div class="row wbtns"><button type="button" class="btn" id="wSync">Ställ in synk</button><button type="button" class="btn primary" id="wClose">Kom igång</button></div>`;
    $('#wSync').onclick=()=>{closeWelcome();setTab('sync')};
  }
  $('#wClose').onclick=closeWelcome;
  d.onclose=()=>{ls.set('fd_welcome','1');if(NYHET)ls.set('fd_news',NYHET.id)};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
function closeWelcome(){const d=$('#welcome');if(d.close)d.close();else{d.removeAttribute('open');d.onclose()}}
/* Kör fn först när inget formulär, live-läge eller dialog är öppet. */
function whenIdle(fn){if(!busy())return fn();const t=setInterval(()=>{if(!busy()){clearInterval(t);setTimeout(()=>{if(!busy())fn();else whenIdle(fn)},800)}},2000)}
function maybeWelcome(existing){
  if(!ls.get('fd_welcome')&&!existing)return showWelcome('welcome');
  if(!ls.get('fd_welcome'))ls.set('fd_welcome','1');
  {const seen=ls.get('fd_news')||'';if(NYHET&&seen!==NYHET.id&&!(/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(seen)&&seen>NYHET.id))whenIdle(()=>showWelcome('news'))}
  setTimeout(()=>whenIdle(()=>{try{maybeAskGoals()}catch(e){console.error(e)}}),900);
}

/* ---------- inställningar ---------- */
function renderPrefs(){
  const seg=(k,opts)=>`<div class="pseg" role="radiogroup">${opts.map(([v,l])=>`<button type="button" role="radio" aria-checked="${prefs[k]===v}" data-pref="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const tog=(k,l,d)=>`<label class="ptog"><input type="checkbox" data-pref="${k}"${prefs[k]?' checked':''}><span><b>${l}</b><br><span class="sub">${d}</span></span></label>`;
  $('#prefs').innerHTML=`
   <div class="psect"><h3>Utseende</h3>${seg('theme',[['auto','Som enheten'],['light','Ljust'],['dark','Mörkt']])}<p class="sub">"Som enheten" följer telefonens eller datorns inställning för mörkt läge.</p></div>
   <div class="psect"><h3>Diagram på passkorten</h3>${seg('spark',[['pressure','Lufttryck'],['temp','Temperatur'],['wind','Vind'],['cloud','Moln'],['precip','Nederbörd'],['off','Inget']])}
     <p class="sub">Diagrammet visar några timmar före, under (ljust fält) och efter passet. Orange prickar är fångster.</p><div id="prefDemo"></div></div>
   <div class="psect"><h3>Passkorten</h3>${tog('wx','Väderrad','Väder, vind, tryck och månfas under rubriken.')}${tog('thumbs','Bilder','Små bilder på fångsterna.')}</div>
   <div class="psect"><h3>Passformuläret</h3><p class="sub" style="margin:0 0 6px">Fisketypen styr också: wraps och riktmärke döljs vid is och båt i Enkelt, och knappen Min position nu visas bara där.</p>${seg('form',[['enkel','Enkelt'],['avancerad','Avancerat']])}<p class="sub"><b>Enkelt</b> visar det viktigaste: plats, tid, art, vikt, bete och bild. Resten finns bakom Mer om passet och Mer… på varje fisk, och fält du redan fyllt i visas alltid. <b>Avancerat</b> visar alla fält direkt.</p></div>
   <div class="psect"><h3>Under passet</h3>${tog('seen','Sedd fisk','Logga fisk du ser men inte fångar: följare, hopp, bubblor eller fisk i ytan. Ger en knapp i live-läget och + Sedd fisk i passformuläret.')}</div>
   <div class="psect"><h3>Startsidan Idag</h3><p class="sub" style="margin:0 0 6px">Välj vad som ska visas på startsidan.</p><div class="idset">${IDAG_PARTS.map(([k,l])=>`<label><input type="checkbox" data-idag="${k}"${(prefs.idag||{})[k]!==false?' checked':''}> ${l}</label>`).join('')}</div></div>
   <div class="psect"><h3>Wraps</h3><label class="wrapset">Ett wrap är<input id="pWrapFt" type="number" min="1" max="30" step="0.5" inputmode="decimal" value="${prefs.wrapFt}">fot <span class="sub" id="pWrapM">(≈ ${fmt(prefs.wrapFt*FT,2)} m)</span></label>
     <p class="sub">Standard är 12 fot, ett vanligt avstånd mellan wrapstickorna. Ändringen gäller fiskar du registrerar från och med nu, redan sparade fiskar behåller sin längd.</p></div>
   <div class="psect"><h3>AI-identifiering av fiskar</h3>
     <p>Har du ett konto hos <b>Anthropic</b> kan du låta AI-modellen Claude jämföra fjällmönster och kännetecken när du kopplar en fångst till en individ. Det är frivilligt och kostar ungefär 1–2 kr per jämförelse, som dras från ditt eget Anthropic-konto.</p>
     <p class="sub">Nyckeln sparas bara på den här enheten och synkas inte. Bilderna skickas direkt från enheten till Anthropic och inte till någon annan. Skapa en nyckel på console.anthropic.com under API Keys.</p>
     <div class="row aikey"><input id="pAiKey" type="password" autocomplete="off" placeholder="${claudeKey()?'Nyckel sparad ('+esc(claudeKey().slice(0,10))+'…)':'sk-ant-…'}"><button type="button" class="btn primary" id="pAiSave">Spara</button>${claudeKey()?'<button type="button" class="btn" id="pAiDel">Ta bort</button>':''}</div>
     ${claudeKey()?`<p class="sub" style="margin-top:12px">Med nyckel märks nya fiskbilder automatiskt med vilken sida av fisken som syns. ${(()=>{const n=photosWithoutSide().length;return n?`${n} sparade ${n===1?'bild saknar':'bilder saknar'} sida.</p><div class="row"><button type="button" class="btn" id="pSides">Fastställ sida på ${n===1?'bilden':'alla '+n+' bilder'}</button><span class="sub" id="pSidesSt">Ungefär ${fmt(Math.max(.1,n*.03),1)} kr.</span></div>`:'Alla sparade fiskbilder har en sida.</p>'})()}`:''}</div>
   <div class="psect"><h3>Information</h3><div class="row"><button type="button" class="btn" id="pWelcome">Visa välkomstinformationen</button>${NYHET?'<button type="button" class="btn" id="pNews">Visa alla nyheter</button>':''}</div></div>`;
  $('#pWrapFt').onchange=e=>{const v=num(e.target.value);if(v&&v>0&&v<=30){prefs.wrapFt=v;savePrefs();$('#pWrapM').textContent=`(≈ ${fmt(v*FT,2)} m)`;toast(`Ett wrap = ${fmt(v)} fot`)}else e.target.value=prefs.wrapFt};
  $('#pAiSave').onclick=()=>{const v=$('#pAiKey').value.trim();if(!v){toast('Klistra in nyckeln först');return}if(!/^sk-ant-/.test(v)){toast('Nyckeln ska börja med sk-ant-');return}ls.set('fd_claude_key',v);toast('Nyckeln sparades på den här enheten');renderPrefs()};
  if($('#pSides'))$('#pSides').onclick=()=>fillSides($('#pSides'),$('#pSidesSt'));
  if($('#pAiDel'))$('#pAiDel').onclick=()=>{ls.del('fd_claude_key');toast('Nyckeln togs bort');renderPrefs()};
  $('#prefs').querySelectorAll('[data-idag]').forEach(i=>i.onchange=()=>{prefs.idag={...(prefs.idag||{}),[i.dataset.idag]:i.checked};savePrefs()});
  $('#pWelcome').onclick=()=>showWelcome('welcome');if(NYHET)$('#pNews').onclick=()=>showWelcome('newsall');
  const demo=passes.filter(p=>p.weather&&p.weather.series).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
  const dm=$('#prefDemo');
  if(demo&&prefs.spark!=='off'){dm.innerHTML=`<p class="sub" style="margin:10px 0 2px">Exempel: ${esc(demo.water||'')} ${esc(demo.date)}</p><div class="spark card-demo" data-spark="${esc(demo.id)}"></div>`;drawSpark(dm.querySelector('.spark'),demo)}
  $('#prefs').querySelectorAll('button[data-pref]').forEach(b=>b.onclick=()=>{prefs[b.dataset.pref]=b.dataset.v;savePrefs();applyTheme();renderPrefs()});
  $('#prefs').querySelectorAll('input[data-pref]').forEach(b=>b.onchange=()=>{prefs[b.dataset.pref]=b.checked;savePrefs()});
}

/* ---------- statistics ---------- */
/* Storleksfilter i statistiken: bara fiskar vars vikt, längd eller omkrets ligger inom intervallet räknas.
   Passen kopieras med de fiskar som passar, så att all statistik nedströms räknar som vanligt. */
const SIZE_UNIT={weight:'kg',length:'cm',girth:'cm'},SIZE_NAME={weight:'vikt',length:'längd',girth:'omkrets'};
function sizeFilter(){const k=ui.sSize;if(!k)return null;const lo=num(ui.sMin),hi=num(ui.sMax);if(lo==null&&hi==null)return null;
  const ok=c=>{const v=c[k];return v!=null&&(lo==null||v>=lo)&&(hi==null||v<=hi)};
  const txt=lo!=null&&hi!=null?`${fmt(lo)}–${fmt(hi)} ${SIZE_UNIT[k]}`:lo!=null?`från ${fmt(lo)} ${SIZE_UNIT[k]}`:`upp till ${fmt(hi)} ${SIZE_UNIT[k]}`;
  return {k,ok,txt}}
function renderStats(){
  const sp=ui.sSpecies,SZ=sizeFilter();
  const per=ui.sPeriod,f=per==='custom'?(ui.sFrom||'0000-01-01'):per?per+'-01-01':'',t=per==='custom'?(ui.sTo||'9999-12-31'):per?per+'-12-31':'';
  const inPer=p=>!per||(p.date<=t&&(p.dateEnd||p.date)>=f);
  const perTxt=!per?'':per==='custom'?`${ui.sFrom?esc(ui.sFrom):'början'} – ${ui.sTo?esc(ui.sTo):'idag'}`:'helår '+per;
  const L0=modelPasses(passes.filter(p=>(!ui.sWater||p.water===ui.sWater)&&inPer(p)),sp);
  const noSize=SZ?L0.reduce((a,p)=>a+(p.catches||[]).filter(c=>(!sp||c.species===sp)&&c[SZ.k]==null).length,0):0;
  const L=SZ?L0.map(p=>({...p,catches:(p.catches||[]).filter(SZ.ok)})):L0;
  const el=$('#stats');
  if(!L.length){el.innerHTML=`<div class="empty">${per?'Inga pass under vald period'+(ui.sWater||sp?' med valda filter':'')+'.':'Inga pass att räkna på ännu.'}</div>`;return}
  const M=buildModel(L,sp);
  const catches=L.flatMap(p=>(p.catches||[]).filter(c=>!sp||c.species===sp).map(c=>({...c,p})));
  const nFish=catches.reduce((s,c)=>s+cnt(c),0);
  const hours=L.reduce((s,p)=>{if(!p.start||!p.end)return s;let d=hm(p.end)-hm(p.start)+(p.dateEnd&&p.dateEnd>p.date?(new Date(p.dateEnd)-new Date(p.date))/6e4:0);if(d<0)d+=1440;return s+d/60},0);
  const withW=L.filter(p=>p.weather).length;
  const missing=passes.filter(p=>!p.weather&&p.lat!=null&&!p.sample&&!p.pbOnly);
  const noPos=watersList().filter(w=>passes.some(p=>p.water===w&&!p.pbOnly)&&!passes.some(p=>p.water===w&&p.lat!=null));
  const kg=catches.filter(c=>c.weight!=null);
  // month of year
  const mo=MON.map(()=>({n:0,c:0}));L.forEach(p=>{const m=+p.date.slice(5,7)-1;mo[m].n++;mo[m].c+=nCatch(p,sp)});
  const moMax=Math.max(...mo.map(m=>m.n?m.c/m.n:0),.01);
  // hour histogram
  const hr=Array(24).fill(0);catches.forEach(c=>{if(c.time)hr[parseInt(c.time)]++});
  const hrMax=Math.max(...hr,1);const hrFirst=hr.findIndex(v=>v>0),hrLast=23-[...hr].reverse().findIndex(v=>v>0);
  const h0=hrFirst<0?5:Math.max(0,hrFirst-1),h1=hrFirst<0?22:Math.min(23,hrLast+1);
  // baits
  const bait={};catches.forEach(c=>{const b=(c.bait||c.p.bait||'').trim();if(!b)return;const o=bait[b]||(bait[b]={n:0,sp:new Set(),big:null});o.n+=cnt(c);if(c.species)o.sp.add(c.species);if(!o.big||(c.weight??0)>(o.big.weight??0))o.big=c});
  const baits=Object.entries(bait).sort((a,b)=>b[1].n-a[1].n).slice(0,8);
  const facs=FACTORS.filter(F=>M.stats[F.k].some(b=>b.n>0)).sort((a,b)=>informativeness(M,b)-informativeness(M,a));
  el.innerHTML=`
  ${SZ?`<div class="notice sznote"><span>Bara fiskar med ${SIZE_NAME[SZ.k]} ${SZ.txt}${sp?' ('+esc(sp)+')':''} räknas.${noSize?` ${noSize} fisk${noSize===1?'':'ar'} utan ${SIZE_NAME[SZ.k]} är inte med.`:''}</span><button type="button" class="btn small" id="szClear">Visa alla storlekar</button></div>`:''}
  <div class="kpis">
    <div class="kpi"><b>${L.length}</b><span>pass${perTxt?' '+perTxt:''}${hours?`, ${fmt(hours,0)} timmar`:''}</span></div>
    <div class="kpi"><b>${pct(M.ys/L.length)}</b><span>av passen gav ${sp?esc(sp):'fisk'}${SZ?' '+SZ.txt:''}</span></div>
    <div class="kpi"><b>${fmt(nFish/L.length,2)}</b><span>fisk per pass</span></div>
    <div class="kpi"><b>${hours?fmt(nFish/hours,2):nFish}</b><span>${hours?'fisk per timme':'fiskar totalt'}</span></div>
    <div class="kpi"><b>${catches.filter(isRegga).length}</b><span>reggor${Object.keys(regSettings().limits||{}).length?'':' (sätt gränser under Personliga rekord)'}</span></div>
    <div class="kpi"><b>${kg.length?fmt(kg.reduce((s,c)=>s+c.weight,0)/kg.length,2)+' kg':'–'}</b><span>snittvikt</span></div>
  </div>
  ${(()=>{const n=checkItems().length;return n?`<div class="notice chknote"><span>${n===1?'1 värde ser felskrivet ut':n+' värden ser felskrivna ut'} och kan ge konstig statistik, till exempel en vikt i gram eller ett pass som räcker i månader.</span><button class="btn small" id="chkOpen">Visa och rätta</button></div>`:''})()}
  ${noPos.length?`<div class="notice"><span>${noPos.length} vattendrag saknar position, så deras pass får inget väder: ${esc(noPos.slice(0,6).join(', '))}${noPos.length>6?' m.fl.':''}.</span><button class="btn small" id="goPos">Sätt positioner</button></div>`:''}
  ${missing.length?`<div class="notice"><span>${missing.length} pass har plats men saknar väder. Statistik och prognos blir bättre med väder på alla pass.</span><button class="btn small" id="fillWx">Hämta väder för alla</button></div>`:''}
  <h2 class="sec">Vad ger fisk?</h2>
  <p class="sub" style="margin:0">Andel pass med fångst per förhållande${sp?` (pass med målart eller fångst ${esc(sp)})`:''}. Strecket är ditt snitt (${pct(M.base)}). Bleka rader har färre än tre pass. Ordnat efter var din data visar störst skillnad. ${withW} av ${L.length} pass har väderdata.</p>
  <div class="factors">${facs.map(F=>{const S=M.stats[F.k];return `<div class="factor"><h3>${F.name}</h3>${S.map((s,i)=>{if(!s.n)return '';const r=s.y/s.n,sm=smooth(s,M.base);const cls=sm>M.base+.05?'up':sm<M.base-.05?'dn':'';const tip=`${esc(F.bins[i])}: ${s.y} av ${s.n} pass gav ${sp?esc(sp):'fisk'} (${pct(r)}). ${s.c} fisk${s.c===1?'':'ar'}, ${fmt(s.c/s.n,1)} per pass. Ditt snitt: ${pct(M.base)} av passen.`;return `<div class="frow${s.n<3?' few':''}" data-tip="${tip}" tabindex="0"><span class="fl">${esc(F.bins[i])}<small>${s.n} pass · ${fmt(s.c/s.n,1)} fisk/pass</small></span><span class="fbar"><i class="${cls}" style="width:${Math.max(2,r*100)}%"></i><b style="left:${M.base*100}%"></b></span><span class="fv">${pct(r)}</span></div>`}).join('')}</div>`}).join('')}</div>
  <div class="grid2">
    <div><h2 class="sec">Säsong</h2><p class="sub" style="margin:0">Fisk per pass och månad, alla år. Siffran under är antal pass.</p>
      <div class="cols">${mo.map((m,i)=>{const v=m.n?m.c/m.n:0;return `<div class="${v===moMax&&v>0?'hi':''}"${m.n?` data-tip="${MONL[i][0].toUpperCase()+MONL[i].slice(1)}: ${m.c} fisk${m.c===1?'':'ar'} på ${m.n} pass, ${fmt(v,2)} per pass" tabindex="0"`:''}>${m.n?`<em>${fmt(v,1)}</em>`:''}<i style="height:${v/moMax*100}%"></i></div>`}).join('')}</div>
      <div class="colx">${mo.map((m,i)=>`<span>${MON[i].slice(0,1).toUpperCase()}<br>${m.n||''}</span>`).join('')}</div></div>
    <div><h2 class="sec">När hugger det?</h2><p class="sub" style="margin:0">Fångster per klockslag (${catches.filter(c=>c.time).length} med tid).</p>
      <div class="cols">${hr.slice(h0,h1+1).map((v,k)=>`<div class="${v===hrMax&&v>0?'hi':''}"${v?` data-tip="Kl ${pad2(h0+k)}–${pad2((h0+k+1)%24)}: ${v} fisk${v===1?'':'ar'} (${pct(v/catches.filter(c=>c.time).length)} av fiskarna med tid)" tabindex="0"`:''}>${v?`<em>${v}</em>`:''}<i style="height:${v/hrMax*100}%"></i></div>`).join('')}</div>
      <div class="colx">${hr.slice(h0,h1+1).map((v,i)=>`<span>${(h0+i)%3===0?pad2(h0+i):''}</span>`).join('')}</div></div>
  </div>
  <h2 class="sec" style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">Bete <button type="button" class="btn small" id="baitClean">Städa beten</button></h2>
  ${baits.length?`<div class="scroll"><table><thead><tr><th>Bete</th><th>Fisk</th><th>Arter</th><th>Största</th></tr></thead><tbody>${baits.map(([b,o])=>`<tr><td><b>${esc(b)}</b></td><td class="n">${o.n}</td><td>${esc([...o.sp].join(', '))}</td><td class="n">${o.big?catchTxt(o.big):''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">Fyll i bete på passen eller fångsterna så visas de här.</p>'}
  ${rodStatsHtml(L,sp)}
  ${SZ?'':landStatsHtml(L,sp)}
  ${SZ?'':seenStatsHtml(L,sp)}
  <p style="height:40px"></p>`;
  const szc=$('#szClear');if(szc)szc.onclick=()=>{ui.sSize='';ui.sMin='';ui.sMax='';syncSizeUi();renderStats()};
  el.querySelectorAll('[data-rodby]').forEach(b=>b.onclick=()=>{ui.sRodBy=b.dataset.rodby;renderStats()});
  el.querySelectorAll('[data-lostby]').forEach(b=>b.onclick=()=>{const y=window.scrollY;ui.sLostBy=b.dataset.lostby;renderStats();window.scrollTo(0,y)});
  const fb=$('#fillWx');if(fb)fb.onclick=()=>fillWeather(missing,fb);
  const bc=$('#baitClean');if(bc)bc.onclick=()=>openBaitClean();
  const gp=$('#goPos');if(gp)gp.onclick=()=>setTab('vatten');
  const co=$('#chkOpen');if(co)co.onclick=openCheck;
}
/* Siffrorna bakom en stapel: [data-tip] visar en liten ruta när musen är över (dator) eller vid tryck (mobil) */
const tipBox=(()=>{let el=null,cur=null;
  const hide=()=>{if(el)el.hidden=true;cur=null};
  const show=t=>{if(!el){el=document.createElement('div');el.className='tipbox';el.setAttribute('role','tooltip');document.body.append(el)}
    cur=t;el.textContent=t.dataset.tip;el.hidden=false;const r=t.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
    let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(x,innerWidth-w-8));let y=r.top-h-8;if(y<8)y=r.bottom+8;el.style.left=x+'px';el.style.top=y+'px'};
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  document.addEventListener('mouseover',e=>{if(!fine.matches)return;const t=e.target.closest('[data-tip]');if(t&&t!==cur)show(t);else if(!t&&cur)hide()});
  document.addEventListener('click',e=>{const t=e.target.closest('[data-tip]');if(t&&!e.target.closest('button,a,input,select')){if(cur===t&&!fine.matches)hide();else show(t)}else hide()});
  document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(t)show(t)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  addEventListener('scroll',hide,true);addEventListener('resize',hide);
  return {hide}})();
async function fillWeather(list,btn){
  btn.disabled=true;let ok=0;
  const bar=document.createElement('div');bar.className='toast';document.body.append(bar);
  for(let i=0;i<list.length;i++){btn.textContent=bar.textContent=`Hämtar väder ${i+1}/${list.length}…`;const p=list[i];
    try{p.weather=await fetchWeather(p);p.moon=moon(p.date);p.updatedAt=new Date().toISOString();await put('passes',p);ok++}catch{}
    await sleep(200)}
  bar.remove();
  toast(`Väder hämtat för ${ok} av ${list.length} pass`);render();autoSync();
}

/* ---------- forecast ---------- */
const fcCache=new Map();
function renderPrognos(){
  try{renderWheel()}catch(e){console.error(e)}
  const coordsWaters=watersList().filter(w=>passes.some(p=>p.water===w&&p.lat!=null));
  if(!ui.pWater||!coordsWaters.includes(ui.pWater)){const cnt={},own=passes.some(p=>p.lat!=null&&!p.sample);passes.forEach(p=>{if(p.lat!=null&&(!own||!p.sample))cnt[p.water]=(cnt[p.water]||0)+1});ui.pWater=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]?.[0]||''}
  $('#pwater').innerHTML=coordsWaters.map(w=>`<option${w===ui.pWater?' selected':''}>${esc(w)}</option>`).join('')||'<option value="">Inga vattendrag med plats</option>';
  $('#pspecies').innerHTML=opts(speciesList(),ui.pSpecies,'Alla arter');
  const el=$('#prognos');
  if(!ui.pWater){el.innerHTML='<div class="empty">Logga ett pass med plats så kan appen ta fram en prognos för det vattnet.</div>';return}
  const ref=passes.filter(p=>p.water===ui.pWater&&p.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const key=ui.pWater+'|'+(+ref.lat).toFixed(2)+'|'+(+ref.lon).toFixed(2)+'|'+todayStr();
  const cached=fcCache.get(key);
  if(!cached){el.innerHTML='<p class="sub">Hämtar väderprognos…</p>';
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${(+ref.lat).toFixed(4)}&longitude=${(+ref.lon).toFixed(4)}&hourly=${HOURLY}&daily=sunrise,sunset&past_days=1&forecast_days=7&timezone=auto&wind_speed_unit=ms`).then(r=>r.json()).then(j=>{if(!j.hourly)throw new Error(j.reason||'Inget svar');fcCache.set(key,j);if(ui.tab==='prognos')renderPrognos();else if(ui.tab==='idag'){renderPrognos();renderIdag()}}).catch(e=>{el.innerHTML=`<p class="err">Kunde inte hämta prognos (${esc(e.message)}). Är du uppkopplad?</p>`});
    return}
  drawPrognos(el,cached);
}
function drawPrognos(el,j){
  const sp=ui.pSpecies;
  const hist=modelPasses(passes.filter(p=>p.water===ui.pWater),sp);
  const M=buildModel(hist.length>=8?hist:modelPasses(passes,sp),sp);
  const scopeTxt=hist.length>=8?`dina ${M.n} pass i ${esc(ui.pWater)}`:`alla dina ${M.n} pass (för få i ${esc(ui.pWater)} än)`;
  const thinMonths=sp&&priorKey(sp)?[...new Set(j.daily.time.filter(d=>d>=todayStr()).slice(0,7).map(d=>+d.slice(5,7)-1))].filter(m=>(M.monthN[m]||0)<3):[];
  const thinTxt=thinMonths.length?`<p class="notice" style="margin:0 0 10px">Du har ${thinMonths.map(m=>`${M.monthN[m]||0} egna pass i ${['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'][m]}`).join(' och ')}, så prognosen för ${esc(sp.toLowerCase())} bygger mest på tumregler för säsong och temperatur.${WARM_SP.has((priorKey(sp)||'').toLowerCase())?' Den här arten tar sällan när vattnet är kallt, och vid is går det inte att meta alls.':''}</p>`:'';
  const h=j.hourly,now=new Date();const nowKey=localDate(now)+'T'+pad2(now.getHours())+':00';
  const PARTS=['Gryning','Förmiddag','Eftermiddag','Skymning','Natt'];
  const days=j.daily.time.filter(d=>d>=todayStr()).slice(0,7);
  const grid=days.map(d=>{
    const di=j.daily.time.indexOf(d);
    const sr=hm(j.daily.sunrise[di]?.slice(11,16))??360,ss=hm(j.daily.sunset[di]?.slice(11,16))??1080;
    const H=m=>Math.max(0,Math.min(23,Math.round(m/60)));
    const d2=addDays(d,1),di2=j.daily.time.indexOf(d2);
    const sr2=di2>=0?hm(j.daily.sunrise[di2]?.slice(11,16))??sr:sr;
    const ranges=[[H(sr)-1,H(sr)+1],[H(sr)+2,Math.max(H(sr)+2,11)],[Math.max(H(sr)+3,12),Math.max(H(sr)+3,H(ss)-2)],[H(ss)-1,Math.min(23,H(ss)+1)],[Math.round(ss/60)+2,24+Math.round(sr2/60)-2]];
    return ranges.map(([a,b],pi)=>{
      a=Math.max(0,a);b=Math.max(a,b);
      const idx=[];for(let hh=a;hh<=b;hh++){const day=hh>23?d2:d;const i=h.time.indexOf(day+'T'+pad2(hh%24)+':00');if(i>=0&&h.temperature_2m[i]!=null)idx.push(i)}
      if(!idx.length)return null;
      const w=windowStats(h,idx);
      const x={...w,premask:premaskFor(ui.pWater,d),moonp:moon(d).phase,month:+d.slice(5,7)-1,tod:pi===0?0:pi===3?2:pi===4?3:1};
      const pr=predict(M,x);
      return {d,pi,a,b,w,x,...pr,past:h.time[idx[idx.length-1]]<nowKey};
    });
  });
  const cells=grid.flat().filter(c=>c&&!c.past);
  const best=cells.slice().sort((a,b)=>b.p-a.p)[0];
  const color=p=>p>=M.base?`color-mix(in srgb,var(--reed) ${Math.round(8+(p-M.base)/(1-M.base)*62)}%,var(--card))`:`color-mix(in srgb,var(--fly) ${Math.round((M.base-p)/M.base*38)}%,var(--card))`;
  const word=p=>p>=M.base+.12?'Bra':p<=M.base-.12?'Svagt':'Medel';
  const dl=d=>{const x=new Date(d+'T12:00:00');return d===todayStr()?'Idag':DAYS[x.getDay()]+' '+x.getDate()};
  const partLbl=c=>{if(c.pi===4){const x=new Date(addDays(c.d,1)+'T12:00:00');return (c.d===todayStr()?'inatt':'natten mot '+DAYS[x.getDay()]+' '+x.getDate())}return dl(c.d)+' '+PARTS[c.pi].toLowerCase()};
  if(!ui.pSel||!cells.find(c=>c.d+c.pi===ui.pSel))ui.pSel=best?best.d+best.pi:null;
  {const tc=cells.filter(c=>c.d===todayStr()),tb=tc.slice().sort((a,b)=>b.p-a.p)[0];
   todayFc={day:todayStr(),water:ui.pWater,sp,base:M.base,best:tb?{p:tb.p,lbl:partLbl(tb),a:tb.a,b:tb.b,word:word(tb.p),w:tb.w}:null,next:best?{p:best.p,lbl:partLbl(best)}:null}}
  el.innerHTML=`${thinTxt}
   ${best?`<div class="best"><b>${pct(best.p)}</b><div><div style="font-weight:600;font-size:18px">Bäst: ${partLbl(best)}, kl ${pad2(best.a%24)}–${pad2((best.b+1)%24)}</div><div style="opacity:.85;font-size:14px">Chans till ${sp?esc(sp):'fisk'} jämfört med ditt snitt på ${pct(M.base)} i ${esc(ui.pWater)}</div></div></div>`:''}
   <div class="scroll"><div class="fgrid"><div></div>${PARTS.map((p,i)=>`<div class="h"><span class="hl">${p}</span><span class="hs">${['Gryn.','Förm.','Efterm.','Skymn.','Natt'][i]}</span></div>`).join('')}
   ${grid.map((row,ri)=>`<div class="d">${dl(days[ri])}<small>${esc(WMO[row.find(Boolean)?.w.code]||'')}</small></div>${row.map(c=>c?`<div class="cell${c.past?' past':''}${ui.pSel===c.d+c.pi?' sel':''}" data-k="${c.d+c.pi}" style="background:${color(c.p)}"><b>${Math.round(c.p*100)}</b><span>${fmt(c.w.temp,0)}° ${fmt(c.w.wind,0)} m/s ${c.w.trend==null?'':c.w.trend<-1.5?'↘':c.w.trend>1.5?'↗':'→'}</span></div>`:'<div></div>').join('')}`).join('')}
   </div></div>
   <div id="why"></div>
   <p class="sub" style="margin-top:14px">Prognosen bygger på ${scopeTxt} och jämför kommande väder (lufttryck och trend, vind, moln, regn, temperatur), tid på dygnet, månfas och säsong med hur det gått tidigare. ${M.n<25?'Med färre än 25 pass vägs även allmänna tumregler in, t.ex. att gryning, skymning och fallande tryck brukar vara bra.':''} Det är sannolikheter, inga löften.</p>`;
  const showWhy=()=>{const c=cells.find(c=>c.d+c.pi===ui.pSel)||grid.flat().find(c=>c&&c.d+c.pi===ui.pSel);const w=$('#why');if(!c){w.innerHTML='';return}
    w.innerHTML=`<h2 class="sec">${partLbl(c)} · ${pct(c.p)} · ${word(c.p)}</h2>
    <p class="sub" style="margin:2px 0 0">${esc(WMO[c.w.code]||'')}, ${fmt(c.w.temp,0)}°, ${fmt(c.w.wind,0)} m/s ${compass(c.w.dir)}, ${fmt(c.w.pressure,0)} hPa ${trendTxt(c.w.trend)}, ${fmt(c.w.cloud,0)} % moln${c.w.precip>.2?', '+fmt(c.w.precip)+' mm regn':''}, ${esc(moon(c.d).name.toLowerCase())}.</p>
    <div class="reasons">${c.reasons.slice(0,6).map(r=>`<div class="reason"><span class="${r.d>0?'up':'dn'}">${r.d>0?'▲':'▼'}</span><span><b>${esc(r.F.name)}: ${esc(r.F.bins[r.b].toLowerCase())}.</b> ${r.s.n?`${r.s.y} av ${r.s.n} pass gav fisk (${pct(r.s.y/r.s.n)}).`:'Inga egna pass med detta än.'}${Math.abs(r.pr)>.02?' <span class="sub">Tumregel vägs in.</span>':''}</span></div>`).join('')||'<p class="sub">Inget sticker ut – förhållandena liknar ditt snitt.</p>'}</div>`};
  el.querySelectorAll('.cell').forEach(c=>c.onclick=()=>{ui.pSel=c.dataset.k;el.querySelectorAll('.cell').forEach(x=>x.classList.toggle('sel',x===c));showWhy()});
  showWhy();
}

/* ---------- waters & records ---------- */
function renderWaters(){
  const m={};
  for(const p of passes){const w=p.water||'Okänt';const o=m[w]||(m[w]={n:0,c:0,last:'',sp:{},bait:{},best:null,pos:false,nowx:0});o.n++;const cs=p.catches||[];o.c+=nCatch(p);if(p.date>o.last)o.last=p.date;if(p.lat!=null)o.pos=true;else if(!p.pbOnly)o.nowx++;
    for(const c of cs){if(c.species)o.sp[c.species]=(o.sp[c.species]||0)+cnt(c);if(c.bait)o.bait[c.bait]=(o.bait[c.bait]||0)+1;if(!o.best||(c.weight??0)>(o.best.weight??0))o.best=c}}
  for(const wi of waterinfo)if(wi.src==='import'&&wi.water&&!Object.keys(m).some(k=>normS(k)===normS(wi.water)))m[wi.water]={n:0,c:0,last:'',sp:{},bait:{},best:null,pos:wi.lat!=null,nowx:0,imp:true};
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'–';
  const rows=Object.entries(m).sort((a,b)=>b[1].n-a[1].n||a[0].localeCompare(b[0],'sv'));
  $('#waterTable').innerHTML=rows.length?`<thead><tr><th>Vattendrag</th><th>Pass</th><th>Fångster</th><th>Per pass</th><th>Vanligast</th><th>Bästa bete</th><th>Senast</th><th>Position</th></tr></thead><tbody>${rows.map(([w,o])=>`<tr class="click" data-w="${esc(w)}"><td><b>${esc(w)}</b>${o.best?`<div class="sub">Största: ${catchTxt(o.best)}</div>`:''}</td><td class="n" data-l="Pass">${o.n}</td><td class="n" data-l="Fångster">${o.c}</td><td class="n" data-l="Per pass">${(o.n?fmt(o.c/o.n):'–')}</td><td data-l="Vanligast">${esc(top(o.sp))}</td><td data-l="Bästa bete">${esc(top(o.bait))}</td><td class="n" data-l="Senast">${esc(o.last)}</td><td class="pos">${o.imp?`<button class="btn small" data-wipos="${esc(w)}">${o.pos?'Ändra':'Sätt plats'}</button>`:`<button class="btn small" data-pos="${esc(w)}">${o.pos?(o.nowx?'Sätt för '+o.nowx+' till':'Ändra'):'Sätt plats'}</button>`}</td></tr>`).join('')}</tbody>`:'<tr><td class="empty">Inga vattendrag ännu.</td></tr>';
  document.querySelectorAll('#waterTable tr[data-w]').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-pos],[data-wipos]'))return;openWaterView(r.dataset.w)});
  document.querySelectorAll('#waterTable [data-wipos]').forEach(b=>b.onclick=()=>{const w=b.dataset.wipos;pinWater(w,wiPos(w),async pos=>{const rec=wiOf(w);if(!rec)return;const n=structuredClone(rec);if(pos){n.lat=pos.lat;n.lon=pos.lon}else{delete n.lat;delete n.lon}n.updatedAt=new Date().toISOString();await put('passes',n);all=all.filter(x=>x.id!==n.id).concat(n);refresh();render();autoSync()})});
  if($('#wImport'))$('#wImport').onclick=openWaterImport;
  if($('#wNew'))$('#wNew').onclick=openNewWater;
  document.querySelectorAll('#waterTable [data-pos]').forEach(b=>b.onclick=()=>openWaterPos(b.dataset.pos));
}
function renderRegBox(){
  const st=regSettings();
  if(!st.official){const mg=mergeRegLimits(st);if(mg.changed){const rec={id:REG_ID,kind:'settings',limits:mg.limits,latin:mg.latin,updatedAt:new Date().toISOString()};all=all.filter(x=>x.id!==REG_ID).concat(rec);refresh();put('passes',rec).then(()=>autoSync());toast('Reggagränserna slogs ihop med dina arter');setTimeout(render,0);return}}
  const L=st.limits||{},LAT=st.latin||{};
  const sps=[...new Set([...Object.keys(L),...speciesList(),...SPECIES])].sort((a,b)=>a.localeCompare(b,'sv'));
  $('#regBox').open=$('#regBox').open||!Object.keys(L).length;
  $('#regBody').innerHTML=`<p class="sub" style="margin:8px 0">En fisk räknas som regga när vikten är minst minimivikten för arten i Sportfiskarnas Storfiskregister. Gränserna ändras ibland, så uppdatera dem från <a href="https://www.sportfiskarna.se/fiske/storfiskregistret/regler-och-minimivikter/" target="_blank" rel="noopener">Sportfiskarnas sida</a>. ${st.official?`Ifyllt med Sportfiskarnas minimivikter som gäller från ${REG_OFFICIAL_DATE}. De kan ändras i början av januari.`:st.updatedAt&&Object.keys(L).length?'Senast ändrade '+esc(st.updatedAt.slice(0,10))+'.':'Inga gränser inlagda än.'}</p>
    <label style="display:block;font-size:14px;font-weight:600;margin:10px 0 4px">Klistra in tabellen från Sportfiskarnas sida (valfritt)</label>
    <textarea id="regPaste" rows="3" placeholder="Markera tabellen på sidan, kopiera och klistra in här. Appen fyller i vikterna nedan."></textarea>
    <div class="row" style="margin-top:6px"><button type="button" class="btn small" id="regParse">Läs in från inklistrad text</button>${st.official?'':`<button type="button" class="btn small" id="regOfficial">Fyll i Sportfiskarnas gränser (${REG_OFFICIAL_DATE})</button>`}<span class="sub" id="regMsg"></span></div>
    <div class="reggrid">${sps.map(sp=>`<label>${esc(sp)}${LAT[sp]?`<small>${esc(LAT[sp])}</small>`:''}<span><input data-reg="${esc(sp)}" data-latin="${esc(LAT[sp]||'')}" inputmode="decimal" value="${L[sp]!=null?fmt(L[sp],3):''}" placeholder="–"> kg</span></label>`).join('')}</div>
    <div class="row" style="margin-top:10px"><input id="regNew" placeholder="Annan art" style="width:auto;flex:1 1 160px"><button type="button" class="btn small" id="regAdd">Lägg till art</button><button type="button" class="btn small primary" id="regSave">Spara gränser</button></div>`;
  $('#regAdd').onclick=()=>{const raw=$('#regNew').value.trim();const v=baseName(raw),la=latinOf(raw);if(!v)return;const g=$('#regBody .reggrid');
    if([...g.querySelectorAll('[data-reg]')].some(i=>i.dataset.reg.toLowerCase()===v.toLowerCase())){$('#regNew').value='';return}
    g.insertAdjacentHTML('beforeend',`<label>${esc(v)}${la?`<small>${esc(la)}</small>`:''}<span><input data-reg="${esc(v)}" data-latin="${esc(la)}" inputmode="decimal" placeholder="–"> kg</span></label>`);$('#regNew').value=''};
  if($('#regOfficial'))$('#regOfficial').onclick=()=>{let n=0;
    for(const [sp,la,kg] of REG_OFFICIAL){let inp=[...document.querySelectorAll('[data-reg]')].find(i=>i.dataset.reg.toLowerCase()===sp.toLowerCase());
      if(!inp){$('#regNew').value=`${sp} (${la})`;$('#regAdd').onclick();inp=[...document.querySelectorAll('[data-reg]')].find(i=>i.dataset.reg===sp)}
      if(inp){inp.value=fmt(kg,3);if(!inp.dataset.latin)inp.dataset.latin=la;n++}}
    $('#regMsg').textContent=`${n} vikter ifyllda. Kontrollera och tryck Spara gränser.`};
  $('#regParse').onclick=()=>{
    const txt=$('#regPaste').value;let n=0;const unknown=[];
    for(const line of txt.split(/\n+/)){
      const m=line.match(/^\s*([A-Za-zÅÄÖåäöÉé][A-Za-zÅÄÖåäöÉé .\-()]*?)[\s:\t]+([\d][\d\s.,]*)\s*(kg|g|gram)?\b/i);if(!m)continue;
      const name=baseName(m[1]),la=latinOf(m[1]);if(!name)continue;let v=parseFloat(m[2].replace(/\s/g,'').replace(',','.'));if(!isFinite(v))continue;
      const unit=(m[3]||'').toLowerCase();if(unit==='g'||unit==='gram'||(!unit&&v>=100))v=v/1000;
      let inp=[...document.querySelectorAll('[data-reg]')].find(i=>i.dataset.reg.toLowerCase()===name.toLowerCase());
      if(!inp){$('#regNew').value=la?`${name} (${la})`:name;$('#regAdd').onclick();inp=[...document.querySelectorAll('[data-reg]')].find(i=>i.dataset.reg===name);unknown.push(name)}
      else if(la&&!inp.dataset.latin)inp.dataset.latin=la;
      if(inp){inp.value=fmt(v,3);n++}
    }
    $('#regMsg').textContent=n?`${n} vikter ifyllda${unknown.length?` (nya arter: ${unknown.join(', ')})`:''}. Kontrollera och tryck Spara gränser.`:'Hittade inga vikter i texten. Fyll i för hand.';
  };
  $('#regSave').onclick=async()=>{
    const limits={},latin={};document.querySelectorAll('[data-reg]').forEach(i=>{const v=num(i.value);if(v!=null&&v>0)limits[i.dataset.reg]=v;if(i.dataset.latin)latin[i.dataset.reg]=i.dataset.latin});
    const rec={id:REG_ID,kind:'settings',limits,latin,updatedAt:new Date().toISOString()};
    await put('passes',rec);all=all.filter(x=>x.id!==REG_ID).concat(rec);refresh();
    toast(`${Object.keys(limits).length} reggagränser sparade`);render();autoSync();
  };
}
function renderPB(){
  renderRegBox();
  const rows=Object.entries(PB).sort((a,b)=>a[0].localeCompare(b[0],'sv'));
  const cell=(x,l)=>{if(!x)return `<td class="sub" data-l="${l}">–</td>`;
    const ph=cPhotos(x.c)[0];
    const v=`${ph?`<img class="pbimg" data-photo="${esc(ph)}" alt="">`:''}<span class="pbtxt"><b>${x.k==='w'?fmt(x.c.weight,3)+' kg':fmt(x.c.length)+' cm'}</b><span class="sub" style="display:block">${esc(x.p.water||'')} · ${esc(catchDate(x.c,x.p))}</span>`+(x.p.pbOnly?'':'<span class="pbgo">Visa pass ›</span>')+'</span>';
    return x.p.pbOnly?`<td class="n" data-l="${l}">${v}<div class="sub">Från rekordlistan, inget pass</div></td>`
      :`<td class="n" data-l="${l}"><button type="button" class="pblink" data-p="${esc(x.p.id)}" title="Öppna passet">${v}</button></td>`};
  $('#pbTable').innerHTML=rows.length?`<thead><tr><th>Art</th><th>Antal</th><th>Reggor</th><th>Tyngst</th><th>Längst</th></tr></thead><tbody>${rows.map(([s,b])=>`<tr><td><b>${esc(s)}</b></td><td class="n" data-l="Antal">${b.count}</td><td class="n" data-l="Reggor">${(()=>{const n=passes.reduce((t,p)=>t+(p.catches||[]).filter(c=>(c.species||'').trim()===s&&isRegga(c)).length,0);const l=regLimit(s);return (n?`<b>${n}</b>`:'0')+(l!=null?`<span class="sub" style="display:block">gräns ${fmt(l,3)} kg</span>`:'')})()}</td>${cell(b.w&&{...b.w,k:'w'},'Tyngst')}${cell(b.l&&{...b.l,k:'l'},'Längst')}</tr>`).join('')}</tbody>`:'<tr><td class="empty">Inga fångster ännu.</td></tr>';
  document.querySelectorAll('#pbTable [data-p]').forEach(b=>b.onclick=()=>openView(b.dataset.p));
  hydrateImgs($('#pbTable'));
}

const areaCentroid=a=>{let x=0,y=0;for(const [la,lo] of a){x+=lo;y+=la}return [y/a.length,x/a.length]};
const areaM2=a=>{if(!a||a.length<3)return 0;const la0=a[0][0]*Math.PI/180,kx=111320*Math.cos(la0),ky=110540;let s=0;for(let i=0;i<a.length;i++){const [y1,x1]=a[i],[y2,x2]=a[(i+1)%a.length];s+=(x1*kx)*(y2*ky)-(x2*kx)*(y1*ky)}return Math.abs(s/2)};
const areaTxt=m=>m>=10000?fmt(m/10000,2)+' ha':fmt(Math.round(m/10)*10,0)+' m²';
const normS=x=>(x||'').trim().replace(/[.\s]+$/,'').toLowerCase();
const findSwim=(w,n)=>swims.find(s=>normS(s.water)===normS(w)&&normS(s.name)===normS(n));
function swimNames(w){const m=new Map();for(const s of swims)if(normS(s.water)===normS(w)&&s.name)m.set(normS(s.name),s.name);for(const x of [...passes,...masks])if(normS(x.water)===normS(w))for(const s of passSpots(x))if(!m.has(normS(s)))m.set(normS(s),s.trim().replace(/[.\s]+$/,''));return [...m.values()].sort((a,b)=>a.localeCompare(b,'sv'))}
const passRange=p=>{const d=new Date(p.date+'T12:00:00'),d2=p.dateEnd&&p.dateEnd>p.date?new Date(p.dateEnd+'T12:00:00'):null;return d.getDate()+(d2?'–'+d2.getDate()+(d2.getMonth()!==d.getMonth()?' '+MON[d2.getMonth()]:''):'')+(d2&&d2.getMonth()!==d.getMonth()?'':' '+MON[d.getMonth()])+' '+d.getFullYear()};
function openWaterView(w,selSwim){
  navPush({t:'water',w,sel:selSwim||null});
  const list=passes.filter(p=>p.water===w).sort((a,b)=>(b.date+(b.start||'')).localeCompare(a.date+(a.start||'')));
  const names=swimNames(w);
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  const fish=list.reduce((t,p)=>t+nCatch(p),0),succ=list.filter(p=>success(p)).length;
  const big=list.flatMap(p=>(p.catches||[]).filter(c=>c.weight!=null&&!(c.count>1)).map(c=>({c,p}))).sort((a,b)=>b.c.weight-a.c.weight)[0];
  const regs=list.reduce((t,p)=>t+(p.catches||[]).filter(isRegga).length,0);
  const stat=n=>{const ps=list.filter(p=>inSpot(p,n)),k=normS(n);let fish=0,succ=0,h=0,hn=0;
    for(const p of ps){const cs=(p.catches||[]).filter(c=>normS(spotOf(p,c))===k);fish+=cs.reduce((t,c)=>t+cnt(c),0);if(cs.length)succ++;if((p.moves||[]).length){const hh=spotHours(p).get(k);if(hh){h+=hh;hn++}}}
    return {ps,fish,succ,last:ps[0]?.date||'',h,hn}};
  const noSwim=list.filter(p=>!passSpots(p).length).length;
  const shown=selSwim?list.filter(p=>inSpot(p,selSwim)):list;
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Vattendrag</button><button class="btn primary" id="wvNewSwim">+ Nytt swim</button></div></div>
  <div class="wrap">
    <div class="wvtitle"><h2 style="font-size:clamp(32px,5vw,44px);margin-top:18px">${esc(w)}</h2><button type="button" class="btn small" id="wvRename">Byt namn / slå ihop</button></div>
    <div class="kpis wv-kpis">
      <button type="button" class="kpi kbtn" data-kpi="pass"><b>${list.length}</b><span>pass, senast ${esc(list[0]?.date||'–')}</span></button>
      <button type="button" class="kpi kbtn" data-kpi="succ"${succ?'':' disabled'}><b>${list.length?pct(succ/list.length):'–'}</b><span>av passen gav fisk</span></button>
      <button type="button" class="kpi kbtn" data-kpi="fish"${fish?'':' disabled'}><b>${fish}</b><span>fiskar${regs?`, ${regs} reggor`:''}</span></button>
      <button type="button" class="kpi kbtn" data-kpi="big"${big?'':' disabled'}><b>${big?fmt(big.c.weight,3)+' kg':'–'}</b><span>${big?esc(big.c.species||'')+' · '+esc(catchDate(big.c,big.p)):'största fisk'}</span></button>
    </div>
    <div id="wvMap" class="mapbox" style="margin-top:14px" ${window.L?'':'hidden'}></div>
    <div class="row" style="justify-content:space-between"><span class="sub" id="wvMapNote"></span><button class="btn small" id="wvPos">Position för vattnet</button></div>
    <div id="wvFlow" class="flowbox"></div><div id="wvSea" class="flowbox"></div>
    ${preWindStats(w)}
    ${landStatsHtml(list.filter(p=>!p.pbOnly&&!p.live),'',true)}
    ${seenStatsHtml(list.filter(p=>!p.pbOnly&&!p.live),'',true)}
    ${(()=>{const dg=depthFor(w),cp=list.flatMap(p=>(p.catches||[]).filter(c=>c.pos).map(c=>({p,c})));
      const dd=dg?cp.map(x=>depthAt(dg.grid,x.c.pos.lat,x.c.pos.lon)).filter(v=>v!=null):[];
      const bins=new Map();if(dd.length>=3){const st=dg.grid.max-dg.grid.min>12?2:1;for(const v of dd){const k=Math.floor(v/st)*st;bins.set(k,(bins.get(k)||0)+1)}}
      const mx=Math.max(1,...bins.values());
      return `<div class="depthbox">
        ${dg?`${depthLegend(dg.grid,true)}${dg.grid.cell>2.5?`<p class="notice" style="margin:6px 0">Djupkartan har rutor om ${fmt(dg.grid.cell,1)} m. Importera filen från Lakebook igen med <b>Ersätt djupdata</b> så blir den mer detaljerad (rutor om 2 m).</p>`:''}<div class="row dtog"><label><input type="checkbox" id="wvDImg" checked> Djupkarta</label><label><input type="checkbox" id="wvDLines" checked> Djupkurvor</label>${cp.length?'<label><input type="checkbox" id="wvDPts" checked> Fångstpunkter</label>':''}${masks.some(m=>normS(m.water)===normS(w)&&m.lat!=null)?'<label><input type="checkbox" id="wvDMask" checked> Mäskplatser</label>':''}</div>
          <p class="sub" style="margin:4px 0">Djupkarta från ${esc(dg.source||'ekolod')}: ${(dg.points||0).toLocaleString('sv')} mätpunkter, ${fmt(dg.grid.min,1)}–${fmt(dg.grid.max,1)} m, rutor om ${fmt(dg.grid.cell,1)} m. Tryck på kartan för att se djupet.</p>`
        :`<p class="sub" style="margin:4px 0">Har du ett Deeper-ekolod? Exportera mätdata från Lakebook (maps.deepersonar.com) som CSV och importera filen här, så visas djupkartan på sjön.</p>`}
        <div class="row"><label class="btn small">${dg?'Lägg till djupdata':'Importera djupdata (Deeper)'}<input type="file" accept=".csv,.txt,text/csv" id="wvDFile" hidden></label>${dg?'<label class="btn small">Ersätt djupdata<input type="file" accept=".csv,.txt,text/csv" id="wvDRepl" hidden></label><button type="button" class="btn small" id="wvDDel">Ta bort djupkartan</button>':''}${cp.length?`<button type="button" class="btn small" id="wvGpx">Exportera fångstpunkter (GPX)</button>`:''}</div>
        <span class="sub" id="wvDSt"></span>
        ${bins.size?`<h3 class="wsub">Djup där fisken togs</h3><div class="dbins">${[...bins.entries()].sort((a,b)=>a[0]-b[0]).map(([k,n])=>{const st=dg.grid.max-dg.grid.min>12?2:1;return `<div class="dbin"><span>${fmt(k,0)}–${fmt(k+st,0)} m</span><span class="dbarv" style="width:${Math.round(n/mx*100)}%"></span><b>${n}</b></div>`}).join('')}</div>`:''}
      </div>`})()}
    <h2 class="sec">Swims</h2>
    <p class="sub" style="margin:0">Tryck på ett swim för att visa dess pass nedan. Har du döpt samma plats olika? Dra <b>⠿</b> på ett swim och släpp det på det andra, så slås de ihop. ${noSwim?`${noSwim} pass saknar swim.`:''}</p>
    <div class="swims">${names.length?names.map(n=>{const r=findSwim(w,n),st=stat(n);return `<div class="swim${selSwim&&normS(selSwim)===normS(n)?' sel':''}" data-swim="${esc(n)}">
      <h3>${esc(n)}<span class="swimtag${r&&r.lat!=null?' ok':''}">${r?.area?.length>2?'Område, '+areaTxt(areaM2(r.area)):r&&r.lat!=null?'På kartan':'Ej utmarkerat'}</span></h3>
      <span class="sub">${st.ps.length} pass · ${st.fish} fisk · ${st.ps.length?pct(st.succ/st.ps.length)+' med fisk':'–'}${st.last?' · senast '+esc(st.last):''}${st.hn?` · ${fmt(st.h,1)} h när du flyttat mellan swim`:''}</span>
      ${r?.notes?`<span class="sub">${esc(r.notes.length>110?r.notes.slice(0,110)+'…':r.notes)}</span>`:''}
      ${(r?.photos||[]).length?`<div class="thumbs">${r.photos.slice(0,5).map(id=>`<img data-photo="${esc(id)}" alt="">`).join('')}</div>`:''}
      <div class="row"><button type="button" class="btn small" data-swedit="${esc(n)}">${r&&r.lat!=null?'Redigera':'Markera på kartan'}</button>${names.length>1?`<button type="button" class="btn small drag" aria-label="Dra för att slå ihop ${esc(n)} med ett annat swim" title="Dra till ett annat swim för att slå ihop">⠿ Dra</button>`:''}</div></div>`}).join(''):'<p class="sub">Inga swims än. Lägg till ett med + Nytt swim, eller skriv swimmets namn när du registrerar ett pass.</p>'}</div>
    ${(()=>{const g=new Map();for(const p of shown)for(const c of p.catches||[])if(c.wraps!=null){const sp0=spotOf(p,c);if(selSwim&&normS(sp0)!==normS(selSwim))continue;const k=[sp0,c.mark||'',c.wraps].join('|');const o=g.get(k)||{spot:sp0,mark:c.mark||'',wraps:c.wraps,m:wrapM(c),n:0,big:null,last:''};o.n+=c.count||1;if(c.weight!=null&&(!o.big||c.weight>o.big.weight))o.big=c;const d=catchDate(c,p);if(d>o.last)o.last=d;g.set(k,o)}
      const L=[...g.values()].sort((a,b)=>b.n-a.n||a.wraps-b.wraps);if(!L.length)return '';
      return `<h2 class="sec">Wraps per riktmärke${selSwim?' i '+esc(selSwim):''}</h2><div class="scroll"><table class="wraptab"><thead><tr>${selSwim?'':'<th>Swim</th>'}<th>Riktmärke</th><th>Wraps</th><th>Fiskar</th><th>Största</th><th>Senast</th></tr></thead><tbody>${L.map(o=>`<tr>${selSwim?'':`<td>${esc(o.spot||'–')}</td>`}<td><div class="mkcell">${markThumb(findMark(w,o.spot,o.mark))}<b>${esc(o.mark||'–')}</b></div></td><td class="n">${fmt(o.wraps)} <span class="sub">≈ ${fmt(o.m,0)} m</span></td><td class="n">${o.n}</td><td class="n">${o.big?fmt(o.big.weight,3)+' kg':'–'}</td><td class="n">${esc(o.last)}</td></tr>`).join('')}</tbody></table></div>`})()}
    <h2 class="sec">${selSwim?`Pass i ${esc(selSwim)} <button type="button" class="btn small" id="wvAll" style="vertical-align:middle;margin-left:8px">Visa alla</button>`:'Alla pass'}</h2>
    <div class="plist">${shown.length?shown.map(p=>`<div class="prow" data-p="${esc(p.id)}"><span class="n">${esc(passRange(p))}</span><span>${esc(spotsTxt(p)||'–')}</span><span class="pc">${(p.catches||[]).length?(p.catches||[]).map(c=>catchTxt(c)+pbTags(c)).join(', '):'<span class="sub">Blankpass</span>'}</span></div>`).join(''):'<p class="sub">Inga pass.</p>'}</div>
    <p style="height:30px"></p>
  </div>`;
  sh.hidden=false;document.body.style.overflow='hidden';if(!selSwim)sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack(()=>{closeSheets();setTab('vatten')});
  $('#wvPos').onclick=()=>{closeSheets();openWaterPos(w)};
  $('#wvNewSwim').onclick=()=>openSwimEdit(w,null);
  $('#wvRename').onclick=()=>openWaterRename(w);
  const back=()=>openWaterView(w,selSwim);
  hydrateImgs(sh);bindMarkThumbs(sh);
  sh.querySelectorAll('.swim .drag').forEach(h=>swimDrag(h,sh,w,selSwim));
  sh.querySelectorAll('[data-swim]').forEach(c=>c.onclick=e=>{if(e.target.closest('[data-swedit],.drag'))return;const n=c.dataset.swim;const y=sh.scrollTop;openWaterView(w,selSwim&&normS(selSwim)===normS(n)?null:n);sh.scrollTop=y});
  sh.querySelectorAll('[data-swedit]').forEach(b=>b.onclick=()=>openSwimEdit(w,b.dataset.swedit));
  sh.querySelectorAll('.prow').forEach(r=>r.onclick=()=>openView(r.dataset.p,back));
  sh.querySelectorAll('[data-kpi]').forEach(k=>k.onclick=()=>{const t=k.dataset.kpi;
    if(t==='pass'){closeSheets();Object.assign(ui,{water:w,species:'',q:'',sort:'new'});$('#fq').value='';$('#fsort').value='new';setTab('pass');window.scrollTo(0,0)}
    else if(t==='succ')openFishList(w,'succ');else if(t==='fish')openFishList(w,'fish');
    else if(t==='big'&&big)openView(big.p.id,back,big.c.id)});
  const wa=$('#wvAll');if(wa)wa.onclick=()=>{const y=sh.scrollTop;openWaterView(w,null);sh.scrollTop=y};
  hydrateImgs(sh);
  // karta
  const pts=swims.filter(s=>normS(s.water)===normS(w)&&s.lat!=null);
  const ref=list.find(p=>p.lat!=null);
  renderFlowBox(w,list);renderSeaBox(w,list);
  {const imp=async(inp,merge)=>{const f=inp.files[0];inp.value='';if(!f)return;$('#wvDSt').textContent='Läser in djupdata…';
      try{const r=await importDepth(w,f,merge);toast(`${r.n.toLocaleString('sv')} mätpunkter importerade, ${fmt(r.grid.min,1)}–${fmt(r.grid.max,1)} m`);const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y}
      catch(e){$('#wvDSt').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
    const f1=$('#wvDFile');if(f1)f1.onchange=()=>imp(f1,true);const f2=$('#wvDRepl');if(f2)f2.onchange=()=>imp(f2,false);
    const dl=$('#wvDDel');if(dl)dl.onclick=async()=>{if(!confirm('Ta bort djupkartan för '+w+'?'))return;const g=depthFor(w);const t={id:g.id,deleted:true,updatedAt:new Date().toISOString()};await put('passes',t);all=all.filter(x=>x.id!==g.id).concat(t);refresh();autoSync();openWaterView(w,selSwim)};
    const gx=$('#wvGpx');if(gx)gx.onclick=()=>{const pts=[];for(const p of list)for(const c of p.catches||[])if(c.pos)pts.push({lat:c.pos.lat,lon:c.pos.lon,name:`${catchDate(c,p)} ${c.species||''}${c.weight!=null?' '+fmt(c.weight,3)+' kg':''}`.trim(),desc:[p.spot,c.bait].filter(Boolean).join(' · ')});
      for(const s0 of swims.filter(s=>normS(s.water)===normS(w)&&s.lat!=null))pts.push({lat:+s0.lat,lon:+s0.lon,name:'Swim: '+s0.name});gpxDownload(w+' fångstpunkter',pts);toast(`${pts.length} punkter exporterade`)}}
  if(window.L&&(pts.length||ref||depthFor(w))){
    viewMap=L.map('wvMap',{scrollWheelZoom:true,wheelPxPerZoomLevel:90});addBase(viewMap);
    const b=[];
    for(const s0 of pts){const st=stat(s0.name);const col=selSwim&&normS(selSwim)===normS(s0.name)?'#e8590c':'#2f7d32';
      const isArea=s0.area?.length>2&&L.polygon;
      const mk=isArea?L.polygon(s0.area,{color:col,weight:2,fillColor:col,fillOpacity:.3}).addTo(viewMap):L.circleMarker([s0.lat,s0.lon],{radius:9,color:'#fff',weight:2,fillColor:col,fillOpacity:.95}).addTo(viewMap);
      if(mk.bindTooltip)mk.bindTooltip(s0.name,isArea?{permanent:true,direction:'center',className:'areatip'}:{permanent:true,direction:'top',offset:[0,-8]});
      if(isArea)for(const v of s0.area)b.push(v);
      const pop=document.createElement('div');pop.innerHTML=`<b>${esc(s0.name)}</b><br>${st.ps.length} pass · ${st.fish} fisk<br>`;const a=document.createElement('a');a.href='#';a.textContent='Visa pass';a.onclick=e=>{e.preventDefault();openWaterView(w,s0.name)};pop.append(a);mk.bindPopup(pop);b.push([s0.lat,s0.lon])}
    const dg=depthFor(w),dl=dg?addDepthLayers(viewMap,dg.grid):{};
    if(dg&&!b.length){b.push(dl.bounds[0],dl.bounds[1])}
    const cpl=L.layerGroup?L.layerGroup():null;
    for(const p of list)for(const c of p.catches||[])if(c.pos){const big=isRegga(c);const cm=L.circleMarker([c.pos.lat,c.pos.lon],{radius:big?8:6,color:'#fff',weight:1.5,fillColor:big?'#d9480f':'#ff922b',fillOpacity:.95});
      const dd=dg?depthAt(dg.grid,c.pos.lat,c.pos.lon):null;cm.bindPopup(`<b>${catchTxt(c)}</b><br>${esc(catchDate(c,p))}${p.spot?' · '+esc(p.spot):''}${dd!=null?'<br>'+fmt(dd,1)+' m djup':''}`);if(cpl)cm.addTo(cpl)}
    if(cpl)cpl.addTo(viewMap);
    const mpl=L.layerGroup?L.layerGroup():null;
    for(const m of masks.filter(x=>normS(x.water)===normS(w)&&x.lat!=null)){const mm=L.circleMarker([m.lat,m.lon],{radius:5,color:'#fff',weight:1,fillColor:'#9c36b5',fillOpacity:.85});mm.bindPopup(`<b>Mäskning ${esc(m.date)}</b><br>${(m.items||[]).map(itemTxt).join(', ')}`);if(mpl)mm.addTo(mpl)}
    if(mpl)mpl.addTo(viewMap);const mt=$('#wvDMask');if(mt&&mpl)mt.onchange=()=>{if(mt.checked)mpl.addTo(viewMap);else viewMap.removeLayer(mpl)};
    if(dg)viewMap.on('click',e=>{const dd=depthAt(dg.grid,e.latlng.lat,e.latlng.lng);if(dd!=null&&L.popup)L.popup().setLatLng(e.latlng).setContent(`Djup ≈ <b>${fmt(dd,1)} m</b>`).openOn(viewMap)});
    sh.querySelectorAll('.dstep').forEach(sel=>sel.onchange=()=>{prefs.depthStep=sel.value;savePrefs();const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y});
    const tg=(id,ly)=>{const el=$(id);if(el&&ly)el.onchange=()=>{if(el.checked)ly.addTo(viewMap);else viewMap.removeLayer(ly)}};tg('#wvDImg',dl.img);tg('#wvDLines',dl.lines);tg('#wvDPts',cpl);
    if(b.length>1)viewMap.fitBounds(b,{padding:dg?[12,12]:[40,40],maxZoom:18});else viewMap.setView(b[0]||[ref.lat,ref.lon],b.length?16:14);
    $('#wvMapNote').textContent=pts.length?'':'Inga swims är utmarkerade än. Tryck Markera på kartan på ett swim.';
  }else{$('#wvMap').hidden=true;$('#wvMapNote').textContent=ref||pts.length||depthFor(w)?'':'Vattnet saknar position. Tryck Position för vattnet för att visa en karta.'}
}
/* Dra ett swim till ett annat för att slå ihop dem (mus och touch via pointer events) */
function swimDrag(h,sh,w,selSwim){
  h.onclick=e=>{e.stopPropagation();if(h._dragged)return;toast('Håll in och dra till ett annat swim')};
  h.onpointerdown=e=>{
    if(e.button>0)return;e.preventDefault();
    const card=h.closest('.swim'),from=card.dataset.swim,r=card.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;
    let ghost=null,over=null,moved=false,raf=0;
    const move=ev=>{
      const dx=ev.clientX-x0,dy=ev.clientY-y0;
      if(!moved){if(Math.hypot(dx,dy)<6)return;moved=true;ghost=card.cloneNode(true);ghost.classList.add('ghost');Object.assign(ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});document.body.append(ghost);card.classList.add('dragging')}
      ghost.style.transform=`translate(${dx}px,${dy}px) rotate(1.5deg)`;
      const el=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.swim:not(.ghost)');
      const t=el&&el!==card?el:null;if(over!==t){over?.classList.remove('droptarget');over=t;over?.classList.add('droptarget')}
      cancelAnimationFrame(raf);const edge=ev.clientY<90?-14:ev.clientY>innerHeight-90?14:0;
      if(edge){const step=()=>{sh.scrollTop+=edge;raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
    };
    const end=()=>{cancelAnimationFrame(raf);h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',end);ghost?.remove();card.classList.remove('dragging');over?.classList.remove('droptarget')};
    const up=()=>{const to=over?.dataset.swim;end();if(moved){h._dragged=true;setTimeout(()=>h._dragged=false,400)}if(moved&&to)askMerge(sh,w,from,to,selSwim)};
    try{h.setPointerCapture(e.pointerId)}catch{}
    h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',end);
  };
}
function askMerge(sh,w,from,to,selSwim){
  sh.querySelector('.mergebar')?.remove();
  const nf=passes.filter(p=>normS(p.water)===normS(w)&&normS(p.spot)===normS(from)).length;
  const bar=document.createElement('div');bar.className='mergebar';
  bar.innerHTML=`<span>Slå ihop <b>${esc(from)}</b> med <b>${esc(to)}</b>? ${nf} pass flyttas till ${esc(to)}, och ${esc(from)} försvinner.</span><span class="row"><button class="btn small" data-mc>Avbryt</button><button class="btn small primary" data-mok>Slå ihop</button></span>`;
  sh.append(bar);
  bar.querySelector('[data-mc]').onclick=()=>bar.remove();
  bar.querySelector('[data-mok]').onclick=async()=>{bar.remove();const y=sh.scrollTop;const n=await mergeSwims(w,from,to);toast(`${from} slogs ihop med ${to}${n?`, ${n} pass flyttades`:''}`);openWaterView(w,selSwim&&normS(selSwim)===normS(from)?to:selSwim);sh.scrollTop=y};
}
async function mergeSwims(w,fromName,toName){
  const now=new Date().toISOString(),from=findSwim(w,fromName),to=findSwim(w,toName);
  if(to){
    const tgt=structuredClone(to);
    if(from){
      tgt.photos=[...(tgt.photos||[]),...(from.photos||[]).filter(id=>!(tgt.photos||[]).includes(id))];
      if(tgt.lat==null&&from.lat!=null){tgt.lat=from.lat;tgt.lon=from.lon;if(from.area)tgt.area=from.area}
      if(from.notes&&!(tgt.notes||'').includes(from.notes))tgt.notes=[tgt.notes,from.notes].filter(Boolean).join('\n\n');
      const t={id:from.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==from.id).concat(t);
    }
    tgt.updatedAt=now;await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
  }else if(from){
    const tgt={...structuredClone(from),name:toName,updatedAt:now};await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
  }
  let moved=0;
  for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,fromName,toName)){x.updatedAt=now;await put('passes',x);moved++}
  refresh();autoSync();return moved;
}
function openFishList(w,mode,sort){
  navPush({t:'fish',w,mode,sort:sort||'w'});
  sort=sort||'w';
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  const list=passes.filter(p=>p.water===w);
  const back=()=>openFishList(w,mode,sort);
  let body='',title='',sub='';
  if(mode==='fish'){
    const rows=list.flatMap(p=>(p.catches||[]).map(c=>({c,p})));
    rows.sort(sort==='w'?(a,b)=>(b.c.weight??-1)-(a.c.weight??-1)||(b.c.length??-1)-(a.c.length??-1):(a,b)=>(catchDate(b.c,b.p)+(b.c.time||'')).localeCompare(catchDate(a.c,a.p)+(a.c.time||'')));
    const n=rows.reduce((t,r)=>t+cnt(r.c),0),regs=rows.filter(r=>isRegga(r.c)).length;
    title=`Fiskar i ${esc(w)}`;sub=`${n} fiskar på ${rows.length} rader${regs?`, varav ${regs} reggor`:''}. Tryck på en fisk för att öppna passet.`;
    body=`<div class="row" style="margin:10px 0"><span class="sub">Sortera:</span><div class="seg" style="margin:0"><button type="button" data-fs="w" aria-pressed="${sort==='w'}">Tyngst</button><button type="button" data-fs="d" aria-pressed="${sort==='d'}">Nyast</button></div></div>
      <div class="flist">${rows.map(({c,p})=>{const ph=cPhotos(c)[0];return `<button type="button" class="frow2" data-p="${esc(p.id)}" data-c="${esc(c.id)}">${ph?`<img data-photo="${esc(ph)}" alt="">`:'<span class="fnoimg"></span>'}<span class="ftxt"><span class="ftitle"><b>${catchTxt(c)}</b>${pbTags(c)}</span><span class="sub">${esc(dayLbl(catchDate(c,p)))} ${catchDate(c,p).slice(0,4)}${c.time?' kl '+esc(c.time):''}${p.spot?' · '+esc(p.spot):''}${c.bait||p.bait?' · '+esc(c.bait||p.bait):''}</span>${c.notes?`<span class="sub">${esc(c.notes)}</span>`:''}</span></button>`}).join('')}</div>`;
  }else{
    const ok=list.filter(p=>success(p)).sort((a,b)=>b.date.localeCompare(a.date));
    title=`Pass som gav fisk i ${esc(w)}`;sub=`${ok.length} av ${list.length} pass (${list.length?pct(ok.length/list.length):'–'}). Tryck på ett pass för att öppna det.`;
    body=`<div class="plist" style="margin-top:10px">${ok.map(p=>`<div class="prow" data-p="${esc(p.id)}"><span class="n">${esc(passRange(p))}</span><span>${esc(spotsTxt(p)||'–')}</span><span class="pc">${(p.catches||[]).map(c=>catchTxt(c)+pbTags(c)).join(', ')}</span></div>`).join('')}</div>`;
  }
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← ${esc(w)}</button></div></div>
  <div class="wrap"><h2 style="font-size:clamp(28px,4.5vw,40px);margin-top:18px">${title}</h2><p class="sub" style="margin:4px 0 0">${sub}</p>${body}<p style="height:30px"></p></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack(()=>openWaterView(w));
  sh.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>openFishList(w,mode,b.dataset.fs));
  sh.querySelectorAll('.frow2').forEach(r=>r.onclick=()=>openView(r.dataset.p,back,r.dataset.c));
  sh.querySelectorAll('.prow').forEach(r=>r.onclick=()=>openView(r.dataset.p,back));
  lazyImgs(sh);
}
function openSwimEdit(w,name){
  navPush({t:'edit'});
  const ex=name?findSwim(w,name):null;
  const p=ex?structuredClone(ex):{id:uid(),kind:'swim',water:w,name:name||'',lat:null,lon:null,notes:'',photos:[]};
  const oldName=ex?ex.name:name||'';
  if(p.lat==null){const pp=passes.find(x=>normS(x.water)===normS(w)&&normS(x.spot)===normS(name)&&x.lat!=null)||null;if(pp){p._hintLat=pp.lat;p._hintLon=pp.lon}}
  const back=()=>openWaterView(w);
  E={p,newBlobs:new Map(),hints:[],posOnly:true};
  const sh=$('#editSheet');
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>Avbryt</button><h2>${ex?'Redigera swim':'Nytt swim'}</h2><button class="btn primary" id="eSave">Spara</button></div></div>
  <form class="wrap" id="eForm" autocomplete="off">
    <div class="form"><label class="w2">Namn på swimmet<input id="sw_name" list="swimList" required value="${esc(p.name)}" placeholder="t.ex. Udden"><span class="sub" style="font-weight:400">Välj ett befintligt swim för att slå ihop dem.</span></label><label class="w2">Vattendrag<input value="${esc(w)}" disabled></label></div>
    <fieldset><legend>Var ligger swimmet?</legend>
      <div class="row"><button type="button" class="btn small" id="eGeo">Min position</button><input id="e_search" style="flex:1 1 200px;width:auto" placeholder="Sök plats"><button type="button" class="btn small" id="eSearch">Sök</button></div>
      <div class="georesults" id="geoRes"></div>
      <div class="row" style="margin-top:8px"><label style="flex:1;font-size:14px">Lat<input id="e_lat" inputmode="decimal" value="${p.lat??''}"></label><label style="flex:1;font-size:14px">Lon<input id="e_lon" inputmode="decimal" value="${p.lon??''}"></label></div>
      <div class="seg" role="group" aria-label="Markera som"><button type="button" data-mode="point">Punkt</button><button type="button" data-mode="area">Område</button></div>
      <p class="sub" id="modeHelp" style="margin:6px 0 0"></p>
      <div class="row" id="areaTools" hidden><span class="sub" id="areaInfo" style="flex:1"></span><button type="button" class="btn small" id="areaUndo">Ångra punkt</button><button type="button" class="btn small" id="areaClear">Rensa</button></div>
      <div id="map"></div>
    </fieldset>
    <fieldset><legend>Bilder</legend>
      <div class="row"><label class="btn small">Ladda upp bilder<input type="file" id="ePhotos" accept="image/*" multiple hidden></label><span class="sub" id="gpStatus">Bilder på swimmet och utsikten därifrån. Har bilden GPS-position används den om swimmet saknar position.</span></div>
      <div class="photos" id="photoList"></div>
    </fieldset>
    <fieldset><legend>Beskrivning</legend><textarea id="sw_notes" rows="4" placeholder="Djup, botten, hinder, bra utlägg, vindriktning som passar…">${esc(p.notes||'')}</textarea></fieldset>
    ${ex?'<div style="margin:24px 0"><button type="button" class="btn" id="eDel" style="color:var(--fly)">Ta bort swim</button> <span class="sub">Passen behåller swimmets namn.</span></div>':''}
  </form>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack(()=>{sh.hidden=true;if(map){rmMap(map);map=null;marker=null}E=null});
  $('#eGeo').onclick=()=>navigator.geolocation?.getCurrentPosition(g=>setPos(g.coords.latitude,g.coords.longitude,true),()=>toast('Kunde inte hämta position'),{enableHighAccuracy:true,timeout:10000});
  $('#eSearch').onclick=geoSearch;$('#e_search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();geoSearch()}};
  ['e_lat','e_lon'].forEach(i=>$('#'+i).onchange=()=>{const a=num($('#e_lat').value),b=num($('#e_lon').value);if(a!=null&&b!=null)setPos(a,b,true)});
  $('#ePhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';for(const f of files){const info=await exifInfo(f);if(info&&info.lat!=null&&!$('#e_lat').value){setPos(info.lat,info.lon,true);toast('Positionen hämtades från bilden')}await addBlob(await shrink(f))}renderPhotos()};
  const doSave=async()=>{
    const nm=$('#sw_name').value.trim().replace(/[.\s]+$/,'');if(!nm){toast('Ange namn');return}
    const other=findSwim(w,nm);
    if(other&&other.id!==p.id){
      if(!E.mergeOk){E.mergeOk=true;$('#eSave').textContent='Slå ihop';toast(`${other.name} finns redan. Tryck Slå ihop för att flytta passen och bilderna dit.`);return}
      const now=new Date().toISOString(),tgt=structuredClone(other);
      for(const [id,blob] of E.newBlobs)if(p.photos.includes(id))await put('photos',{id,blob});
      tgt.photos=[...(tgt.photos||[]),...p.photos.filter(id=>!(tgt.photos||[]).includes(id))];
      if(tgt.lat==null&&num($('#e_lat').value)!=null){tgt.lat=num($('#e_lat').value);tgt.lon=num($('#e_lon').value);const ar=E.getArea?.();if(ar)tgt.area=ar}
      const nt=$('#sw_notes').value.trim();if(nt&&!(tgt.notes||'').includes(nt))tgt.notes=[tgt.notes,nt].filter(Boolean).join('\n\n');
      tgt.updatedAt=now;await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
      if(ex){const t={id:ex.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==ex.id).concat(t)}
      let moved=0;for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,oldName,tgt.name)){x.updatedAt=now;await put('passes',x);moved++}
      refresh();sh.hidden=true;if(map){rmMap(map);map=null;marker=null}E=null;toast(`Swimmen slogs ihop, ${moved} pass flyttades till ${tgt.name}`);autoSync();back();return;
    }
    p.name=nm;p.notes=$('#sw_notes').value;p.lat=num($('#e_lat').value);p.lon=num($('#e_lon').value);delete p._hintLat;delete p._hintLon;
    {const ar=E.getArea?E.getArea():null;if(ar){p.area=ar;const c=areaCentroid(ar);p.lat=+c[0].toFixed(5);p.lon=+c[1].toFixed(5)}else delete p.area}
    for(const [id,blob] of E.newBlobs)if(p.photos.includes(id))await put('photos',{id,blob});
    if(ex)for(const id of ex.photos||[])if(!p.photos.includes(id))await del('photos',id);
    const now=new Date().toISOString();p.updatedAt=now;p.createdAt=p.createdAt||now;
    await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);
    let moved=0;if(oldName&&normS(oldName)!==normS(nm))for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,oldName,nm)){x.updatedAt=now;await put('passes',x);moved++}
    refresh();sh.hidden=true;if(map){rmMap(map);map=null;marker=null}E=null;
    toast('Swimmet sparades'+(moved?`, ${moved} pass bytte namn`:''));autoSync();back();
  };
  $('#eForm').onsubmit=e=>{e.preventDefault();doSave()};$('#eSave').onclick=doSave;
  if(ex)$('#eDel').onclick=async()=>{const b=$('#eDel');if(b.dataset.sure){await removePass(p.id);sh.hidden=true;if(map){rmMap(map);map=null;marker=null}E=null;toast('Swimmet togs bort');autoSync();back()}else{b.dataset.sure=1;b.textContent='Tryck igen för att ta bort'}};
  $('#swimList').innerHTML=swimNames(w).filter(x=>normS(x)!==normS(oldName)).map(x=>`<option>${esc(x)}</option>`).join('');
  $('#sw_name').addEventListener('input',()=>{E&&(E.mergeOk=false);$('#eSave').textContent='Spara'});
  renderPhotos();initMap();
  let area=p.area?p.area.map(v=>[...v]):[],mode=area.length>2?'area':'point',areaLayer=null;
  const drawArea=()=>{
    if(!map)return;if(areaLayer){map.removeLayer(areaLayer);areaLayer=null}
    if(mode==='area'&&area.length&&L.layerGroup){areaLayer=L.layerGroup().addTo(map);
      if(area.length>2&&L.polygon)L.polygon(area,{color:'#ff8a3d',weight:2,fillColor:'#ff8a3d',fillOpacity:.25}).addTo(areaLayer);
      else if(area.length>1&&L.polyline)L.polyline(area,{color:'#ff8a3d',weight:2,dashArray:'5 5'}).addTo(areaLayer);
      area.forEach((v,i)=>L.circleMarker(v,{radius:i===0?7:5,color:'#fff',weight:2,fillColor:'#ff8a3d',fillOpacity:1}).addTo(areaLayer))}
  };
  const areaUI=()=>{
    document.querySelectorAll('.seg [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    $('#areaTools').hidden=mode!=='area';
    $('#modeHelp').textContent=mode==='area'?'Klicka ut områdets hörn i kartan, ett i taget. Minst tre punkter. Zooma in för exakt placering.':'Klicka i kartan där du sitter när du fiskar swimmet. Zooma in i satellitbilden för exakt placering.';
    $('#areaInfo').textContent=area.length>2?`${area.length} punkter · ca ${areaTxt(areaM2(area))}`:area.length?`${area.length} punkt${area.length>1?'er':''}, minst tre behövs`:'Inga punkter än';
    if(mode==='area'){if(marker&&map){map.removeLayer(marker);marker=null}if(area.length>2){const c=areaCentroid(area);$('#e_lat').value=+c[0].toFixed(5);$('#e_lon').value=+c[1].toFixed(5)}}
    else if(map&&!marker&&num($('#e_lat').value)!=null)marker=L.marker([num($('#e_lat').value),num($('#e_lon').value)]).addTo(map);
    drawArea();
  };
  if(map&&map.off){map.off('click');map.on('click',e=>{if(mode==='area'){area.push([+e.latlng.lat.toFixed(6),+e.latlng.lng.toFixed(6)]);areaUI()}else setPos(e.latlng.lat,e.latlng.lng,false)})}
  document.querySelectorAll('.seg [data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;areaUI()});
  $('#areaUndo').onclick=()=>{area.pop();areaUI()};$('#areaClear').onclick=()=>{area=[];areaUI()};
  E.getArea=()=>mode==='area'&&area.length>2?area:null;E.testAddPoint=(la,lo)=>{area.push([la,lo]);areaUI()};
  areaUI();
  if(area.length>2&&map&&map.fitBounds)map.fitBounds(area,{padding:[30,30],maxZoom:18});
  if(p.lat==null){const ref=p._hintLat!=null?[p._hintLat,p._hintLon]:(()=>{const r=passes.find(x=>normS(x.water)===normS(w)&&x.lat!=null);return r?[r.lat,r.lon]:null})();if(ref&&map)map.setView(ref,16)}
}
function openWaterPos(w){
  navPush({t:'edit'});
  const list=passes.filter(p=>p.water===w&&!p.sample);
  const ref=list.find(p=>p.lat!=null);
  const sh=$('#editSheet');
  E={p:{lat:ref?ref.lat:null,lon:ref?ref.lon:null,water:w},newBlobs:new Map(),hints:[],posOnly:true};
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>Avbryt</button><h2>Position för ${esc(w)}</h2><button class="btn primary" id="posSave">Spara</button></div></div>
  <div class="wrap"><fieldset><legend>Var ligger ${esc(w)}?</legend>
    <div class="row"><button type="button" class="btn small" id="eGeo">Min position</button><input id="e_search" style="flex:1 1 200px;width:auto" value="${esc(w)}"><button type="button" class="btn small" id="eSearch">Sök</button></div>
    <div class="georesults" id="geoRes"></div>
    <div class="row" style="margin-top:8px"><label style="flex:1;font-size:14px">Lat<input id="e_lat" inputmode="decimal" value="${E.p.lat??''}"></label><label style="flex:1;font-size:14px">Lon<input id="e_lon" inputmode="decimal" value="${E.p.lon??''}"></label></div>
    <div id="map"></div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:15px"><input type="checkbox" id="posAll" style="width:20px;height:20px" ${ref?'':'checked'}> Använd för alla ${list.length} pass i ${esc(w)}${ref?' (även de som redan har en position)':''}</label>
    <p class="sub">Väder hämtas sedan för alla pass som saknar det. Positionen behöver bara vara ungefärlig, vädret gäller ett område på några kilometer.</p>
  </fieldset></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack();
  $('#eGeo').onclick=()=>navigator.geolocation?.getCurrentPosition(g=>setPos(g.coords.latitude,g.coords.longitude,true),()=>toast('Kunde inte hämta position'));
  $('#eSearch').onclick=geoSearch;$('#e_search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();geoSearch()}};
  ['e_lat','e_lon'].forEach(i=>$('#'+i).onchange=()=>{const a=num($('#e_lat').value),b=num($('#e_lon').value);if(a!=null&&b!=null)setPos(a,b,true)});
  $('#posSave').onclick=async()=>{
    const la=num($('#e_lat').value),lo=num($('#e_lon').value);if(la==null||lo==null)return toast('Välj en position först');
    const all2=$('#posAll').checked,now=new Date().toISOString();
    for(const p of list)if(all2||p.lat==null){p.lat=la;p.lon=lo;p.updatedAt=now;await put('passes',p)}
    closeSheets();if(NAV[NI-1]&&NAV[NI-1].t==='missing')openMissingPos();else setTab('vatten');
    const need=list.filter(p=>p.lat!=null&&(!p.weather||p.weather.key!==wxKey(p))&&!p.pbOnly);
    if(need.length){const b=document.querySelector(`#waterTable [data-pos="${CSS.escape(w)}"]`)||document.createElement('button');await fillWeather(need,b)}else autoSync();
  };
  initMap();if(!ref&&$('#e_search').value)geoSearch();
}

/* ---------- album ---------- */
function albumItems(){
  const items=[];
  for(const p of passes){
    for(const c of p.catches||[])for(const id of cPhotos(c))items.push({id,p,c,date:catchDate(c,p),time:c.time||p.start||'',water:p.water});
    for(const id of p.photos||[])items.push({id,p,date:p.date,time:p.start||'',water:p.water});
  }
  if(ui.aMask)for(const m of masks)for(const id of m.photos||[])items.push({id,m,date:m.date,time:m.time||'',water:m.water});
  return items.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
}
let albumList=[];
function renderAlbum(){
  const all0=albumItems();
  const ws=[...new Set(all0.map(i=>i.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
  const sps=[...new Set(all0.flatMap(i=>i.c?[i.c.species]:i.p?(i.p.catches||[]).map(c=>c.species):[]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
  const yrs=[...new Set(all0.map(i=>i.date.slice(0,4)))].sort().reverse();
  $('#awater').innerHTML=opts(ws,ui.aWater,'Alla vattendrag');
  $('#aspecies').innerHTML=opts(sps,ui.aSpecies,'Alla arter');
  $('#ayear').innerHTML=opts(yrs,ui.aYear,'Alla år');
  $('#amask').checked=ui.aMask;
  const sp=ui.aSpecies;
  albumList=all0.filter(i=>(!ui.aWater||i.water===ui.aWater)&&(!ui.aYear||i.date.startsWith(ui.aYear))&&(!sp||(i.c?i.c.species===sp:i.p&&(i.p.catches||[]).some(c=>c.species===sp))));
  const nC=albumList.filter(i=>i.c).length;
  $('#acount').textContent=albumList.length?`${albumList.length} bild${albumList.length>1?'er':''}${nC?`, varav ${nC} kopplade till en fisk`:''}`:'';
  const el=$('#album');
  if(!albumList.length){el.innerHTML=`<div class="empty">${all0.length?'Inga bilder matchar filtret.':'Inga bilder ännu.<br>Lägg till bilder på ett pass, eller på en enskild fisk med <b>Bild på fisken</b> när du redigerar passet, så samlas de här.'}</div>`;return}
  let html='',cur='';
  albumList.forEach((it,i)=>{
    const ym=it.date.slice(0,7);
    if(ym!==cur){if(cur)html+='</div>';cur=ym;const d=new Date(it.date+'T12:00:00');html+=`<h3 class="amonth">${d.toLocaleDateString('sv-SE',{month:'long',year:'numeric'})}</h3><div class="agrid">`}
    html+=`<figure class="tile" data-i="${i}">${it.c&&pbTags(it.c)?`<div class="tpb">${pbTags(it.c)}</div>`:''}<img data-photo="${esc(it.id)}" alt="" loading="lazy"><figcaption><b>${capTitle(it,false)}</b><span>${esc(it.water||'')} · ${esc(shortDate(it.date))}</span></figcaption></figure>`;
  });
  el.innerHTML=html+'</div>';
  el.querySelectorAll('.tile').forEach(t=>t.onclick=()=>openAlbumView(+t.dataset.i));
  lazyImgs(el);
}
const shortDate=d=>{const x=new Date(d+'T12:00:00');return x.getDate()+' '+MON[x.getMonth()]+' '+x.getFullYear()};
function capTitle(it,pb=true){
  if(it.c)return catchTxt(it.c)+(pb?pbTags(it.c):'');
  if(it.m)return 'Mäskning'+(it.m.spot?' · '+esc(it.m.spot):'');
  const cs=it.p.catches||[];
  return cs.length?cs.slice(0,2).map(catchTxt).join(', ')+(cs.length>2?' …':''):(it.p.spot?esc(it.p.spot):'Blankpass');
}
function lazyImgs(root){
  const imgs=[...root.querySelectorAll('img[data-photo]')];
  if(!('IntersectionObserver' in window)){hydrateImgs(root);return}
  const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const u=await photoURL(e.target.dataset.photo);if(u)e.target.src=u}),{rootMargin:'400px'});
  imgs.forEach(i=>io.observe(i));
}
function openAlbumView(start){
  navPush({t:'lbx'});
  let i=start;
  const box=document.createElement('div');box.className='lbx';box.setAttribute('role','dialog');
  box.innerHTML=`<div class="lbx-top"><span id="lbxN" style="font-size:14px;opacity:.8"></span><div class="row"><button class="btn small" id="lbxShare" hidden>📤 Dela</button><button class="btn small" id="lbxOpen"></button><button class="btn small" id="lbxClose" aria-label="Stäng">✕ Stäng</button></div></div>
    <div class="lbx-img"><img id="lbxImg" alt=""><button class="lbx-nav prev" aria-label="Föregående">‹</button><button class="lbx-nav next" aria-label="Nästa">›</button></div>
    <div class="lbx-cap" id="lbxCap"></div>`;
  document.body.append(box);document.body.style.overflow='hidden';
  const show=async()=>{
    const it=albumList[i];
    box.querySelector('#lbxN').textContent=`${i+1} / ${albumList.length}`;
    const im=box.querySelector('#lbxImg');im.removeAttribute('src');const u=await photoURL(it.id);if(u)im.src=u;
    const src=it.p||it.m;
    const det=it.c?[it.c.time?'kl '+esc(it.c.time):'',it.c.bait?esc(it.c.bait):'',esc(it.c.notes||'')].filter(Boolean).join(' · '):it.m?(it.m.items||[]).map(itemTxt).join(', '):'';
    box.querySelector('#lbxCap').innerHTML=`<b>${capTitle(it)}</b><span>${esc(it.water||'')}${src.spot?' · '+esc(src.spot):''} · ${esc(shortDate(it.date))}${det?' · '+det:''}</span>`;
    box.querySelector('#lbxOpen').textContent=it.m?'Öppna mäskningen':'Öppna passet';
    box.querySelector('#lbxShare').hidden=!(it.c&&it.p&&it.c.species);
    box.querySelector('.prev').hidden=i===0;box.querySelector('.next').hidden=i===albumList.length-1;
  };
  const go=d=>{const n=i+d;if(n>=0&&n<albumList.length){i=n;show()}};
  const close=fromNav=>{if(!box.isConnected)return;box.remove();document.body.style.overflow='';document.removeEventListener('keydown',key,true);lbxClose=null;if(fromNav!==true)navBack(()=>{})};
  lbxClose=close;
  const key=e=>{if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);else if(e.key==='Escape'){e.stopPropagation();close()}};
  document.addEventListener('keydown',key,true);
  box.querySelector('.prev').onclick=()=>go(-1);box.querySelector('.next').onclick=()=>go(1);
  box.querySelector('#lbxClose').onclick=close;
  box.querySelector('#lbxShare').onclick=()=>{const it=albumList[i];if(it.c&&it.p)openCatchCard(it.p.id,it.c.id,it.id)};
  box.querySelector('#lbxOpen').onclick=()=>{const it=albumList[i];close(true);it.m?openMaskView(it.m.id):openView(it.p.id)};
  let x0=null;const area=box.querySelector('.lbx-img');
  area.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  area.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(dx<0?1:-1);x0=null});
  show();
}

/* ---------- mäskning ---------- */
let maskMap=null,viewMap=null;
const UNITS=['kg','liter','skopor','spods','hink','st','g'];
const BAITS=['Tigernötter','Boilies','Pellets','Majs','Hampa','Partikelmix','Paranötter','Jordnötter','Bröd','Maggots','Mask'];
const mkey=m=>m.date+(m.time||'');
const premaskFor=(water,date)=>{const ms=masks.filter(m=>m.water===water);if(!ms.length||ms.every(m=>m.date>date))return null;return ms.some(m=>m.date<=date&&m.date>=addDays(date,-7))?1:0};
const masksBefore=(p,days=14)=>masks.filter(m=>m.water===p.water&&m.date<=(p.dateEnd||p.date)&&m.date>=addDays(p.date,-days)).sort((a,b)=>mkey(a).localeCompare(mkey(b)));
function sumItems(list){const t={};list.forEach(m=>(m.items||[]).forEach(it=>{if(!it.bait&&it.amount==null)return;const k=(it.bait||'Okänt').toLowerCase()+'|'+(it.unit||'');const o=t[k]||(t[k]={bait:it.bait||'Okänt',unit:it.unit||'',amount:0});o.amount+=it.amount||0}));return Object.values(t).sort((a,b)=>b.amount-a.amount)}
const itemTxt=it=>((it.amount!=null?fmt(it.amount,3)+' '+esc(it.unit||'')+' ':'')+esc(it.bait||'')).trim();
const sumTxt=list=>sumItems(list).map(o=>(o.amount?fmt(o.amount,3)+' '+esc(o.unit)+' ':'')+esc(o.bait)).join(', ');
const daysAgo=d=>Math.round((new Date(todayStr())-new Date(d))/864e5);
const agoTxt=d=>{const n=daysAgo(d);return n<=0?'idag':n===1?'igår':n+' dagar sedan'};
/* ---------- årsrapport: "Mitt fiskeår" som bild att dela ---------- */
const MONL=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];
function yearStats(yr){
  yr=String(yr);
  const ps=passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live&&p.date&&p.date.startsWith(yr));
  const cs=ps.flatMap(p=>(p.catches||[]).filter(c=>c.species).map(c=>({c,p,d:catchDate(c,p)})));
  const n=x=>x.c.count||1,fish=cs.reduce((t,x)=>t+n(x),0);
  const days=new Set();for(const p of ps)for(const d of passDays(p))if(d.startsWith(yr))days.add(d);
  const sp=new Map(),bait=new Map(),wat=new Map(),mon=Array(12).fill(0);
  for(const x of cs){sp.set(x.c.species,(sp.get(x.c.species)||0)+n(x));if(x.c.bait)bait.set(x.c.bait,(bait.get(x.c.bait)||0)+n(x));wat.set(x.p.water,(wat.get(x.p.water)||0)+n(x));mon[+x.d.slice(5,7)-1]+=n(x)}
  const top=m=>[...m.entries()].sort((a,b)=>b[1]-a[1])[0]||null;
  const weighed=cs.filter(x=>x.c.weight!=null&&!(x.c.count>1)).sort((a,b)=>b.c.weight-a.c.weight);
  const big=weighed[0]||null,bigPh=weighed.find(x=>cPhotos(x.c).length)||null;
  const pbs=Object.entries(PB).filter(([s,b])=>b.w&&catchDate(b.w.c,b.w.p).startsWith(yr)&&!b.w.p.pbOnly).map(([s,b])=>({s,c:b.w.c}));
  const regs=cs.filter(x=>isRegga(x.c)).length;
  const recap=new Map();for(const x of cs)if(x.c.indiv&&indivCatches(x.c.indiv).length>1)recap.set(x.c.indiv,(recap.get(x.c.indiv)||0)+1);
  const topInd=[...recap.entries()].sort((a,b)=>b[1]-a[1])[0];
  const ev=ps.flatMap(p=>p.events||[]);
  const mkg=masks.filter(m=>m.date&&m.date.startsWith(yr)).reduce((t,m)=>t+kgOf(m.items),0);
  const bm=mon.indexOf(Math.max(...mon));
  return {yr,passes:ps.length,blank:ps.filter(p=>!nCatch(p)).length,days:days.size,fish,species:sp.size,waters:new Set(ps.map(p=>p.water)).size,
    topSp:top(sp),topBait:top(bait),topWater:top(wat),mon,bestMonth:fish?bm:null,big,bigPh,pbs,regs,recapN:[...recap.values()].reduce((a,b)=>a+b,0),
    topInd:topInd?{name:indivName(topInd[0]),n:indivCatches(topInd[0]).length}:null,runs:ev.filter(e=>e.type==='run').length,lost:ev.filter(e=>e.type==='lost').length,maskKg:mkg};
}
const loadImg=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
function rrect(x,X,Y,W,Hh,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+Hh,r);x.arcTo(X+W,Y+Hh,X,Y+Hh,r);x.arcTo(X,Y+Hh,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
async function drawYear(cv,S,o){
  const story=o.format!=='feed',W=1080,Hh=story?1920:1350;cv.width=W;cv.height=Hh;const x=cv.getContext('2d');
  try{await Promise.all(['700 80px "Barlow Condensed"','600 40px Barlow','500 30px Barlow'].map(f=>document.fonts.load(f)))}catch{}
  const FC='"Barlow Condensed",Barlow,system-ui,sans-serif',FB='Barlow,system-ui,sans-serif';
  const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#061726');g.addColorStop(.55,'#0d3550');g.addColorStop(.85,'#7a3d22');g.addColorStop(1,'#e8783a');x.fillStyle=g;x.fillRect(0,0,W,Hh);
  /* solglöd och vattenlinje */
  const sg=x.createRadialGradient(W/2,Hh*.93,10,W/2,Hh*.93,W*.7);sg.addColorStop(0,'rgba(255,210,150,.55)');sg.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=sg;x.fillRect(0,0,W,Hh);
  const t=(s,X,Y,f,c='#f3f7f6',al='left')=>{x.font=f;x.fillStyle=c;x.textAlign=al;x.fillText(s,X,Y)};
  const fit=(s,maxW,f)=>{x.font=f;let str=String(s);while(x.measureText(str).width>maxW&&str.length>3)str=str.slice(0,-2);return str===String(s)?str:str.slice(0,-1)+'…'};
  let y=story?120:92;
  t('METEDAGBOKEN',64,y,`700 34px ${FC}`,'#ffb27a');y+=story?120:92;
  {let fs=story?112:92;x.font=`700 ${fs}px ${FC}`;while(x.measureText(`Mitt fiskeår ${S.yr}`).width>W-210&&fs>50){fs-=4;x.font=`700 ${fs}px ${FC}`}t(`Mitt fiskeår ${S.yr}`,64,y,`700 ${fs}px ${FC}`)}y+=story?40:28;
  /* bild på största fisken */
  const phH=story?540:400;
  if(o.photo&&S.bigPh){const src=await photoURL(cPhotos(S.bigPh.c)[0]),im=await loadImg(src);
    if(im){y+=20;x.save();rrect(x,64,y,W-128,phH,36);x.clip();const k=Math.max((W-128)/im.width,phH/im.height),iw=im.width*k,ih=im.height*k;x.drawImage(im,64+(W-128-iw)/2,y+(phH-ih)/2,iw,ih);
      const sh=x.createLinearGradient(0,y+phH*.55,0,y+phH);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=sh;x.fillRect(64,y,W-128,phH);x.restore();
      const b=S.bigPh.c;t(fit(`${b.species} ${fmt(b.weight,3)} kg`,W-200,`700 ${story?78:64}px ${FC}`),100,y+phH-(story?92:78),`700 ${story?78:64}px ${FC}`);
      t(fit(`${S.bigPh===S.big?'Årets största':'Årets fångst'} · ${S.bigPh.d}${o.hideWater?'':' · '+S.bigPh.p.water}`,W-200,`500 32px ${FB}`),100,y+phH-40,`500 32px ${FB}`,'#e9eef0');
      y+=phH}}
  else if(S.big){y+=40;x.save();rrect(x,64,y,W-128,story?260:200,32);x.fillStyle='rgba(255,255,255,.08)';x.fill();x.restore();
    t('Årets största',100,y+70,`600 32px ${FB}`,'#ffb27a');t(fit(`${S.big.c.species} ${fmt(S.big.c.weight,3)} kg`,W-200,`700 ${story?92:76}px ${FC}`),100,y+(story?170:150),`700 ${story?92:76}px ${FC}`);
    t(`${S.big.d}${o.hideWater?'':' · '+S.big.p.water}`,100,y+(story?225:185),`500 30px ${FB}`,'#cfe0e6');y+=story?260:200}
  /* nyckeltal */
  y+=story?60:36;const K=[[S.passes,'pass'],[S.days,S.days===1?'dag vid vattnet':'dagar vid vattnet'],[S.fish,'fiskar'],[S.regs,'reggor'],[S.species,S.species===1?'art':'arter'],[o.hideWater?S.pbs.length:S.waters,o.hideWater?'nya PB':S.waters===1?'vatten':'vatten']];
  const cw=(W-128-40)/3,ch=story?150:124;
  K.forEach(([v,l],i)=>{const cx=64+(i%3)*(cw+20),cy=y+Math.floor(i/3)*(ch+20);x.save();rrect(x,cx,cy,cw,ch,26);x.fillStyle='rgba(255,255,255,.09)';x.fill();x.restore();
    t(String(v),cx+28,cy+(story?88:72),`700 ${story?78:62}px ${FC}`);t(l,cx+30,cy+(story?126:106),`500 ${story?27:24}px ${FB}`,'#cfe0e6')});
  y+=2*ch+20+(story?60:36);
  /* månader */
  if(S.fish){const mx=Math.max(...S.mon),bw=(W-128)/12,bh=story?130:100;
    t(S.bestMonth!=null?`Bästa månaden: ${['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'][S.bestMonth]}`:'',64,y,`600 34px ${FB}`,'#ffd2a0');y+=24;
    x.fillStyle='rgba(255,255,255,.25)';x.fillRect(64,y+bh,W-128,2);S.mon.forEach((v,i)=>{if(v){const h=Math.max(10,v/mx*bh);x.fillStyle=i===S.bestMonth?'#ff8a3d':'rgba(255,255,255,.4)';x.save();rrect(x,64+i*bw+6,y+bh-h,bw-12,h,8);x.fill();x.restore()}t(MONL[i],64+i*bw+bw/2,y+bh+36,`500 24px ${FB}`,'#cfe0e6','center')});
    y+=bh+(story?100:76)}
  /* rader */
  const lines=[S.topSp&&['Mest fångade',`${S.topSp[0]} · ${S.topSp[1]} st`],S.topBait&&['Bästa bete',`${S.topBait[0]} · ${S.topBait[1]} fiskar`],!o.hideWater&&S.topWater&&['Bästa vatten',S.topWater[0]],
    S.pbs.length&&['Nya personliga rekord',S.pbs.slice(0,3).map(p=>p.s).join(', ')],S.topInd&&['Mest återfångade',`${S.topInd.name} · ${S.topInd.n} gånger`],S.runs&&['Runs',`${S.runs}${S.lost?` · ${S.lost} tappade`:''}`],S.maskKg>=1&&['Mäskat',`${fmt(S.maskKg,0)} kg`]].filter(Boolean);
  const room=Math.max(0,Math.floor((Hh-y-100)/(story?90:80)));
  for(const [k,v] of lines.slice(0,room)){t(k,64,y,`500 28px ${FB}`,'#ffb27a');t(fit(v,W-128,`700 ${story?48:42}px ${FC}`),64,y+(story?46:40),`700 ${story?48:42}px ${FC}`);y+=story?90:80}
  /* fot */
  t('Gjord med Metedagboken',W/2,Hh-56,`600 30px ${FB}`,'rgba(255,255,255,.85)','center');
  /* flöte */
  const fx=W-120,fy=story?110:80;x.fillStyle='#ff7a1f';rrect(x,fx-6,fy-58,12,26,6);x.fill();x.beginPath();x.moveTo(fx-22,fy-36);x.quadraticCurveTo(fx,fy-46,fx+22,fy-36);x.lineTo(fx+16,fy+10);x.quadraticCurveTo(fx,fy+18,fx-16,fy+10);x.closePath();x.fill();
  x.fillStyle='#fff';x.beginPath();x.moveTo(fx-22,fy-36);x.quadraticCurveTo(fx,fy-46,fx+22,fy-36);x.lineTo(fx+20,fy-20);x.quadraticCurveTo(fx,fy-28,fx-20,fy-20);x.closePath();x.fill();
}
function openYear(yr){
  const d=$('#yrDlg');const years=[...new Set(passes.filter(p=>!p.pbOnly&&!p.sample&&p.date).map(p=>p.date.slice(0,4)))].sort().reverse();
  const st={yr:String(yr||years[0]||new Date().getFullYear()),format:'story',photo:true,hideWater:false};
  const draw=async()=>{const S=yearStats(st.yr);
    $('#yrBody').innerHTML=`<h2 id="yrTitle" tabindex="-1" autofocus>Mitt fiskeår</h2>
      <div class="row yrctl"><select id="yrYear" aria-label="År">${(years.length?years:[st.yr]).map(y=>`<option${y===st.yr?' selected':''}>${y}</option>`).join('')}</select>
        <div class="pseg"><button type="button" role="radio" aria-checked="${st.format==='story'}" data-yf="story">Story 9:16</button><button type="button" role="radio" aria-checked="${st.format==='feed'}" data-yf="feed">Inlägg 4:5</button></div></div>
      <div class="row yropt"><label><input type="checkbox" id="yrPhoto"${st.photo?' checked':''}> Bild på årets största</label><label><input type="checkbox" id="yrHide"${st.hideWater?' checked':''}> Dölj vattennamn</label></div>
      <div class="yrprev"><canvas id="yrCanvas"></canvas></div>
      <p class="sub" id="yrSum">${S.passes} pass, ${S.fish} fiskar, ${S.regs} reggor${S.big?`, största ${esc(catchTxt(S.big.c))}${st.hideWater?'':' i '+esc(S.big.p.water)}`:''}.${S.passes?'':' Inga pass det här året ännu.'}</p>
      <div class="row wbtns"><button type="button" class="btn" id="yrPlay3">▶ Bläddra genom året</button><button type="button" class="btn" id="yrSave">Spara bild</button>${navigator.share?'<button type="button" class="btn primary" id="yrShare">Dela</button>':''}</div>`;
    const cv=$('#yrCanvas');await drawYear(cv,S,st);
    $('#yrYear').onchange=e=>{st.yr=e.target.value;draw()};
    $('#yrPlay3').onclick=()=>{d.close();openYearStory(st.yr)};
    $('#yrBody').querySelectorAll('[data-yf]').forEach(b=>b.onclick=()=>{st.format=b.dataset.yf;draw()});
    $('#yrPhoto').onchange=e=>{st.photo=e.target.checked;draw()};$('#yrHide').onchange=e=>{st.hideWater=e.target.checked;draw()};
    const blob=()=>new Promise(r=>cv.toBlob(r,'image/jpeg',.92));const name=`Mitt-fiskear-${st.yr}.jpg`;
    $('#yrSave').onclick=async()=>{const b=await blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
    if($('#yrShare'))$('#yrShare').onclick=async()=>{const b=await blob(),f=new File([b],name,{type:'image/jpeg'});
      try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:`Mitt fiskeår ${st.yr}`});else $('#yrSave').click()}catch(e){if(e.name!=='AbortError')$('#yrSave').click()}};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}
/* ---------- dela en fångst som bild (samma stil som Mitt fiskeår) ---------- */
const ordSv=n=>n+((n%10===1||n%10===2)&&n%100!==11&&n%100!==12?':a':':e');
function catchCardInfo(p,c){
  const tags=[];const b=PB[(c.species||'').trim()];
  if(b&&((b.w&&b.w.c===c)||(b.l&&b.l.c===c)))tags.push('Personligt rekord');
  if(isRegga(c))tags.push('Regga');
  if(c.indiv){const L=indivCatches(c.indiv),i=L.findIndex(x=>x.c===c);if(L.length>1&&i>0)tags.push(`Fångad för ${ordSv(i+1)} gången`)}
  return {tags,indiv:c.indiv&&indivCatches(c.indiv).length>1?indivName(c.indiv):''}}
async function drawCatch(cv,p,c,o){
  const story=o.format!=='feed',W=1080,Hh=story?1920:1350;cv.width=W;cv.height=Hh;const x=cv.getContext('2d');
  try{await Promise.all(['700 80px "Barlow Condensed"','600 40px Barlow','500 30px Barlow'].map(f=>document.fonts.load(f)))}catch{}
  const FC='"Barlow Condensed",Barlow,system-ui,sans-serif',FB='Barlow,system-ui,sans-serif';
  const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#061726');g.addColorStop(.55,'#0d3550');g.addColorStop(.85,'#7a3d22');g.addColorStop(1,'#e8783a');x.fillStyle=g;x.fillRect(0,0,W,Hh);
  const sg=x.createRadialGradient(W/2,Hh*.93,10,W/2,Hh*.93,W*.7);sg.addColorStop(0,'rgba(255,210,150,.55)');sg.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=sg;x.fillRect(0,0,W,Hh);
  const t=(s,X,Y,f,col='#f3f7f6',al='left')=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.fillText(s,X,Y)};
  const fit=(s,maxW,f)=>{x.font=f;let str=String(s);while(x.measureText(str).width>maxW&&str.length>3)str=str.slice(0,-2);return str===String(s)?str:str.slice(0,-1)+'…'};
  const info=catchCardInfo(p,c);
  let y=story?120:92;t('METEDAGBOKEN',64,y,`700 34px ${FC}`,'#ffb27a');
  /* flöte */
  const fx=W-120,fy=story?110:80;x.fillStyle='#ff7a1f';rrect(x,fx-6,fy-58,12,26,6);x.fill();x.beginPath();x.moveTo(fx-22,fy-36);x.quadraticCurveTo(fx,fy-46,fx+22,fy-36);x.lineTo(fx+16,fy+10);x.quadraticCurveTo(fx,fy+18,fx-16,fy+10);x.closePath();x.fill();
  x.fillStyle='#fff';x.beginPath();x.moveTo(fx-22,fy-36);x.quadraticCurveTo(fx,fy-46,fx+22,fy-36);x.lineTo(fx+20,fy-20);x.quadraticCurveTo(fx,fy-28,fx-20,fy-20);x.closePath();x.fill();
  y+=story?50:36;
  const ph=cPhotos(c)[o.ph];let im=null;if(ph!=null&&o.ph>=0){im=await loadImg(await photoURL(ph))}
  if(im){const phH=story?1000:620;x.save();rrect(x,64,y,W-128,phH,36);x.clip();const k=Math.max((W-128)/im.width,phH/im.height),iw=im.width*k,ih=im.height*k;x.drawImage(im,64+(W-128-iw)/2,y+(phH-ih)/2,iw,ih);x.restore();y+=phH+(story?100:84)}
  else y+=story?260:140;
  /* art och vikt */
  const main=c.weight!=null?`${fmt(c.weight,3)} kg`:c.length!=null?`${fmt(c.length)} cm`:'';
  t(fit(c.species||'Fisk',W-128,`600 ${story?52:44}px ${FB}`),64,y,`600 ${story?52:44}px ${FB}`,'#ffd2a0');y+=story?(main?150:20):(main?122:16);
  if(main){let fs=story?150:120;x.font=`700 ${fs}px ${FC}`;while(x.measureText(main).width>W-128&&fs>60){fs-=6;x.font=`700 ${fs}px ${FC}`}t(main,64,y,`700 ${fs}px ${FC}`)}
  const sub=[c.weight!=null&&c.length!=null?fmt(c.length)+' cm':'',c.girth!=null?'omkrets '+fmt(c.girth)+' cm':''].filter(Boolean).join(' · ');
  if(sub){y+=story?58:50;t(sub,64,y,`500 ${story?36:32}px ${FB}`,'#e9eef0')}
  /* märken */
  if(info.tags.length){y+=story?44:36;let bx=64;for(const tg of info.tags){x.font=`700 ${story?30:27}px ${FB}`;const w=x.measureText(tg).width+40,bh=story?54:48;if(bx+w>W-64){bx=64;y+=bh+12}
    x.save();rrect(x,bx,y,w,bh,bh/2);x.fillStyle=tg==='Regga'?'#ffb000':'#ff7a1f';x.fill();x.restore();t(tg,bx+20,y+bh*.68,`700 ${story?30:27}px ${FB}`,tg==='Regga'?'#1a1205':'#fff');bx+=w+12}y+=story?54:48}
  /* rader */
  y+=story?80:56;
  const when=shortDate(catchDate(c,p))+(c.time?' · kl '+c.time:'');
  const lines=[['Fångad',when],o.bait&&c.bait&&['Bete',c.bait],!o.hideWater&&p.water&&['Vatten',p.water],info.indiv&&['Individ',info.indiv],c.angler&&['Fångad av',c.angler]].filter(Boolean);
  const room=Math.max(0,Math.floor((Hh-y-90)/(story?96:80)));
  for(const [k,v] of lines.slice(0,room)){t(k,64,y,`500 28px ${FB}`,'#ffb27a');t(fit(v,W-128,`700 ${story?50:42}px ${FC}`),64,y+(story?50:42),`700 ${story?50:42}px ${FC}`);y+=story?96:80}
  t('Gjord med Metedagboken',W/2,Hh-56,`600 30px ${FB}`,'rgba(255,255,255,.85)','center');
}
function openCatchCard(pid,cid,photoId){
  const p=passes.find(x=>x.id===pid),c=p&&(p.catches||[]).find(x=>x.id===cid);if(!c)return;
  const d=$('#yrDlg'),n=cPhotos(c).length;
  const st={format:'story',ph:n?Math.max(0,cPhotos(c).indexOf(photoId)):-1,hideWater:true,bait:true};
  const draw=async()=>{
    $('#yrBody').innerHTML=`<h2 id="yrTitle" tabindex="-1" autofocus>Dela fångsten</h2>
      <div class="row yrctl"><div class="pseg"><button type="button" role="radio" aria-checked="${st.format==='story'}" data-yf="story">Story 9:16</button><button type="button" role="radio" aria-checked="${st.format==='feed'}" data-yf="feed">Inlägg 4:5</button></div>
        ${n?`<select id="ccPh" aria-label="Bild">${cPhotos(c).map((_,i)=>`<option value="${i}"${st.ph===i?' selected':''}>Bild ${i+1}</option>`).join('')}<option value="-1"${st.ph<0?' selected':''}>Ingen bild</option></select>`:''}</div>
      <div class="row yropt"><label><input type="checkbox" id="ccHide"${st.hideWater?' checked':''}> Dölj vattennamn</label>${c.bait?`<label><input type="checkbox" id="ccBait"${st.bait?' checked':''}> Visa bete</label>`:''}</div>
      <div class="yrprev"><canvas id="yrCanvas"></canvas></div>
      <p class="sub">${n?'':'Fisken har ingen bild. Lägg till en när du redigerar passet, så kommer den med. '}Bilden skapas på telefonen och delas bara om du själv väljer det.</p>
      <div class="row wbtns"><button type="button" class="btn" id="yrSave">Spara bild</button>${navigator.share?'<button type="button" class="btn primary" id="yrShare">Dela</button>':''}</div>`;
    const cv=$('#yrCanvas');await drawCatch(cv,p,c,st);
    $('#yrBody').querySelectorAll('[data-yf]').forEach(b=>b.onclick=()=>{st.format=b.dataset.yf;draw()});
    if($('#ccPh'))$('#ccPh').onchange=e=>{st.ph=+e.target.value;draw()};
    $('#ccHide').onchange=e=>{st.hideWater=e.target.checked;draw()};if($('#ccBait'))$('#ccBait').onchange=e=>{st.bait=e.target.checked;draw()};
    const blob=()=>new Promise(r=>cv.toBlob(r,'image/jpeg',.92));const name=`${(c.species||'fangst').replace(/[^\wåäöÅÄÖ-]+/g,'-')}-${catchDate(c,p)}.jpg`;
    $('#yrSave').onclick=async()=>{const b=await blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
    if($('#yrShare'))$('#yrShare').onclick=async()=>{const b=await blob(),f=new File([b],name,{type:'image/jpeg'});
      try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:c.species||'Fångst'});else $('#yrSave').click()}catch(e){if(e.name!=='AbortError')$('#yrSave').click()}};
  };
  draw();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
}
/* Musik till Mitt fiskeår: wrapped.mp3, ett eget stycke gjort för appen (se MUSIK.md).
   Hämtas i förväg som blob, så att den kan startas direkt i klicket (krävs i iOS) och fungerar offline. */
let ysBlobUrl=null,ysBlobP=null;
function ysPrefetch(){if(ysBlobUrl||ysBlobP)return ysBlobP;ysBlobP=fetch('wrapped.mp3').then(r=>r.ok?r.blob():null).then(b=>{if(b)ysBlobUrl=URL.createObjectURL(b)}).catch(()=>{}).finally(()=>{ysBlobP=null});return ysBlobP}
const ysMuted=()=>ls.get('fd_ysmute')==='1';
/* Bläddra genom fiskeåret: helskärmsbilder som i en story, med fiskbilder */
function openYearStory(yr){
  yr=String(yr);const S=yearStats(yr);
  const ps=passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live&&p.date&&p.date.startsWith(yr));
  const cs=ps.flatMap(p=>(p.catches||[]).filter(c=>c.species).map(c=>({c,p,d:catchDate(c,p)})));
  const ph=x=>cPhotos(x.c)[0];
  const top5=cs.filter(x=>x.c.weight!=null&&!(x.c.count>1)).sort((a,b)=>b.c.weight-a.c.weight).slice(0,5);
  const withPh=cs.filter(ph).sort((a,b)=>(b.c.weight||0)-(a.c.weight||0)).slice(0,12);
  const MN=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
  const img=(id,cls='')=>id?`<img data-photo="${esc(id)}" alt="" class="${cls}">`:'';
  const slides=[];
  slides.push(`<div class="ys-c"><p class="ys-k">METEDAGBOKEN</p><h2 class="ys-h">Ditt fiskeår ${yr}</h2><p class="ys-big">${S.passes} pass</p><p class="ys-p">${S.days} ${S.days===1?'dag':'dagar'} vid vattnet${S.blank?`, varav ${S.blank} blankpass`:''}.</p><p class="ys-hint">Tryck till höger för nästa →</p></div>`);
  if(S.fish)slides.push(`<div class="ys-c"><p class="ys-k">Det blev</p><p class="ys-mega">${S.fish}</p><p class="ys-h2">${S.fish===1?'fisk':'fiskar'}</p><div class="ys-row"><span><b>${S.species}</b>${S.species===1?'art':'arter'}</span><span><b>${S.waters}</b>vatten</span><span><b>${S.regs}</b>reggor</span></div></div>`);
  if(S.big){const pid=ph(S.big);
    slides.push(`<div class="${pid?'ys-photo':'ys-photo nophoto'}">${img(pid,'ys-bg')}<div class="ys-over"><p class="ys-k">Årets största</p><p class="ys-mega2">${esc(S.big.c.species)}<br>${fmt(S.big.c.weight,3)} kg</p><p class="ys-p">${esc(S.big.d)} · ${esc(S.big.p.water)}${S.big.p.spot?' · '+esc(S.big.p.spot):''}${S.big.c.bait?'<br>'+esc(S.big.c.bait):''}</p></div></div>`)}
  if(S.bigPh&&S.bigPh!==S.big){const pid=ph(S.bigPh);slides.push(`<div class="ys-photo">${img(pid,'ys-bg')}<div class="ys-over"><p class="ys-k">Årets fångst i bild</p><p class="ys-mega2">${esc(S.bigPh.c.species)}<br>${fmt(S.bigPh.c.weight,3)} kg</p><p class="ys-p">${esc(S.bigPh.d)} · ${esc(S.bigPh.p.water)}</p></div></div>`)}
  if(top5.length>=3)slides.push(`<div class="ys-c"><p class="ys-k">Årets tyngsta</p><div class="ys-list">${top5.map((x,i)=>`<div class="ys-li"><span class="ys-n">${i+1}</span>${ph(x)?img(ph(x),'ys-th'):'<span class="ys-th none">🐟</span>'}<span><b>${esc(x.c.species)} ${fmt(x.c.weight,3)} kg</b><br><span class="ys-s">${esc(x.d)} · ${esc(x.p.water)}</span></span></div>`).join('')}</div></div>`);
  if(S.fish&&S.bestMonth!=null){const mx=Math.max(...S.mon);slides.push(`<div class="ys-c"><p class="ys-k">Bästa månaden</p><h2 class="ys-h">${MN[S.bestMonth].replace(/^./,c=>c.toUpperCase())}</h2><p class="ys-p">${S.mon[S.bestMonth]} ${S.mon[S.bestMonth]===1?'fisk':'fiskar'} den månaden.</p><div class="ys-bars">${S.mon.map((v,i)=>`<span class="${i===S.bestMonth?'on':''}"><i style="height:${v?Math.max(6,Math.round(v/mx*100)):0}%"></i><em>${MONL[i]}</em></span>`).join('')}</div></div>`)}
  if(S.pbs.length)slides.push(`<div class="ys-c"><p class="ys-k">Nya personliga rekord</p><div class="ys-list">${S.pbs.map(x=>{const pr=passes.find(p=>(p.catches||[]).includes(x.c));return `<div class="ys-li">${cPhotos(x.c)[0]?img(cPhotos(x.c)[0],'ys-th'):'<span class="ys-th none">🏆</span>'}<span><b>${esc(x.s)} ${fmt(x.c.weight,3)} kg</b><br><span class="ys-s">${pr?esc(catchDate(x.c,pr))+' · '+esc(pr.water):''}</span></span></div>`}).join('')}</div></div>`);
  if(S.topInd){const id=indivs.find(i=>i.name===S.topInd.name)?.id,p0=id?indivPhotos(id)[0]:null;slides.push(`<div class="ys-photo">${p0?img(p0.id,'ys-bg'):''}<div class="ys-over"><p class="ys-k">Mest återfångade</p><p class="ys-mega2">${esc(S.topInd.name)}</p><p class="ys-p">Fångad ${S.topInd.n} gånger totalt</p></div></div>`)}
  {const pm=new Map(),am=new Map();
    for(const p of ps){for(const n of companyList(p)){const k=normS(n);if(!pm.has(k))pm.set(k,{n,c:0});pm.get(k).c++}
      for(const c of p.catches||[])if(c.angler&&c.species){const k=normS(c.angler);if(!am.has(k))am.set(k,{n:c.angler,c:0,big:null,p:null,ph:[]});const a=am.get(k);a.c+=c.count>1?c.count:1;{const f=cPhotos(c)[0];if(f)a.ph.push({f,w:c.weight||0})}if(c.weight!=null&&!(c.count>1)&&(!a.big||c.weight>a.big.weight)){a.big=c;a.p=p}}}
    const shared=ps.filter(p=>companyList(p).length).length;
    if(pm.size||am.size){const ppl=[...pm.values()].sort((a,b)=>b.c-a.c).slice(0,5),an=[...am.values()].sort((a,b)=>b.c-a.c).slice(0,5);
      slides.push(`<div class="ys-c"><p class="ys-k">Sällskapet</p><h2 class="ys-h">Du fiskade inte bara ensam</h2>${shared?`<p class="ys-p">${shared} av ${ps.length} pass med sällskap.</p>`:''}${ppl.length?`<div class="ys-list">${ppl.map(x=>`<div class="ys-li"><span class="ys-th none">👥</span><span><b>${esc(x.n)}</b><br><span class="ys-s">${x.c} pass tillsammans</span></span></div>`).join('')}</div>`:''}${an.length?`<p class="ys-p" style="margin-top:22px">Fiskar som andra fick</p><div class="ys-list">${an.map(x=>{const ph=x.ph.sort((a,b)=>b.w-a.w).slice(0,4);return `<div class="ys-ang"><div class="ys-li">${ph.length?img(ph[0].f,'ys-th'):'<span class="ys-th none">🐟</span>'}<span><b>${esc(x.n)}: ${x.c} ${x.c===1?'fisk':'fiskar'}</b>${x.big?`<br><span class="ys-s">Största ${esc(x.big.species)} ${fmt(x.big.weight,3)} kg · ${esc(x.p.water)}</span>`:''}</span></div>${ph.length>1?`<div class="ys-angph">${ph.slice(1).map(y=>img(y.f,'ys-th')).join('')}</div>`:''}</div>`}).join('')}</div>`:''}</div>`)}}
  if(S.runs||S.maskKg>=1||S.topBait)slides.push(`<div class="ys-c"><p class="ys-k">Bakom kulisserna</p>${S.topBait?`<p class="ys-p">Bästa bete</p><p class="ys-h2">${esc(S.topBait[0])}</p><p class="ys-s">${S.topBait[1]} fiskar</p>`:''}${S.runs?`<p class="ys-p" style="margin-top:28px">Runs</p><p class="ys-h2">${S.runs}${S.lost?` <span class="ys-s">· ${S.lost} tappade</span>`:''}</p>`:''}${S.maskKg>=1?`<p class="ys-p" style="margin-top:28px">Mäskat</p><p class="ys-h2">${fmt(S.maskKg,0)} kg</p>`:''}</div>`);
  if(withPh.length>=2)slides.push(`<div class="ys-c ys-mos"><p class="ys-k">Året i bilder</p><div class="ys-grid g${Math.min(withPh.length,9)>4?3:2}">${withPh.slice(0,9).map(x=>img(ph(x))).join('')}</div></div>`);
  slides.push(`<div class="ys-c"><p class="ys-k">Ditt fiskeår ${yr}</p><h2 class="ys-h">Dela med dig</h2><p class="ys-p">Skapa en bild med årets höjdpunkter att lägga upp i sociala medier.</p><button type="button" class="btn primary big" id="ysShare">Skapa bild</button><button type="button" class="btn big ys-again" id="ysAgain">Börja om</button></div>`);
  const el=$('#yrStory');let i=0,timer=null,au=null;
  const music=()=>{if(ysMuted())return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
    if(!au){au=new Audio(ysBlobUrl||'wrapped.mp3');au.loop=true;au.volume=.55}
    const pr=au.play();if(pr&&pr.catch)pr.catch(()=>{})};
  const sndClick=e=>{e.stopPropagation();if(ysMuted()){ls.del('fd_ysmute');music()}else{ls.set('fd_ysmute','1');au&&au.pause()}
    const b=el.querySelector('.ys-snd');b.outerHTML=sndBtn();el.querySelector('.ys-snd').onclick=sndClick};
  const sndBtn=()=>`<button type="button" class="ys-snd" aria-label="${ysMuted()?'Slå på musiken':'Stäng av musiken'}" aria-pressed="${!ysMuted()}">${ysMuted()?'🔇':'🔊'}</button>`;
  const draw=()=>{el.innerHTML=`<div class="ys-prog">${slides.map((_,k)=>`<span class="${k<i?'done':k===i?'cur':''}"><i></i></span>`).join('')}</div>${sndBtn()}<button type="button" class="ys-x" aria-label="Stäng">✕</button><div class="ys-slide">${slides[i]}</div><div class="ys-nav"><button type="button" class="ys-prev" aria-label="Föregående"></button><button type="button" class="ys-next" aria-label="Nästa"></button></div>`;
    hydrateImgs(el);el.querySelector('.ys-x').onclick=close;
    el.querySelector('.ys-snd').onclick=sndClick;
    el.querySelector('.ys-prev').onclick=()=>go(-1);el.querySelector('.ys-next').onclick=()=>go(1);
    const sh=$('#ysShare');if(sh){el.querySelector('.ys-nav').hidden=true;sh.onclick=()=>{close();openYear(yr)};$('#ysAgain').onclick=()=>{i=0;draw()}}
    clearTimeout(timer);if(i<slides.length-1)timer=setTimeout(()=>go(1),7000)};
  const go=d=>{const n=i+d;if(n<0)return;if(n>=slides.length){close();return}i=n;draw()};
  const key=e=>{if(el.hidden)return;if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key==='Escape')close()};
  let sx=null;el.ontouchstart=e=>{sx=e.touches[0].clientX};el.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){e.preventDefault();go(dx<0?1:-1)}sx=null};
  function close(){clearTimeout(timer);if(au){au.pause();au=null}el.hidden=true;document.body.style.overflow='';document.removeEventListener('keydown',key)}
  document.addEventListener('keydown',key);el.hidden=false;document.body.style.overflow='hidden';draw();music();
}
function renderYearBox(){const el=$('#yrBox');if(!el)return;const y=new Date().getFullYear(),m=new Date().getMonth();const yr=m===0?y-1:y;
  if(!passes.some(p=>!p.pbOnly&&!p.sample&&p.date&&p.date.startsWith(String(yr)))){el.innerHTML='';return}
  el.innerHTML=`<div class="yrbanner"><span>🎉</span><span><b>Mitt fiskeår ${yr}</b><br><span class="sub">Bläddra genom året och skapa en bild att dela</span></span><span class="yrbtns"><button type="button" class="btn small" id="yrPlay">▶ Bläddra</button><button type="button" class="btn small" id="yrOpen">Skapa bild</button></span></div>`;
  $('#yrOpen').onclick=()=>openYear(yr);$('#yrPlay').onclick=()=>openYearStory(yr);yrBannerTap(el,yr);setTimeout(ysPrefetch,1500)}
/* Ett tryck var som helst på bannern gör samma sak som ▶ Bläddra (utom på knapparna). */
function yrBannerTap(box,yr){const b=box.querySelector('.yrbanner');if(!b)return;b.classList.add('tap');
  b.onclick=e=>{if(e.target.closest('button'))return;openYearStory(yr)}}

/* ---------- startsidan Idag ---------- */
let todayFc=null;
function renderIdag(){
  const el=$('#idag');if(!el)return;
  const t=new Date(),lp=livePass();
  if(!todayFc||todayFc.day!==todayStr()){try{renderPrognos()}catch{}}
  const fc=todayFc&&todayFc.day===todayStr()?todayFc:null;
  const due=campaigns.map(c=>({c,s:campStatus(c)})).filter(x=>x.s.dueNow);
  const shopOpen=shop.filter(x=>!x.done);
  const real=passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live).sort((a,b)=>(b.date+(b.start||'')).localeCompare(a.date+(a.start||'')));
  const last=real[0],yr=String(t.getFullYear()),yp=real.filter(p=>p.date.startsWith(yr));
  const ycat=yp.flatMap(p=>(p.catches||[]).map(c=>({c,p})));
  const ybig=ycat.filter(x=>x.c.weight!=null&&!(x.c.count>1)).sort((a,b)=>b.c.weight-a.c.weight)[0];
  /* säsongshjulet just nu */
  let wheelTxt='';try{if(SHOW_WHEEL){const mode=prefs.wheel==='spec'?'spec':'mangd',D=wheelData(mode,'',0),nk=segOf(todayStr());
    const now=D.filter(d=>d.wins.some(([a,b])=>((nk-a+HALF)%HALF)<=((b-a+HALF)%HALF)&&((b-a+HALF)%HALF)+1<HALF)).map(d=>d.s);
    let nx=null;for(const d of D)for(const [a,b] of d.wins){if(((b-a+HALF)%HALF)+1>=HALF)continue;const w=(a-nk+HALF)%HALF;if(w>0&&(!nx||w<nx.w))nx={w,s:d.s}}
    if(D.length)wheelTxt=now.length?`<b>${now.map(esc).join(', ')}</b> har ${mode==='spec'?'storfiskfönster':'sin bästa tid'} just nu.`:nx?`Inget toppfönster just nu. Nästa: <b>${esc(nx.s)}</b> om ${Math.max(1,Math.round(nx.w*15.2/7))} veckor.`:''}}catch{}
  const on=k=>(prefs.idag||{})[k]!==false;
  const card=(tab,icon,title,body,extra='')=>`<button type="button" class="icard2" data-go="${tab}"${extra}><span class="ic2">${icon}</span><span class="icb2"><b>${title}</b><span>${body}</span></span></button>`;
  const gy=t.getFullYear();
  el.innerHTML=`${backupHtml()}${sfrIdagHtml()}<div class="idaghead"><h2 class="sec" style="margin:0">${t.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}</h2></div><p class="sub idtot">${$('#totals').textContent?[...$('#totals').children].map(d=>d.textContent.replace(/^(\d+)/,'$1 ')).join(' · '):''}</p>
    ${lp||on('start')?'':'<!--start av-->'}${!lp&&!on('start')?'':lp?`<button type="button" class="livecard" id="idLive"><span class="ldot"></span><span><b>Pass pågår</b><br>${esc(lp.water)}${lp.spot?' · '+esc(lp.spot):''} · sedan ${esc(lp.start)} · ${(lp.catches||[]).length} fisk, ${(lp.events||[]).filter(e=>e.type==='run').length} runs</span><span class="go">Fortsätt ›</span></button>`
      :`<div class="idstart"><button type="button" class="btn primary big" id="idStart">▶ Starta pass</button><button type="button" class="btn big" id="idNew">+ Logga ett pass i efterhand</button></div>`}
    ${(on('mask')?due:[]).map(({c,s})=>`<div class="campcard due"><div class="camptop"><div><b>Att mäska idag</b><br><span class="sub">${esc(c.name)} · ${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${s.done.length} av ${s.plan.length} gjorda</span></div><button type="button" class="btn small primary" data-idcamp="${esc(c.id)}">Mäska nu</button></div></div>`).join('')}
    ${goalsCard(gy)}
    ${[11,0].includes(t.getMonth())&&on('year')?'<div id="yrIdag"></div>':''}
    <div class="idgrid">
      ${!on('prognos')?'':card('prognos','🎯','Prognos idag',fc&&fc.best?`${esc(fc.best.word)}: <b>${Math.round(fc.best.p*100)} %</b> ${esc(fc.best.lbl)}, kl ${pad2(fc.best.a%24)}–${pad2((fc.best.b+1)%24)}<br><span class="sub">${esc(fc.water||'')}${fc.sp?' · '+esc(fc.sp):''}${fc.best.w?` · ${fmt(fc.best.w.temp,0)}°, ${fmt(fc.best.w.wind,0)} m/s`:''}</span>`:fc&&fc.next?`Bäst framöver: <b>${Math.round(fc.next.p*100)} %</b> ${esc(fc.next.lbl)}`:passes.some(p=>p.lat!=null)?'Hämtar prognos…':'Logga ett pass med plats så visas en prognos här.')}
      ${wheelTxt&&on('season')?card('prognos','🧭','Säsongen',wheelTxt):''}
      ${!on('shop')?'':card('shop','🛒','Inköpslista',shopOpen.length?`${shopOpen.length} ${shopOpen.length===1?'sak':'saker'}: ${shopOpen.slice(0,3).map(x=>esc(x.text)).join(', ')}${shopOpen.length>3?' …':''}`:'Inget att köpa just nu.')}
      ${on('flow')?'<div id="idFlow" class="idflow"></div>':''}
      ${last&&on('last')?card('pass','🎣','Senaste passet',`${esc(last.date)} · ${esc(last.water)}${last.spot?' · '+esc(last.spot):''}<br><span class="sub">${(last.catches||[]).length?(last.catches||[]).slice(0,3).map(catchTxt).join(', '):'Blankpass'}</span>`,` data-pid="${esc(last.id)}"`):''}
      ${!on('ytd')?'':card('stats','📈',`${yr} hittills`,`${yp.length} pass · ${ycat.reduce((t,x)=>t+(x.c.count||1),0)} fiskar · ${ycat.filter(x=>isRegga(x.c)).length} reggor${ybig?`<br><span class="sub">Största: ${catchTxt(ybig.c)}, ${esc(ybig.p.water)}</span>`:''}`)}
    </div>`;
  {const yb=$('#yrIdag');if(yb){const yr=t.getMonth()===0?t.getFullYear()-1:t.getFullYear();if(passes.some(p=>!p.pbOnly&&!p.sample&&p.date&&p.date.startsWith(String(yr)))){yb.innerHTML=`<div class="yrbanner"><span>🎉</span><span><b>Mitt fiskeår ${yr}</b><br><span class="sub">Bläddra genom året och skapa en bild att dela</span></span><span class="yrbtns"><button type="button" class="btn small" id="yrPlay2">▶ Bläddra</button><button type="button" class="btn small" id="yrOpen2">Skapa bild</button></span></div>`;$('#yrOpen2').onclick=()=>openYear(yr);$('#yrPlay2').onclick=()=>openYearStory(yr);yrBannerTap(yb,yr);setTimeout(ysPrefetch,1500)}}}
  {const fb=$('#idFlow');const lw=real.find(p=>winfo(p.water)?.station)?.water;
   if(fb){if(!lw)fb.remove();else{const wi=winfo(lw);flowSeries(wi.station).then(days=>{const last=days[days.length-1],f=flowInfo(days,last[0]);if(!$('#idFlow'))return;
     $('#idFlow').outerHTML=card('vatten','🌊',`Vattenföring · ${esc(lw)}`,`<b>${fmt(f.q,f.q<10?2:1)} m³/s</b>${f.cls?`, ${f.cls}`:''}${f.tr?`, ${f.tr}`:''}<br><span class="sub">SMHI ${esc(wi.stationName)} · ${esc(last[0])}</span>`,` data-fw="${esc(lw)}"`);
     const b=document.querySelector('[data-fw]');if(b)b.onclick=()=>openWaterView(b.dataset.fw)}).catch(()=>{$('#idFlow')?.remove()})}}}
  bindBackup();bindGoals(gy);bindSfrIdag();
  if($('#idLive'))$('#idLive').onclick=openLive;
  if($('#idStart'))$('#idStart').onclick=openLiveStart;
  if($('#idNew'))$('#idNew').onclick=()=>openEdit(null);
  el.querySelectorAll('[data-idcamp]').forEach(b=>b.onclick=()=>{const c=campaigns.find(x=>x.id===b.dataset.idcamp);if(c)openQuickMask(null,c)});
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.pid){openView(b.dataset.pid);return}setTab(b.dataset.go)});
}

/* ---------- live-läge: logga under passet med stora knappar ---------- */
/* Ett pågående pass sparas direkt som ett vanligt pass med p.live, så att inget går förlorat om
   telefonen startar om. Händelser (run, tappad fisk, riggbyte …) sparas i p.events. */
/* Orsaker till en tappad fisk (e.cause på händelsen) */
const LOST_CAUSES={krok:'Kroken släppte',lina:'Linbrott',fast:'Fastnade',havd:'Vid håven',krokbr:'Kroken rätades/bröts',annat:'Annat'};
const lostTxt=e=>[e.cause&&LOST_CAUSES[e.cause],e.species?e.species+' (sedd)':'',e.bait?'bete '+e.bait:''].filter(Boolean).join(', ');
/* Sedd fisk (e.type 'seen'): sådant man ser men inte fångar. Slås på i Inställningar (prefs.seen). */
const SEEN_KINDS={folj:'Följare',hopp:'Hopp/plask',bubbl:'Bubblor/grumling',yta:'I ytan/simmande',annat:'Annat'};
const seenTxt=e=>[e.kind&&SEEN_KINDS[e.kind],e.species||'',e.n>1?e.n+' st':'',e.bait?'bete '+e.bait:''].filter(Boolean).join(', ');
const seenOn=p=>prefs.seen||(p?.events||[]).some(e=>e.type==='seen');
const EV={seen:['👀','Sedd fisk'],fish:['🐟','Fisk'],run:['⚡','Run'],lost:['💨','Tappad fisk'],mask:['🥣','Mäskat'],rig:['🔧','Riggbyte'],note:['📝','Anteckning'],rod:['🎣','Utlägg'],move:['📍','Flyttade till']};
const livePass=()=>passes.find(p=>p.live);
const hhmm=()=>new Date().toTimeString().slice(0,5);
let liveTimer=null,wakeLock=null,liveFish=null,liveInput=null,liveLost=null,liveLostT=null,liveMovePos=null,liveSeen=null,liveSeenT=null;
/* Röstanteckning i live-läget: MediaRecorder spelar in, ljudet sparas i lagret photos och händelsen får e.audio, e.mime och e.dur (sekunder). */
let liveRec=null;const REC_MAX=180;
const recSupported=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
const durTxt=s=>`${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,'0')}`;
async function recStart(){
  if(!recSupported()){toast('Inspelning stöds inte i den här webbläsaren');return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('Mikrofonen gick inte att använda. Tillåt mikrofonen för sidan och försök igen.');return}
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));
  const rec=new MediaRecorder(stream,type?{mimeType:type}:undefined),chunks=[];
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  liveRec={rec,stream,chunks,t0:Date.now(),time:hhmm(),date:todayStr(),save:true};
  liveRec.timer=setInterval(()=>{if(!liveRec)return;const s=(Date.now()-liveRec.t0)/1000;const el=$('#recTime');if(el)el.textContent=durTxt(s);if(s>=REC_MAX)recStop(true)},250);
  rec.onstop=async()=>{const r=liveRec;liveRec=null;clearInterval(r.timer);r.stream.getTracks().forEach(t=>t.stop());
    if(!r.save||!r.chunks.length){drawLive();return}
    const mime=(r.rec.mimeType||r.chunks[0].type||'audio/mp4').split(';')[0],blob=new Blob(r.chunks,{type:mime}),id=uid();
    await put('photos',{id,blob});
    await liveEvent('note',{audio:id,mime,dur:Math.max(1,Math.round((Date.now()-r.t0)/1000)),time:r.time,date:r.date});toast('Röstanteckningen sparades')};
  rec.start(1000);navigator.vibrate?.(40);drawLive();
}
function recStop(save){if(!liveRec)return;liveRec.save=save;try{liveRec.rec.state!=='inactive'?liveRec.rec.stop():liveRec.rec.onstop()}catch{liveRec.rec.onstop()}}
/* Spela upp en röstanteckning. Typen sätts om, eftersom synken kan ge tillbaka filen utan rätt typ. */
let audioNow=null;
async function playAudio(e,btn){
  if(audioNow){const a=audioNow;audioNow=null;a.el.pause();a.btn.textContent=a.lbl;if(a.id===e.audio)return}
  const r=await getOne('photos',e.audio);if(!r){toast('Ljudet finns inte på den här enheten än. Synka och försök igen.');return}
  const url=URL.createObjectURL(new Blob([r.blob],{type:e.mime||r.blob.type||'audio/mp4'})),el=new Audio(url),lbl=btn.textContent;
  audioNow={el,btn,lbl,id:e.audio};btn.textContent='■ Stoppa';
  const done=()=>{URL.revokeObjectURL(url);if(audioNow&&audioNow.el===el){audioNow=null;btn.textContent=lbl}};
  el.onended=done;el.onerror=()=>{done();toast('Ljudet gick inte att spela upp på den här enheten')};
  el.play().catch(()=>{done();toast('Ljudet gick inte att spela upp')});
}
const audioBtn=e=>e.audio?`<button type="button" class="btn small audbtn" data-audio="${esc(e.id)}">▶ ${durTxt(e.dur||0)}</button>`:'';
function bindAudio(root,p){root.querySelectorAll('[data-audio]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const e=(p.events||[]).find(x=>x.id===b.dataset.audio);if(e)playAudio(e,b)})}
async function liveSave(p){p.updatedAt=new Date().toISOString();await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);refresh()}
function liveBtnUI(){const b=$('#liveBtn');if(!b)return;const p=livePass();b.classList.toggle('live',!!p);
  if(p){const m=Math.max(0,Math.round((Date.now()-new Date(p.live.started).getTime())/60000));b.textContent=`● Pass pågår ${m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min'}`}else b.textContent='▶ Starta pass'}
function openLiveStart(){
  const p0=livePass();if(p0)return openLive();
  const d=$('#mqDlg');const last=passes.filter(p=>!p.live).sort((a,b)=>b.date.localeCompare(a.date))[0];
  $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>Starta pass</h2>
    <p class="sub" style="margin:0 0 10px">Under passet loggar du fisk, runs och tappade fiskar med stora knappar. När du avslutar är passet redan ifyllt.</p>
    <div class="cform"><label class="w2">Vattendrag<input id="lsWater" list="waterList" value="${esc(last?.water||'')}"></label>
      <label>Swim<input id="lsSpot" list="lsSwims" value="${esc(last?.spot||'')}"></label><datalist id="lsSwims"></datalist>
      <label>Målart<input id="lsTarget" list="speciesList" value="${esc(last?.target||'')}"></label>
      <label class="w2">Metod<input id="lsMethod" value="${esc(last?.method||'')}"></label>
      <label>Fisketyp<select id="lsMode">${Object.entries(MODES).map(([k,t])=>`<option value="${k}"${suggestMode(last?.water||'')===k?' selected':''}>${t}</option>`).join('')}</select></label>
      <label>Antal spön<input id="lsRods" type="number" min="0" max="20" inputmode="numeric" value="${last?.rods?.length||0}"></label>
      <label class="w2">Sällskap${peopleBox('lsCompany','Vilka fiskar du med?')}</label></div>
    <p class="sub" id="lsRodsTxt" style="margin:4px 0 0"></p>
    <div id="lsRecent" class="lsrecent"></div>
    <div class="row wbtns"><button type="button" class="btn" id="lsNav">🧭 Hitta tillbaka</button><button type="button" class="btn" id="lsCancel">Avbryt</button><button type="button" class="btn primary" id="lsGo">▶ Starta</button></div>`;
  const rodsTxt=()=>{const L=lastRods($('#lsWater').value.trim(),$('#lsSpot').value.trim()),n=parseInt($('#lsRods').value)||0;
    $('#lsRodsTxt').innerHTML=n?L&&L.rods.length===n?`Spöna läggs ut som förra gången: ${L.rods.map(r=>`<b>${esc(r.name)}</b>${setTxt(r.sets[0])?' '+setTxt(r.sets[0]):''}`).join(', ')}. Ändra under passet genom att trycka på spöt.`:'Du loggar varje spö för sig och väljer spö när du trycker Fisk eller Run.':'Med 0 spön loggar du som tidigare, utan koppling till spön.'};
  const rec=()=>{showRecent($('#lsRecent'),$('#lsWater').value.trim(),$('#lsSpot').value.trim());rodsTxt()};$('#lsRods').oninput=rodsTxt;
  const sw=()=>{$('#lsSwims').innerHTML=swimNames($('#lsWater').value.trim()).map(x=>`<option value="${esc(x)}">`).join('');rec()};$('#lsWater').onchange=()=>{if(!$('#lsMode').dataset.user)$('#lsMode').value=suggestMode($('#lsWater').value.trim());sw()};$('#lsMode').onchange=()=>{$('#lsMode').dataset.user='1';fillWaterListF($('#lsMode').value,$('#lsWater'))};fillWaterListF($('#lsMode').value,$('#lsWater'));$('#lsSpot').onchange=rec;sw();
  $('#lsCancel').onclick=()=>d.close();
  $('#lsNav').onclick=()=>openNav($('#lsWater').value.trim());
  bindPeople('lsCompany','');
  $('#lsGo').onclick=async()=>{const w=$('#lsWater').value.trim();if(!w){toast('Ange vattendrag');return}
    const sp=$('#lsSpot').value.trim(),sw0=findSwim(w,sp),prev=passes.filter(x=>x.water===w&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const now=new Date().toISOString();
    const p={id:uid(),date:todayStr(),dateEnd:'',start:hhmm(),end:'',water:w,spot:sp,target:$('#lsTarget').value.trim(),method:$('#lsMethod').value.trim(),
      lat:sw0&&sw0.lat!=null?+sw0.lat:prev?prev.lat:null,lon:sw0&&sw0.lon!=null?+sw0.lon:prev?prev.lon:null,notes:'',photos:[],catches:[],events:[],live:{started:now},createdAt:now};
    {const co=peopleVal('lsCompany');if(co)p.company=co}
    const mode=$('#lsMode').value,nr=Math.max(0,Math.min(20,parseInt($('#lsRods').value)||0));if(mode)p.mode=mode;
    if(nr){const L=lastRods(w,sp);p.rods=L&&L.rods.length===nr?L.rods:Array.from({length:nr},(_,i)=>newRod(mode,i,nr))}
    await liveSave(p);autoSync();d.close();render();openLive()};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
let liveRodPick=null;
/* Snabbvalet efter Tappad fisk stängs av sig självt 45 sekunder efter senaste trycket */
function liveLostTimer(){clearTimeout(liveLostT);liveLostT=setTimeout(()=>{if(liveLost){liveLost=null;if(!$('#liveSheet').hidden)drawLive()}},45000)}
function liveSeenTimer(){clearTimeout(liveSeenT);liveSeenT=setTimeout(()=>{if(liveSeen){liveSeen=null;if(!$('#liveSheet').hidden)drawLive()}},45000)}
async function liveEvent(type,extra={}){
  const p=livePass();if(!p)return;const ev={id:uid(),type,time:hhmm(),date:todayStr(),...extra};if(!ev.rod)delete ev.rod;
  if(type==='lost'&&ev.rod){const r=rodById(p,ev.rod),s=r?curSet(r):{};if(s.bait)ev.bait=s.bait;if(s.rig)ev.rig=s.rig}
  if(type==='seen'&&(p.rods||[]).length===1){const r=p.rods[0],s=curSet(r);ev.rod=r.id;if(s.bait)ev.bait=s.bait}
  p.events=[...(p.events||[]),ev];let c=null;
  if(type==='fish'){c={id:uid(),species:p.target||'',count:1,length:null,weight:null,time:ev.time,bait:'',notes:''};if(todayStr()!==p.date)c.date=todayStr();if(ev.rod){c.rod=ev.rod;fillFromRod(c,p)}p.catches=[...(p.catches||[]),c];ev.catch=c.id;liveFish=c.id}
  if(type==='lost'){liveLost=ev.id;liveLostTimer()}
  if(type==='seen'){liveSeen=ev.id;liveSeenTimer()}
  await liveSave(p);navigator.vibrate?.(60);
  drawLive();
  /* Båt och is: telefonens position sparas på händelsen och fisken (där du står när fisken landas) */
  if(gpsMode(p)&&['fish','run','lost','seen'].includes(type))gpsPos().then(async pos=>{const q=livePass();if(!q)return;const e=(q.events||[]).find(x=>x.id===ev.id);if(!e)return;e.pos=pos;
    const cc=c&&(q.catches||[]).find(x=>x.id===c.id);if(cc)cc.pos=pos;await liveSave(q);if(liveFish===c?.id)drawLive()}).catch(()=>{});
}
/* Fisk, run och tappad med flera spön: välj spö först. Ett spö väljs automatiskt. */
function liveRodEvent(type){const p=livePass();const rods=p.rods||[];
  if(rods.length===1)return liveEvent(type,{rod:rods[0].id});
  if(rods.length>1){liveRodPick=type;liveInput=null;drawLive();return}
  liveEvent(type)}
function openLive(){
  const p=livePass();if(!p)return;
  const sh=$('#liveSheet');sh.hidden=false;document.body.style.overflow='hidden';ls.set('fd_liveopen','1');
  try{navigator.wakeLock?.request('screen').then(w=>{wakeLock=w}).catch(()=>{})}catch{}
  clearInterval(liveTimer);liveTimer=setInterval(()=>{if(!sh.hidden){const e=$('#liveElapsed');if(e)e.textContent=elapsedTxt(livePass())}liveBtnUI()},30000);
  drawLive();
}
function closeLive(){if(liveRec)recStop(true);if(audioNow){audioNow.el.pause();audioNow=null}ls.del('fd_liveopen');$('#liveSheet').hidden=true;document.body.style.overflow='';clearInterval(liveTimer);try{wakeLock?.release()}catch{}wakeLock=null;liveBtnUI();render()}
const elapsedTxt=p=>{if(!p)return '';const m=Math.max(0,Math.round((Date.now()-new Date(p.live.started).getTime())/60000));return m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`};
function drawLive(){
  const p=livePass(),sh=$('#liveSheet');if(!p){closeLive();return}
  const ev=p.events||[],cnt=t=>ev.filter(e=>e.type===t).length;
  const fc=liveFish&&(p.catches||[]).find(c=>c.id===liveFish);
  const le=!fc&&liveLost&&ev.find(e=>e.id===liveLost),se=!fc&&!le&&liveSeen&&ev.find(e=>e.id===liveSeen);
  const spOpts=[...new Set([p.target,...(p.catches||[]).map(c=>c.species),...speciesList().slice(0,4)].filter(Boolean))].slice(0,6);
  sh.innerHTML=`<div class="livehead"><button type="button" class="btn ghost" id="liveMin">⌄ Minimera</button><div class="livettl"><b>${esc(p.water)}</b>${spotAt(p,todayStr(),'23:59')?' · '+esc(spotAt(p,todayStr(),'23:59')):''}<br><span class="sub">Sedan ${esc(p.start)} · <span id="liveElapsed">${elapsedTxt(p)}</span></span></div><button type="button" class="btn ghost" id="liveNav" title="Hitta tillbaka till tidigare platser">🧭 Karta</button></div>
    <div class="livecnt"><span><b>${cnt('fish')}</b> fisk</span><span><b>${cnt('run')}</b> runs</span><span><b>${cnt('lost')}</b> tappade</span></div>
    ${(p.rods||[]).length?`<div class="rodstrip">${p.rods.map(r=>{const n=ev.filter(e=>e.rod===r.id&&['fish','run','lost'].includes(e.type)).length,s=curSet(r);return `<button type="button" class="rodchip" data-rodedit="${esc(r.id)}"><b>${esc(r.name)}</b><span>${setTxt(s)||'Tryck för att fylla i'}</span>${n?`<em>${n} ⚡</em>`:''}</button>`}).join('')}<button type="button" class="rodchip add" data-rodedit="">+ Spö</button></div>`:''}
    ${liveRodPick?`<div class="livefish"><h3>${EV[liveRodPick][0]} ${EV[liveRodPick][1]}: vilket spö?</h3><div class="rodpick">${p.rods.map(r=>`<button type="button" class="lbtn" data-rodpick="${esc(r.id)}">${esc(r.name)}<small>${setTxt(curSet(r))}</small></button>`).join('')}</div>
      <div class="lfrow"><button type="button" class="btn big" id="rpCancel">Avbryt</button><button type="button" class="btn big" data-rodpick="">Vet inte</button></div></div>`
    :fc?`<div class="livefish"><h3>🐟 Fisk kl ${esc(fc.time)}</h3>
      <div class="lfsp">${spOpts.map(s=>`<button type="button" class="btn${fc.species===s?' primary':''}" data-lfsp="${esc(s)}">${esc(s)}</button>`).join('')}<input id="lfSpOther" list="speciesList" placeholder="Annan art" value="${spOpts.includes(fc.species)?'':esc(fc.species||'')}"></div>
      ${companyList(p).length?`<div class="lfsp lfang"><span class="sub">Fångad av</span><button type="button" class="btn${fc.angler?'':' primary'}" data-lfang="">Jag</button>${companyList(p).map(n=>`<button type="button" class="btn${fc.angler===n?' primary':''}" data-lfang="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
      <div class="lfrow"><label>Vikt kg<input id="lfW" inputmode="decimal" value="${fc.weight??''}" placeholder="0,000"></label><label>Längd cm<input id="lfL" inputmode="decimal" value="${fc.length??''}"></label><label>Omkrets cm<input id="lfG" inputmode="decimal" value="${fc.girth??''}"></label></div>
      <div class="lfrow"><label class="btn big">📷 Bild${cPhotos(fc).length?' ('+cPhotos(fc).length+')':''}<input type="file" accept="image/*" capture="environment" id="lfPh" hidden></label><button type="button" class="btn big primary" id="lfDone">Klar</button></div>
      <button type="button" class="btn ghost" id="lfLater">Fyll i senare</button></div>`
    :le?`<div class="livefish lostpanel"><h3>💨 Tappad fisk kl ${esc(le.time)}${le.rod&&rodName(p,le.rod)?' · '+esc(rodName(p,le.rod)):''}</h3><p class="sub" style="margin:0 0 6px">Vad hände? Du kan hoppa över.</p>
      <div class="lfsp">${Object.entries(LOST_CAUSES).map(([k,v])=>`<button type="button" class="btn${le.cause===k?' primary':''}" data-llc="${k}">${v}</button>`).join('')}</div>
      <div class="lfsp"><span class="sub">Såg du arten?</span>${spOpts.map(s=>`<button type="button" class="btn${le.species===s?' primary':''}" data-lls="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="lfrow"><button type="button" class="btn big" id="llSkip">Hoppa över</button><button type="button" class="btn big primary" id="llDone">Klar</button></div></div>`
    :se?`<div class="livefish lostpanel seenpanel"><h3>👀 Sedd fisk kl ${esc(se.time)}</h3><p class="sub" style="margin:0 0 6px">Vad såg du? Du kan hoppa över.</p>
      <div class="lfsp">${Object.entries(SEEN_KINDS).map(([k,v])=>`<button type="button" class="btn${se.kind===k?' primary':''}" data-lsk="${k}">${v}</button>`).join('')}</div>
      <div class="lfsp"><span class="sub">Art</span>${spOpts.map(s=>`<button type="button" class="btn${se.species===s?' primary':''}" data-lss="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="lfsp lsn"><span class="sub">Antal</span><button type="button" class="btn" data-lsn="-1" aria-label="Färre">−</button><b id="lsN">${se.n||1}</b><button type="button" class="btn" data-lsn="1" aria-label="Fler">+</button></div>
      <div class="lfrow"><button type="button" class="btn big" id="lsSkip">Hoppa över</button><button type="button" class="btn big primary" id="lsDone">Klar</button></div></div>`
    :liveRec?`<div class="livefish recpanel"><h3><span class="recdot"></span>Spelar in <span id="recTime">${durTxt((Date.now()-liveRec.t0)/1000)}</span></h3><p class="sub">Prata in vad som hände. Inspelningen stoppas efter ${REC_MAX/60} minuter.</p>
      <div class="lfrow"><button type="button" class="btn big" id="recCancel">Avbryt</button><button type="button" class="btn big primary" id="recStop">■ Stoppa och spara</button></div></div>`
    :liveInput==='move'?`<div class="livefish"><h3>📍 Flytta till swim</h3>${(()=>{const cur=normS(spotAt(p,todayStr(),'23:59')),L=swimNames(p.water).filter(s=>normS(s)!==cur).slice(0,8);return L.length?`<div class="lfsp">${L.map(s=>`<button type="button" class="btn" data-lmv="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''})()}
      <input id="liTxt" class="litxt" list="swimList" placeholder="Nytt swim, t.ex. Vassen">
      <div class="lfrow mvpin"><button type="button" class="btn" id="liMvGps">📍 Nål där jag står</button><button type="button" class="btn" id="liMvMap">🗺️ Nål på kartan</button></div>
      <p class="sub" id="liMvPos">${liveMovePos?'Nål satt: '+posTxt(liveMovePos)+posAcc(liveMovePos):'Nålen är valfri. Den sparas på swimmet du flyttar till.'}</p>
      <div class="lfrow"><button type="button" class="btn big" id="liCancel">Avbryt</button><button type="button" class="btn big primary" id="liMove">Flytta</button></div></div>`
    :liveInput?`<div class="livefish"><h3>${EV[liveInput][0]} ${EV[liveInput][1]}</h3><input id="liTxt" class="litxt" placeholder="${liveInput==='rig'?'t.ex. bytte till pop-up, 10 cm hår':'Skriv kort vad som hände'}"><div class="lfrow"><button type="button" class="btn big" id="liCancel">Avbryt</button><button type="button" class="btn big primary" id="liOk">Spara</button></div></div>`
    :`<div class="livegrid">
      <button type="button" class="lbtn fish" data-ev="fish"><span>🐟</span>FISK!</button>
      <button type="button" class="lbtn" data-ev="run"><span>⚡</span>Run / napp</button>
      <button type="button" class="lbtn" data-ev="lost"><span>💨</span>Tappad fisk</button>
      <button type="button" class="lbtn" data-ev="mask"><span>🥣</span>Mäskat</button>
      <button type="button" class="lbtn" data-ev="rig"><span>🔧</span>Riggbyte</button>
      <button type="button" class="lbtn" data-ev="note"><span>📝</span>Anteckning</button>
      <button type="button" class="lbtn" data-ev="move"><span>📍</span>Flytta</button>
      ${prefs.seen?'<button type="button" class="lbtn" data-ev="seen"><span>👀</span>Sedd fisk</button>':''}
      ${recSupported()?'<button type="button" class="lbtn" id="recBtn"><span>🎙️</span>Röstanteckning</button>':''}</div>`}
    <details class="liverecent"${p.events&&p.events.length?'':' open'}><summary>Vädret senaste dagarna</summary><div id="liveRecent"></div></details>
    <div class="livelog">${ev.slice().reverse().map(e=>{const c=e.catch&&(p.catches||[]).find(x=>x.id===e.catch);return `<div class="lev"><span class="lt">${esc(e.time)}</span><span>${EV[e.type][0]} ${EV[e.type][1]}${e.rod&&e.type!=='rod'&&rodName(p,e.rod)?' · '+esc(rodName(p,e.rod)):''}${c?': '+catchTxt(c):''}${e.type==='lost'&&lostTxt(e)?': '+esc(lostTxt(e)):''}${e.type==='seen'&&seenTxt(e)?': '+esc(seenTxt(e)):''}${e.note?' – '+esc(e.note):''}${e.audio?' (röst)':''}${e.pos?' 📍':''}</span>${audioBtn(e)}${c?`<button type="button" class="btn small" data-lfedit="${esc(c.id)}">Ändra</button>`:''}<button type="button" class="btn small ghost" data-lrm="${esc(e.id)}" aria-label="Ta bort">✕</button></div>`}).join('')||'<p class="sub">Inga händelser än. Tryck på en knapp när något händer.</p>'}</div>
    <div class="liveends"><button type="button" class="btn livecancel" id="liveCancel">✕ Avbryt pass</button><button type="button" class="btn liveend" id="liveEnd">■ Avsluta pass</button></div>`;
  $('#liveMin').onclick=closeLive;$('#liveNav').onclick=()=>openNav(p.water);
  if($('#recBtn'))$('#recBtn').onclick=recStart;
  if($('#recStop'))$('#recStop').onclick=()=>recStop(true);
  if($('#recCancel'))$('#recCancel').onclick=()=>recStop(false);
  bindAudio(sh,p);
  showRecent($('#liveRecent'),p.water,p.spot);
  sh.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{const t=b.dataset.ev;
    if(t==='mask'){const last=masks.filter(m=>m.water===p.water&&sameSpot(m,p)).sort((a,b)=>mkey(b).localeCompare(mkey(a)))[0];liveEvent('mask');openQuickMask(last||{kind:'mask',water:p.water,spot:p.spot,lat:p.lat,lon:p.lon,items:[]});return}
    if(t==='rig'&&(p.rods||[]).length){liveRodPick='rig';drawLive();return}
    if(t==='rig'||t==='note'){liveInput=t;drawLive();$('#liTxt')?.focus();return}
    if(t==='move'){liveInput='move';liveMovePos=null;$('#swimList').innerHTML=swimNames(p.water).map(x=>`<option>${esc(x)}</option>`).join('');drawLive();return}
    if(['fish','run','lost'].includes(t))return liveRodEvent(t);
    liveEvent(t)});
  sh.querySelectorAll('[data-rodedit]').forEach(b=>b.onclick=()=>openRodEdit(b.dataset.rodedit||null));
  sh.querySelectorAll('[data-rodpick]').forEach(b=>b.onclick=()=>{const t=liveRodPick,id=b.dataset.rodpick;liveRodPick=null;
    if(t==='rig'){drawLive();if(id)openRodEdit(id);else{liveInput='rig';drawLive();$('#liTxt')?.focus()}return}
    liveEvent(t,{rod:id||undefined})});
  if($('#rpCancel'))$('#rpCancel').onclick=()=>{liveRodPick=null;drawLive()};
  if($('#liCancel'))$('#liCancel').onclick=()=>{liveInput=null;drawLive()};
  const liveMove=async s=>{s=(s||'').trim();if(!s)return;liveInput=null;const q=livePass();
    if(liveMovePos){await setSwimPos(q.water,s,liveMovePos);liveMovePos=null}q.moves=[...(q.moves||[]),{id:uid(),spot:s,date:todayStr(),time:hhmm()}];await liveEvent('move',{note:s});toast('Flyttade till '+s)};
  sh.querySelectorAll('[data-lmv]').forEach(b=>b.onclick=()=>liveMove(b.dataset.lmv));
  if($('#liMove'))$('#liMove').onclick=()=>liveMove($('#liTxt').value);
  const mvPosTxt=()=>{const e=$('#liMvPos');if(e)e.textContent=liveMovePos?'Nål satt: '+posTxt(liveMovePos)+posAcc(liveMovePos):'Nålen är valfri. Den sparas på swimmet du flyttar till.'};
  if($('#liMvGps'))$('#liMvGps').onclick=async()=>{$('#liMvPos').textContent='Hämtar position…';try{liveMovePos=await gpsPos()}catch(e){toast(e.message)}mvPosTxt()};
  if($('#liMvMap'))$('#liMvMap').onclick=()=>{const q=livePass(),s=$('#liTxt').value.trim();pinSwim(q.water,s,liveMovePos,pos=>{liveMovePos=pos||null;mvPosTxt()})};
  if($('#liOk'))$('#liOk').onclick=()=>{const t=liveInput;liveInput=null;liveEvent(t,{note:$('#liTxt').value.trim()})};
  const fcSave=async()=>{const q=livePass();const c=(q.catches||[]).find(x=>x.id===liveFish);if(!c)return;
    const o=$('#lfSpOther')?.value.trim();if(o)c.species=o;c.weight=num($('#lfW')?.value);c.length=num($('#lfL')?.value);c.girth=num($('#lfG')?.value);await liveSave(q)};
  sh.querySelectorAll('[data-lfsp]').forEach(b=>b.onclick=async()=>{await fcSave();const q=livePass(),c=q.catches.find(x=>x.id===liveFish);c.species=b.dataset.lfsp;$('#lfSpOther').value='';await liveSave(q);drawLive()});
  sh.querySelectorAll('[data-lfang]').forEach(b=>b.onclick=async()=>{await fcSave();const q=livePass(),c=q.catches.find(x=>x.id===liveFish);if(b.dataset.lfang)c.angler=b.dataset.lfang;else delete c.angler;await liveSave(q);drawLive()});
  const llSet=async(k,v)=>{const q=livePass(),e=(q.events||[]).find(x=>x.id===liveLost);if(!e)return;if(e[k]===v)delete e[k];else e[k]=v;await liveSave(q);liveLostTimer();drawLive()};
  sh.querySelectorAll('[data-llc]').forEach(b=>b.onclick=()=>llSet('cause',b.dataset.llc));
  sh.querySelectorAll('[data-lls]').forEach(b=>b.onclick=()=>llSet('species',b.dataset.lls));
  if($('#llDone'))$('#llDone').onclick=()=>{liveLost=null;clearTimeout(liveLostT);toast('Tappet sparades');drawLive()};
  if($('#llSkip'))$('#llSkip').onclick=()=>{liveLost=null;clearTimeout(liveLostT);drawLive()};
  const lsSet=async(k,v)=>{const q=livePass(),e=(q.events||[]).find(x=>x.id===liveSeen);if(!e)return;if(k==='n'){const n=Math.max(1,(e.n||1)+v);if(n>1)e.n=n;else delete e.n}else if(e[k]===v)delete e[k];else e[k]=v;await liveSave(q);liveSeenTimer();drawLive()};
  sh.querySelectorAll('[data-lsk]').forEach(b=>b.onclick=()=>lsSet('kind',b.dataset.lsk));
  sh.querySelectorAll('[data-lss]').forEach(b=>b.onclick=()=>lsSet('species',b.dataset.lss));
  sh.querySelectorAll('[data-lsn]').forEach(b=>b.onclick=()=>lsSet('n',+b.dataset.lsn));
  if($('#lsDone'))$('#lsDone').onclick=()=>{liveSeen=null;clearTimeout(liveSeenT);toast('Sedd fisk sparades');drawLive()};
  if($('#lsSkip'))$('#lsSkip').onclick=()=>{liveSeen=null;clearTimeout(liveSeenT);drawLive()};
  if($('#lfDone'))$('#lfDone').onclick=async()=>{await fcSave();liveFish=null;toast('Fisken sparades');drawLive()};
  if($('#lfLater'))$('#lfLater').onclick=async()=>{await fcSave();liveFish=null;drawLive()};
  if($('#lfPh'))$('#lfPh').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;await fcSave();const b=await shrink(f),id=uid();await put('photos',{id,blob:b});
    const q=livePass(),c=q.catches.find(x=>x.id===liveFish);setCPhotos(c,[...cPhotos(c),id]);await liveSave(q);autoSides(c,[id]).catch(()=>{});drawLive()};
  sh.querySelectorAll('[data-lfedit]').forEach(b=>b.onclick=()=>{liveFish=b.dataset.lfedit;liveInput=null;drawLive()});
  sh.querySelectorAll('[data-lrm]').forEach(b=>b.onclick=async()=>{const q=livePass();const e=q.events.find(x=>x.id===b.dataset.lrm);if(!e)return;
    if(e.catch&&!confirm('Ta bort fisken också?'))return;if(e.audio&&!confirm('Ta bort röstanteckningen?'))return;q.events=q.events.filter(x=>x.id!==e.id);if(e.audio)del('photos',e.audio).catch(()=>{});if(e.catch){q.catches=q.catches.filter(c=>c.id!==e.catch);if(liveFish===e.catch)liveFish=null}await liveSave(q);drawLive()});
  $('#liveCancel').onclick=async()=>{if(!confirm('Avbryta passet? Passet och allt du har loggat under det tas bort. Mäskningar du sparat finns kvar.'))return;
    const q=livePass();liveFish=null;liveInput=null;liveRodPick=null;liveLost=null;liveSeen=null;ls.del('fd_liveopen');await removePass(q.id);autoSync();
    $('#liveSheet').hidden=true;document.body.style.overflow='';clearInterval(liveTimer);try{wakeLock?.release()}catch{}wakeLock=null;liveBtnUI();render();toast('Passet avbröts')};
  $('#liveEnd').onclick=async()=>{if(!confirm('Avsluta passet?'))return;const q=livePass();const now=hhmm();
    q.end=now;if(todayStr()>q.date)q.dateEnd=todayStr();delete q.live;liveFish=null;liveInput=null;liveRodPick=null;liveLost=null;liveSeen=null;ls.del('fd_liveopen');await liveSave(q);autoSync();
    $('#liveSheet').hidden=true;document.body.style.overflow='';clearInterval(liveTimer);try{wakeLock?.release()}catch{}wakeLock=null;liveBtnUI();render();
    openEdit(q);toast('Kontrollera passet och tryck Spara, så hämtas vädret')};
}
/* ---------- spön och utlägg ----------
   p.mode (fisketyp): '' (sjö från land), 'rinn' (rinnande vatten), 'kust' (kust från land), 'bat' eller 'is'. Båt och is sparar telefonens GPS. p.rods=[{id,name,sets:[{id,date,time,wraps,wrapFt,mark,bait,rig,pos}]}].
   Första uppsättningen gäller från passets start, varje ny från sitt klockslag (byte under passet).
   Fiskar och händelser kopplas med c.rod / ev.rod. Fiskens wraps, bete m.m. kopieras från spöt, så att
   all gammal statistik fortsätter att fungera även utan spön. */
const MODES={'':'Sjö från land',rinn:'Rinnande vatten',kust:'Kust från land',bat:'Båt',is:'Is'};
const MODES_SHORT={'':'Sjö',rinn:'Å/älv',kust:'Kust',bat:'Båt',is:'Is'};
/* Vattnets typ för listan med vatten: 'rinn', 'kust', 'sjo' eller null (okänd). I första hand från passen (fisketyp Å/älv
   eller Kust) och SMHI-stationen, annars från namnets slut. Sjö från land är förvalt och säger därför inget om vattnet. */
function waterType(w){if(!w)return null;const ms=new Set(passes.filter(x=>normS(x.water)===normS(w)).map(x=>x.mode||''));
  if(ms.has('rinn')||stationFor(w))return 'rinn';if(ms.has('kust'))return 'kust';
  const n=w.trim().toLowerCase();
  if(/(ån|älven|älv|bäcken|bäck|strömmen|ström|forsen|kanalen)$/.test(n))return 'rinn';
  if(/(sundet|sund|fjorden|fjord|havet|bukten|skärgården|kusten|hamnen)$/.test(n))return 'kust';
  if(/(sjön|sjö|sjöarna|dammar|dammen|damm|gölen|göl|tjärnen|tjärn|träsket|träsk|vattnet|mossen|gropen)$/.test(n))return 'sjo';
  return null}
/* Vattenlistan och exemplet i fältet efter fisketyp: vatten av en annan känd typ visas inte. Båt visar alla, is inte rinnande. */
const WEX={'':'t.ex. Ringsjön',rinn:'t.ex. Mörrumsån',kust:'t.ex. Öresund',bat:'t.ex. Vänern',is:'t.ex. Ringsjön'};
function fillWaterListF(m,inp){const ok={'':['sjo'],rinn:['rinn'],kust:['kust'],bat:['sjo','rinn','kust'],is:['sjo','kust']}[m||'']||['sjo','rinn','kust'];
  const all=[...$('#waterList').options].map(o=>o.value);
  $('#waterListF').innerHTML=all.filter(w=>{const ty=waterType(w);return !ty||ok.includes(ty)}).map(w=>`<option>${esc(w)}</option>`).join('');
  if(inp){inp.setAttribute('list','waterListF');inp.placeholder=WEX[m||'']||WEX['']}}
const gpsMode=p=>!!p&&(p.mode==='bat'||p.mode==='is');
/* Föreslagen fisketyp för ett vatten: som senaste passet där, annars rinnande vatten om vattnet har en SMHI-station. */
function suggestMode(w){const L=passes.filter(x=>!x.sample&&!x.live&&normS(x.water)===normS(w)).sort((a,b)=>b.date.localeCompare(a.date));const m=L[0]?.mode||'';return m||(w&&stationFor(w)?'rinn':'')}
/* Visa wraps och riktmärke? Inte på is eller båt, om inte Visa alla fält är på. */
const wrapsShown=p=>advForm()||!gpsMode(p);
const RODSET_KEYS=['wraps','wrapFt','mark','bait','rig','pos'];
const rodById=(p,id)=>(p.rods||[]).find(r=>r.id===id);
const rodName=(p,id)=>rodById(p,id)?.name||'';
const defRodName=(mode,i,n)=>mode==='is'?`Hål ${i+1}`:n===2?['Vänster','Höger'][i]:n===3?['Vänster','Mitten','Höger'][i]:`Spö ${i+1}`;
const newRod=(mode,i,n)=>({id:uid(),name:defRodName(mode,i,n),sets:[{id:uid()}]});
const setKey=(s,p)=>s.time?(s.date||p.date)+' '+s.time:'';
const evKey=(e,p)=>(e.date||p.date)+' '+(e.time||'');
function setAt(r,p,date,time){const k=(date||p.date)+' '+(time||'99:99');let s=r.sets[0];for(const x of r.sets)if(setKey(x,p)<=k)s=x;return s||{}}
const curSet=r=>r.sets[r.sets.length-1]||{};
const setEmpty=s=>!RODSET_KEYS.some(k=>k!=='wrapFt'&&s[k]!=null&&s[k]!=='');
function setTxt(s){return [s.wraps!=null?`${fmt(s.wraps)} wraps${s.mark?' mot '+esc(s.mark):''}`:s.mark?esc(s.mark):'',esc(s.bait||''),esc(s.rig||''),s.pos?'📍':''].filter(Boolean).join(' · ')}
/* Senaste spöuppsättningen i samma swim (annars samma vatten), för "som förra gången". */
function lastRods(water,spot){
  const L=passes.filter(p=>p.rods&&p.rods.length&&!p.live&&normS(p.water)===normS(water)).sort((a,b)=>b.date.localeCompare(a.date));
  const p=L.find(x=>normS(x.spot)===normS(spot))||L[0];if(!p)return null;
  return {mode:p.mode||'',rods:p.rods.map(r=>{const s=curSet(r),n={id:uid()};for(const k of RODSET_KEYS)if(s[k]!=null&&s[k]!=='')n[k]=structuredClone(s[k]);return {id:uid(),name:r.name,sets:[n]}})}}
/* Telefonens position, avrundad till cirka en decimeter. */
function gpsPos(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('Positionering stöds inte här'));
  navigator.geolocation.getCurrentPosition(g=>res({lat:+g.coords.latitude.toFixed(6),lon:+g.coords.longitude.toFixed(6),acc:Math.round(g.coords.accuracy||0)||undefined,gps:true}),
    ()=>rej(new Error('Kunde inte hämta position')),{enableHighAccuracy:true,timeout:15000,maximumAge:5000})})}
const posAcc=pos=>pos&&pos.acc?` (±${pos.acc} m)`:'';
/* Fyll i fiskens uppgifter från spöt som låg ute när den togs. Skriver bara över tomma fält. */
function fillFromRod(c,p){const r=rodById(p,c.rod);if(!r)return;const s=setAt(r,p,c.date,c.time);
  for(const k of RODSET_KEYS)if(s[k]!=null&&s[k]!==''&&(c[k]==null||c[k]===''))c[k]=structuredClone(s[k]);
  if(c.wraps!=null&&!c.wrapFt)c.wrapFt=s.wrapFt||prefs.wrapFt}
/* Timmar i vattnet, runs och fisk per uppsättning. Utan händelser (pass som fyllts i efteråt) räknas fiskarna som runs. */
function rodSegments(p){
  if(!p.rods||!p.rods.length)return [];
  const startK=p.date+' '+(p.start||'00:00'),endK=(p.dateEnd||p.date)+' '+(p.end||'');
  const toMin=k=>{const [d,t]=k.split(' ');return t?new Date(d+'T'+t+':00').getTime()/6e4:null};
  const ev=p.events||[],hasEv=ev.some(e=>e.rod);const out=[];
  for(const r of p.rods)r.sets.forEach((s,i)=>{
    const a=setKey(s,p)||startK,b=r.sets[i+1]?setKey(r.sets[i+1],p):endK;
    const inSeg=k=>k>=(i?a:'')&&(!r.sets[i+1]||k<b);
    let h=null;if(p.start&&p.end){const m0=toMin(a),m1=toMin(b);if(m0!=null&&m1!=null&&m1>m0)h=(m1-m0)/60}
    const fish=(p.catches||[]).filter(c=>c.rod===r.id&&inSeg((c.date||p.date)+' '+(c.time||'')));
    const runs=hasEv?ev.filter(e=>e.rod===r.id&&['run','fish','lost'].includes(e.type)&&inSeg(evKey(e,p))).length:fish.length;
    out.push({p,r,s,h,runs,fish})});
  return out}
function rodsViewHtml(p){if(!p.rods||!p.rods.length)return '';const seg=rodSegments(p);
  const used=p.rods.filter(r=>r.sets.some(s=>!setEmpty(s))||seg.some(g=>g.r===r&&(g.runs||g.fish.length)));if(!used.length)return '';
  return `<h3 style="font-size:24px;margin-top:20px">Spön${p.mode?' · '+MODES[p.mode]:''}</h3><div class="rodlist">${used.map(r=>`<div class="rodv"><b>${esc(r.name)}</b>${r.sets.map((s,i)=>{const g=seg.find(x=>x.s===s);return `<div class="rset">${i?`<span class="lt">${esc(s.time||'')}</span> `:''}${setTxt(s)||'<span class="sub">Inget ifyllt</span>'}${s.pos?`<span class="sub"> ${esc(posInfo(s.pos,p.water,p.spot))}</span>`:''}<span class="sub"> · ${g.runs} run${g.runs===1?'':'s'}, ${g.fish.reduce((n,c)=>n+cnt(c),0)} fisk${g.h?`, ${fmt(g.h,1)} h`:''}</span></div>`}).join('')}</div>`).join('')}</div>`}
/* Spöredigering i live-läget. Ändras bete, rigg eller plats efter att något hänt på spöt sparas det som ett byte med klockslag. */
function openRodEdit(rodId){
  const p=livePass();if(!p)return;const isNew=!rodId;
  const r=isNew?newRod(p.mode,(p.rods||[]).length,99):structuredClone(rodById(p,rodId));if(!r)return;
  const s0=curSet(r);let pos=s0.pos?{...s0.pos}:null;const d=$('#mqDlg');
  $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>${isNew?'Nytt spö':esc(r.name)}</h2>
    <div class="cform"><label class="w2">Namn<input id="reName" value="${esc(r.name)}" placeholder="t.ex. Vänster"></label>
      ${!wrapsShown(p)?'':`<label>Wraps<input id="reWraps" inputmode="decimal" value="${s0.wraps??''}" placeholder="t.ex. 14"></label><label>Riktmärke<input id="reMark" list="markList" value="${esc(s0.mark||'')}" placeholder="t.ex. vänstra eken"></label>`}
      <label class="w2">Bete<span class="clrw"><input id="reBait" list="baitAll" value="${esc(s0.bait||'')}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label>
      <label class="w2">Rigg<input id="reRig" list="rigList" value="${esc(s0.rig||'')}" placeholder="t.ex. Ronnie rig, krok 6, 20 cm"></label><datalist id="rigList">${rigOptions()}</datalist><p class="sub rigrec" id="reRec">${rigRecipe(rigByName(s0.rig))}</p></div>
    <div class="posline"><button type="button" class="btn small" id="reGps">📍 Min position</button><button type="button" class="btn small" id="reMap">På kartan…</button><span class="sub" id="rePos"></span></div>
    <p class="sub" id="reHelp" style="margin:6px 0 0">${gpsMode(p)?'Stå vid '+(p.mode==='is'?'hålet':'spöet')+' och tryck Min position, så sparas platsen med telefonens GPS.':'Plats behövs bara om du inte använder wraps, t.ex. med bait boat.'}</p>
    <div class="row wbtns">${isNew||p.rods.length<2?'':'<button type="button" class="btn ghost" id="reDel">Ta bort spöt</button>'}<button type="button" class="btn" id="reCancel">Avbryt</button><button type="button" class="btn primary" id="reOk">Spara</button></div>`;
  $('#reRig').oninput=()=>{$('#reRec').innerHTML=rigRecipe(rigByName($('#reRig').value.trim()))};
  const showPos=()=>{$('#rePos').textContent=pos?posInfo(pos,p.water,p.spot)+posAcc(pos)||'Plats satt':'';$('#reMap').textContent=pos?'Ändra på kartan…':'På kartan…'};showPos();
  $('#reGps').onclick=async()=>{$('#rePos').textContent='Hämtar position…';try{pos=await gpsPos();showPos()}catch(e){$('#rePos').textContent=e.message}};
  $('#reMap').onclick=()=>openPos({pos},p,np=>{pos=np||null;showPos()});
  $('#reCancel').onclick=()=>d.close();
  if($('#reDel'))$('#reDel').onclick=async()=>{if(!confirm(`Ta bort ${r.name}? Fiskar och händelser på spöt finns kvar.`))return;const q=livePass();q.rods=q.rods.filter(x=>x.id!==r.id);await liveSave(q);d.close();drawLive()};
  $('#reOk').onclick=async()=>{const q=livePass();const v=id=>($('#'+id)?.value||'').trim();
    const n={};const wr=num(v('reWraps'));if(wr!=null){n.wraps=wr;n.wrapFt=s0.wraps!=null&&s0.wrapFt?s0.wrapFt:prefs.wrapFt}
    if(v('reMark'))n.mark=v('reMark');if(v('reBait'))n.bait=v('reBait');if(v('reRig'))n.rig=v('reRig');if(pos)n.pos=pos;
    const same=RODSET_KEYS.every(k=>JSON.stringify(n[k]??null)===JSON.stringify(s0[k]??null));
    const old=rodById(q,r.id),tgt=old||r;tgt.name=v('reName')||tgt.name;
    if(!same){const cs=curSet(tgt),used=(q.events||[]).some(e=>e.rod===tgt.id&&evKey(e,q)>=(setKey(cs,q)||''));
      if(used&&!setEmpty(cs)){tgt.sets.push({id:uid(),date:todayStr(),time:hhmm(),...n});
        q.events=[...(q.events||[]),{id:uid(),type:'rod',rod:tgt.id,time:hhmm(),date:todayStr(),note:`${tgt.name}: ${setTxt(n).replace(/<[^>]+>/g,'')||'tömt'}`}]}
      else{for(const k of RODSET_KEYS)delete cs[k];Object.assign(cs,n)}}
    if(!old)q.rods=[...(q.rods||[]),tgt];
    await liveSave(q);d.close();drawLive()};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
/* Spöavsnittet i passformuläret: en rad per uppsättning, byten under passet får eget klockslag. */
function renderRodsForm(){
  const el=$('#rodsBox');if(!el)return;const p=E.p,rods=p.rods||[];
  el.innerHTML=`${rods.length?'':'<p class="sub" style="margin:0 0 6px">Logga varje spö för sig med wraps, bete, rigg och plats. Då ser du vad som ger runs per timme.</p>'}
    ${rods.map(r=>`<div class="rodf" data-rod="${esc(r.id)}"><div class="row"><input data-rk="name" class="rname" value="${esc(r.name)}" aria-label="Spöets namn"><button type="button" class="btn small" data-rset>+ Byte under passet</button><button type="button" class="btn small ghost" data-rrm aria-label="Ta bort spöt">✕</button></div>
      ${r.sets.map((s,i)=>`<div class="rsetf" data-set="${esc(s.id)}">${i?`<label class="tm">Från<input data-sk="time" type="time" value="${esc(s.time||'')}"></label>`:'<span class="rfrom sub">Från start</span>'}
        <label class="wr ft-wr">Wraps<input data-sk="wraps" inputmode="decimal" value="${s.wraps??''}"></label><label class="mk ft-wr">Riktmärke<input data-sk="mark" list="markList" value="${esc(s.mark||'')}"></label>
        <label class="bt">Bete<span class="clrw"><input data-sk="bait" list="baitAll" value="${esc(s.bait||'')}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label><label class="rg">Rigg<input data-sk="rig" list="rigList" value="${esc(s.rig||'')}"></label>
        <span class="rpos"><button type="button" class="btn small${s.pos?' on':''}" data-spos>📍 ${s.pos?'Plats satt':'Plats'}</button>${i?'<button type="button" class="btn small ghost" data-srm aria-label="Ta bort bytet">✕</button>':''}</span></div>`).join('')}</div>`).join('')}
    <div class="row" style="margin-top:8px"><button type="button" class="btn small" id="eAddRod">+ Lägg till spö</button><span id="rodsLastSlot"></span></div>
    <datalist id="rigList">${rigOptions()}</datalist>`;
  const re=()=>{collect();renderRodsForm();renderCatches()};
  $('#eAddRod').onclick=()=>{collect();const n=(p.rods||[]).length;p.rods=[...(p.rods||[]),newRod(p.mode,n,99)];if(n<3&&p.mode!=='is'){const names=p.rods.map(r=>r.name);if(names.every(x=>/^Spö \d+$|^(Vänster|Mitten|Höger)$/.test(x)))p.rods.forEach((r,i)=>r.name=defRodName(p.mode,i,p.rods.length))}renderRodsForm();renderCatches()};
  rodsLastBtn(true);
  el.querySelectorAll('[data-rset]').forEach(b=>b.onclick=()=>{collect();const r=rodById(p,b.closest('[data-rod]').dataset.rod);const s=curSet(r),n={id:uid(),date:p.date};for(const k of RODSET_KEYS)if(s[k]!=null)n[k]=structuredClone(s[k]);n.time='';r.sets.push(n);re()});
  el.querySelectorAll('[data-rrm]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('[data-rod]').dataset.rod;p.rods=p.rods.filter(r=>r.id!==id);for(const c of p.catches)if(c.rod===id)delete c.rod;re()});
  el.querySelectorAll('[data-srm]').forEach(b=>b.onclick=()=>{collect();const r=rodById(p,b.closest('[data-rod]').dataset.rod);r.sets=r.sets.filter(s=>s.id!==b.closest('[data-set]').dataset.set);re()});
  el.querySelectorAll('[data-spos]').forEach(b=>b.onclick=()=>{collect();const r=rodById(p,b.closest('[data-rod]').dataset.rod),s=r.sets.find(x=>x.id===b.closest('[data-set]').dataset.set);
    openPos(s,{...p},pos=>{if(pos)s.pos=pos;else delete s.pos;renderRodsForm()})});
}
/* Knappen "Som förra gången" byts bara när den ska visas eller döljas, så att ett klick inte går förlorat när swimfältet tappar fokus. */
function rodsLastBtn(force){const el=$('#rodsLastSlot');if(!el)return;const p=E.p;
  const L=!(p.rods||[]).length&&lastRods(($('#e_water')?.value||p.water||'').trim(),($('#e_spot')?.value||p.spot||'').trim());
  if(!force&&!!el.firstChild===!!L)return;
  el.innerHTML=L?'<button type="button" class="btn small" id="eLastRods">Som förra gången</button>':'';
  if(L)$('#eLastRods').onclick=()=>{collect();const L2=lastRods(p.water,p.spot);if(!L2)return;p.rods=L2.rods;if(!p.mode&&L2.mode)setFtype(L2.mode);renderRodsForm();renderCatches()}}
/* Fisketyp i passformuläret. Fält som inte passar döljs med CSS (data-ft på formuläret), värdena finns kvar. */
function setFtype(m){if(!E)return;if(m)E.p.mode=m;else delete E.p.mode;const f=$('#eForm');if(f)f.dataset.ft=m||'land';
  const wi=$('#eForm #e_water');if(wi&&E.p.kind!=='mask')fillWaterListF(m,wi);
  document.querySelectorAll('#eForm [data-ft]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ft===(m||'')))}
function collectRods(){const p=E.p;
  document.querySelectorAll('.rodf').forEach(el=>{const r=rodById(p,el.dataset.rod);if(!r)return;r.name=el.querySelector('[data-rk=name]').value.trim()||r.name;
    el.querySelectorAll('[data-set]').forEach(se=>{const s=r.sets.find(x=>x.id===se.dataset.set);if(!s)return;const g=k=>se.querySelector(`[data-sk=${k}]`);
      if(g('time')){s.time=g('time').value;if(!s.date)s.date=p.date;if(s.date<p.date||(p.dateEnd?s.date>p.dateEnd:s.date>p.date))s.date=p.date}
      if(g('wraps')){const wr=num(g('wraps').value);if(wr!=null){s.wrapFt=s.wraps!=null&&s.wrapFt?s.wrapFt:prefs.wrapFt;s.wraps=wr}else{delete s.wraps;delete s.wrapFt}}
      for(const k of ['mark','bait','rig']){const i=g(k);if(!i)continue;const v=i.value.trim();if(v)s[k]=v;else delete s[k]}})});
  for(const r of p.rods||[]){if(!r.sets.length)r.sets=[{id:uid()}];const [first,...rest]=r.sets;r.sets=[first,...rest.filter(s=>s.time).sort((a,b)=>setKey(a,p).localeCompare(setKey(b,p))),...rest.filter(s=>!s.time)]}
  if(p.rods&&!p.rods.length)delete p.rods}
/* Statistik: hur stor del av de krokade fiskarna som landas (landade / (landade + tappade)). Räknas bara på pass där
   tappen loggats: pass med händelser från live-läget eller med minst en tappad fisk. Andras fiskar räknas inte. */
/* Statistik över sedda fiskar: bara pass där sådana loggats. Följare per bete jämförs med fångade fiskar på samma bete i samma pass. */
function seenStatsHtml(L,sp,mini){
  const P=L.filter(p=>(p.events||[]).some(e=>e.type==='seen'));if(!P.length)return '';
  const baitOf=(p,e)=>e.bait||(e.rod&&rodById(p,e.rod)?setAt(rodById(p,e.rod),p,e.date,e.time).bait||'':'');
  const S=[];for(const p of P)for(const e of p.events)if(e.type==='seen'&&(!sp||e.species===sp||(!e.species&&p.target===sp)))S.push({n:e.n||1,kind:e.kind||'',bait:baitOf(p,e),h:e.time?parseInt(e.time):null});
  if(!S.length)return '';
  const sum=a=>a.reduce((s,x)=>s+x.n,0),tot=sum(S),F=S.filter(x=>x.kind==='folj'),fol=sum(F);
  const caught=P.reduce((s,p)=>s+(p.catches||[]).filter(c=>!c.angler&&(!sp||c.species===sp)).reduce((a,c)=>a+cnt(c),0),0);
  const bar=(n,mx)=>`<span class="mabar"><i style="width:${Math.round(n/mx*100)}%"></i></span>`;
  const K=new Map();for(const x of S)K.set(x.kind,(K.get(x.kind)||0)+x.n);const kl=[...K.entries()].sort((a,b)=>b[1]-a[1]),kmx=Math.max(...kl.map(k=>k[1]));
  const kHtml=`<h3 class="wsub" style="margin-top:12px">Vad du såg</h3><div class="scroll"><table class="matab"><tbody>${kl.map(([k,n])=>`<tr data-tip="${esc(k?SEEN_KINDS[k]||k:'Inte angivet')}: ${n} av ${tot} sedda (${Math.round(n/tot*100)} %)" tabindex="0"><td>${esc(k?SEEN_KINDS[k]||k:'Inte angivet')}</td><td class="n">${n}</td><td>${bar(n,kmx)}</td></tr>`).join('')}</tbody></table></div>`;
  const head=`<h2 class="sec">Sedda fiskar</h2><div class="kpis"><div class="kpi"><b>${tot}</b><span>sedda fiskar</span></div><div class="kpi"><b>${fol}</b><span>följare</span></div><div class="kpi"><b>${caught}</b><span>fångade på samma pass</span></div></div>
    <p class="sub" style="margin:6px 0">Räknas på pass där du loggat sedda fiskar (${P.length} pass). Andras fiskar räknas inte.${sp?` Sedda utan art räknas som ${esc(sp)} om det var passets målart.`:''}</p>`;
  if(mini)return head+kHtml;
  let bHtml='';
  if(fol){const G=new Map(),add=(k,f,c)=>{const o=G.get(k)||{k,f:0,c:0};o.f+=f;o.c+=c;G.set(k,o)};
    for(const x of F)add(x.bait,x.n,0);
    for(const p of P)if((p.events||[]).some(e=>e.type==='seen'&&e.kind==='folj'))for(const c of p.catches||[])if(!c.angler&&(!sp||c.species===sp))add(c.bait||'',0,cnt(c));
    const rows=[...G.values()].filter(o=>o.k&&o.f).sort((a,b)=>b.f-a.f).slice(0,12),noB=G.get('')?.f||0;
    if(rows.length)bHtml=`<h3 class="wsub" style="margin-top:12px">Följare per bete</h3><p class="sub" style="margin:0 0 6px">Många följare men få fångade kan betyda att fisken är intresserad men inte hugger. Fångade räknas på pass med följare.</p>
      <div class="scroll"><table class="matab"><thead><tr><th>Bete</th><th class="n">Följare</th><th class="n">Fångade</th></tr></thead><tbody>${rows.map(o=>`<tr data-tip="${esc(o.k)}: ${o.f} följare och ${o.c} fångade fiskar" tabindex="0"><td>${esc(o.k)}</td><td class="n">${o.f}</td><td class="n">${o.c}</td></tr>`).join('')}</tbody></table></div>${noB?`<p class="sub" style="margin:4px 0 0">${noB} följare utan bete är inte med.</p>`:''}`}
  const H=[0,0,0,0,0,0];for(const x of S)if(x.h!=null)H[Math.floor(x.h/4)]+=x.n;const hmx=Math.max(...H);
  const hHtml=hmx?`<h3 class="wsub" style="margin-top:12px">När fisken syntes</h3><div class="scroll"><table class="matab"><tbody>${H.map((n,i)=>n?`<tr data-tip="Kl ${String(i*4).padStart(2,'0')}–${String(i*4+4).padStart(2,'0')}: ${n} sedda" tabindex="0"><td>${String(i*4).padStart(2,'0')}–${String(i*4+4).padStart(2,'0')}</td><td class="n">${n}</td><td>${bar(n,hmx)}</td></tr>`:'').join('')}</tbody></table></div>`:'';
  return head+kHtml+bHtml+hHtml}
function landStatsHtml(L,sp,mini){
  const P=L.filter(p=>(p.events||[]).some(e=>['fish','run','lost'].includes(e.type)));if(!P.some(p=>p.events.some(e=>e.type==='lost')))return '';
  const rigOf=(p,o)=>o.rig||(o.rod&&rodById(p,o.rod)?setAt(rodById(p,o.rod),p,o.date,o.time).rig||'':'');
  const items=[];
  for(const p of P){for(const c of p.catches||[])if(!c.angler&&(!sp||c.species===sp))items.push({land:cnt(c),lost:0,bait:c.bait||'',rig:rigOf(p,c),rod:c.rod?rodName(p,c.rod)||'':'',sp:c.species||''});
    for(const e of p.events)if(e.type==='lost'&&(!sp||e.species===sp||(!e.species&&p.target===sp)))items.push({land:0,lost:1,bait:e.bait||(e.rod&&rodById(p,e.rod)?setAt(rodById(p,e.rod),p,e.date,e.time).bait||'':''),rig:rigOf(p,e),rod:e.rod?rodName(p,e.rod)||'':'',sp:e.species||'',cause:e.cause||''})}
  const land=items.reduce((a,x)=>a+x.land,0),lost=items.reduce((a,x)=>a+x.lost,0);if(!lost)return '';
  const pc=(a,b)=>a+b?Math.round(a/(a+b)*100)+' %':'–';
  const causes=new Map();for(const x of items)if(x.lost)causes.set(x.cause,(causes.get(x.cause)||0)+1);
  const cl=[...causes.entries()].sort((a,b)=>b[1]-a[1]),cmx=Math.max(...cl.map(c=>c[1]));
  const cHtml=`<h3 class="wsub" style="margin-top:12px">Varför de tappades</h3><div class="scroll"><table class="matab"><tbody>${cl.map(([k,n])=>`<tr data-tip="${esc(k?LOST_CAUSES[k]||k:'Okänd orsak')}: ${n} av ${lost} tappade fiskar (${Math.round(n/lost*100)} %)" tabindex="0"><td>${esc(k?LOST_CAUSES[k]||k:'Okänd orsak')}</td><td class="n">${n}</td><td><span class="mabar"><i style="width:${Math.round(n/cmx*100)}%"></i></span></td></tr>`).join('')}</tbody></table></div>`;
  const head=`<h2 class="sec">Landade och tappade</h2><div class="kpis"><div class="kpi"><b>${pc(land,lost)}</b><span>av krokade fiskar landades</span></div><div class="kpi"><b>${land}</b><span>landade</span></div><div class="kpi"><b>${lost}</b><span>tappade</span></div></div>
    <p class="sub" style="margin:6px 0">Räknas på pass där du loggat tappade fiskar, i live-läget eller i passet (${P.length} pass). Andras fiskar räknas inte.${sp?` Tappade utan art räknas som ${esc(sp)} om det var passets målart.`:''}</p>`;
  if(mini)return head+cHtml;
  const by=ui.sLostBy||'bait',key={bait:x=>x.bait,rig:x=>x.rig,rod:x=>x.rod,sp:x=>x.sp}[by],lbl={bait:'Bete',rig:'Rigg',rod:'Spö',sp:'Art'}[by];
  const G=new Map();for(const x of items){const k=key(x)||'';const o=G.get(k)||{k,land:0,lost:0};o.land+=x.land;o.lost+=x.lost;G.set(k,o)}
  const rows=[...G.values()].filter(o=>o.k||G.size===1).sort((a,b)=>(b.land+b.lost)-(a.land+a.lost)).slice(0,12),none=G.get('');
  return head+`<div class="seg" role="group" style="margin:4px 0 10px">${[['bait','Bete'],['rig','Rigg'],['rod','Spö'],['sp','Art']].map(([k,l])=>`<button type="button" aria-pressed="${by===k}" data-lostby="${k}">${l}</button>`).join('')}</div>
    ${rows.length?`<div class="scroll"><table class="matab landtab"><thead><tr><th>${lbl}</th><th>Landade</th><th>Tappade</th><th>Landade av krokade</th></tr></thead><tbody>${rows.map(o=>`<tr${o.land+o.lost<5?' class="thin"':''} data-tip="${o.k?esc(o.k):'Okänt'}: ${o.land} av ${o.land+o.lost} krokade fiskar landades (${pc(o.land,o.lost)}), ${o.lost} tappades." tabindex="0"><td>${o.k?esc(o.k):'Okänt'}</td><td class="n">${o.land}</td><td class="n">${o.lost}</td><td><span class="mabar"><i style="width:${o.land+o.lost?Math.round(o.land/(o.land+o.lost)*100):0}%"></i></span> ${pc(o.land,o.lost)}</td></tr>`).join('')}</tbody></table></div>${none&&rows.length&&rows[0]!==none?`<p class="sub" style="margin:4px 0">${none.land+none.lost} utan ${lbl.toLowerCase()} är inte med. Ljusa rader bygger på färre än 5 fiskar.</p>`:''}`:`<p class="sub">Inget ${lbl.toLowerCase()} ifyllt på de krokade fiskarna.</p>`}
    ${cHtml}`}
/* Statistik: runs och fisk per timme i vattnet, grupperat på bete, rigg eller avstånd. */
function rodStatsHtml(L,sp){
  const seg=L.flatMap(rodSegments);if(!seg.length)return '';
  const by=ui.sRodBy||'bait';
  const keyOf={bait:g=>g.s.bait||'',rig:g=>g.s.rig||'',dist:g=>g.s.wraps!=null?`${g.p.spot?g.p.spot+' · ':''}${fmt(g.s.wraps)} wraps${g.s.mark?' mot '+g.s.mark:''}`:g.s.pos?`${g.p.spot?g.p.spot+' · ':''}${Math.round(distM(swimPos(g.p.water,g.p.spot)||g.p,g.s.pos)/10)*10} m (karta)`:'',rod:g=>g.r.name}[by];
  const G=new Map();for(const g of seg){const k=keyOf(g);if(!k)continue;const o=G.get(k)||{k,h:0,hn:0,runs:0,fish:0,big:null};
    if(g.h){o.h+=g.h;o.hn++}o.runs+=g.runs;for(const c of g.fish)if(!sp||c.species===sp){o.fish+=cnt(c);if(!o.big||(c.weight??0)>(o.big.weight??0))o.big=c}G.set(k,o)}
  const rows=[...G.values()].sort((a,b)=>(b.h?b.runs/b.h:0)-(a.h?a.runs/a.h:0)||b.runs-a.runs);
  return `<h2 class="sec">Spön och utlägg</h2><p class="sub" style="margin:0 0 6px">Runs och fisk per 10 timmar som spöet legat ute med respektive ${by==='bait'?'bete':by==='rig'?'rigg':by==='dist'?'avstånd':'spö'}. Räknas på pass där du loggat spön (${new Set(seg.map(g=>g.p.id)).size} pass).</p>
    <div class="seg" role="group" style="margin:0 0 10px">${[['bait','Bete'],['rig','Rigg'],['dist','Avstånd'],['rod','Spö']].map(([k,t])=>`<button type="button" aria-pressed="${by===k}" data-rodby="${k}">${t}</button>`).join('')}</div>
    ${rows.length?`<div class="scroll"><table class="rodtab"><thead><tr><th>${by==='bait'?'Bete':by==='rig'?'Rigg':by==='dist'?'Avstånd':'Spö'}</th><th>Timmar</th><th>Runs</th><th>Fisk</th><th>Runs/10 h</th><th>Fisk/10 h</th><th>Största</th></tr></thead><tbody>${rows.map(o=>`<tr><td><b>${esc(o.k)}</b></td><td class="n">${o.h?fmt(o.h,0):'–'}</td><td class="n">${o.runs}</td><td class="n">${o.fish}</td><td class="n">${o.h?fmt(o.runs/o.h*10,1):'–'}</td><td class="n">${o.h?fmt(o.fish/o.h*10,1):'–'}</td><td class="n">${o.big?catchTxt(o.big):''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">Inget ifyllt för det här valet än.</p>'}`}
/* ---------- export till Excel (CSV) ----------
   En rad per fisk, blankpass får en rad utan fisk. Semikolon och decimalkomma så att svenska Excel öppnar filen direkt. */
const csvNum=(v,d)=>v==null||v===''||isNaN(v)?'':String(d!=null?Math.round(v*10**d)/10**d:v).replace('.',',');
const csvCell=v=>{const s=v==null?'':String(v);return /[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function csvRows(){
  const head=['Datum','Slutdatum','Start','Slut','Vattendrag','Swim','Fiske från','Målart','Metod','Sällskap','Vattentemp °C','Lufttemp °C','Lufttryck hPa','Trycktrend hPa/3 h','Vind m/s','Vindriktning °','Moln %','Nederbörd mm','Art','Antal','Vikt kg','Längd cm','Omkrets cm','Fångstdag','Tid','Fångstman','Bete','Rigg','Spö','Wraps','Riktmärke','Lat','Lon','Individ','Regga','Notering','Anteckningar om passet'];
  const rows=[head];
  const list=passes.filter(p=>!p.sample&&!p.pbOnly&&!p.live).sort((a,b)=>(a.date+(a.start||'')).localeCompare(b.date+(b.start||'')));
  for(const p of list){const w=p.weather||{};
    const base=[p.date,p.dateEnd||'',p.start||'',p.end||'',p.water||'',spotsTxt(p),MODES[p.mode||''],p.target||'',p.method||'',p.company||'',csvNum(p.waterTemp),csvNum(w.temp,1),csvNum(w.pressure,1),csvNum(w.trend,1),csvNum(w.wind,1),csvNum(w.dir,0),csvNum(w.cloud,0),csvNum(w.precip,1)];
    const cs=p.catches||[];
    if(!cs.length)rows.push([...base,...Array(head.length-base.length-1).fill(''),p.notes||'']);
    for(const c of cs){const pos=c.pos||null,b2=base.slice();if(passSpots(p).length>1)b2[5]=spotOf(p,c);
      rows.push([...b2,c.species||'',c.count>1?c.count:1,csvNum(c.weight,3),csvNum(c.length),csvNum(c.girth),c.date||'',c.time||'',c.angler||'',c.bait||p.bait||'',c.rig||'',rodName(p,c.rod),csvNum(c.wraps),c.mark||'',pos?csvNum(pos.lat,6):'',pos?csvNum(pos.lon,6):'',c.indiv?indivName(c.indiv):'',isRegga(c)?'Ja':'',c.notes||'',p.notes||''])}}
  return rows}
function exportCsv(){
  const rows=csvRows();if(rows.length<2){toast('Inga pass att exportera');return}
  const text='﻿'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')+'\r\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download=`metedagboken-${todayStr()}.csv`;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  ls.set('fd_lastexport',new Date().toISOString());toast(`${rows.length-1} rader exporterade`);
}
/* ---------- påminnelse om säkerhetskopia ----------
   Visas på Idag när det gått mer än 30 dagar sedan senaste synk eller export (och man har egna pass). */
function backupDue(){
  const real=passes.filter(p=>!p.sample&&!p.pbOnly);if(real.length<3)return false;
  const snooze=ls.get('fd_backupsnooze');if(snooze&&snooze>new Date().toISOString())return false;
  const last=[ls.get('fd_lastshow'),ls.get('fd_lastexport')].filter(Boolean).sort().pop();
  const ref=last||real.map(p=>p.createdAt||p.updatedAt||'').filter(Boolean).sort()[0];if(!ref)return false;
  return Date.now()-new Date(ref).getTime()>30*864e5}
function backupHtml(){if(!backupDue())return '';const last=[ls.get('fd_lastshow'),ls.get('fd_lastexport')].filter(Boolean).sort().pop();
  return `<div class="notice backupnote"><span>💾 <b>Dags för säkerhetskopia.</b> ${last?`Senast synkad eller exporterad ${esc(last.slice(0,10))}.`:'Dagboken har aldrig synkats eller exporterats.'} Synka med Dropbox eller Google, eller exportera en fil, så finns dagboken kvar om telefonen försvinner.</span>
    <span class="row"><button type="button" class="btn small primary" id="bkGo">Säkerhetskopiera</button><button type="button" class="btn small ghost" id="bkLater">Påminn om en vecka</button></span></div>`}
function bindBackup(){const g=$('#bkGo');if(g)g.onclick=()=>setTab('sync');const l=$('#bkLater');if(l)l.onclick=()=>{ls.set('fd_backupsnooze',new Date(Date.now()+7*864e5).toISOString());renderIdag()}}
/* ---------- sällskap och fångstman ----------
   p.company: namn, kommaseparerade. c.angler: vem som fick fisken om det inte var du. Andras fiskar räknas inte som dina personliga rekord. */
const companyList=p=>(p.company||'').split(',').map(s=>s.trim()).filter(Boolean);
function peopleNames(){const m=new Map();for(const p of passes){for(const n of companyList(p))m.set(n,(m.get(n)||0)+1);for(const c of p.catches||[])if(c.angler)m.set(c.angler,(m.get(c.angler)||0)+1)}
  return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(([n])=>n)}
/* Sällskap som namnlappar: välj eller skriv ett namn så läggs det till (flera går), ✕ tar bort. Vanliga namn som snabbknappar.
   Fältet (#id) används bara för att lägga till; peopleVal(id) ger alla namn, även det som står kvar i fältet. */
const peopleBox=(id,ph)=>`<span class="people" id="${id}Box"><span class="pchips"></span><input id="${id}" list="peopleList" placeholder="${ph}" autocomplete="off"><span class="pquick"></span></span>`;
const pSplit=s=>(s||'').split(',').map(x=>x.trim()).filter(Boolean);
function peopleVal(id){const box=$('#'+id+'Box'),inp=$('#'+id);if(!box)return pSplit(inp?.value).join(', ');
  const out=[];for(const n of [...(box._names||[]),...pSplit(inp.value)])if(!out.some(x=>x.toLowerCase()===n.toLowerCase()))out.push(n);return out.join(', ')}
function bindPeople(id,initial){const box=$('#'+id+'Box'),inp=$('#'+id);if(!box)return;box._names=pSplit(initial);
  const fire=()=>inp.dispatchEvent(new Event('change',{bubbles:true}));
  const draw=()=>{const N=box._names;
    box.querySelector('.pchips').innerHTML=N.map((n,i)=>`<span class="pchip">${esc(n)}<button type="button" data-prm="${i}" aria-label="Ta bort ${esc(n)}">✕</button></span>`).join('');
    const q=peopleNames().filter(n=>!N.some(x=>x.toLowerCase()===n.toLowerCase())).slice(0,5);
    box.querySelector('.pquick').innerHTML=q.map(n=>`<button type="button" class="btn small" data-padd="${esc(n)}">+ ${esc(n)}</button>`).join('');
    inp.placeholder=N.length?'Lägg till fler':inp.dataset.ph};
  inp.dataset.ph=inp.placeholder;
  const take=()=>{const add=pSplit(inp.value);if(!add.length)return;for(const n of add)if(!box._names.some(x=>x.toLowerCase()===n.toLowerCase()))box._names.push(n);inp.value='';draw();fire()};
  inp.addEventListener('input',e=>{if(e.inputType==='insertReplacementText'||!e.inputType||/,\s*$/.test(inp.value))take()});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();take()}});
  inp.addEventListener('blur',take);
  box.addEventListener('click',e=>{const rm=e.target.closest('[data-prm]'),ad=e.target.closest('[data-padd]');if(!rm&&!ad)return;e.preventDefault();
    if(rm)box._names.splice(+rm.dataset.prm,1);else box._names.push(ad.dataset.padd);draw();fire()});
  draw()}
function fillPeopleList(){const d=$('#peopleList');if(d)d.innerHTML=peopleNames().map(n=>`<option value="${esc(n)}">`).join('')}
/* ---------- tacklebox: riggrecept ----------
   En post (kind 'settings', id settings-rigs) med riggar {id,name,hook,hooklink,lead,notes}. Namnen föreslås när du väljer rigg på ett spö. */
const RIGBOX_ID='settings-rigs';
const getRigs=()=>(all.find(x=>x.id===RIGBOX_ID&&!x.deleted)||{rigs:[]}).rigs||[];
async function saveRigs(rigs){const rec={id:RIGBOX_ID,kind:'settings',rigs,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==RIGBOX_ID).concat(rec);refresh();autoSync()}
const rigByName=n=>n?getRigs().find(r=>normS(r.name)===normS(n)):null;
const rigRecipe=r=>r?[r.hook&&'Krok: '+r.hook,r.hooklink&&'Tafs: '+r.hooklink,r.lead&&'Sänke: '+r.lead,r.notes].filter(Boolean).map(esc).join(' · '):'';
function rigOptions(){return [...new Set([...getRigs().map(r=>r.name),...passes.flatMap(x=>(x.rods||[]).flatMap(r=>r.sets.map(s=>s.rig)))].filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}
function rigStats(name){const seg=passes.flatMap(rodSegments).filter(g=>normS(g.s.rig)===normS(name));
  const h=seg.reduce((t,g)=>t+(g.h||0),0),runs=seg.reduce((t,g)=>t+g.runs,0),fish=seg.reduce((t,g)=>t+g.fish.reduce((n,c)=>n+cnt(c),0),0);return {n:new Set(seg.map(g=>g.p.id)).size,h,runs,fish}}
function renderTackle(){
  const el=$('#tackle');if(!el)return;const rigs=getRigs().slice().sort((a,b)=>a.name.localeCompare(b.name,'sv'));
  el.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center"><p class="sub" style="margin:0;flex:1 1 260px">Spara dina riggar med krok, tafs och sänke. De går sedan att välja när du lägger ut ett spö, och du ser hur varje rigg fiskar.</p><button type="button" class="btn primary" id="rigNew">+ Ny rigg</button></div>
    <div id="rigForm"></div>
    ${rigs.length?`<div class="riglist">${rigs.map(r=>{const st=rigStats(r.name);return `<div class="rigcard"><div class="rigtop"><b>${esc(r.name)}</b><span class="row"><button type="button" class="btn small" data-rigedit="${esc(r.id)}">Ändra</button><button type="button" class="btn small ghost" data-rigdel="${esc(r.id)}" aria-label="Ta bort ${esc(r.name)}">✕</button></span></div>
      ${rigRecipe(r)?`<p class="rigrec">${rigRecipe(r)}</p>`:''}<p class="sub" style="margin:4px 0 0">${st.n?`${st.n} pass · ${st.runs} runs · ${st.fish} fisk${st.h?` · ${fmt(st.runs/st.h*10,1)} runs per 10 h`:''}`:'Inte använd på något spö än.'}</p></div>`}).join('')}</div>`:'<div class="empty">Tackleboxen är tom. Lägg till din första rigg.</div>'}`;
  const form=r=>{const f=$('#rigForm');r=r||{id:uid(),name:'',hook:'',hooklink:'',lead:'',notes:''};
    f.innerHTML=`<div class="rigedit"><div class="cform"><label class="w2">Namn<input id="rgName" value="${esc(r.name)}" placeholder="t.ex. Ronnie rig"></label>
      <label>Krok<input id="rgHook" value="${esc(r.hook||'')}" placeholder="t.ex. Curve Shank 6"></label><label>Tafs<input id="rgLink" value="${esc(r.hooklink||'')}" placeholder="t.ex. 20 cm stiff, 25 lb"></label>
      <label>Sänke<input id="rgLead" value="${esc(r.lead||'')}" placeholder="t.ex. 3 oz inline"></label><label>Övrigt<input id="rgNotes" value="${esc(r.notes||'')}" placeholder="t.ex. kicker, rig ring"></label></div>
      <div class="row wbtns"><button type="button" class="btn" id="rgCancel">Avbryt</button><button type="button" class="btn primary" id="rgSave">Spara riggen</button></div></div>`;
    $('#rgName').focus();$('#rgCancel').onclick=()=>{f.innerHTML=''};
    $('#rgSave').onclick=async()=>{const name=$('#rgName').value.trim();if(!name){toast('Ge riggen ett namn');return}
      if(getRigs().some(x=>x.id!==r.id&&normS(x.name)===normS(name))){toast('Det finns redan en rigg med det namnet');return}
      const n={id:r.id,name,hook:$('#rgHook').value.trim(),hooklink:$('#rgLink').value.trim(),lead:$('#rgLead').value.trim(),notes:$('#rgNotes').value.trim()};
      await saveRigs([...getRigs().filter(x=>x.id!==r.id),n]);toast('Riggen sparades');renderTackle()}};
  $('#rigNew').onclick=()=>form(null);
  el.querySelectorAll('[data-rigedit]').forEach(b=>b.onclick=()=>form(getRigs().find(x=>x.id===b.dataset.rigedit)));
  el.querySelectorAll('[data-rigdel]').forEach(b=>b.onclick=async()=>{const r=getRigs().find(x=>x.id===b.dataset.rigdel);if(!r||!confirm(`Ta bort ${r.name} ur tackleboxen? Spön där den använts behåller namnet.`))return;await saveRigs(getRigs().filter(x=>x.id!==r.id));renderTackle()});
}
/* ---------- mål för året ----------
   En post per år (kind 'settings', id settings-goals-ÅÅÅÅ) med {pass, fish, regga, species:[{s,kg}], text:[{t,done}]}.
   Rutan visas i januari tills man sparat eller valt att låta bli. */
const goalsId=y=>'settings-goals-'+y;
const getGoals=y=>all.find(x=>x.id===goalsId(y)&&!x.deleted)||null;
async function saveGoals(y,g){const rec={...g,id:goalsId(y),kind:'settings',year:y,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync()}
function goalProgress(y){const g=getGoals(y);if(!g)return null;
  const P=passes.filter(p=>!p.sample&&!p.pbOnly&&!p.live&&p.date&&p.date.startsWith(String(y)));
  const mine=P.flatMap(p=>(p.catches||[]).filter(c=>!c.angler));
  const rows=[];
  if(g.pass)rows.push({l:'Pass',v:P.length,goal:g.pass});
  if(g.fish)rows.push({l:'Fiskar',v:mine.reduce((t,c)=>t+cnt(c),0),goal:g.fish});
  if(g.regga)rows.push({l:'Reggor',v:mine.filter(isRegga).length,goal:g.regga});
  for(const s of g.species||[]){const best=mine.filter(c=>normS(c.species)===normS(s.s)&&c.weight!=null&&!(c.count>1)).sort((a,b)=>b.weight-a.weight)[0];
    rows.push({l:`${s.s} över ${fmt(s.kg,3)} kg`,v:best?best.weight:0,goal:s.kg,kg:true,done:!!best&&best.weight>=s.kg,best})}
  for(const t of g.text||[])rows.push({l:t.t,text:true,done:!!t.done,id:t.id});
  return {g,rows}}
function goalsCard(y){const gp=goalProgress(y);if(!gp||!gp.rows.length)return '';
  return `<div class="goalcard"><div class="rigtop"><b>🎯 Mål för ${y}</b><button type="button" class="btn small" id="goalEdit">Ändra</button></div>${gp.rows.map(r=>{
    const done=r.text||r.kg?r.done:r.v>=r.goal,pc=r.text?(r.done?1:0):Math.min(1,r.goal?r.v/r.goal:0);
    return `<div class="goalrow${done?' done':''}">${r.text?`<label class="acheck"><input type="checkbox" data-goaltxt="${esc(r.id)}"${r.done?' checked':''}> ${esc(r.l)}</label>`:`<span>${esc(r.l)}</span><span class="n">${r.kg?(r.best?fmt(r.v,3)+' kg':'–'):r.v+' av '+r.goal}${done?' ✓':''}</span><i class="gbar"><b style="width:${Math.round(pc*100)}%"></b></i>`}</div>`}).join('')}</div>`}
function bindGoals(y){const e=$('#goalEdit');if(e)e.onclick=()=>openGoals(y);
  document.querySelectorAll('[data-goaltxt]').forEach(c=>c.onchange=async()=>{const g=structuredClone(getGoals(y));const t=(g.text||[]).find(x=>x.id===c.dataset.goaltxt);if(t){t.done=c.checked;await saveGoals(y,g);renderIdag()}})}
function openGoals(y,first){
  const d=$('#mqDlg');const g=getGoals(y)||{};const prev=y-1,P=passes.filter(p=>!p.sample&&!p.pbOnly&&p.date&&p.date.startsWith(String(prev)));
  const prevTxt=P.length?`Förra året: ${P.length} pass och ${P.reduce((t,p)=>t+(p.catches||[]).filter(c=>!c.angler).reduce((n,c)=>n+cnt(c),0),0)} fiskar.`:'';
  const sp=[...(g.species||[]),{s:'',kg:null}],tx=[...(g.text||[]),{id:uid(),t:''}];
  $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>${first?'Gott nytt fiskeår! ':''}Mål för ${y}</h2>
    <p class="sub" style="margin:0 0 10px">Sätt de mål du vill, resten lämnar du tomma. Appen följer upp dem på startsidan. ${esc(prevTxt)}</p>
    <div class="cform"><label>Antal pass<input id="glPass" type="number" min="0" inputmode="numeric" value="${g.pass||''}"></label><label>Antal fiskar<input id="glFish" type="number" min="0" inputmode="numeric" value="${g.fish||''}"></label>
      <label>Antal reggor<input id="glReg" type="number" min="0" inputmode="numeric" value="${g.regga||''}"></label></div>
    <h3 class="wsub">Storleksmål</h3><div id="glSp">${sp.map(s=>`<div class="row glsp"><input data-gs="s" list="speciesList" placeholder="Art" value="${esc(s.s||'')}" style="flex:1 1 120px;width:auto"><input data-gs="kg" inputmode="decimal" placeholder="Vikt kg" value="${s.kg??''}" style="flex:0 0 7em;width:auto"></div>`).join('')}</div>
    <h3 class="wsub">Egna mål</h3><div id="glTx">${tx.map(t=>`<div class="row"><input data-gt="${esc(t.id)}" data-done="${t.done?1:''}" placeholder="t.ex. Fiska ett nytt vatten" value="${esc(t.t||'')}" style="flex:1;width:auto"></div>`).join('')}</div>
    <div class="row wbtns">${first?'<button type="button" class="btn ghost" id="glSkip">Inga mål i år</button>':''}<button type="button" class="btn" id="glCancel">${first?'Senare':'Avbryt'}</button><button type="button" class="btn primary" id="glSave">Spara målen</button></div>`;
  $('#glCancel').onclick=()=>{if(first)ls.set('fd_goalask',y+'-later-'+todayStr());d.close()};
  if($('#glSkip'))$('#glSkip').onclick=()=>{ls.set('fd_goalask',String(y));d.close()};
  $('#glSave').onclick=async()=>{const ni=id=>{const v=parseInt($('#'+id).value);return v>0?v:null};
    const n={pass:ni('glPass'),fish:ni('glFish'),regga:ni('glReg'),
      species:[...document.querySelectorAll('.glsp')].map(r=>({s:r.querySelector('[data-gs=s]').value.trim(),kg:num(r.querySelector('[data-gs=kg]').value)})).filter(s=>s.s&&s.kg>0),
      text:[...document.querySelectorAll('[data-gt]')].map(i=>({id:i.dataset.gt,t:i.value.trim(),done:!!i.dataset.done})).filter(t=>t.t)};
    await saveGoals(y,n);ls.set('fd_goalask',String(y));d.close();toast('Målen sparades');renderIdag()};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
/* Rutan efter årsskiftet: i januari, en gång, om året saknar mål och man har fiskat förut. */
function maybeAskGoals(){const t=new Date(),y=t.getFullYear();if(t.getMonth()!==0||getGoals(y))return;
  const a=ls.get('fd_goalask')||'';if(a===String(y))return;const m=a.match(/^(\d{4})-later-(\d{4}-\d\d-\d\d)$/);if(m&&+m[1]===y&&(Date.now()-new Date(m[2]).getTime())<7*864e5)return;
  if(!passes.some(p=>!p.sample&&!p.pbOnly))return;if($('#welcome')?.open||$('#mqDlg')?.open)return;openGoals(y,true)}
/* ---------- anmälan till Storfiskregistret (test) ----------
   Appen kan inte skicka in själv (inget API). Den samlar uppgifterna, öppnar Sportfiskarnas formulär och håller
   reda på om fisken är anmäld. Uppgifterna sparas på fisken i c.sfr = {kommun, depth, scale, witness, sent, skip}. */
const SFR_URL='https://medlem.sportfiskarna.se/web_regfish_new.php';
const SFR_RULES='https://www.sportfiskarna.se/fiske/storfiskregistret/regler-och-minimivikter/';
const sfrDeadline=(c,p)=>{const d=new Date(catchDate(c,p)+'T12:00:00');d.setMonth(d.getMonth()+1);return localDate(d)};
const sfrCandidate=c=>!c.angler&&isRegga(c)||!!(c.sfr&&(c.sfr.sent||c.sfr.skip));
/* Reggor från den senaste månaden som varken är anmälda eller avfärdade */
function sfrPending(){const out=[],today=todayStr();for(const p of passes)if(!p.sample&&!p.pbOnly&&!p.live)for(const c of p.catches||[])
  if(!c.angler&&isRegga(c)&&!(c.sfr&&(c.sfr.sent||c.sfr.skip))&&sfrDeadline(c,p)>=today)out.push({p,c});return out}
function sfrTag(c){if(!c.sfr)return '';if(c.sfr.sent)return `<span class="pb sfrok">Anmäld ${esc(c.sfr.sent)}</span>`;return ''}
async function savePassRec(p){p.updatedAt=new Date().toISOString();await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);refresh();autoSync()}
function sfrFields(p,c){const s=c.sfr||{},pos=c.pos||(p.lat!=null?{lat:p.lat,lon:p.lon}:null);
  return [
    ['Art',c.species,true],['Vikt',c.weight!=null?fmt(c.weight,3)+' kg':'',true],['Längd',c.length!=null?fmt(c.length)+' cm':'',true],['Omkrets',c.girth!=null?fmt(c.girth)+' cm':'',false],
    ['Datum',catchDate(c,p),true],['Klockslag',c.time||'',false],['Fångstplats',[p.water,p.spot].filter(Boolean).join(', '),true],['Kommun',s.kommun||'',true],
    ['Position',pos?`${(+pos.lat).toFixed(5)}, ${(+pos.lon).toFixed(5)}`:'',false],['Fångstdjup',s.depth!=null&&s.depth!==''?fmt(s.depth)+' m':'',true],
    ['Fångstman',c.angler||'',false],['Vågtyp',s.scale||'',true],['Vittne vid vägning och mätning',s.witness||'',false],
    ['Fångstmetod',p.method||'',false],['Bete',c.bait||'',false],['Rigg',c.rig||'',false]]}
function sfrText(p,c){return sfrFields(p,c).filter(f=>f[1]).map(f=>`${f[0]}: ${f[1]}`).join('\n')+(c.notes?`\nNotering: ${c.notes}`:'')}
function openSfr(pid,cid,onDone){
  const p=passes.find(x=>x.id===pid);const c=p&&(p.catches||[]).find(x=>x.id===cid);if(!c)return;
  const d=$('#mqDlg');const s=c.sfr||{};const ph=cPhotos(c);
  const lastScale=ls.get('fd_scale')||'';
  const draw=()=>{const F=sfrFields(p,{...c,sfr:cur()});const miss=F.filter(f=>f[2]&&!f[1]).map(f=>f[0]);
    $('#sfrList').innerHTML=F.map(f=>`<div class="sfrrow${f[2]&&!f[1]?' miss':''}"><span>${esc(f[0])}${f[2]?' *':''}</span><b>${f[1]?esc(f[1]):f[2]?'Saknas':'<span class="sub">–</span>'}</b></div>`).join('');
    $('#sfrMiss').innerHTML=miss.length?`Saknas fortfarande: <b>${miss.map(esc).join(', ')}</b>. Fyll i ovan eller i Sportfiskarnas formulär.`:'Alla obligatoriska uppgifter finns.';
    $('#sfrMiss').classList.toggle('ok',!miss.length)};
  const cur=()=>({...s,kommun:$('#sfKommun').value.trim(),depth:num($('#sfDepth').value),scale:$('#sfScale').value.trim(),witness:$('#sfWitness').value.trim()});
  $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>Anmäl till Storfiskregistret</h2>
    <p class="sub" style="margin:0 0 8px">${esc(catchTxt(c).replace(/<[^>]+>/g,''))} · ${esc(p.water)} · ${esc(catchDate(c,p))}. Anmäl senast <b>${esc(sfrDeadline(c,p))}</b>. Appen kan inte skicka in åt dig, men samlar uppgifterna och håller reda på att det blir gjort.</p>
    <div class="cform"><label>Kommun<input id="sfKommun" value="${esc(s.kommun||'')}" placeholder="t.ex. Växjö"></label><label>Fångstdjup m<input id="sfDepth" inputmode="decimal" value="${s.depth??''}" placeholder="t.ex. 2,5"></label>
      <label>Vågtyp<input id="sfScale" value="${esc(s.scale||lastScale)}" placeholder="t.ex. Reuben Heaton 120 lb"></label><label>Vittne vid vägning<input id="sfWitness" value="${esc(s.witness||'')}" placeholder="Krävs för rekord"></label></div>
    <div class="sfrlist" id="sfrList"></div><p class="sub sfrmiss" id="sfrMiss"></p>
    <p class="sub">📷 ${ph.length?`${ph.length} bild${ph.length>1?'er':''} på fisken.`:'<b>Ingen bild på fisken.</b>'} Minst ett tydligt foto krävs, gärna med måttband eller annat referensföremål. Vikten anges exakt och vägningen ska göras på en godkänd våg. <a href="${SFR_RULES}" target="_blank" rel="noopener">Regler och minimivikter</a></p>
    <div class="row sfrbtns"><button type="button" class="btn" id="sfCopy">Kopiera uppgifterna</button>${ph.length?'<button type="button" class="btn" id="sfPhotos">Spara bilderna</button>':''}<a class="btn primary" id="sfOpen" href="${SFR_URL}" target="_blank" rel="noopener">Öppna anmälan hos Sportfiskarna ↗</a></div>
    <div class="row wbtns"><button type="button" class="btn ghost" id="sfSkip">${s.skip?'Ångra: ska anmälas':'Ska inte anmälas'}</button><button type="button" class="btn" id="sfClose">Stäng</button><button type="button" class="btn primary" id="sfSent">${s.sent?'Anmäld '+esc(s.sent)+' ✓':'Jag har skickat anmälan'}</button></div>`;
  const store=async extra=>{const q=passes.find(x=>x.id===pid),qc=q&&(q.catches||[]).find(x=>x.id===cid);if(!qc)return;
    const n={...cur(),...extra};for(const k of Object.keys(n))if(n[k]==null||n[k]==='')delete n[k];
    if(Object.keys(n).length)qc.sfr=n;else delete qc.sfr;if(n.scale)ls.set('fd_scale',n.scale);await savePassRec(q);Object.assign(c,qc)};
  ['sfKommun','sfDepth','sfScale','sfWitness'].forEach(i=>$('#'+i).addEventListener('input',draw));draw();
  $('#sfCopy').onclick=async()=>{await store({});const t=sfrText(p,c);try{await navigator.clipboard.writeText(t);toast('Uppgifterna kopierades')}catch{toast('Kunde inte kopiera. Markera texten i listan i stället.')}};
  if($('#sfPhotos'))$('#sfPhotos').onclick=async()=>{let i=0;for(const id of ph){const r=await getOne('photos',id);if(!r)continue;i++;
    const a=document.createElement('a');a.href=URL.createObjectURL(r.blob);a.download=`${(c.species||'fisk').replace(/[^\wåäöÅÄÖ-]+/g,'_')}-${catchDate(c,p)}-${i}.jpg`;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);await sleep(300)}
    toast(i?`${i} bild${i>1?'er':''} sparade`:'Bilderna finns inte på den här enheten')};
  $('#sfOpen').addEventListener('click',()=>{store({opened:todayStr()})});
  $('#sfClose').onclick=async()=>{await store({});d.close();onDone&&onDone()};
  $('#sfSkip').onclick=async()=>{const sk=!s.skip;await store({skip:sk?todayStr():undefined,sent:undefined});d.close();toast(sk?'Fisken ska inte anmälas':'Fisken ska anmälas');onDone&&onDone()};
  $('#sfSent').onclick=async()=>{if(s.sent){if(!confirm('Ta bort markeringen att fisken är anmäld?'))return;await store({sent:undefined});d.close();onDone&&onDone();return}
    await store({sent:todayStr(),skip:undefined});d.close();toast('Markerad som anmäld. Sportfiskarna skickar ingen bekräftelse, så spara gärna en skärmdump.');onDone&&onDone()};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
function sfrIdagHtml(){const L=sfrPending();if(!L.length)return '';
  return `<div class="notice sfrnote"><span>🏆 <b>${L.length===1?'En regga att anmäla':L.length+' reggor att anmäla'}</b> till Storfiskregistret: ${L.slice(0,3).map(({p,c})=>`${esc(c.species)} ${fmt(c.weight,3)} kg (senast ${esc(sfrDeadline(c,p))})`).join(', ')}.</span>
    <span class="row">${L.slice(0,3).map(({p,c})=>`<button type="button" class="btn small primary" data-sfrgo="${esc(p.id)}|${esc(c.id)}">Anmäl ${esc(c.species)}</button>`).join('')}</span></div>`}
function bindSfrIdag(){document.querySelectorAll('[data-sfrgo]').forEach(b=>b.onclick=()=>{const [pid,cid]=b.dataset.sfrgo.split('|');openSfr(pid,cid,()=>renderIdag())})}
/* Händelser i passvyn */
function eventsHtml(p){const ev=p.events||[];if(!ev.length)return '';const cnt=t=>ev.filter(e=>e.type===t).length;
  return `<h3 style="font-size:24px;margin-top:20px">Händelser</h3><p class="sub" style="margin:0 0 6px">${[['fish','fisk'],['run','runs'],['lost','tappade'],['seen','sedda']].filter(([t])=>t!=='seen'||cnt(t)).map(([t,l])=>cnt(t)+' '+l).join(' · ')}</p>
  <div class="evlist">${ev.map(e=>{const c=e.catch&&(p.catches||[]).find(x=>x.id===e.catch);return `<div class="lev"><span class="lt">${p.dateEnd&&p.dateEnd>p.date&&e.date?esc(dayLbl(e.date))+' ':''}${esc(e.time)}</span><span>${EV[e.type][0]} ${EV[e.type][1]}${e.rod&&e.type!=='rod'&&rodName(p,e.rod)?' · '+esc(rodName(p,e.rod)):''}${c?': '+catchTxt(c):''}${e.type==='lost'&&lostTxt(e)?': '+esc(lostTxt(e)):''}${e.type==='seen'&&seenTxt(e)?': '+esc(seenTxt(e)):''}${e.note?' – '+esc(e.note):''}${e.audio?' (röst)':''}</span>${audioBtn(e)}</div>`}).join('')}</div>`}

/* ---------- sparade blandningar, snabb mäskning, kampanjer och analys ---------- */
const MIX_ID='settings-mixes';
const getMixes=()=>(all.find(x=>x.id===MIX_ID&&!x.deleted)||{mixes:[]}).mixes||[];
async function saveMixes(mixes){const rec={id:MIX_ID,kind:'settings',mixes,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==MIX_ID).concat(rec);refresh();autoSync()}
const itemsCopy=items=>(items||[]).filter(i=>i.bait||i.amount!=null).map(i=>({id:uid(),bait:i.bait||'',amount:i.amount??null,unit:i.unit||'kg'}));
const kgOf=items=>(items||[]).reduce((t,i)=>t+(i.amount==null?0:i.unit==='kg'?i.amount:i.unit==='g'?i.amount/1000:0),0);
const sameSpot=(a,b)=>!a.spot||!b.spot||normS(a.spot)===normS(b.spot);
function itemRowsHtml(items){return items.map(it=>`<div class="qrow" data-qid="${esc(it.id)}"><input data-k="bait" list="baitList" value="${esc(it.bait||'')}" placeholder="Bete" aria-label="Bete"><input data-k="amount" inputmode="decimal" value="${it.amount??''}" placeholder="Mängd" aria-label="Mängd"><select data-k="unit" aria-label="Enhet">${UNITS.map(u=>`<option${u===it.unit?' selected':''}>${u}</option>`).join('')}</select><button type="button" class="btn small" data-qrm aria-label="Ta bort">✕</button></div>`).join('')}
function readItemRows(root,items){root.querySelectorAll('.qrow').forEach(r=>{const it=items.find(x=>x.id===r.dataset.qid);if(!it)return;it.bait=r.querySelector('[data-k=bait]').value.trim();it.amount=num(r.querySelector('[data-k=amount]').value);it.unit=r.querySelector('[data-k=unit]').value})}
function fillBaitList(){$('#baitList').innerHTML=[...new Set([...baitUsage().map(b=>b.name),...BAITS])].map(b=>`<option>${esc(b)}</option>`).join('')}
function mixChips(onPick){const ms=getMixes();return ms.length?`<div class="mixbar"><span class="sub">Blandningar:</span>${ms.map(m=>`<button type="button" class="chip mixchip" data-mix="${esc(m.id)}" title="${esc((m.items||[]).map(itemTxt).join(', '))}">${esc(m.name)}</button>`).join('')}</div>`:''}

/* Snabb mäskning: en liten ruta med dagens datum och mängderna, i stället för hela formuläret */
function openQuickMask(src,camp){
  const d=$('#mqDlg');const now=new Date();
  const base=src||{water:camp?.water||'',spot:camp?.spot||''};
  const lastInCamp=camp?masks.filter(m=>m.campaign===camp.id).sort((a,b)=>mkey(b).localeCompare(mkey(a)))[0]:null;
  const st={items:itemsCopy(camp&&(camp.items||[]).length?camp.items:(lastInCamp||src||{}).items),date:todayStr(),time:now.toTimeString().slice(0,5)};
  if(!st.items.length)st.items=[{id:uid(),bait:'',amount:null,unit:'kg'}];
  const ref=lastInCamp||src||null;
  fillBaitList();
  const draw=()=>{
    $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>Mäska ${src||camp?'igen':''}</h2>
      <p class="sub" style="margin:0 0 10px">${esc(base.water||'')}${base.spot?' · '+esc(base.spot):''}${camp?` · kampanj <b>${esc(camp.name)}</b>`:''}${ref&&(ref.wraps!=null||ref.mark)?` · ${ref.wraps!=null?fmt(ref.wraps)+' wraps':''}${ref.mark?' mot '+esc(ref.mark):''}`:''}${ref&&ref.lat!=null?' · samma plats som förra gången':''}</p>
      <div class="row qdt"><label>Datum<input type="date" id="mqDate" value="${st.date}"></label><label>Tid<input type="time" id="mqTime" value="${st.time}"></label></div>
      ${mixChips()}
      <div id="mqItems">${itemRowsHtml(st.items)}</div>
      <button type="button" class="btn small" id="mqAdd">+ Bete</button>
      <div class="row wbtns"><button type="button" class="btn" id="mqFull">Fler detaljer…</button><button type="button" class="btn primary" id="mqSave">Spara</button></div>`;
    const rd=()=>{st.date=$('#mqDate').value;st.time=$('#mqTime').value;readItemRows($('#mqItems'),st.items)};
    $('#mqAdd').onclick=()=>{rd();st.items.push({id:uid(),bait:'',amount:null,unit:st.items[st.items.length-1]?.unit||'kg'});draw()};
    $('#mqBody').querySelectorAll('[data-qrm]').forEach(b=>b.onclick=()=>{rd();st.items=st.items.filter(i=>i.id!==b.closest('.qrow').dataset.qid);draw()});
    $('#mqBody').querySelectorAll('[data-mix]').forEach(b=>b.onclick=()=>{rd();const m=getMixes().find(x=>x.id===b.dataset.mix);if(m){st.items=itemsCopy(m.items);draw()}});
    $('#mqFull').onclick=()=>{rd();d.close();const tmp={...(ref||{kind:'mask',water:base.water,spot:base.spot,lat:null,lon:null,method:'',distance:'',depth:null,notes:'',photos:[]}),items:st.items,campaign:camp?camp.id:ref?.campaign};openMaskEdit(tmp,true)};
    $('#mqSave').onclick=async()=>{rd();const items=st.items.filter(i=>i.bait||i.amount!=null);if(!items.length){toast('Ange vad du mäskade');return}
      const now2=new Date().toISOString();
      const rec={id:uid(),kind:'mask',date:st.date||todayStr(),time:st.time||'',water:base.water||'',spot:base.spot||'',lat:ref?.lat??null,lon:ref?.lon??null,method:ref?.method||'',distance:ref?.distance||'',depth:ref?.depth??null,
        items,notes:'',photos:[],createdAt:now2,updatedAt:now2};
      if(ref&&ref.wraps!=null){rec.wraps=ref.wraps;rec.wrapFt=ref.wrapFt||prefs.wrapFt}if(ref&&ref.mark)rec.mark=ref.mark;
      const cid=camp?camp.id:ref?.campaign;if(cid&&campaigns.some(c=>c.id===cid))rec.campaign=cid;
      await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync();d.close();toast('Mäskningen sparades');if(ui.tab==='mask')renderMask();else render()};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* Mäskningskampanj: en plan för hur ofta och hur mycket man mäskar fram till ett pass */
function campPlan(c){const out=[];const ev=Math.max(1,c.every||1);for(let d=c.start;d<=c.end&&out.length<120;d=addDays(d,ev))out.push(d);return out}
function campStatus(c){
  const done=masks.filter(m=>m.campaign===c.id||(!m.campaign&&normS(m.water)===normS(c.water)&&(!c.spot||!m.spot||normS(m.spot)===normS(c.spot))&&m.date>=c.start&&m.date<=c.end)).sort((a,b)=>mkey(a).localeCompare(mkey(b)));
  const plan=campPlan(c),today=todayStr();
  const lastDone=done.length?done[done.length-1].date:'';
  const due=plan.filter(d=>d<=today).pop();
  const dueNow=!!due&&c.end>=today&&lastDone<due;
  const next=dueNow?today:plan.find(d=>d>today&&d>lastDone)||null;
  const kg=done.reduce((t,m)=>t+kgOf(m.items),0);
  const phase=today<c.start?'kommande':today<=c.end?'pågår':'avslutad';
  return {done,plan,dueNow,next,kg,phase};
}
function campResult(c){
  const ps=passes.filter(p=>!p.pbOnly&&normS(p.water)===normS(c.water)&&(!c.spot||!p.spot||normS(p.spot)===normS(c.spot)));
  const inC=ps.filter(p=>p.date>=c.start&&p.date<=addDays(c.end,3));
  const out=ps.filter(p=>!inC.includes(p));
  const fpp=L=>L.length?L.reduce((t,p)=>t+nCatch(p),0)/L.length:null;
  return {n:inC.length,fish:inC.reduce((t,p)=>t+nCatch(p),0),regs:inC.reduce((t,p)=>t+(p.catches||[]).filter(isRegga).length,0),fpp:fpp(inC),fppOther:fpp(out),nOther:out.length};
}
function openCampEdit(c){
  const d=$('#mqDlg');const isNew=!c;
  const st=c?structuredClone(c):{id:uid(),kind:'campaign',name:'',water:ui.mWater||'',spot:'',start:todayStr(),end:addDays(todayStr(),10),every:2,items:[{id:uid(),bait:'',amount:null,unit:'kg'}]};
  st.items=itemsCopy(st.items);if(!st.items.length)st.items=[{id:uid(),bait:'',amount:null,unit:'kg'}];
  fillBaitList();
  const wl=[...new Set([...passes,...masks].map(x=>x.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
  const draw=()=>{
    $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>${isNew?'Ny mäskningskampanj':'Ändra kampanj'}</h2>
      <p class="sub" style="margin:0 0 10px">Planera hur ofta och hur mycket du mäskar fram till passet. Appen påminner när det är dags och räknar ihop allt.</p>
      <div class="cform"><label class="w2">Namn<input id="cName" value="${esc(st.name)}" placeholder="t.ex. Udden inför majpasset"></label>
        <label>Vattendrag<input id="cWater" list="cWaterList" value="${esc(st.water)}"></label><datalist id="cWaterList">${wl.map(w=>`<option value="${esc(w)}">`).join('')}</datalist>
        <label>Swim<input id="cSpot" list="cSwimList" value="${esc(st.spot||'')}"></label><datalist id="cSwimList"></datalist>
        <label>Första mäskningen<input type="date" id="cStart" value="${st.start}"></label>
        <label>Passet börjar<input type="date" id="cEnd" value="${st.end}"></label>
        <label>Mäska var<select id="cEvery">${[1,2,3,4,5,7].map(n=>`<option value="${n}"${n===st.every?' selected':''}>${n===1?'dag':n+':e dag'}</option>`).join('')}</select></label></div>
      <h3 class="wsub">Per tillfälle</h3>${mixChips()}
      <div id="cItems">${itemRowsHtml(st.items)}</div><button type="button" class="btn small" id="cAdd">+ Bete</button>
      <p class="sub" id="cSum"></p>
      <div class="row wbtns">${isNew?'':'<button type="button" class="btn" id="cDel">Ta bort kampanj</button>'}<button type="button" class="btn" id="cCancel">Avbryt</button><button type="button" class="btn primary" id="cSave">Spara</button></div>`;
    const rd=()=>{st.name=$('#cName').value.trim();st.water=$('#cWater').value.trim();st.spot=$('#cSpot').value.trim();st.start=$('#cStart').value;st.end=$('#cEnd').value;st.every=+$('#cEvery').value;readItemRows($('#cItems'),st.items)};
    const sum=()=>{rd();const n=st.start&&st.end&&st.end>=st.start?campPlan(st).length:0,kg=kgOf(st.items);$('#cSum').textContent=n?`${n} tillfällen${kg?`, totalt ungefär ${fmt(kg*n,1)} kg`:''}.`:'Kontrollera datumen.'};
    $('#cSwimList').innerHTML=swimNames(st.water).map(x=>`<option value="${esc(x)}">`).join('');
    $('#cWater').onchange=()=>{rd();$('#cSwimList').innerHTML=swimNames(st.water).map(x=>`<option value="${esc(x)}">`).join('')};
    ['cStart','cEnd','cEvery'].forEach(i=>$('#'+i).onchange=sum);$('#cItems').oninput=sum;sum();
    $('#cAdd').onclick=()=>{rd();st.items.push({id:uid(),bait:'',amount:null,unit:'kg'});draw()};
    $('#mqBody').querySelectorAll('[data-qrm]').forEach(b=>b.onclick=()=>{rd();st.items=st.items.filter(i=>i.id!==b.closest('.qrow').dataset.qid);draw()});
    $('#mqBody').querySelectorAll('[data-mix]').forEach(b=>b.onclick=()=>{rd();const m=getMixes().find(x=>x.id===b.dataset.mix);if(m){st.items=itemsCopy(m.items);draw()}});
    $('#cCancel').onclick=()=>d.close();
    if($('#cDel'))$('#cDel').onclick=async()=>{if(!confirm('Ta bort kampanjen? Mäskningarna finns kvar.'))return;const now=new Date().toISOString();for(const m of masks.filter(x=>x.campaign===st.id)){delete m.campaign;m.updatedAt=now;await put('passes',m)}
      const t={id:st.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==st.id).concat(t);refresh();autoSync();d.close();renderMask()};
    $('#cSave').onclick=async()=>{rd();if(!st.water){toast('Ange vattendrag');return}if(!st.start||!st.end||st.end<st.start){toast('Kontrollera datumen');return}
      if(!st.name)st.name=(st.spot||st.water)+' '+st.end;st.items=st.items.filter(i=>i.bait||i.amount!=null);
      const rec={...st,kind:'campaign',createdAt:st.createdAt||new Date().toISOString()};await saveRec(rec);d.close();toast('Kampanjen sparades');renderMask()};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}
function renderCampaigns(){
  const el=$('#campBox');if(!el)return;
  const L=campaigns.filter(c=>!ui.mWater||c.water===ui.mWater).map(c=>({c,s:campStatus(c)}));
  const act=L.filter(x=>x.s.phase!=='avslutad').sort((a,b)=>a.c.start.localeCompare(b.c.start)),old=L.filter(x=>x.s.phase==='avslutad').sort((a,b)=>b.c.end.localeCompare(a.c.end));
  const when=d=>d===todayStr()?'idag':d===addDays(todayStr(),1)?'imorgon':d;
  el.innerHTML=`<div class="camphead"><h2 class="sec" style="margin:0">Mäskningskampanjer</h2><button type="button" class="btn small" id="campNew">+ Ny kampanj</button></div>
    ${act.map(({c,s})=>{const day=Math.min(s.plan.length,s.plan.filter(d=>d<=todayStr()).length);return `<div class="campcard${s.dueNow?' due':''}">
      <div class="camptop"><div><b>${esc(c.name)}</b><br><span class="sub">${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${esc(c.start)} – passet ${esc(c.end)} · var ${c.every===1?'dag':c.every+':e dag'}</span></div>
        ${s.dueNow?'<span class="duetag">Att mäska idag</span>':s.phase==='kommande'?`<span class="sub">Startar ${esc(when(c.start))}</span>`:s.next?`<span class="sub">Nästa: ${esc(when(s.next))}</span>`:''}</div>
      <div class="cprog"><span style="width:${Math.round(Math.min(1,s.done.length/Math.max(1,s.plan.length))*100)}%"></span></div>
      <div class="sub">${s.done.length} av ${s.plan.length} tillfällen gjorda${s.kg?` · ${fmt(s.kg,1)} kg hittills`:''}${(c.items||[]).length?` · per gång: ${c.items.map(itemTxt).join(', ')}`:''}</div>
      <div class="row" style="margin-top:8px"><button type="button" class="btn small${s.dueNow?' primary':''}" data-cnow="${esc(c.id)}">Mäska nu</button><button type="button" class="btn small" data-cedit="${esc(c.id)}">Ändra</button></div></div>`}).join('')}
    ${!act.length?'<p class="sub" style="margin:4px 0 10px">Planera mäskningen inför ett pass: hur ofta och hur mycket. Appen visar när det är dags och räknar ihop allt.</p>':''}
    ${old.length?`<details class="campold"><summary>Avslutade kampanjer (${old.length})</summary>${old.map(({c,s})=>{const r=campResult(c);return `<div class="campcard old"><b>${esc(c.name)}</b> <span class="sub">${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${esc(c.start)} – ${esc(c.end)}</span>
      <div class="sub">${s.done.length} mäskningar${s.kg?`, ${fmt(s.kg,1)} kg`:''} · ${r.n} pass under och direkt efter, ${r.fish} fiskar${r.regs?`, ${r.regs} reggor`:''}${r.fpp!=null&&r.fppOther!=null&&r.nOther>=3?` · ${fmt(r.fpp,1)} fiskar per pass mot ${fmt(r.fppOther,1)} annars`:''}</div>
      <div class="row" style="margin-top:6px"><button type="button" class="btn small" data-cedit="${esc(c.id)}">Ändra</button></div></div>`}).join('')}</details>`:''}`;
  $('#campNew').onclick=()=>openCampEdit(null);
  el.querySelectorAll('[data-cnow]').forEach(b=>b.onclick=()=>{const c=campaigns.find(x=>x.id===b.dataset.cnow);if(c)openQuickMask(null,c)});
  el.querySelectorAll('[data-cedit]').forEach(b=>b.onclick=()=>{const c=campaigns.find(x=>x.id===b.dataset.cedit);if(c)openCampEdit(c)});
}

/* Ger mäskningen något? Jämför pass med och utan mäskning de senaste 7 dagarna i samma vatten */
function renderMaskAnalysis(){
  const el=$('#maskAnalysis');if(!el)return;
  const first={};for(const m of masks){if(!first[m.water]||m.date<first[m.water])first[m.water]=m.date}
  const ps=passes.filter(p=>!p.pbOnly&&first[p.water]&&p.date>=addDays(first[p.water],-30)&&(!ui.mWater||p.water===ui.mWater));
  if(ps.length<4){el.innerHTML='';return}
  const rows=ps.map(p=>{const ms=masks.filter(m=>m.water===p.water&&sameSpot(m,p)&&m.date<=p.date&&m.date>=addDays(p.date,-7));
    const last=ms.map(m=>m.date).sort().pop();return {p,n:ms.length,kg:ms.reduce((t,m)=>t+kgOf(m.items),0),since:last?daysAgoFrom(last,p.date):null,fish:nCatch(p),ok:nCatch(p)>0}});
  const grp=(name,bins,f)=>{const g=bins.map(b=>({b,L:[]}));for(const r of rows){const i=f(r);if(i!=null&&g[i])g[i].L.push(r)}
    const mx=Math.max(.1,...g.map(x=>x.L.length?x.L.reduce((t,r)=>t+r.fish,0)/x.L.length:0));
    return `<h3 class="wsub">${name}</h3><div class="scroll"><table class="matab"><thead><tr><th></th><th>Pass</th><th>Med fångst</th><th>Fiskar per pass</th></tr></thead><tbody>${g.map(x=>{const n=x.L.length,fpp=n?x.L.reduce((t,r)=>t+r.fish,0)/n:0;
      return `<tr${n<5?' class="thin"':''}><td>${x.b}</td><td class="n">${n}</td><td class="n">${n?Math.round(x.L.filter(r=>r.ok).length/n*100)+' %':'–'}</td><td><span class="mabar"><i style="width:${n?Math.round(fpp/mx*100):0}%"></i></span> ${n?fmt(fpp,1):'–'}</td></tr>`}).join('')}</tbody></table></div>`};
  el.innerHTML=`<h2 class="sec" style="margin-top:30px">Ger mäskningen något?</h2>
    <p class="sub">Jämför dina ${rows.length} pass${ui.mWater?' i '+esc(ui.mWater):' i vatten där du mäskar'} utifrån mäskningen de 7 dagarna före passet, i samma vatten och swim. Ljusa rader bygger på färre än 5 pass, tolka dem försiktigt.</p>
    ${grp('Med eller utan mäskning',['Utan mäskning','Med mäskning'],r=>r.n?1:0)}
    ${grp('Antal mäskningstillfällen',['Inga','1–2','3–4','5 eller fler'],r=>r.n===0?0:r.n<=2?1:r.n<=4?2:3)}
    ${rows.some(r=>r.kg)?grp('Mängd senaste 7 dagarna',['Ingen','Under 5 kg','5–15 kg','Över 15 kg'],r=>r.n===0?0:!r.kg?null:r.kg<5?1:r.kg<=15?2:3):''}
    ${grp('Dagar sedan senaste mäskningen',['Samma dag eller dagen före','2–3 dagar','4–7 dagar'],r=>r.since==null?null:r.since<=1?0:r.since<=3?1:2)}`;
}
const daysAgoFrom=(d,ref)=>Math.round((new Date(ref)-new Date(d))/864e5);

function renderMask(){
  const ws=[...new Set(masks.map(m=>m.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
  if(ui.mWater&&!ws.includes(ui.mWater))ui.mWater='';
  $('#mwater').innerHTML=opts(ws,ui.mWater,'Alla vattendrag');
  const L=masks.filter(m=>!ui.mWater||m.water===ui.mWater).sort((a,b)=>mkey(b).localeCompare(mkey(a)));
  const recent=L.filter(m=>daysAgo(m.date)<=14);
  $('#maskSum').innerHTML=L.length?`<div class="kpis">
    <div class="kpi"><b>${recent.length}</b><span>tillfällen senaste 14 dagarna</span></div>
    <div class="kpi"><b>${esc(agoTxt(L[0].date))}</b><span>senast${ui.mWater?'':' i '+esc(L[0].water)}</span></div>
    <div class="kpi wide"><b style="font-size:20px;line-height:1.25">${sumTxt(recent)||'–'}</b><span>totalt senaste 14 dagarna</span></div></div>`:'';
  const el=$('#maskList');
  el.innerHTML=L.length?L.map(m=>{const d=new Date(m.date+'T12:00:00');return `<article class="card mcard" data-mid="${esc(m.id)}">
      <div class="dblock"><b>${d.getDate()}</b><span>${MON[d.getMonth()]} ${d.getFullYear()}</span></div>
      <div><h3>${esc(m.water||'Okänt vatten')}${m.spot?` <small>· ${esc(m.spot)}</small>`:''}</h3>
        <div class="meta">${[m.time?'kl '+esc(m.time):'',esc(m.method||''),m.wraps!=null?fmt(m.wraps)+' wraps'+(m.mark?' mot '+esc(m.mark):''):'',m.distance?esc(m.distance):'',m.depth!=null?fmt(m.depth)+' m djup':'',m.lat==null?'ingen position':''].filter(Boolean).join(' · ')}</div>
        <div class="chips">${(m.items||[]).map(it=>`<span class="chip">${itemTxt(it)}</span>`).join('')||'<span class="chip zero">Inget bete angivet</span>'}</div>
        ${m.notes?`<p class="sub" style="margin:8px 0 0">${esc(m.notes.length>160?m.notes.slice(0,160)+'…':m.notes)}</p>`:''}
        ${(m.photos||[]).length?`<div class="thumbs">${m.photos.slice(0,6).map(id=>`<img data-photo="${esc(id)}" alt="">`).join('')}</div>`:''}
        <div class="row" style="margin-top:8px"><button type="button" class="btn small" data-again="${esc(m.id)}">↻ Mäska igen</button>${m.campaign&&campaigns.some(c=>c.id===m.campaign)?`<span class="sub">Kampanj: ${esc(campaigns.find(c=>c.id===m.campaign).name)}</span>`:''}</div>
      </div></article>`}).join(''):'<div class="empty">Inga mäskningar ännu.<br>Logga när, var och hur mycket du mäskar. Då syns det på passen efteråt, och statistiken visar om förmäskning ger mer fisk.</div>';
  el.querySelectorAll('[data-mid]').forEach(c=>c.onclick=e=>{if(e.target.closest('[data-again]'))return;openMaskView(c.dataset.mid)});
  el.querySelectorAll('[data-again]').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=masks.find(x=>x.id===b.dataset.again);if(m)openQuickMask(m)});
  hydrateImgs(el);
  drawMaskMap(L);renderCampaigns();renderMaskAnalysis();
}
function drawMaskMap(L0){
  const el=$('#maskMap');if(maskMap){rmMap(maskMap);maskMap=null}
  const pts=L0.filter(m=>m.lat!=null);
  el.hidden=$('#maskLeg').hidden=!window.L||!pts.length;
  if(el.hidden)return;
  maskMap=L.map(el,{scrollWheelZoom:true,wheelPxPerZoomLevel:90});
  addBase(maskMap);
  const b=[];
  pts.slice().reverse().forEach(m=>{const a=daysAgo(m.date);const col=a<=3?'#e8590c':a<=14?'#f2a65a':'#7a8f99';
    const mk=L.circleMarker([m.lat,m.lon],{radius:9,color:'#fff',weight:2,fillColor:col,fillOpacity:.95}).addTo(maskMap);
    const pop=document.createElement('div');pop.innerHTML=`<b>${esc(m.date)}${m.time?' '+esc(m.time):''}</b><br>${esc(m.water)}${m.spot?' · '+esc(m.spot):''}<br>${(m.items||[]).map(itemTxt).join(', ')}<br>`;
    const ln=document.createElement('a');ln.href='#';ln.textContent='Öppna';ln.onclick=e=>{e.preventDefault();openMaskView(m.id)};pop.append(ln);
    mk.bindPopup(pop);b.push([m.lat,m.lon])});
  if(b.length===1)maskMap.setView(b[0],16);else maskMap.fitBounds(b,{padding:[30,30],maxZoom:17});
}
function openMaskView(id){
  navPush({t:'mask',id});
  const m=masks.find(x=>x.id===id);if(!m)return;
  closeSheets();
  const sh=$('#viewSheet');const d=new Date(m.date+'T12:00:00');
  const after=passes.filter(p=>p.water===m.water&&p.date>=m.date&&p.date<=addDays(m.date,14)).sort((a,b)=>a.date.localeCompare(b.date));
  const same=masks.filter(x=>x.water===m.water&&x.date<=m.date&&x.date>=addDays(m.date,-14));
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button><div class="row"><button class="btn" id="mAgain">Mäska igen här</button><button class="btn" id="mEdit">Redigera</button></div></div></div>
  <div class="wrap">
    <h2 style="font-size:clamp(30px,5vw,42px);margin-top:18px">Mäskning · ${esc(m.water||'')}${m.spot?` <span style="font-weight:600;color:var(--mute)">· ${esc(m.spot)}</span>`:''}</h2>
    <p class="meta" style="font-size:16px">${d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${m.time?' kl '+esc(m.time):''}${m.method?' · '+esc(m.method):''}${m.distance?' · '+esc(m.distance):''}${m.depth!=null?' · '+fmt(m.depth)+' m djup':''}</p>
    <div class="two">
      <div>
        <h3 style="font-size:24px">Mäsk</h3>
        ${(m.items||[]).length?`<div class="scroll"><table><thead><tr><th>Bete</th><th>Mängd</th></tr></thead><tbody>${m.items.map(it=>`<tr><td><b>${esc(it.bait||'Okänt')}</b></td><td class="n">${it.amount!=null?fmt(it.amount,3)+' '+esc(it.unit||''):'–'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">Inget bete angivet.</p>'}
        ${same.length>1?`<p class="sub">Totalt i ${esc(m.water)} de 14 dagarna fram till denna: ${sumTxt(same)} (${same.length} tillfällen).</p>`:''}
        ${m.notes?`<h3 style="font-size:24px;margin-top:20px">Kommentarer</h3><p class="prose">${esc(m.notes)}</p>`:''}
        <h3 style="font-size:24px;margin-top:20px">Pass efter mäskningen</h3>
        ${after.length?`<div class="mlinks">${after.map(p=>`<button class="mlink" data-pass="${esc(p.id)}"><b>${esc(p.date)}</b> ${esc(p.spot||'')} <span>${(p.catches||[]).length?(p.catches||[]).map(catchTxt).join(', '):'Blankpass'}</span></button>`).join('')}</div>`:'<p class="sub">Inga pass i samma vatten inom 14 dagar efter.</p>'}
      </div>
      <div>${m.lat!=null?`${window.L?'<div id="vmap" class="vmap"></div>':''}<p class="sub">${fmt(m.lat,5)}, ${fmt(m.lon,5)} · <a href="https://www.openstreetmap.org/?mlat=${+m.lat}&mlon=${+m.lon}#map=17/${+m.lat}/${+m.lon}" target="_blank" rel="noopener">öppna i karta</a></p>`:'<p class="sub">Ingen position angiven. Öppna Redigera och markera platsen i kartan.</p>'}</div>
    </div>
    ${(m.photos||[]).length?`<div class="gallery">${m.photos.map(id=>`<img data-photo="${esc(id)}" alt="Bild från mäskningen">`).join('')}</div>`:''}
  </div>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack();
  $('#mEdit').onclick=()=>{closeSheets();openMaskEdit(m)};
  $('#mAgain').onclick=()=>openQuickMask(m);
  sh.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>openView(b.dataset.pass));
  sh.querySelectorAll('.gallery img').forEach(i=>i.onclick=()=>{const lb=document.createElement('div');lb.className='lightbox';lb.innerHTML=`<img src="${i.src}" alt="">`;lb.onclick=()=>lb.remove();document.body.append(lb)});
  hydrateImgs(sh);
  if(m.lat!=null&&window.L){viewMap=L.map('vmap',{scrollWheelZoom:true,wheelPxPerZoomLevel:90}).setView([m.lat,m.lon],17);addBase(viewMap);L.marker([m.lat,m.lon]).addTo(viewMap)}
}
function openMaskEdit(src,copy,fresh){
  navPush({t:'edit'});
  const isNew=!src||copy||fresh;
  let p;
  if(src){p=structuredClone(src);if(copy){p.id=uid();p.date=todayStr();p.time='';p.photos=[];p.notes='';delete p.createdAt;p.items=(p.items||[]).map(i=>({...i,id:uid()}))}}
  else{const last=masks.filter(m=>!ui.mWater||m.water===ui.mWater).sort((a,b)=>mkey(b).localeCompare(mkey(a)))[0];
    p={id:uid(),kind:'mask',date:todayStr(),time:new Date().toTimeString().slice(0,5),water:ui.mWater||last?.water||'',spot:'',lat:null,lon:null,method:last?.method||'',distance:'',depth:null,items:[{id:uid(),bait:'',amount:null,unit:'kg'}],notes:'',photos:[]}}
  E={p,newBlobs:new Map(),hints:[],collect:maskCollect};
  const sh=$('#editSheet');
  $('#baitList').innerHTML=[...new Set([...baitUsage().map(b=>b.name),...BAITS])].map(b=>`<option>${esc(b)}</option>`).join('');
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>Avbryt</button><h2>${copy?'Mäska igen':isNew?'Ny mäskning':'Redigera mäskning'}</h2><button class="btn primary" id="eSave">Spara</button></div></div>
  <form class="wrap" id="eForm" autocomplete="off">
    <fieldset style="border-style:dashed"><legend>Bilder</legend>
      <div class="row"><label class="btn small">Ladda upp bilder<input type="file" id="ePhotos" accept="image/*" multiple hidden></label>
      <button type="button" class="btn small" id="eGPhotos" ${clientId()?'':'hidden'}>Från Google Foto</button><span class="sub" id="gpStatus">Ta gärna en bild mot platsen där du mäskar, med landmärken i bild. Bildens position och tid kan fylla i formuläret.</span></div>
      <div id="photoHint"></div>
      <div class="photos" id="photoList"></div>
    </fieldset>
    <div class="form">
      <label class="w2">Vattendrag<input id="e_water" list="waterList" required value="${esc(p.water)}"></label>
      <label class="w2">Swim<input id="e_spot" list="swimList" value="${esc(p.spot)}" placeholder="t.ex. Udden"></label>
      <label>Datum<input id="e_date" type="date" required value="${esc(p.date)}"></label>
      <label>Tid<input id="e_start" type="time" value="${esc(p.time||'')}"></label>
      <label>Metod<input id="e_method" list="maskMethodList" value="${esc(p.method||'')}" placeholder="Spod, båt…"></label>
      <label>Djup (m)<input id="e_depth" inputmode="decimal" value="${p.depth??''}"></label>
      <label>Wraps<input id="e_mwraps" inputmode="decimal" value="${p.wraps??''}" placeholder="t.ex. 14"></label>
      <label>Riktmärke<input id="e_mmark" list="markList" value="${esc(p.mark||'')}" placeholder="t.ex. kyrktornet"></label>
      <label class="w2">Avstånd / riktning (fritext)<input id="e_dist" value="${esc(p.distance||'')}" placeholder="t.ex. vid kanten av vassen"></label>
      ${campaigns.length?`<label class="w2">Kampanj<select id="e_camp"><option value="">Ingen kampanj</option>${campaigns.filter(c=>campStatus(c).phase!=='avslutad'||c.id===p.campaign).map(c=>`<option value="${esc(c.id)}"${c.id===p.campaign?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:''}
    </div>
    <fieldset><legend>Mäsk</legend>
      <div id="mixArea"></div>
      <div id="items"></div>
      <div class="row" style="margin-top:8px"><button type="button" class="btn small" id="eAddItem">+ Lägg till bete</button><button type="button" class="btn small" id="eSaveMix">Spara som blandning</button></div>
    </fieldset>
    <fieldset><legend>Plats</legend>
      <div class="row"><button type="button" class="btn small" id="eGeo">Min position</button>
        <input id="e_search" style="flex:1 1 200px;width:auto" placeholder="Sök sjö eller ort"><button type="button" class="btn small" id="eSearch">Sök</button></div>
      <div class="georesults" id="geoRes"></div>
      <div class="row" style="margin-top:8px"><input id="e_coords" style="flex:1 1 200px;width:auto" placeholder="Klistra in koordinater från bait boat eller GPS"><button type="button" class="btn small" id="eCoords">Använd</button><label class="btn small">GPX-fil<input type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" id="eGpx" hidden></label></div>
      <div class="poswpts" id="eWpts"></div>
      <div class="row" style="margin-top:8px"><label style="flex:1;font-size:14px">Lat<input id="e_lat" inputmode="decimal" value="${p.lat??''}"></label><label style="flex:1;font-size:14px">Lon<input id="e_lon" inputmode="decimal" value="${p.lon??''}"></label></div>
      <div id="map"></div>
      <p class="sub" style="margin:6px 0 0">Klicka i kartan där mäsket hamnade. Zooma in för exakt placering.</p>
    </fieldset>
    <fieldset><legend>Kommentarer</legend><textarea id="e_notes" rows="4" placeholder="Hur mycket fisk/fågel som syns, vind, vad som återstod sedan förra gången…">${esc(p.notes||'')}</textarea></fieldset>
    ${isNew?'':'<div style="margin:24px 0"><button type="button" class="btn" id="eDel" style="color:var(--fly)">Ta bort mäskning</button></div>'}
  </form>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack();
  $('#eForm').onsubmit=e=>{e.preventDefault();saveMask()};
  $('#eSave').onclick=saveMask;
  $('#e_water').onchange=()=>{const w=$('#e_water').value.trim();if($('#e_lat').value)return;const prev=[...masks,...passes].filter(x=>x.water===w&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];if(prev){setPos(prev.lat,prev.lon,true,'auto');if(!$('#e_spot').value)$('#e_spot').value=prev.spot||''}else{const q=wiPos(w);if(q)setPos(q.lat,q.lon,true,'auto')}};
  $('#eGeo').onclick=()=>{if(!navigator.geolocation)return toast('Positionering stöds inte här');navigator.geolocation.getCurrentPosition(g=>setPos(g.coords.latitude,g.coords.longitude,true),()=>toast('Kunde inte hämta position'),{enableHighAccuracy:true,timeout:10000})};
  $('#eSearch').onclick=geoSearch;$('#e_search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();geoSearch()}};
  ['e_lat','e_lon'].forEach(i=>$('#'+i).onchange=()=>{const a=num($('#e_lat').value),b=num($('#e_lon').value);if(a!=null&&b!=null)setPos(a,b,true)});
  $('#eAddItem').onclick=()=>{maskCollect();const lastU=p.items[p.items.length-1]?.unit||'kg';p.items.push({id:uid(),bait:'',amount:null,unit:lastU});renderItems();const r=document.querySelectorAll('.itemrow');r[r.length-1]?.querySelector('input')?.focus()};
  $('#ePhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';$('#gpStatus').textContent='Läser in bilder…';
    for(const f of files){const info=await exifInfo(f);if(info)E.hints.push(info);await addBlob(await shrink(f),info)}
    $('#gpStatus').textContent=`${files.length} bild${files.length>1?'er':''} tillagd${files.length>1?'a':''}.`;renderPhotos();showHint()};
  $('#eGPhotos').onclick=pickGooglePhotos;
  if(!isNew)$('#eDel').onclick=async()=>{const b=$('#eDel');if(b.dataset.sure){await removePass(p.id);closeSheets();render();toast('Mäskningen togs bort');autoSync()}else{b.dataset.sure=1;b.textContent='Tryck igen för att ta bort'}};
  const drawMix=()=>{$('#mixArea').innerHTML=mixChips()+(getMixes().length?`<p class="sub" style="margin:0 0 6px">Tryck på en blandning för att fylla i mäsket. Håll in eller dubbelklicka för att ta bort den.</p>`:'');
    $('#mixArea').querySelectorAll('[data-mix]').forEach(b=>{b.onclick=()=>{const m=getMixes().find(x=>x.id===b.dataset.mix);if(m){maskCollect();p.items=itemsCopy(m.items);renderItems();toast(m.name+' ifylld')}};
      const rm=async()=>{const m=getMixes().find(x=>x.id===b.dataset.mix);if(m&&confirm(`Ta bort blandningen ${m.name}?`)){await saveMixes(getMixes().filter(x=>x.id!==m.id));drawMix()}};b.ondblclick=rm;b.oncontextmenu=e=>{e.preventDefault();rm()}})};
  drawMix();
  $('#eSaveMix').onclick=async()=>{maskCollect();const items=p.items.filter(i=>i.bait||i.amount!=null);if(!items.length){toast('Fyll i mäsket först');return}
    const name=(prompt('Namn på blandningen, t.ex. "Höstmix"')||'').trim();if(!name)return;const ms=getMixes().filter(x=>normS(x.name)!==normS(name));
    ms.push({id:uid(),name,items:items.map(i=>({bait:i.bait,amount:i.amount,unit:i.unit}))});await saveMixes(ms);drawMix();toast(`Blandningen ${name} sparades`)};
  $('#eCoords').onclick=()=>{const r=parseCoords($('#e_coords').value);if(!r){toast('Kunde inte läsa koordinaterna');return}setPos(+r.lat.toFixed(6),+r.lon.toFixed(6),true)};
  $('#eGpx').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const w=parseGpx(await f.text());if(!w.length){toast('Hittade inga punkter i filen');return}
    $('#eWpts').innerHTML=w.slice(0,30).map((x,i)=>`<button type="button" class="btn small" data-ewpt="${i}">${esc(x.name||'Punkt '+(i+1))}</button>`).join('');
    $('#eWpts').querySelectorAll('[data-ewpt]').forEach(b=>b.onclick=()=>{const x=w[+b.dataset.ewpt];setPos(+x.lat.toFixed(6),+x.lon.toFixed(6),true)})};
  {const fm=()=>{const w=$('#e_water').value.trim(),cnt=new Map();for(const x of [...passes.flatMap(q=>q.water===w?(q.catches||[]):[]),...masks.filter(m=>m.water===w)])if(x.mark)cnt.set(x.mark,(cnt.get(x.mark)||0)+1);$('#markList').innerHTML=[...cnt.keys()].map(k=>`<option value="${esc(k)}">`).join('')};$('#e_water').addEventListener('change',fm);fm()}
  renderItems();renderPhotos();initMap();
  {const fill=()=>{$('#swimList').innerHTML=swimNames($('#e_water').value.trim()).map(x=>`<option>${esc(x)}</option>`).join('')};$('#e_water').addEventListener('change',fill);$('#e_spot').addEventListener('focus',()=>setTimeout(fill,0));fill()}
  if(p.lat==null&&p.water)$('#e_water').onchange();
}
function maskCollect(){
  const p=E.p,v=id=>$('#'+id).value.trim();
  Object.assign(p,{water:v('e_water'),spot:v('e_spot'),date:v('e_date'),time:v('e_start'),method:v('e_method'),distance:v('e_dist'),depth:num(v('e_depth')),notes:$('#e_notes').value,lat:num(v('e_lat')),lon:num(v('e_lon'))});
  {const wr=num(v('e_mwraps'));if(wr!=null){p.wrapFt=p.wraps!=null&&p.wrapFt?p.wrapFt:prefs.wrapFt;p.wraps=wr}else{delete p.wraps;delete p.wrapFt}
   const mk=v('e_mmark');if(mk)p.mark=mk;else delete p.mark;
   const ce=$('#e_camp');if(ce){if(ce.value)p.campaign=ce.value;else delete p.campaign}}
  document.querySelectorAll('.itemrow').forEach(r=>{const it=p.items.find(x=>x.id===r.dataset.id);if(!it)return;it.bait=r.querySelector('[data-k=bait]').value.trim();it.amount=num(r.querySelector('[data-k=amount]').value);it.unit=r.querySelector('[data-k=unit]').value});
}
function renderItems(){
  const el=$('#items');
  el.innerHTML=E.p.items.map(it=>`<div class="itemrow" data-id="${esc(it.id)}">
    <label>Bete<input data-k="bait" list="baitList" value="${esc(it.bait||'')}" placeholder="t.ex. Tigernötter"></label>
    <label>Mängd<input data-k="amount" inputmode="decimal" value="${it.amount??''}"></label>
    <label>Enhet<select data-k="unit">${UNITS.map(u=>`<option${u===it.unit?' selected':''}>${u}</option>`).join('')}</select></label>
    <button type="button" class="btn small" data-rm aria-label="Ta bort bete">✕</button></div>`).join('')||'<p class="sub" style="margin:0">Inget bete tillagt.</p>';
  el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{maskCollect();E.p.items=E.p.items.filter(i=>i.id!==b.closest('.itemrow').dataset.id);renderItems()});
}
async function saveMask(){
  maskCollect();const p=E.p;
  if(!p.water){toast('Ange vattendrag');$('#e_water').focus();return}
  if(!p.date){toast('Ange datum');return}
  p.items=p.items.filter(i=>i.bait||i.amount!=null);
  p.kind='mask';
  const used=new Set(p.photos);
  for(const [id,blob] of E.newBlobs)if(used.has(id))await put('photos',{id,blob});
  const old=all.find(x=>x.id===p.id);
  if(old)for(const id of photoIds(old))if(!used.has(id))await del('photos',id);
  p.updatedAt=new Date().toISOString();p.createdAt=p.createdAt||p.updatedAt;
  await put('passes',p);
  all=all.filter(x=>x.id!==p.id).concat(p);refresh();
  ui.mWater=ui.mWater&&ui.mWater!==p.water?'':ui.mWater;
  if(E.fmSkip){fmDoSkip(E.fmSkip);E.fmSkip.done=true}
  closeSheets();setTab('mask');toast('Mäskningen sparades');autoSync();
}

/* ---------- detail view ---------- */
function openView(id,back,hl){
  navPush({t:'view',id,hl:hl||null});
  const p=passes.find(x=>x.id===id);if(!p)return;
  const sh=$('#viewSheet');const w=p.weather;const d=new Date(p.date+'T12:00:00');
  const cs=p.catches||[];const allPhotos=photoIds(p);
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button><button class="btn" id="vEdit">Redigera</button></div></div>
  <div class="wrap">
    <h2 style="font-size:clamp(32px,5vw,44px);margin-top:18px">${esc(p.water||'Okänt vatten')}${passSpots(p).length?` <span style="font-weight:600;color:var(--mute)">· ${esc(spotsTxt(p))}</span>`:''}</h2>
    ${(p.moves||[]).some(m=>m.spot)?`<p class="sub mvview">📍 ${esc(p.spot||'Utan swim')}${p.start?' från '+esc(p.start):''}${p.moves.filter(m=>m.spot).map(m=>` → ${esc(m.spot)}${m.time?' från '+(m.date&&m.date!==p.date?esc(dayLbl(m.date))+' ':'')+esc(m.time):''}`).join('')}</p>`:''}
    <p class="meta" style="font-size:16px">${d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${p.start?' · '+esc(p.start)+(p.end?'–'+esc(p.end):''):''}${p.dateEnd&&p.dateEnd>p.date?' till '+new Date(p.dateEnd+'T12:00:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'}):''}${p.target?' · Mål: '+esc(p.target):''}${p.method?' · '+esc(p.method):''}${p.company?' · Med '+esc(p.company):''}${p.lat!=null?` · <a href="https://www.openstreetmap.org/?mlat=${+p.lat}&mlon=${+p.lon}#map=14/${+p.lat}/${+p.lon}" target="_blank" rel="noopener">karta</a>`:''}</p>
    <div class="two">
      <div>
        <h3 style="font-size:24px">Fångst</h3>
        ${cs.length?`<div class="scroll"><table><thead><tr><th>Art</th><th>Längd</th><th>Vikt</th>${cs.some(c=>c.girth!=null)?'<th>Omkrets</th>':''}<th>Tid</th><th>Bete</th>${cs.some(c=>c.wraps!=null||c.pos)?'<th>Plats</th>':''}</tr></thead><tbody>${cs.map(c=>`<tr data-cid="${esc(c.id)}"><td><b>${esc(c.species||'Okänd')}</b>${pbTags(c)}${sfrTag(c)}${sfrCandidate(c)?`<button type="button" class="btn small sfrbtn" data-sfr="${esc(c.id)}">${c.sfr&&c.sfr.sent?'Storfiskanmälan':c.sfr&&c.sfr.skip?'Ska inte anmälas':'🏆 Anmäl till Storfiskregistret'}</button>`:''}${passSpots(p).length>1&&spotOf(p,c)?`<div class="sub">📍 ${esc(spotOf(p,c))}</div>`:''}${c.angler?`<div class="sub">Fångad av ${esc(c.angler)}</div>`:''}${c.rod&&rodName(p,c.rod)?`<div class="sub">🎣 ${esc(rodName(p,c.rod))}${c.rig?' · '+esc(c.rig):''}</div>`:''}${c.indiv?`<button type="button" class="ivtag" data-ivtag="${esc(c.indiv)}">🐟 ${esc(indivName(c.indiv))}</button>`:''}${c.notes?`<div class="sub">${esc(c.notes)}</div>`:''}${c.species?`<button type="button" class="btn small cshare" data-cshare="${esc(c.id)}">📤 Dela som bild</button>`:''}</td><td class="n">${c.length!=null?fmt(c.length)+' cm':'–'}</td><td class="n">${c.weight!=null?fmt(c.weight,3)+' kg':'–'}</td>${cs.some(c=>c.girth!=null)?`<td class="n">${c.girth!=null?fmt(c.girth)+' cm':'–'}</td>`:''}<td class="n">${c.date&&passDays(p).length>1?esc(dayLbl(c.date))+(c.time?'<br>':''):''}${esc(c.time||'')}</td><td>${esc(c.bait||'')}</td>${cs.some(c=>c.wraps!=null||c.pos)?`<td><div class="mkcell">${c.mark?markThumb(findMark(p.water,p.spot,c.mark)):''}<span>${wrapTxt(c)}${c.pos?`${c.wraps!=null?'<br>':''}<span class="sub">📍 ${esc(posInfo(c.pos,p.water,p.spot)||posTxt(c.pos))}</span>`:''}</span></div></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<p class="sub">Blankpass – inga fångster registrerade.</p>'}
        ${p.flow?`<p class="sub" style="margin-top:12px">🌊 Vattenföring passdagen: ${esc(flowTxt(p.flow))}${p.flow.stationName||winfo(p.water)?' · SMHI '+esc(p.flow.stationName||winfo(p.water).stationName):''}</p>`:''}
        ${p.sea?`<p class="sub" style="margin-top:${p.flow?4:12}px">🌊 Under passet: ${esc(seaTxt(p.sea))}${p.sea.lmin!=null&&p.sea.lmax-p.sea.lmin>=3?` (${cmS(p.sea.lmin)} till ${cmS(p.sea.lmax)})`:''} · SMHI ${esc(p.sea.stationName||p.sea.tName||'')}</p>`:''}
        ${rodsViewHtml(p)}
        ${eventsHtml(p)}
        ${(()=>{const mb=masksBefore(p);return mb.length?`<h3 style="font-size:24px;margin-top:20px">Mäskning före passet</h3><p class="sub" style="margin:2px 0 6px">Totalt ${sumTxt(mb)||'–'}</p><div class="mlinks">${mb.map(m=>`<button class="mlink" data-mask="${esc(m.id)}"><b>${esc(m.date.slice(5).replace('-','/'))}${m.time?' '+esc(m.time):''}</b> ${esc(m.spot||'')} <span>${(m.items||[]).map(itemTxt).join(', ')}</span></button>`).join('')}</div>`:''})()}
        ${p.bait?`<h3 style="font-size:24px;margin-top:20px">Bete och rigg</h3><p>${esc(p.bait)}</p>`:''}
        ${p.notes?`<h3 style="font-size:24px;margin-top:20px">Anteckningar</h3><p class="prose">${esc(p.notes)}</p>`:''}
      </div>
      <div><h3 style="font-size:24px">Väder</h3>
        ${p.wxNote||p.waterTemp!=null?`<p style="margin:6px 0">${p.waterTemp!=null?`<b>Vattentemp ${fmt(p.waterTemp)}°</b>${p.wxNote?' · ':''}`:''}${esc(p.wxNote||'')}</p>`:''}
        ${w?wxBox(w,p):`<p class="sub">${p.lat!=null?'Väder är inte hämtat. Öppna Redigera och tryck Hämta väder.':'Lägg till plats för passet så hämtas väder automatiskt.'}</p>`}
        <div id="flowHint"></div><div id="seaHint"></div>
        ${w&&w.pre?preBox(p):w&&p.lat!=null?'<p class="sub" id="preLoading">Hämtar vädret dagarna före…</p>':''}
      </div>
    </div>
    ${allPhotos.length?`<div class="gallery">${allPhotos.map(id=>`<img data-photo="${esc(id)}" alt="Bild från passet">`).join('')}</div>`:''}
  </div>`;
  sh.dataset.pv=id;sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack(back||closeSheets);
  $('#vEdit').onclick=()=>{sh.hidden=true;openEdit(p)};
  sh.querySelectorAll('[data-mask]').forEach(b=>b.onclick=()=>openMaskView(b.dataset.mask));
  sh.querySelectorAll('.gallery img').forEach(i=>i.onclick=()=>{const lb=document.createElement('div');lb.className='lightbox';lb.innerHTML=`<img src="${i.src}" alt="">`;lb.onclick=()=>lb.remove();document.body.append(lb)});
  hydrateImgs(sh);
  const ch=sh.querySelector('.chart');if(ch)drawChart(ch,p);
  if(hl){const row=sh.querySelector(`tr[data-cid="${CSS.escape(hl)}"]`);if(row){row.classList.add('hlrow');setTimeout(()=>row.scrollIntoView({block:'center'}),50)}
    const c=cs.find(x=>x.id===hl),ph=c&&cPhotos(c);if(ph&&ph.length){const g=sh.querySelector('.gallery');if(g){const imgs=[...g.querySelectorAll('img')];const i=imgs.find(im=>im.dataset.photo===ph[0]);if(i)i.classList.add('hlimg')}}}
  bindAudio($('#viewSheet'),p);
  document.querySelectorAll('#viewSheet [data-cshare]').forEach(b=>b.onclick=e=>{e.stopPropagation();openCatchCard(p.id,b.dataset.cshare)});
  document.querySelectorAll('#viewSheet [data-sfr]').forEach(b=>b.onclick=e=>{e.stopPropagation();openSfr(p.id,b.dataset.sfr,()=>{const c=(p.catches||[]).find(x=>x.id===b.dataset.sfr);const td=b.closest('td');td.querySelector('.sfrok')?.remove();if(c&&c.sfr&&c.sfr.sent)b.insertAdjacentHTML('beforebegin',sfrTag(c));b.textContent=c&&c.sfr&&c.sfr.sent?'Storfiskanmälan':c&&c.sfr&&c.sfr.skip?'Ska inte anmälas':'🏆 Anmäl till Storfiskregistret'})});
  document.querySelectorAll('#viewSheet [data-ivtag]').forEach(b=>b.onclick=e=>{e.stopPropagation();openIndView(b.dataset.ivtag)});
  {const q=passes.find(x=>x.id===id);if(q&&!q.pbOnly&&!stationFor(q.water)&&q.mode!=='kust'&&waterType(q.water)!=='kust'&&navigator.onLine!==false)flowHint(q).then(h=>{const el=$('#flowHint');if(h&&el&&sh.dataset.pv===id){el.innerHTML=h;el.querySelector('button').onclick=()=>{closeSheets();openWaterView(q.water);setTimeout(()=>{const b=$('#wvFlowLink');if(b){b.scrollIntoView({block:'center'});b.click()}},300)}}}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&!q.pbOnly&&!seaFor(q.water,q.spot)&&navigator.onLine!==false)seaHint(q).then(h=>{const el=$('#seaHint');if(h&&el&&sh.dataset.pv===id){el.innerHTML=h;el.querySelector('button').onclick=()=>{closeSheets();openWaterView(q.water);setTimeout(()=>{const b=$('#wvSeaLink');if(b){b.scrollIntoView({block:'center'});b.click()}},300)}}}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&!q.sea&&!q.pbOnly&&seaFor(q.water,q.spot)&&navigator.onLine!==false)fillPassSea(q.water).then(n=>{const r=passes.find(x=>x.id===id);if(n&&r&&r.sea&&!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&(!q.flow||!q.flow.pre)&&!q.pbOnly&&stationFor(q.water,q.spot)&&navigator.onLine!==false)fillPassFlow(q.water).then(n=>{const r=passes.find(x=>x.id===id);if(n&&r&&r.flow&&!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&q.weather&&!q.weather.pre&&q.lat!=null&&navigator.onLine!==false&&!q.sample)fetchWeather(q).then(async w=>{q.weather=w;q.updatedAt=new Date().toISOString();await put('passes',q);autoSync();if(!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{const e=$('#preLoading');if(e)e.remove()})}
}
/* Finns en SMHI-station för vattenföring inom 4 km från vattnet är det troligen ett rinnande vatten */
async function flowHint(p){const pos=waterPos(p.water,p.spot);if(!pos)return '';const st=await smhiStationList();
  const near=st.map(s=>({s,d:distM(pos,{lat:s.lat,lon:s.lon})})).sort((a,b)=>a.d-b.d)[0];if(!near||near.d>4000)return '';
  return `<div class="flowhint"><span>💧 SMHI mäter vattenföringen i ${esc(near.s.river?near.s.river[0]+near.s.river.slice(1).toLowerCase():'närheten')} (${esc(near.s.name)}, ${fmt(near.d/1000,1)} km bort). Koppla ${esc(p.water)} till en station så syns flödet här, under passet och dagarna före.</span><button type="button" class="btn small">Koppla</button></div>`}
function wxBox(w,p){
  return `<div class="wxbox"><div class="wxgrid">
    <div><b>${fmt(w.temp,0)}°</b><span>${esc(WMO[w.code]||'')}, ${fmt(w.tmin,0)}–${fmt(w.tmax,0)}°</span></div>
    <div><b>${fmt(w.wind,0)} m/s ${compass(w.dir)}</b><span>byar ${fmt(w.gust,0)} m/s</span></div>
    <div><b>${fmt(w.pressure,0)} hPa</b><span>${w.trend!=null?trendTxt(w.trend)+' ('+(w.trend>0?'+':'')+fmt(w.trend)+' på 3 h)':''}</span></div>
    <div><b>${fmt(w.cloud,0)} %</b><span>molnighet</span></div>
    <div><b>${fmt(w.precip)} mm</b><span>nederbörd</span></div>
    <div><b>${esc(w.sunrise||'–')}/${esc(w.sunset||'–')}</b><span>sol upp/ned</span></div>
    ${p&&p.moon?`<div><b>${p.moon.illum} %</b><span>${esc(p.moon.name)}</span></div>`:''}
    ${p&&p.sea&&p.sea.lvl!=null?`<div class="wxflow"><b>${cmS(p.sea.lvl)}</b><span>vattenstånd${p.sea.cls?', '+p.sea.cls:''}${p.sea.tr?', '+p.sea.tr:''}</span></div>`:''}
    ${p&&p.sea&&p.sea.temp!=null?`<div class="wxflow"><b>${fmt(p.sea.temp,1)}°</b><span>i havet</span></div>`:''}
    ${p&&p.flow?`<div class="wxflow"><b>${fmt(p.flow.q,p.flow.q<10?2:1)} m³/s</b><span>vattenföring${p.flow.cls?', '+p.flow.cls+(p.flow.pct!=null?' ('+p.flow.pct+' %)':''):''}${p.flow.tr?', '+p.flow.tr:''}</span></div>`:''}
  </div>
  ${w.series?`<div class="chart"></div><div class="leg"><span><i style="background:var(--lake2)"></i>Lufttryck</span><span><i style="background:var(--fly)"></i>Temperatur</span><span><i style="background:var(--card);height:10px;border:1px solid var(--line)"></i>Passet</span></div>`:''}
  <p class="sub" style="margin:8px 0 0">${w.series&&w.series.approx?'Tid saknas: '+(p.dateEnd&&p.dateEnd>p.date?'räknat 16:00 första dagen till 10:00 sista':'räknat 08–16')+'. ':''}${esc(w.source||'')}${w.fetchedAt?' · hämtat '+esc(w.fetchedAt.slice(0,10)):''}</p></div>`;
}
function drawChart(box,p){
  const s=p.weather.series;
  const draw=()=>{
    const W=box.clientWidth,H=box.clientHeight,ml=36,mr=36,mt=12,mb=24;
    if(W<80||H<60)return;
    const n=s.time.length-1||1,x=i=>ml+i*(W-ml-mr)/n;
    const sc=arr=>{const a=arr.filter(v=>v!=null);let lo=Math.min(...a),hi=Math.max(...a);if(hi-lo<2){lo-=1;hi+=1}return v=>mt+(1-(v-lo)/(hi-lo))*(H-mt-mb)};
    const yp=sc(s.pressure),yt=sc(s.temp);
    const line=(arr,y)=>arr.map((v,i)=>v==null?'':(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
    const step=Math.max(1,Math.ceil(n/(W<520?4:8)/(n>30?6:1))*(n>30?6:1));
    const multi=s.time[0].slice(0,10)!==s.time[n].slice(0,10);
    let ticks='';for(let i=0;i<=n;i+=step){const t=s.time[i];ticks+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${multi&&t.slice(11,13)==='00'?esc(+t.slice(8,10)+'/'+ +t.slice(5,7)):esc(t.slice(11,16))}</text>`}
    const cats=(p.catches||[]).filter(c=>c.time).map(c=>{const i=catchIdx(s,c);return i>=0?`<circle cx="${x(i)}" cy="${H-mb-4}" r="5" fill="var(--fly)"><title>${esc(c.species||'')} ${esc(c.time)}</title></circle>`:''}).join('');
    box.innerHTML=`<svg role="img" aria-label="Lufttryck och temperatur över passet">
      <rect x="${x(s.from)}" y="${mt}" width="${Math.max(3,x(s.to)-x(s.from))}" height="${H-mt-mb}" fill="var(--card)" stroke="var(--line)"/>
      <path d="${line(s.pressure,yp)}" fill="none" stroke="var(--lake2)" stroke-width="2.5"/>
      <path d="${line(s.temp,yt)}" fill="none" stroke="var(--fly)" stroke-width="2" stroke-dasharray="5 4"/>
      ${cats}${ticks}
      <text x="4" y="${yp(s.pressure[0])+4}">${fmt(s.pressure[0],0)}</text>
      <text x="${W-4}" y="${yt(s.temp[n])+4}" text-anchor="end">${fmt(s.temp[n],0)}°</text></svg>`;
  };
  draw();const ro=new ResizeObserver(draw);ro.observe(box);
}
function closeSheets(){const fm=E&&E.fromFm;if(fm)setTimeout(openFindMissing,350);if(E&&E.fromChk)setTimeout(()=>{if(checkItems().length)openCheck()},350);if(E&&E.passDraft)dropDraft();$('#viewSheet').dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}$('#viewSheet').hidden=true;$('#editSheet').hidden=true;document.body.style.overflow='';if(map){rmMap(map);map=null;marker=null}E=null}

/* ---------- editor ---------- */
let E=null,map=null,marker=null;
/* Ett fält kan skicka change/input efter att formuläret stängts (bakåt i mobilen medan fältet var ändrat). Då finns inget E, så händelsen stoppas här. */
for(const ty of ['change','input'])$('#editSheet').addEventListener(ty,e=>{if(!E)e.stopPropagation()},true);
/* Utkast: passformuläret sparas löpande i localStorage (fd_draft) så att inget försvinner om sidan laddas om,
   t.ex. när telefonen stänger appen i bakgrunden eller en ny version laddas. Nya bilder sparas direkt i IndexedDB. */
let draftT=null;
function draftSoon(){clearTimeout(draftT);draftT=setTimeout(()=>{saveDraft().catch(()=>{})},500)}
async function saveDraft(){if(!E||!E.passDraft||$('#editSheet').hidden)return;
  try{collect()}catch{return}
  for(const [id,blob] of E.newBlobs)if(!E.passDraft.blobIds.includes(id)){await put('photos',{id,blob});E.passDraft.blobIds.push(id)}
  ls.set('fd_draft',JSON.stringify({p:E.p,isNew:E.passDraft.isNew,blobIds:E.passDraft.blobIds,at:new Date().toISOString()}))}
function readDraft(){try{const d=JSON.parse(ls.get('fd_draft')||'null');if(!d||!d.p||Date.now()-Date.parse(d.at)>14*864e5)return null;return d}catch{return null}}
function clearDraft(){clearTimeout(draftT);ls.del('fd_draft');if(E&&E.passDraft)E.passDraft.blobIds=[]}
/* Formuläret stängs utan att sparas: ta bort utkastet och bilder som bara fanns i utkastet. */
function dropDraft(){clearTimeout(draftT);const ids=E.passDraft.blobIds||[],saved=all.find(x=>x.id===E.p.id);const used=new Set(saved?blobIds(saved):[]);
  for(const id of ids)if(!used.has(id))del('photos',id).catch(()=>{});ls.del('fd_draft')}
/* Något pågår (formulär, live-läge eller dialog) – då ska ingen ruta om nyheter dyka upp. */
const busy=()=>!$('#editSheet').hidden||!$('#liveSheet').hidden||[...document.querySelectorAll('dialog')].some(d=>d.open);
function openEdit(src,opt={}){
  navPush({t:'edit'});
  const isNew=opt.isNew??!src;
  const last=passes.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
  E={p:src?structuredClone(src):{id:uid(),date:todayStr(),start:'',end:'',water:'',spot:'',lat:null,lon:null,method:last?.method||'',notes:'',photos:[],catches:[]},newBlobs:new Map(),hints:[]};
  delete E.p.sample;E.passDraft={isNew,blobIds:opt.blobIds||[]};
  const p=E.p,sh=$('#editSheet');
  const fresh=isNew&&!src,simple=!advForm(),A=v=>fresh||v==null||v===''?' adv':'';E.cMore=new Set();
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>Avbryt</button><h2>${isNew?'Nytt pass':'Redigera pass'}</h2><button class="btn primary" id="eSave">Spara</button></div></div>
  <form class="wrap${simple?' simple':' allf'}" id="eForm" autocomplete="off" data-ft="${esc(p.mode||'land')}">
    <fieldset style="border-style:dashed"><legend>Bilder</legend>
      <div class="row"><label class="btn small">Ladda upp bilder<input type="file" id="ePhotos" accept="image/*" multiple hidden></label>
      <button type="button" class="btn small" id="eGPhotos" ${clientId()?'':'hidden'}>Från Google Foto</button><span class="sub" id="gpStatus">Börja gärna här: bildens datum, tid och plats kan fylla i passet åt dig.</span></div>
      <div id="photoHint"></div>
      <div class="photos" id="photoList"></div>
    </fieldset>
    <div class="form">
      <div class="w2 ftype"><span class="flbl">Fisketyp</span><div class="seg" role="radiogroup" aria-label="Fisketyp">${Object.entries(MODES).map(([k,t])=>`<button type="button" data-ft="${k}" aria-pressed="${(p.mode||'')===k}" title="${t}">${MODES_SHORT[k]}</button>`).join('')}</div></div>
      <label class="w2">Vattendrag<input id="e_water" list="waterList" required value="${esc(p.water)}" placeholder="t.ex. Mörrumsån"></label>
      <label class="w2">Swim<input id="e_spot" list="swimList" value="${esc(p.spot)}" placeholder="t.ex. Udden">
        <span class="swimtools"><span class="sub" id="swimInfo"></span><label class="btn small">Bilder på swimmet<input type="file" id="eSwimPhotos" accept="image/*" multiple hidden></label></span>
        <span class="photos" id="swimPhotoList"></span></label>
      <div class="w2 moves" id="eMoves"></div>
      <label>Datum<input id="e_date" type="date" required value="${esc(p.date)}"></label>
      <label>Start<input id="e_start" type="time" value="${esc(p.start)}"></label>
      <label class="x${A(p.dateEnd)}" title="Fyll i om passet pågick flera dygn">Slutdatum<input id="e_dateEnd" type="date" value="${esc(p.dateEnd||p.date||'')}"></label>
      <label>Slut<input id="e_end" type="time" value="${esc(p.end)}"></label>
      <label class="x${A(p.target)}">Målart<input id="e_target" list="speciesList" value="${esc(p.target||'')}"></label>
      <label class="x${A(p.method)}">Metod<input id="e_method" list="methodList" value="${esc(p.method)}"></label>
      <label class="w2${A(p.company)}">Sällskap${peopleBox('e_company','Vilka fiskade du med?')}</label>
    </div>
    <div class="moreline"><button type="button" class="btn small" id="eMore">Mer om passet</button><span class="sub" id="eMoreTxt"></span></div>
    <fieldset id="ePlace"${simple&&p.lat!=null&&!fresh?' class="collapsed"':''}><legend>Plats</legend>
      <div class="poscompact"><span id="ePlaceTxt">📍 ${esc(p.spot||p.water||'')} ${p.lat!=null?`(${fmt(p.lat,5)}, ${fmt(p.lon,5)})`:''}</span><button type="button" class="btn small" id="ePlaceEdit">Ändra plats</button></div>
      <div class="row"><button type="button" class="btn small" id="eGeo">Min position</button>
        <input id="e_search" style="flex:1 1 200px;width:auto" placeholder="Sök sjö, å eller ort"><button type="button" class="btn small" id="eSearch">Sök</button></div>
      <div class="georesults" id="geoRes"></div>
      <div class="row" style="margin-top:8px"><label style="flex:1;font-size:14px">Lat<input id="e_lat" inputmode="decimal" value="${p.lat??''}"></label><label style="flex:1;font-size:14px">Lon<input id="e_lon" inputmode="decimal" value="${p.lon??''}"></label></div>
      <div id="map"></div>
      <p class="sub" style="margin:6px 0 0">Klicka i kartan för att markera exakt plats. Vattendrag och swims du använt förut fyller i sin senaste position.</p>
      <label class="acheck" id="swimPosRow" style="margin-top:8px" hidden><input type="checkbox" id="e_swimpos"> <span id="swimPosTxt">Spara positionen på swimmet</span></label>
    </fieldset>
    <fieldset><legend>Väder</legend>
      <div class="row"><button type="button" class="btn small" id="eWx">Hämta väder för passet</button><span class="sub" id="wxStatus">Hämtas automatiskt vid sparning, även för datum långt bakåt i tiden.</span></div>
      <div class="row" style="margin-top:10px"><label class="x${A(p.waterTemp)}" style="flex:0 0 9em;font-size:14px;font-weight:600;display:flex;flex-direction:column;gap:4px">Vattentemp °C<input id="e_wtemp" inputmode="decimal" value="${p.waterTemp??''}"></label>
        <label class="x${A(p.wxNote)}" style="flex:1 1 240px;font-size:14px;font-weight:600;display:flex;flex-direction:column;gap:4px">Egen väderanteckning<input id="e_wxnote" value="${esc(p.wxNote||'')}" placeholder="t.ex. Pålandsvind, kallfront på väg in"></label></div>
      <div id="wxOut">${p.weather?wxBox(p.weather,p):''}</div>
    </fieldset>
    <fieldset class="x${(p.rods||[]).length&&!fresh?'':' adv'}"><legend>Spön</legend><div id="rodsBox"></div></fieldset>
    <fieldset><legend>Fångst</legend>
      <div id="catches"></div>
      <button type="button" class="btn small" id="eAddCatch" style="margin-top:10px">+ Lägg till fisk</button>
      <div id="lostList"></div>
      <button type="button" class="btn small" id="eAddLost" style="margin-top:10px">+ Tappad fisk</button>
      ${seenOn(p)?'<div id="seenList"></div><button type="button" class="btn small" id="eAddSeen" style="margin-top:10px">+ Sedd fisk</button>':''}
    </fieldset>
    <fieldset><legend>Anteckningar</legend><textarea id="e_notes" rows="5" placeholder="Vattenstånd, vattenfärg, vad som hände…">${esc(p.notes)}</textarea></fieldset>
    ${isNew?'':'<div style="margin:24px 0"><button type="button" class="btn" id="eDel" style="color:var(--fly)">Ta bort pass</button></div>'}
  </form>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack();
  bindPeople('e_company',p.company);
  $('#eForm').onsubmit=e=>{e.preventDefault();save()};
  $('#eSave').onclick=save;
  /* Slutdatum utgår från startdatumet: samma dag tills man ändrar (sparas bara om det är senare) */
  {let d0=$('#e_date').value;const de=$('#e_dateEnd'),sync=()=>{const d=$('#e_date').value;if(d&&(!de.value||de.value<=d0||de.value<d))de.value=d;d0=d};
    $('#e_date').addEventListener('change',sync);['pointerdown','focus'].forEach(t=>de.addEventListener(t,()=>{const d=$('#e_date').value;if(d&&(!de.value||de.value<d))de.value=d}))}
  ['e_date','e_dateEnd'].forEach(i=>$('#'+i).addEventListener('change',()=>{collect();renderCatches();renderLost();renderSeen()}));
  $('#e_water').onchange=()=>{const pv=passes.filter(x=>x.water===$('#e_water').value.trim()).sort((a,b)=>b.date.localeCompare(a.date))[0];if(pv&&!$('#e_target').value)$('#e_target').value=pv.target||'';const w=$('#e_water').value.trim();if($('#e_lat').value)return;const prev=passes.filter(x=>x.water===w&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];if(prev){setPos(prev.lat,prev.lon,true,'auto');if(!$('#e_spot').value)$('#e_spot').value=prev.spot||''}else{const q=wiPos(w);if(q)setPos(q.lat,q.lon,true,'auto')}};
  $('#eGeo').onclick=()=>{if(!navigator.geolocation)return toast('Positionering stöds inte här');navigator.geolocation.getCurrentPosition(g=>setPos(g.coords.latitude,g.coords.longitude,true),()=>toast('Kunde inte hämta position'),{enableHighAccuracy:true,timeout:10000})};
  $('#eSearch').onclick=geoSearch;$('#e_search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();geoSearch()}};
  ['e_lat','e_lon'].forEach(i=>$('#'+i).onchange=()=>{const a=num($('#e_lat').value),b=num($('#e_lon').value);if(a!=null&&b!=null)setPos(a,b,true)});
  $('#eWx').onclick=()=>doWeather(true);
  $('#eMore').onclick=()=>{$('#eForm').classList.add('more');setTimeout(()=>map&&map.invalidateSize(),50)};
  $('#ePlaceEdit').onclick=()=>{$('#ePlace').classList.remove('collapsed');setTimeout(()=>{if(map){map.invalidateSize();if(E.p.lat!=null)map.setView([E.p.lat,E.p.lon],Math.max(map.getZoom?.()||0,13))}},60)};
  const moreTxt=()=>{const el=$('#eMoreTxt');if(!el||!E)return;const v=i=>($('#'+i)?.value||'').trim();
    const parts=[v('e_target')&&['e_target','Målart '+v('e_target')],v('e_method')&&['e_method',v('e_method')],peopleVal('e_company')&&['e_company','Med '+peopleVal('e_company')],(E.p.rods||[]).length&&['',`${E.p.rods.length} ${E.p.rods.length===1?'spö':'spön'}`]].filter(Boolean);
    const key=JSON.stringify(parts);if(el.dataset.key===key)return;el.dataset.key=key;
    el.innerHTML=parts.map(([id,t])=>id?`<button type="button" class="mfocus" data-mfocus="${id}" title="Ändra">${esc(t)}</button>`:esc(t)).join(' · ')};
  $('#eMoreTxt').onclick=e=>{const b=e.target.closest('[data-mfocus]');if(!b)return;$('#eMore').onclick();const i=$('#'+b.dataset.mfocus);if(i){i.focus();i.select?.()}};
  E.moreTxt=moreTxt;['input','change'].forEach(ev=>sh.addEventListener(ev,()=>setTimeout(moreTxt,0)));
  ['e_method','e_target'].forEach(i=>$('#'+i).addEventListener('input',()=>{$('#'+i).dataset.user='1'}));
  if(fresh)$('#e_water').addEventListener('change',()=>{const w=$('#e_water').value.trim();
    const pv=passes.filter(x=>!x.sample&&!x.live&&normS(x.water)===normS(w)).sort((a,b)=>b.date.localeCompare(a.date))[0];
    if(pv&&pv.method&&!$('#e_method').dataset.user)$('#e_method').value=pv.method;
    if(pv&&pv.target&&!$('#e_target').dataset.user)$('#e_target').value=pv.target;
    if(!advForm()&&!(E.p.rods||[]).length){const L=lastRods(w,$('#e_spot').value.trim());if(L&&L.rods.length){collect();E.p.rods=L.rods;if(!E.ftUser&&L.mode)setFtype(L.mode);renderRodsForm();renderCatches()}}
    moreTxt()});
  sh.querySelectorAll('.ftype [data-ft]').forEach(b=>b.onclick=()=>{E.ftUser=true;setFtype(b.dataset.ft)});
  fillWaterListF(p.mode||'',$('#e_water'));
  if(isNew&&!src)$('#e_water').addEventListener('change',()=>{if(!E.ftUser)setFtype(suggestMode($('#e_water').value.trim()))});
  E.swimBlobs=new Map();E.swimNew=[];
  const swimUI=()=>{const w=$('#e_water').value.trim(),n=$('#e_spot').value.trim();
    $('#swimList').innerHTML=swimNames(w).map(x=>`<option>${esc(x)}</option>`).join('');
    const rec=n?findSwim(w,n):null;
    $('#swimInfo').textContent=!n?'':rec&&rec.lat!=null?'Utmarkerat på kartan':rec||swimNames(w).some(x=>normS(x)===normS(n))?'Inte utmarkerat än':'Nytt swim';
    $('#swimPosRow').hidden=!n||!!(rec&&rec.area&&rec.area.length>2);
    $('#swimPosTxt').textContent=`Spara positionen på swimmet ${n}`+(rec&&rec.lat!=null?' (ersätter den gamla)':'');
    if(!$('#e_swimpos').dataset.user)$('#e_swimpos').checked=!!n&&!(rec&&rec.lat!=null)&&!!E.posTouched;
    const el=$('#swimPhotoList');el.innerHTML=[...(rec?.photos||[]),...E.swimNew].map(id=>`<span class="cph"><img data-photo="${esc(id)}" alt="">${E.swimNew.includes(id)?`<button type="button" data-swrm="${esc(id)}" aria-label="Ta bort bild">✕</button>`:''}</span>`).join('');
    el.querySelectorAll('[data-swrm]').forEach(b=>b.onclick=()=>{E.swimNew=E.swimNew.filter(x=>x!==b.dataset.swrm);swimUI()});hydrateImgs(el)};
  E.swimUI=swimUI;
  $('#e_spot').addEventListener('change',()=>{const rec=findSwim($('#e_water').value.trim(),$('#e_spot').value.trim());if(rec&&rec.lat!=null&&(!$('#e_lat').value||!E.posTouched))setPos(rec.lat,rec.lon,true,'auto');swimUI()});
  $('#e_spot').addEventListener('input',swimUI);$('#e_water').addEventListener('change',swimUI);
  $('#e_swimpos').onchange=e=>{e.target.dataset.user=1};
  $('#eSwimPhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!$('#e_spot').value.trim()){toast('Skriv swimmets namn först');return}
    for(const f of files){const b=await shrink(f);const id=uid();E.swimBlobs.set(id,b);urlCache.set(id,URL.createObjectURL(b));E.swimNew.push(id)}swimUI()};
  setTimeout(swimUI,0);
  $('#eAddCatch').onclick=()=>{collect();const prevC=E.p.catches[E.p.catches.length-1];
    const lastBait=prevC?.bait||(passes.filter(x=>!x.sample&&normS(x.water)===normS(E.p.water)).sort((a,b)=>b.date.localeCompare(a.date)).flatMap(x=>(x.catches||[]).map(c=>c.bait)).find(Boolean))||'';
    const oneRod=(E.p.rods||[]).length===1?curSet(E.p.rods[0]).bait:'';
    E.p.catches.push({id:uid(),species:E.p.target||prevC?.species||'',count:1,length:null,weight:null,time:E.p.date===todayStr()?hhmm():'',bait:oneRod||lastBait});renderCatches();const rows=document.querySelectorAll('.catchrow');rows[rows.length-1]?.querySelector('input')?.focus()};
  $('#eAddLost').onclick=()=>{collect();const days=passDays(E.p),one=(E.p.rods||[]).length===1?E.p.rods[0]:null;
    const e={id:uid(),type:'lost',date:E.p.date===todayStr()||days.length<2?E.p.date:'',time:E.p.date===todayStr()?hhmm():''};
    if(one){const s=setAt(one,E.p,e.date,e.time);if(s.bait)e.bait=s.bait}
    E.p.events=[...(E.p.events||[]),e];renderLost();renderSeen();const rows=document.querySelectorAll('.lostrow');rows[rows.length-1]?.querySelector('[data-l=time]')?.focus()};
  if($('#eAddSeen'))$('#eAddSeen').onclick=()=>{collect();const days=passDays(E.p);
    const e={id:uid(),type:'seen',date:E.p.date===todayStr()||days.length<2?E.p.date:'',time:E.p.date===todayStr()?hhmm():''};
    if((E.p.rods||[]).length===1){const s=setAt(E.p.rods[0],E.p,e.date,e.time);if(s.bait)e.bait=s.bait}
    E.p.events=[...(E.p.events||[]),e];renderSeen();const rows=document.querySelectorAll('.seenrow');rows[rows.length-1]?.querySelector('[data-s=time]')?.focus()};
  $('#ePhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';$('#gpStatus').textContent='Läser in bilder…';
    for(const f of files){const info=await exifInfo(f);if(info)E.hints.push(info);await addBlob(await shrink(f),info)}
    $('#gpStatus').textContent=`${files.length} bild${files.length>1?'er':''} tillagd${files.length>1?'a':''}.`;renderPhotos();showHint()};
  $('#eGPhotos').onclick=pickGooglePhotos;
  if(!isNew)$('#eDel').onclick=async()=>{const b=$('#eDel');if(b.dataset.sure){await removePass(p.id);closeSheets();render();toast('Passet togs bort');autoSync()}else{b.dataset.sure=1;b.textContent='Tryck igen för att ta bort'}};
  renderRodsForm();renderMoves();renderCatches();renderLost();renderSeen();renderPhotos();initMap();
  $('#e_spot').addEventListener('change',()=>{collect();renderMoves();renderCatches();renderLost();renderSeen()});
  ['input','change','click'].forEach(t=>sh.addEventListener(t,draftSoon));
  ['e_spot','e_water'].forEach(i=>$('#'+i).addEventListener('change',()=>rodsLastBtn()));
  const ch=sh.querySelector('.chart');if(ch&&p.weather)drawChart(ch,p);
}
/* Bildens tid och plats (EXIF eller Google Foto) sparas med passet i p.phInfo[id], så att den finns kvar när bilden kopplas till en fisk senare */
function phSet(id,h){if(!E||!h||!h.date)return;(E.p.phInfo||(E.p.phInfo={}))[id]={date:h.date,...(h.lat!=null?{lat:h.lat,lon:h.lon}:{})}}
const phGet=id=>E&&E.p.phInfo&&E.p.phInfo[id];
/* Fyller i dag, tid och plats på en fisk från bilden, bara det som saknas */
function phFill(c,id){const h=phGet(id);if(!h)return false;const [d,tm]=h.date.split(' ');let ch=false;
  if(!c.time&&tm){c.time=tm;ch=true}if(!c.date&&d&&passDays(E.p).length>1&&passDays(E.p).includes(d)){c.date=d;ch=true}
  if(!c.pos&&h.lat!=null&&gpsMode(E.p)){c.pos={lat:h.lat,lon:h.lon};ch=true}return ch}
async function addBlob(b,h){const id=uid();E.newBlobs.set(id,b);urlCache.set(id,URL.createObjectURL(b));E.p.photos.push(id);phSet(id,h)}
function showHint(){
  if(!E)return;(E.collect||collect)();
  const el=$('#photoHint');const p=E.p;
  const dates=E.hints.map(h=>h.date).filter(Boolean).sort();
  const gps=E.hints.find(h=>h.lat!=null);
  const parts=[];
  if(dates.length){const [d,t]=dates[0].split(' '),tl=dates[dates.length-1].split(' ')[1];
    if(d!==p.date||!(p.start||p.time))parts.push(`<button type="button" class="btn small" id="hDate">Använd ${esc(d)} kl ${esc(t)}${dates.length>1&&tl!==t?'–'+esc(tl):''}</button>`)}
  if(gps&&(p.lat==null||Math.abs(p.lat-gps.lat)+Math.abs(p.lon-gps.lon)>.005))parts.push('<button type="button" class="btn small" id="hPos">Använd bildens position</button>');
  el.innerHTML=parts.length?`<div class="hint"><span>Från bilderna:</span>${parts.join('')}</div>`:'';
  const hd=$('#hDate');if(hd)hd.onclick=()=>{const [d,t]=dates[0].split(' ');$('#e_date').value=d;if(!$('#e_start').value)$('#e_start').value=t;const tl=dates[dates.length-1].split(' ')[1];const ee=$('#e_end');if(ee&&!ee.value&&tl>t)ee.value=tl;showHint()};
  const hp=$('#hPos');if(hp)hp.onclick=()=>{setPos(gps.lat,gps.lon,true);showHint()};
}
/* Bakgrundskarta: satellit (Esri World Imagery) som standard, vanlig karta (OpenStreetMap) som alternativ */
/* Leaflet kastar fel om kartan tas bort mitt i en zoomanimation. */
function rmMap(m){try{m.stop?.();m.remove();m._animatingZoom=false}catch{}}
function addBase(m){
  const esri='https://server.arcgisonline.com/ArcGIS/rest/services/';
  const sat=L.layerGroup([
    L.tileLayer(esri+'World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19,attribution:'Bilder © Esri, Maxar, Earthstar Geographics'}),
    L.tileLayer(esri+'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19})]);
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19,attribution:'© OpenStreetMap'});
  (ls.get('fd_map')==='osm'?osm:sat).addTo(m);
  L.control.layers({'Satellit':sat,'Karta':osm},null,{position:'topright'}).addTo(m);
  m.on('baselayerchange',e=>ls.set('fd_map',e.name==='Karta'?'osm':'sat'));
}
function initMap(){
  if(!window.L){$('#map').hidden=true;return}
  const p=E.p;const c=p.lat!=null?[p.lat,p.lon]:[62.5,16];
  map=L.map('map').setView(c,p.lat!=null?13:4);
  addBase(map);
  if(p.lat!=null)marker=L.marker(c).addTo(map);
  map.on('click',e=>setPos(e.latlng.lat,e.latlng.lng,false));
  const known=knownPlaces();
  const pick=x=>{setPos(x.lat,x.lon,true);const wi=$('#e_water'),si=$('#e_spot');
    if(wi&&x.water&&normS(wi.value)!==normS(x.water)){wi.value=x.water;wi.dispatchEvent(new Event('change'))}
    if(si&&x.spot&&normS(si.value)!==normS(x.spot)){si.value=x.spot;si.dispatchEvent(new Event('change'))}};
  addPtDots(map,known,pick);
  if(!$('#prevPlaces'))$('#map').insertAdjacentHTML('afterend','<div id="prevPlaces" class="poswpts"></div>');
  const list=()=>{const el=$('#prevPlaces');if(!el)return;const w=normS($('#e_water')?.value||'');
    const L2=(w?known.filter(x=>normS(x.water)===w):known.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))).slice(0,10);
    el.innerHTML=L2.length?`<p class="sub" style="margin:6px 0">Tidigare platser${w?' i '+esc($('#e_water').value.trim()):''} (prickarna på kartan):</p>`+L2.map((x,i)=>`<button type="button" class="btn small" data-kp="${i}"><i class="pdot" style="background:${ptColor(x.kind)}"></i>${esc(w?(x.spot||x.water):x.label)}</button>`).join(''):'';
    el.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>pick(L2[+b.dataset.kp]))};
  list();$('#e_water')?.addEventListener('change',list);
}
function setPos(lat,lon,pan,auto){
  lat=+(+lat).toFixed(5);lon=+(+lon).toFixed(5);
  if(E&&!auto)E.posTouched=true;
  $('#e_lat').value=lat;$('#e_lon').value=lon;
  if(map){if(marker)marker.setLatLng([lat,lon]);else marker=L.marker([lat,lon]).addTo(map);if(pan)map.setView([lat,lon],13)}
}
async function geoSearch(){
  const q=$('#e_search').value.trim();if(!q)return;const out=$('#geoRes');out.textContent='Söker…';const posOnly=E&&E.posOnly;
  try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=sv&name='+encodeURIComponent(q));const j=await r.json();
    const res=j.results||[];out.innerHTML=res.length?'':'<span class="sub">Inga träffar. Klicka i kartan istället.</span>';
    res.forEach(g=>{const b=document.createElement('button');b.type='button';b.textContent=[g.name,g.admin2,g.admin1,g.country_code].filter(Boolean).join(', ');b.onclick=()=>{setPos(g.latitude,g.longitude,true);out.innerHTML='';if(!posOnly&&!$('#e_water').value)$('#e_water').value=g.name};out.append(b)});
  }catch{out.innerHTML='<span class="err">Sökningen misslyckades. Är du uppkopplad?</span>'}
}
function collect(){
  const p=E.p,v=id=>$('#'+id).value.trim();
  collectRods();
  {if($('#e_company')){const v=peopleVal('e_company');if(v)p.company=v;else delete p.company}}
  Object.assign(p,{water:v('e_water'),spot:v('e_spot'),date:v('e_date'),dateEnd:v('e_dateEnd')>v('e_date')?v('e_dateEnd'):'',start:v('e_start'),end:v('e_end'),target:v('e_target'),method:v('e_method'),waterTemp:num(v('e_wtemp')),wxNote:v('e_wxnote'),notes:$('#e_notes').value,lat:num(v('e_lat')),lon:num(v('e_lon'))});
  document.querySelectorAll('.catchrow').forEach(r=>{const c=p.catches.find(x=>x.id===r.dataset.id);if(!c)return;const g=k=>r.querySelector(`[data-k=${k}]`);
    Object.assign(c,{species:g('species').value.trim(),count:Math.max(1,parseInt(g('count').value)||1),length:num(g('length').value),weight:num(g('weight').value),girth:num(g('girth').value),time:g('time').value,date:g('cdate')?g('cdate').value:'',bait:g('bait').value.trim(),notes:g('notes').value.trim()});
    const wr=num(g('wraps').value);if(wr!=null){c.wrapFt=c.wraps!=null&&c.wrapFt?c.wrapFt:prefs.wrapFt;c.wraps=wr}else{delete c.wraps;delete c.wrapFt}
    const mk=g('mark').value.trim();if(mk)c.mark=mk;else delete c.mark;
    const ro=g('rod');if(ro){if(ro.value)c.rod=ro.value;else delete c.rod}
    const so=g('spot');if(so){if(so.value)c.spot=so.value;else delete c.spot}
    const an=g('angler');if(an){const v=an.value.trim();if(v&&!/^(jag|mig|mig själv)$/i.test(v))c.angler=v;else delete c.angler}});
  document.querySelectorAll('.mvrow').forEach(r=>{const m=(p.moves||[]).find(x=>x.id===r.dataset.id);if(!m)return;const g=k=>r.querySelector(`[data-m=${k}]`);
    m.spot=g('spot').value.trim();m.time=g('time').value;if(g('date'))m.date=g('date').value||p.date;else m.date=p.date});
  document.querySelectorAll('.seenrow').forEach(r=>{const e=(p.events||[]).find(x=>x.id===r.dataset.id);if(!e)return;const g=k=>r.querySelector(`[data-s=${k}]`);
    const set=(k,v)=>{if(v)e[k]=v;else delete e[k]};
    e.time=g('time').value;if(g('date'))e.date=g('date').value||'';else if(!e.date||!passDays(p).includes(e.date))e.date=p.date;
    set('kind',g('kind').value);set('species',g('species').value.trim());set('bait',g('bait').value.trim());set('note',g('note').value.trim());const n=Math.round(num(g('n').value)||1);set('n',n>1?n:0);if(g('spot'))set('spot',g('spot').value)});
  document.querySelectorAll('.lostrow:not(.seenrow)').forEach(r=>{const e=(p.events||[]).find(x=>x.id===r.dataset.id);if(!e)return;const g=k=>r.querySelector(`[data-l=${k}]`);
    const set=(k,v)=>{if(v)e[k]=v;else delete e[k]};
    e.time=g('time').value;if(g('date'))e.date=g('date').value||'';else if(!e.date||!passDays(p).includes(e.date))e.date=p.date;
    set('cause',g('cause').value);set('species',g('species').value.trim());set('bait',g('bait').value.trim());set('note',g('note').value.trim());if(g('rod'))set('rod',g('rod').value);if(g('spot'))set('spot',g('spot').value)});
}
/* Swim i formuläret: passets första swim (fältet) och flyttarna */
const formSpots=()=>passSpots({...E.p,spot:($('#e_spot')?.value||E.p.spot||'').trim()});
function spotSel(o,attr){const sp=formSpots();if(sp.length<2)return '';const q={...E.p,spot:sp[0]},timed=(E.p.moves||[]).some(m=>m.time&&m.spot),auto=spotAt(q,o.date,o.time)||sp[0];
  return `<label class="spsel">Swim<select ${attr}><option value="">${timed?'Efter klockslag: '+esc(auto):esc(auto)}</option>${sp.filter(s=>timed||normS(s)!==normS(sp[0])).map(s=>`<option value="${esc(s)}"${o.spot&&normS(o.spot)===normS(s)?' selected':''}>${esc(s)}</option>`).join('')}</select></label>`}
const mvWater=()=>($('#e_water')?.value||E.p.water||'').trim();
function renderMoves(){const el=$('#eMoves');if(!el)return;const M=E.p.moves||[],days=passDays(E.p),multi=days.length>1;
  el.innerHTML=(M.length?M.map(m=>`<div class="mvrow" data-id="${esc(m.id)}"><span class="mvarr" aria-hidden="true">→</span>
    <label class="mvsp">Flyttade till swim<input data-m="spot" list="swimList" value="${esc(m.spot||'')}" placeholder="t.ex. Vassen"></label>
    ${multi?`<label>Dag<select data-m="date">${days.map(d=>`<option value="${d}"${d===(m.date||E.p.date)?' selected':''}>${dayLbl(d)}</option>`).join('')}</select></label>`:''}
    <label class="tm">Från kl<input data-m="time" type="time" value="${esc(m.time||'')}"></label>
    <button type="button" class="btn small mvpinb" data-mvpin title="Sätt nålen för swimmet på kartan">${E.mvPins?.[m.id]||swimPos(mvWater(),m.spot||'')?'📍 Nål satt ✓':'📍 Sätt nål för swimmet'}</button>
    <button type="button" class="btn small" data-mvrm aria-label="Ta bort flytten">✕</button></div>`).join('')+`<p class="sub" style="margin:4px 0 0">Klockslaget kan du hoppa över. Med klockslag hamnar fiskarna i rätt swim av sig själva, annars väljer du swim på fisken.</p>`:'')+
    `<button type="button" class="btn small" id="eAddMove">+ Flyttade till annat swim</button>`;
  $('#eAddMove').onclick=()=>{collect();E.p.moves=[...(E.p.moves||[]),{id:uid(),spot:'',date:E.p.date,time:E.p.date===todayStr()?hhmm():''}];renderMoves();const rs=el.querySelectorAll('.mvrow');rs[rs.length-1]?.querySelector('input')?.focus()};
  el.querySelectorAll('[data-mvpin]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('.mvrow').dataset.id,m=E.p.moves.find(x=>x.id===id);
    if(!(m.spot||'').trim()){toast('Skriv swimmets namn först');b.closest('.mvrow').querySelector('[data-m=spot]').focus();return}
    pinSwim(mvWater(),m.spot,E.mvPins?.[id],pos=>{E.mvPins={...(E.mvPins||{})};if(pos)E.mvPins[id]=pos;else delete E.mvPins[id];renderMoves()})});
  el.querySelectorAll('[data-mvrm]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('.mvrow').dataset.id;E.p.moves=E.p.moves.filter(x=>x.id!==id);renderMoves();renderCatches();renderLost();renderSeen()});
  el.querySelectorAll('.mvrow input,.mvrow select').forEach(i=>i.addEventListener('change',()=>{collect();renderCatches();renderLost();renderSeen()}))}
/* Sedda fiskar i passformuläret: händelser av typen 'seen', samma som knappen i live-läget */
function renderSeen(){const el=$('#seenList');if(!el)return;const L=(E.p.events||[]).filter(e=>e.type==='seen'),days=passDays(E.p),multi=days.length>1;
  el.innerHTML=L.length?`<h3 class="losth">Sedda fiskar</h3>`+L.map(e=>`<div class="lostrow seenrow" data-id="${esc(e.id)}"><span class="losti" aria-hidden="true">👀</span>
    ${multi?`<label>Dag<select data-s="date"><option value="">Okänd dag</option>${days.map(d=>`<option value="${d}"${d===e.date?' selected':''}>${dayLbl(d)}</option>`).join('')}</select></label>`:''}
    <label class="tm">Tid<input data-s="time" type="time" value="${esc(e.time||'')}"></label>
    ${spotSel(e,'data-s="spot"')}
    <label>Vad<select data-s="kind"><option value="">Vet inte</option>${Object.entries(SEEN_KINDS).map(([k,v])=>`<option value="${k}"${e.kind===k?' selected':''}>${v}</option>`).join('')}</select></label>
    <label>Art<input data-s="species" list="speciesList" value="${esc(e.species||'')}"></label>
    <label class="sn">Antal<input data-s="n" type="number" min="1" step="1" inputmode="numeric" value="${e.n||1}"></label>
    <label>Bete<span class="clrw"><input data-s="bait" list="baitAll" value="${esc(e.bait||'')}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label>
    <input data-s="note" class="lnote" placeholder="Notering (valfritt)" value="${esc(e.note||'')}">
    <button type="button" class="btn small" data-srmf aria-label="Ta bort sedd fisk">✕</button></div>`).join(''):'';
  el.querySelectorAll('[data-srmf]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('.seenrow').dataset.id;E.p.events=E.p.events.filter(x=>x.id!==id);renderSeen()});
}
/* Tappade fiskar i passformuläret: händelser av typen 'lost', samma som knappen i live-läget */
function renderLost(){const el=$('#lostList');if(!el)return;const L=(E.p.events||[]).filter(e=>e.type==='lost'),days=passDays(E.p),multi=days.length>1,rods=E.p.rods||[];
  el.innerHTML=L.length?`<h3 class="losth">Tappade fiskar</h3>`+L.map(e=>`<div class="lostrow" data-id="${esc(e.id)}"><span class="losti" aria-hidden="true">💨</span>
    ${multi?`<label>Dag<select data-l="date"><option value="">Okänd dag</option>${days.map(d=>`<option value="${d}"${d===e.date?' selected':''}>${dayLbl(d)}</option>`).join('')}</select></label>`:''}
    <label class="tm">Tid<input data-l="time" type="time" value="${esc(e.time||'')}"></label>
    ${rods.length?`<label>Spö<select data-l="rod"><option value="">Inget spö</option>${rods.map(r=>`<option value="${esc(r.id)}"${e.rod===r.id?' selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`:''}
    ${spotSel(e,'data-l="spot"')}
    <label>Orsak<select data-l="cause"><option value="">Vet inte</option>${Object.entries(LOST_CAUSES).map(([k,v])=>`<option value="${k}"${e.cause===k?' selected':''}>${v}</option>`).join('')}</select></label>
    <label>Art om du såg den<input data-l="species" list="speciesList" value="${esc(e.species||'')}"></label>
    <label>Bete<span class="clrw"><input data-l="bait" list="baitAll" value="${esc(e.bait||'')}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label>
    <input data-l="note" class="lnote" placeholder="Notering (valfritt)" value="${esc(e.note||'')}">
    <button type="button" class="btn small" data-lrmf aria-label="Ta bort tappad fisk">✕</button></div>`).join(''):'';
  el.querySelectorAll('[data-lrmf]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('.lostrow').dataset.id;E.p.events=E.p.events.filter(x=>x.id!==id);renderLost();renderSeen()});
  el.querySelectorAll('[data-l=rod]').forEach(s=>s.onchange=()=>{collect();const e=E.p.events.find(x=>x.id===s.closest('.lostrow').dataset.id),r=rodById(E.p,e.rod);
    if(r){const st=setAt(r,E.p,e.date,e.time);if(st.bait)e.bait=st.bait;if(st.rig)e.rig=st.rig;else delete e.rig}renderLost();renderSeen()});
}
/* Rensknapp i betesfälten: listfälten i mobilen är svåra att tömma. */
document.addEventListener('click',e=>{const b=e.target.closest('[data-clr]');if(!b)return;e.preventDefault();const i=b.parentElement.querySelector('input');if(!i)return;i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.focus()});
/* Varning för vikt eller längd som ser felskriven ut. Bara en varning, värdet sparas som det står.
   Gränser: 100 kg eller mer (troligen gram), 250 cm eller mer (troligen mm), och mer än 4 gånger artens reggagräns. */
/* Misstänkta värden i sparade pass: samma regler som varningen i formuläret, plus pass som räcker mer än en vecka.
   Det man markerat som rätt sparas per enhet i fd_chkok. */
const chkOk=()=>{try{return new Set(JSON.parse(ls.get('fd_chkok')||'[]'))}catch{return new Set()}};
function checkItems(){const ok=chkOk(),out=[];
  for(const p of passes){if(p.sample||p.pbOnly||p.live)continue;
    const h=passLen(p);if(h>24*7){const k='len:'+p.id+':'+p.date+':'+(p.dateEnd||'');if(!ok.has(k))out.push({k,p,txt:`Passet räcker ${fmt(h/24,0)} dygn (${p.date} till ${p.dateEnd||p.date}). Stämmer slutdatumet?`})}
    for(const c of p.catches||[]){const w=weightWarn(c.species,c.weight,c.length);if(!w)continue;const k='fish:'+p.id+':'+c.id+':'+(c.weight??'')+':'+(c.length??'');if(!ok.has(k))out.push({k,p,c,txt:`${c.species||'Fisk'}: ${w}`})}}
  return out.sort((a,b)=>b.p.date.localeCompare(a.p.date))}
function openCheck(){const d=$('#wiDlg'),L=checkItems();wiState=null;
  $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Kontrollera värden</h2>
    <p class="sub">Värdena nedan ser felskrivna ut. Tryck Rätta för att öppna passet, eller Stämmer om värdet är rätt så visas det inte igen.</p>
    ${L.length?L.map((x,i)=>`<div class="chkrow"><div><b>${esc(x.p.date)} · ${esc(x.p.water||'')}</b><p class="sub">${esc(x.txt)}</p></div><div class="row"><button type="button" class="btn small" data-chkok="${i}">Stämmer</button><button type="button" class="btn small primary" data-chkfix="${i}">Rätta</button></div></div>`).join(''):'<p>Inget ser felskrivet ut längre.</p>'}
    <div class="row wbtns"><button type="button" class="btn" id="chkClose">Stäng</button></div>`;
  $('#chkClose').onclick=()=>{d.close();render()};
  d.querySelectorAll('[data-chkok]').forEach(b=>b.onclick=()=>{const s=chkOk();s.add(L[+b.dataset.chkok].k);ls.set('fd_chkok',JSON.stringify([...s]));openCheck()});
  d.querySelectorAll('[data-chkfix]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.chkfix];d.close();openEdit(x.p);if(E)E.fromChk=true;
    if(x.c)setTimeout(()=>{const r=document.querySelector(`.catchrow[data-id="${x.c.id}"]`);if(r){r.scrollIntoView({block:'center'});r.querySelector('[data-k=weight]')?.focus()}},200)});
  if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}}
function weightWarn(sp,w,l){const s=(sp||'').trim().toLowerCase();
  if(w!=null&&w>=100)return `${fmt(w,3)} kg är mycket. Vikten skrivs i kilo: ${fmt(w,0)} g är ${fmt(w/1000,3)} kg.`;
  if(l!=null&&l>=250)return `${fmt(l)} cm är mycket. Längden skrivs i cm: ${fmt(l,0)} mm är ${fmt(l/10,1)} cm.`;
  const row=REG_OFFICIAL.find(x=>x[0].toLowerCase()===s)||(/karp$/.test(s)&&!/^(gräs|silver|marmor|guld|koi)/.test(s)?REG_OFFICIAL.find(x=>x[0]==='Karp'):null);
  if(row&&w!=null&&w>row[2]*4)return `${fmt(w,3)} kg är ovanligt tungt för ${s}. Stämmer vikten? Den skrivs i kilo.`;
  return ''}
function renderCatches(){
  const el=$('#catches');
  const days=passDays(E.p),multi=days.length>1;
  const CA=v=>v?' cadv':'';
  el.innerHTML=E.p.catches.length?E.p.catches.map(c=>`<div class="catchrow${multi?' md':''}${E.cMore&&E.cMore.has(c.id)?' more':''}" data-id="${esc(c.id)}">
    <label class="sp">Art<input data-k="species" list="speciesList" value="${esc(c.species)}"></label>
    <label class="x${CA(!(c.count>1))}">Antal<input data-k="count" inputmode="numeric" value="${c.count>1?c.count:1}"></label>
    <label class="ln${CA(c.length==null)}">Längd cm<input data-k="length" inputmode="decimal" value="${c.length??''}"></label>
    <label class="wt">Vikt kg<input data-k="weight" inputmode="decimal" value="${c.weight??''}"></label>
    <label class="gi${CA(c.girth==null)}">Omkrets cm<input data-k="girth" inputmode="decimal" value="${c.girth??''}"></label>
    ${multi?`<label class="dg">Dag<select data-k="cdate"${c.date?'':' class="miss"'} onchange="this.classList.toggle('miss',!this.value)"><option value="">Okänd dag</option>${days.map(d=>`<option value="${d}"${d===c.date?' selected':''}>${dayLbl(d)}</option>`).join('')}${c.date&&!days.includes(c.date)?`<option value="${esc(c.date)}" selected>${esc(dayLbl(c.date))} (utanför passet)</option>`:''}</select></label>`:''}
    <label class="tm">Tid<input data-k="time" type="time" value="${esc(c.time)}"></label>
    <label class="bt">Bete<span class="clrw"><input data-k="bait" list="baitAll" value="${esc(c.bait)}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label>
    <button type="button" class="btn small" data-rm aria-label="Ta bort fisk">✕</button>
    <p class="wwarn" data-ww role="status"${weightWarn(c.species,c.weight,c.length)?'':' hidden'}>⚠️ ${esc(weightWarn(c.species,c.weight,c.length))}</p>
    <div class="rodrow${CA(!c.rod&&!c.angler&&formSpots().length<2)}">${spotSel(c,'data-k="spot"')}${(E.p.rods||[]).length?`<label>Spö<select data-k="rod"><option value="">Inget spö</option>${E.p.rods.map(r=>`<option value="${esc(r.id)}"${c.rod===r.id?' selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`:''}<label>Fångstman<input data-k="angler" list="peopleList" value="${esc(c.angler||'')}" placeholder="Du själv"></label>${c.rig?`<span class="sub">Rigg: ${esc(c.rig)}</span>`:''}</div>
    <div class="wraprow ft-wr${CA(c.wraps==null&&!c.mark)}"><label>Wraps<input data-k="wraps" inputmode="decimal" value="${c.wraps??''}" placeholder="t.ex. 14"></label><span class="wrapm" data-wm>${c.wraps!=null?'≈ '+fmt(wrapM(c),0)+' m':''}</span><label class="mk">Riktmärke<input data-k="mark" list="markList" value="${esc(c.mark||'')}" placeholder="t.ex. vänstra eken"></label><span class="mkslot" data-mkslot></span></div>
    <div class="posline${CA(!c.pos&&!gpsMode(E.p))}"><button type="button" class="btn small${c.pos?' on':''}" data-cpos>📍 ${c.pos?'Plats satt':'Plats för betet'}</button><button type="button" class="btn small ft-gps" data-cgps>📍 Min position nu</button><span class="sub" data-posinfo>${c.pos?esc(posInfo(c.pos,(E&&E.p.water)||'',(E&&E.p.spot)||'')+posAcc(c.pos)):'Med bait boat eller GPS i stället för wraps'}</span></div>
    <div class="indrow${CA(!c.indiv)}"><span class="sub">Individ</span><button type="button" class="btn small${c.indiv?' on':''}" data-indpick>${c.indiv?'🐟 '+esc(indivName(c.indiv)):'Koppla till individ…'}</button>${c.indiv?`<button type="button" class="btn small ghost" data-indview="${esc(c.indiv)}">Visa</button>`:''}</div>
    <div class="opts">
      <button type="button" class="btn small ghost cmore" data-cmore>Mer…</button>
      <input data-k="notes" class="x${CA(!c.notes)}" placeholder="Notering (valfritt)" value="${esc(c.notes||'')}" style="flex:1 1 180px;width:auto;padding:6px 8px">
      <label class="btn small">${cPhotos(c).length?'Fler bilder':'Bilder på fisken'}<input type="file" accept="image/*" multiple data-photo-in hidden></label>
      ${cPhotos(c).map(id=>`<span class="cph"><img data-photo="${esc(id)}" alt=""><button type="button" data-cph="${esc(id)}" aria-label="Ta bort bild">✕</button><button type="button" class="side" data-side="${esc(id)}" title="Vilken sida av fisken syns? Tryck för att växla.">${SIDE_LBL[(c.sides||{})[id]||'']}</button></span>`).join('')}
    </div></div>`).join(''):'<p class="sub" style="margin:0">Ingen fisk ännu – sparas som blankpass.</p>';
  {const w=($('#e_water')?.value||E.p.water||'').trim(),sp=($('#e_spot')?.value||E.p.spot||'').trim(),cnt=new Map();
   for(const p of passes)if(normS(p.water)===normS(w))for(const c of p.catches||[])if(c.mark)cnt.set(c.mark,(cnt.get(c.mark)||0)+(normS(p.spot)===normS(sp)?10:1));
   $('#markList').innerHTML=[...cnt.entries()].sort((a,b)=>b[1]-a[1]).map(([m])=>`<option value="${esc(m)}">`).join('')}
  const slot=r=>{const s=r.querySelector('[data-mkslot]'),n=r.querySelector('[data-k=mark]').value.trim(),w=($('#e_water')?.value||'').trim(),sp=($('#e_spot')?.value||'').trim(),m=findMark(w,sp,n);
    s.innerHTML=m&&m.photos?`${markThumb(m)}<button type="button" class="btn small" data-mkcam>Ändra bild</button>`:`<button type="button" class="btn small" data-mkcam${n?'':' disabled title="Skriv riktmärkets namn först"'}>📷 Bild på riktmärket</button>`;
    hydrateImgs(s);bindMarkThumbs(s);s.querySelector('[data-mkcam]').onclick=()=>{const nn=r.querySelector('[data-k=mark]').value.trim();if(!nn){toast('Skriv riktmärkets namn först');return}openMark(w,sp,nn,()=>slot(r))}};
  el.querySelectorAll('.catchrow').forEach(r=>{const i=r.querySelector('[data-k=mark]');if(!i)return;slot(r);i.addEventListener('input',()=>slot(r))});
  el.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);c.sides=c.sides||{};const id=b.dataset.side,n={'':'V','V':'H','H':''}[c.sides[id]||''];if(n)c.sides[id]=n;else delete c.sides[id];renderCatches()});
  el.querySelectorAll('[data-cpos]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);
    openPos(c,{...E.p,water:($('#e_water')?.value||E.p.water||'').trim(),spot:($('#e_spot')?.value||E.p.spot||'').trim()},pos=>{if(pos)c.pos=pos;else delete c.pos;renderCatches()})});
  el.querySelectorAll('[data-k=rod]').forEach(sel=>sel.onchange=()=>{collect();const c=E.p.catches.find(x=>x.id===sel.closest('.catchrow').dataset.id);if(c.rod)fillFromRod(c,E.p);renderCatches()});
  el.querySelectorAll('[data-cmore]').forEach(b=>b.onclick=()=>{const r=b.closest('.catchrow');r.classList.add('more');E.cMore&&E.cMore.add(r.dataset.id)});
  el.querySelectorAll('[data-cgps]').forEach(b=>b.onclick=async()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);b.textContent='Hämtar…';try{c.pos=await gpsPos();renderCatches()}catch(e){toast(e.message);renderCatches()}});
  el.querySelectorAll('[data-indpick]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);if(!c.species){toast('Skriv art först');return}
    openIndPick(c,{...E.p,water:($('#e_water')?.value||E.p.water||'').trim(),spot:($('#e_spot')?.value||E.p.spot||'').trim(),date:$('#e_date')?.value||E.p.date},id=>{if(id===undefined)return;if(id)c.indiv=id;else delete c.indiv;renderCatches()})});
  el.querySelectorAll('[data-indview]').forEach(b=>b.onclick=()=>openIndView(b.dataset.indview));
  el.querySelectorAll('.catchrow').forEach(row=>{const ww=row.querySelector('[data-ww]'),g=k=>row.querySelector(`[data-k=${k}]`),upd=()=>{const m=weightWarn(g('species').value,num(g('weight').value),num(g('length').value));ww.hidden=!m;ww.textContent=m?'⚠️ '+m:''};
    ['species','weight','length'].forEach(k=>g(k).addEventListener('input',upd))});
  el.querySelectorAll('[data-k=wraps]').forEach(i=>i.oninput=()=>{const v=num(i.value),m=i.closest('.catchrow').querySelector('[data-wm]');m.textContent=v!=null?'≈ '+fmt(v*prefs.wrapFt*FT,0)+' m':''});
  el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{collect();const id=b.closest('.catchrow').dataset.id;E.p.catches=E.p.catches.filter(c=>c.id!==id);renderCatches()});
  el.querySelectorAll('[data-photo-in]').forEach(inp=>inp.onchange=async()=>{const files=[...inp.files];inp.value='';if(!files.length)return;collect();const c=E.p.catches.find(x=>x.id===inp.closest('.catchrow').dataset.id);const added=[];
    for(const f of files){const info=await exifInfo(f);if(info){E.hints.push(info);if(!c.time&&info.date)c.time=info.date.split(' ')[1];const dd=info.date&&info.date.split(' ')[0];if(!c.date&&dd&&passDays(E.p).length>1&&passDays(E.p).includes(dd))c.date=dd}const id=uid();const b=await shrink(f);E.newBlobs.set(id,b);urlCache.set(id,URL.createObjectURL(b));phSet(id,info);setCPhotos(c,[...cPhotos(c),id]);added.push(id)}
    renderCatches();showHint();autoSides(c,added)});
  el.querySelectorAll('[data-cph]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);setCPhotos(c,cPhotos(c).filter(x=>x!==b.dataset.cph));renderCatches()});
  renderPhotos();
  hydrateImgs(el);
}
/* Vrider en bild ett kvarts varv medurs (ny JPEG) */
async function rotateBlob(b,deg=90){const bmp=await createImageBitmap(b,{imageOrientation:'from-image'}),s=deg%180!==0,c=document.createElement('canvas');
  c.width=s?bmp.height:bmp.width;c.height=s?bmp.width:bmp.height;const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.drawImage(bmp,-bmp.width/2,-bmp.height/2);
  return await new Promise((res,rej)=>c.toBlob(o=>o?res(o):rej(new Error('Bilden gick inte att vrida')),'image/jpeg',.9))}
/* Byter en bild i formuläret mot en vriden kopia med nytt id. Den gamla bilden tas bort när passet sparas (den används inte längre),
   och den nya synkas som en ny bild. Gäller passets bilder och fiskarnas bilder. */
const rotatable=id=>!!E&&((E.p.photos||[]).includes(id)||(E.p.catches||[]).some(c=>cPhotos(c).includes(id)));
async function rotateInForm(id){collect();const b=E.newBlobs.get(id)||(await getOne('photos',id))?.blob;if(!b)return null;
  const nb=await rotateBlob(b),nid=uid();E.newBlobs.set(nid,nb);urlCache.set(nid,URL.createObjectURL(nb));
  if(phGet(id))E.p.phInfo[nid]=phGet(id);
  E.p.photos=(E.p.photos||[]).map(x=>x===id?nid:x);
  for(const c of E.p.catches||[]){const L=cPhotos(c);if(!L.includes(id))continue;setCPhotos(c,L.map(x=>x===id?nid:x));if(c.sides&&c.sides[id]!=null){c.sides[nid]=c.sides[id];delete c.sides[id]}}
  if(E.p.kind==='mask')renderPhotos();else renderCatches();draftSoon();return nid}
/* Större bild i passformuläret: tryck på en bild (passbild, fiskbild eller swimbild), bläddra mellan formulärets bilder */
function openPhotoBox(ids,i){
  const box=document.createElement('div');box.className='lbx phbox';box.setAttribute('role','dialog');box.setAttribute('aria-label','Bild');
  box.innerHTML=`<div class="lbx-top"><span id="pbN" style="font-size:14px;opacity:.8"></span><div class="row"><button class="btn small" id="pbRot" title="Vrid bilden ett kvarts varv medurs">↻ Vrid</button><button class="btn small" id="pbClose" aria-label="Stäng">✕ Stäng</button></div></div>
    <div class="lbx-img"><img id="pbImg" alt=""><button class="lbx-nav prev" aria-label="Föregående">‹</button><button class="lbx-nav next" aria-label="Nästa">›</button></div><div class="lbx-cap" id="pbCap"></div>`;
  document.body.append(box);
  const show=async()=>{const id=ids[i],h=phGet(id);box.querySelector('#pbN').textContent=ids.length>1?`${i+1} / ${ids.length}`:'';
    const [d,tm]=(h&&h.date||'').split(' ');box.querySelector('#pbCap').textContent=d?`Tagen ${shortDate(d)}${tm?' kl '+tm:''}`:'';
    const im=box.querySelector('#pbImg');im.removeAttribute('src');const u=await photoURL(id);if(u)im.src=u;
    box.querySelector('.prev').hidden=i===0;box.querySelector('.next').hidden=i===ids.length-1;box.querySelector('#pbRot').hidden=!rotatable(ids[i])};
  box.querySelector('#pbRot').onclick=async()=>{const b=box.querySelector('#pbRot');if(b.disabled)return;b.disabled=true;try{const n=await rotateInForm(ids[i]);if(n){ids[i]=n;await show()}}catch(e){toast(e.message||'Bilden gick inte att vrida')}b.disabled=false};
  const go=d=>{const n=i+d;if(n>=0&&n<ids.length){i=n;show()}};
  /* Bakåtknappen stänger bara bilden: ett eget historiksteg som popstate-hanteraren lämnar till phBoxPop */
  const done=()=>{box.remove();document.removeEventListener('keydown',key,true)};
  try{history.pushState({fd:NI,pb:1},'');phBoxPop=done}catch{}
  const close=()=>{if(box.isConnected)history.back()};
  const key=e=>{if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
  document.addEventListener('keydown',key,true);
  box.querySelector('.prev').onclick=()=>go(-1);box.querySelector('.next').onclick=()=>go(1);box.querySelector('#pbClose').onclick=close;
  box.querySelector('.lbx-img').addEventListener('click',e=>{if(e.target.classList.contains('lbx-img'))close()});
  let x0=null;const area=box.querySelector('.lbx-img');
  area.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  area.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(dx<0?1:-1);x0=null});
  show()}
document.addEventListener('click',e=>{const im=e.target.closest('#editSheet img[data-photo]');if(!im)return;
  const ids=[...document.querySelectorAll('#editSheet img[data-photo]')].map(x=>x.dataset.photo);openPhotoBox(ids,Math.max(0,ids.indexOf(im.dataset.photo)))});
function renderPhotos(){
  const el=$('#photoList');
  /* Alla fiskar i passet går att koppla bilden till, även en ny utan art än, så att flera bilder kan höra till samma fångst */
  const opts=()=>`<option value="">Koppla till fisk…</option>${(E.p.catches||[]).map((c,i)=>`<option value="${esc(c.id)}">→ Fisk ${i+1}: ${catchTxt(c)}${c.time?' kl '+esc(c.time):''}</option>`).join('')}`;
  const sel=id=>(E.p.catches||[]).length?`<select data-move="${esc(id)}" aria-label="Koppla bilden till en fisk">${opts()}</select>`:'';
  el.innerHTML=E.p.photos.map(id=>`<div class="ph"><img data-photo="${esc(id)}" alt=""><button type="button" data-id="${esc(id)}" aria-label="Ta bort bild">✕</button>${E.p.kind==='mask'?'':`<button type="button" class="btn small phfish" data-newfish="${esc(id)}">+ Fångst</button>`}${E.p.kind==='mask'?'':sel(id)}</div>`).join('');
  el.querySelectorAll('[data-newfish]').forEach(b=>b.onclick=()=>{collect();const id=b.dataset.newfish,h=phGet(id),[d,tm]=(h&&h.date||'').split(' ');
    const c={id:uid(),species:E.p.target||'',count:1,length:null,weight:null,time:tm||'',bait:'',notes:''};
    if(d&&passDays(E.p).length>1&&passDays(E.p).includes(d))c.date=d;
    if(h&&h.lat!=null&&gpsMode(E.p))c.pos={lat:h.lat,lon:h.lon};
    E.p.photos=E.p.photos.filter(x=>x!==id);setCPhotos(c,[id]);E.p.catches.push(c);renderCatches();renderPhotos();
    const r=[...document.querySelectorAll('.catchrow')].pop();r?.scrollIntoView({block:'center'});r?.querySelector('[data-k=weight]')?.focus();toast('Ny fångst med bilden. Fyll i art och vikt.')});
  el.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{E.p.photos=E.p.photos.filter(x=>x!==b.dataset.id);renderPhotos()});
  el.querySelectorAll('[data-move]').forEach(s=>{const upd=()=>{collect();const h=opts();if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}};s.addEventListener('pointerdown',upd);s.addEventListener('focus',upd)});
  el.querySelectorAll('[data-move]').forEach(s=>s.onchange=()=>{if(!s.value)return;collect();const c=E.p.catches.find(x=>x.id===s.value);const id=s.dataset.move;E.p.photos=E.p.photos.filter(x=>x!==id);setCPhotos(c,[...cPhotos(c),id]);phFill(c,id);renderCatches();toast('Bilden kopplades till '+(c.species||'fisken'))});
  hydrateImgs(el);
}
async function doWeather(manual){
  collect();const p=E.p,st=$('#wxStatus');
  if(p.lat==null||p.lon==null){if(manual)st.innerHTML='<span class="err">Ange plats först.</span>';return false}
  if(!p.date)return false;
  st.textContent='Hämtar väder…';
  try{p.weather=await fetchWeather(p);p.moon=moon(p.date);st.textContent='Väder hämtat.';$('#wxOut').innerHTML=wxBox(p.weather,p);const ch=$('#wxOut .chart');if(ch)drawChart(ch,p);return true}
  catch(e){st.innerHTML=`<span class="err">Kunde inte hämta väder (${esc(e.message)}). Passet sparas ändå – försök igen senare.</span>`;return false}
}
async function save(){
  collect();const p=E.p;
  if(!p.water){toast('Ange vattendrag');$('#e_water').focus();return}
  if(!p.date){toast('Ange datum');return}
  p.catches=p.catches.filter(c=>c.species||c.length!=null||c.weight!=null);
  if(p.moves){p.moves=p.moves.filter(m=>m.spot);if(!p.moves.length)delete p.moves}
  for(const m of p.moves||[])if(E.mvPins?.[m.id])await setSwimPos(p.water,m.spot,E.mvPins[m.id]);
  if(p.events)p.events=p.events.filter(e=>!e.catch||p.catches.some(c=>c.id===e.catch)||e.type!=='fish');delete p.live;
  p.moon=moon(p.date);
  if(p.lat!=null&&p.lon!=null&&(!p.weather||p.weather.key!==wxKey(p))){$('#eSave').disabled=true;const ok=await doWeather(false);$('#eSave').disabled=false;if(!ok&&p.weather&&p.weather.key!==wxKey(p))p.weather=null}
  if(p.lat==null)p.weather=null;
  const used=new Set(blobIds(p));
  if(p.phInfo){for(const id in p.phInfo)if(!used.has(id))delete p.phInfo[id];if(!Object.keys(p.phInfo).length)delete p.phInfo}
  for(const [id,blob] of E.newBlobs)if(used.has(id))await put('photos',{id,blob});
  const old=all.find(x=>x.id===p.id);
  if(old)for(const id of blobIds(old))if(!used.has(id))await del('photos',id);
  p.updatedAt=new Date().toISOString();p.createdAt=p.createdAt||p.updatedAt;
  await put('passes',p);
  all=all.filter(x=>x.id!==p.id).concat(p);refresh();
  if(p.spot&&(E.swimNew?.length||($('#e_swimpos')?.checked&&p.lat!=null))){
    const rec=structuredClone(findSwim(p.water,p.spot)||{id:uid(),kind:'swim',water:p.water,name:p.spot,lat:null,lon:null,notes:'',photos:[]});
    if($('#e_swimpos')?.checked&&p.lat!=null){rec.lat=p.lat;rec.lon=p.lon}
    for(const id of E.swimNew){await put('photos',{id,blob:E.swimBlobs.get(id)});rec.photos=[...(rec.photos||[]),id]}
    rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();
  }
  if(E.fmSkip){fmDoSkip(E.fmSkip);E.fmSkip.done=true}
  clearDraft();closeSheets();setTab('pass');toast('Passet sparades');autoSync();
}
async function removePass(id){
  const p=all.find(x=>x.id===id);for(const ph of blobIds(p))await del('photos',ph);
  if(p.sample){await del('passes',id);all=all.filter(x=>x.id!==id)}
  else{const t={id,deleted:true,updatedAt:new Date().toISOString()};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t)}
  refresh();
}

/* ---------- Google: sign-in, Drive sync, Photos picker ---------- */
const SCOPES='https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/photospicker.mediaitems.readonly';
const clientId=()=>ls.get('fd_cid')||GOOGLE_CLIENT_ID;
let gTok=ls.get('fd_tok'),gExp=+(ls.get('fd_exp')||0),syncing=false,syncErr='',syncMsg='';
const tokenValid=()=>gTok&&Date.now()<gExp-60000;
function loadGIS(){return new Promise((res,rej)=>{if(window.google?.accounts?.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=res;s.onerror=()=>rej(new Error('Kunde inte ladda Google-inloggningen'));document.head.append(s)})}
async function login(){
  if(tokenValid())return gTok;
  const cid=clientId();if(!cid)throw new Error('Ange Google Client ID under Synk & backup');
  await loadGIS();
  return new Promise((res,rej)=>{
    const tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:SCOPES,
      callback:r=>{if(r.error)return rej(new Error(r.error_description||r.error));gTok=r.access_token;gExp=Date.now()+r.expires_in*1000;ls.set('fd_tok',gTok);ls.set('fd_exp',gExp);ls.set('fd_gconn','1');res(gTok)},
      error_callback:e=>rej(new Error(e.type==='popup_closed'?'Inloggningen avbröts':e.type==='popup_failed_to_open'?'Webbläsaren blockerade inloggningsfönstret':'Inloggningen misslyckades'))});
    tc.requestAccessToken({prompt:ls.get('fd_gconn')?'':'consent'});
  });
}
async function gfetch(url,opt={}){
  if(!tokenValid())throw new Error('login');
  const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+gTok}});
  if(r.status===401){gTok=null;ls.del('fd_tok');throw new Error('login')}
  if(!r.ok){let m='';try{m=(await r.json()).error?.message||''}catch{}throw new Error(`Google svarade ${r.status}${m?': '+m:''}`)}
  return r;
}
const DRIVE='https://www.googleapis.com/drive/v3/files',UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
async function driveList(){let files=[],pt='';do{const j=await (await gfetch(`${DRIVE}?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,modifiedTime,version)${pt?'&pageToken='+pt:''}`)).json();files.push(...(j.files||[]));pt=j.nextPageToken}while(pt);return files}
async function driveCreate(name,blob){const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify({name,parents:['appDataFolder']})],{type:'application/json'}));fd.append('file',blob);return (await gfetch(`${UPLOAD}?uploadType=multipart&fields=id,name,modifiedTime`,{method:'POST',body:fd})).json()}
const driveUpdate=(id,blob)=>gfetch(`${UPLOAD}/${id}?uploadType=media`,{method:'PATCH',body:blob});
const driveGet=id=>gfetch(`${DRIVE}/${id}?alt=media`);
const unsynced=()=>{const t=ls.get('fd_last')||'';return all.filter(p=>!p.sample&&(p.updatedAt||'')>t).length};
async function driveMeta(id){return (await gfetch(`${DRIVE}/${id}?fields=id,version,modifiedTime`)).json()}
/* En säkerhetskopia per dag av dagboksfilen i Drive, de senaste sju sparas */
async function driveBackup(files,txt){
  const name='fiskedagbok-backup-'+todayStr()+'.json';
  if(!files.some(f=>f.name===name))await driveCreate(name,new Blob([txt],{type:'application/json'}));
  const old=files.filter(f=>/^fiskedagbok-backup-\d{4}-\d\d-\d\d\.json$/.test(f.name)&&f.name!==name).sort((a,b)=>b.name.localeCompare(a.name)).slice(6);
  for(const f of old)await gfetch(`${DRIVE}/${f.id}`,{method:'DELETE'}).catch(()=>{});
}
/* ---------- lagringsplatser för synk: Google Drive, Dropbox, OneDrive ---------- */
const redirectUri=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const b64url=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function pkcePair(){const v=b64url(crypto.getRandomValues(new Uint8Array(48)));const c=b64url(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));return {v,c}}
async function oauthRedirect(p,authUrl,params){
  const {v,c}=await pkcePair();const state=b64url(crypto.getRandomValues(new Uint8Array(16)));
  ls.set('fd_pkce',JSON.stringify({p,v,state}));
  location.href=authUrl+'?'+new URLSearchParams({...params,response_type:'code',redirect_uri:redirectUri(),code_challenge:c,code_challenge_method:'S256',state});
  return new Promise(()=>{});
}
async function tokenPost(url,form){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)});
  let j={};try{j=await r.json()}catch{}
  if(!r.ok)throw new Error(j.error_description||j.error||('HTTP '+r.status));
  return j;
}
/* gemensam token-hantering för Dropbox och OneDrive (inloggningen hålls vid liv med refresh token) */
function tokenStore(pre){
  return {at:()=>ls.get(pre+'at'),valid:()=>!!ls.get(pre+'at')&&Date.now()<+(ls.get(pre+'exp')||0)-60000,rt:()=>ls.get(pre+'rt'),
    save:j=>{ls.set(pre+'at',j.access_token);ls.set(pre+'exp',Date.now()+(j.expires_in||3600)*1000);if(j.refresh_token)ls.set(pre+'rt',j.refresh_token)},
    clear:()=>['at','exp','rt'].forEach(k=>ls.del(pre+k))};
}
const dbxKey=()=>ls.get('fd_dbxkey')||DROPBOX_APP_KEY;
const odId=()=>ls.get('fd_odid')||ONEDRIVE_CLIENT_ID;
const DBX=tokenStore('fd_dbx_'),OD=tokenStore('fd_od_');
const OD_AUTH='https://login.microsoftonline.com/common/oauth2/v2.0',OD_SCOPE='Files.ReadWrite.AppFolder offline_access';
function makeFetcher(store,refresh,name){
  return async function(url,opt={},retry=true){
    if(!store.valid()){if(store.rt())await refresh();else throw new Error('login')}
    const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+store.at()}});
    if(r.status===401&&retry&&store.rt()){ls.del(store===DBX?'fd_dbx_exp':'fd_od_exp');return makeFetcher(store,refresh,name)(url,opt,false)}
    if(r.status===401){store.clear();throw new Error('login')}
    return r;
  };
}
const dbxRefresh=async()=>{try{DBX.save(await tokenPost('https://api.dropboxapi.com/oauth2/token',{grant_type:'refresh_token',refresh_token:DBX.rt(),client_id:dbxKey()}))}catch(e){DBX.clear();throw new Error('login')}};
const odRefresh=async()=>{try{OD.save(await tokenPost(OD_AUTH+'/token',{grant_type:'refresh_token',refresh_token:OD.rt(),client_id:odId(),scope:OD_SCOPE}))}catch(e){OD.clear();throw new Error('login')}};
const dfetch=makeFetcher(DBX,dbxRefresh,'Dropbox'),ofetch=makeFetcher(OD,odRefresh,'OneDrive');
const okOr=async(r,who)=>{if(r.ok)return r;let m='';try{const j=await r.json();m=j.error_summary||j.error?.message||''}catch{}throw new Error(`${who} svarade ${r.status}${m?': '+m:''}`)};
const dbxArg=o=>JSON.stringify(o).replace(/[\u007f-￿]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
const DBXAPI='https://api.dropboxapi.com/2',DBXC='https://content.dropboxapi.com/2',GRAPH='https://graph.microsoft.com/v1.0/me/drive';
const PROV={
  google:{id:'google',name:'Google Drive',configured:()=>!!clientId(),ready:()=>tokenValid(),
    ensure:async()=>{if(!tokenValid())throw new Error('login')},login:()=>login(),
    logout:()=>{try{gTok&&google.accounts.oauth2.revoke(gTok)}catch{}gTok=null;['fd_tok','fd_exp','fd_gconn'].forEach(ls.del)},
    list:driveList,getText:async id=>(await driveGet(id)).text(),getBlob:async id=>(await driveGet(id)).blob(),
    create:driveCreate,
    update:async(id,blob,ver)=>{const m=await driveMeta(id);if(ver!=null&&m.version!=null&&String(m.version)!==String(ver))throw new Error('conflict');await driveUpdate(id,blob)},
    remove:id=>gfetch(`${DRIVE}/${id}`,{method:'DELETE'})},
  dropbox:{id:'dropbox',name:'Dropbox',configured:()=>!!dbxKey(),ready:()=>DBX.valid()||!!DBX.rt(),
    ensure:async()=>{if(!DBX.valid()){if(DBX.rt())await dbxRefresh();else throw new Error('login')}},
    login:()=>oauthRedirect('dropbox','https://www.dropbox.com/oauth2/authorize',{client_id:dbxKey(),token_access_type:'offline'}),
    exchange:async(code,v)=>DBX.save(await tokenPost('https://api.dropboxapi.com/oauth2/token',{grant_type:'authorization_code',code,client_id:dbxKey(),code_verifier:v,redirect_uri:redirectUri()})),
    logout:()=>{if(DBX.at())fetch(DBXAPI+'/auth/token/revoke',{method:'POST',headers:{Authorization:'Bearer '+DBX.at()}}).catch(()=>{});DBX.clear()},
    list:async()=>{const out=[];let r=await okOr(await dfetch(DBXAPI+'/files/list_folder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:''})}),'Dropbox'),j=await r.json();
      for(;;){for(const e of j.entries||[])if(e['.tag']==='file')out.push({id:e.id,name:e.name,modifiedTime:e.server_modified,version:e.rev});
        if(!j.has_more)break;j=await (await okOr(await dfetch(DBXAPI+'/files/list_folder/continue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cursor:j.cursor})}),'Dropbox')).json()}
      return out},
    getText:async id=>(await okOr(await dfetch(DBXC+'/files/download',{method:'POST',headers:{'Dropbox-API-Arg':dbxArg({path:id})}}),'Dropbox')).text(),
    getBlob:async id=>(await okOr(await dfetch(DBXC+'/files/download',{method:'POST',headers:{'Dropbox-API-Arg':dbxArg({path:id})}}),'Dropbox')).blob(),
    create:async(name,blob)=>{const j=await (await okOr(await dfetch(DBXC+'/files/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:'/'+name,mode:'overwrite',mute:true})},body:blob}),'Dropbox')).json();return {id:j.id,name:j.name,modifiedTime:j.server_modified,version:j.rev}},
    update:async(id,blob,ver)=>{const r=await dfetch(DBXC+'/files/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:id,mode:ver?{'.tag':'update',update:ver}:'overwrite',mute:true,autorename:false})},body:blob});
      if(r.status===409)throw new Error('conflict');await okOr(r,'Dropbox')},
    remove:async id=>okOr(await dfetch(DBXAPI+'/files/delete_v2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:id})}),'Dropbox')},
  onedrive:{id:'onedrive',name:'OneDrive',configured:()=>!!odId(),ready:()=>OD.valid()||!!OD.rt(),
    ensure:async()=>{if(!OD.valid()){if(OD.rt())await odRefresh();else throw new Error('login')}},
    login:()=>oauthRedirect('onedrive',OD_AUTH+'/authorize',{client_id:odId(),scope:OD_SCOPE,response_mode:'query'}),
    exchange:async(code,v)=>OD.save(await tokenPost(OD_AUTH+'/token',{grant_type:'authorization_code',code,client_id:odId(),code_verifier:v,redirect_uri:redirectUri(),scope:OD_SCOPE})),
    logout:()=>OD.clear(),
    list:async()=>{const out=[];let url=GRAPH+'/special/approot/children?$select=id,name,lastModifiedDateTime,eTag,file&$top=1000';
      while(url){const j=await (await okOr(await ofetch(url),'OneDrive')).json();for(const e of j.value||[])if(e.file)out.push({id:e.id,name:e.name,modifiedTime:e.lastModifiedDateTime,version:e.eTag});url=j['@odata.nextLink']}
      return out},
    getText:async id=>(await okOr(await ofetch(`${GRAPH}/items/${id}/content`),'OneDrive')).text(),
    getBlob:async id=>(await okOr(await ofetch(`${GRAPH}/items/${id}/content`),'OneDrive')).blob(),
    create:async(name,blob)=>{const j=await (await okOr(await ofetch(`${GRAPH}/special/approot:/${encodeURIComponent(name)}:/content`,{method:'PUT',body:blob}),'OneDrive')).json();return {id:j.id,name:j.name,modifiedTime:j.lastModifiedDateTime,version:j.eTag}},
    update:async(id,blob,ver)=>{const r=await ofetch(`${GRAPH}/items/${id}/content`,{method:'PUT',headers:ver?{'If-Match':ver}:{},body:blob});if(r.status===412)throw new Error('conflict');await okOr(r,'OneDrive')},
    remove:async id=>okOr(await ofetch(`${GRAPH}/items/${id}`,{method:'DELETE'}),'OneDrive')},
};
const provId=()=>{const v=ls.get('fd_provider');if(v&&PROV[v]&&PROV[v].configured())return v;return PROV.google.configured()?'google':Object.keys(PROV).find(k=>PROV[k].configured())||''};
const activeP=()=>{const id=provId();return id?PROV[id]:null};
/* tillbaka från Dropbox/Microsofts inloggningssida */
async function handleOAuthReturn(){
  const q=new URLSearchParams(location.search);const code=q.get('code'),state=q.get('state'),err=q.get('error');
  if(!code&&!err)return false;
  try{history.replaceState(history.state,'',redirectUri()+location.hash)}catch{}
  let pk=null;try{pk=JSON.parse(ls.get('fd_pkce')||'null')}catch{}
  if(!pk||pk.state!==state||!PROV[pk.p]){toast('Inloggningen kunde inte slutföras. Försök igen.');return false}
  ls.del('fd_pkce');
  if(err){toast('Inloggningen avbröts');return false}
  try{await PROV[pk.p].exchange(code,pk.v);ls.set('fd_provider',pk.p);toast(`Inloggad med ${PROV[pk.p].name}`);return true}
  catch(e){toast('Inloggningen misslyckades: '+e.message);return false}
}
/* En säkerhetskopia per dag av dagboksfilen, de senaste sju sparas */
async function cloudBackup(P,files,txt){
  const name='fiskedagbok-backup-'+todayStr()+'.json';
  if(!files.some(f=>f.name===name))await P.create(name,new Blob([txt],{type:'application/json'}));
  const old=files.filter(f=>/^fiskedagbok-backup-\d{4}-\d\d-\d\d\.json$/.test(f.name)&&f.name!==name).sort((a,b)=>b.name.localeCompare(a.name)).slice(6);
  for(const f of old)await P.remove(f.id).catch(()=>{});
}
async function sync(){
  const P=activeP();
  if(syncing||!P)return;
  if(!navigator.onLine){syncUI();return}
  if(!P.ready()){syncUI();return}
  syncing=true;syncErr='';syncMsg='Synkar…';syncUI();
  try{
    await P.ensure();
    const started=new Date().toISOString();
    let files,byName,merged,needed,done=false;
    for(let attempt=0;attempt<4&&!done;attempt++){
      files=await P.list();
      byName=new Map(files.map(f=>[f.name,f]));
      const jf=byName.get('fiskedagbok.json');
      let remote=[],txt='',ver=null;
      if(jf){
        ver=jf.version;txt=await P.getText(jf.id);
        let j;try{j=JSON.parse(txt)}catch{throw new Error(`Dagboken i ${P.name} gick inte att läsa. Inget skrevs över.`)}
        if(!j||!Array.isArray(j.passes))throw new Error(`Dagboken i ${P.name} har fel format. Inget skrevs över.`);
        remote=j.passes;
      }
      const rm=new Map(remote.map(p=>[p.id,p]));
      const m=new Map(all.filter(p=>!p.sample).map(p=>[p.id,p]));
      let pushNeeded=!jf;
      for(const r of remote){const l=m.get(r.id);if(!l||(r.updatedAt||'')>(l.updatedAt||'')){m.set(r.id,r);await put('passes',r)}}
      for(const [id,l] of m){const r=rm.get(id);if(!r||(l.updatedAt||'')>(r.updatedAt||''))pushNeeded=true}
      merged=[...m.values()];
      needed=new Set(merged.filter(p=>!p.deleted).flatMap(blobIds));
      const localIds=new Set(await getKeys('photos'));
      const up=[...localIds].filter(id=>needed.has(id)&&!byName.has('photo-'+id+'.jpg'));
      for(let i=0;i<up.length;i++){syncMsg=`Laddar upp bild ${i+1}/${up.length}…`;syncUI();const ph=await getOne('photos',up[i]);const f=await P.create('photo-'+up[i]+'.jpg',ph.blob);byName.set(f.name,f)}
      const down=[...needed].filter(id=>!localIds.has(id)&&byName.has('photo-'+id+'.jpg'));
      for(let i=0;i<down.length;i++){syncMsg=`Hämtar bild ${i+1}/${down.length}…`;syncUI();const b=await P.getBlob(byName.get('photo-'+down[i]+'.jpg').id);await put('photos',{id:down[i],blob:b})}
      const busy=busyBlobIds();
      for(const id of localIds)if(!needed.has(id)&&!busy.has(id)&&!all.some(p=>p.sample&&blobIds(p).includes(id))){await del('photos',id);urlCache.delete(id)}
      if(pushNeeded){
        syncMsg='Sparar dagboken…';syncUI();
        const body=new Blob([JSON.stringify({app:'fiskedagbok',version:2,updatedAt:started,passes:merged})],{type:'application/json'});
        if(jf){
          await cloudBackup(P,files,txt);
          try{await P.update(jf.id,body,ver)}catch(e){if(e.message==='conflict'){syncMsg='En annan enhet sparade samtidigt, slår ihop igen…';syncUI();continue}throw e}
        }else await P.create('fiskedagbok.json',body);
      }
      done=true;
    }
    if(!done)throw new Error('En annan enhet sparar just nu. Försök igen om en stund.');
    for(const f of files)if(f.name.startsWith('photo-')){const id=f.name.slice(6,-4);if(!needed.has(id)&&Date.now()-Date.parse(f.modifiedTime)>864e5)await P.remove(f.id).catch(()=>{})}
    // behåll ändringar som gjordes i appen medan synken pågick
    const fin=new Map(merged.map(p=>[p.id,p]));
    for(const x of all)if(!x.sample){const f=fin.get(x.id);if(!f||(x.updatedAt||'')>(f.updatedAt||''))fin.set(x.id,x)}
    let keep=all.filter(p=>p.sample);
    if(keep.length&&merged.some(p=>!p.deleted)){for(const x of keep)await del('passes',x.id);keep=[]}
    all=[...fin.values(),...keep];refresh();
    ls.set('fd_last',started);ls.set('fd_lastshow',new Date().toISOString());
    syncing=false;syncMsg='';render();
    if(all.some(x=>!x.sample&&(x.updatedAt||'')>started))setTimeout(autoSync,500);
  }catch(e){syncing=false;syncMsg='';syncErr=e.message==='login'?'':e.message;if(syncErr)toast('Synk misslyckades: '+syncErr);syncUI()}
}
const autoSync=()=>{const P=activeP();if(P&&P.ready())sync();else syncUI()};
async function loginAndSync(){const P=activeP();if(!P){setTab('sync');return}try{if(!P.ready())await P.login();await sync()}catch(e){toast(e.message==='login'?'Logga in igen':e.message)}}
/* "i dag 21:14", "i går 21:14" eller "3 dec 21:14" (med år om det inte är i år). */
function syncWhen(t){const d=localDate(t),hm=t.toTimeString().slice(0,5);if(d===todayStr())return 'i dag '+hm;if(d===addDays(todayStr(),-1))return 'i går '+hm;
  return t.getDate()+' '+MON[t.getMonth()]+(t.getFullYear()!==new Date().getFullYear()?' '+t.getFullYear():'')+' '+hm}
function syncUI(){
  const dot=$('#syncDot'),txt=$('#syncTxt');
  const last=ls.get('fd_lastshow');const t=last?new Date(last):null;
  const tstr=t?syncWhen(t):'';
  const n=unsynced();
  dot.className='dot';
  if(!navigator.onLine){txt.textContent=unsynced()?`Offline · ${unsynced()} väntar`:'Offline';dot.classList.add('warn')}
  else if(!activeP()){txt.textContent='Synk av'}
  else if(syncing){txt.textContent=syncMsg||'Synkar…';dot.classList.add('warn')}
  else if(syncErr){txt.textContent='Synkfel';dot.classList.add('warn')}
  else if(!activeP().ready()){txt.textContent=n?`${n} osynkade · Synka`:'Synka';dot.classList.add(n?'warn':'x')}
  else if(n){txt.textContent=`${n} osynkade`;dot.classList.add('warn')}
  else{txt.textContent=tstr?'Synkad '+tstr:'Synkad';dot.classList.add('ok')}
  if(ui.tab==='sync')renderSyncBox();
}
function renderSync(){
  $('#cidInput').value=ls.get('fd_cid')||'';
  $('#originInfo').innerHTML=`Den här sidans adress (för Authorized JavaScript origins): <code>${esc(location.origin)}</code>`;
  $('#dbxKeyInput').value=ls.get('fd_dbxkey')||'';$('#odIdInput').value=ls.get('fd_odid')||'';
  document.querySelectorAll('.redirInfo').forEach(e=>e.textContent=redirectUri());
  if(!activeP())$('#cidBox').open=true;
  renderSyncBox();storageInfo();
}
/* Förklaring av synkalternativen för användaren */
const PROV_INFO={
  google:{who:'För dig som har ett Google-konto (Gmail).',
    pros:['Samma inloggning ger tillgång till dina bilder i Google Foto','Dagboken ligger i en dold appmapp i din Google Drive'],
    cons:['Inloggningen gäller ungefär en timme, sedan trycker du Synka för att logga in igen','Google visar en varning om att appen inte är granskad, välj Avancerat → Fortsätt','Medan appen är i testläge kan bara konton som appens ägare godkänt logga in']},
  dropbox:{who:'För dig som har eller kan skapa ett gratis Dropbox-konto.',
    pros:['Du förblir inloggad, synken sker automatiskt','Dagboken och dagliga säkerhetskopior syns i Dropbox under Appar/Metedagboken','Fungerar lika bra på iPhone, Android och dator'],
    cons:['Gratiskontot har 2 GB, vilket räcker för många tusen bilder','Bilder från Google Foto kräver ändå Google-inloggning']},
  onedrive:{who:'För dig som har ett Microsoft-konto (Outlook, Hotmail, Live eller Windows-inloggning).',
    pros:['Gratiskontot har 5 GB','Dagboken och dagliga säkerhetskopior syns i OneDrive under Appar/Metedagboken'],
    cons:['Inloggningen behöver förnyas ungefär en gång per dygn, det är Microsofts regel för webbappar','Bilder från Google Foto kräver ändå Google-inloggning']},
};
const PROV_COMMON='För alla alternativ gäller: dagboken sparas i ditt eget konto och ingen annan, inte heller den som driver Metedagboken, kan se den. Du kan logga appen offline, och allt synkas när nätet är tillbaka. Krockskydd och en daglig säkerhetskopia ingår.';
function provInfoHtml(p,full){const i=PROV_INFO[p.id];if(!i)return '';
  return `<div class="pinfo">${full?`<b>${esc(p.name)}</b> `:''}<span class="sub">${esc(i.who)}</span><ul>${i.pros.map(x=>`<li class="pro">${esc(x)}</li>`).join('')}${i.cons.map(x=>`<li class="con">${esc(x)}</li>`).join('')}</ul></div>`}
function renderSyncBox(){
  const b=$('#syncBox');const last=ls.get('fd_lastshow');const n=unsynced();
  const avail=Object.values(PROV).filter(p=>p.configured());
  if(!avail.length){b.innerHTML='<div class="notice"><span>Synk är inte aktiverad. Gör inställningen för någon av tjänsterna nedan (görs en gång).</span></div>';return}
  const P=activeP();
  b.innerHTML=`${avail.length>1?`<p style="margin:0 0 6px;font-weight:600">Synka via</p><div class="seg" role="group" aria-label="Synka via" style="margin:0 0 10px">${avail.map(p=>`<button type="button" data-prov="${p.id}" aria-pressed="${p===P}">${esc(p.name)}</button>`).join('')}</div>`:''}
  <div class="notice"><span>${syncing?esc(syncMsg):P.ready()?`Inloggad med ${esc(P.name)}. ${last?'Senast synkad '+esc(syncWhen(new Date(last))):'Inte synkad än'}.`:`Inte inloggad med ${esc(P.name)} på den här enheten.`}${n?` ${n} ändring${n>1?'ar':''} väntar.`:''}${syncErr?` <span class="err">${esc(syncErr)}</span>`:''}</span>
    <span class="row"><button class="btn small primary" id="sNow" ${syncing?'disabled':''}>${P.ready()?'Synka nu':'Logga in och synka'}</button>${P.ready()?'<button class="btn small" id="sOut">Logga ut</button>':''}</span></div>`;
  b.insertAdjacentHTML('beforeend',`${provInfoHtml(P,false)}${avail.length>1?`<details class="pcompare"><summary>Jämför alternativen</summary><div class="pgrid">${avail.map(p=>provInfoHtml(p,true)).join('')}</div><p class="sub">${esc(PROV_COMMON)}</p></details>`:`<p class="sub">${esc(PROV_COMMON)}</p>`}<p class="sub">Utan synk fungerar appen ändå, men bara på en enhet. Exportera då en säkerhetskopia ibland.</p>`);
  $('#sNow').onclick=loginAndSync;
  const o=$('#sOut');if(o)o.onclick=()=>{P.logout();syncErr='';syncUI();renderSyncBox()};
  b.querySelectorAll('[data-prov]').forEach(x=>x.onclick=()=>{if(x.dataset.prov===P.id)return;ls.set('fd_provider',x.dataset.prov);syncErr='';
    toast(`Synkar nu via ${PROV[x.dataset.prov].name}. Logga in för att flytta dit dagboken.`);syncUI();renderSyncBox()});
}
let gpCancel=false;
async function pickGooglePhotos(){
  const st=$('#gpStatus'),myE=E;let win=null;gpCancel=false;
  if(tokenValid())win=window.open('','gphotos');
  try{
    await login();
    st.textContent='Öppnar Google Foto…';
    const s=await (await gfetch('https://photospicker.googleapis.com/v1/sessions',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json();
    const uri=s.pickerUri+'/autoclose';
    if(win&&!win.closed)win.location.href=uri;else win=window.open(uri,'gphotos');
    st.innerHTML=`Välj bilder i Google Foto och tryck Klar. ${win?'':`<a class="btn small" href="${esc(uri)}" target="_blank" rel="noopener">Öppna Google Foto</a>`} <button type="button" class="btn small" id="gpCancel">Avbryt</button>`;
    $('#gpCancel').onclick=()=>{gpCancel=true};
    const iv=(parseFloat(s.pollingConfig?.pollInterval)||4)*1000,deadline=Date.now()+(parseFloat(s.pollingConfig?.timeoutIn)||900)*1000;
    let sess=s;
    while(!sess.mediaItemsSet){if(gpCancel||E!==myE||Date.now()>deadline)throw new Error('Avbrutet');await sleep(iv);sess=await (await gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id)).json()}
    let items=[],pt='';do{const j=await (await gfetch(`https://photospicker.googleapis.com/v1/mediaItems?sessionId=${s.id}&pageSize=100${pt?'&pageToken='+pt:''}`)).json();items.push(...(j.mediaItems||[]));pt=j.nextPageToken}while(pt);
    items=items.filter(i=>i.type!=='VIDEO'&&i.mediaFile?.baseUrl);
    for(let i=0;i<items.length;i++){if(E!==myE)return;st.textContent=`Hämtar bild ${i+1} av ${items.length}…`;
      const b=await (await gfetch(items[i].mediaFile.baseUrl+'=w2048-h2048')).blob();let h=null;
      if(items[i].createTime){const d=new Date(items[i].createTime);h={date:localDate(d)+' '+d.toTimeString().slice(0,5)};E.hints.push(h)}
      await addBlob(await shrink(b),h);
      renderPhotos()}
    gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id,{method:'DELETE'}).catch(()=>{});
    st.textContent=`${items.length} bild${items.length===1?'':'er'} hämtade från Google Foto.`;showHint();
  }catch(e){
    if(win&&!win.closed&&gpCancel)win.close();
    if(E===myE)st.innerHTML=`<span class="err">${esc(e.message==='login'?'Logga in igen och försök på nytt.':e.message==='Failed to fetch'?'Bilden gick inte att hämta från Google Foto i den här webbläsaren. Använd Ladda upp bilder istället.':e.message)}</span>`;
  }
}

/* ---------- hitta saknade pass i bilder ----------
   Läser tagningstid (EXIF DateTimeOriginal) och plats ur bildfiler, eller tagningstid ur Google Foto (där tar Google
   bort platsen). Bilderna grupperas per tur och jämförs med passen. Inget skapas automatiskt: varje förslag öppnas
   som ett nytt pass som användaren själv sparar. Förslag som avfärdats sparas i fd_photoskip. */
let fmState=null;
const FM_NEAR=5000;
const fmSkip=()=>{try{return new Set(JSON.parse(ls.get('fd_photoskip')||'[]'))}catch{return new Set()}};
const fmKey=c=>c.days[0]+'|'+(c.lat!=null?c.lat.toFixed(2)+','+c.lon.toFixed(2):'');
/* Avfärdade bilder sparas en och en (fd_photoskip2), så att turen hålls borta även om bilderna väljs i en annan uppsättning
   och turen därför delas upp lite annorlunda. En tur räknas som avfärdad när minst hälften av bilderna är det. */
const fmPk=x=>x.date+' '+x.time+'|'+(x.name||'');
const fmSkipP=()=>{try{return new Set(JSON.parse(ls.get('fd_photoskip2')||'[]'))}catch{return new Set()}};
const fmIsSkipped=(c,sk,sp)=>sk.has(fmKey(c))||c.items.filter(x=>sp.has(fmPk(x))).length*2>=c.items.length;
function fmDoSkip(c){const s=fmSkip();s.add(fmKey(c));ls.set('fd_photoskip',JSON.stringify([...s].slice(-2000)));
  const p=fmSkipP();for(const x of c.items)p.add(fmPk(x));ls.set('fd_photoskip2',JSON.stringify([...p].slice(-20000)))}
/* Listan sparas (utan bilderna själva) i fd_fmlist så att den finns kvar tills man gått igenom den */
function fmSave(){if(!fmState)return;const S=fmState;
  ls.set('fd_fmlist',JSON.stringify({src:S.src,n:S.n,skip:S.skip,at:S.at||0,items:S.items.map(({date,time,lat,lon,name,gp})=>({date,time,lat,lon,name,...(gp?{gp}:{})}))}))}
function fmLoad(){try{const j=JSON.parse(ls.get('fd_fmlist')||'null');if(j&&Array.isArray(j.items)&&j.items.length){fmState={...j,restored:true,clusters:fmCluster(j.items.map(x=>({...x})))}}}catch{}}
/* Packar upp JPEG-filer ur en zip (som Google Foto ger när man laddar ner flera bilder). */
/* ---------- Importera vatten: Google Maps (via Google Takeout), KML/KMZ, GeoJSON och GPX ---------- */
const wiOf=w=>waterinfo.find(x=>normS(x.water)===normS(w));
const wiPos=w=>{const r=wiOf(w);return r&&r.lat!=null?{lat:+r.lat,lon:+r.lon}:null};
const SWE={lat:62.5,lon:16};
const pinWater=(w,cur,done)=>openPos({pos:cur},{water:w},done,{title:'Var ligger '+(w||'vattnet')+'?',what:'vattnet ligger',gps:true,noSwim:true,center:SWE,zoom:5});
/* Koordinater i en Google Maps-länk: !3d…!4d… (platsen), annars @lat,lon, /search/lat,lon eller q=lat,lon */
function gmCoords(u){if(!u)return null;try{u=decodeURIComponent(String(u))}catch{u=String(u)}
  const m=u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||u.match(/[@/=:](-?\d{1,2}\.\d{3,}),\s*\+?(-?\d{1,3}\.\d{3,})/);if(!m)return null;
  const lat=+m[1],lon=+m[2];return Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat||lon)?{lat:+lat.toFixed(6),lon:+lon.toFixed(6)}:null}
function parseCsvText(t){const R=[];let row=[],f='',q=false;t=t.replace(/^\uFEFF/,'');
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);R.push(row);row=[];f=''}else f+=c}
  if(f||row.length){row.push(f);R.push(row)}return R}
/* Läser en fil och ger platser [{name,lat,lon,note,list}] */
async function placesFrom(name,blob){const ext=(name.match(/\.([a-z]+)$/i)||[])[1]?.toLowerCase(),list=name.split('/').pop().replace(/\.[^.]+$/,''),out=[];
  if(ext==='zip'||ext==='kmz'){for(const x of await unzipFiles(blob,/\.(json|geojson|csv|kml|gpx)$/i)){if(/review|recension|kommentar|comment/i.test(x.name))continue;out.push(...await placesFrom(ext==='kmz'?list+'.kml':x.name,x.blob))}return out}
  const txt=await blob.text();
  if(ext==='json'||ext==='geojson'){let j;try{j=JSON.parse(txt)}catch{return out}
    for(const f of j&&j.type==='FeatureCollection'?j.features||[]:[]){const pr=f.properties||{},c=f.geometry?.coordinates;
      let pos=Array.isArray(c)&&(+c[0]||+c[1])?{lat:+(+c[1]).toFixed(6),lon:+(+c[0]).toFixed(6)}:null;pos=pos||gmCoords(pr.google_maps_url||pr['Google Maps URL']);
      const nm=pr.location?.name||pr.Title||pr.title||pr.name||pr.Name||'';out.push({name:String(nm).trim(),...pos,note:pr.location?.address||'',list})}}
  else if(ext==='csv'){const R=parseCsvText(txt).filter(r=>r.some(x=>x.trim()));if(!R.length)return out;const h=R[0].map(x=>x.trim().toLowerCase());
    const col=(...k)=>h.findIndex(x=>k.includes(x)),hasH=col('title','titel','name','namn','url','webbadress')>=0;
    let ni=col('title','titel','name','namn'),ui=col('url','webbadress','länk'),oi=col('note','anteckning','comment','kommentar');if(ni<0)ni=0;
    for(const r of hasH?R.slice(1):R){const hi=ui>=0?ui:r.findIndex(x=>/^https?:/.test(x||'')),u=hi>=0?r.slice(hi).join(','):'';const pos=gmCoords(u);const nm=(r[ni]||'').trim();if(!nm&&!pos)continue;out.push({name:nm,...pos,note:(oi>=0?r[oi]:'')||'',list})}}
  else if(ext==='kml'){const doc=new DOMParser().parseFromString(txt,'application/xml');
    for(const pm of doc.getElementsByTagName('Placemark')){const nm=(pm.getElementsByTagName('name')[0]?.textContent||'').trim(),c=(pm.getElementsByTagName('coordinates')[0]?.textContent||'').trim().split(/\s+/)[0].split(',');
      const pos=c.length>=2&&isFinite(+c[0])&&isFinite(+c[1])&&c[0]!==''?{lat:+(+c[1]).toFixed(6),lon:+(+c[0]).toFixed(6)}:null;out.push({name:nm,...pos,note:'',list})}}
  else if(ext==='gpx'){for(const w of parseGpx(txt))if(w.kind==='wpt')out.push({name:w.name,lat:+w.lat.toFixed(6),lon:+w.lon.toFixed(6),note:'',list})}
  return out}
const GEO_KIND={LK:'sjö',LKS:'sjöar',LKN:'sjö',STM:'vattendrag',STMI:'vattendrag',RSV:'reservoar',PND:'damm',PNDS:'dammar',BAY:'vik',COVE:'vik',CHN:'kanal',CNL:'kanal',SD:'sund',INLT:'vik'};
let wiState=null;
function openWaterImport(){wiState={rows:[]};const d=$('#wiDlg');wiRender();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}}
function wiExisting(){const m=new Map();for(const w of allWaters())m.set(normS(w),w);return m}
function wiRender(){const d=$('#wiDlg'),S=wiState,ex=wiExisting();
  for(const r of S.rows){r.exists=ex.get(normS(r.name))||null;if(r.exists)r.on=false}
  const lists=[...new Set(S.rows.map(r=>r.list))],nOn=S.rows.filter(r=>r.on&&r.name.trim()).length,nEx=S.rows.filter(r=>r.exists).length;
  const row=(r,i)=>{const pos=r.lat!=null?{lat:r.lat,lon:r.lon}:null;
    return `<div class="wirow${r.exists?' wiex':''}" data-i="${i}"><input type="checkbox" data-wion aria-label="Ta med ${esc(r.name||'platsen')}"${r.on?' checked':''}${r.exists?' disabled':''}>
      <div class="wimain"><input data-winame value="${esc(r.name)}" aria-label="Vattnets namn" placeholder="Namn saknas"${r.exists?' disabled':''}>
      <div class="sub">${r.exists?`Finns redan i dagboken${normS(r.exists)===normS(r.name)&&r.exists!==r.name?' ('+esc(r.exists)+')':''}`:pos?`📍 ${posTxt(pos)}${r.posSrc?' ('+esc(r.posSrc)+')':''}${r.near?' · ligger nära '+esc(r.near):''}`:'Ingen position i filen'}</div>
      ${r.exists?'':`<div class="wiact">${!pos?`<select data-wigeo aria-label="Position för ${esc(r.name)}"><option value="">${r.geo||!r.on?'Utan position':'Söker förslag…'}</option>${(r.geo||[]).map((g,k)=>`<option value="${k}">${esc([g.name,GEO_KIND[g.feature_code],g.admin2,g.admin1,g.country_code!=='SE'?g.country:''].filter(Boolean).join(', '))}</option>`).join('')}<option value="map">Välj på kartan…</option></select>`:`<button type="button" class="btn small" data-wimap>Ändra på kartan</button>`}</div>`}</div></div>`};
  $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Importera vatten</h2>
    ${S.rows.length?'':`<p class="sub"><b>Från en lista i Google Maps:</b> gå till <a href="https://takeout.google.com/" target="_blank" rel="noopener">takeout.google.com</a>, tryck <i>Avmarkera alla</i>, kryssa i <b>Sparat</b> (dina listor) och <b>Maps (dina platser)</b> (stjärnmärkta platser) och skapa exporten. Välj sedan zip-filen här. En delad länk till listan går inte att läsa, eftersom appen inte har någon server.</p>
    <p class="sub">KML/KMZ från Google My Maps, GeoJSON och GPX-filer går också.</p>`}
    <div class="row"><label class="btn${S.rows.length?'':' primary'}">${S.rows.length?'Välj fler filer':'Välj fil'}<input type="file" id="wiFile" accept=".zip,.json,.geojson,.csv,.kml,.kmz,.gpx" multiple hidden></label><span class="sub" id="wiStatus">${esc(S.msg||'')}</span></div>
    ${S.rows.length?`<p class="sub">${S.rows.length} platser${nEx?`, varav ${nEx} finns redan och läggs inte till`:''}. Vatten utan position kan du ge en plats nu eller senare under Vattendrag. Inget sparas förrän du trycker Lägg till.</p>
      ${lists.map(l=>{const ix=S.rows.map((r,i)=>r.list===l?i:-1).filter(i=>i>=0);return `<div class="wigrp"><h3>${esc(l)} <span class="sub">(${ix.length})</span> <button type="button" class="btn small" data-wiall="${esc(l)}">Alla</button> <button type="button" class="btn small" data-winone="${esc(l)}">Inga</button></h3>${ix.map(i=>row(S.rows[i],i)).join('')}</div>`}).join('')}`:''}
    <div class="row wbtns"><button type="button" class="btn" id="wiClose">${S.rows.length?'Avbryt':'Stäng'}</button>${S.rows.length?`<button type="button" class="btn primary" id="wiSave"${nOn?'':' disabled'}>Lägg till ${nOn} vatten</button>`:''}</div>`;
  $('#wiClose').onclick=()=>d.close();
  $('#wiFile').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;S.msg='Läser…';$('#wiStatus').textContent=S.msg;
    let L=[];try{for(const f of files)L.push(...await placesFrom(f.name,f))}catch(err){S.msg='Filen gick inte att läsa';wiRender();return}
    const seen=new Set(S.rows.map(r=>normS(r.name)));let added=0;
    for(const x of L){const k=normS(x.name);if(!k&&x.lat==null)continue;if(k&&seen.has(k)){const o=S.rows.find(r=>normS(r.name)===k);if(o&&o.lat==null&&x.lat!=null){o.lat=x.lat;o.lon=x.lon}continue}if(k)seen.add(k);
      S.rows.push({name:x.name||'',lat:x.lat??null,lon:x.lon??null,list:x.list||'Fil',on:true,near:null});added++}
    S.msg=added?'':(L.length?'Inga nya platser i filen':'Hittade inga platser i filen');wiNear();wiRender();wiGeo()};
  if(!S.rows.length)return;
  const rowOf=el=>S.rows[+el.closest('.wirow').dataset.i];
  d.querySelectorAll('[data-wion]').forEach(b=>b.onchange=()=>{const r=rowOf(b);r.on=b.checked;wiCount();if(r.on&&!r.geo&&r.lat==null){wiRender();wiGeo()}});
  d.querySelectorAll('[data-winame]').forEach(b=>b.onchange=()=>{const r=rowOf(b),n=b.value.trim();if(n!==r.name)r.geo=null;r.name=n;wiRender();wiGeo()});
  d.querySelectorAll('[data-wiall],[data-winone]').forEach(b=>b.onclick=()=>{const l=b.dataset.wiall??b.dataset.winone;for(const r of S.rows)if(r.list===l&&!r.exists)r.on=b.dataset.wiall!=null;wiRender();wiGeo()});
  const pick=r=>pinWater(r.name,r.lat!=null?{lat:r.lat,lon:r.lon}:(r.geo&&r.geo[0]?{lat:r.geo[0].latitude,lon:r.geo[0].longitude}:null),pos=>{if(pos){r.lat=pos.lat;r.lon=pos.lon;r.posSrc='vald på kartan'}else{r.lat=r.lon=null;r.posSrc=null}wiNear();wiRender()});
  d.querySelectorAll('[data-wigeo]').forEach(s=>s.onchange=()=>{const r=rowOf(s);if(s.value==='map'){s.value='';pick(r);return}const g=r.geo?.[+s.value];if(!g)return;r.lat=+(+g.latitude).toFixed(6);r.lon=+(+g.longitude).toFixed(6);r.posSrc='sökträff, kontrollera';wiNear();wiRender()});
  d.querySelectorAll('[data-wimap]').forEach(b=>b.onclick=()=>pick(rowOf(b)));
  $('#wiSave').onclick=wiSave}
function wiCount(){const n=wiState.rows.filter(r=>r.on&&!r.exists&&r.name.trim()).length,b=$('#wiSave');if(b){b.textContent=`Lägg till ${n} vatten`;b.disabled=!n}}
/* Platser nära ett vatten som redan finns (inom 300 m) kryssas ur, men kan kryssas i igen */
function wiNear(){const known=allWaters().map(w=>({w,p:waterPos(w)})).filter(x=>x.p);
  for(const r of wiState.rows){if(r.lat==null||r.exists){r.near=null;continue}const n=known.find(x=>distM(x.p,{lat:r.lat,lon:r.lon})<300);const was=r.near;r.near=n?n.w:null;if(r.near&&!was)r.on=false}}
/* Förslag på position för ikryssade platser som saknar den i filen (bara de som ska sparas, så att stora listor går fort).
   Användaren väljer själv, inget väljs automatiskt. Bara en sökning i taget; nya ikryssningar tas med i samma varv. */
async function wiGeo(){const S=wiState;if(!S||S.geoBusy)return;S.geoBusy=true;
  try{for(;;){if(S!==wiState)return;const r=S.rows.find(r=>r.on&&!r.geo&&r.lat==null&&!r.exists&&r.name);if(!r)break;const nm=r.name;
  try{const j=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=sv&name='+encodeURIComponent(nm))).json();
    const g=(j.results||[]).sort((a,b)=>(b.country_code==='SE')-(a.country_code==='SE')||(!!GEO_KIND[b.feature_code])-(!!GEO_KIND[a.feature_code]));if(r.name===nm)r.geo=g}catch{if(r.name===nm)r.geo=[]}
  if(wiIdle())wiRender()}}finally{S.geoBusy=false}
  if(S===wiState&&wiIdle())wiRender()}
const wiIdle=()=>{const a=document.activeElement;return $('#wiDlg').open&&!(a&&$('#wiDlg').contains(a)&&a.matches('[data-winame],select'))};
/* Nytt vatten direkt under Vattendrag: namn och valfri plats. Sparas som waterinfo (src 'import') så att det syns utan pass. */
function openNewWater(){const d=$('#wiDlg');let pos=null;wiState=null;
  $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Nytt vatten</h2>
    <label class="nwl">Namn<input id="nwName" placeholder="t.ex. Karpdammen" autocomplete="off"></label>
    <p class="sub" id="nwMsg"></p>
    <div class="row"><button type="button" class="btn" id="nwPos">📍 Sätt plats på kartan</button><span class="sub" id="nwPosTxt">Platsen är valfri, men behövs för väder.</span></div>
    <p class="sub">Swim lägger du till inne i vattnet med + Nytt swim.</p>
    <div class="row wbtns"><button type="button" class="btn" id="nwCancel">Avbryt</button><button type="button" class="btn primary" id="nwSave" disabled>Spara</button></div>`;
  const chk=()=>{const n=$('#nwName').value.trim(),ex=n&&wiExisting().get(normS(n));$('#nwMsg').textContent=ex?`${ex} finns redan.`:'';$('#nwSave').disabled=!n||!!ex};
  $('#nwName').oninput=chk;
  $('#nwPos').onclick=()=>pinWater($('#nwName').value.trim(),pos,np=>{pos=np||null;$('#nwPosTxt').textContent=pos?'📍 '+posTxt(pos):'Platsen är valfri, men behövs för väder.';$('#nwPos').textContent=pos?'📍 Ändra plats':'📍 Sätt plats på kartan'});
  $('#nwCancel').onclick=()=>d.close();
  $('#nwSave').onclick=async()=>{chk();if($('#nwSave').disabled)return;const w=$('#nwName').value.trim(),now=new Date().toISOString();
    const rec={id:uid(),kind:'waterinfo',water:w,src:'import',createdAt:now,updatedAt:now};if(pos){rec.lat=pos.lat;rec.lon=pos.lon}
    await put('passes',rec);all.push(rec);refresh();d.close();render();toast(w+' lades till');autoSync();openWaterView(w)};
  if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}setTimeout(()=>$('#nwName')?.focus(),50)}
async function wiSave(){const S=wiState,ex=wiExisting(),now=new Date().toISOString();let n=0;
  for(const r of S.rows){const w=r.name.trim();if(!r.on||!w||ex.has(normS(w)))continue;ex.set(normS(w),w);
    const rec={id:uid(),kind:'waterinfo',water:w,src:'import',createdAt:now,updatedAt:now};if(r.lat!=null){rec.lat=r.lat;rec.lon=r.lon}
    await put('passes',rec);all.push(rec);n++}
  refresh();$('#wiDlg').close();wiState=null;render();toast(n===1?'1 vatten lades till':n+' vatten lades till');autoSync()}
async function unzipImages(file){return (await unzipFiles(file,/\.(jpe?g|heic|heif)$/i)).map(x=>new File([x.blob],x.name.split('/').pop(),{type:/\.jpe?g$/i.test(x.name)?'image/jpeg':'image/heic'}))}
/* Packar upp de filer i en zip vars namn matchar re. Ger [{name,blob}] med hela sökvägen i zip-filen. */
async function unzipFiles(file,re){
  const buf=await file.arrayBuffer(),v=new DataView(buf),out=[];
  let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)return out;
  let o=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);
  for(let i=0;i<n&&v.getUint32(o,true)===0x02014b50;i++){
    const meth=v.getUint16(o+10,true),csz=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),xl=v.getUint16(o+30,true),cl=v.getUint16(o+32,true),lo=v.getUint32(o+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,o+46,nl));o+=46+nl+xl+cl;
    if(!re.test(name)||name.startsWith('__MACOSX'))continue;
    const start=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=new Blob([new Uint8Array(buf,start,csz)]);
    try{const blob=meth===0?raw:meth===8&&window.DecompressionStream?await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():null;
      if(blob)out.push({name,blob})}catch{}
  }
  return out}
/* Grupperar bilder till turer: samma tur om det gått kort tid sedan förra bilden och platsen stämmer. */
function fmCluster(items){
  items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const ms=x=>new Date(x.date+'T'+(x.time||'12:00')+':00').getTime(),C=[];
  for(const it of items){
    const ok=c=>{const gap=(ms(it)-ms(c.items[c.items.length-1]))/36e5;return (it.lat==null||c.lat==null||distM(it,c)<=3000)&&gap<=(it.lat!=null&&c.lat!=null?30:14)};
    /* Helst en tur med samma plats, annars den senaste som passar */
    const c=C.slice(-6).reverse().find(c=>ok(c)&&it.lat!=null&&c.lat!=null)||C.slice(-6).reverse().find(ok);
    if(c){c.items.push(it);if(c.lat==null&&it.lat!=null){c.lat=it.lat;c.lon=it.lon}}
    else C.push({items:[it],lat:it.lat??null,lon:it.lon??null})}
  for(const c of C){const d=new Set(c.items.map(x=>x.date));c.days=[...d].sort();c.first=c.items[0];c.last=c.items[c.items.length-1];
    const g=c.items.filter(x=>x.lat!=null);if(g.length){c.lat=g.reduce((t,x)=>t+x.lat,0)/g.length;c.lon=g.reduce((t,x)=>t+x.lon,0)/g.length}}
  return C}
/* Finns redan ett pass för turen? Samma dag, eller inom 6 timmar från passets tider (nattpass utan slutdatum räknas till morgonen efter),
   och på samma ställe om båda har plats. Passets plats tas från passet, annars från swimmet. */
const fmMs=(d,t)=>new Date(d+'T'+(t||'12:00')+':00').getTime();
function fmWin(p){const e=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;let a=fmMs(p.date,p.start||'00:00'),b=fmMs(e,p.end||'23:59');if(b<a)b+=864e5;return [a,b]}
const fmPassPos=p=>p.lat!=null&&p.lon!=null?{lat:+p.lat,lon:+p.lon}:swimPos(p.water,p.spot);
const fmNearPos=(c,p)=>{const q=fmPassPos(p);return c.lat==null||!q||distM(c,q)<=FM_NEAR};
const fmCovered=c=>{const a=fmMs(c.first.date,c.first.time),b=fmMs(c.last.date,c.last.time);
  return passes.some(p=>{if(p.sample||!p.date||!fmNearPos(c,p))return false;if(passDays(p).some(d=>c.days.includes(d)))return true;const [s,e]=fmWin(p);return a<=e+6*36e5&&b>=s-6*36e5})};
/* Pass några dagar ifrån som kanske är samma tur (fel datum i passet eller i kameran) */
const fmMaybe=c=>passes.filter(p=>!p.sample&&p.date&&fmNearPos(c,p)&&Math.abs(fmMs(p.date)-fmMs(c.days[0]))<=2.5*864e5).sort((x,y)=>Math.abs(fmMs(x.date)-fmMs(c.days[0]))-Math.abs(fmMs(y.date)-fmMs(c.days[0])))[0];
function fmPlace(c){if(c.lat==null)return null;let best=null;for(const k of knownPlaces()){const d=distM(c,k);if(d<=3000&&(!best||d<best.d))best={...k,d}}return best}
async function fmFromFiles(files){
  const st=$('#fmStatus');let list=[];
  for(const f of files){if(/\.zip$/i.test(f.name)||f.type==='application/zip'){st.textContent=`Packar upp ${f.name}…`;list.push(...await unzipImages(f))}else list.push(f)}
  const items=[],skip={nodate:0,unread:0,cr3:0};
  for(let i=0;i<list.length;i++){if(i%20===0){st.textContent=`Läser bild ${i+1} av ${list.length}…`;await sleep(0)}
    const f=list[i];const x=await exifInfo(f);
    if(!x){const h=new Uint8Array(await f.slice(0,2).arrayBuffer());if(h[0]===0xFF&&h[1]===0xD8||notJpeg(f))skip.nodate++;else skip.unread++;continue}
    if(!x.orig||!x.date){skip.nodate++;continue}
    const [date,time]=x.date.split(' ');items.push({date,time,lat:x.lat??null,lon:x.lon??null,file:f,name:f.name})}
  /* Samma bild som både RAW/HEIC och JPEG (samma namn och tid) räknas en gång: JPEG-filen behålls */
  const base=it=>it.name.replace(/\.[^.]+$/,'').toLowerCase()+'|'+it.date+' '+it.time,jp=new Set(items.filter(it=>!notJpeg(it.file)).map(base));
  const out=items.filter(it=>!notJpeg(it.file)||!jp.has(base(it)));
  return {items:out,skip,src:'file',n:list.length-(items.length-out.length)}}
async function fmFromGoogle(win){
  const st=$('#fmStatus');gpCancel=false;
  await login();st.textContent='Öppnar Google Foto…';
  const s=await (await gfetch('https://photospicker.googleapis.com/v1/sessions',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json();
  const uri=s.pickerUri+'/autoclose';if(win&&!win.closed)win.location.href=uri;else win=window.open(uri,'gphotos');
  st.innerHTML=`Välj bilderna i Google Foto och tryck Klar. ${win?'':`<a class="btn small" href="${esc(uri)}" target="_blank" rel="noopener">Öppna Google Foto</a>`} <button type="button" class="btn small" id="fmGpCancel">Avbryt</button>`;
  $('#fmGpCancel').onclick=()=>{gpCancel=true};
  const iv=(parseFloat(s.pollingConfig?.pollInterval)||4)*1000,deadline=Date.now()+(parseFloat(s.pollingConfig?.timeoutIn)||900)*1000;let sess=s;
  while(!sess.mediaItemsSet){if(gpCancel||Date.now()>deadline)throw new Error('Avbrutet');await sleep(iv);sess=await (await gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id)).json()}
  let all0=[],pt='';do{const j=await (await gfetch(`https://photospicker.googleapis.com/v1/mediaItems?sessionId=${s.id}&pageSize=100${pt?'&pageToken='+pt:''}`)).json();all0.push(...(j.mediaItems||[]));pt=j.nextPageToken}while(pt);
  const items=[],skip={nodate:0,unread:0};
  for(const m of all0){if(m.type==='VIDEO'||!m.mediaFile?.baseUrl)continue;const md=m.mediaFile.mediaFileMetadata||{};
    /* Utan kamera i metadatan är bilden troligen omsparad (skärmdump, Messenger m.m.), och då kan tiden vara fel. */
    if(!m.createTime||!(md.cameraMake||md.cameraModel)){skip.nodate++;continue}
    const d=new Date(m.createTime);items.push({date:localDate(d),time:d.toTimeString().slice(0,5),lat:null,lon:null,gp:m.mediaFile.baseUrl,name:m.mediaFile.filename})}
  return {items,skip,src:'google',n:all0.length,at:Date.now()}}
const fmUi={sort:'new',year:'',show:25};
/* Miniatyr eller större bild av en bild i ett förslag. Från Google Foto hämtas den med inloggningen (adressen gäller en timme). */
/* Förhandsbilder (ca 480 px) sparas i meta ('fmth:'+fmPk) så att listan visar bilderna även efter en omstart,
   när bildfilerna inte finns kvar och Google Fotos länkar slutat gälla (efter en timme). */
const FMTH='fmth:';
const fmThumbGet=it=>getOne('meta',FMTH+fmPk(it)).then(r=>r&&r.v||null).catch(()=>null);
const fmThumbPut=(it,b)=>put('meta',{k:FMTH+fmPk(it),v:b}).catch(()=>{});
const fmThumbClear=()=>tx('meta','readwrite',st=>st.delete(IDBKeyRange.bound(FMTH,FMTH+'\uffff'))).catch(()=>{});
const fmLive=it=>!!it.file||!!(it.gp&&fmState&&Date.now()-fmState.at<55*6e4);
async function fmImgUrl(it,big){
  const k=big?'bigUrl':'url';if(it[k])return it[k];
  if(it.file){if(!it.url){const b=await fmFileJpeg(it);it.url=URL.createObjectURL(b);fmThumbGet(it).then(async h=>{if(!h)fmThumbPut(it,await shrink(b,480,.7))})}return it.url}
  if(fmLive(it)){const b=await (await gfetch(it.gp+(big?'=w1600-h1600':'=w480-h480'))).blob();if(!big)fmThumbPut(it,b);it[k]=URL.createObjectURL(b);return it[k]}
  const h=await fmThumbGet(it);if(!h)return null;it.url=it.url||URL.createObjectURL(h);if(big)it.small=true;return it.url}
let fmQ=Promise.resolve();
function fmThumbs(root){
  const S=fmState,load=im=>{const [i,j]=im.dataset.fmimg.split('-').map(Number),it=S.clusters[i].items[j];
    fmQ=fmQ.then(()=>im.isConnected?fmImgUrl(it,false).then(u=>{if(u)im.src=u;else im.classList.add('gone')}).catch(()=>im.classList.add('gone')):null)};
  const io=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);load(e.target)}}),{rootMargin:'300px'}):null;
  root.querySelectorAll('[data-fmimg]').forEach(im=>{io?io.observe(im):load(im);im.onclick=()=>{const [i,j]=im.dataset.fmimg.split('-').map(Number);fmBig(S.clusters[i],j)}})}
/* Större bild, bläddra mellan turens bilder */
function fmBig(c,j){
  const box=document.createElement('div');box.className='fmbig';box.setAttribute('role','dialog');
  box.innerHTML=`<div class="fmbig-top"><span id="fmbN"></span><button type="button" class="btn small" id="fmbX">✕ Stäng</button></div><div class="fmbig-img"><img alt=""><button class="lbx-nav prev" aria-label="Föregående">‹</button><button class="lbx-nav next" aria-label="Nästa">›</button></div><div class="fmbig-cap" id="fmbCap"></div>`;
  $('#fmDlg').append(box);
  const show=async()=>{const it=c.items[j],im=box.querySelector('img');box.querySelector('#fmbN').textContent=`${j+1} / ${c.items.length}`;box.querySelector('#fmbCap').textContent=`${shortDate(it.date)} kl ${it.time}${it.name?' · '+it.name:''}`;
    box.querySelector('.prev').hidden=j===0;box.querySelector('.next').hidden=j===c.items.length-1;im.removeAttribute('src');
    try{const u=await fmImgUrl(it,true);if(u){im.src=u;if(it.small)box.querySelector('#fmbCap').textContent+=' · förhandsbild, välj bilderna igen för full storlek'}else box.querySelector('#fmbCap').textContent+=' · bilden kunde inte hämtas, välj bilderna igen'}catch{}};
  const go=d=>{const n=j+d;if(n>=0&&n<c.items.length){j=n;show()}};
  box.querySelector('.prev').onclick=()=>go(-1);box.querySelector('.next').onclick=()=>go(1);box.querySelector('#fmbX').onclick=()=>box.remove();
  box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();box.remove()}});
  box.tabIndex=-1;box.focus();show()}
function fmRender(){
  const b=$('#fmBody'),S=fmState,sk=fmSkip(),sp=fmSkipP();
  const intro=`<h2 id="fmTitle" tabindex="-1" autofocus>Hitta saknade pass</h2>
    <p>Välj bilder från dina fisketurer, så letar appen efter turer som saknar pass. Inget skapas av sig självt: du ser förslagen och väljer själv.</p>
    <div class="row"><label class="btn primary">Välj bildfiler<input type="file" id="fmFiles" accept="image/jpeg,.jpg,.jpeg,.heic,.heif,image/heic,image/heif,.cr3,.zip,application/zip,.nef,.nrw,.cr2,.arw,.srf,.sr2,.dng,.orf,.rw2,.pef,.raf,.3fr,.erf,.kdc,.mrw,.srw,.iiq" multiple hidden></label>${'webkitdirectory' in document.createElement('input')&&!/iPhone|iPad|iPod/.test(navigator.userAgent)?'<label class="btn">Välj en mapp<input type="file" id="fmDir" webkitdirectory multiple hidden></label>':''}${clientId()?'<button type="button" class="btn" id="fmGoogle">Från Google Foto</button>':''}</div>
    <p class="sub"><b>Bildfiler</b> ger både tid och plats, även RAW-filer (till exempel NEF, CR2, CR3, ARW, DNG, ORF och RAF) och HEIC från iPhone. HEIC-bilder visas bara i webbläsare som klarar formatet, till exempel Safari. <b>Välj en mapp</b> tar med alla bilder i mappen och dess undermappar. Välj fler mappar en i taget, de läggs till i listan. Du kan också dra flera mappar och bilder hit på en gång. På datorn kan du söka på till exempel "fisk" på photos.google.com, markera bilderna och välja Ladda ner. Zip-filen går att välja direkt här.${clientId()?' <b>Google Foto</b> ger bara datum, eftersom Google tar bort platsen när en app hämtar bilderna.':''}</p>
    <p class="sub">Bara kamerans tagningstid används. Bilder utan den, som skärmdumpar och bilder som skickats via Messenger eller WhatsApp, hoppas över så att de inte ger fel datum.</p>
    <p class="sub" id="fmStatus" aria-live="polite"></p>`;
  if(!S){b.innerHTML=intro;fmBind();return}
  const cov=S.clusters.filter(c=>fmCovered(c)).length,noPos=S.items.length&&!S.items.some(x=>x.lat!=null);
  const props=S.clusters.filter(c=>!c.done&&!fmIsSkipped(c,sk,sp)&&!fmCovered(c));
  if(!props.length){ls.del('fd_fmlist');fmThumbClear()}
  const noFile=S.items.some(x=>!fmLive(x));
  const years=[...new Set(props.map(c=>c.days[0].slice(0,4)))].sort().reverse();if(fmUi.year&&!years.includes(fmUi.year))fmUi.year='';
  const L=props.filter(c=>!fmUi.year||c.days[0].startsWith(fmUi.year)).sort((a,b)=>fmUi.sort==='many'?b.items.length-a.items.length:fmUi.sort==='old'?a.days[0].localeCompare(b.days[0]):(b.days[0]+b.first.time).localeCompare(a.days[0]+a.first.time));
  const sum=[`${S.n} bild${S.n===1?'':'er'} lästa`,`${S.clusters.length} tur${S.clusters.length===1?'':'er'}`,cov?`${cov} har redan pass`:'',S.skip.nodate?`${S.skip.nodate} saknar tagningstid och hoppades över`:'',S.skip.unread?`${S.skip.unread} kunde inte läsas (JPEG och de flesta RAW-format stöds, inte HEIC)`:'',S.skip.cr3?`${S.skip.cr3} CR3-filer stöds inte än`:''].filter(Boolean).join(', ');
  const old=S.src==='google'&&Date.now()-S.at>55*6e4;
  b.innerHTML=intro+`<p class="fmsum">${esc(sum)}.</p>`+
    (noPos?`<p class="sub fmnote">${S.src==='google'?'Bilderna från Google Foto har ingen plats, så förslagen jämförs bara med datum.':'Bilderna saknar plats. Har telefonen platstjänster avstängda för kameran sparas ingen position i bilden.'}</p>`:'')+
    (props.length?`<p class="sub fmnote">Listan sparas tills du gått igenom den${noFile?`. ${old?'Google Foto släpper bilderna efter en timme, och bildfiler':'Bildfilerna'} finns inte kvar efter en omstart, så du ser små förhandsbilder. För att få med bilderna i full storlek i passen: välj samma bilder igen. Det du redan avfärdat kommer inte tillbaka`:''}. <button type="button" class="btn small" id="fmClear">Rensa listan</button></p>`:'')+
    (props.length?`<h3 class="fmh">${props.length} möjliga pass saknas</h3>
      <div class="row fmctl"><select id="fmSort" aria-label="Sortering"><option value="new"${fmUi.sort==='new'?' selected':''}>Nyast först</option><option value="old"${fmUi.sort==='old'?' selected':''}>Äldst först</option><option value="many"${fmUi.sort==='many'?' selected':''}>Flest bilder</option></select>
        ${years.length>1?`<select id="fmYear" aria-label="År"><option value="">Alla år</option>${years.map(y=>`<option${fmUi.year===y?' selected':''}>${y}</option>`).join('')}</select>`:''}</div>
      <div class="fmlist">${L.slice(0,fmUi.show).map(c=>{const i=S.clusters.indexOf(c),pl=fmPlace(c),
      d0=c.days[0],d1=c.days[c.days.length-1],when=d0===d1?`${shortDate(d0)} kl ${c.first.time}${c.last.time!==c.first.time?'–'+c.last.time:''}`:`${shortDate(d0)} – ${shortDate(d1)}`;
      const sh=c.items.length<=5?c.items:[0,1,2,3].map(k=>c.items[Math.round(k*(c.items.length-1)/3)]);
      return `<div class="fmcard" data-fm="${i}"><div class="fmthumbs">${sh.map(x=>`<img data-fmimg="${i}-${c.items.indexOf(x)}" alt="Bild ${c.items.indexOf(x)+1}" tabindex="0">`).join('')}${c.items.length>sh.length?`<button type="button" class="fmmore" data-fmall="${i}">+${c.items.length-sh.length}</button>`:''}</div>
        <div class="fmtxt"><b>${esc(when)}</b><span class="sub">${c.items.length} bild${c.items.length===1?'':'er'} · ${pl?`nära ${esc(pl.water)}${pl.spot?' · '+esc(pl.spot):''} (${pl.d<1000?Math.round(pl.d/10)*10+' m':fmt(pl.d/1000,1)+' km'})`:c.lat!=null?`${fmt(c.lat,4)}, ${fmt(c.lon,4)}, inget känt vatten i närheten`:'plats saknas'}</span></div>
        ${(m=>m?`<p class="sub fmmaybe">Du har ett pass ${esc(shortDate(m.date))}${m.water?' vid '+esc(m.water):''}. Är det samma tur?</p>`:'')(fmMaybe(c))}
        <div class="row"><button type="button" class="btn small primary" data-fmnew="${i}">Skapa pass</button><button type="button" class="btn small" data-fmmask="${i}">Skapa mäskning</button>${(m=>m?`<button type="button" class="btn small" data-fmadd="${i}" data-pid="${esc(m.id)}">Lägg bilderna i det passet</button><button type="button" class="btn small" data-fmskip="${i}">Samma tur, har redan pass</button>`:'')(fmMaybe(c))}<button type="button" class="btn small" data-fmskip="${i}">Inte ett fiskepass</button></div></div>`}).join('')}</div>
      ${L.length>fmUi.show?`<button type="button" class="btn fmshow" id="fmShow">Visa fler (${L.length-fmUi.show} till)</button>`:''}`
    :`<p class="fmnone">${S.clusters.length?'Alla turer i bilderna har redan pass. Inget saknas.':'Inga bilder med tagningstid hittades.'}</p>`);
  fmBind();fmThumbs(b);
  const so=$('#fmSort');if(so)so.onchange=e=>{fmUi.sort=e.target.value;fmUi.show=25;fmRender()};
  const yr=$('#fmYear');if(yr)yr.onchange=e=>{fmUi.year=e.target.value;fmUi.show=25;fmRender()};
  const sm=$('#fmShow');if(sm)sm.onclick=()=>{fmUi.show+=25;const y=b.closest('dialog').scrollTop;fmRender();b.closest('dialog').scrollTop=y};
  b.querySelectorAll('[data-fmall]').forEach(x=>x.onclick=()=>fmBig(S.clusters[+x.dataset.fmall],0));
  const fc=$('#fmClear');if(fc)fc.onclick=()=>{ls.del('fd_fmlist');fmSet(null)};
  b.querySelectorAll('[data-fmskip]').forEach(x=>x.onclick=()=>{fmDoSkip(S.clusters[+x.dataset.fmskip]);const y=b.closest('dialog').scrollTop;fmRender();b.closest('dialog').scrollTop=y});
  b.querySelectorAll('[data-fmnew]').forEach(x=>x.onclick=()=>fmCreate(S.clusters[+x.dataset.fmnew]));
  b.querySelectorAll('[data-fmmask]').forEach(x=>x.onclick=()=>fmMask(S.clusters[+x.dataset.fmmask]));
  b.querySelectorAll('[data-fmadd]').forEach(x=>x.onclick=()=>fmAddTo(S.clusters[+x.dataset.fmadd],x.dataset.pid));
}
/* Går igenom släppta mappar rekursivt (zip tas bara med om den släpps direkt, inte inne i en mapp) */
async function dropFiles(ents){const out=[];
  const walk=async(en,top)=>{if(en.isFile){const f=await new Promise((res,rej)=>en.file(res,rej));if(top||!/\.zip$/i.test(f.name))out.push(f)}
    else if(en.isDirectory){const rd=en.createReader();for(;;){const L=await new Promise((res,rej)=>rd.readEntries(res,rej));if(!L.length)break;for(const x of L)await walk(x,false)}}};
  for(const en of ents)await walk(en,true);return out}
function fmBind(){
  const f=$('#fmFiles');if(f)f.onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;
    try{const r=await fmFromFiles(files);fmSet(r)}catch(err){$('#fmStatus').innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}};
  /* Dra och släpp: flera mappar (med undermappar) och filer på en gång */
  const dlg=$('#fmDlg');if(dlg&&!dlg._drop){dlg._drop=true;
    dlg.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();dlg.classList.add('fmdrop')}});
    dlg.addEventListener('dragleave',e=>{if(e.target===dlg)dlg.classList.remove('fmdrop')});
    dlg.addEventListener('drop',async e=>{e.preventDefault();dlg.classList.remove('fmdrop');const st=$('#fmStatus');
      const ents=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean),loose=ents.length?[]:[...e.dataTransfer.files];
      try{if(st)st.textContent='Letar efter bilder i mapparna…';const files=[...loose,...await dropFiles(ents)].filter(x=>/\.(jpe?g|zip)$/i.test(x.name)||notJpeg(x));
        if(!files.length){if(st)st.textContent='Inga bilder hittades.';return}
        fmSet(await fmFromFiles(files))}catch(err){if(st)st.innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}})}
  /* Hel mapp med undermappar: bara bildfiler tas med (inte zip, sidofiler och liknande) */
  const fd=$('#fmDir');if(fd)fd.onchange=async e=>{const files=[...e.target.files].filter(x=>/\.(jpe?g)$/i.test(x.name)||notJpeg(x));e.target.value='';
    if(!files.length){$('#fmStatus').textContent='Inga bilder i mappen.';return}
    try{const r=await fmFromFiles(files);fmSet(r)}catch(err){$('#fmStatus').innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}};
  const g=$('#fmGoogle');if(g)g.onclick=async()=>{let win=null;if(tokenValid())win=window.open('','gphotos');
    try{const r=await fmFromGoogle(win);fmSet(r)}catch(err){if(win&&!win.closed&&gpCancel)win.close();const el=$('#fmStatus');if(el)el.innerHTML=`<span class="err">${esc(err.message==='login'?'Logga in igen och försök på nytt.':err.message)}</span>`}};
}
function fmSet(r){const prev=fmState;if(prev)for(const c of prev.clusters)for(const x of c.items){if(x.url)URL.revokeObjectURL(x.url);if(x.bigUrl)URL.revokeObjectURL(x.bigUrl)}fmUi.year='';fmUi.show=25;
  if(!r){fmState=null;fmThumbClear();fmRender();return}
  /* Nya bilder läggs till i den sparade listan; samma bild två gånger räknas en gång (den nya, som har bilden kvar) */
  if(prev){const have=new Set(r.items.map(fmPk)),keep=prev.items.filter(x=>!have.has(fmPk(x))).map(({url,bigUrl,...x})=>x);
    if(keep.length)r={...r,items:[...r.items,...keep],n:r.n+keep.length,skip:{nodate:r.skip.nodate+(prev.skip?.nodate||0),unread:r.skip.unread+(prev.skip?.unread||0),cr3:(r.skip.cr3||0)+(prev.skip?.cr3||0)},at:r.at||prev.at}}
  fmState={...r,clusters:fmCluster(r.items)};fmSave();fmRender()}
/* Öppnar ett nytt pass ifyllt från bilderna. Det sparas först när användaren trycker Spara. */
async function fmCreate(c){
  const d=$('#fmDlg'),pl=fmPlace(c),d0=c.days[0],d1=c.days[c.days.length-1];
  const p={id:uid(),date:d0,start:c.first.time||'',end:c.last.time&&c.last.time!==c.first.time||d1>d0?c.last.time:'',water:pl?pl.water:'',spot:pl?pl.spot:'',lat:c.lat!=null?+c.lat.toFixed(6):null,lon:c.lon!=null?+c.lon.toFixed(6):null,notes:'',photos:[],catches:[]};
  if(d1>d0)p.dateEnd=d1;
  c.done=true;fmUi.scroll=d.scrollTop;d.close();openEdit(p,{isNew:true});if(E)E.fromFm=true;
  await fmAddPhotos(c);
  if(!p.water)toast('Skriv in vilket vatten det var');
}
/* Mäskning från bilderna: ny mäskning med turens datum, klockslag, plats och bilder. Turen avfärdas när den sparas. */
async function fmMask(c){
  const d=$('#fmDlg'),pl=fmPlace(c),last=pl?masks.filter(m=>m.water===pl.water).sort((a,b)=>mkey(b).localeCompare(mkey(a)))[0]:null;
  const m={id:uid(),kind:'mask',date:c.days[0],time:c.first.time||'',water:pl?pl.water:'',spot:pl?pl.spot:'',lat:c.lat!=null?+c.lat.toFixed(6):null,lon:c.lon!=null?+c.lon.toFixed(6):null,
    method:last?.method||'',distance:'',depth:null,items:[{id:uid(),bait:'',amount:null,unit:'kg'}],notes:'',photos:[]};
  fmUi.scroll=d.scrollTop;d.close();openMaskEdit(m,false,true);if(!E)return;E.fromFm=true;E.fmSkip=c;
  await fmAddPhotos(c,'Fyll i vad du mäskade med och tryck Spara.');
  if(!m.water)toast('Skriv in vilket vatten det var');
}
/* Lägger turens bilder i passet som är öppet i formuläret */
async function fmAddPhotos(c,next){
  const st=$('#gpStatus'),L=c.items.slice(0,20);let n=0,heic=0;
  for(let i=0;i<L.length;i++){const it=L[i];if(st)st.textContent=`Lägger till bild ${i+1} av ${L.length}…`;
    try{const b=it.file?await fmFileJpeg(it):fmState&&Date.now()-fmState.at<55*6e4?await (await gfetch(it.gp+'=w2048-h2048')).blob():null;if(!b)continue;if(!E)return;
      const h={date:it.date+' '+it.time,...(it.lat!=null?{lat:it.lat,lon:it.lon}:{})};await addBlob(await shrink(b),h);E.hints.push(h);n++;renderPhotos()}catch(e){if(e&&e.heic)heic++}}
  if(st)st.textContent=`${n} bild${n===1?'':'er'} från turen lades till. ${next||'Koppla dem till fiskarna och tryck Spara.'}${c.items.length>20?' Bara de 20 första bilderna togs med.':''}${heic?` ${heic} HEIC-bild${heic===1?'':'er'} kan inte visas i den här webbläsaren. Öppna i Safari, eller spara dem som JPEG.`:''}${L.every(x=>!fmLive(x))?' Bilderna fanns inte kvar efter omstarten. Välj dem igen i Hitta saknade pass, eller lägg till dem här.':''}`;
}
/* Samma tur som ett pass man redan har: öppna passet och lägg till bilderna. Turen avfärdas när passet sparas. */
async function fmAddTo(c,pid){
  const p=passes.find(x=>x.id===pid);if(!p)return;const d=$('#fmDlg');
  fmUi.scroll=d.scrollTop;d.close();openEdit(p);if(!E)return;E.fromFm=true;E.fmSkip=c;
  const sh=$('#editSheet'),ph=sh.querySelector('#photoList');if(ph)ph.scrollIntoView({block:'center'});
  await fmAddPhotos(c);
}
/* Öppnas också igen när ett pass från listan sparats eller stängts (E.fromFm), på samma ställe i listan */
function openFindMissing(){const d=$('#fmDlg');if(!fmState)fmLoad();fmRender();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
  if(fmUi.scroll){const y=fmUi.scroll;fmUi.scroll=0;requestAnimationFrame(()=>{d.scrollTop=y})}}

/* ---------- backup ---------- */
const blobToData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function exportAll(){
  const photos=await getAll('photos');
  const out={app:'fiskedagbok',version:2,exportedAt:new Date().toISOString(),passes:all.filter(p=>!p.sample),photos:await Promise.all(photos.map(async p=>({id:p.id,data:await blobToData(p.blob)})))};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download=`metedagboken-${todayStr()}.json`;a.click();ls.set('fd_lastexport',new Date().toISOString());
}
async function importAll(file){
  try{const j=JSON.parse(await file.text());if(j.app!=='fiskedagbok')throw 0;
    for(const p of all.filter(p=>p.sample))await del('passes',p.id);all=all.filter(p=>!p.sample);await put('meta',{k:'seeded',v:true});
    for(const ph of j.photos||[]){const b=await (await fetch(ph.data)).blob();await put('photos',{id:ph.id,blob:b})}
    const norm=w=>(w||'').trim().toLowerCase(),now=new Date().toISOString();let n=0,upd=0,dup=0;const fresh=[],before=all.filter(x=>!x.deleted&&!x.sample&&x.kind!=='mask');
    for(const p of j.passes||[]){
      const l=all.find(x=>x.id===p.id);
      if(l){if((p.updatedAt||'')>(l.updatedAt||'')){for(const k of ['lat','lon','weather','moon'])if(p[k]==null&&l[k]!=null)p[k]=l[k];if(!(p.photos||[]).length&&(l.photos||[]).length)p.photos=l.photos;
          for(const c of p.catches||[]){const lc=(l.catches||[]).find(x=>x.id===c.id);if(lc&&cPhotos(lc).length&&!cPhotos(c).length)setCPhotos(c,[...cPhotos(lc)])}
          await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);upd++}continue}
      if(!p.deleted&&!p.kind&&before.some(x=>norm(x.water)===norm(p.water)&&x.date===p.date)){dup++;continue}
      if(p.lat==null&&!p.deleted&&(!p.kind||p.kind==='mask')){const ref=all.filter(x=>!x.deleted&&!x.sample&&norm(x.water)===norm(p.water)&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];if(ref){p.lat=ref.lat;p.lon=ref.lon}}
      p.updatedAt=p.updatedAt||now;await put('passes',p);all.push(p);n++;
      if(!p.kind&&!p.deleted&&p.lat!=null&&!p.weather)fresh.push(p);
    }
    all=await getAll('passes');refresh();setTab('pass');
    toast(`${n} nya${upd?`, ${upd} uppdaterade`:''}${dup?`, ${dup} fanns redan och hoppades över`:''}`);
    if(fresh.length){const ids=new Set(fresh.map(p=>p.id));await fillWeather(passes.filter(p=>ids.has(p.id)),document.createElement('button'))}else autoSync();
  }catch{toast('Filen kunde inte läsas som en fiskedagbok')}
}
async function storageInfo(){try{const e=await navigator.storage.estimate();$('#storageInfo').textContent=`Använt utrymme på enheten: ${fmt(e.usage/1048576)} MB.`}catch{}}

/* ---------- sample data (shown until removed, never synced) ---------- */
function samples(){
  const mk=(date,start,end,water,spot,lat,lon,method,notes,catches,w)=>({id:uid(),sample:true,date,start,end,water,spot,lat,lon,method,notes,photos:[],catches:catches.map(c=>({id:uid(),released:false,notes:'',...c})),moon:moon(date),weather:w,updatedAt:'2000-01-01'});
  const ser=(date,sh,eh,p0,dp,t0)=>{const time=[],pressure=[],temp=[];for(let h=sh-3;h<=eh+3;h++){time.push(date+'T'+pad2(h)+':00');pressure.push(+(p0+dp*(h-sh+3)).toFixed(1));temp.push(+(t0+Math.sin((h-6)/24*Math.PI*2)*3).toFixed(1))}return {time,pressure,temp,from:3,to:3+eh-sh}};
  return [
    mk('2026-10-18','06:30','11:00','Mörrumsån','Kungsforsen',56.1902,14.7479,'Fluga','Högt och lite färgat vatten efter regnet. Fisken tog i nacken på poolen.',[{species:'Havsöring',length:68,weight:3.2,time:'08:10',bait:'Sunray Shadow 5 cm',released:true},{species:'Havsöring',length:52,weight:1.6,time:'09:40',bait:'Sunray Shadow 5 cm',released:true}],{temp:8,tmin:6,tmax:10,pressure:1004,trend:-2.4,wind:4,gust:9,dir:225,cloud:90,humidity:88,precip:1.2,code:61,sunrise:'07:41',sunset:'17:39',source:'Exempelvärden',series:ser('2026-10-18',6,11,1007.5,-.55,7)}),
    mk('2026-10-04','07:00','10:00','Mörrumsån','Ljungan',56.1801,14.7512,'Fluga','Klart och kallt, lågt vatten.',[],{temp:6,tmin:3,tmax:9,pressure:1024,trend:1.9,wind:2,gust:4,dir:30,cloud:10,humidity:85,precip:0,code:0,sunrise:'07:12',sunset:'18:17',source:'Exempelvärden',series:ser('2026-10-04',7,10,1021,.4,5)}),
    mk('2026-09-27','15:00','19:30','Åsnen','Västra delen, vassruggar',56.6372,14.6889,'Jerk','Mycket abborre i ytan vid solnedgång.',[{species:'Gädda',length:91,weight:5.8,time:'18:20',bait:'Svart/orange jerk',released:true},{species:'Abborre',length:38,weight:0.7,time:'17:05',bait:'Spinnare',released:false}],{temp:14,tmin:12,tmax:16,pressure:1016,trend:0.4,wind:3,gust:6,dir:300,cloud:40,humidity:70,precip:0,code:2,sunrise:'06:56',sunset:'18:41',source:'Exempelvärden',series:ser('2026-09-27',15,19,1015.6,.07,13)}),
    mk('2026-09-12','17:00','21:00','Åsnen','Sunnanö',56.6501,14.7201,'Spinn','Mulet och fallande tryck, bra hugg i skymningen.',[{species:'Gädda',length:78,weight:3.9,time:'19:50',bait:'Svart/orange jerk'},{species:'Abborre',length:31,weight:0.4,time:'18:10',bait:'Spinnare'},{species:'Abborre',length:29,weight:0.35,time:'18:30',bait:'Spinnare'}],{temp:15,tmin:13,tmax:17,pressure:1008,trend:-2.1,wind:4,gust:8,dir:200,cloud:85,humidity:80,precip:0.3,code:3,sunrise:'06:28',sunset:'19:18',source:'Exempelvärden',series:ser('2026-09-12',17,21,1010,-.4,15)}),
    mk('2026-08-14','05:00','08:00','Ronnebyån','Kallinge',56.2435,15.2856,'Spinn','Lågt vatten, varmt. Inget hugg.',[],{temp:17,tmin:15,tmax:19,pressure:1021,trend:1.8,wind:1,gust:3,dir:90,cloud:10,humidity:80,precip:0,code:0,sunrise:'05:14',sunset:'20:51',source:'Exempelvärden',series:ser('2026-08-14',5,8,1019,.3,16)})
  ];
}

/* ---------- webbläsarens bakåt/framåt ---------- */
let NAV=[{t:'tab',tab:ui.tab}],NI=0,navRestoring=false,lbxClose=null,phBoxPop=null;
const navSame=(a,b)=>!!a&&!!b&&JSON.stringify(a)===JSON.stringify(b);
function navPush(d){
  if(navRestoring)return;
  const top=NAV[NI];
  if(navSame(top,d))return;
  if(top&&(top.t==='edit'||top.t==='lbx')){        // formulär/bildvisning ersätts av vyn man hamnar i
    if(navSame(NAV[NI-1],d)){history.back();return}
    NAV[NI]=d;history.replaceState({fd:NI},'');return;
  }
  if(top&&top.t===d.t&&(d.t==='water'||d.t==='fish')&&top.w===d.w){NAV[NI]=d;history.replaceState({fd:NI},'');return}  // filter/sortering i samma vy
  NAV.splice(NI+1);NAV.push(d);NI=NAV.length-1;history.pushState({fd:NI},'');
}
function navBack(fallback){if(NI>0)history.back();else (fallback||closeSheets)()}
function closeAllOverlays(){if(lbxClose)lbxClose(true);document.querySelectorAll('.lightbox,.mergebar').forEach(x=>x.remove());closeSheets()}
function navRestore(d){
  navRestoring=true;
  try{
    if(!d)return;
    if(d.t==='edit'||d.t==='lbx'){setTimeout(()=>history.back(),0);return}   // formulär kan inte återskapas: hoppa förbi
    closeAllOverlays();
    if(d.t==='tab'){ui.tab=d.tab;ls.set('fd_tab',d.tab);render()}
    else if(d.t==='view'){if(passes.some(p=>p.id===d.id))openView(d.id,null,d.hl);else render()}
    else if(d.t==='water')openWaterView(d.w,d.sel);
    else if(d.t==='fish')openFishList(d.w,d.mode,d.sort);
    else if(d.t==='mask'){if(masks.some(m=>m.id===d.id))openMaskView(d.id);else render()}
    else if(d.t==='missing')openMissingPos();
    else if(d.t==='baits')openBaitClean();
  }finally{navRestoring=false}
}
window.addEventListener('popstate',e=>{
  if(phBoxPop){const f=phBoxPop;phBoxPop=null;f();return}
  const i=e.state&&e.state.fd!=null?Math.min(e.state.fd,NAV.length-1):0;
  const goingBack=i<NI;NI=i;
  const d=NAV[i];
  if(d&&(d.t==='edit'||d.t==='lbx')){if(goingBack)setTimeout(()=>history.back(),0);else setTimeout(()=>history.back(),0);if(lbxClose)lbxClose(true);return}
  navRestore(d);
});
try{history.replaceState({fd:0},'')}catch{}

/* Fält med förslagslista (art, bete, vatten, riktmärke …): webbläsaren visar bara förslag som matchar det som
   redan står i fältet. Trycker man på ett fält som har ett värde från listan töms det tillfälligt så att hela
   listan visas, med det gamla värdet som gråtext. Väljer man inget kommer det gamla värdet tillbaka. */
document.addEventListener('pointerdown',e=>{
  const i=e.target;if(!(i instanceof HTMLInputElement)||!i.list||i===document.activeElement||!i.value)return;
  const v=i.value.trim();if(![...i.list.options].some(o=>o.value.trim().toLowerCase()===v.toLowerCase()))return;
  i.dataset.prevVal=i.value;i.dataset.prevPh=i.placeholder;i.placeholder=i.value;i.value='';
  const done=()=>{if(i.value===''&&i.dataset.prevVal!=null)i.value=i.dataset.prevVal;i.placeholder=i.dataset.prevPh||'';delete i.dataset.prevVal;delete i.dataset.prevPh;i.removeEventListener('blur',done)};
  i.addEventListener('blur',done);
},true);

/* Alla popup-fönster: stäng genom att trycka utanför, med ✕ uppe i hörnet eller med Esc */
document.querySelectorAll('dialog').forEach(d=>{
  d.insertAdjacentHTML('afterbegin','<button type="button" class="dlgx" aria-label="Stäng">✕</button>');
  d.querySelector('.dlgx').addEventListener('click',()=>d.close());
  let downOut=false;
  d.addEventListener('pointerdown',e=>{downOut=e.target===d&&outside(e)});
  d.addEventListener('click',e=>{if(e.target===d&&downOut&&outside(e))d.close();downOut=false});
  function outside(e){const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
});

/* ---------- offline och installation ---------- */
window.addEventListener('offline',()=>{syncUI();toast('Du är offline. Allt du sparar finns kvar och synkas när nätet kommer tillbaka.')});
window.addEventListener('online',()=>{
  syncUI();
  {const P=activeP();if(P&&P.ready())sync();else if(unsynced()&&P)toast('Nätet är tillbaka. Tryck Synka för att skicka det du sparat.')}
  const since=new Date(Date.now()-14*864e5).toISOString();
  const need=passes.filter(p=>!p.weather&&p.lat!=null&&!p.sample&&!p.pbOnly&&(p.updatedAt||'')>since);
  if(need.length)setTimeout(()=>fillWeather(need,document.createElement('button')),1500);
});
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;const b=$('#installBtn');if(b)b.hidden=false;$('#installInfo').textContent=''});
window.addEventListener('appinstalled',()=>{installEvt=null;$('#installBtn').hidden=true;$('#installInfo').textContent='Installerad. Öppna Metedagboken från hemskärmen eller startmenyn.'});
$('#installBtn').onclick=async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch{}installEvt=null;$('#installBtn').hidden=true};
{const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 $('#installInfo').textContent=standalone?'Du använder redan den installerade appen.':ios?'På iPhone: tryck på dela-knappen i Safari och välj Lägg till på hemskärmen.':'Finns ingen knapp här: använd webbläsarens meny och välj Installera app eller Lägg till på startskärmen.'}

/* ---------- fel, tips och önskemål: Facebook-gruppen ---------- */
{
  const ver=()=>(document.querySelector('#appVer')?.textContent||'').replace(/^Appversion\s*/,'').split(' ·')[0];
  const ua=navigator.userAgent;
  const dev=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':'Annan enhet';
  const br=/Edg\//.test(ua)?'Edge':/SamsungBrowser/.test(ua)?'Samsung Internet':/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'okänd webbläsare';
  const info=()=>`Metedagboken ${ver()} · ${dev}, ${br} · skärm ${screen.width}×${screen.height}${matchMedia('(display-mode: standalone)').matches||navigator.standalone?' · installerad app':''}`;
  $('#fbCopy').onclick=async()=>{try{await navigator.clipboard.writeText(info());toast('Kopierat: '+info())}catch{toast(info())}};
}

/* ---------- boot ---------- */
function setTab(t){navPush({t:'tab',tab:t});ui.tab=t;ls.set('fd_tab',t);render()}
/* Flikarna är länkar (#flik), så att högerklick eller Ctrl-klick kan öppna dem i en ny flik. Vanligt klick byter flik som förut. */
document.querySelectorAll('nav.tabs [data-tab]').forEach(b=>b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();moreOpen(false);setTab(b.dataset.tab)});
/* Appnamnet uppe till vänster leder till startsidan (Idag) */
$('#homeLink').onclick=e=>{e.preventDefault();moreOpen(false);setTab('idag');scrollTo({top:0,behavior:'smooth'})};
/* Mobil: menyn ligger längst ner, flikar som inte får plats ligger under Mer */
function moreOpen(on){const n=$('nav.tabs');if(!n)return;n.classList.toggle('open',on);$('#tabMore').setAttribute('aria-expanded',on)}
$('#tabMore').onclick=()=>moreOpen(!$('nav.tabs').classList.contains('open'));
document.addEventListener('click',e=>{const n=$('nav.tabs');if(n&&n.classList.contains('open')&&!n.contains(e.target))moreOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')moreOpen(false)});
$('#syncPill').onclick=()=>{const P=activeP();if(!P)return setTab('sync');if(P.ready())sync();else loginAndSync()};
$('#newBtn').onclick=()=>openEdit(null);
$('#liveBtn').onclick=openLiveStart;
$('#newMask').onclick=()=>openMaskEdit(null);
$('#awater').onchange=e=>{ui.aWater=e.target.value;renderAlbum()};
$('#aspecies').onchange=e=>{ui.aSpecies=e.target.value;renderAlbum()};
$('#ayear').onchange=e=>{ui.aYear=e.target.value;renderAlbum()};
$('#amask').onchange=e=>{ui.aMask=e.target.checked;renderAlbum()};
$('#mwater').onchange=e=>{ui.mWater=e.target.value;renderMask()};
$('#fq').oninput=e=>{ui.q=e.target.value;renderList()};
$('#fwater').onchange=e=>{ui.water=e.target.value;renderList()};
$('#fspecies').onchange=e=>{ui.species=e.target.value;renderList()};
$('#fsort').onchange=e=>{ui.sort=e.target.value;renderList()};
$('#swater').onchange=e=>{ui.sWater=e.target.value;renderStats()};
$('#sspecies').onchange=e=>{ui.sSpecies=e.target.value;renderStats()};
$('#speriod').onchange=e=>{ui.sPeriod=e.target.value;if(ui.sPeriod==='custom'&&!ui.sFrom&&!ui.sTo){ui.sFrom=new Date().getFullYear()+'-01-01';ui.sTo=todayStr()}$('#srange').hidden=ui.sPeriod!=='custom';$('#sfrom').value=ui.sFrom;$('#sto').value=ui.sTo;renderStats()};
$('#sfrom').onchange=e=>{ui.sFrom=e.target.value;renderStats()};
function syncSizeUi(){$('#ssize').value=ui.sSize||'';$('#ssizeR').hidden=!ui.sSize;$('#sunit').textContent=SIZE_UNIT[ui.sSize]||'';$('#smin').value=ui.sMin||'';$('#smax').value=ui.sMax||''}
$('#ssize').onchange=e=>{ui.sSize=e.target.value;syncSizeUi();if(ui.sSize)$('#smin').focus();renderStats()};
{let tm;const upd=()=>{clearTimeout(tm);tm=setTimeout(()=>{ui.sMin=$('#smin').value;ui.sMax=$('#smax').value;renderStats()},350)};$('#smin').oninput=upd;$('#smax').oninput=upd}
$('#sto').onchange=e=>{ui.sTo=e.target.value;renderStats()};
$('#pwater').onchange=e=>{ui.pWater=e.target.value;ui.pSel=null;renderPrognos()};
$('#pspecies').onchange=e=>{ui.pSpecies=e.target.value;renderPrognos()};
$('#dbxSave').onclick=()=>{const v=$('#dbxKeyInput').value.trim();if(v)ls.set('fd_dbxkey',v);else ls.del('fd_dbxkey');toast(v?'Dropbox app key sparad':'Dropbox app key borttagen');render()};
$('#odSave').onclick=()=>{const v=$('#odIdInput').value.trim();if(v)ls.set('fd_odid',v);else ls.del('fd_odid');toast(v?'OneDrive client ID sparat':'OneDrive client ID borttaget');render()};
/* Utvecklarinställningarna för synk visas bara för den som driver appen: öppna sidan med ?admin (stängs av med ?admin=0) */
{ const q=new URLSearchParams(location.search);
  if(q.has('admin')){ if(q.get('admin')==='0')ls.del('fd_admin');else ls.set('fd_admin','1') }
  const builtIn=GOOGLE_CLIENT_ID||DROPBOX_APP_KEY||ONEDRIVE_CLIENT_ID;
  $('#cidBox').hidden=!(ls.get('fd_admin')||!builtIn); }
$('#cidSave').onclick=()=>{const v=$('#cidInput').value.trim();if(v)ls.set('fd_cid',v);else ls.del('fd_cid');toast(v?'Client ID sparat':'Client ID borttaget');render()};
$('#exportBtn').onclick=exportAll;$('#findMissing').onclick=openFindMissing;$('#exportCsv').onclick=exportCsv;
$('#importFile').onchange=e=>{if(e.target.files[0])importAll(e.target.files[0]);e.target.value=''};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!$('#editSheet').hidden||!$('#viewSheet').hidden))navBack()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&activeP()?.ready()&&Date.now()-Date.parse(ls.get('fd_lastshow')||0)>120000)sync()});
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(ui.tab==='pass')renderList()},200)});
$('#fsort').addEventListener('change',()=>setTimeout(buildTimeline,0));
(async()=>{
  try{dbh=await openDB();all=await getAll('passes');
    const seeded=await getOne('meta','seeded');var existingUser=!!seeded||all.some(p=>!p.sample);
    if(!all.length&&!seeded){for(const p of samples())await put('passes',p);await put('meta',{k:'seeded',v:true});all=await getAll('passes')}
    refresh();navigator.storage?.persist?.();
  }catch(e){$('#list').innerHTML='<div class="empty err">Kunde inte öppna lagringen i webbläsaren. Privat läge stöds inte.</div>';return}
  render();
  try{const d=readDraft();if(d){openEdit(d.p,{isNew:d.isNew,blobIds:d.blobIds||[]});toast('Passet du höll på med är återställt')}
    else if(livePass()&&ls.get('fd_liveopen'))openLive()}catch(e){console.error(e)}
  try{maybeWelcome(existingUser)}catch{}
  const back=await handleOAuthReturn();
  if(back){render();sync()}else if(activeP()?.ready()&&navigator.onLine)sync();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
}
