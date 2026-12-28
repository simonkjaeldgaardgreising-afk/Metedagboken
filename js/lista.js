/* Metedagboken – Passlistan, tidslinjen och beten.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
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
  {const T=tagNames();for(const [id,k] of [['ftag','tag'],['stag','sTag']]){const v=ui[k],el=$('#'+id);
     if(v&&!T.some(t=>normB(t)===normB(v)))T.push(v);
     el.innerHTML=opts(T,T.find(t=>normB(t)===normB(v))||'','Alla etiketter')+(T.length?'<option value="__m">Hantera etiketter…</option>':'');el.hidden=!T.length}}
  fillTagList();
  $('#fcatch').innerHTML=Object.entries(FCATCH).map(([v,t])=>`<option value="${v}"${v===ui.fCatch?' selected':''}>${t}</option>`).join('');
  {const yrs=[...new Set(passes.filter(p=>!p.pbOnly).map(p=>p.date.slice(0,4)))].sort().reverse();
   if(ui.sPeriod&&ui.sPeriod!=='custom'&&!yrs.includes(ui.sPeriod))ui.sPeriod='';
   $('#speriod').innerHTML=`<option value="">Hela perioden</option>${yrs.map(y=>`<option value="${y}"${y===ui.sPeriod?' selected':''}>Helår ${y}</option>`).join('')}<option value="custom"${ui.sPeriod==='custom'?' selected':''}>Mellan två datum…</option>`;
   $('#srange').hidden=ui.sPeriod!=='custom';$('#sfrom').value=ui.sFrom;$('#sto').value=ui.sTo}
  fillPeopleList();
  $('#speciesList').innerHTML=[...new Set([...SPECIES,...species])].map(s=>`<option>${esc(s)}</option>`).join('');
  $('#waterList').innerHTML=[...new Set([...waters,...allWaters()])].sort((a,b)=>a.localeCompare(b,'sv')).map(s=>`<option>${esc(s)}</option>`).join('');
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
  tl.addEventListener('pointerdown',e=>{if(e.button>0)return;listAll();drag=true;tl.classList.add('dragging');try{tl.setPointerCapture(e.pointerId)}catch{}tlScrollTo(yOf(e));e.preventDefault()});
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
/* Filter Fångst i passlistan (ui.fCatch 'yes'/'no'). Räknar bara egna fiskar med art: ett pass där bara sällskapet (c.angler) fick fisk är blankt för dig. Rekordlistans pass (pbOnly) visas inte när filtret är på.
   Med artfiltret gäller det den arten (Blankpass + Karp = pass utan egen karp).
   'nophoto' = Fångst utan bild: minst en fisk med art (även sällskapets) saknar egen bild, för att leta bilder från samma dag. */
const FCATCH={'':'Alla pass',yes:'Med fångst',no:'Blankpass',nophoto:'Fisk utan bild'};
const ownCatch=(p,sp)=>(p.catches||[]).some(c=>c.species&&!c.angler&&(!sp||c.species===sp));
const noPhotoCatch=(p,sp)=>(p.catches||[]).some(c=>c.species&&(!sp||c.species===sp)&&!cPhotos(c).length);
function renderList(){
  const q=ui.q.toLowerCase();
  let L=passes.filter(p=>(!ui.noDay||noDay(p).length)&&(!ui.water||p.water===ui.water)&&(!ui.species||ui.fCatch==='no'||(p.catches||[]).some(c=>c.species===ui.species))&&(!ui.fCatch||!p.pbOnly&&(ui.fCatch==='nophoto'?noPhotoCatch(p,ui.species):(ui.fCatch==='yes')===ownCatch(p,ui.species)))&&(!ui.tag||(p.catches||[]).some(c=>hasTag(c,ui.tag)))&&(!q||JSON.stringify([p.water,p.spot,p.method,p.notes,p.catches,p.bait,p.target,p.wxNote]).toLowerCase().includes(q)));
  const key=p=>p.date+(p.start||'');
  L.sort({new:(a,b)=>key(b).localeCompare(key(a)),old:(a,b)=>key(a).localeCompare(key(b)),most:(a,b)=>nCatch(b)-nCatch(a),big:(a,b)=>biggest(b)-biggest(a),
    heavy:(a,b)=>fishMax(b,'weight')-fishMax(a,'weight'),long:(a,b)=>fishMax(b,'length')-fishMax(a,'length'),dur:(a,b)=>passLen(b)-passLen(a),short:(a,b)=>passLen(a)-passLen(b)}[ui.sort]||((a,b)=>key(b).localeCompare(key(a))));
  posNote();dayNote();
  {const el=$('#fcNote'),sp=ui.species?' '+esc(ui.species.toLowerCase()):'';
   el.innerHTML=ui.fCatch?`<div class="notice"><span>${{yes:`<b>${L.length}</b> pass med egen${sp?sp:' fångst'}.`,no:`<b>${L.length}</b> pass utan egen${sp?sp:' fisk'}. Fiskar som någon i sällskapet fick räknas inte.`,nophoto:`<b>${L.length}</b> pass där minst en${sp||' fisk'} saknar bild. Leta i bilderna från samma dag och lägg till dem på fisken.`}[ui.fCatch]}</span><button class="btn small" id="fcClear">Visa alla pass</button></div>`:'';
   if(ui.fCatch)$('#fcClear').onclick=()=>{ui.fCatch='';$('#fcatch').value='';renderList()}}
  const el=$('#list');
  if(!L.length){listL=[];listShown=0;listIO?.disconnect();el.innerHTML=`<div class="empty">${passes.length?'Inga pass matchar filtret.':'Inga pass ännu. Tryck <b>+ Nytt pass</b> för att logga ditt första.'}</div>`;buildTimeline();return}
  /* Passlistan ritas LIST_STEP kort åt gången (snabbt även med hundratals pass). Fler läggs till när man närmar sig slutet. */
  const lk=JSON.stringify([ui.q,ui.noDay,ui.water,ui.species,ui.fCatch,ui.tag,ui.sort]);
  if(lk!==listKey){listKey=lk;listN=LIST_STEP}
  listL=L;el.innerHTML='';listShown=0;listAppend(Math.max(listN,LIST_STEP));
  buildTimeline();
}
const LIST_STEP=50;let listL=[],listN=LIST_STEP,listShown=0,listKey='',listIO=null;
function passCard(p){
    const d=new Date(p.date+'T12:00:00');const cs=p.catches||[];
    const d2=p.dateEnd&&p.dateEnd>p.date?new Date(p.dateEnd+'T12:00:00'):null;
    return `<article class="card" data-id="${esc(p.id)}">
      <div class="dblock"><b${d2?' style="font-size:26px"':''}>${d.getDate()}${d2?'–'+d2.getDate():''}</b><span>${MON[d.getMonth()]}${d2&&d2.getMonth()!==d.getMonth()?'–'+MON[d2.getMonth()]:''} ${d.getFullYear()}</span></div>
      <div><h3>${esc(p.water||'Okänt vatten')}${passSpots(p).length?` <small>· ${esc(spotsTxt(p))}</small>`:''}${p.sample?'<span class="ex">exempel</span>':''}${p.pbOnly?'<span class="ex">rekordlista</span>':''}${p.live?'<span class="ex livetag">pågår</span>':''}</h3>
        <div class="meta">${[(ui.sort==='dur'||ui.sort==='short')&&passLen(p)?`<b>${passLen(p)>=48?fmt(passLen(p)/24,1)+' dygn':fmt(passLen(p),1)+' h'}</b>`:'',p.start&&p.end?esc(p.start)+'–'+esc(p.end):esc(p.start||''),d2?(Math.round((d2-d)/864e5)+' natt'+(d2-d>864e5*1.5?'er':'')):'',p.target?'Mål: '+esc(p.target):'',masksBefore(p,7).length?'Förmäskat':'',(p.events||[]).some(e=>e.type==='run'||e.type==='lost')?`${(p.events||[]).filter(e=>e.type==='run').length} runs, ${(p.events||[]).filter(e=>e.type==='lost').length} tappade`:'',esc(p.method||''),p.waterTemp!=null?'Vatten '+fmt(p.waterTemp)+'°':''].filter(Boolean).join(' · ')}</div>
        ${prefs.wx?wxLine(p):''}
        <div class="chips">${cs.length?cs.map(c=>`<span class="chip">${catchTxt(c)}${ui.fCatch==='no'&&c.angler?` <span class="sub">(${esc(c.angler)})</span>`:''}${pbTags(c)}${d2&&c.species&&!c.date&&!p.pbOnly?'<span class="pb noday">dag saknas</span>':''}${c.indiv?`<span class="pb ind">🐟 ${esc(indivName(c.indiv))}</span>`:''}</span>`).join(''):'<span class="chip zero">Blankpass</span>'}</div>
        ${(()=>{const ph=prefs.thumbs?coverIds(p):[];return ph.length?`<div class="thumbs">${ph.slice(0,6).map((id,k)=>k?`<img data-photo="${esc(id)}" alt="">`:`<span class="tcov"><img data-photo="${esc(id)}" class="tcover"${id===p.cover?cropAttr(p.coverCrop):''} alt=""></span>`).join('')}${ph.length>6?`<span class="tmore">+${ph.length-6}</span>`:''}</div>`:''})()}
      </div>
      ${prefs.spark!=='off'&&p.weather&&p.weather.series?`<div class="spark" data-spark="${esc(p.id)}"><svg></svg></div>`:''}
    </article>`}
/* Lägger till kort till och med n (alla om n är Infinity) och flyttar Visa fler längst ner */
function listAppend(n){
  const el=$('#list');if(!el)return;
  const to=Math.min(listL.length,n);
  $('#listMore')?.remove();
  if(to>listShown){
    const box=document.createElement('div');box.innerHTML=listL.slice(listShown,to).map(passCard).join('');
    const cards=[...box.children];el.append(...cards);listShown=to;
    cards.forEach(c=>{c.onclick=()=>{const q=passes.find(x=>x.id===c.dataset.id);if(q&&q.live)openLive();else openView(c.dataset.id)};c.querySelectorAll('[data-spark]').forEach(lazySpark);hydrateImgs(c)});
  }
  listN=Math.max(listN,listShown);
  const left=listL.length-listShown;
  if(left>0){
    const m=document.createElement('div');m.id='listMore';m.className='listmore';
    m.innerHTML=`<button type="button" class="btn">Visa fler pass (${left} kvar)</button>`;
    m.querySelector('button').onclick=()=>{listAppend(listShown+LIST_STEP);buildTimeline()};
    el.append(m);
    if('IntersectionObserver' in window){
      listIO=listIO||new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&ui.tab==='pass'){listAppend(listShown+LIST_STEP);buildTimeline()}},{rootMargin:'900px 0px'});
      listIO.disconnect();listIO.observe(m);
    }
  }else listIO?.disconnect();
}
/* Hela listan behövs när man drar i tidslinjen */
function listAll(){if(listShown<listL.length){listAppend(Infinity);buildTimeline()}}
/* Diagram på passkortet: användaren väljer vad som visas under Inställningar */
const SPARK={
  pressure:{name:'Lufttryck',key:'pressure',lbl:(s,w)=>`${fmt(s.pressure[s.to],0)} hPa${w&&w.trend!=null?' '+trendTxt(w.trend).split(' ')[0]:''}`},
  temp:{name:'Lufttemperatur',key:'temp',lbl:s=>{const v=s.temp.slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(Math.min(...v),0)}–${fmt(Math.max(...v),0)}°`:''}},
  wind:{name:'Vind och byar',key:'wind',lbl:s=>{const v=s.wind.slice(s.from,s.to+1).filter(x=>x!=null),g=(s.gust||[]).slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(v.reduce((x,y)=>x+y,0)/v.length,0)} m/s${g.length?` (byar ${fmt(Math.max(...g),0)})`:''}`:''}},
  cloud:{name:'Molnighet',key:'cloud',lbl:s=>{const v=s.cloud.slice(s.from,s.to+1).filter(x=>x!=null);return v.length?`${fmt(v.reduce((x,y)=>x+y,0)/v.length,0)} % moln`:''}},
  precip:{name:'Nederbörd',key:'precip',lbl:s=>{const t=s.precip.slice(s.from,s.to+1).reduce((x,y)=>x+(y||0),0);return t<0.1?'Uppehåll':`${fmt(t,1)} mm`}},
};
const sparkHas=(p,m)=>{const s=p.weather&&p.weather.series;return !!(s&&Array.isArray(s[SPARK[m].key]))};
/* Väderrutan som en himmelspanel (passkortet och passvyn): himlens färg efter solhöjden, väderikoner över tiden,
   sol- och månbågar med upp/ned, kurvan (gul i dagsljus, grå i mörker), fiskar och tappade fiskar på klockslaget. */
const vxMix=(a,b,f)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*f).toString(16).padStart(2,'0')).join('')};
const skyCol=a=>a>=6?'#4f7fa8':a>=0?vxMix('#3b6189','#4f7fa8',a/6):a>=-6?vxMix('#22395a','#3b6189',(a+6)/6):a>=-12?vxMix('#152640','#22395a',(a+12)/6):'#152640';
const skyLine=a=>a>=0?'#ffd84a':a>=-6?vxMix('#c9d5e3','#ffd84a',(a+6)/6):'#c9d5e3';
const vxSmooth=pts=>{if(!pts.length)return '';let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}return d};
const vxHm=t=>{const d=new Date(t);return pad2(d.getHours())+':'+pad2(d.getMinutes())};
/* månen med rätt fas (0 ny, 0,5 full); på norra halvklotet är den växande månen ljus till höger */
function moonIco(cx,cy,r,ph){const wax=ph<.5,cres=Math.abs(ph-.5)>.25,rx=(r*Math.abs(Math.cos(2*Math.PI*ph))).toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a3d5a" stroke="#e8ecf4" stroke-opacity=".45"/><path d="M${cx} ${cy-r}A${r} ${r} 0 0 ${wax?1:0} ${cx} ${cy+r}A${rx} ${r} 0 0 ${wax?(cres?0:1):(cres?1:0)} ${cx} ${cy-r}Z" fill="#f1ecd6"/>`}
function sunIco(cx,cy,r){let ray='';for(let a=0;a<8;a++){const A=a*Math.PI/4;ray+=`M${(cx+Math.cos(A)*(r+2)).toFixed(1)} ${(cy+Math.sin(A)*(r+2)).toFixed(1)}L${(cx+Math.cos(A)*(r+4.5)).toFixed(1)} ${(cy+Math.sin(A)*(r+4.5)).toFixed(1)}`}
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd84a"/><path d="${ray}" stroke="#ffd84a" stroke-width="1.6" stroke-linecap="round"/>`}
/* vädertyp: Open-Meteos väderkod (WMO) när den finns, annars molnighet och nederbörd (väder hämtat före 2026-12-19) */
function wxKind(code,cloud,pr,tmin){
  if(code>=0){if(code>=95)return 'aska';if(code>=71&&code<=77||code===85||code===86)return 'sno';if(code>=51)return pr>=1||code>=63&&code<=67||code>=81?'regn2':'regn';if(code>=45)return 'dimma';if(code===3)return 'moln';if(code===2)return 'halv';return code===1?'latt':'klart'}
  if(pr>=0.1)return tmin!=null&&tmin<=0.5?'sno':pr>=1?'regn2':'regn';if(cloud==null)return null;return cloud<15?'klart':cloud<40?'latt':cloud<75?'halv':'moln'}
const cloudP=(x,y,s,f)=>`<path d="M${x-9*s} ${y+5*s}h${18*s}a${4.5*s} ${4.5*s} 0 0 0 0-${9*s}a${6*s} ${6*s} 0 0 0-${11*s}-${2*s}a${4*s} ${4*s} 0 0 0-${7*s} ${11*s}z" fill="${f}"/>`;
function wxIcon(x,y,k,night,ph){if(!k)return '';
  const orb=(cx,cy,r)=>night?moonIco(cx,cy,r+1,ph):sunIco(cx,cy,r);
  const drops=n=>Array.from({length:n},(_,i)=>`<path d="M${x-5+i*5} ${y+8}l-2.5 5" stroke="#8fd0ff" stroke-width="1.8" stroke-linecap="round"/>`).join('');
  switch(k){
    case 'klart':return orb(x,y,5.5);
    case 'latt':return orb(x-3,y-3,4.5)+cloudP(x+3,y+2,.6,'#f4f7fb');
    case 'halv':return orb(x-4,y-4,4.5)+cloudP(x+1,y+1,.85,'#f4f7fb');
    case 'moln':return cloudP(x+3,y-3,.6,'#b9c6d6')+cloudP(x,y,.9,'#eef2f7');
    case 'dimma':return cloudP(x,y-3,.8,'#dbe3ec')+`<path d="M${x-9} ${y+6}h18M${x-7} ${y+10}h14" stroke="#dbe3ec" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'regn':return cloudP(x,y-3,.85,'#d6dee8')+drops(2);
    case 'regn2':return cloudP(x,y-3,.85,'#aeb9c7')+drops(3);
    case 'sno':return cloudP(x,y-3,.85,'#e4eaf1')+[-5,0,5].map(d=>`<circle cx="${x+d}" cy="${y+10}" r="1.6" fill="#fff"/>`).join('');
    case 'aska':return cloudP(x,y-3,.85,'#9aa6b6')+`<path d="M${x+1} ${y+5}l-4 6h4l-3 6" fill="none" stroke="#ffd84a" stroke-width="1.8" stroke-linejoin="round"/>`}
  return ''}
const fishIco=(cx,cy,c)=>`<path d="M${cx-7} ${cy}C${cx-3} ${cy-5} ${cx+3} ${cy-5} ${cx+6} ${cy}C${cx+3} ${cy+5} ${cx-3} ${cy+5} ${cx-7} ${cy}ZM${cx+5} ${cy}L${cx+10} ${cy-4}L${cx+10} ${cy+4}Z" fill="${c}"/>`;
const lostIco=cx=>(cy)=>`<path d="M${cx-7} ${cy}C${cx-3} ${cy-5} ${cx+3} ${cy-5} ${cx+6} ${cy}C${cx+3} ${cy+5} ${cx-3} ${cy+5} ${cx-7} ${cy}ZM${cx+5} ${cy}L${cx+10} ${cy-4}L${cx+10} ${cy+4}Z" fill="none" stroke="#fff" stroke-width="1.3"/><path d="M${cx-6} ${cy+6}L${cx+8} ${cy-6}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
/* tidpunkt (ms) för en fisk eller händelse med klockslag; utan datum i ett flerdygnspass räknas klockslag före starttiden som nästa dag */
function evTime(p,o){if(!o.time||!/^\d{1,2}:\d\d/.test(o.time))return null;let t=new Date((o.date||p.date)+'T'+o.time.padStart(5,'0')).getTime();
  if(!o.date&&p.dateEnd&&p.dateEnd>p.date&&p.start&&o.time.padStart(5,'0')<p.start)t+=864e5;return isNaN(t)?null:t}
let skyId=0;
/* o.key = serie (pressure, temp, wind, cloud, precip), o.big = passvyn (temperatur som andra kurva) */
function skyChart(box,p,o){
  const s=p.weather.series,m=o.key,def=SPARK[m],id='sky'+(skyId++);
  const draw=()=>{
    if(!box.firstChild)box.innerHTML='<svg></svg>'; /* en tom ruta är dold (:empty) och har då ingen bredd */
    const W=box.clientWidth,pad=14;if(W<60)return;
    if(!box.dataset.h0)box.dataset.h0=box.clientHeight||236;
    const n=s.time.length-1||1,tms=s.time.map(t=>new Date(t).getTime()),t0=tms[0],t1=tms[n];
    const xt=t=>pad+(t-t0)/(t1-t0||1)*(W-2*pad),x=i=>xt(tms[i]);
    /* fiskar och tappade fiskar på klockslaget; etiketter som krockar läggs på en rad till (högst tre) */
    const evs=[...(p.catches||[]).map(c=>({t:evTime(p,c),c,lost:false})),...(p.events||[]).filter(e=>e.type==='lost').map(e=>({t:evTime(p,e),c:e,lost:true}))]
      .filter(e=>e.t!=null&&e.t>=t0&&e.t<=t1).sort((a,b)=>a.t-b.t);
    const pw=66,rowsOcc=[[],[],[]];
    for(const f of evs){const X=xt(f.t),a0=Math.max(2,Math.min(W-2-pw,X-pw/2));f.X=X;f.a0=a0;f.row=rowsOcc.findIndex(o=>o.every(([c,d])=>a0+pw<=c-2||a0>=d+2));if(f.row>=0)rowsOcc[f.row].push([a0,a0+pw])}
    const nRows=Math.max(1,...evs.map(f=>f.row+1)),H=+box.dataset.h0+(nRows-1)*22;
    if(box.clientHeight!==H)box.style.height=H+'px';
    const pos=passPos(p);
    const wy=40,hz=102,skyTop=68,cTop=142,cBot=+box.dataset.h0-52,fy=+box.dataset.h0-34,ay=H-8;
    /* himlen och kurvans färg efter solhöjden, var 20:e minut */
    const alts=[];for(let t=t0;t<=t1+1;t+=12e5)alts.push([t,pos?AST.sun(t,pos.lat,pos.lon):10]);
    const stops=f=>alts.map(([t,a])=>`<stop offset="${((t-t0)/(t1-t0||1)*100).toFixed(2)}%" stop-color="${f(a)}"/>`).join('');
    /* sol- och månbågar ovanför horisonten */
    let arcs='',marks='',rs=[];
    if(pos){
      for(const [k,f,col] of [['sol',AST.sun,'#ffd84a'],['mane',AST.moon,'#e8ecf4']]){
        const S=[];for(let t=t0;t<=t1+1;t+=6e5)S.push([t,f(t,pos.lat,pos.lon)]);
        const mx=Math.max(20,...S.map(v=>v[1])),yv=a=>hz-Math.max(0,a)/mx*(hz-skyTop);
        /* under horisonten: samma båge, svagare, ner till kurvans överkant */
        const mb=Math.max(20,...S.map(v=>-v[1])),yb=a=>a>=0?yv(a):hz+(-a)/mb*(cTop-8-hz);
        arcs+=`<path d="${vxSmooth(S.map(([t,a])=>[xt(t),yb(a)]))}" fill="none" stroke="${col}" stroke-width="1.6" stroke-dasharray="2 4" opacity=".6" stroke-linecap="round" clip-path="url(#${id}b)"/>`;
        let seg=[];const segs=[];for(const [t,a] of S){if(a>0)seg.push([xt(t),yv(a),t]);else if(seg.length){segs.push(seg);seg=[]}}if(seg.length)segs.push(seg);
        for(const g of segs){if(g.length<2)continue;
          arcs+=`<path d="${vxSmooth(g)}" fill="none" stroke="${col}" stroke-width="${k==='sol'?2:1.5}"${k==='sol'?'':' stroke-dasharray="3 3"'} opacity="${k==='sol'?.9:.75}" stroke-linecap="round"/>`;
          const tp=g.reduce((b,v)=>v[1]<b[1]?v:b,g[0]),X=Math.max(pad+4,Math.min(W-pad-4,tp[0])),Y=Math.max(skyTop-4,tp[1]);
          marks+=k==='sol'?`<circle cx="${X}" cy="${Y}" r="9" fill="#ffd84a" opacity=".25"/>`+sunIco(X,Y,5):moonIco(X,Y,6,AST.phase(tp[2]))}}
      for(const ev of astroEvents(t0,t1,pos.lat,pos.lon))rs.push({x:xt(ev.t),k:ev.k,up:ev.up,txt:vxHm(ev.t)});
    }
    let rsG='';const occ={sol:[],mane:[]};
    for(const r of rs.sort((a,b)=>(a.k==='mane')-(b.k==='mane')||a.x-b.x)){const w=r.txt.length*5.6+14,a0=Math.max(2,Math.min(W-2-w,r.x-w/2));
      rsG+=`<circle cx="${r.x.toFixed(1)}" cy="${hz}" r="2.6" fill="${r.k==='sol'?'#ffd84a':'#e8ecf4'}"/>`;
      if(occ[r.k].every(([c,d])=>a0+w<=c||a0>=d)){occ[r.k].push([a0,a0+w]);rsG+=`<text x="${(a0+w/2).toFixed(1)}" y="${hz+(r.k==='sol'?15:30)}" text-anchor="middle" class="skr ${r.k}">${r.up?'↑':'↓'} ${esc(r.txt)}</text>`}}
    /* väder över tiden: en ikon per block, minst 38 px mellan ikonerna */
    let wxG='';
    {const k=Math.max(1,Math.ceil(38/((W-2*pad)/n)));
     for(let i=0;i<=n;i+=k){const ix=[];for(let j=i;j<Math.min(n+1,i+k);j++)ix.push(j);
       const cl=ix.map(j=>s.cloud&&s.cloud[j]).filter(v=>v!=null),pr=ix.reduce((a,j)=>a+((s.precip&&s.precip[j])||0),0),cd=s.code?Math.max(-1,...ix.map(j=>s.code[j]??-1)):-1,tp=ix.map(j=>s.temp&&s.temp[j]).filter(v=>v!=null);
       const tm=(tms[ix[0]]+tms[ix[ix.length-1]])/2,X=xt(tm);if(X<pad+8||X>W-pad-8)continue;
       wxG+=wxIcon(X,wy,wxKind(cd,cl.length?cl.reduce((a,b)=>a+b,0)/cl.length:null,pr,tp.length?Math.min(...tp):null),pos?AST.sun(tm,pos.lat,pos.lon)<-0.833:false,AST.phase(tm))}}
    /* kurvan */
    const arr=s[def.key],vals=arr.filter(v=>v!=null);if(!vals.length){box.innerHTML='';return}
    let lo=Math.min(...vals),hi=Math.max(...vals);
    if(m==='cloud'){lo=0;hi=100}else if(m==='precip'){lo=0;hi=Math.max(1,hi)}else if(m==='wind'){lo=0;hi=Math.max(4,hi,...(s.gust||[]).filter(v=>v!=null))}
    else{const mn=m==='pressure'?1:2;if(hi-lo<mn){const c=(hi+lo)/2;lo=c-mn/2;hi=c+mn/2}}
    const y=v=>cBot-(v-lo)/(hi-lo||1)*(cBot-cTop);
    const ptsOf=(a,yy)=>a.map((v,i)=>v==null?null:[x(i),yy(v)]).filter(Boolean);
    let curve='';
    if(m==='precip'){const bw=Math.max(2,(W-2*pad)/n*.7);curve=arr.map((v,i)=>v>0.05?`<rect x="${(x(i)-bw/2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(cBot-y(v)).toFixed(1)}" rx="1.5" fill="#8fd0ff" opacity=".85"/>`:'').join('')||`<text x="${W/2}" y="${(cTop+cBot)/2}" text-anchor="middle" class="ska">Uppehåll</text>`}
    else{const pts=ptsOf(arr,y),d=vxSmooth(pts);
      if(m==='wind'&&s.gust)curve+=`<path d="${vxSmooth(ptsOf(s.gust,y))}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 3"/>`;
      curve+=`<path d="${d}L${pts[pts.length-1][0].toFixed(1)} ${cBot+10}L${pts[0][0].toFixed(1)} ${cBot+10}Z" fill="url(#${id}f)"/><path d="${d}" fill="none" stroke="url(#${id}l)" stroke-width="3" stroke-linecap="round"/>`;
      if(o.big&&m!=='temp'&&s.temp){const tv=s.temp.filter(v=>v!=null);if(tv.length){let a=Math.min(...tv),b=Math.max(...tv);if(b-a<2){a-=1;b+=1}const yt=v=>cBot-(v-a)/(b-a)*(cBot-cTop);
        curve+=`<path d="${vxSmooth(ptsOf(s.temp,yt))}" fill="none" stroke="#ffb38a" stroke-width="2" stroke-dasharray="5 4"/><text x="${W-pad}" y="${yt(s.temp[n]??tv[tv.length-1])-6}" text-anchor="end" class="skt">${fmt(s.temp[n]??tv[tv.length-1],0)}°</text>`}}}
    /* tiden utanför passet tonas ner */
    const pa=x(s.from),pb=x(s.to);
    const dim=`<rect x="0" y="0" width="${pa}" height="${H}" fill="#000" opacity=".28"/><rect x="${pb}" y="0" width="${W-pb}" height="${H}" fill="#000" opacity=".28"/><path d="M${pa} ${cTop-8}V${ay-12}M${pb} ${cTop-8}V${ay-12}" stroke="#fff" stroke-opacity=".35"/>`;
    /* fiskar och tappade fiskar på klockslaget */
    const vAt=t=>{const f=(t-t0)/36e5,i=Math.max(0,Math.min(n,Math.floor(f))),a=arr[i],b=arr[Math.min(n,i+1)];return a==null?b:b==null?a:a+(b-a)*(f-i)};
    let fG='';
    for(const f of evs){const X=f.X,v=m==='precip'?null:vAt(f.t),Y=v!=null?y(v):cBot,col=f.lost?'#8794a6':'#ff8a3d',ry=fy+Math.max(0,f.row)*22;
      fG+=`<path d="M${X.toFixed(1)} ${Y+6}V${ry-9}" stroke="${f.lost?'#c6cfdb':'#ff9a52'}" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${f.lost?5:6}" fill="${f.lost?'none':col}" stroke="#fff" stroke-width="2"/>`;
      const txt=f.c.time.padStart(5,'0').slice(0,5),a0=f.a0;
      if(f.row>=0)fG+=`<g><title>${esc(f.lost?'Tappad'+(f.c.species?' '+f.c.species.toLowerCase():'')+(f.c.cause&&LOST_CAUSES[f.c.cause]?', '+LOST_CAUSES[f.c.cause].toLowerCase():''):[f.c.species,f.c.weight?fmt(f.c.weight,f.c.weight%1?2:0)+' kg':''].filter(Boolean).join(' '))} ${esc(txt)}</title><rect x="${a0.toFixed(1)}" y="${ry-9}" width="${pw}" height="18" rx="9" fill="${col}"/>${f.lost?lostIco(a0+13)(ry):fishIco(a0+13,ry,'#fff')}<text x="${(a0+pw-8).toFixed(1)}" y="${ry+4}" text-anchor="end" class="skf">${esc(txt)}</text></g>`}
    /* tidsaxel: passets start och slut, veckodag vid midnatt */
    let ax=`<text x="${pa}" y="${ay}" text-anchor="${pa<30?'start':'middle'}" class="ska">${esc(s.time[s.from].slice(11,16))}</text><text x="${pb}" y="${ay}" text-anchor="${pb>W-30?'end':'middle'}" class="ska">${esc(s.time[s.to].slice(11,16))}</text>`;
    for(let i=1;i<n;i++)if(s.time[i].slice(11,13)==='00'&&Math.abs(x(i)-pa)>46&&Math.abs(x(i)-pb)>46){const dd=new Date(s.time[i]);ax+=`<text x="${x(i)}" y="${ay}" text-anchor="middle" class="skd">${DAYS[dd.getDay()]} ${dd.getDate()}</text>`}
    const head=`<text x="${pad}" y="19" class="skh">${esc(o.big&&m==='pressure'?'Lufttryck och temperatur':def.name)}</text><text x="${W-pad}" y="19" text-anchor="end" class="skv">${esc(def.lbl(s,p.weather))}</text>`;
    box.innerHTML=`<svg role="img" aria-label="${esc(def.name)}, väder, sol och måne under passet"><defs>
      <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="${pad}" x2="${W-pad}" y1="0" y2="0">${stops(skyCol)}</linearGradient>
      <linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="${pad}" x2="${W-pad}" y1="0" y2="0">${stops(skyLine)}</linearGradient>
      <linearGradient id="${id}f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${id}v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
      <clipPath id="${id}c"><rect width="${W}" height="${H}" rx="16"/></clipPath><clipPath id="${id}b"><rect y="${hz+1}" width="${W}" height="${cTop-hz}"/></clipPath></defs>
      <g clip-path="url(#${id}c)"><rect width="${W}" height="${H}" fill="url(#${id}s)"/><rect width="${W}" height="${H}" fill="url(#${id}v)"/>
      <path d="M0 ${hz}H${W}" stroke="#fff" stroke-opacity=".35"/>
      ${arcs}${curve}${dim}${wxG}${marks}${rsG}${fG}${ax}${head}</g></svg>`;
  };
  draw();if(skyRO){box._skyW=box.clientWidth;box._skyDraw=draw;skyRO.observe(box)}
}
/* En gemensam ResizeObserver för alla paneler (förut en per ruta, som aldrig släpptes) */
const skyRO=window.ResizeObserver?new ResizeObserver(es=>{for(const e of es){const b=e.target;
  if(!b.isConnected){skyRO.unobserve(b);continue}if(b._skyDraw&&b.clientWidth!==b._skyW){b._skyW=b.clientWidth;b._skyDraw()}}}):null;
/* Väderrutorna i passlistan ritas först när kortet närmar sig skärmen. Att rita alla direkt
   (solens och månens banor för varje pass) gjorde att flikbyten tog flera sekunder i mobilen. */
const sparkIO=window.IntersectionObserver?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){sparkIO.unobserve(e.target);
  const p=passes.find(x=>x.id===e.target.dataset.spark);if(p&&e.target.isConnected)drawSpark(e.target,p)}},{rootMargin:'600px 0px'}):null;
function lazySpark(box){const p=passes.find(x=>x.id===box.dataset.spark);if(!p)return;if(sparkIO)sparkIO.observe(box);else drawSpark(box,p)}
function drawSpark(box,p){
  const m=SPARK[prefs.spark]?prefs.spark:'pressure',def=SPARK[m];
  const s=p.weather&&p.weather.series;
  if(!s){box.innerHTML='';return}
  if(!sparkHas(p,m)){box.innerHTML=`<p class="sub sparkmiss">${esc(def.name)} hämtas…</p>`;wxBackfill(p,box);return}
  /* vädret hämtades för andra tider eller en annan plats (t.ex. tider ifyllda i Pass utan tider), eller ligger en timme fel (wxOldDst): hämta om i bakgrunden */
  if(p.lat!=null&&(p.weather.key&&p.weather.key!==wxKey(p)||wxOldDst(p)))wxBackfill(p,box);
  skyChart(box,p,{key:m});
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
    catch{const b=document.querySelector(`[data-spark="${CSS.escape(id)}"]`);if(b&&!(p.weather&&p.weather.series))b.innerHTML=''}
    await sleep(250);
  }
  wxQrun=false;autoSync();
}
