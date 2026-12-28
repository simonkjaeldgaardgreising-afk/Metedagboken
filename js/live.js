/* Metedagboken – Idag, live-läget, spön, CSV, sällskap, tacklebox, mål och Storfiskregistret.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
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
  /* i december gäller nya mål nästa år; årets mål visas tills nästa års är satta */
  if(t.getMonth()===11)moveDecGoals(t.getFullYear());
  const cy=t.getFullYear(),dec=t.getMonth()===11,gy=dec&&(getGoals(cy+1)||!getGoals(cy))?cy+1:cy,addY=dec?cy+1:cy;
  el.innerHTML=`${moveHtml()}${backupHtml()}${sfrIdagHtml()}<div class="idaghead"><h2 class="sec" style="margin:0">${t.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}</h2></div><p class="sub idtot">${$('#totals').textContent?[...$('#totals').children].map(d=>d.textContent.replace(/^(\d+)/,'$1 ')).join(' · '):''}</p>
    ${lp||on('start')?'':'<!--start av-->'}${!lp&&!on('start')?'':lp?`<button type="button" class="livecard" id="idLive"><span class="ldot"></span><span><b>Pass pågår</b><br>${esc(lp.water)}${lp.spot?' · '+esc(lp.spot):''} · sedan ${esc(lp.start)} · ${(lp.catches||[]).length} fisk, ${(lp.events||[]).filter(e=>e.type==='run').length} runs</span><span class="go">Fortsätt ›</span></button>`
      :`<div class="idstart"><button type="button" class="btn primary big" id="idStart">▶ Starta pass</button><button type="button" class="btn big" id="idNew">+ Logga ett pass i efterhand</button></div>`}
    ${(on('mask')?due:[]).map(({c,s})=>`<div class="campcard due"><div class="camptop"><div><b>Att mäska idag</b><br><span class="sub">${esc(c.name)} · ${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${s.done.length} av ${s.plan.length} gjorda</span></div><button type="button" class="btn small primary" data-idcamp="${esc(c.id)}">Mäska nu</button></div></div>`).join('')}
    ${goalNewYearHtml(gy)}${goalsCard(gy)}
    ${[11,0].includes(t.getMonth())&&on('year')?'<div id="yrIdag"></div>':''}
    <div class="idgrid">
      ${(goalProgress(gy)&&gy===addY)||goalNewYearHtml(gy)?'':`<button type="button" class="icard2 goaladd" id="goalAdd"><span class="ic2">🏆</span><span class="icb2"><b>${dec?'Mål för '+addY:'Mina mål'}</b><span>Sätt upp egna mål, t.ex. en gräskarp över 15 kg eller reggor på nya arter, och följ hur nära du är.</span></span></button>`}
      ${!on('prognos')?'':card('prognos','🎯','Prognos idag',fc&&fc.best?`${esc(fc.best.word)}: <b>${Math.round(fc.best.p*100)} %</b> ${esc(fc.best.lbl)}, kl ${pad2(fc.best.a%24)}–${pad2((fc.best.b+1)%24)}<br><span class="sub">${esc(fc.water||'')}${fc.sp?' · '+esc(fc.sp):''}${fc.best.w?` · ${fmt(fc.best.w.temp,0)}°, ${fmt(fc.best.w.wind,0)} m/s`:''}</span>`:fc&&fc.next?`Bäst framöver: <b>${Math.round(fc.next.p*100)} %</b> ${esc(fc.next.lbl)}`:passes.some(p=>p.lat!=null)?'Hämtar prognos…':'Logga ett pass med plats så visas en prognos här.')}
      ${on('like')?(()=>{try{return likeIdagCard(fc,card)}catch{return''}})():''}
      ${wheelTxt&&on('season')?card('prognos','🧭','Säsongen',wheelTxt):''}
      ${!on('shop')?'':card('shop','🛒','Inköpslista',shopOpen.length?`${shopOpen.length} ${shopOpen.length===1?'sak':'saker'}: ${shopOpen.slice(0,3).map(x=>esc(x.text)).join(', ')}${shopOpen.length>3?' …':''}`:'Inget att köpa just nu.')}
      ${on('flow')?'<div id="idFlow" class="idflow"></div>':''}
      ${last&&on('last')?card('pass','🎣','Senaste passet',`${esc(last.date)} · ${esc(last.water)}${last.spot?' · '+esc(last.spot):''}<br><span class="sub">${(last.catches||[]).length?(last.catches||[]).slice(0,3).map(catchTxt).join(', '):'Blankpass'}</span>`,` data-pid="${esc(last.id)}"`):''}
      ${!on('ytd')?'':card('stats','📈',`${yr} hittills`,`${yp.length} pass · ${ycat.reduce((t,x)=>t+(x.c.count||1),0)} fiskar · ${ycat.filter(x=>isRegga(x.c)).length} reggor${ybig?`<br><span class="sub">Största: ${catchTxt(ybig.c)}, ${esc(ybig.p.water)}</span>`:''}`)}
    </div>`;
  {const yb=$('#yrIdag');if(yb){const yr=t.getMonth()===0?t.getFullYear()-1:t.getFullYear();if(passes.some(p=>!p.pbOnly&&!p.sample&&p.date&&p.date.startsWith(String(yr)))){yb.innerHTML=`<div class="yrbanner"><span>🎉</span><span><b>Mitt fiskeår ${yr}</b><br><span class="sub">Bläddra genom året och skapa en bild att dela</span></span><span class="yrbtns"><button type="button" class="btn small" id="yrPlay2">▶ Bläddra</button><button type="button" class="btn small" id="yrOpen2">Skapa bild</button><button type="button" class="btn small" id="yrRap2">Bokslut</button></span></div>`;$('#yrOpen2').onclick=()=>openYear(yr);$('#yrRap2').onclick=()=>openReport(yr);$('#yrPlay2').onclick=()=>openYearStory(yr);yrBannerTap(yb,yr);setTimeout(ysPrefetch,1500)}}}
  {const fb=$('#idFlow');const lw=real.find(p=>winfo(p.water)?.station)?.water;
   if(fb){if(!lw)fb.remove();else{const wi=winfo(lw);flowSeries(wi.station).then(days=>{const last=days[days.length-1],f=flowInfo(days,last[0]);if(!$('#idFlow'))return;
     $('#idFlow').outerHTML=card('vatten','🌊',`Vattenföring · ${esc(lw)}`,`<b>${fmt(f.q,f.q<10?2:1)} m³/s</b>${f.cls?`, ${f.cls}`:''}${f.tr?`, ${f.tr}`:''}<br><span class="sub">SMHI ${esc(wi.stationName)} · ${esc(last[0])}</span>`,` data-fw="${esc(lw)}"`);
     const b=document.querySelector('[data-fw]');if(b)b.onclick=()=>openWaterView(b.dataset.fw)}).catch(()=>{$('#idFlow')?.remove()})}}}
  bindMove();bindBackup();bindGoals(gy,addY);bindSfrIdag();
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
/* Besked som står kvar i live-läget (en toast hinner man missa vid vattnet). Tomt = dolt. */
let liveMsg='';
const setLiveMsg=m=>{liveMsg=m;const e=$('#liveMsg');if(e){e.textContent=m;e.hidden=!m}};
const REC_ERR={NotAllowedError:'Mikrofonen är inte tillåten. Tillåt den för metedagboken.se i webbläsarens inställningar, och för webbläsaren under telefonens Inställningar → Appar → Behörigheter.',
  NotFoundError:'Telefonen hittar ingen mikrofon.',NotReadableError:'Mikrofonen gick inte att starta. Den kan vara upptagen av en annan app eller ett samtal.'};
let recWait=false;
async function recStart(){
  if(!recSupported()){toast('Inspelning stöds inte i den här webbläsaren');return}
  if(recWait||liveRec)return;
  recWait=true;setLiveMsg('Väntar på mikrofonen. Svara ja om telefonen frågar om lov.');
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e){setLiveMsg(REC_ERR[e.name]||`Mikrofonen gick inte att använda (${e.name||e.message}).`);return}
  finally{recWait=false}
  setLiveMsg('');
  if($('#liveSheet').hidden||!livePass()){stream.getTracks().forEach(t=>t.stop());return}
  recBegin(stream,[...['audio/mp4','audio/webm;codecs=opus','audio/webm'].filter(t=>MediaRecorder.isTypeSupported?.(t)),'']);
}
/* isTypeSupported kan säga ja till ett format som telefonen ändå inte klarar. Då provas nästa format i listan ('' = webbläsarens val). */
function recBegin(stream,types,err){
  if(!types.length){stream.getTracks().forEach(t=>t.stop());setLiveMsg(`Telefonen kunde inte spela in ljud (${err?.name||'okänt fel'}).`);drawLive();return}
  const [type,...rest]=types,chunks=[];let rec,failed=null;
  try{
    rec=new MediaRecorder(stream,type?{mimeType:type}:undefined);
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onerror=e=>{failed=e.error||e};
    rec.onstop=async()=>{const r=liveRec;if(!r||r.rec!==rec)return;liveRec=null;clearInterval(r.timer);
      if(failed&&r.save&&!chunks.length){recBegin(stream,rest,failed);return}
      stream.getTracks().forEach(t=>t.stop());
      if(!r.save){drawLive();return}
      if(!chunks.length){setLiveMsg('Inget ljud spelades in. Försök igen.');drawLive();return}
      const mime=(rec.mimeType||chunks[0].type||'audio/mp4').split(';')[0],blob=new Blob(chunks,{type:mime}),id=uid();
      try{await put('photos',{id,blob});
        await liveEvent('note',{audio:id,mime,dur:Math.max(1,Math.round((Date.now()-r.t0)/1000)),time:r.time,date:r.date});toast('Röstanteckningen sparades')}
      catch(e){setLiveMsg(`Röstanteckningen kunde inte sparas (${e?.name||e}).`);drawLive()}};
    rec.start(1000);
  }catch(e){recBegin(stream,rest,e);return}
  liveRec={rec,t0:Date.now(),time:hhmm(),date:todayStr(),save:true};
  liveRec.timer=setInterval(()=>{if(!liveRec)return;const s=(Date.now()-liveRec.t0)/1000;const el=$('#recTime');if(el)el.textContent=durTxt(s);if(s>=REC_MAX)recStop(true)},250);
  navigator.vibrate?.(40);drawLive();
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
  /* Knapparna tar inte fokus från fältet: annars ändrar rutan storlek (väder, spön) när vattenfältet tappar fokus,
     knappen flyttar sig mellan nedtryck och släpp och trycket försvinner. */
  d.querySelectorAll('.wbtns button').forEach(x=>x.addEventListener('mousedown',e=>e.preventDefault()));
  $('#lsCancel').onclick=()=>d.close();
  $('#lsNav').onclick=()=>openNav($('#lsWater').value.trim());
  bindPeople('lsCompany','');
  $('#lsGo').onclick=async()=>{const w=$('#lsWater').value.trim();if(!w){toast('Ange vattendrag');return}
    const sp=$('#lsSpot').value.trim(),sw0=findSwim(w,sp),prev=passes.filter(x=>x.water===w&&x.lat!=null).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const now=new Date().toISOString();
    const p={id:uid(),date:todayStr(),dateEnd:'',start:hhmm(),end:'',water:w,spot:sp,target:$('#lsTarget').value.trim(),method:$('#lsMethod').value.trim(),
      lat:sw0&&sw0.lat!=null?+sw0.lat:prev?prev.lat:null,lon:sw0&&sw0.lon!=null?+sw0.lon:prev?prev.lon:null,notes:'',photos:[],catches:[],events:[],live:{started:now},createdAt:now};
    {const co=peopleVal('lsCompany');if(co)p.company=co}
    const mode=$('#lsMode').dataset.user?$('#lsMode').value:suggestMode(w),nr=Math.max(0,Math.min(20,parseInt($('#lsRods').value)||0));if(mode)p.mode=mode;
    if(nr){const L=lastRods(w,sp);p.rods=L&&L.rods.length===nr?L.rods:Array.from({length:nr},(_,i)=>newRod(mode,i,nr))}
    await liveSave(p);autoSync();d.close();render();openLive()};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
let liveRodPick=null;
/* Snabbvalet efter Tappad fisk stängs av sig självt 45 sekunder efter senaste trycket */
function liveLostTimer(){clearTimeout(liveLostT);liveLostT=setTimeout(()=>{if(liveLost){liveLost=null;if(!$('#liveSheet').hidden)drawLive()}},45000)}
function liveSeenTimer(){clearTimeout(liveSeenT);liveSeenT=setTimeout(()=>{if(liveSeen){liveSeen=null;if(!$('#liveSheet').hidden)drawLive()}},45000)}
async function liveEvent(type,extra={}){
  const p=livePass();if(!p)return;setLiveMsg('');const ev={id:uid(),type,time:hhmm(),date:todayStr(),...extra};if(!ev.rod)delete ev.rod;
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
    const cc=c&&(q.catches||[]).find(x=>x.id===c.id);if(cc)cc.pos=pos;await liveSave(q);if(c&&liveFish===c.id){if(liveFcSave)await liveFcSave();drawLive()}}).catch(()=>{});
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
  drawLive();sparPoll();
}
function closeLive(){liveMsg='';if(liveRec)recStop(true);if(audioNow){audioNow.el.pause();audioNow=null}ls.del('fd_liveopen');$('#liveSheet').hidden=true;document.body.style.overflow='';clearInterval(liveTimer);try{wakeLock?.release()}catch{}wakeLock=null;liveBtnUI();render()}
const elapsedTxt=p=>{if(!p)return '';const m=Math.max(0,Math.round((Date.now()-new Date(p.live.started).getTime())/60000));return m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`};
/* Kamera och miljöbild i live-läget. Filfälten #lfPh och #liEnv ligger utanför #liveSheet i index.html: drawLive ritar om rutan
   (t.ex. när GPS-läget kommer) och ett borttaget filfält tappar bilden som tas under tiden. Fisken bestäms när kameran öppnas,
   så att Klar kan tryckas medan bilden sparas. fd_cam finns kvar om Android stängt appen medan kameran var öppen. */
let livePh=null,livePhSave=Promise.resolve();
function livePhOpen(fish){livePh={fish};setLiveMsg('');ls.set('fd_cam',JSON.stringify({fish,t:Date.now()}))}
function livePhDone(){const h=livePh;livePh=null;ls.del('fd_cam');return h}
function livePhLost(){
  let h=null;try{h=JSON.parse(ls.get('fd_cam')||'null')}catch{}ls.del('fd_cam');
  if(!h||Date.now()-h.t>36e5)return;
  if(h.fish&&(livePass()?.catches||[]).some(c=>c.id===h.fish))liveFish=h.fish;
  liveMsg='Telefonen stängde appen medan kameran eller galleriet var öppet, så bilden följde inte med. Försök igen.';
}
async function livePhoto(f,fish){
  const p0=livePass();if(!p0)return;const id=uid();extBlobs.add(id);setLiveMsg('Sparar bilden…');
  try{
    if(!f.size)throw new Error('filen från kameran var tom');
    const b=await shrink(f);await put('photos',{id,blob:b});
    const q=passes.find(x=>x.id===p0.id);if(!q)return;
    const c=fish&&(q.catches||[]).find(x=>x.id===fish),sp=c?'':spotAt(q,todayStr(),'23:59');
    if(c)setCPhotos(c,[...cPhotos(c),id]);else{q.photos=[...(q.photos||[]),id];q.env={...(q.env||{}),[id]:sp||''}}
    await liveSave(q);setLiveMsg('');
    toast(c?'Bilden sparades på fisken':sp?`Miljöbilden sparades för ${q.water} och ${sp}`:`Miljöbilden sparades för ${q.water}`);
  }catch(e){setLiveMsg(`Bilden kunde inte sparas (${e?.message||e?.name||e}). Försök igen.`)}
  finally{extBlobs.delete(id)}
}
$('#lfPh').onchange=$('#liEnv').onchange=e=>{const el=e.target,f=el.files[0],h=livePhDone();el.value='';if(!f)return;
  const fish=el.id==='lfPh'?h?.fish||liveFish:null;
  livePhSave=(async()=>{if(fish&&fish===liveFish&&liveFcSave)await liveFcSave();await livePhoto(f,fish);
    if(livePass()&&!$('#liveSheet').hidden&&!liveInput){if(liveFish&&liveFcSave)await liveFcSave();drawLive()}})()};
$('#lfPh').oncancel=$('#liEnv').oncancel=()=>livePhDone();
let liveFcSave=null;
function drawLive(){
  const p=livePass(),sh=$('#liveSheet');if(!p){closeLive();return}
  const ev=p.events||[],cnt=t=>ev.filter(e=>e.type===t).length;
  const fc=liveFish&&(p.catches||[]).find(c=>c.id===liveFish);
  const le=!fc&&liveLost&&ev.find(e=>e.id===liveLost),se=!fc&&!le&&liveSeen&&ev.find(e=>e.id===liveSeen);
  const spOpts=[...new Set([p.target,...(p.catches||[]).map(c=>c.species),...speciesList().slice(0,4)].filter(Boolean))].slice(0,6);
  sh.innerHTML=`<div class="livehead"><button type="button" class="btn ghost" id="liveMin">⌄ Minimera</button><div class="livettl"><b>${esc(p.water)}</b>${spotAt(p,todayStr(),'23:59')?' · '+esc(spotAt(p,todayStr(),'23:59')):''}<br><span class="sub">Sedan ${esc(p.start)} · <span id="liveElapsed">${elapsedTxt(p)}</span></span></div><button type="button" class="btn ghost" id="liveNav" title="Hitta tillbaka till tidigare platser">🧭 Karta</button></div>
    <div class="livecnt"><span><b>${cnt('fish')}</b> fisk</span><span><b>${cnt('run')}</b> runs</span><span><b>${cnt('lost')}</b> tappade</span></div>
    <p class="livemsg" id="liveMsg" role="status"${liveMsg?'':' hidden'}>${esc(liveMsg)}</p>
    ${(p.rods||[]).length?`<div class="rodstrip">${p.rods.map(r=>{const n=ev.filter(e=>e.rod===r.id&&['fish','run','lost'].includes(e.type)).length,s=curSet(r);return `<button type="button" class="rodchip" data-rodedit="${esc(r.id)}"><b>${esc(r.name)}</b><span>${setTxt(s)||'Tryck för att fylla i'}</span>${n?`<em>${n} ⚡</em>`:''}</button>`}).join('')}<button type="button" class="rodchip add" data-rodedit="">+ Spö</button></div>`:''}
    ${sparCard(p)}
    ${liveRodPick?`<div class="livefish"><h3>${EV[liveRodPick][0]} ${EV[liveRodPick][1]}: vilket spö?</h3><div class="rodpick">${p.rods.map(r=>`<button type="button" class="lbtn" data-rodpick="${esc(r.id)}">${esc(r.name)}<small>${setTxt(curSet(r))}</small></button>`).join('')}</div>
      <div class="lfrow"><button type="button" class="btn big" id="rpCancel">Avbryt</button><button type="button" class="btn big" data-rodpick="">Vet inte</button></div></div>`
    :fc?`<div class="livefish"><h3>🐟 Fisk kl ${esc(fc.time)}</h3>
      <label class="btn big lfcam" for="lfPh" data-ph="fish" data-fish="${esc(fc.id)}">📷 ${cPhotos(fc).length?`Ta en bild till (${cPhotos(fc).length})`:'Ta bild på fisken'}</label>
      <div class="lfsp">${spOpts.map(s=>`<button type="button" class="btn${fc.species===s?' primary':''}" data-lfsp="${esc(s)}">${esc(s)}</button>`).join('')}<input id="lfSpOther" list="speciesList" placeholder="Annan art" value="${spOpts.includes(fc.species)?'':esc(fc.species||'')}"></div>
      ${companyList(p).length?`<div class="lfsp lfang"><span class="sub">Fångad av</span><button type="button" class="btn${fc.angler?'':' primary'}" data-lfang="">Jag</button>${companyList(p).map(n=>`<button type="button" class="btn${fc.angler===n?' primary':''}" data-lfang="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
      ${(()=>{const T=[...cTags(fc)];for(const t of tagNames())if(T.length<6&&!T.some(x=>normB(x)===normB(t)))T.push(t);return `<div class="lfsp lftag"><span class="sub">Etiketter</span>${T.map(t=>`<button type="button" class="btn${hasTag(fc,t)?' primary':''}" data-lftag="${esc(t)}" aria-pressed="${hasTag(fc,t)}">${esc(t)}</button>`).join('')}<input id="lfTagNew" list="tagList" placeholder="${T.length?'Ny etikett':'Etikett, t.ex. Stationär'}" autocomplete="off" enterkeyhint="done"></div>`})()}
      <div class="lfrow"><label>Vikt kg<input id="lfW" inputmode="decimal" value="${fc.weight??''}" placeholder="0,000"></label><label>Längd cm<input id="lfL" inputmode="decimal" value="${fc.length??''}"></label><label>Omkrets cm<input id="lfG" inputmode="decimal" value="${fc.girth??''}"></label></div>
      <div class="lfrow"><button type="button" class="btn big primary" id="lfDone">Klar</button></div>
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
      <label class="lbtn" for="liEnv" data-ph="env"><span>🌲</span>Miljöbild</label>
      ${prefs.seen?'<button type="button" class="lbtn" data-ev="seen"><span>👀</span>Sedd fisk</button>':''}
      ${recSupported()?'<button type="button" class="lbtn" id="recBtn"><span>🎙️</span>Röstanteckning</button>':''}</div>`}
    <details class="liverecent"${p.events&&p.events.length?'':' open'}><summary>Vädret senaste dagarna</summary><div id="liveRecent"></div></details>
    <div class="livelog">${ev.slice().reverse().map(e=>{const c=e.catch&&(p.catches||[]).find(x=>x.id===e.catch);return `<div class="lev"><span class="lt">${esc(e.time)}</span><span>${EV[e.type][0]} ${EV[e.type][1]}${e.rod&&e.type!=='rod'&&rodName(p,e.rod)?' · '+esc(rodName(p,e.rod)):''}${c?': '+catchTxt(c):''}${e.type==='lost'&&lostTxt(e)?': '+esc(lostTxt(e)):''}${e.type==='seen'&&seenTxt(e)?': '+esc(seenTxt(e)):''}${e.note?' – '+esc(e.note):''}${e.gps?' (GPS)':''}${e.audio?' (röst)':''}${e.pos?' 📍':''}</span>${audioBtn(e)}${c?`<label class="btn small" for="lfPh" data-ph="fish" data-fish="${esc(c.id)}" title="Ta bild på fisken">📷${cPhotos(c).length?' '+cPhotos(c).length:''}</label><button type="button" class="btn small" data-lfedit="${esc(c.id)}">Ändra</button>`:''}<button type="button" class="btn small ghost" data-lrm="${esc(e.id)}" aria-label="Ta bort">✕</button></div>`}).join('')||'<p class="sub">Inga händelser än. Tryck på en knapp när något händer.</p>'}</div>
    <div class="liveends"><button type="button" class="btn livecancel" id="liveCancel">✕ Avbryt pass</button><button type="button" class="btn liveend" id="liveEnd">■ Avsluta pass</button></div>`;
  $('#liveMin').onclick=closeLive;$('#liveNav').onclick=()=>openNav(p.water);
  if($('#recBtn'))$('#recBtn').onclick=recStart;
  if($('#recStop'))$('#recStop').onclick=()=>recStop(true);
  if($('#recCancel'))$('#recCancel').onclick=()=>recStop(false);
  bindAudio(sh,p);sparBind();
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
    const o=$('#lfSpOther')?.value.trim();if(o)c.species=o;{const ti=$('#lfTagNew');if(ti)takeTagInput(c,ti)}c.weight=num($('#lfW')?.value);c.length=num($('#lfL')?.value);c.girth=num($('#lfG')?.value);await liveSave(q)};
  sh.querySelectorAll('[data-lfsp]').forEach(b=>b.onclick=async()=>{await fcSave();const q=livePass(),c=q.catches.find(x=>x.id===liveFish);c.species=b.dataset.lfsp;$('#lfSpOther').value='';await liveSave(q);drawLive()});
  sh.querySelectorAll('[data-lftag]').forEach(b=>b.onclick=async()=>{await fcSave();const q=livePass(),c=q.catches.find(x=>x.id===liveFish),t=b.dataset.lftag;
    setTags(c,hasTag(c,t)?cTags(c).filter(x=>normB(x)!==normB(t)):[...cTags(c),t]);await liveSave(q);drawLive()});
  {const ti=$('#lfTagNew');if(ti){fillTagList();const go=async()=>{if(!ti.value.trim())return;await fcSave();drawLive()};
    ti.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});ti.addEventListener('input',e=>{if(e.inputType==='insertReplacementText'||!e.inputType)go()})}}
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
  liveFcSave=fcSave;sh.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>livePhOpen(b.dataset.fish||null));
  sh.querySelectorAll('[data-lfedit]').forEach(b=>b.onclick=()=>{liveFish=b.dataset.lfedit;liveInput=null;drawLive()});
  sh.querySelectorAll('[data-lrm]').forEach(b=>b.onclick=async()=>{const q=livePass();const e=q.events.find(x=>x.id===b.dataset.lrm);if(!e)return;
    if(e.catch&&!confirm('Ta bort fisken också?'))return;if(e.audio&&!confirm('Ta bort röstanteckningen?'))return;if(e.type==='move'&&e.gps)sparNej(q,e);q.events=q.events.filter(x=>x.id!==e.id);if(e.audio)del('photos',e.audio).catch(()=>{});if(e.catch){q.catches=q.catches.filter(c=>c.id!==e.catch);if(liveFish===e.catch)liveFish=null}await liveSave(q);drawLive()});
  $('#liveCancel').onclick=async()=>{if(!confirm('Avbryta passet? Passet och allt du har loggat under det tas bort. Mäskningar du sparat finns kvar.'))return;
    const q=livePass();liveFish=null;liveInput=null;liveRodPick=null;liveLost=null;liveSeen=null;ls.del('fd_liveopen');if(q.track)await sparCancel(q.id);await removePass(q.id);autoSync();
    $('#liveSheet').hidden=true;document.body.style.overflow='';clearInterval(liveTimer);try{wakeLock?.release()}catch{}wakeLock=null;liveBtnUI();render();toast('Passet avbröts')};
  $('#liveEnd').onclick=async()=>{if(!confirm('Avsluta passet?'))return;await livePhSave;const q=livePass();await sparFinish(q);const now=hhmm();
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
/* I Android-appen före 1.4 får sidan ingen position alls, och då kommer inte heller något fel från webbläsaren. */
function gpsPos(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('Positionering stöds inte här'));
  const old=sparApp()&&!(parseFloat(sparAppV())>=1.4),fel='Den här versionen av Android-appen kan inte hämta din position. Installera 1.4 under Synk & backup → Android.';
  setTimeout(()=>rej(new Error(old?fel:'Telefonen svarar inte med någon position. Kontrollera att Plats är på och försök igen.')),old?6000:40000);
  navigator.geolocation.getCurrentPosition(g=>res({lat:+g.coords.latitude.toFixed(6),lon:+g.coords.longitude.toFixed(6),acc:Math.round(g.coords.accuracy||0)||undefined,gps:true}),
    e=>rej(new Error(old?fel:e?.code===1?'Metedagboken får inte använda din position. Tillåt Plats i telefonens inställningar.':'Kunde inte hämta position')),{enableHighAccuracy:true,timeout:15000,maximumAge:5000})})}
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
/* Statistik: hur stor del av de krokade fiskarna som landas (landade / (landade + tappade)). Alla egna fångster mot alla
   loggade tapp (Simon 2026-12-13). Visas när minst en tappad fisk finns. Andras fiskar räknas inte. */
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
  L=L.filter(p=>!p.pbOnly&&!p.live);const P=L.filter(p=>(p.events||[]).some(e=>e.type==='lost'));if(!P.length)return '';
  const rigOf=(p,o)=>o.rig||(o.rod&&rodById(p,o.rod)?setAt(rodById(p,o.rod),p,o.date,o.time).rig||'':'');
  const items=[];
  for(const p of L){for(const c of p.catches||[])if(!c.angler&&(!sp||c.species===sp))items.push({land:cnt(c),lost:0,bait:c.bait||'',rig:rigOf(p,c),rod:c.rod?rodName(p,c.rod)||'':'',sp:c.species||''});
    for(const e of p.events||[])if(e.type==='lost'&&(!sp||e.species===sp||(!e.species&&p.target===sp)))items.push({land:0,lost:1,bait:e.bait||(e.rod&&rodById(p,e.rod)?setAt(rodById(p,e.rod),p,e.date,e.time).bait||'':''),rig:rigOf(p,e),rod:e.rod?rodName(p,e.rod)||'':'',sp:e.species||'',cause:e.cause||''})}
  const land=items.reduce((a,x)=>a+x.land,0),lost=items.reduce((a,x)=>a+x.lost,0);if(!lost)return '';
  const pc=(a,b)=>a+b?Math.round(a/(a+b)*100)+' %':'–';
  const causes=new Map();for(const x of items)if(x.lost)causes.set(x.cause,(causes.get(x.cause)||0)+1);
  const cl=[...causes.entries()].sort((a,b)=>b[1]-a[1]),cmx=Math.max(...cl.map(c=>c[1]));
  const cHtml=`<h3 class="wsub" style="margin-top:12px">Varför de tappades</h3><div class="scroll"><table class="matab"><tbody>${cl.map(([k,n])=>`<tr data-tip="${esc(k?LOST_CAUSES[k]||k:'Okänd orsak')}: ${n} av ${lost} tappade fiskar (${Math.round(n/lost*100)} %)" tabindex="0"><td>${esc(k?LOST_CAUSES[k]||k:'Okänd orsak')}</td><td class="n">${n}</td><td><span class="mabar"><i style="width:${Math.round(n/cmx*100)}%"></i></span></td></tr>`).join('')}</tbody></table></div>`;
  const head=`<h2 class="sec">Landade och tappade</h2><div class="kpis"><div class="kpi"><b>${pc(land,lost)}</b><span>av krokade fiskar landades</span></div><div class="kpi"><b>${land}</b><span>landade</span></div><div class="kpi"><b>${lost}</b><span>tappade</span></div></div>
    <p class="sub" style="margin:6px 0">Alla dina registrerade fångster mot alla tappade fiskar du loggat, i live-läget eller i passet (tappade på ${P.length} pass). Tapp som inte loggats syns inte. Andras fiskar räknas inte.${sp?` Tappade utan art räknas som ${esc(sp)} om det var passets målart.`:''}</p>`;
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
  const head=['Datum','Slutdatum','Start','Slut','Vattendrag','Swim','Fiske från','Målart','Metod','Sällskap','Vattentemp °C','Lufttemp °C','Lufttryck hPa','Trycktrend hPa/3 h','Vind m/s','Vindriktning °','Moln %','Nederbörd mm','Art','Antal','Vikt kg','Längd cm','Omkrets cm','Fångstdag','Tid','Fångstman','Bete','Rigg','Spö','Wraps','Riktmärke','Lat','Lon','Individ','Etiketter','Regga','Notering','Anteckningar om passet'];
  const rows=[head];
  const list=passes.filter(p=>!p.sample&&!p.pbOnly&&!p.live).sort((a,b)=>(a.date+(a.start||'')).localeCompare(b.date+(b.start||'')));
  for(const p of list){const w=p.weather||{};
    const base=[p.date,p.dateEnd||'',p.start||'',p.end||'',p.water||'',spotsTxt(p),MODES[p.mode||''],p.target||'',p.method||'',p.company||'',csvNum(p.waterTemp),csvNum(w.temp,1),csvNum(w.pressure,1),csvNum(w.trend,1),csvNum(w.wind,1),csvNum(w.dir,0),csvNum(w.cloud,0),csvNum(w.precip,1)];
    const cs=p.catches||[];
    if(!cs.length)rows.push([...base,...Array(head.length-base.length-1).fill(''),p.notes||'']);
    for(const c of cs){const pos=c.pos||null,b2=base.slice();if(passSpots(p).length>1)b2[5]=spotOf(p,c);
      rows.push([...b2,c.species||'',c.count>1?c.count:1,csvNum(c.weight,3),csvNum(c.length),csvNum(c.girth),c.date||'',c.time||'',c.angler||'',c.bait||p.bait||'',c.rig||'',rodName(p,c.rod),csvNum(c.wraps),c.mark||'',pos?csvNum(pos.lat,6):'',pos?csvNum(pos.lon,6):'',c.indiv?indivName(c.indiv):'',cTags(c).join(', '),isRegga(c)?'Ja':'',c.notes||'',p.notes||''])}}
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
/* ---------- etiketter på fisk ----------
   c.tags: egna etiketter på en fisk, t.ex. ['Stationär']. Fritext utan färdiga val. Stora och små bokstäver räknas som samma (normB).
   Filter Etikett i statistiken (ui.sTag) och passlistan (ui.tag), kolumn i CSV, byt namn/slå ihop/ta bort i openTagClean. */
const cTags=c=>Array.isArray(c&&c.tags)?c.tags.filter(Boolean):[];
const hasTag=(c,t)=>{const k=normB(t);return cTags(c).some(x=>normB(x)===k)};
const tagSplit=s=>(s||'').split(',').map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
function setTags(c,L){const out=[];for(const t of L)if(t&&!out.some(x=>normB(x)===normB(t)))out.push(t);if(out.length)c.tags=out;else delete c.tags}
function tagUsage(){const m=new Map();
  for(const p of passes)for(const c of p.catches||[])for(const t of cTags(c)){const k=normB(t);let o=m.get(k);if(!o){o={key:k,names:{},fish:0,pass:new Set()};m.set(k,o)}o.names[t]=(o.names[t]||0)+1;o.fish+=cnt(c);o.pass.add(p.id)}
  return [...m.values()].map(o=>({...o,pass:o.pass.size,name:Object.entries(o.names).sort((a,b)=>b[1]-a[1])[0][0]})).sort((a,b)=>b.fish-a.fish||a.name.localeCompare(b.name,'sv'))}
const tagNames=()=>tagUsage().map(t=>t.name);
const tagChips=c=>cTags(c).map(t=>`<span class="ctag">${esc(t)}</span>`).join('');
function fillTagList(){const d=$('#tagList');if(d)d.innerHTML=tagNames().map(n=>`<option value="${esc(n)}">`).join('')}
/* Etiketterna som namnlappar i fiskraden. Ändrar c.tags direkt; text som står kvar i fältet tas med av takeTagInput (collect). */
const tagBox=c=>`<span class="people tagbox" data-tagbox><span class="pchips">${cTags(c).map((t,i)=>`<span class="pchip">${esc(t)}<button type="button" data-trm="${i}" aria-label="Ta bort etiketten ${esc(t)}">✕</button></span>`).join('')}</span><input data-tagin list="tagList" placeholder="${cTags(c).length?'Lägg till fler':'t.ex. Stationär'}" autocomplete="off" enterkeyhint="done"><span class="pquick">${tagNames().filter(n=>!hasTag(c,n)).slice(0,5).map(n=>`<button type="button" class="btn small" data-tadd="${esc(n)}">+ ${esc(n)}</button>`).join('')}</span></span>`;
function takeTagInput(c,inp){const add=tagSplit(inp.value);if(!add.length)return false;inp.value='';setTags(c,[...cTags(c),...add]);return true}
function bindTagBoxes(root,find,redraw){
  root.querySelectorAll('[data-tagbox]').forEach(box=>{const c=find(box),inp=box.querySelector('[data-tagin]');if(!c)return;
    const take=()=>{if(takeTagInput(c,inp))redraw(box,true)};
    inp.addEventListener('input',e=>{if(e.inputType==='insertReplacementText'||!e.inputType||/,\s*$/.test(inp.value))take()});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();take()}});
    box.addEventListener('click',e=>{const rm=e.target.closest('[data-trm]'),ad=e.target.closest('[data-tadd]');if(!rm&&!ad)return;e.preventDefault();
      if(rm){const L=cTags(c).slice();L.splice(+rm.dataset.trm,1);setTags(c,L)}else setTags(c,[...cTags(c),ad.dataset.tadd]);redraw(box,false)})})}
function openTagClean(){
  navPush({t:'tags'});
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  const all0=tagUsage();
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button></div></div>
  <div class="wrap"><h2 style="font-size:clamp(28px,4.5vw,40px);margin-top:18px">Etiketter</h2>
  <p class="sub" style="margin:4px 0 12px">Kryssa i en etikett för att byta namn på den eller ta bort den från alla fiskar. Kryssar du i flera slås de ihop till en.</p>
  <div class="blist">${all0.map(b=>`<label class="bitem"><input type="checkbox" value="${esc(b.key)}"><span><b>${esc(b.name)}</b>${Object.keys(b.names).length>1?`<span class="sub"> även skrivet: ${esc(Object.keys(b.names).filter(n=>n!==b.name).join(', '))}</span>`:''}<span class="sub" style="display:block">${b.fish} fisk${b.fish===1?'':'ar'} · ${b.pass} pass</span></span></label>`).join('')||'<p class="sub">Inga etiketter ännu. Du sätter dem på fisken i passformuläret (Mer…) eller i live-läget.</p>'}</div>
  <p style="height:110px"></p></div>
  <div class="mergebar" id="tcBar" hidden><span id="tcSel"></span><span class="row" style="flex:1 1 280px"><input id="tcName" list="tagList" placeholder="Nytt namn" style="flex:1 1 160px;width:auto"><button class="btn small primary" id="tcGo">Byt namn</button><button class="btn small" id="tcDel">Ta bort</button></span></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';fillTagList();
  sh.querySelector('[data-close]').onclick=()=>navBack();
  const sel=()=>new Set([...sh.querySelectorAll('.bitem input:checked')].map(i=>i.value));
  const upd=()=>{const S=sel(),bar=$('#tcBar');bar.hidden=!S.size;if(!S.size)return;const objs=all0.filter(b=>S.has(b.key));
    $('#tcSel').textContent=S.size===1?`Byt namn på ${objs[0].name}:`:`Slå ihop ${S.size} etiketter till:`;
    if(!$('#tcName').dataset.touched)$('#tcName').value=objs[0].name;
    $('#tcGo').textContent=S.size===1?'Byt namn':'Slå ihop'};
  sh.querySelectorAll('.bitem input').forEach(i=>i.onchange=upd);
  $('#tcName').oninput=()=>{$('#tcName').dataset.touched=1};
  const apply=async(name,msg)=>{const S=sel();if(!S.size)return;const now=new Date().toISOString();let changed=0;
    for(const p of passes){let ch=false;for(const c of p.catches||[]){const L=cTags(c);if(!L.some(t=>S.has(normB(t))))continue;
      const before=JSON.stringify(L);setTags(c,L.flatMap(t=>S.has(normB(t))?(name?[name]:[]):[t]));if(JSON.stringify(cTags(c))!==before)ch=true}
      if(ch){p.updatedAt=now;await put('passes',p);changed++}}
    if(ui.sTag&&S.has(normB(ui.sTag)))ui.sTag=name;if(ui.tag&&S.has(normB(ui.tag)))ui.tag=name;
    refresh();autoSync();toast(`${msg}, ${changed} pass ändrade`);openTagClean()};
  $('#tcGo').onclick=()=>{const name=$('#tcName').value.trim().replace(/\s+/g,' ').replace(/,/g,' ');if(!name){toast('Skriv ett namn');return}apply(name,sel().size>1?'Slog ihop till '+name:'Bytte namn till '+name)};
  $('#tcDel').onclick=()=>{const n=sel().size;apply('',n>1?n+' etiketter togs bort':'Etiketten togs bort')}}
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
/* ---------- mål för året och egna fångstmål ----------
   En post per år (kind 'settings', id settings-goals-ÅÅÅÅ) med {pass, fish, regga, rules:[…], text:[{t,done}]} (äldre: species:[{s,kg}]).
   Fångstmål som gäller alla år eller från ett datum ligger i settings-goals-alltid {rules}.
   Fångstmål (rule): {id, n antal fiskar, sp:[arter] (tomt = alla), kg, cm, regga, water (bara från det vattnet), waters (antal olika vatten, används inte ihop med water), spn (olika arter), scope 'year'|'all'|'from', from}.
   Rutan visas i januari tills man sparat eller valt att låta bli. */
const goalsId=y=>'settings-goals-'+y,GOALS_ALL='settings-goals-alltid';
const getGoals=y=>all.find(x=>x.id===goalsId(y)&&!x.deleted)||null;
const getAllGoals=()=>(all.find(x=>x.id===GOALS_ALL&&!x.deleted)||{rules:[]}).rules||[];
async function saveGoals(y,g){const rec={...g,id:goalsId(y),kind:'settings',year:y,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync()}
async function saveAllGoals(rules){const rec={id:GOALS_ALL,kind:'settings',rules,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync()}
/* årets fångstmål, med gamla storleksmål omgjorda */
const yearRules=g=>[...(g&&g.rules||[]),...(g&&g.species||[]).map((s,i)=>({id:'sp'+i,n:1,sp:[s.s],kg:s.kg,scope:'year'}))];
const ruleNeed=r=>Math.max(r.n||1,r.waters||0,r.spn||0);
const spMatch=(name,s)=>{const b=baseName(name).toLowerCase(),t=baseName(s).toLowerCase();return b===t||(t==='karp'&&/(spegel|fjäll|läder)karp$/.test(b))};
function ruleTxt(r,y){const need=ruleNeed(r),sp=(r.sp||[]).filter(Boolean).map(s=>s.toLowerCase());
  const what=sp.length?sp.join(' eller '):(r.regga?(need>1?'reggor':'regga'):(need>1?'fiskar':'fisk'));
  const head=sp.length&&r.regga?`${need>1?need+' reggor':'En regga'}: ${what}`:`${need>1?need:sp.length?'En':'En'} ${what}`;
  const sc=r.scope==='all'?' (alla år)':r.scope==='from'&&r.from?` (från ${fmtDay(r.from)})`:r.scope==='year'&&y==null?' (i år)':'';
  return `${head}${r.kg?` över ${fmt(r.kg,3)} kg`:''}${r.cm?` över ${fmt(r.cm)} cm`:''}${r.water?` från ${r.water}`:r.waters>1?` från ${r.waters} olika vatten`:''}${r.spn>1?` av ${r.spn} olika arter`:''}${sc}`}
const fmtDay=d=>{const x=new Date(d+'T12:00:00');return x.getDate()+' '+MON[x.getMonth()]+(d.slice(0,4)!==todayStr().slice(0,4)?' '+d.slice(0,4):'')};
/* framsteg för ett fångstmål: bara egna fiskar (inte sällskapets) */
function ruleProgress(r,y){
  const inScope=d=>r.scope==='all'?true:r.scope==='from'?d>=(r.from||''):d.startsWith(String(y));
  const P=passes.filter(p=>!p.sample&&!p.live&&p.date&&(!p.pbOnly||r.scope!=='year'));
  const okSp=c=>!(r.sp||[]).filter(Boolean).length||(r.sp||[]).some(s=>s&&spMatch(c.species,s));
  const big=r.kg||r.cm||r.regga;
  const pool=[],hits=[],wk=normS(r.water);
  for(const p of P)if(!wk||normS(p.water)===wk)for(const c of p.catches||[]){if(c.angler||!c.species||!okSp(c))continue;const d=catchDate(c,p);if(!inScope(d))continue;
    if(big&&c.count>1)continue;const it={c,p,d};pool.push(it);
    if((!r.kg||(c.weight!=null&&c.weight>=r.kg))&&(!r.cm||(c.length!=null&&c.length>=r.cm))&&(!r.regga||isRegga(c)))hits.push(it)}
  const need=ruleNeed(r),n=hits.reduce((t,x)=>t+cnt(x.c),0),W=new Set(hits.map(x=>normS(x.p.water))),S=new Set(hits.map(x=>normS(baseName(x.c.species))));
  const parts=[{l:need>1?'fiskar':'',v:n,goal:need}];if(r.waters>1)parts.push({l:'vatten',v:W.size,goal:r.waters});if(r.spn>1)parts.push({l:'arter',v:S.size,goal:r.spn});
  const done=parts.every(x=>x.v>=x.goal),pc=Math.min(...parts.map(x=>Math.min(1,x.v/x.goal)));
  /* närmast: tyngsta (längsta) fisken som ännu inte räcker */
  let near=null;if(!done&&big&&n<need){const miss=pool.filter(x=>!hits.includes(x));
    const ratio=x=>{const c=x.c,q=[];if(r.kg)q.push(c.weight!=null?c.weight/r.kg:0);if(r.cm)q.push(c.length!=null?c.length/r.cm:0);if(r.regga){const l=regLimit(c.species);q.push(l&&c.weight!=null?c.weight/l:0)}return Math.min(...q)};
    near=miss.map(x=>({...x,q:ratio(x)})).filter(x=>x.q>0).sort((a,b)=>b.q-a.q)[0]||null}
  const one=need===1&&!r.waters&&!r.spn;const pc2=one&&!done&&near?Math.min(.99,near.q):pc;
  const best=hits.slice().sort((a,b)=>(b.c.weight||0)-(a.c.weight||0))[0]||null;
  return {r,need,n,W,S,parts,done,pc:pc2,near,best,hits,pool}}
/* diagram över hur man närmar sig ett fångstmål: viktmål visar dina fiskar och bästa hittills mot gränsen, antalsmål visar antalet över tid */
function goalChart(R,y){const r=R.r,today=todayStr();
  const t0=r.scope==='year'?y+'-01-01':r.scope==='from'?(r.from||today):(R.pool.map(x=>x.d).sort()[0]||today),t1=r.scope==='year'?y+'-12-31':today;
  const day=d=>new Date(d+'T12:00:00Z').getTime()/864e5,D0=day(t0),D1=Math.max(day(t1),D0+30);
  const Wd=320,H=130,L=34,Rr=8,T=10,B=22,X=d=>L+(Math.min(D1,Math.max(D0,day(d)))-D0)/(D1-D0)*(Wd-L-Rr);
  const size=r.kg?'weight':r.cm&&!r.kg?'length':null,one=R.need===1&&!r.waters&&!r.spn;
  let g='',ymax,Y,goal,lbl;
  const pts=R.pool.filter(x=>x.d>=t0&&x.d<=t1);
  if(one&&size){const v=x=>x.c[size],u=size==='weight'?'kg':'cm';goal=size==='weight'?r.kg:r.cm;
    const P=pts.filter(x=>v(x)!=null).sort((a,b)=>a.d.localeCompare(b.d));ymax=Math.max(goal*1.15,...P.map(v));Y=q=>T+(1-q/ymax)*(H-T-B);
    let best=0,path='';for(const x of P){const val=v(x);if(val>best){path+=(path?`H${X(x.d).toFixed(1)}`:`M${X(x.d).toFixed(1)} ${Y(val).toFixed(1)}`)+`V${Y(val).toFixed(1)}`;best=val}}
    if(path)g+=`<path d="${path}H${X(t1<today?t1:today).toFixed(1)}" class="gcbest"/>`;
    g+=P.map(x=>`<circle cx="${X(x.d).toFixed(1)}" cy="${Y(v(x)).toFixed(1)}" r="3.2" class="gcdot${v(x)>=goal?' ok':''}"><title>${esc(x.c.species)} ${fmt(v(x),3)} ${u}, ${esc(x.p.water||'')} ${esc(fmtDay(x.d))}</title></circle>`).join('');
    lbl=`${fmt(goal,3)} ${u}`}
  else{const key=r.waters>1&&(!r.spn||r.waters>=r.spn)?'w':r.spn>1?'s':'n';goal=key==='w'?r.waters:key==='s'?r.spn:R.need;
    const H2=R.hits.filter(x=>x.d>=t0&&x.d<=t1).sort((a,b)=>a.d.localeCompare(b.d));const seen=new Set();let n=0;const steps=[];
    for(const x of H2){const k=key==='w'?normS(x.p.water):key==='s'?normS(baseName(x.c.species)):null;if(k!=null){if(seen.has(k))continue;seen.add(k);n++}else n+=cnt(x.c);steps.push([x.d,n,x])}
    ymax=Math.max(goal,n)*1.1;Y=q=>T+(1-q/ymax)*(H-T-B);
    let path=`M${X(t0).toFixed(1)} ${Y(0).toFixed(1)}`;for(const [d,v] of steps)path+=`H${X(d).toFixed(1)}V${Y(v).toFixed(1)}`;path+=`H${X(t1<today?t1:today).toFixed(1)}`;
    g+=`<path d="${path}" class="gcbest"/>`+steps.map(([d,v,x])=>`<circle cx="${X(d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.6" class="gcdot ok"><title>${v}: ${esc(x.c.species)}${x.c.weight!=null?' '+fmt(x.c.weight,3)+' kg':''}, ${esc(x.p.water||'')} ${esc(fmtDay(x.d))}</title></circle>`).join('');
    lbl=`${goal} ${key==='w'?'vatten':key==='s'?'arter':'st'}`}
  const gy=Y(goal);let ax='';
  if(r.scope==='year')for(let m=0;m<12;m+=3)ax+=`<text x="${X(`${y}-${pad2(m+1)}-01`).toFixed(1)}" y="${H-6}" class="gcax">${MON[m]}</text>`;
  else ax+=`<text x="${L}" y="${H-6}" class="gcax">${esc(fmtDay(t0))}</text><text x="${Wd-Rr}" y="${H-6}" text-anchor="end" class="gcax">idag</text>`;
  const tx=today>=t0&&today<=t1&&r.scope==='year'?`<line x1="${X(today).toFixed(1)}" x2="${X(today).toFixed(1)}" y1="${T}" y2="${H-B}" class="gctoday"/>`:'';
  return `<svg viewBox="0 0 ${Wd} ${H}" class="gchart" role="img" aria-label="Diagram: ${esc(ruleTxt(r,y))}"><line x1="${L}" x2="${Wd-Rr}" y1="${H-B}" y2="${H-B}" class="gcaxl"/>${tx}<line x1="${L}" x2="${Wd-Rr}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" class="gcgoal"/><text x="${L-4}" y="${(gy+4).toFixed(1)}" text-anchor="end" class="gcax gcgl">${esc(lbl).replace(/ (kg|cm|st|vatten|arter)$/,'')}</text>${g}${ax}</svg><p class="sub gcnote">${!pts.length?'Inga fiskar som räknas än.':one&&size?'Linjen visar din största hittills, prickarna alla fiskar som räknas. Gröna når målet.':'Linjen visar hur många du har vid varje tidpunkt.'} Den streckade linjen är målet.</p>`}
function nearTxt(R){const x=R.near;if(!x)return '';const c=x.c,r=R.r,bits=[];
  if(r.kg&&c.weight!=null)bits.push(`${fmt(c.weight,3)} kg${c.weight<r.kg?`, ${fmt(r.kg-c.weight,3)} kg kvar`:''}`);
  if(r.cm&&c.length!=null)bits.push(`${fmt(c.length)} cm${c.length<r.cm?`, ${fmt(r.cm-c.length)} cm kvar`:''}`);
  if(r.regga&&!r.kg){const l=regLimit(c.species);if(l&&c.weight!=null)bits.push(`${fmt(c.weight,3)} kg, regga från ${fmt(l,3)} kg`)}
  return bits.length?`Närmast: ${esc(c.species)} ${bits.join(' · ')} (${esc(x.p.water||'')} ${esc(fmtDay(x.d))})`:''}
function goalProgress(y){const g=getGoals(y),A=getAllGoals();if(!g&&!A.length)return null;const G=g||{};
  const P=passes.filter(p=>!p.sample&&!p.pbOnly&&!p.live&&p.date&&p.date.startsWith(String(y)));
  const mine=P.flatMap(p=>(p.catches||[]).filter(c=>!c.angler));
  const rows=[];
  if(G.pass)rows.push({l:'Pass',v:P.length,goal:G.pass});
  if(G.fish)rows.push({l:'Fiskar',v:mine.reduce((t,c)=>t+cnt(c),0),goal:G.fish});
  if(G.regga)rows.push({l:'Reggor',v:mine.filter(isRegga).length,goal:G.regga});
  for(const r of [...yearRules(G),...A])rows.push({rule:ruleProgress(r,y),l:ruleTxt(r,y)});
  for(const t of G.text||[])rows.push({l:t.t,text:true,done:!!t.done,id:t.id});
  return {g:G,rows}}
function goalsCard(y){const gp=goalProgress(y);if(!gp||!gp.rows.length)return '';
  return `<div class="goalcard"><div class="rigtop"><b>🏆 Mål för ${y}</b><button type="button" class="btn small" id="goalEdit">Ändra</button></div>${gp.rows.map(r=>{
    if(r.rule){const R=r.rule,one=R.need===1&&!R.r.waters&&!R.r.spn;
      const multi=R.parts.length>1,v=one?(R.done?(R.best&&R.best.c.weight!=null&&R.r.kg?fmt(R.best.c.weight,3)+' kg':'Klart'):R.near?Math.round(R.pc*100)+' %':'–'):multi?Math.round(R.pc*100)+' %':`${R.n} av ${R.need}`;
      const sub=[multi?R.parts.map(x=>`${x.v} av ${x.goal}${x.l?' '+x.l:''}${x.v>=x.goal?' ✓':''}`).join(' · '):'',R.done?(one&&R.best?`${esc(R.best.c.species)}${R.best.c.weight!=null?' '+fmt(R.best.c.weight,3)+' kg':''}, ${esc(R.best.p.water||'')} ${esc(fmtDay(R.best.d))}`:''):nearTxt(R)].filter(Boolean).join('<br>');
      return `<details class="goalrow grule${R.done?' done':''}"><summary><span>${esc(r.l)}</span><span class="n">${v}${R.done?' ✓':''}</span><i class="gbar"><b style="width:${Math.round(R.pc*100)}%"></b></i>${sub?`<span class="gsub">${sub}</span>`:''}</summary>${goalChart(R,y)}</details>`}
    const done=r.text?r.done:r.v>=r.goal,pc=r.text?(r.done?1:0):Math.min(1,r.goal?r.v/r.goal:0);
    return `<div class="goalrow${done?' done':''}">${r.text?`<label class="acheck"><input type="checkbox" data-goaltxt="${esc(r.id)}"${r.done?' checked':''}> ${esc(r.l)}</label>`:`<span>${esc(r.l)}</span><span class="n">${r.v} av ${r.goal}${done?' ✓':''}</span><i class="gbar"><b style="width:${Math.round(pc*100)}%"></b></i>`}</div>`}).join('')}</div>`}
/* Mål som satts i december gäller nästa år. Före 2026-12-11d sparades de på innevarande år: flytta dem (bara om nästa år saknar mål). */
function moveDecGoals(cy){const g=getGoals(cy);if(!g||g.keep||getGoals(cy+1)||!(g.updatedAt>=cy+'-12-01'))return;
  const now=new Date().toISOString(),{id,year,updatedAt,...rest}=g,rec={...rest,id:goalsId(cy+1),kind:'settings',year:cy+1,updatedAt:now},gone={id:goalsId(cy),deleted:true,updatedAt:now};
  all=all.filter(x=>x.id!==rec.id&&x.id!==gone.id).concat(rec,gone);refresh();put('passes',rec).then(()=>put('passes',gone)).then(()=>autoSync()).catch(e=>console.error(e))}
/* Vatten som byter namn eller slås ihop: målen följer med. keep = posten rördes bara av namnbytet, så moveDecGoals ska låta den vara. */
async function renameGoalWater(w,to){const k=normS(w);
  for(const g of all.filter(x=>!x.deleted&&x.kind==='settings'&&(x.id===GOALS_ALL||x.id.startsWith('settings-goals-'))&&(x.rules||[]).some(r=>r.water&&normS(r.water)===k))){
    g.rules=g.rules.map(r=>r.water&&normS(r.water)===k?{...r,water:to}:r);
    if(g.year&&!(g.updatedAt>=g.year+'-12-01'))g.keep=true;
    g.updatedAt=new Date().toISOString();await put('passes',g)}}
/* I januari: tydlig ruta på Idag tills årets mål är satta eller man valt bort dem */
function goalNewYearHtml(y){if(new Date().getMonth()!==0||getGoals(y)||ls.get('fd_goalask')===String(y))return '';
  return `<div class="yrbanner goalban" id="goalBan"><span>🏆</span><span><b>Nytt år, nya mål?</b><br><span class="sub">Sätt upp mål för ${y}: antal pass, en drömfisk eller reggor på nya arter. Här på Idag ser du sedan hur nära du är.</span></span><span class="yrbtns"><button type="button" class="btn small" id="goalNy">Sätt upp mål</button><button type="button" class="btn small ghost" id="goalNo">Inte i år</button></span></div>`}
function bindGoals(y,addY=y){const e=$('#goalEdit');if(e)e.onclick=()=>openGoals(y);const a=$('#goalAdd');if(a)a.onclick=()=>openGoals(addY);const gn=$('#goalNy');if(gn)gn.onclick=()=>openGoals(y,true);const gb=$('#goalBan');if(gb)gb.onclick=e=>{if(!e.target.closest('button'))openGoals(y,true)};const gx=$('#goalNo');if(gx)gx.onclick=()=>{ls.set('fd_goalask',String(y));renderIdag()};
  document.querySelectorAll('[data-goaltxt]').forEach(c=>c.onchange=async()=>{const g=structuredClone(getGoals(y));const t=(g.text||[]).find(x=>x.id===c.dataset.goaltxt);if(t){t.done=c.checked;await saveGoals(y,g);renderIdag()}})}
function ruleBox(r){const sc=r.scope||'year';
  return `<div class="glrule" data-rid="${esc(r.id)}"><div class="glprev"><b data-rprev></b><button type="button" class="btn small ghost" data-rdel aria-label="Ta bort målet">✕</button></div>
    <div class="cform glform"><label>Antal fiskar<input data-r="n" type="number" min="1" inputmode="numeric" value="${r.n||1}"></label>
    <label class="w2">Art<input data-r="sp" list="speciesList" placeholder="Alla arter. Flera: Karp, Gräskarp" value="${esc((r.sp||[]).join(', '))}"></label>
    <label class="w2">Vattendrag<input data-r="water" list="glWaters" autocomplete="off" placeholder="Alla vattendrag" value="${esc(r.water||'')}"><span class="sub" data-rwnew hidden>Vattnet finns inte i dagboken än. Målet räknas när du registrerar pass med samma namn.</span></label>
    <label>Minst vikt kg<input data-r="kg" inputmode="decimal" value="${r.kg??''}"></label><label>Minst längd cm<input data-r="cm" inputmode="decimal" value="${r.cm??''}"></label>
    <label>Från olika vatten<input data-r="waters" type="number" min="0" inputmode="numeric" placeholder="–" value="${r.waters||''}"></label><label>Av olika arter<input data-r="spn" type="number" min="0" inputmode="numeric" placeholder="–" value="${r.spn||''}"></label>
    <label class="acheck w2"><input type="checkbox" data-r="regga"${r.regga?' checked':''}> Bara reggor (fiskar över reggagränsen)</label>
    <label class="w2">Räknas<select data-r="scope"><option value="year"${sc==='year'?' selected':''}>Under året</option><option value="from"${sc==='from'?' selected':''}>Från och med idag</option><option value="all"${sc==='all'?' selected':''}>Alla år, även tidigare fångster</option></select></label></div></div>`}
function readRule(box,old){const v=k=>box.querySelector(`[data-r=${k}]`),ni=k=>{const x=parseInt(v(k).value);return x>0?x:null};
  const scope=v('scope').value,wt=v('water').value.trim(),water=wt?allWaters().find(x=>normS(x)===normS(wt))||wt:null;
  return {id:box.dataset.rid,n:ni('n')||1,sp:v('sp').value.split(',').map(s=>s.trim()).filter(Boolean),kg:num(v('kg').value)||null,cm:num(v('cm').value)||null,water,waters:water?null:ni('waters'),spn:ni('spn'),regga:v('regga').checked,scope,
    from:scope==='from'?(old&&old.scope==='from'&&old.from?old.from:todayStr()):undefined}}
function openGoals(y,first){
  const d=$('#mqDlg');const g=getGoals(y)||{};const prev=y-1,P=passes.filter(p=>!p.sample&&!p.pbOnly&&p.date&&p.date.startsWith(String(prev)));
  const prevTxt=P.length?`Förra året: ${P.length} pass och ${P.reduce((t,p)=>t+(p.catches||[]).filter(c=>!c.angler).reduce((n,c)=>n+cnt(c),0),0)} fiskar.`:'';
  const rules=[...yearRules(g),...getAllGoals()].map(r=>({...r})),olds=new Map(rules.map(r=>[r.id,r]));const tx=[...(g.text||[]),{id:uid(),t:''}];
  const sl=$('#speciesList');if(sl&&!sl.options.length)sl.innerHTML=speciesList().map(s=>`<option value="${esc(s)}">`).join('');
  $('#mqBody').innerHTML=`<h2 id="mqTitle" tabindex="-1" autofocus>${first?'Nytt år, nya mål! ':''}Mål för ${y}</h2>
    <p class="sub" style="margin:0 0 10px">Sätt de mål du vill, resten lämnar du tomma. Appen följer upp dem på startsidan. ${esc(prevTxt)}</p>
    <div class="cform"><label>Antal pass<input id="glPass" type="number" min="0" inputmode="numeric" value="${g.pass||''}"></label><label>Antal fiskar<input id="glFish" type="number" min="0" inputmode="numeric" value="${g.fish||''}"></label>
      <label>Antal reggor<input id="glReg" type="number" min="0" inputmode="numeric" value="${g.regga||''}"></label></div>
    <h3 class="wsub">Fångstmål</h3><p class="sub" style="margin:0 0 6px">Bygg ihop ett mål av det du vill: antal, art, vattendrag, vikt eller längd, reggor, olika vatten och olika arter. Till exempel en gräskarp över 15 kg från ett visst vatten, eller 10 karpar över 10 kg från 10 olika vatten.</p>
    <datalist id="glWaters">${allWaters().map(x=>`<option value="${esc(x)}">`).join('')}</datalist><div id="glRules">${rules.map(ruleBox).join('')}</div><button type="button" class="btn small" id="glAddRule">+ Lägg till fångstmål</button>
    <h3 class="wsub">Egna mål</h3><div id="glTx">${tx.map(t=>`<div class="row"><input data-gt="${esc(t.id)}" data-done="${t.done?1:''}" placeholder="t.ex. Fiska ett nytt vatten" value="${esc(t.t||'')}" style="flex:1;width:auto"></div>`).join('')}</div>
    <div class="row wbtns">${first?'<button type="button" class="btn ghost" id="glSkip">Inga mål i år</button>':''}<button type="button" class="btn" id="glCancel">${first?'Senare':'Avbryt'}</button><button type="button" class="btn primary" id="glSave">Spara målen</button></div>`;
  const prevw=b=>{const r=readRule(b,olds.get(b.dataset.rid));b.querySelector('[data-rprev]').textContent=ruleTxt(r,y)+(r.scope==='year'?` (${y})`:'');
    b.querySelector('[data-rwnew]').hidden=!r.water||allWaters().includes(r.water);const ow=b.querySelector('[data-r=waters]');ow.disabled=!!r.water;if(r.water)ow.value=''};
  const bindR=b=>{prevw(b);b.addEventListener('input',()=>prevw(b));b.addEventListener('change',()=>prevw(b));b.querySelector('[data-rdel]').onclick=()=>b.remove()};
  $('#glRules').querySelectorAll('.glrule').forEach(bindR);
  $('#glAddRule').onclick=()=>{const w=document.createElement('div');w.innerHTML=ruleBox({id:uid(),n:1,scope:'year'});const b=w.firstElementChild;$('#glRules').append(b);bindR(b);b.querySelector('[data-r=sp]').focus()};
  $('#glCancel').onclick=()=>{if(first)ls.set('fd_goalask',y+'-later-'+todayStr());d.close()};
  if($('#glSkip'))$('#glSkip').onclick=()=>{ls.set('fd_goalask',String(y));d.close()};
  $('#glSave').onclick=async()=>{const ni=id=>{const v=parseInt($('#'+id).value);return v>0?v:null};
    const R=[...document.querySelectorAll('#glRules .glrule')].map(b=>readRule(b,olds.get(b.dataset.rid))).filter(r=>r.sp.length||r.kg||r.cm||r.regga||r.water||r.waters||r.spn);
    R.forEach(r=>{for(const k of Object.keys(r))if(r[k]==null||r[k]===false)delete r[k]});
    const n={pass:ni('glPass'),fish:ni('glFish'),regga:ni('glReg'),rules:R.filter(r=>r.scope==='year'),
      text:[...document.querySelectorAll('[data-gt]')].map(i=>({id:i.dataset.gt,t:i.value.trim(),done:!!i.dataset.done})).filter(t=>t.t)};
    await saveGoals(y,n);const A=R.filter(r=>r.scope!=='year');if(A.length||getAllGoals().length)await saveAllGoals(A);
    ls.set('fd_goalask',String(y));d.close();toast('Målen sparades');renderIdag()};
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
  <div class="evlist">${ev.map(e=>{const c=e.catch&&(p.catches||[]).find(x=>x.id===e.catch);return `<div class="lev"><span class="lt">${p.dateEnd&&p.dateEnd>p.date&&e.date?esc(dayLbl(e.date))+' ':''}${esc(e.time)}</span><span>${EV[e.type][0]} ${EV[e.type][1]}${e.rod&&e.type!=='rod'&&rodName(p,e.rod)?' · '+esc(rodName(p,e.rod)):''}${c?': '+catchTxt(c):''}${e.type==='lost'&&lostTxt(e)?': '+esc(lostTxt(e)):''}${e.type==='seen'&&seenTxt(e)?': '+esc(seenTxt(e)):''}${e.note?' – '+esc(e.note):''}${e.gps?' (GPS)':''}${e.audio?' (röst)':''}</span>${audioBtn(e)}</div>`}).join('')}</div>`}
