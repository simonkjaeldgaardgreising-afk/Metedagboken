/* Metedagboken – Spåret: följer dina rörelser under passet med telefonens GPS (bara i Android-appen).
   Mätningen görs av Android-appen, även med låst skärm (android/app, SparService). Den här filen hämtar mätpunkterna,
   känner av vilka sparade swims du varit vid och visar tidslinjen och kartan. Laddas efter js/live.js.
   I vanliga webbläsare finns ingen brygga (window.MdbSpar) och då syns inget av det här, utom spår som redan är sparade.

   Rådata från telefonen, en rad per mätning: [ms, lat, lon, osäkerhet m] eller {e:'start|vila|ror|stopp|platsav|platspa', t:ms, b:batteri %, v:varför}.
   Sparas på passet som p.track={v,t0,pts:[[sekunder efter t0,lat,lon,osäkerhet]],seg:[{k,a,b,…}],dist,ev,done}:
   seg.k: 'swim' (spot), 'stopp' (lat, lon), 'gang' (dist) eller 'glapp' (inget mätt). Bara uppmätta punkter, inget räknas ut emellan.
   Medan passet pågår är p.track={live:true}; p.track.nej=[id] är flyttar användaren tagit bort. */
const SPAR={
  acc:50,           // sämre mätpunkter än så används inte (m)
  inM:40,outM:60,   // inom inM från nålen räknas som framme, utanför outM som borta
  inMin:3,outMin:2, // så länge måste det gälla, så att man inte räknas in av att gå förbi
  stopM:30,stopMin:10, // stopp utan sparat swim: kvar inom stopM i minst stopMin minuter
  gapMin:12,        // längre än så utan mätpunkt är ett glapp
  keepM:6,          // spåret glesas ut så att det aldrig avviker mer än så från det uppmätta
};

/* ---------- bryggan till Android-appen ---------- */
const sparWait=new Map();let sparN=0;
const sparNative=()=>window.MdbSpar||null;
/* Android-appen startar sidan med #androidapp-<version>. Sedan öppnar Chrome en kanal (SparBridge.java): ett tomt meddelande med en port.
   1.1 och 1.2 startar med bara #androidapp och får aldrig någon kontakt. */
{const m=/^#androidapp(?:-([\d.]+))?$/.exec(location.hash);
 if(m){try{sessionStorage.setItem('fd_androidapp',m[1]||'1')}catch{}
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}}}
const sparAppV=()=>{try{return sessionStorage.getItem('fd_androidapp')||''}catch{return ''}},sparApp=()=>!!sparAppV();
/* Avsändaren är sidans egen värd med android-app:// (Chrome klipper bort paketnamnet). Chrome har redan kontrollerat i assetlinks.json att appen får använda den. */
const SPAR_ORIGIN='android-app://'+location.hostname;
window.addEventListener('message',e=>{const port=e.ports&&e.ports[0];if(!port)return;
  if(e.origin!==SPAR_ORIGIN&&!e.origin.startsWith(SPAR_ORIGIN+'/')){sparAvvisad=e.origin||'okänd';if(sparReady)sparRedraw();return}
  port.onmessage=m=>sparIn(m.data);   // svaret kan komma i en nyare kanal än frågan
  window.MdbSpar={postMessage:m=>port.postMessage(m),onmessage:e=>sparIn(e.data)};
  port.postMessage('{"hej":1}');sparErr='';
  if(sparReady){sparRedraw();sparPoll();sparLate().catch(x=>console.error(x))}});
const sparSamsung=/SamsungBrowser/.test(navigator.userAgent);   // Android-appen före 1.2 öppnades i telefonens standardwebbläsare
let sparAvvisad=''; // syns i rutan, för felsökning
let sparReady=false; // sätts i start.js när dagboken är inläst
function sparIn(data){let a=null;try{a=JSON.parse(data)}catch{}const w=a&&sparWait.get(a.id);if(w){sparWait.delete(a.id);clearTimeout(w.t);w.ok(a)}}
function sparCall(cmd,args={},ms=5000){const n=sparNative();if(!n)return Promise.reject(new Error('Spårning finns bara i Android-appen'));
  if(!n.onmessage)n.onmessage=e=>sparIn(e.data);
  return new Promise((ok,no)=>{const id=++sparN,t=ms?setTimeout(()=>{sparWait.delete(id);no(new Error('Telefonen svarade inte'))},ms):0;
    sparWait.set(id,{ok,t});n.postMessage(JSON.stringify({id,cmd,...args}))})}

/* ---------- uträkningen ---------- */
/* Städar mätpunkterna: för osäkra bort, och ensamma hopp (långt ut och tillbaka igen) */
function sparClean(raw){
  const P=raw.filter(r=>Array.isArray(r)&&r[3]<=SPAR.acc).map(r=>({t:r[0],lat:r[1],lon:r[2],acc:r[3]})).sort((a,b)=>a.t-b.t);
  return P.filter((p,i)=>{const a=P[i-1],b=P[i+1];if(!a||!b)return true;const d1=distM(a,p),d2=distM(p,b);return !(Math.min(d1,d2)>40&&distM(a,b)<Math.min(d1,d2)/2)})}
/* Glesar ut spåret (Douglas–Peucker i tid och rum): bara riktiga mätpunkter blir kvar, och både väg och tid stämmer inom tol meter */
function sparThin(P,tol=SPAR.keepM){
  if(P.length<3)return P.slice();const keep=new Uint8Array(P.length),st=[[0,P.length-1]];keep[0]=keep[P.length-1]=1;
  while(st.length){const [i,j]=st.pop(),a=P[i],b=P[j];let m=tol,k=-1;
    for(let n=i+1;n<j;n++){const f=(P[n].t-a.t)/((b.t-a.t)||1),d=distM(P[n],{lat:a.lat+(b.lat-a.lat)*f,lon:a.lon+(b.lon-a.lon)*f});if(d>m){m=d;k=n}}
    if(k>=0){keep[k]=1;st.push([i,k],[k,j])}}
  return P.filter((_,i)=>keep[i])}
/* Gångsträcka: hoppar över GPS-darr genom att bara räkna när man kommit längre bort än osäkerheten */
function sparDist(P){let s=0,a=P[0];for(const p of P){const d=distM(a,p);if(d>Math.max(8,Math.min(25,p.acc))){s+=d;a=p}}return s}
/* Besök vid sparade swims. Tiden är första mätpunkten inom gränsen. */
function sparVisits(P,sw,gaps=[]){
  const out=[];let cur=null,cand=null,away=null;
  const near=(p,r)=>{let b=null,bd=r;for(const s of sw){const d=distM(p,s);if(d<=bd){bd=d;b=s}}return b};
  for(const p of P){
    if(gaps.some(g=>g.b===p.t)){if(cur)out.push(cur);cur=cand=away=null}   // vad som hände under ett glapp vet vi inte
    if(cur){
      const n=near(p,SPAR.inM),stay=distM(p,cur.s)<=SPAR.outM&&(!n||n===cur.s);
      if(stay){cur.b=p.t;away=null}
      else{if(!away)away=p.t;if(p.t-away>=SPAR.outMin*6e4){out.push(cur);cur=null;away=null}}
    }
    const n=near(p,SPAR.inM);
    if(n&&(!cur||n!==cur.s)){if(!cand||cand.s!==n)cand={s:n,a:p.t};
      if(p.t-cand.a>=SPAR.inMin*6e4){if(cur)out.push(cur);cur={s:n,a:cand.a,b:p.t};cand=null;away=null}}
    else cand=null;
  }
  if(cur)out.push(cur);
  for(let i=1;i<out.length;i++)if(out[i].a<out[i-1].b)out[i-1].b=out[i].a;
  /* Kort sväng bort och tillbaka till samma swim räknas som samma besök */
  return out.reduce((L,v)=>{const l=L[L.length-1];if(l&&l.s===v.s&&v.a-l.b<5*6e4&&!gaps.some(g=>g.a>=l.b&&g.b<=v.a))l.b=v.b;else L.push(v);return L},[])}
/* Stopp på platser som inte är sparade swims */
function sparStops(P){
  const out=[];let i=0;
  /* Mitten (medianen) hålls sorterad i stället för att räknas om för varje punkt, annars står telefonen still på långa pass */
  const ins=(A,v)=>{let l=0,h=A.length;while(l<h){const m=(l+h)>>1;if(A[m]<=v)l=m+1;else h=m}A.splice(l,0,v)};
  while(i<P.length){let j=i+1,c=P[i];const la=[c.lat],lo=[c.lon];
    while(j<P.length&&distM(c,P[j])<=SPAR.stopM){ins(la,P[j].lat);ins(lo,P[j].lon);j++;c={lat:la[la.length>>1],lon:lo[lo.length>>1]}}
    if(P[j-1].t-P[i].t>=SPAR.stopMin*6e4){const l=out[out.length-1];
      if(l&&distM(l,c)<SPAR.stopM&&P[i].t-l.b<5*6e4){l.b=P[j-1].t}else out.push({a:P[i].t,b:P[j-1].t,...c});i=j}
    else i++}
  return out}
const sparSwims=w=>swims.filter(s=>normS(s.water)===normS(w)&&s.name&&s.lat!=null&&s.lon!=null).map(s=>({name:s.name,lat:+s.lat,lon:+s.lon}));
/* Allt om ett spår: segment i tidsordning, sträcka, utglesade punkter och händelser */
function sparCalc(raw,w){
  const P=sparClean(raw),ev=raw.filter(r=>r&&r.e);if(!P.length)return {P,ev,seg:[],dist:0};
  const seg=[],T=(a,b)=>P.filter(p=>p.t>=a&&p.t<=b);
  /* Glapp: ingen mätpunkt på länge. Vilade mätningen (telefonens rörelsesensor kände ingen rörelse) och nästa punkt är på
     samma ställe var man kvar, det är inget glapp: Android kan hoppa över mätningar när telefonen ligger helt still. */
  const gaps=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(b.t-a.t<=SPAR.gapMin*6e4)continue;
    const E=ev.filter(e=>e.t<b.t-1e3),l=E[E.length-1],has=x=>ev.some(e=>e.e===x&&e.t>=a.t-6e4&&e.t<=b.t);
    if(l&&(l.e==='vila'||l.e==='ror'&&b.t-l.t<12e4&&E[E.length-2]?.e==='vila')&&distM(a,b)<=SPAR.outM)continue;
    gaps.push({k:'glapp',a:a.t,b:b.t,v:has('platsav')?'platsav':has('stopp')?'stopp':''})}
  const visits=sparVisits(P,sparSwims(w),gaps).map(v=>({k:'swim',spot:v.s.name,a:v.a,b:v.b}));
  const busy=[...visits,...gaps].sort((x,y)=>x.a-y.a),t0=P[0].t,t1=P[P.length-1].t;
  const walk=(a,b)=>{const Q=T(a,b);if(b<=a||Q.length<2)return;const L=sparStops(Q);let s=a;
    const go=(x,y)=>{if(y-x>=3e4){const R=T(x,y);if(R.length>1)seg.push({k:'gang',a:x,b:y,dist:Math.round(sparDist(R))})}};
    for(const q of L){go(s,q.a);seg.push({k:'stopp',...q});s=q.b}go(s,b)};
  let s=t0;for(const b of busy){walk(s,b.a);seg.push(b);s=Math.max(s,b.b)}walk(s,t1);
  let dist=0;for(const x of seg)if(x.k!=='glapp'){if(x.dist==null&&x.k==='swim')x.dist=Math.round(sparDist(T(x.a,x.b)));dist+=x.dist||0}
  return {P,ev,seg,dist}}
/* Det som sparas på passet */
function sparPack(raw,w,old){
  const r=sparCalc(raw,w),keep=old?.nej?{nej:old.nej}:{};if(!r.P.length)return {v:1,pts:[],seg:[],dist:0,ev:sparEv(r.ev),...keep};
  const t0=r.P[0].t,parts=[];let from=0;   // över ett glapp ska punkterna på båda sidor finnas kvar
  for(let i=1;i<=r.P.length;i++)if(i===r.P.length||r.P[i].t-r.P[i-1].t>SPAR.gapMin*6e4){parts.push(...sparThin(r.P.slice(from,i)));from=i}
  return {v:1,t0,pts:parts.map(p=>[Math.round((p.t-t0)/1000),+p.lat.toFixed(5),+p.lon.toFixed(5),p.acc]),
    seg:r.seg.map(x=>x.lat==null?x:{...x,lat:+x.lat.toFixed(5),lon:+x.lon.toFixed(5)}),dist:r.dist,ev:sparEv(r.ev),...keep}}
/* Av telefonens händelser sparas bara start, stopp och avstängd plats (vila och rörelse behövs inte efteråt) */
const sparEv=L=>L.filter(e=>!['vila','ror'].includes(e.e));

/* ---------- klockslag ---------- */
const sparDay=t=>localDate(new Date(t)),sparHm=t=>new Date(t).toTimeString().slice(0,5);
const sparMs=(d,t)=>new Date(d+'T'+t+':00').getTime();
const sparDur=ms=>{const m=Math.max(1,Math.round(ms/6e4));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};

/* ---------- swimmen förs in i passet ----------
   Varje nytt swim blir en flytt (p.moves) och en händelse med gps:true, med tiden då man kom fram. Det användaren
   själv skrivit gäller alltid först, och en flytt som tagits bort kommer inte tillbaka (p.track.nej). */
const sparMvId=(t,s)=>'gps'+Math.round(t/6e4)+normS(s).replace(/[^a-z0-9]/g,'');
function sparMoves(p,seg){
  const own=(p.moves||[]).filter(m=>!m.gps),nej=p.track?.nej||[],q={...p,moves:own.slice()},add=[];
  for(const v of seg)if(v.k==='swim'){
    const id=sparMvId(v.a,v.spot),date=sparDay(v.a),time=sparHm(v.a);
    if(nej.some(n=>n===id)||normS(spotAt(q,date,time))===normS(v.spot))continue;
    if(own.some(m=>m.time&&normS(m.spot)===normS(v.spot)&&sparMs(m.date||p.date,m.time)>=v.a-6e5&&sparMs(m.date||p.date,m.time)<=v.b))continue;
    const m={id,spot:v.spot,date,time,gps:true};q.moves.push(m);add.push(m)}
  const had=(p.moves||[]).filter(m=>m.gps).map(m=>m.id).join(),now=add.map(m=>m.id).join();
  if(had===now)return [];
  const old=new Set(had.split(','));p.moves=[...own,...add];if(!p.moves.length)delete p.moves;
  p.events=[...(p.events||[]).filter(e=>!(e.gps&&e.type==='move')),...add.map(m=>({id:'e'+m.id,type:'move',time:m.time,date:m.date,note:m.spot,gps:true}))]
    .map((e,i)=>[e,i]).sort((a,b)=>evKey(a[0],p).localeCompare(evKey(b[0],p))||a[1]-b[1]).map(x=>x[0]);
  return add.filter(m=>!old.has(m.id))}
function sparNej(p,e){const id=e.id.slice(1);p.moves=(p.moves||[]).filter(m=>m.id!==id);if(!p.moves.length)delete p.moves;
  p.track={...(p.track||{}),nej:[...(p.track?.nej||[]),id]}}

/* ---------- under passet ---------- */
let sparRaw={id:null,L:[]},sparSt=null,sparBusy=false,sparErr='';
async function sparFetch(id){if(sparRaw.id!==id)sparRaw={id,L:[]};const box=sparRaw;let a;
  do{a=await sparCall('read',{pass:id,fran:box.L.length});if(a.rader?.length)box.L=[...box.L,...a.rader]}while(a.mer&&a.rader?.length);return box.L}
const sparOn=p=>!!(p&&sparSt&&sparSt.pa&&sparSt.pass===p.id);
async function sparPoll(){
  const p=livePass();if(!sparNative()||!p||sparBusy)return;sparBusy=true;
  try{sparSt=await sparCall('status');
    if(p.track?.live){const L=await sparFetch(p.id),q=livePass();if(!q||q.id!==p.id)return;
      const r=sparCalc(L,q.water),nya=sparMoves(q,r.seg);sparNow=r;
      if(nya.length){await liveSave(q);const m=nya[nya.length-1];toast(`📍 Du är vid ${m.spot} sedan ${m.time}`);sparRedraw();return}}
    sparCardUI()
  }catch(e){sparErr=e.message;sparCardUI()}finally{sparBusy=false}}
let sparNow=null;
/* Live-rutan ritas bara om när inget håller på att fyllas i */
function sparRedraw(){if($('#liveSheet').hidden)return;if(liveFish||liveInput||liveRodPick||liveRec||liveLost||liveSeen)sparCardUI();else drawLive()}
const sparCard=p=>sparNative()||sparApp()||p.track?.live?`<div class="sparcard" id="sparCard">${sparCardHtml(p)}</div>`:'';
function sparCardHtml(p){
  if(!sparNative()){const old=!sparAppV().includes('.');
    return `<div class="sparhd"><span aria-hidden="true">🛰️</span><div><b>GPS-spårning</b><br><span class="sub">${old?`Den här versionen av Android-appen får ingen kontakt med GPS:en. Installera 1.4 ovanpå, stäng appen helt och öppna den igen.${sparSamsung?' Synka först: den nya öppnas i Chrome i stället för Samsung Internet, så du loggar in på synken där.':''}`:sparSamsung?'Spårningen fungerar bara när appen öppnas i Chrome. Installera eller slå på Chrome i telefonen och öppna appen igen.':'Söker kontakt med appen. Tar det mer än en halv minut: stäng appen helt och öppna den igen, och se till att Chrome är uppdaterad.'}${sparAvvisad?` (Avvisad avsändare: ${esc(sparAvvisad)})`:''}</span></div></div>
    <div class="row">${old?'<a class="btn small primary" id="sparApk" href="ladda-ner/metedagboken.apk" download="metedagboken.apk">Ladda ner 1.4</a>':'<a class="btn small" id="sparInfo" href="intent://felsok#Intent;scheme=metedagboken;package=se.metedagboken.app;end">Visa felsökning</a>'}</div>`}
  const r=sparNow&&sparRaw.id===p.id?sparNow:null,last=r?.P[r.P.length-1];
  if(sparOn(p)){const s=r?.seg[r.seg.length-1],off=[...(r?.ev||[])].reverse().find(e=>e.e==='platsav'||e.e==='platspa')?.e==='platsav';
    return `<div class="sparhd"><span class="spardot${off?' off':''}"></span><div><b>${off?'Platsen är avstängd i telefonen':'Följer dina rörelser'}</b><br><span class="sub">${off?'Slå på Plats i telefonen, så fortsätter mätningen.':last?`${distTxt(r.dist)} · ${s?.k==='swim'?`vid ${esc(s.spot)} sedan ${sparHm(s.a)}`:s?.k==='stopp'?`stilla sedan ${sparHm(s.a)}`:`senaste position ${sparHm(last.t)} (±${last.acc} m)`}`:'Väntar på första positionen …'}</span></div></div>
      <div class="row"><button type="button" class="btn small" id="sparShow"${last?'':' disabled'}>🗺️ Visa spåret</button><button type="button" class="btn small" id="sparStop">Stoppa</button></div>`}
  const why=p.track?.live&&(sparSt?.varfor==='batteri'?'Spårningen stoppades: batteriet är nästan slut.':sparSt?.varfor==='avbruten'?'Telefonen avbröt spårningen.':'Spårningen är stoppad.');
  return `<div class="sparhd"><span aria-hidden="true">🛰️</span><div><b>${why||'Följ mina rörelser'}</b><br><span class="sub">${sparErr?esc(sparErr):why?'Det som hunnit mätas finns kvar.':'GPS-spår med tider, och appen känner av vilket swim du är vid.'}</span></div></div>
    <div class="row">${last?'<button type="button" class="btn small" id="sparShow">🗺️ Visa spåret</button>':''}<button type="button" class="btn small primary" id="sparGo">${why?'Starta igen':'Starta'}</button></div>`}
function sparCardUI(){const e=$('#sparCard'),p=livePass();if(e&&p){e.innerHTML=sparCardHtml(p);sparBind()}}
function sparBind(){
  if($('#sparGo'))$('#sparGo').onclick=sparAsk;
  if($('#sparStop'))$('#sparStop').onclick=async()=>{try{sparSt=await sparCall('stop');await sparPoll()}catch(e){toast(e.message)}sparCardUI()};
  if($('#sparShow'))$('#sparShow').onclick=()=>{const p=livePass();if(p)openSpar({...p,track:sparPack(sparRaw.L,p.water,p.track)},true)}}
/* Frågan före start: vad som mäts, var det sparas och hur man stänger av (Googles krav, och schysst) */
function sparAsk(){
  if(ls.get('fd_sparok'))return sparStart();
  const d=document.createElement('dialog');d.className='welcome';d.id='sparDlg';
  d.innerHTML=`<div style="padding:20px"><h2 tabindex="-1" autofocus>Följ mina rörelser</h2>
    <p>Metedagboken samlar in telefonens position <b>även när skärmen är låst eller appen är stängd</b>, från att du trycker Starta tills du avslutar passet eller trycker Stoppa. En notis syns hela tiden.</p>
    <p>Positionerna används för att visa din rörelse på en karta och en tidslinje, och för att känna av när du kommit till ett av dina swims.</p>
    <p>Spåret sparas i din dagbok och följer med när du synkar till ditt eget konto. Ingen annan får det. Det raderas tillsammans med passet, eller med knappen Ta bort spåret.</p>
    <div class="row wbtns"><button type="button" class="btn" id="sparNo">Avbryt</button><button type="button" class="btn primary" id="sparYes">Starta</button></div></div>`;
  document.body.append(d);const end=()=>{d.close();d.remove()};d.addEventListener('cancel',e=>{e.preventDefault();end()});
  $('#sparNo').onclick=end;$('#sparYes').onclick=()=>{ls.set('fd_sparok','1');end();sparStart()};
  if(d.showModal)d.showModal();else d.setAttribute('open','')}
const SPAR_FEL={nekad:'Appen får inte använda platsen. Tillåt Plats för appen i telefonens inställningar.',ungefarlig:'Välj Exakt plats för appen i telefonens inställningar. Ungefärlig plats räcker inte för att följa dig.',platsav:'Platsen är avstängd i telefonen. Slå på den och försök igen.'};
async function sparStart(){
  const p=livePass();if(!p)return;sparErr='';
  try{const a=await sparCall('start',{pass:p.id,namn:p.water},0);   // ingen tidsgräns: Android frågar om tillstånd
    if(a.fel){sparErr=SPAR_FEL[a.fel]||'Spårningen gick inte att starta.';sparCardUI();return}
    sparSt=a;const q=livePass();if(!q||q.id!==p.id)return;q.track={...(q.track||{}),live:true};await liveSave(q);sparCardUI();sparPoll()
  }catch(e){sparErr=e.message;sparCardUI()}}
/* Passet avslutas: stoppa mätningen och spara spåret. Går det inte att nå telefonen hämtas spåret nästa gång appen öppnas. */
async function sparFinish(p){
  if(!p.track||p.track.done||!sparNative())return false;
  try{const s=await sparCall('status');if(s.pa&&s.pass===p.id)await sparCall('stop');
    const L=await sparFetch(p.id),r=sparPack(L,p.water,p.track);if(!r.pts.length){delete p.track;return true}
    sparMoves(p,r.seg);p.track={...r,done:true};sparNow=null;sparSt=null;return true
  }catch{toast('Spåret hämtas nästa gång du öppnar appen');return false}}
async function sparCancel(id){if(!sparNative())return;try{const s=await sparCall('status');if(s.pa&&s.pass===id)await sparCall('stop');await sparCall('drop',{pass:id})}catch{}sparNow=null;sparSt=null}
/* Vid start: pass som avslutades utan att spåret hann hämtas */
async function sparLate(){if(!sparNative())return;for(const p of passes.filter(x=>x.track?.live&&!x.live)){delete p.track.live;if(await sparFinish(p))await savePassRec(p);else p.track.live=true}}
setInterval(()=>{if(!document.hidden)sparPoll()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sparPoll()});

/* ---------- tidslinjen och kartan ---------- */
const SPAR_K={swim:['📍','var(--reed)'],stopp:['⏸','var(--fly)'],gang:['🚶','var(--lake2)'],glapp:['…','var(--line)']};
const SPAR_STOP={batteri:'batteriet nästan slut',avbruten:'telefonen avbröt',du:''};
/* Fisk och händelser med klockslag, som ms. Flyttarna som GPS:en hittat syns redan som swim. */
function sparMarks(p){return (p.catches||[]).filter(c=>c.time).map(c=>({t:sparMs(c.date||p.date,c.time),ic:'🐟',tx:catchTxt(c)+(c.angler?` (${esc(c.angler)})`:''),fish:true}))
  .concat((p.events||[]).filter(e=>e.time&&!(e.type==='fish'&&e.catch)&&!(e.type==='move'&&e.gps)).map(e=>({t:sparMs(e.date||p.date,e.time),ic:EV[e.type][0],tx:EV[e.type][1]+(e.note?': '+esc(e.note):'')})))
  .sort((a,b)=>a.t-b.t)}
/* Senaste uppmätta punkten vid en tidpunkt */
const sparAt=(k,t)=>{let r=k.pts[0];const s=(t-k.t0)/1000+60;for(const x of k.pts){if(x[0]>s)break;r=x}return r};
const sparHas=p=>!!(p.track&&p.track.pts&&p.track.pts.length&&p.track.seg);
const sparLen=k=>k.t0+k.pts[k.pts.length-1][0]*1000;
function sparBar(p){const k=p.track,a=k.t0,b=sparLen(k),w=Math.max(1,b-a),pc=t=>((Math.min(b,Math.max(a,t))-a)/w*100).toFixed(2);
  return `<div class="sparbar" aria-hidden="true">${k.seg.map(s=>`<i class="sk-${s.k}" style="left:${pc(s.a)}%;width:${(pc(s.b)-pc(s.a)).toFixed(2)}%"></i>`).join('')}${sparMarks(p).filter(m=>m.fish).map(m=>`<b style="left:${pc(m.t)}%">🐟</b>`).join('')}</div>`}
/* Rutan i passvyn */
function sparHtml(p){if(!sparHas(p))return '';const k=p.track,n=new Set(k.seg.filter(s=>s.k==='swim').map(s=>normS(s.spot))).size;
  return `<h3 style="font-size:24px;margin-top:20px">Rörelser</h3><button type="button" class="sparbox" data-spar>${sparBar(p)}<span class="sparends"><span>${sparHm(k.t0)}</span><span>${sparHm(sparLen(k))}</span></span><span><b>${distTxt(k.dist)}</b>${n?` · ${n} swim`:''}${k.seg.some(s=>s.k==='stopp')?` · ${(n=>n===1?'1 annat stopp':n+' andra stopp')(k.seg.filter(s=>s.k==='stopp').length)}`:''}</span><span class="sparlink">Visa karta och tidslinje</span></button>`}
function sparRows(p,live){
  const k=p.track,multi=sparDay(k.t0)!==sparDay(sparLen(k)),hm=t=>(multi?esc(dayLbl(sparDay(t)))+' ':'')+sparHm(t),M=sparMarks(p),used=new Set();let n=0;
  const mk=(a,b)=>M.filter((m,i)=>!used.has(i)&&m.t+59999>=a&&m.t<b&&used.add(i)).map(m=>`<li class="sparmk"><span>${m.ic} ${sparHm(m.t)}</span> ${m.tx}</li>`).join('');
  const ul=s=>s?`<ul>${s}</ul>`:'',S=(k.ev||[]).find(e=>e.e==='start'),E=[...(k.ev||[])].reverse().find(e=>e.e==='stopp'),bat=e=>e&&e.b>=0?` · batteri ${e.b} %`:'';
  const before=mk(-Infinity,k.seg[0]?.a??k.t0);
  return `<ol class="spartl">${S?`<li class="spare"><time>${hm(S.t)}</time><div>Spårningen startade${bat(S)}${ul(before)}</div></li>`:ul(before)}${k.seg.map((s,i)=>{
    const num=s.k==='swim'||s.k==='stopp'?++n:0,last=i===k.seg.length-1,inner=ul(mk(s.a,last?s.b+6e4:s.b));
    const t=s.k==='swim'?`<b>${esc(s.spot)}</b> · ${sparDur(s.b-s.a)}${s.dist>=50?` <span class="sub">rörde dig ${distTxt(s.dist)}</span>`:''}`
      :s.k==='stopp'?`<b>Stopp</b> · ${sparDur(s.b-s.a)} <span class="sub">inget sparat swim här</span>${live?'':`<br><button type="button" class="btn small" data-sparswim="${i}">+ Spara som swim</button>`}`
      :s.k==='gang'?`${s.dist<30?'Små förflyttningar':distTxt(s.dist)} · ${sparDur(s.b-s.a)}`
      :`<span class="sub">Ingen mätning i ${sparDur(s.b-s.a)}${s.v==='platsav'?', platsen var avstängd':s.v==='stopp'?', spårningen var stoppad':''}</span>`;
    return `<li class="sk-${s.k}" data-sparseg="${i}"><time>${hm(s.a)}</time><div><i class="sparic">${num||SPAR_K[s.k][0]}</i>${t}${inner}</div></li>`}).join('')}${E&&!live?`<li class="spare"><time>${hm(E.t)}</time><div>Spårningen slutade${SPAR_STOP[E.v]?` (${SPAR_STOP[E.v]})`:''}${bat(E)}${ul(mk(-Infinity,Infinity))}</div></li>`:ul(mk(-Infinity,Infinity))}</ol>`}
function openSpar(p,live){
  if(!sparHas(p)){toast('Inget spår än');return}
  $('#sparView')?.remove();const k=p.track,d=document.createElement('dialog');d.id='sparView';d.className='navdlg sparview';
  const a=k.t0,b=sparLen(k),n=s=>`${s} swim`,vis=new Set(k.seg.filter(s=>s.k==='swim').map(s=>normS(s.spot))).size;
  d.innerHTML=`<div class="navhead"><div><b>Rörelser</b><br><span class="sub">${esc(p.water||'')} · ${esc(dayLbl(sparDay(a)))} · ${distTxt(k.dist)}${vis?' · '+n(vis):''}</span></div><button type="button" class="btn ghost dlgx" aria-label="Stäng">✕</button></div>
    <div class="sparscroll"><div id="sparMap" class="sparmap"></div>
    <div class="sparscrub">${sparBar(p)}<input type="range" id="sparT" min="${a}" max="${b}" step="1000" value="${b}" aria-label="Tid"><p id="sparTx" class="sub"></p></div>
    ${sparRows(p,live)}
    <p class="sub">Tiderna är när telefonen mätte dig inom ${SPAR.inM} m från swimmets nål. GPS:en kan visa några meter fel, mer under träd.</p>
    ${live?'':`<div class="row">${sparNative()&&k.done&&!p.sample?'<button type="button" class="btn small" id="sparShare">Ladda ner mätfilen</button>':''}<button type="button" class="btn small" id="sparDel">Ta bort spåret</button></div>`}</div>`;
  document.body.append(d);let m=null,dot=null;
  const close=()=>{const x=m;m=null;try{x&&rmMap(x)}catch{}d.close();d.remove()};
  d.querySelector('.dlgx').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});
  if(d.showModal)d.showModal();else d.setAttribute('open','');
  if(window.L){
    m=L.map('sparMap',{zoomSnap:.5,scrollWheelZoom:true,wheelPxPerZoomLevel:90});addBase(m);
    /* Linjen bryts vid glapp: inget ritas där inget är uppmätt */
    const lines=[[]];k.pts.forEach((x,i)=>{if(i&&k.seg.some(s=>s.k==='glapp'&&s.a>=k.t0+k.pts[i-1][0]*1000-1500&&s.b<=k.t0+x[0]*1000+1500))lines.push([]);lines[lines.length-1].push([x[1],x[2]])});
    for(const l of lines)if(l.length>1){L.polyline(l,{color:'#fff',weight:7,opacity:.85,interactive:false}).addTo(m);L.polyline(l,{color:'#1c7ed6',weight:4,interactive:false}).addTo(m)}
    let i=0;const seen=[];
    for(const s of k.seg){if(s.k!=='swim'&&s.k!=='stopp')continue;i++;const q=s.k==='stopp'?s:swimPos(p.water,s.spot)||(x=>({lat:x[1],lon:x[2]}))(sparAt(k,s.a));
      const o=seen.find(x=>x.k===s.k&&distM(x.q,q)<5);if(o){o.n.push(i);o.s.push(s)}else seen.push({k:s.k,q,n:[i],s:[s]})}
    for(const x of seen)L.marker([x.q.lat,x.q.lon],{icon:L.divIcon({className:'sparpin sk-'+x.k,html:`<b>${x.n.join(', ')}</b>`,iconSize:[28,28],iconAnchor:[14,14]})}).addTo(m)
      .bindTooltip(`${x.k==='swim'?esc(x.s[0].spot):'Stopp'}: ${x.s.map(s=>`${sparHm(s.a)}–${sparHm(s.b)}`).join(', ')}`);
    for(const f of sparMarks(p).filter(f=>f.fish&&f.t>=a-6e4&&f.t<=b+6e4)){const x=sparAt(k,f.t);L.marker([x[1],x[2]],{icon:L.divIcon({className:'sparfish',html:'🐟',iconSize:[24,24],iconAnchor:[12,30]})}).addTo(m).bindTooltip(`${sparHm(f.t)} ${f.tx}`)}
    dot=L.circleMarker([k.pts[0][1],k.pts[0][2]],{radius:8,color:'#fff',weight:3,fillColor:'#e8590c',fillOpacity:1,interactive:false}).addTo(m);
    const fit=()=>m&&m.fitBounds(k.pts.map(x=>[x[1],x[2]]),{padding:[34,34],maxZoom:18});fit();setTimeout(()=>{if(m){m.invalidateSize();fit()}},200);
  }else $('#sparMap').hidden=true;
  const at=t=>{const s=k.seg.find(s=>t>=s.a&&t<=s.b)||k.seg[k.seg.length-1],x=sparAt(k,t);$('#sparT').value=t;
    if(dot)dot.setLatLng([x[1],x[2]]);
    $('#sparTx').innerHTML=`<b>${sparHm(t)}</b> ${!s?'':s.k==='swim'?'vid '+esc(s.spot):s.k==='stopp'?'stopp utan sparat swim':s.k==='gang'?'på väg':'ingen mätning'} · mätpunkt ${sparHm(k.t0+x[0]*1000)} (±${x[3]} m)`;
    d.querySelectorAll('[data-sparseg]').forEach(l=>l.classList.toggle('on',k.seg[+l.dataset.sparseg]===s))};
  $('#sparT').oninput=e=>at(+e.target.value);at(b);
  d.querySelectorAll('[data-sparseg]').forEach(l=>l.onclick=e=>{if(e.target.closest('button'))return;const s=k.seg[+l.dataset.sparseg];at(s.a);const x=sparAt(k,s.a);m&&m.panTo&&m.panTo([x[1],x[2]]);$('#sparMap').scrollIntoView({block:'nearest'})});
  d.querySelectorAll('[data-sparswim]').forEach(x=>x.onclick=async()=>{const s=k.seg[+x.dataset.sparswim],nm=(prompt('Vad heter swimmet?')||'').trim();if(!nm)return;
    const q=passes.find(y=>y.id===p.id);if(!q)return;
    if(findSwim(q.water,nm)?.lat!=null&&!confirm(`${nm} finns redan. Flytta nålen hit?`))return;
    await setSwimPos(q.water,nm,{lat:s.lat,lon:s.lon});q.track.seg[+x.dataset.sparswim]={k:'swim',spot:nm,a:s.a,b:s.b,dist:0};sparMoves(q,q.track.seg);await savePassRec(q);
    toast(nm+' är sparat');close();sparView(q.id)});
  if($('#sparShare'))$('#sparShare').onclick=async()=>{try{const L=await sparFetch(p.id);const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({pass:{vatten:p.water,start:p.start,slut:p.end},swims:sparSwims(p.water),rader:L})],{type:'application/json'}));l.download=`spar-${sparDay(k.t0)}.json`;l.click()}catch(e){toast(e.message)}};
  if($('#sparDel'))$('#sparDel').onclick=async()=>{if(!confirm('Ta bort spåret? Passet, fiskarna och swimmen finns kvar.'))return;const q=passes.find(y=>y.id===p.id);if(!q)return;
    delete q.track;await savePassRec(q);if(sparNative())sparCall('drop',{pass:q.id}).catch(()=>{});close();sparView(q.id,true);toast('Spåret är borttaget')};
}
/* Ritar om passvyn under, om den är öppen, och öppnar spåret igen */
function sparView(id,only){const q=passes.find(x=>x.id===id);if(!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id);if(q&&!only)openSpar(q)}
