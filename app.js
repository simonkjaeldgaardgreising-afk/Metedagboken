/* Metedagboken – nyheter, inställningar för inloggning, grundfunktioner och lagring.
   Resten av koden ligger i js/ och laddas efter den här filen (se index.html). Alla filer delar samma globala namn,
   så kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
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
    {ikon:'📱',rubrik:'Lägg den på hemskärmen',text:'Längst ner under <b>Synk &amp; backup</b> finns två knappar, <b>Android</b> och <b>iPhone</b>, som visar hur du gör.<br>Appen fungerar även utan nät vid vattnet och synkar när du får täckning.'},
    {ikon:'🧭',rubrik:'Säsongshjulet (beta)',text:'Under <b>Prognos</b> visar hjulet när på året du har störst chans på fisk, och på stor fisk, för varje art. Det utgår från grunddata som successivt ändras efter dina egna registreringar.'},
    {ikon:'💬',rubrik:'Frågor, fel och idéer',text:`Gå med i Facebook-gruppen <a href="${FB_GROUP}" target="_blank" rel="noopener"><b>Metedagboken – Testning och diskussion</b></a>.`},
  ],
};
/* Ändringslogg, nyast först. Lägg till en ny post överst med appens versionsnummer som id.
   Befintliga användare ser bara posterna som är nyare än den de såg senast. */
const NYHETER=[
  {id:'2027-01-01a',punkter:['<b>Lägg upp en individ direkt under Individer</b>: tryck <b>+ Ny individ</b>. Det går även för fiskar du inte har fångat själv. Fyll i det du vet, till exempel vem som fångade den, vikt och bild. Är datumet okänt lämnar du det tomt.','<b>🎯 Target Fish</b>: välj en fisk du vill fånga, när du lägger upp den eller på dess sida. Den syns bland målen på Idag tills du har fångat den. Koppla din fångst till individen i passet, så är målet nått.','Individer kan filtreras på Target Fish, fångade av mig och inte fångade av mig.']},
  {id:'2026-12-30b',punkter:['<b>Platssökningen hittar mycket fler svenska vatten.</b> Namnen kommer från Lantmäteriet, så även små tjärnar, göl och bäckar finns med. Sjöar närmast dina egna vatten visas först. Heter många likadant kan du skriva kommunen också, till exempel Långtjärnen Mora. Platser utomlands ligger under de svenska.']},
  {id:'2026-12-30a',punkter:['<b>Vädret i Sverige hämtas från en ny källa.</b> Det är samma väder som förut, men läst direkt ur Open-Meteos öppna data. Under prognosen och under vädret i passet står varifrån det kommer. Svarar den nya källan inte används den gamla automatiskt.']},
  {id:'2026-12-29g',punkter:['<b>Hundfoder</b> finns som undergrupp till Pellets i Tacklebox, med egen ikon. Har du redan Pellets: välj Hundfoder direkt på betet, eller tryck + Hundfoder i kategorin.']},
  {id:'2026-12-29f',punkter:['<b>Tacklebox:</b> en egen kategori kan nu läggas under vilken kategori som helst, till exempel Popper under Ytbeten, även om den inte är tillagd än.']},
  {id:'2026-12-29e',punkter:['<b>Rättat i Tacklebox:</b> alla kategorier går att välja när du sorterar beten, även Flugor och spinnbetena. Förut syntes bara de som redan var tillagda. Menyn du står i ligger först i listan.']},
  {id:'2026-12-29d',punkter:['<b>Målart på kampanjer.</b> Välj till exempel Karp på en kampanj i Mina planer (Prognos → Säsongshjulet) eller på en mäskningskampanj, så räknas bara den arten i resultatet. Flera arter skiljs åt med komma. I Mina planer visas övriga fiskar för sig.']},
  {id:'2026-12-29c',punkter:['<b>Se vad varje bete har gett.</b> Tryck på ett bete i Tacklebox, så visas alla fångster på det, pass där det inte gav fisk och mäskningar med det. Tryck på en rad för att öppna passet. Knappen Alla fångster i en kategori visar allt på en gång.','<b>Länkar på inköpslistan.</b> Klistra in länken till varan i fältet, med eller utan namn, eller lägg till den efteråt med ✎. Tryck på länken för att öppna webbshopen.']},
  {id:'2026-12-29b',punkter:['Undergruppen Bottenboilies i Tacklebox heter nu <b>Boilies</b>.']},
  {id:'2026-12-29a',punkter:['<b>Tacklebox är lättare att hitta i.</b> Överst finns menyerna <b>Mete</b>, <b>Spinn</b>, <b>Övrigt</b> och <b>Riggar</b>. Kategorierna är rutor: tryck på en för att se betena, och välj undergrupp överst. Sökningen letar bland alla beten. Vilken meny en egen kategori ligger i väljer du under Ändra kategorin.']},
  {id:'2026-12-28r',punkter:['Ny ikon och ny färdig kategori i Tacklebox: <b>Plastimitationer</b>. Ikonen <b>Wobbler</b> är omritad.']},
  {id:'2026-12-28q',punkter:['Ikonerna <b>Jigg</b> och <b>Genomlöpare</b> är omritade.']},
  {id:'2026-12-28p',punkter:['Ikonerna <b>Spinnerbait</b> och <b>Krok</b> är omritade, och kroken på <b>Fluga</b> har fått ögat vinklat nedåt.']},
  {id:'2026-12-28o',punkter:['Ikonerna <b>Jerkbait</b> och <b>Ytbete</b> är omritade. Ytbetet är nu en popper med fjäderkrok.']},
  {id:'2026-12-28n',punkter:['Ikonen <b>Popup</b> visar nu kulan på kroken, och <b>Partiklar</b> är en blandning av majs, tigernötter och paranötter. <b>Maggot</b> och <b>Mask</b> har fått rätt form, <b>Spinnare</b> och <b>Skeddrag</b> är nya, och trekrokarna på alla beten ser ut som riktiga trekrokar.']},
  {id:'2026-12-28m',punkter:['<b>Nya ikoner i Tacklebox:</b> hårrigg, popup-rigg, zig-rigg, popup, wafter och maggot är omritade och mer lika verkligheten. Majs är nu <b>Fodermajs</b> och <b>Burkmajs</b>, och nöt är <b>Tigernöt</b> och <b>Paranöt</b>.']},
  {id:'2026-12-28l',punkter:['Ikonerna <b>Popup-rigg</b> och <b>Jigg</b> i Tacklebox är omritade, så att kroken pekar åt rätt håll.']},
  {id:'2026-12-28k',punkter:['<b>Se var kastet landar:</b> varje swim under <b>Vattendrag</b> har knappen <b>🎯 Kastvy</b>. Lägg in ett foto från swimmet och tryck ut två eller tre landmärken i bilden och på kartan. Sedan siktar du i bilden, väljer antal wraps och ser på kartan var kastet landar, med avståndslinjer i båda. På prov.']},
  {id:'2026-12-28i',punkter:['<b>Android-appen 1.4:</b> knappen <b>Min position</b> och kartan Hitta tillbaka fungerar igen i Android-appen. Ladda ner den under <b>Synk &amp; backup</b> → <b>Android</b> och installera den ovanpå. Kommer ingen position säger appen nu varför.']},
  {id:'2026-12-28h',punkter:['<b>Tacklebox</b> har nu två delar: <b>Riggar</b> och <b>Beten</b>. Sortera betena i egna kategorier med undergrupper, till exempel Boilies → Popups, Partiklar, Skeddrag eller Genomlöpare. Beten som redan finns i dagboken ligger under Inte sorterade: kryssa i flera och flytta dem på en gång.','Riggar, beten och kategorier kan ha en <b>egen bild eller en ikon</b>. Du ser också hur många fiskar varje bete och kategori har gett.']},
  {id:'2026-12-28g',punkter:['<b>Plusknappen i mobilen</b> låter dig nu välja: <b>Starta pass</b> (live) eller <b>Logga ett pass i efterhand</b>. Pågår ett pass kan du fortsätta det därifrån.']},
  {id:'2026-12-28f',punkter:['<b>Android-appen 1.3:</b> rättat att GPS-spårningen inte fick kontakt med appen. Har du 1.1 eller 1.2 laddar du ner den nya under <b>Synk &amp; backup</b> → <b>Android</b> och installerar den ovanpå.']},
  {id:'2026-12-28d',punkter:['<b>Android-appen 1.2</b> öppnas nu alltid i Chrome. På telefoner med Samsung Internet som standard fick GPS-spårningen ingen kontakt och färgerna blev fel. Har du 1.1: synka, ladda ner den nya under <b>Synk &amp; backup</b> → <b>Android</b> och logga in på synken där.']},
  {id:'2026-12-28c',punkter:['Appen känner nu av när det finns en <b>ny version</b>, även om den legat öppen i bakgrunden i flera dagar. Då visas en rad med knappen <b>Uppdatera</b>.']},
  {id:'2026-12-28b',punkter:['<b>Ny Android-app.</b> Under <b>Synk &amp; backup</b> finns nu två knappar, <b>Android</b> och <b>iPhone</b>, som visar hur du installerar Metedagboken. På Android laddar du ner den nya appen, som ersätter den gamla ikonen.','<b>På prov i Android-appen:</b> följ dina rörelser under passet med GPS, även med låst skärm. Appen känner av vilket swim du är vid och visar allt på en karta och en tidslinje.']},
  {id:'2026-12-28a',punkter:['Vatten som du lagt till men inte fiskat i än finns nu med när du väljer vattendrag i ett pass.','På Android visas dina vatten, swims och andra förslag i en tydligare lista. Den filtreras medan du skriver, och vatten av en annan fisketyp ligger sist.','Kameran i appen på Android har fått en vågrät hjälplinje. Slå på den med knappen Hjälplinje: den blir grön när telefonen hålls rakt, och trycker du av för tidigt tas bilden så fort den är rak.']},
  {id:'2026-12-27d',punkter:['Kameraknappen är nu vit, så att den inte ser ut som en knapp för filminspelning.']},
  {id:'2026-12-27c',punkter:['<b>Bild på fisken i live-läget:</b> knappen ligger nu överst när du tryckt FISK! och finns även vid varje fisk i listan över händelser, så att du kan ta bilden i efterhand.']},
  {id:'2026-12-27b',punkter:['<b>Kamera i appen på Android:</b> när du tar en bild öppnas kameran nu inne i Metedagboken. Förut kunde telefonen stänga appen medan kameran var öppen, och då försvann bilden. Du kan fortfarande välja bilder ur galleriet.','<b>Rättat:</b> en fisk med bild men utan art, vikt och längd försvann när passet sparades. Nu sparas den.']},
  {id:'2026-12-27a',punkter:['<b>Bilder i live-läget:</b> en bild du tar med kameran kunde försvinna om du tryckte Klar innan den hunnit sparas, eller om telefonens position kom medan kameran var öppen. Det är rättat, och appen visar nu när bilden sparas.','<b>Röstanteckning:</b> klarar telefonen inte det första ljudformatet provar appen nästa. Går inspelningen ändå inte att starta står orsaken kvar på skärmen.']},
  {id:'2026-12-25k',punkter:['<b>Dag är nu förmiddag och eftermiddag</b>: Tid på dygnet i statistiken visar de två för sig. Dagen delas mitt på, när solen står som högst, så att halvorna blir lika långa även på vintern. Klockslagen står under rutan. Prognosen och individernas sidor använder samma indelning.']},
  {id:'2026-12-25j',punkter:['<b>Nyare AI-modell</b>: har du en egen AI-nyckel används nu Claude Opus 5.6 när appen jämför fiskar och avgör vilken sida som syns. Priset per token är detsamma. Anthropic sparar normalt det som skickas till modellen i 30 dagar.']},
  {id:'2026-12-25h',punkter:['<b>Mindre plats och data</b>: appen sparar inte längre kvar gamla versioner av sig själv, hämtar inte om musiken till Mitt fiskeår i onödan och laddar bara ner dagboken från molnet när den ändrats.','<b>Rättat</b>: utan nät kunde appen i sällsynta fall öppna fel sida.']},
  {id:'2026-12-25g',punkter:['<b>Extra skydd</b>: på metedagboken.se kan appen bara prata med de tjänster den använder, som kartorna, vädret och ditt molnkonto, och den kan inte visas inuti andra sidor.','<b>Färre AI-anrop</b>: har du en egen AI-nyckel skickas bilder inte längre till AI när du lägger till dem i live-läget, eftersom svaret inte användes.']},
  {id:'2026-12-25f',punkter:['<b>Rättat</b>: nya bilder kunde försvinna om du sparade ett pass, eller importerade en säkerhetskopia, medan en synk pågick.','<b>Besked när lagringen är full</b>: appen säger till om något inte kunde sparas, och det du fyllt i står kvar.','<b>Säkrare kartor</b>: namn från importerade filer visas alltid som vanlig text på kartorna.']},
  {id:'2026-12-25e',punkter:['<b>Tillbaka dit du var</b>: öppnar du ett pass från Albumet och ändrar något hamnar du i Albumet igen när du sparat, på samma ställe och med samma filter. Det gäller också när du öppnat passet från Idag eller ett vattendrag, när du tar bort ett pass och när du ändrar en mäskning.']},
  {id:'2026-12-25d',punkter:['<b>Individens namn i albumet</b>: är fisken kopplad till en individ syns namnet under bilden, både i albumet och när du öppnar bilden.']},
  {id:'2026-12-25c',punkter:['<b>Synken fortsätter efter skärmlås</b>: avbryts synken för att telefonen låses eller nätet försvinner tar appen upp den igen när du öppnar den, och bara bilderna som är kvar laddas upp. Skärmen hålls också tänd medan bilder synkas.','<b>Rättat</b>: ett kort nätavbrott kunde logga ut dig från Dropbox eller OneDrive.']},
  {id:'2026-12-25b',punkter:['<b>Appen frågar innan den räknar dina besök</b>: inget räknas förrän du sagt ja, och du kan ändra dig under <b>Inställningar</b>.','<b>Integritetspolicy</b>: läs vad som sparas och vart det skickas. Länken finns under <b>Inställningar</b>.','<b>Rättat</b>: appen kunde vägra öppnas utan nät direkt efter en uppdatering på metedagboken.se.']},
  {id:'2026-12-25a',punkter:['<b>Vattendrag på fångstmålen</b>: välj vilket vatten ett mål gäller, till exempel en gräskarp över 15 kg från Kyrkviken eller en karp från Växjösjön. Bara fångster därifrån räknas, och målet blir klart av sig självt när du registrerar rätt fisk. Vattnet behöver inte finnas i dagboken än. Du hittar valet under <b>Ändra</b> vid dina mål på Idag.']},
  {id:'2026-12-23f',punkter:['<b>Noggrannare fiskjämförelse</b>: appen räknar nu fjällmönstret på två sätt, varav ett finare, och väger ihop dem. I test på gräskarp gav det färre falska förslag och lika många rätta. Första jämförelsen tar längre tid, eftersom alla märkta bilder räknas en gång till. Bilderna sparas i samma storlek som förut.']},
  {id:'2026-12-23e',punkter:['<b>Zooma i bilderna</b>: nyp med två fingrar eller dubbeltryck på en stor bild för att se fjäll och detaljer, och dra för att flytta den. På datorn använder du mushjulet eller dubbelklickar. Det fungerar i passen, albumet, mäskningen, individerna, vattnen och på riktmärken.','I ett öppnat pass kan du nu bläddra mellan bilderna genom att svepa.']},
  {id:'2026-12-23d',punkter:['<b>Jämför även med fiskar utan namn</b>: när du trycker <b>Koppla till individ…</b> och <b>Jämför fjällmönstret</b> kollar appen nu också fångster av samma art i vattnet som inte har något namn. Hittas en träff trycker du <b>Samma fisk</b>, ger den ett namn och båda fångsterna kopplas ihop. Bilderna behöver en ruta runt fisken och vald sida. Med <b>Märk fler bilder</b> märker du dem som saknar det direkt därifrån.']},
  {id:'2026-12-23c',punkter:['<b>Tydligare tillväxtkurva</b>: med minst tre mätningar visas trendlinjen genom hela diagrammet, blå och prickad.','<b>Varning för vikt i gram</b>: skriver du till exempel 21390 på en annan fiskares fångst säger appen till, och ett tryck ändrar till 21,39 kg. Samma varning och knapp visas vid kurvan om en vikt redan sparats så.']},
  {id:'2026-12-23b',punkter:['<b>Andra fiskares fångster på en individ</b>: öppna fisken under Individer och tryck <b>+ Annan fiskares fångst</b>. Fyll i datum, vikt, längd, swim, bete och bilder. Fångsten syns med grönt i tillväxtkurvan, historiken och på kartan, och bilden kan användas när du jämför fjällmönstret. Den räknas inte i din statistik, dina rekord eller dina mål.']},
  {id:'2026-12-23a',punkter:['<b>Rätt klocka i vädret</b>: hämtades vädret för ett sommarpass under vintern, eller tvärtom, hamnade det en timme fel, liksom sol upp och ned. Nu räknas sommar- och vintertid rätt. Pass som redan har fel tid hämtas om av sig själva när du ser dem i listan eller öppnar dem.']},
  {id:'2026-12-22c',punkter:['<b>Välj bilden för vattnet</b>: tryck på en miljöbild i vattnet och välj <b>☆ I listan</b>, så visas den bilden i vattenlistan och på kartan. Annars visas den senaste miljöbilden.']},
  {id:'2026-12-22b',punkter:['<b>Hitta miljöbilder</b>: i ett vatten under Vattendrag visar knappen <b>🔍 Hitta miljöbilder</b> alla passbilder därifrån som inte hör till någon fisk. Tryck på de som visar vattnet, välj gärna swim och spara.']},
  {id:'2026-12-22a',punkter:['<b>Finare steg i djupkartan</b>: välj hur tätt djupsiffrorna på kurvorna ska stå, ner till 10 cm, och hur stora grupperna under <b>Djup där fisken togs</b> ska vara. I grunda vatten (högst 4 m skillnad i djup) är båda 50 cm från början i stället för 1 m. Siffror som skulle hamna på varandra göms tills du zoomar in.']},
  {id:'2026-12-21d',punkter:['<b>Metedagboken har flyttat</b> till <b>metedagboken.se</b>. Den nya adressen är för inbjudna testare: första gången skriver du din e-postadress och får en kod. Dagboken följer med när du loggar in med samma Google- eller Dropbox-konto, eller via en säkerhetskopia. På den gamla adressen visar en ruta hur du gör.']},
  {id:'2026-12-21c',punkter:['<b>Ny adress på gång</b>: Metedagboken flyttar snart till <b>metedagboken.se</b>. Den här adressen fungerar som vanligt så länge, och mer information kommer när det är dags att flytta.']},
  {id:'2026-12-21b',punkter:['<b>Sverigekarta i Vattendrag</b>: överst syns alla dina vatten som nålar. Ju fler pass, desto större nål. Tryck på en nål för att se vattnet och öppna det.','<b>Miljöbilder</b>: under en passbild som inte hör till en fisk kan du välja att den är en miljöbild för vattnet eller för vattnet och swimmet. I live-läget finns knappen <b>🌲 Miljöbild</b>. Bilderna visas i vattnet, på swimmets kort och som bild för vattnet i listan.']},
  {id:'2026-12-21a',punkter:['<b>Kartan följer med appen</b>: kartbiblioteket ligger nu i appen i stället för att hämtas från en annan webbplats. Kartorna fungerar alltså även om den sidan är nere, och utan nät (kartbilder du tittat på sparas som förut).','<b>Snabbare passlista</b>: listan visar 50 pass åt gången och fyller på av sig själv när du scrollar ner, eller med <b>Visa fler pass</b>. Drar du i tidslinjen tas hela listan fram.']},
  {id:'2026-12-20h',punkter:['<b>Kampanj i Mina planer</b> (Prognos → Säsongshjulet): välj typen Kampanj för en längre satsning på ett och samma vatten. Under kampanjen räknas passen i vattnet ihop: antal pass, fiskar, största fisken och fisk per 10 timmar. Kampanjen syns som en egen färg i hjulet.']},
  {id:'2026-12-20g',punkter:['Märkena Regga, PB vikt och PB längd i albumet ligger nu längst ner i bilden, så att de inte täcker ansiktet.']},
  {id:'2026-12-20f',punkter:['<b>Anteckningar och tips per vatten</b>: öppna ett vatten under Vattendrag och tryck <b>+ Anteckning</b>. Skriv tips du fått av andra fiskare, regler, parkering eller annat, ange gärna vem tipset kom från och lägg till bilder.','<b>Markörer på kartan</b>: tryck <b>📍 Markör på kartan</b> under vattnets karta och sätt ut en plats med en kommentar, till exempel ett stenrev eller en djup kant. Markörerna syns på kartan och tryck visar kommentaren.']},
  {id:'2026-12-20e',punkter:['Korten under Individer visar inte längre texten Vänster/Höger på bilden.']},
  {id:'2026-12-20d',punkter:['<b>Beskär omslaget</b>: när du väljer omslag öppnas en ruta där du ser hur bilden blir. Dra bilden så att huvudet och fisken hamnar rätt och zooma med reglaget. Förhandsvisningen visar både kortet och den stora bilden. Ändra senare med <b>✂ Beskär</b> bredvid Omslag. Beskärningen gäller passlistan, individkortet, den stora bilden och bilden du delar. Originalbilden ändras inte.']},
  {id:'2026-12-20c',punkter:['<b>Koppla till individ</b> kan nu jämföra fjällmönstret: tryck <b>🔍 Jämför fjällmönstret</b>, så jämförs fiskens bild med individernas bilder från samma sida i vattnet. Individerna sorteras efter hur lika de är, den som liknar mest märks <i>Mest lik</i>, och varje individ får Stark likhet, Möjlig eller Ingen tydlig likhet. <b>Visa linjerna</b> visar punkterna som stämmer. Allt räknas i telefonen, utan nät och utan kostnad, och du väljer alltid själv.','Bilden behöver en ruta runt fisken och vilken sida den visar. Saknas det får du knappen <b>Märk bilden</b>.']},
  {id:'2026-12-20b',punkter:['<b>Omslagsbild</b>: välj vilken bild som visas först för ett pass eller en individ. Tryck på en bild i passformuläret och sedan på <b>☆ Omslag</b> bredvid Vrid. Omslaget visas först och större i passlistan och först i passvyn. För en individ trycker du på en bild i individens fönster, så blir den den stora bilden överst, på kortet under Individer och på bilden du delar. Utan valt omslag är det som förut.']},
  {id:'2026-12-20a',punkter:['Under <b>Synk &amp; backup</b> ser du nu om webbläsaren lovat att spara dagboken permanent. Har den inte gjort det kan den rensas om telefonen får ont om utrymme, och då får du veta vad du gör: synka till Dropbox eller Google och lägg gärna appen på hemskärmen. Appen ber också om skyddet igen varje gång du sparar ett pass.']},
  {id:'2026-12-19d',punkter:['<b>Säsongsbokslutet</b> kan nu filtreras på vatten och art. Alla siffror, månader, individer, personbästa och beten räknas då bara för det du valt, och jämförelsen med förra året följer med. Väljer du Karp räknas spegel-, fjäll- och läderkarp in.']},
  {id:'2026-12-19c',punkter:['Menyn längst ner reagerar snabbt igen. Den nya väderrutan ritades för alla pass på en gång varje gång du bytte flik, vilket kunde ta flera sekunder i mobilen. Nu ritas rutorna först när du scrollar fram till passet.']},
  {id:'2026-12-19b',punkter:['Sol- och månbågarna i väderrutan fortsätter svagt under horisonten, så du ser hur solen och månen rör sig även när de är nere.']},
  {id:'2026-12-19a',punkter:['<b>Ny väderruta</b> på passkortet och i passvyn: himlen ändrar färg med solen, så du ser natt, skymning och dag. Överst visas väder över tiden (sol, moln, regn, snö), och på natten står månen i rätt fas för just det klockslaget.','<b>Sol och måne</b> visas som bågar över en horisont, med klockslag för upp- och nedgång. Tiderna räknas fram från platsen och datumet.','<b>Fångster och tappade fiskar</b> sitter på kurvan med sina klockslag. Kurvan är gul i dagsljus och grå i mörker, och tiden utanför passet är nedtonad.','Rättat: om tiderna fylldes i efter att vädret hämtats (t.ex. i Pass utan tider) visade kortet fel tider, till exempel 16:00 i stället för 19:00. Nu hämtas vädret om.']},
  {id:'2026-12-15c',punkter:['Öppnar du Metedagboken från en länk i <b>Messenger</b>, Facebook eller Instagram hamnar den i appens egen webbläsare. Där stoppar Google inloggningen (sidan blir vit), även när du loggar in i Dropbox med Google. Nu visas en ruta med knappen <b>Öppna i Chrome</b> (Safari på iPhone) och en förklaring, och inloggningen till synken stoppas tills du valt.','Det du sparar i en sådan webbläsare stannar i den appen, så öppna gärna Metedagboken i Chrome eller Safari och lägg den på hemskärmen därifrån.']},
  {id:'2026-12-15b',punkter:['<b>Tid på dygnet</b> i statistiken visar nu vilka klockslag Gryning, Dag, Skymning och Natt motsvarar. Gränserna följer solen och flyttas varje dag, så tabellen visar dagen med längst och dagen med kortast dagsljus bland dina pass, med soluppgång och solnedgång på platsen.']},
  {id:'2026-12-15a',punkter:['<b>Pass utan tider</b> föreslår nu dina vanliga tider: mitten av dina egna start- och sluttider i samma vatten och för samma sorts pass (dagpass eller över natten), avrundat till kvarten. Det kräver minst 3 pass med tider, annars används alla vatten.','Tryck <b>Godkänn</b> på ett pass, eller <b>Godkänn alla förslag</b>. Om en fisk eller bild i passet har ett klockslag utanför förslaget står det Obs, och då ingår passet inte i Godkänn alla.']},
  {id:'2026-12-14h',punkter:['<b>Pass utan tider</b>: en lista över pass som saknar start- eller sluttid, så att timmar vid vattnet och fisk per 10 h blir kompletta. Öppna den med Fyll i tider under Statistik eller i Säsongsbokslutet.','Klockslagen på fiskar, händelser och bilder i passet visas som ledtrådar. Knapparna fyller bara i fältet, du bestämmer tiden och trycker Spara. Vet inte döljer passet från listan.']},
  {id:'2026-12-14g',punkter:['Säsongsbokslutet: <i>Timmar vid vattnet</i> och <i>Fisk per 10 h</i> visar nu hur många pass som har start- och sluttid. Pass utan tider kan inte räknas, och siffrorna jämförs bara mellan åren när minst 80 % av passen har tider.','<i>Största</i> visar art och datum för varje år, och fiskarna räknas nu efter fångstdatum, så att en fisk aldrig hamnar på fel år.']},
  {id:'2026-12-14f',punkter:['<b>Säsongsbokslut</b>: året i siffror jämfört med förra året (eller snittet av tidigare år): pass, timmar, fisk per 10 timmar, blankpass, reggor, snittvikt och största fisk.','Bokslutet visar också månad för månad, hur det gick med årets mål, varje vatten och art jämfört med året innan, återfångade individer med hur mycket de ökat, nya personbästa och beten som gav fisk.','Wrapped är fortfarande festen att dela. Bokslutet är siffrorna för dig själv, och kan skrivas ut eller sparas som PDF. Öppna det med knappen Bokslut under Statistik, i Mitt fiskeår eller på sista bilden i Wrapped.']},
  {id:'2026-12-14e',punkter:['<b>Liknande dagar</b> i Prognos: under dygnsdelen du valt visar appen dina tidigare pass med liknande uppmätt väder (lufttryck och trend, temperatur, vind och vindriktning, moln, månfas och årstid) och hur de gick. Du ser hur många som gav fisk jämfört med ditt snitt, största fisken, betet och swimmet som gav mest, och varje pass med vad som var lika. Växla mellan vattnet och alla vatten, och tryck på ett pass för att öppna det.','På Idag finns en ny ruta <i>Liknande dagar</i> för dagens bästa tid. Den kan stängas av under Inställningar → Startsidan Idag.']},
  {id:'2026-12-14d',punkter:['<b>Individens historia</b>: individen visar nu en stor bild och <i>Samma sida genom åren</i>, där du väljer vänster eller höger sida och ser fångsterna i rad. Det gör det lätt att se att det är samma fisk.','Tillväxten visas i ett diagram med växeln Vikt/Längd. Mellan prickarna står hur mycket fisken ökat och per år. En streckad linje fortsätter från senaste mätningen till idag och ger en <b>uppskattad vikt idag</b>. Den är en gissning och märkt så, och visas bara när senaste fångsten är mellan en månad och tre år gammal.','Fångsterna visas som en tidslinje med <i>Återfångad efter …</i>, vikt och längd med ökningen, bete, etiketter och bilder, och en karta över var fisken tagits. Längst ner står på vilka swim, beten, månader och tider på dygnet den fångats.']},
  {id:'2026-12-14c',punkter:['<b>Individer</b> får ett eget namn automatiskt om du inte skriver något, till exempel <i>Gräskarp 1</i>, <i>Gräskarp 2</i>. Appen tar nästa lediga nummer per art, så två fiskar får aldrig samma namn, och numret står kvar även om du tar bort en annan individ. Namnet byter du som vanligt under Ändra i individen. Individer som saknar namn sedan tidigare får ett nummer direkt.']},
  {id:'2026-12-14b',punkter:['<b>Sök återfångster</b>: har båda fångsterna bilder från både vänster och höger sida kan du nu byta sida på paret och se hur fisken matchar från den andra sidan. Appen jämför alltid samma sida med samma sida och väljer den som matchar bäst först.','<b>Jämför</b> visar alla bilder av de två fångsterna som har sida, och knapparna Vänster och Höger byter båda bilderna samtidigt. Bilder som saknar ruta eller sida nämns under paret, så att du vet vad som behöver märkas.']},
  {id:'2026-12-14a',punkter:['Appen öppnas säkrare utan nät och på svagt nät vid vattnet. Den väntar högst några sekunder på nätet och använder sedan det som är sparat på telefonen.','Kartan och typsnitten finns kvar utan nät även direkt efter att appen uppdaterats. Förut kunde de försvinna tills appen öppnats en gång till med nät.']},
  {id:'2026-12-13b',punkter:['<b>Sök återfångster</b> hittar nu även gäddor och andra fiskar med fläckar. Appen räknar dubbelt så många punkter per bild, och gränserna för stark och möjlig följer det som är vanligt i just din sökning i stället för fasta siffror från gräskarp. Par från samma dag får en påminnelse om att kolla så att det inte är bakgrunden som matchar.']},
  {id:'2026-12-13a',punkter:['<b>Rättat</b>: andelen landade i <b>Landade och tappade</b> räknas nu på alla dina fångster mot alla tappade fiskar du loggat, inte bara på passen med tapp.']},
  {id:'2026-12-11e',punkter:['<b>Rättat</b>: mål som lagts in i december hamnade på året som snart tar slut. De gäller nu nästa år.']},
  {id:'2026-12-11d',punkter:[
    '<b>Mål</b> är lättare att hitta: rutan <b>Mina mål</b> på Idag är lika stor som de andra. I december sätter du målen för nästa år, och i januari påminner rutan <b>Nytt år, nya mål?</b> om dem.',
  ]},
  {id:'2026-12-11c',punkter:[
    '<b>Tid på dygnet</b> i statistiken räknas nu på timmarna du fiskat och fiskarnas klockslag, så att nätter i pass över flera dygn kommer med. Rutan visar fisk per 10 timmar för gryning, dag, skymning och natt. Gryning och skymning följer solens upp- och nedgång på platsen varje dag. Pass utan start- och sluttid och fiskar utan klockslag kan inte delas upp och räknas inte; under rutan står hur många det gäller.'
  ]},
  {id:'2026-12-11b',punkter:[
    '<b>Planering i hjulet</b>: lägg in egna planer, t.ex. resor, fisketurer eller mäskningsperioder, under Prognos → Mina planer. De syns i säsongshjulet ovanpå din statistik, med vilka arter som har toppfönster då och hur det gått samma tid tidigare år. Mäskningskampanjer kommer med av sig själva.',
    '<b>Fångstmål</b>: bygg egna mål av antal, art, vikt eller längd, reggor, olika vatten och olika arter, t.ex. "en gräskarp över 15 kg" eller "10 karpar över 10 kg från 10 olika vatten". Målen kan gälla året, från idag eller alla år. På Idag ser du hur nära du är, och ett tryck på målet visar ett diagram. Knappen <b>🎯 Sätt upp mål</b> finns på Idag.',
  ]},
  {id:'2026-12-11a',punkter:['Lufttemperatur i statistiken har fler steg: under −5°, −5–0°, 0–5° och vidare upp till 20–25°, 25–30° och över 30°.']},
  {id:'2026-12-10d',punkter:['Passlistan kan filtreras på fångst: Med fångst, Blankpass eller Fisk utan bild. Fisk utan bild visar pass där någon fisk saknar bild, så att du kan leta i bilderna från samma dag. Fiskar som någon i sällskapet fick räknas inte som din fångst.']},
  {id:'2026-12-10c',punkter:['Rutan runt fisken går att justera: dra i hörnen eller kanterna, eller flytta hela rutan genom att dra inuti den.']},
  {id:'2026-12-10b',punkter:['Nytt under Individer: Sök återfångster. Appen jämför fjällmönstret på alla fångstbilder av samma art i ett vatten och visar paren som liknar varandra mest, med linjer mellan fjällen som stämmer. Du avgör själv om det är samma fisk. Allt räknas i telefonen eller datorn, utan nät och utan kostnad.','Märk först varje bild med en ruta runt fisken och vilken sida som syns. Det går att göra direkt i sökningen eller med den lilla rutknappen på fiskbilden i passet.']},
  {id:'2026-12-10a',punkter:['Jultema i december: snö, en stjärna och en granrisgirlang med julkulor i sidhuvudet. Det försvinner av sig självt efter nyårsafton och kan stängas av under Inställningar → Utseende.']},
  {id:'2026-12-09l',punkter:['Tryck på en bild på en individ så visas alla dess bilder i stort format, med datum, vikt och sida. Svep eller använd pilarna för att bläddra.','Dela en individ som bild: knappen Dela som bild i individens fönster gör ett kort med bild, namn, antal fångster, tyngsta vikt, tillväxt per år, viktkurva och fångsterna.']},
  {id:'2026-12-09k',punkter:['Starta pass reagerar nu på första trycket. Förut kunde knappen missa trycket om man just skrivit vattennamnet.']},
  {id:'2026-12-09j',punkter:['Du kan sätta egna etiketter på en fisk, till exempel Stationär eller Vandrande. Du hittar dem under Mer… på fisken och i live-läget när du loggat en fisk. Etiketter du använt förut kommer upp som förslag.','Statistiken och passlistan kan filtreras på en etikett. Under Hantera etiketter i samma lista byter du namn på, slår ihop eller tar bort etiketter. Etiketterna kommer också med i CSV-exporten.']},
  {id:'2026-12-09i',punkter:['Appen räknar nu hur många som använder den, med GoatCounter. Inga cookies, inga IP-adresser och inget från din dagbok skickas, bara att appen öppnats och att enheten varit aktiv en viss dag och månad. Vill du inte räknas stänger du av det under Inställningar → Besöksräkning.']},
  {id:'2026-12-09h',punkter:['Statistiken visar värden som ser felskrivna ut, till exempel vikt i gram i stället för kilo eller ett pass som pågår i mer än en vecka. Tryck Rätta för att öppna passet, eller Stämmer om värdet är rätt.','Flyttar du under ett pass räknas vinden för varje swim för sig, både i Dagarna före och i vattnets vindstatistik.','Hitta saknade pass läser nu CR3-filer från Canon och HEIC-bilder från iPhone. HEIC-bilder kan bara visas i webbläsare som klarar formatet, till exempel Safari, men tid och plats läses överallt.','Importera vatten går fortare: position söks bara för de platser du kryssat i.']},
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
const NYHET={titel:'Nytt i Metedagboken',id:NYHETER[0].id,kommande:[],kommandeNot:'Har du önskemål? Skriv i Facebook-gruppen.'};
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
/* Appen har flyttat till metedagboken.se. Gamla adressen (GitHub Pages) visar rutan "Metedagboken har flyttat"
   tills användaren flyttat dagboken. fd_movetest låtsas vara på gamla adressen (tester). */
const NEW_URL='https://metedagboken.se/';
const oldHost=()=>/\.github\.io$/.test(location.hostname)||!!ls.get('fd_movetest');
/* Inbyggd webbläsare i en annan app (Messenger, Facebook, Instagram m.fl.). Där stoppar Google inloggningen och
   det som sparas stannar i den appens webbläsare. Ger appens namn eller '' (fd_iabtest låtsas, för tester). */
function inAppBrowser(){const u=ls.get('fd_iabtest')||navigator.userAgent||'';
  if(/FB_IAB\/Orca|MessengerForiOS|\bOrca-Android|\bMessenger\b/i.test(u))return 'Messenger';
  if(/FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(u))return 'Facebook';
  if(/Instagram/.test(u))return 'Instagram';
  if(/Snapchat/.test(u))return 'Snapchat';
  if(/musical_ly|Bytedance|TikTok/i.test(u))return 'TikTok';
  if(/LinkedInApp/.test(u))return 'LinkedIn';
  if(/MicroMessenger/.test(u))return 'WeChat';
  if(/\bLine\//.test(u))return 'Line';
  if(/Android/.test(u)&&/; wv\)/.test(u))return 'en annan app';
  return ''}
const toast=(m,ms)=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),ms||3200)};
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}};
/* Testappen (test.metedagboken.se) är samma kod som den skarpa. Bara det här skiljer: märket TEST, egna filer i molnet (js/synk.js),
   Android-paketets namn och att besök inte räknas. fd_testapp låtsas vara testappen (tester). */
const TESTAPP=location.hostname==='test.metedagboken.se'||!!ls.get('fd_testapp');
const APP_HOST=TESTAPP?'test.metedagboken.se':'metedagboken.se',APP_APK=TESTAPP?'metedagboken-test.apk':'metedagboken.apk',APP_PKG='se.metedagboken.app'+(TESTAPP?'.test':'');
if(TESTAPP)$('#homeLink h1').insertAdjacentHTML('beforeend',' <span class="testmark">Test</span>');

/* ---------- storage ---------- */
let dbh;
const openDB=()=>new Promise((res,rej)=>{const r=indexedDB.open('fiskedagbok',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('passes',{keyPath:'id'});d.createObjectStore('photos',{keyPath:'id'});d.createObjectStore('meta',{keyPath:'k'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
/* Tar utrymmet slut avbryts transaktionen med abort, utan error, så båda måste fångas. Annars väntar sparandet för evigt. */
const tx=(store,mode,fn)=>new Promise((res,rej)=>{const t=dbh.transaction(store,mode);const s=t.objectStore(store);const r=fn(s);t.oncomplete=()=>res(r&&r.result);
  const bad=()=>rej(mode==='readwrite'?storeFail(t.error||r?.error):t.error);t.onerror=bad;t.onabort=bad});
/* Fel när något skulle sparas på enheten: visas en gång, och följer med som e.stored så att anroparen inte visar samma fel igen. */
let storeFailAt=0;
function storeFail(err){const e=new Error(err?.name==='QuotaExceededError'?'Lagringen på enheten är full, så ändringen sparades inte. Frigör utrymme och försök igen.':'Ändringen kunde inte sparas på enheten. Försök igen.');
  e.stored=true;if(Date.now()-storeFailAt>4000){storeFailAt=Date.now();toast(e.message)}return e}
addEventListener('unhandledrejection',e=>{if(e.reason?.stored)e.preventDefault()});   // användaren har redan fått besked
const getAll=s=>tx(s,'readonly',st=>st.getAll());
const put=(s,v)=>tx(s,'readwrite',st=>st.put(v));
const del=(s,k)=>tx(s,'readwrite',st=>st.delete(k));
const getOne=(s,k)=>tx(s,'readonly',st=>st.get(k));
const getKeys=s=>tx(s,'readonly',st=>st.getAllKeys());
/* Be webbläsaren spara dagboken permanent, så att den inte rensas när enheten får ont om utrymme.
   Chrome och Safari svarar utan att fråga (ja oftare för installerad app), Firefox frågar en gång. Frågas vid start och efter sparat pass. */
async function askPersist(){try{const s=navigator.storage;if(!s||!s.persist)return null;if(s.persisted&&await s.persisted())return true;return await s.persist()}catch{return null}}
const urlCache=new Map();
async function photoURL(id){if(urlCache.has(id))return urlCache.get(id);const p=await getOne('photos',id)||(E&&E.newBlobs&&E.newBlobs.has(id)?{blob:E.newBlobs.get(id)}:null);if(!p)return null;const u=URL.createObjectURL(p.blob);urlCache.set(id,u);return u}
/* Bilder som används av ett öppet formulär eller ett sparat utkast men inte finns i något sparat pass än.
   Synkens städning får inte ta bort dem, annars blir bilderna i formuläret tomma. */
const busyImport=new Set();   // bilder från en säkerhetskopia som håller på att importeras (passen sparas efter bilderna)
function busyBlobIds(){const s=new Set();
  if(E){for(const id of E.newBlobs?.keys()||[])s.add(id);for(const id of E.swimBlobs?.keys()||[])s.add(id);if(E.p){try{for(const id of blobIds(E.p))s.add(id)}catch{}}for(const id of E.passDraft?.blobIds||[])s.add(id)}
  try{const d=JSON.parse(ls.get('fd_draft')||'null');for(const id of d?.blobIds||[])s.add(id)}catch{}
  for(const id of extBlobs)s.add(id);
  for(const id of busyImport)s.add(id);
  return s}
/* Beskuret omslag: crop={x,y,z} = punkten (andelar av bilden) som ska ligga mitt i rutan och zoom (1 = fyller rutan).
   Bilden får data-crop och placeras när den laddats, i sin förälder (som har overflow:hidden). Samma räkning i canvas (cropGeom). */
const cropAttr=c=>c&&c.z?` data-crop="${(+c.x).toFixed(4)},${(+c.y).toFixed(4)},${(+c.z).toFixed(3)}"`:'';
function cropGeom(Bw,Bh,Iw,Ih,c){const s=Math.max(Bw/Iw,Bh/Ih)*Math.max(1,c&&c.z||1),Dw=Iw*s,Dh=Ih*s,cx=c?c.x:.5,cy=c?c.y:.5;
  return {Dw,Dh,L:Math.min(0,Math.max(Bw-Dw,Bw/2-cx*Dw)),T:Math.min(0,Math.max(Bh-Dh,Bh/2-cy*Dh))}}
function applyCrop(img){const d=img.dataset.crop,b=img.parentElement;if(!d||!b||!img.naturalWidth)return;const [x,y,z]=d.split(',').map(Number),Bw=b.clientWidth,Bh=b.clientHeight;if(!Bw||!Bh)return;
  const g=cropGeom(Bw,Bh,img.naturalWidth,img.naturalHeight,{x,y,z});Object.assign(img.style,{position:'absolute',left:g.L+'px',top:g.T+'px',width:g.Dw+'px',height:g.Dh+'px',maxWidth:'none',maxHeight:'none',objectFit:'fill'});
  if(cropRO&&!b._cropRO){b._cropRO=1;cropRO.observe(b)}}
const cropRO=window.ResizeObserver?new ResizeObserver(es=>{for(const e of es){if(!e.target.isConnected){cropRO.unobserve(e.target);continue}const im=e.target.querySelector(':scope>img[data-crop]');if(im)applyCrop(im)}}):null;
document.addEventListener('load',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.dataset.crop)applyCrop(t)},true);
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
/* Passets bilder med omslaget (p.cover, valt med ★ Omslag) först. Utan valt omslag är första bilden omslag. */
const coverIds=p=>{const L=photoIds(p);return p.cover&&L.includes(p.cover)?[p.cover,...L.filter(x=>x!==p.cover)]:L};
/* Röstanteckningar (ljud) ligger i samma lager som bilderna och synkas på samma sätt. */
const audioIds=p=>(p.events||[]).map(e=>e.audio).filter(Boolean);
/* p.others: andra fiskares fångster på en individ (kind 'indiv'), se js/individer.js */
const blobIds=p=>[...photoIds(p),...audioIds(p),...(p.others||[]).flatMap(cPhotos)];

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
let ui={tab:'pass',q:'',water:'',species:''+'',sort:'new',sWater:'',sSpecies:'',pWater:'',pSpecies:'',mWater:'',sPeriod:'',sFrom:'',sTo:'',aWater:'',aSpecies:'',aYear:'',aMask:false,tag:'',sTag:'',fCatch:''};
/* appen öppnas på startsidan Idag, utom när man kommer tillbaka från en inloggning (då samma flik som förut) */
try{ui.tab=/[?&#](code|state|error)=/.test(location.href)?(ls.get('fd_tab')||'idag'):'idag'}catch{ui.tab='idag'}
/* Öppnad från en flik-länk (t.ex. #stats i en ny webbläsarflik): börja där och ta bort #flik ur adressen */
try{const h=location.hash.slice(1);if(/^[a-z]+$/.test(h)&&document.querySelector(`nav.tabs [data-tab="${h}"]`)){ui.tab=h;history.replaceState(history.state,'',location.pathname+location.search)}}catch{}
/* Inställningar per enhet */
const IDAG_PARTS=[['start','Starta pass och logga i efterhand'],['mask','Att mäska idag'],['year','Mitt fiskeår (december och januari)'],['prognos','Prognos idag'],['like','Liknande dagar'],['season','Säsongen'],['shop','Inköpslista'],['last','Senaste passet'],['flow','Vattenföring (vatten kopplade till SMHI)'],['ytd','Året hittills']];
const PREF_DEF={theme:'auto',spark:'pressure',thumbs:true,wx:true,wrapFt:12,idag:{},seen:false};
let prefs={...PREF_DEF};try{prefs={...PREF_DEF,...JSON.parse(ls.get('fd_prefs')||'{}')}}catch{}
/* Formulär: enkelt (standard) eller avancerat. Den som hade Visa alla fält på får avancerat. */
if(prefs.form!=='enkel'&&prefs.form!=='avancerad')prefs.form=prefs.allFields?'avancerad':'enkel';
const advForm=()=>prefs.form==='avancerad';
const savePrefs=()=>ls.set('fd_prefs',JSON.stringify(prefs));
function applyTheme(){document.documentElement.style.colorScheme=prefs.theme==='auto'?'':prefs.theme;document.documentElement.dataset.theme=prefs.theme}
applyTheme();
/* Jultema i december (svensk tid). Slutar av sig självt 1 januari. Av med prefs.noJul. fd_juldate (ÅÅÅÅ-MM-DD) låtsas vara ett annat datum, för tester och förhandsvisning. */
function svToday(){try{return ls.get('fd_juldate')||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch{return''}}
const julSeason=()=>/^\d{4}-12-/.test(svToday());
const julOn=()=>julSeason()&&!prefs.noJul;
/* Granrisgirlang med julkulor: en ruta på 180 px som upprepas med ett SVG-mönster */
function julGarland(){
  let n='',r=0;const rnd=()=>(r=(r*9301+49297)%233280)/233280,G=['#1f5e2c','#2a7a39','#17482a','#3b8f47'];
  for(let x=-6;x<186;x+=2.2){const y=9+Math.sin(x/180*Math.PI*2)*2;for(const d of[-1,1]){const l=5+rnd()*4,a=(d<0?-1:1)*(0.5+rnd()*0.7);n+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*l*0.5).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}" stroke="${G[(rnd()*4)|0]}"/>`}}
  const ball=(x,c,c2,rr)=>{const cy=31-rr*.2;return `<path d="M${x} 10V${cy-rr-1}" stroke="#c9a640" stroke-width=".9"/><rect x="${x-2}" y="${cy-rr-2.6}" width="4" height="3" rx=".7" fill="#d8b84a"/><circle cx="${x}" cy="${cy}" r="${rr}" fill="${c}"/><circle cx="${x-rr*.35}" cy="${cy-rr*.35}" r="${rr*.28}" fill="${c2}" opacity=".8"/>`};
  const balls=ball(30,'#c8102e','#ff8a8a',7)+ball(90,'#e0b020','#fff0a0',6)+ball(150,'#1f6fd1','#9cc9ff',6.5);
  return `<svg class="julgir" aria-hidden="true" width="100%" height="40"><defs><pattern id="julp" width="180" height="40" patternUnits="userSpaceOnUse"><g stroke-width="1.6" stroke-linecap="round" fill="none">${n}</g>${balls}</pattern></defs><rect width="100%" height="40" fill="url(#julp)"/></svg>`;
}
function applyJul(){
  const on=julOn(),el=document.documentElement;el.classList.toggle('jul',on);
  const tl=document.querySelector('.tagline');if(tl){tl.dataset.std??=tl.textContent;tl.textContent=on?(+svToday().slice(8)>26?'Gott nytt fiskeår!':'God jul och tight lines!'):tl.dataset.std}
  const h=document.querySelector('header.top');if(h&&on&&!h.querySelector('.julgir'))h.insertAdjacentHTML('beforeend',julGarland());
  const h1=document.querySelector('#homeLink h1');if(h1&&on&&!h1.querySelector('.julstar'))h1.insertAdjacentHTML('beforeend','<svg class="julstar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.7l7.1-.6z" fill="#f4c542"/></svg>');
}
applyJul();
