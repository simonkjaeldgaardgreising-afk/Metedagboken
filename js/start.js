/* Metedagboken – Säkerhetskopia, exempeldata, bakåtknappen, offline och uppstart.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- flytten till metedagboken.se ----------
   Visas bara på gamla adressen (oldHost). Dagboken ligger i webbläsaren per adress, så den följer med via synken
   (samma Google- eller Dropbox-konto) eller via en säkerhetskopia som importeras på nya adressen. */
function moveReal(){return all.filter(p=>!p.sample&&!p.deleted).length}
function moveHtml(){if(!oldHost())return '';
  return `<div class="notice movenote"><span>🏠 <b>Metedagboken har flyttat</b> till <b>metedagboken.se</b>. ${moveReal()?'Ta med dig dagboken dit, det tar en minut.':'Öppna appen där i stället.'}</span>
    <span class="row"><button type="button" class="btn small primary" id="mvHow">${moveReal()?'Så flyttar du':'Visa'}</button></span></div>`}
function bindMove(){const b=$('#mvHow');if(b)b.onclick=()=>openMoveDlg()}
function openMoveDlg(){
  const d=$('#moveDlg');if(!d)return;const n=moveReal();
  const draw=()=>{const P=activeP(),ready=P&&P.ready(),last=ls.get('fd_lastshow'),wait=unsynced();
    const st=!P?'':ready?(wait?`${wait} ändring${wait>1?'ar':''} är inte synkad${wait>1?'e':''} än.`:last?`Allt är synkat (${esc(syncWhen(new Date(last)))}).`:'Inte synkad än.'):`Du är inte inloggad med ${esc(P.name)} här just nu.`;
    $('#moveBody').innerHTML=`<h2 id="moveTitle" tabindex="-1">Metedagboken har flyttat</h2>
      <p>Den nya adressen är <b>metedagboken.se</b>. Den här adressen slutar fungera längre fram, så flytta gärna redan nu.</p>
      <p class="sub">Första gången skriver du in din e-postadress och får en kod till den. Använd samma adress som du är inbjuden som testare med.</p>
      ${!n?`<p>Du har inga egna pass här, så du kan börja direkt på den nya adressen.</p>`:P&&(P.ready()||ls.get('fd_lastshow'))?`
      <ol class="movesteps">
        <li><b>Synka här först</b> med ${esc(P.name)}. <span class="sub">${st}</span><div class="row"><button type="button" class="btn small${ready&&!wait?'':' primary'}" id="mvSync" ${syncing?'disabled':''}>${syncing?'Synkar…':ready?'Synka nu':'Logga in och synka'}</button></div></li>
        <li><b>Öppna metedagboken.se</b>, gå till <b>Synk &amp; backup</b> och logga in med <b>samma ${esc(P.name)}-konto</b>. Då kommer alla pass och bilder tillbaka.</li>
        <li><b>Lägg till den nya adressen på hemskärmen</b> och ta bort den gamla ikonen när du sett att allt finns där.</li>
      </ol>`:`
      <ol class="movesteps">
        <li><b>Gör en säkerhetskopia här</b> (en fil med alla pass och bilder). <div class="row"><button type="button" class="btn small primary" id="mvExport">Exportera allt (.json)</button></div></li>
        <li><b>Öppna metedagboken.se</b>, gå till <b>Synk &amp; backup</b> och välj <b>Importera fil</b> med filen du sparade.</li>
        <li><b>Lägg till den nya adressen på hemskärmen</b> och ta bort den gamla ikonen när du sett att allt finns där.</li>
      </ol>
      <p class="sub">Tips: med synk via Dropbox eller Google följer dagboken med av sig själv, både nu och om du byter telefon.</p>`}
      <div class="row wbtns"><a class="btn primary" id="mvOpen" href="${NEW_URL}" target="_blank" rel="noopener">Öppna metedagboken.se</a><button type="button" class="btn" id="mvLater">Senare</button></div>`;
    $('#mvLater').onclick=()=>d.close();
    const s=$('#mvSync');if(s)s.onclick=async()=>{s.disabled=true;s.textContent='Synkar…';await loginAndSync();draw()};
    const e=$('#mvExport');if(e)e.onclick=async()=>{e.disabled=true;try{await exportAll();toast('Säkerhetskopian är sparad')}finally{e.disabled=false}};
  };
  draw();
  if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
}
/* Rutan öppnas av sig själv högst en gång per dag på gamla adressen. */
function maybeMoveDlg(){if(!oldHost())return;const t=todayStr();if(ls.get('fd_movedlg')===t)return;ls.set('fd_movedlg',t);whenIdle(()=>openMoveDlg())}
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
    for(const ph of j.photos||[])busyImport.add(ph.id);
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
  }catch(e){if(!e?.stored)toast('Filen kunde inte läsas som en fiskedagbok')}finally{busyImport.clear()}
}
async function storageInfo(){const el=$('#storageInfo');if(!el)return;let t='';
  try{const e=await navigator.storage.estimate();t=`Använt utrymme på enheten: ${fmt(e.usage/1048576)} MB.`}catch{}
  let pz=null;try{pz=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted():null}catch{}
  const synced=!!activeP()?.ready();
  el.innerHTML=esc(t)+(pz===true?' <span class="pzok">Dagboken är skyddad: webbläsaren rensar den inte av sig själv.</span>'
    :pz===false?`<span class="pzwarn"><b>Webbläsaren har inte lovat att spara dagboken permanent.</b> Får enheten ont om utrymme kan den rensas. ${synced?'Du synkar, så det som hunnit synkas finns kvar i ditt konto.':'Synka till Dropbox eller Google, så finns allt kvar i ditt eget konto.'} Lägg gärna appen på hemskärmen, då brukar webbläsaren säga ja.</span>`:'')}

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
  if(top&&top.t===d.t&&(d.t==='water'||d.t==='fish'||d.t==='bait')&&top.w===d.w&&top.k===d.k&&top.c===d.c){NAV[NI]=d;history.replaceState({fd:NI},'');return}  // filter/sortering i samma vy
  NAV.splice(NI+1);NAV.push(d);NI=NAV.length-1;history.pushState({fd:NI},'');
}
function navBack(fallback){if(NI>0)history.back();else (fallback||closeSheets)()}
/* Efter Spara eller Ta bort i ett formulär som öppnats från passets eller mäskningens egen vy: gå tillbaka till stället
   man öppnade vyn från (albumet, Idag, vattendraget …). Annars, t.ex. för nya pass, görs fallback. */
function navReturn(id,fallback){
  const own=d=>(d.t==='view'||d.t==='mask')&&d.id===id,skip=d=>d.t==='edit'||d.t==='lbx'||own(d);
  if(NAV[NI]?.t==='edit'&&NAV[NI-1]&&own(NAV[NI-1])){
    let i=NI-1;while(i>=0&&skip(NAV[i]))i--;
    if(i>=0){history.go(i-NI);return}
  }
  fallback();
}
function closeAllOverlays(){if(lbxClose)lbxClose(true);document.querySelectorAll('.mergebar').forEach(x=>x.remove());closeSheets()}
function navRestore(d){
  navRestoring=true;
  try{
    if(!d)return;
    if(d.t==='edit'||d.t==='lbx'){setTimeout(()=>history.back(),0);return}   // formulär kan inte återskapas: hoppa förbi
    closeAllOverlays();
    if(d.t==='tab'){ui.tab=d.tab;ui.tackCat=d.c||'';if(d.m)ui.tack=d.m;ls.set('fd_tab',d.tab);render()}
    else if(d.t==='view'){if(passes.some(p=>p.id===d.id))openView(d.id,null,d.hl);else render()}
    else if(d.t==='water')openWaterView(d.w,d.sel);
    else if(d.t==='fish')openFishList(d.w,d.mode,d.sort);
    else if(d.t==='mask'){if(masks.some(m=>m.id===d.id))openMaskView(d.id);else render()}
    else if(d.t==='missing')openMissingPos();
    else if(d.t==='bait'){if(!openBaitView(d))render()}
    else if(d.t==='baits')openBaitClean();
    else if(d.t==='tags')openTagClean();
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
/* Två knappar: Android laddar ner appen (ladda-ner/metedagboken.apk, byggs i android/), iPhone lägger sidan på hemskärmen.
   Webbläsarens egen installation erbjuds bara på dator, så att Android inte får två varianter av appen. */
let installEvt=null;
const instOs=/Android/.test(navigator.userAgent)?'and':/iphone|ipad|ipod/i.test(navigator.userAgent)?'ios':'',
  instOn=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
const INST_HOW={
  and:()=>`<h3>Android</h3>${instOs==='and'?`<p><a class="btn primary" id="apkLink" href="ladda-ner/${APP_APK}" download="${APP_APK}">Ladda ner Android-appen</a></p>`:`<p>Öppna <b>${APP_HOST}</b> i Chrome på telefonen, gå hit till Synk &amp; backup och tryck Android. Då laddas appen ner direkt i telefonen.</p>`}
    <ol class="steps"><li>Synka eller exportera dagboken först, så att du har en kopia.</li><li>Ladda ner appen och öppna filen. Android frågar om du tillåter appar från webbläsaren, eftersom appen inte finns i Google Play än.</li><li>Öppna Metedagboken från hemskärmen och kontrollera att dina pass finns där. Appen använder dagboken i Chrome. Har du använt en annan webbläsare, till exempel Samsung Internet, loggar du in på synken i appen, så hämtas passen.</li><li>Hade du redan en ikon för Metedagboken kan du ta bort den nu. Rensa inte webbplatsdata om telefonen frågar, för där ligger dagboken.</li></ol>`,
  ios:()=>`<h3>iPhone</h3><p>${instOs==='ios'?'':'Gör så här på telefonen. '}På iPhone finns ingen fil att ladda ner, utan sidan läggs på hemskärmen och fungerar som en app.</p>
    <ol class="steps"><li>Öppna <b>${APP_HOST}</b> i Safari.</li><li>Tryck på dela-knappen (fyrkanten med en pil uppåt).</li><li>Välj <b>Lägg till på hemskärmen</b> och tryck Lägg till.</li><li>Öppna Metedagboken från hemskärmen och logga in på synken där, så hämtas dina pass.</li></ol>`};
function instShow(k){const h=$('#instHow'),same=!h.hidden&&h.dataset.k===k;h.hidden=same;h.dataset.k=k;if(!same)h.innerHTML=INST_HOW[k]();
  $('#instAnd').setAttribute('aria-expanded',!same&&k==='and');$('#instIos').setAttribute('aria-expanded',!same&&k==='ios')}
$('#instAnd').onclick=()=>instShow('and');$('#instIos').onclick=()=>instShow('ios');
if(instOs)$(instOs==='and'?'#instAnd':'#instIos').classList.add('primary');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(instOs)return;installEvt=e;$('#installBtn').hidden=false});
window.addEventListener('appinstalled',()=>{installEvt=null;$('#installBtn').hidden=true;$('#installInfo').textContent='Installerad. Öppna Metedagboken från hemskärmen eller startmenyn.'});
$('#installBtn').onclick=async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch{}installEvt=null;$('#installBtn').hidden=true};
$('#installInfo').textContent=sparApp()?sparSamsung?'Du använder Android-appen, men i Samsung Internet. Synka och tryck sedan Android för att hämta den nya versionen, som öppnas i Chrome.':'Du använder redan Android-appen.':instOn()?instOs==='and'?'Du använder den gamla webbvarianten. Tryck Android för att byta till den nya appen, med GPS-spårning under passet.':'Du använder redan den installerade appen.':'Välj din telefon.';

/* ---------- fel, tips och önskemål: Facebook-gruppen ---------- */
{
  const ver=()=>appVer();
  const ua=navigator.userAgent;
  const dev=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':'Annan enhet';
  const br=/Edg\//.test(ua)?'Edge':/SamsungBrowser/.test(ua)?'Samsung Internet':/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'okänd webbläsare';
  const info=()=>`Metedagboken ${TESTAPP?'Test ':''}${ver()} · ${dev}, ${br} · skärm ${screen.width}×${screen.height}${sparApp()?' · Android-appen':matchMedia('(display-mode: standalone)').matches||navigator.standalone?' · installerad app':''}`;
  $('#fbCopy').onclick=async()=>{try{await navigator.clipboard.writeText(info());toast('Kopierat: '+info())}catch{toast(info())}};
}

/* ---------- ny version ---------- */
/* Telefonen kan ha appen kvar i minnet i flera dagar, och på svagt nät öppnas den sparade versionen. Därför frågar appen efter en ny
   version varje gång den tas fram (högst var femte minut) och visar en rad när service workern har sparat den. Sidan laddas aldrig om
   av sig själv, så inget osparat försvinner. */
let updAt=Date.now();
const appVer=()=>$('#appVer').textContent.replace(/^Appversion\s*/,'').split(' ·')[0];
async function updCheck(){
  if($('#updBar'))return;
  const keys=await caches.keys().catch(()=>[]),mine='metedagboken-'+appVer();
  if($('#updBar')||!keys.some(k=>k.startsWith('metedagboken-')&&k>mine))return;
  const b=document.createElement('div');b.id='updBar';b.setAttribute('role','status');
  b.innerHTML='<span>Det finns en ny version.</span><button type="button" class="btn primary" id="updGo">Uppdatera</button><button type="button" class="btn" id="updNo">Senare</button>';
  document.body.append(b);$('#updGo').onclick=()=>location.reload();$('#updNo').onclick=()=>{b.remove();updAt=Date.now()};
}
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
  navigator.serviceWorker.addEventListener('controllerchange',updCheck);
  document.addEventListener('visibilitychange',async()=>{
    if(document.hidden||Date.now()-updAt<3e5)return;updAt=Date.now();
    try{await (await navigator.serviceWorker.getRegistration())?.update()}catch{}   // utan nät eller utloggad: nästa gång
    updCheck();
  });
}

/* ---------- boot ---------- */
function setTab(t){navPush({t:'tab',tab:t});ui.tab=t;ui.tackCat='';ls.set('fd_tab',t);render()}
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
/* Plusknappen: i mobilen väljer man mellan live och efterhand, på datorn ligger Starta pass bredvid så där öppnas formuläret direkt */
const plusMob=matchMedia('(max-width:700px)');
function plusOpen(on){const x=$('#plusBox'),b=$('#newBtn');x.hidden=!on;b.classList.toggle('open',on);
  if(plusMob.matches){b.setAttribute('aria-expanded',on);b.setAttribute('aria-controls','plusBox')}else{b.removeAttribute('aria-expanded');b.removeAttribute('aria-controls')}
  if(on){moreOpen(false);$('#plusLive').textContent=livePass()?'● Fortsätt pågående pass':'▶ Starta pass';$('#plusLive').focus({preventScroll:true})}}
$('#newBtn').onclick=()=>plusMob.matches?plusOpen($('#plusBox').hidden):openEdit(null);
$('#plusLive').onclick=()=>{plusOpen(false);openLiveStart()};
$('#plusNew').onclick=()=>{plusOpen(false);openEdit(null)};
document.addEventListener('click',e=>{if(!$('#plusBox').hidden&&!e.target.closest('#plusBox,#newBtn'))plusOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#plusBox').hidden){plusOpen(false);$('#newBtn').focus()}});
addEventListener('popstate',()=>plusOpen(false));
plusMob.addEventListener('change',()=>plusOpen(false));plusOpen(false);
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
$('#ftag').onchange=e=>{if(e.target.value==='__m'){e.target.value=ui.tag||'';openTagClean();return}ui.tag=e.target.value;renderList()};
$('#stag').onchange=e=>{if(e.target.value==='__m'){e.target.value=ui.sTag||'';openTagClean();return}ui.sTag=e.target.value;renderStats()};
$('#fcatch').onchange=e=>{ui.fCatch=e.target.value;renderList()};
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.camdlg')&&(!$('#editSheet').hidden||!$('#viewSheet').hidden))navBack()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncResume()});
/* ---------- besöksräknare (GoatCounter, utan cookies, bara efter ja) ----------
   Räknar inget förrän användaren sagt ja (prefs.count: true/false, saknas = inte svarat). Samtycke krävs eftersom
   datumen i localStorage inte är nödvändiga för appen (LEK 9 kap. 28 §). Beskrivs i integritet.html: ändra där också.
   Skickar bara sökvägar, inga dagboksdata: /app (öppnad), enhet/ny (en gång per enhet),
   enhet/dag (en gång per dag) och enhet/manad (en gång per månad). Flaggorna i localStorage
   är bara datum, inget id. Räknar bara på den publicerade sidan (inte localhost). */
const GC_CODE='metedagboken';
function gcHit(path,ev){
  const q=new URLSearchParams({p:path,t:'Metedagboken',e:ev?'true':'false',s:[screen.width,screen.height,devicePixelRatio||1].join(','),rnd:Math.random().toString(36).slice(2,8)});
  const r=!ev&&document.referrer&&!document.referrer.startsWith(location.origin)?document.referrer:'';if(r)q.set('r',r);
  const i=new Image();i.src=`https://${GC_CODE}.goatcounter.com/count?${q}`;
}
const canCount=()=>!!GC_CODE&&!TESTAPP&&(!!ls.get('fd_counttest')||/\.github\.io$|(^|\.)metedagboken\.se$/.test(location.hostname)&&!navigator.webdriver);
function countVisit(){
  try{
    if(prefs.count!==true||!canCount()||!navigator.onLine)return;
    const pwa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
    gcHit(pwa?'/app-installerad':'/app',false);
    const d=todayStr(),m=d.slice(0,7);
    if(!ls.get('fd_cnew')){ls.set('fd_cnew',d);gcHit('enhet/ny',true)}
    if(ls.get('fd_cday')!==d){ls.set('fd_cday',d);gcHit('enhet/dag',true)}
    if(ls.get('fd_cmon')!==m){ls.set('fd_cmon',m);gcHit('enhet/manad',true)}
  }catch(e){}
}
/* Sparar svaret. Nej tar också bort datumen, så att inget om räkningen ligger kvar på enheten. */
function setCount(yes){
  const was=prefs.count===true;prefs.count=!!yes;delete prefs.noCount;savePrefs();
  if(!yes)['fd_cnew','fd_cday','fd_cmon'].forEach(k=>ls.del(k));else if(!was)countVisit();
}
/* Frågan visas en gång, när inget annat är öppet. Stängs rutan utan svar räknas det som nej. */
function maybeAskCount(){
  if(prefs.count===undefined&&prefs.noCount)setCount(false);   // den som stängt av räkningen tidigare har redan svarat
  if(prefs.count!==undefined||!canCount())return;
  whenIdle(()=>{
    const d=$('#cntDlg');let yes=false;
    $('#cntBody').innerHTML=`<h2 id="cntTitle" tabindex="-1" autofocus>Får vi räkna dina besök?</h2>
      <p>Vi vill veta hur många som använder Metedagboken. Säger du ja sparas tre datum på enheten, och räknetjänsten GoatCounter får veta att appen öppnats. Inget från din dagbok skickas.</p>
      <p class="sub">Appen fungerar likadant om du säger nej. Du kan ändra dig under Inställningar. <a href="integritet.html" target="_blank" rel="noopener">Läs integritetspolicyn</a></p>
      <div class="cntbtns"><button type="button" class="btn" id="cntNo">Nej, räkna inte</button><button type="button" class="btn" id="cntYes">Ja, räkna mig</button></div>`;
    d.onclose=()=>{d.onclose=null;setCount(yes);if(ui.tab==='installn')renderPrefs()};
    $('#cntNo').onclick=()=>d.close();$('#cntYes').onclick=()=>{yes=true;d.close()};
    if(d.showModal)d.showModal();else d.setAttribute('open','');
  });
}
let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(ui.tab==='pass')renderList()},200)});
$('#fsort').addEventListener('change',()=>setTimeout(buildTimeline,0));
(async()=>{
  try{dbh=await openDB();all=await getAll('passes');
    const seeded=await getOne('meta','seeded');var existingUser=!!seeded||all.some(p=>!p.sample);
    if(!all.length&&!seeded){for(const p of samples())await put('passes',p);await put('meta',{k:'seeded',v:true});all=await getAll('passes')}
    refresh();askPersist();
    try{await nameIndivs()}catch(e){console.error(e)}
  }catch(e){$('#list').innerHTML='<div class="empty err">Kunde inte öppna lagringen i webbläsaren. Privat läge stöds inte.</div>';return}
  render();
  try{const d=readDraft();if(d){openEdit(d.p,{isNew:d.isNew,blobIds:d.blobIds||[]});const cam=ls.get('fd_cam');ls.del('fd_cam');toast(cam?'Telefonen stängde appen medan kameran eller galleriet var öppet. Passet är återställt, men bilden följde inte med.':'Passet du höll på med är återställt',cam?9000:0)}
    else if(livePass()&&ls.get('fd_liveopen')){livePhLost();openLive()}}catch(e){console.error(e)}
  sparReady=true;sparPoll();sparLate().catch(e=>console.error(e));
  try{maybeWelcome(existingUser)}catch{}
  try{if(inAppBrowser()&&!sessionStorage.getItem('fd_iabseen')){sessionStorage.setItem('fd_iabseen','1');setTimeout(()=>iabHelp('start'),600)}}catch{}
  try{maybeMoveDlg()}catch(e){console.error(e)}
  countVisit();try{maybeAskCount()}catch(e){console.error(e)}
  const back=await handleOAuthReturn();
  if(back){render();sync()}else if(activeP()?.ready()&&navigator.onLine)sync();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
