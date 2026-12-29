/* Metedagboken – Mäskning och kampanjer, passvyn och passformuläret.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- sparade blandningar, snabb mäskning, kampanjer och analys ---------- */
const MIX_ID='settings-mixes';
const getMixes=()=>(all.find(x=>x.id===MIX_ID&&!x.deleted)||{mixes:[]}).mixes||[];
async function saveMixes(mixes){const rec={id:MIX_ID,kind:'settings',mixes,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==MIX_ID).concat(rec);refresh();autoSync()}
const itemsCopy=items=>(items||[]).filter(i=>i.bait||i.amount!=null).map(i=>({id:uid(),bait:i.bait||'',amount:i.amount??null,unit:i.unit||'kg'}));
const kgOf=items=>(items||[]).reduce((t,i)=>t+(i.amount==null?0:i.unit==='kg'?i.amount:i.unit==='g'?i.amount/1000:0),0);
const sameSpot=(a,b)=>!a.spot||!b.spot||normS(a.spot)===normS(b.spot);
function itemRowsHtml(items){return items.map(it=>`<div class="qrow" data-qid="${esc(it.id)}"><input data-k="bait" list="baitList" value="${esc(it.bait||'')}" placeholder="Bete" aria-label="Bete"><input data-k="amount" inputmode="decimal" value="${it.amount??''}" placeholder="Mängd" aria-label="Mängd"><select data-k="unit" aria-label="Enhet">${UNITS.map(u=>`<option${u===it.unit?' selected':''}>${u}</option>`).join('')}</select><button type="button" class="btn small" data-qrm aria-label="Ta bort">✕</button></div>`).join('')}
function readItemRows(root,items){root.querySelectorAll('.qrow').forEach(r=>{const it=items.find(x=>x.id===r.dataset.qid);if(!it)return;it.bait=r.querySelector('[data-k=bait]').value.trim();it.amount=num(r.querySelector('[data-k=amount]').value);it.unit=r.querySelector('[data-k=unit]').value})}
function fillBaitList(){$('#baitList').innerHTML=baitNames().map(b=>`<option>${esc(b)}</option>`).join('')}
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
  const nT=p=>(p.catches||[]).filter(x=>isTarget(x,c.target)).reduce((s,x)=>s+cnt(x),0);   // bara målarten om kampanjen har en
  const inC=ps.filter(p=>p.date>=c.start&&p.date<=addDays(c.end,3));
  const out=ps.filter(p=>!inC.includes(p));
  const fpp=L=>L.length?L.reduce((t,p)=>t+nT(p),0)/L.length:null;
  return {n:inC.length,fish:inC.reduce((t,p)=>t+nT(p),0),regs:inC.reduce((t,p)=>t+(p.catches||[]).filter(x=>isTarget(x,c.target)&&isRegga(x)).length,0),fpp:fpp(inC),fppOther:fpp(out),nOther:out.length};
}
function openCampEdit(c){
  const d=$('#mqDlg');const isNew=!c;
  const st=c?structuredClone(c):{id:uid(),kind:'campaign',name:'',water:ui.mWater||'',spot:'',start:todayStr(),end:addDays(todayStr(),10),every:2,items:[{id:uid(),bait:'',amount:null,unit:'kg'}]};
  {const sl=$('#speciesList');if(sl&&!sl.options.length)sl.innerHTML=[...new Set([...SPECIES,...speciesList()])].map(s=>`<option>${esc(s)}</option>`).join('')}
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
        <label>Mäska var<select id="cEvery">${[1,2,3,4,5,7].map(n=>`<option value="${n}"${n===st.every?' selected':''}>${n===1?'dag':n+':e dag'}</option>`).join('')}</select></label>
        <label>Målart (valfritt)<input id="cTarget" list="speciesList" value="${esc(st.target||'')}" placeholder="t.ex. Karp"></label></div>
      <h3 class="wsub">Per tillfälle</h3>${mixChips()}
      <div id="cItems">${itemRowsHtml(st.items)}</div><button type="button" class="btn small" id="cAdd">+ Bete</button>
      <p class="sub" id="cSum"></p>
      <div class="row wbtns">${isNew?'':'<button type="button" class="btn" id="cDel">Ta bort kampanj</button>'}<button type="button" class="btn" id="cCancel">Avbryt</button><button type="button" class="btn primary" id="cSave">Spara</button></div>`;
    const rd=()=>{st.name=$('#cName').value.trim();st.water=$('#cWater').value.trim();st.spot=$('#cSpot').value.trim();st.target=targetList($('#cTarget').value).join(', ');st.start=$('#cStart').value;st.end=$('#cEnd').value;st.every=+$('#cEvery').value;readItemRows($('#cItems'),st.items)};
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
      <div class="camptop"><div><b>${esc(c.name)}</b><br><span class="sub">${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${esc(c.start)} – passet ${esc(c.end)} · var ${c.every===1?'dag':c.every+':e dag'}${c.target?' · målart '+esc(c.target.toLowerCase()):''}</span></div>
        ${s.dueNow?'<span class="duetag">Att mäska idag</span>':s.phase==='kommande'?`<span class="sub">Startar ${esc(when(c.start))}</span>`:s.next?`<span class="sub">Nästa: ${esc(when(s.next))}</span>`:''}</div>
      <div class="cprog"><span style="width:${Math.round(Math.min(1,s.done.length/Math.max(1,s.plan.length))*100)}%"></span></div>
      <div class="sub">${s.done.length} av ${s.plan.length} tillfällen gjorda${s.kg?` · ${fmt(s.kg,1)} kg hittills`:''}${(c.items||[]).length?` · per gång: ${c.items.map(itemTxt).join(', ')}`:''}</div>
      <div class="row" style="margin-top:8px"><button type="button" class="btn small${s.dueNow?' primary':''}" data-cnow="${esc(c.id)}">Mäska nu</button><button type="button" class="btn small" data-cedit="${esc(c.id)}">Ändra</button></div></div>`}).join('')}
    ${!act.length?'<p class="sub" style="margin:4px 0 10px">Planera mäskningen inför ett pass: hur ofta och hur mycket. Appen visar när det är dags och räknar ihop allt.</p>':''}
    ${old.length?`<details class="campold"><summary>Avslutade kampanjer (${old.length})</summary>${old.map(({c,s})=>{const r=campResult(c);return `<div class="campcard old"><b>${esc(c.name)}</b> <span class="sub">${esc(c.water)}${c.spot?' · '+esc(c.spot):''} · ${esc(c.start)} – ${esc(c.end)}${c.target?' · målart '+esc(c.target.toLowerCase()):''}</span>
      <div class="sub">${s.done.length} mäskningar${s.kg?`, ${fmt(s.kg,1)} kg`:''} · ${r.n} pass under och direkt efter, ${r.fish} ${targetList(c.target).length?esc(targetList(c.target).join(' och ').toLowerCase()):r.fish===1?'fisk':'fiskar'}${r.regs?`, ${r.regs} reggor`:''}${r.fpp!=null&&r.fppOther!=null&&r.nOther>=3?` · ${fmt(r.fpp,1)} ${c.target?'':'fiskar '}per pass mot ${fmt(r.fppOther,1)} annars`:''}</div>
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
  sh.querySelectorAll('.gallery img').forEach((im,i)=>im.onclick=()=>openPhotoBox([...m.photos],i,{noRot:true,noCover:true}));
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
  $('#baitList').innerHTML=baitNames().map(b=>`<option>${esc(b)}</option>`).join('');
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
  $('#eGeo').onclick=()=>gpsPos().then(g=>setPos(g.lat,g.lon,true),e=>toast(e.message));
  $('#eSearch').onclick=geoSearch;$('#e_search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();geoSearch()}};
  ['e_lat','e_lon'].forEach(i=>$('#'+i).onchange=()=>{const a=num($('#e_lat').value),b=num($('#e_lon').value);if(a!=null&&b!=null)setPos(a,b,true)});
  $('#eAddItem').onclick=()=>{maskCollect();const lastU=p.items[p.items.length-1]?.unit||'kg';p.items.push({id:uid(),bait:'',amount:null,unit:lastU});renderItems();const r=document.querySelectorAll('.itemrow');r[r.length-1]?.querySelector('input')?.focus()};
  $('#ePhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';$('#gpStatus').textContent='Läser in bilder…';
    for(const f of files){const info=await exifInfo(f);if(info)E.hints.push(info);await addBlob(await shrink(f),info)}
    $('#gpStatus').textContent=`${files.length} bild${files.length>1?'er':''} tillagd${files.length>1?'a':''}.`;renderPhotos();showHint()};
  $('#eGPhotos').onclick=pickGooglePhotos;
  if(!isNew)$('#eDel').onclick=async()=>{const b=$('#eDel');if(b.dataset.sure){await removePass(p.id);closeSheets();navReturn(p.id,render);toast('Mäskningen togs bort');autoSync()}else{b.dataset.sure=1;b.textContent='Tryck igen för att ta bort'}};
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
  p.updatedAt=new Date().toISOString();p.createdAt=p.createdAt||p.updatedAt;
  await put('passes',p);   // före raderingen, så att bilderna finns kvar om det inte går att spara
  if(old)for(const id of photoIds(old))if(!used.has(id))await del('photos',id);
  all=all.filter(x=>x.id!==p.id).concat(p);refresh();
  ui.mWater=ui.mWater&&ui.mWater!==p.water?'':ui.mWater;
  if(E.fmSkip){fmDoSkip(E.fmSkip);E.fmSkip.done=true}
  closeSheets();navReturn(p.id,()=>setTab('mask'));toast('Mäskningen sparades');autoSync();
}

/* ---------- detail view ---------- */
function openView(id,back,hl){
  navPush({t:'view',id,hl:hl||null});
  const p=passes.find(x=>x.id===id);if(!p)return;
  const sh=$('#viewSheet');const w=p.weather;const d=new Date(p.date+'T12:00:00');
  const cs=p.catches||[];const allPhotos=coverIds(p);
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button><button class="btn" id="vEdit">Redigera</button></div></div>
  <div class="wrap">
    <h2 style="font-size:clamp(32px,5vw,44px);margin-top:18px">${esc(p.water||'Okänt vatten')}${passSpots(p).length?` <span style="font-weight:600;color:var(--mute)">· ${esc(spotsTxt(p))}</span>`:''}</h2>
    ${(p.moves||[]).some(m=>m.spot)?`<p class="sub mvview">📍 ${esc(p.spot||'Utan swim')}${p.start?' från '+esc(p.start):''}${p.moves.filter(m=>m.spot).map(m=>` → ${esc(m.spot)}${m.time?' från '+(m.date&&m.date!==p.date?esc(dayLbl(m.date))+' ':'')+esc(m.time):''}`).join('')}</p>`:''}
    <p class="meta" style="font-size:16px">${d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${p.start?' · '+esc(p.start)+(p.end?'–'+esc(p.end):''):''}${p.dateEnd&&p.dateEnd>p.date?' till '+new Date(p.dateEnd+'T12:00:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'}):''}${p.target?' · Mål: '+esc(p.target):''}${p.method?' · '+esc(p.method):''}${p.company?' · Med '+esc(p.company):''}${p.lat!=null?` · <a href="https://www.openstreetmap.org/?mlat=${+p.lat}&mlon=${+p.lon}#map=14/${+p.lat}/${+p.lon}" target="_blank" rel="noopener">karta</a>`:''}</p>
    <div class="two">
      <div>
        <h3 style="font-size:24px">Fångst</h3>
        ${cs.length?`<div class="scroll"><table><thead><tr><th>Art</th><th>Längd</th><th>Vikt</th>${cs.some(c=>c.girth!=null)?'<th>Omkrets</th>':''}<th>Tid</th><th>Bete</th>${cs.some(c=>c.wraps!=null||c.pos)?'<th>Plats</th>':''}</tr></thead><tbody>${cs.map(c=>`<tr data-cid="${esc(c.id)}"><td><b>${esc(c.species||'Okänd')}</b>${pbTags(c)}${sfrTag(c)}${sfrCandidate(c)?`<button type="button" class="btn small sfrbtn" data-sfr="${esc(c.id)}">${c.sfr&&c.sfr.sent?'Storfiskanmälan':c.sfr&&c.sfr.skip?'Ska inte anmälas':'🏆 Anmäl till Storfiskregistret'}</button>`:''}${passSpots(p).length>1&&spotOf(p,c)?`<div class="sub">📍 ${esc(spotOf(p,c))}</div>`:''}${c.angler?`<div class="sub">Fångad av ${esc(c.angler)}</div>`:''}${cTags(c).length?`<div class="ctags">${tagChips(c)}</div>`:''}${c.rod&&rodName(p,c.rod)?`<div class="sub">🎣 ${esc(rodName(p,c.rod))}${c.rig?' · '+esc(c.rig):''}</div>`:''}${c.indiv?`<button type="button" class="ivtag" data-ivtag="${esc(c.indiv)}">🐟 ${esc(indivName(c.indiv))}</button>`:''}${c.notes?`<div class="sub">${esc(c.notes)}</div>`:''}${c.species?`<button type="button" class="btn small cshare" data-cshare="${esc(c.id)}">📤 Dela som bild</button>`:''}</td><td class="n">${c.length!=null?fmt(c.length)+' cm':'–'}</td><td class="n">${c.weight!=null?fmt(c.weight,3)+' kg':'–'}</td>${cs.some(c=>c.girth!=null)?`<td class="n">${c.girth!=null?fmt(c.girth)+' cm':'–'}</td>`:''}<td class="n">${c.date&&passDays(p).length>1?esc(dayLbl(c.date))+(c.time?'<br>':''):''}${esc(c.time||'')}</td><td>${esc(c.bait||'')}</td>${cs.some(c=>c.wraps!=null||c.pos)?`<td><div class="mkcell">${c.mark?markThumb(findMark(p.water,p.spot,c.mark)):''}<span>${wrapTxt(c)}${c.pos?`${c.wraps!=null?'<br>':''}<span class="sub">📍 ${esc(posInfo(c.pos,p.water,p.spot)||posTxt(c.pos))}</span>`:''}</span></div></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<p class="sub">Blankpass – inga fångster registrerade.</p>'}
        ${p.flow?`<p class="sub" style="margin-top:12px">🌊 Vattenföring passdagen: ${esc(flowTxt(p.flow))}${p.flow.stationName||winfo(p.water)?' · SMHI '+esc(p.flow.stationName||winfo(p.water).stationName):''}</p>`:''}
        ${p.sea?`<p class="sub" style="margin-top:${p.flow?4:12}px">🌊 Under passet: ${esc(seaTxt(p.sea))}${p.sea.lmin!=null&&p.sea.lmax-p.sea.lmin>=3?` (${cmS(p.sea.lmin)} till ${cmS(p.sea.lmax)})`:''} · SMHI ${esc(p.sea.stationName||p.sea.tName||'')}</p>`:''}
        ${rodsViewHtml(p)}
        ${sparHtml(p)}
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
  sh.querySelectorAll('.gallery img').forEach((im,i)=>im.onclick=()=>openPhotoBox([...allPhotos],i,{noRot:true,noCover:true}));
  hydrateImgs(sh);
  const ch=sh.querySelector('.chart');if(ch)drawChart(ch,p);
  if(hl){const row=sh.querySelector(`tr[data-cid="${CSS.escape(hl)}"]`);if(row){row.classList.add('hlrow');setTimeout(()=>row.scrollIntoView({block:'center'}),50)}
    const c=cs.find(x=>x.id===hl),ph=c&&cPhotos(c);if(ph&&ph.length){const g=sh.querySelector('.gallery');if(g){const imgs=[...g.querySelectorAll('img')];const i=imgs.find(im=>im.dataset.photo===ph[0]);if(i)i.classList.add('hlimg')}}}
  bindAudio($('#viewSheet'),p);
  {const b=sh.querySelector('[data-spar]');if(b)b.onclick=()=>openSpar(p)}
  document.querySelectorAll('#viewSheet [data-cshare]').forEach(b=>b.onclick=e=>{e.stopPropagation();openCatchCard(p.id,b.dataset.cshare)});
  document.querySelectorAll('#viewSheet [data-sfr]').forEach(b=>b.onclick=e=>{e.stopPropagation();openSfr(p.id,b.dataset.sfr,()=>{const c=(p.catches||[]).find(x=>x.id===b.dataset.sfr);const td=b.closest('td');td.querySelector('.sfrok')?.remove();if(c&&c.sfr&&c.sfr.sent)b.insertAdjacentHTML('beforebegin',sfrTag(c));b.textContent=c&&c.sfr&&c.sfr.sent?'Storfiskanmälan':c&&c.sfr&&c.sfr.skip?'Ska inte anmälas':'🏆 Anmäl till Storfiskregistret'})});
  document.querySelectorAll('#viewSheet [data-ivtag]').forEach(b=>b.onclick=e=>{e.stopPropagation();openIndView(b.dataset.ivtag)});
  {const q=passes.find(x=>x.id===id);if(q&&!q.pbOnly&&!stationFor(q.water)&&q.mode!=='kust'&&waterType(q.water)!=='kust'&&navigator.onLine!==false)flowHint(q).then(h=>{const el=$('#flowHint');if(h&&el&&sh.dataset.pv===id){el.innerHTML=h;el.querySelector('button').onclick=()=>{closeSheets();openWaterView(q.water);setTimeout(()=>{const b=$('#wvFlowLink');if(b){b.scrollIntoView({block:'center'});b.click()}},300)}}}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&!q.pbOnly&&!seaFor(q.water,q.spot)&&navigator.onLine!==false)seaHint(q).then(h=>{const el=$('#seaHint');if(h&&el&&sh.dataset.pv===id){el.innerHTML=h;el.querySelector('button').onclick=()=>{closeSheets();openWaterView(q.water);setTimeout(()=>{const b=$('#wvSeaLink');if(b){b.scrollIntoView({block:'center'});b.click()}},300)}}}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&!q.sea&&!q.pbOnly&&seaFor(q.water,q.spot)&&navigator.onLine!==false)fillPassSea(q.water).then(n=>{const r=passes.find(x=>x.id===id);if(n&&r&&r.sea&&!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&(!q.flow||!q.flow.pre)&&!q.pbOnly&&stationFor(q.water,q.spot)&&navigator.onLine!==false)fillPassFlow(q.water).then(n=>{const r=passes.find(x=>x.id===id);if(n&&r&&r.flow&&!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{})}
  {const q=passes.find(x=>x.id===id);if(q&&q.weather&&(!q.weather.pre||wxOldDst(q))&&q.lat!=null&&navigator.onLine!==false&&!q.sample)fetchWeather(q).then(async w=>{q.weather=w;q.updatedAt=new Date().toISOString();await put('passes',q);autoSync();if(!$('#viewSheet').hidden&&$('#viewSheet').dataset.pv===id)openView(id,back,hl)}).catch(()=>{const e=$('#preLoading');if(e)e.remove()})}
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
  ${w.series?`<div class="chart sky"></div><div class="leg"><span><i style="background:#ffd84a"></i>Lufttryck (grå i mörker)</span><span><i style="background:repeating-linear-gradient(90deg,#ff8a3d 0 5px,transparent 5px 8px)"></i>Temperatur</span><span><i style="background:#ffd84a;height:2px"></i>Solen</span><span><i style="background:repeating-linear-gradient(90deg,#b9c4d2 0 3px,transparent 3px 6px)"></i>Månen</span><span><i style="background:#ff8a3d;height:10px;width:10px;border-radius:50%"></i>Fisk</span><span><i style="height:8px;width:8px;border-radius:50%;border:2px solid #8794a6"></i>Tappad</span></div>`:''}
  <p class="sub" style="margin:8px 0 0">${w.series&&w.series.approx?'Tid saknas: '+(p.dateEnd&&p.dateEnd>p.date?'räknat 16:00 första dagen till 10:00 sista':'räknat 08–16')+'. ':''}${esc(w.source||'')}${w.fetchedAt?' · hämtat '+esc(w.fetchedAt.slice(0,10)):''}</p></div>`;
}
/* Passvyns diagram: samma himmelspanel som passkortet, större och med temperaturen som streckad kurva */
function drawChart(box,p){skyChart(box,p,{key:'pressure',big:true})}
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
  $('#eGeo').onclick=()=>gpsPos().then(g=>setPos(g.lat,g.lon,true),e=>toast(e.message));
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
  if(!isNew)$('#eDel').onclick=async()=>{const b=$('#eDel');if(b.dataset.sure){await removePass(p.id);closeSheets();navReturn(p.id,render);toast('Passet togs bort');autoSync()}else{b.dataset.sure=1;b.textContent='Tryck igen för att ta bort'}};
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
    const ti=r.querySelector('[data-tagin]');if(ti)takeTagInput(c,ti);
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
/* Pass utan tider: start- eller sluttid saknas, så timmar och fisk per 10 h inte kan räknas.
   Ledtrådar (klockslag på fiskar, händelser och bilder) visas, men tiderna fylls bara i när man själv trycker
   och sparas när man trycker Spara. Inget gissas. "Vet inte" sparas per enhet i fd_ntskip. */
const ntSkip=()=>{try{return new Set(JSON.parse(ls.get('fd_ntskip')||'[]'))}catch{return new Set()}};
function noTimeItems(yr){const sk=ntSkip();
  return passes.filter(p=>!p.sample&&!p.pbOnly&&!p.live&&p.date&&(!p.start||!p.end)&&!sk.has(p.id)&&(!yr||p.date.startsWith(String(yr))||(p.dateEnd||'').startsWith(String(yr))))
    .sort((a,b)=>b.date.localeCompare(a.date))}
function ntClues(p){const L=[],add=(d,t,s)=>{if(d&&/^\d\d:\d\d/.test(t||''))L.push({d,t:t.slice(0,5),s})};
  for(const c of p.catches||[])add(catchDate(c,p),c.time,c.species?baseName(c.species).toLowerCase():'fisk');
  for(const e of p.events||[])add(e.date||p.date,e.time,'händelse');
  for(const v of Object.values(p.phInfo||{})){const m=/^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)/.exec(v&&v.date||'');if(m)add(m[1],m[2],'bild')}
  L.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));
  const first=L.find(x=>x.d===p.date)||null,last=[...L].reverse().find(x=>x.d===(p.dateEnd||p.date))||null;
  return {L,first,last}}
/* Förslag från dina egna pass med tider: medianen av start och slut i samma vatten och samma sorts pass
   (dagpass eller över natten), avrundat till kvarten. Minst 3 pass, annars alla vatten. Sparas bara när man godkänner. */
const ntNights=p=>p.dateEnd&&p.dateEnd>p.date?Math.round((new Date(p.dateEnd+'T12:00:00')-new Date(p.date+'T12:00:00'))/864e5):0;
function ntUsual(p){const over=ntNights(p)>0,typ=q=>ntNights(q)>0===over;
  const base=passes.filter(q=>q!==p&&!q.sample&&!q.pbOnly&&!q.live&&q.start&&q.end&&typ(q));
  let L=base.filter(q=>normS(q.water)===normS(p.water)),where=p.water||'';if(L.length<3){L=base;where=''}
  if(L.length<3)return null;
  const med=a=>{a=a.slice().sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
  const q15=m=>{m=Math.round(m/15)*15%1440;return pad2(Math.floor(m/60))+':'+pad2(m%60)};
  const st=q15(med(L.map(q=>hm(q.start)))),en=q15(med(L.map(q=>hm(q.end))));
  const C=ntClues(p),start=p.start||st,end=p.end||en;
  const warn=[!p.start&&C.first&&hm(C.first.t)<hm(st)?`${C.first.s} kl ${C.first.t} är före ${st}`:'',!p.end&&C.last&&hm(C.last.t)>hm(en)&&(over||hm(en)>hm(start))?`${C.last.s} kl ${C.last.t} är efter ${en}`:''].filter(Boolean);
  return {start,end,n:L.length,where,over,warn}}
function openNoTimes(yr,done){const d=$('#wiDlg');wiState=null;
  const draw=()=>{const L=noTimeItems(yr);
    $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Pass utan tider${yr?' '+esc(String(yr)):''}</h2>
      <p class="sub">Timmar vid vattnet och fisk per 10 h kan bara räknas på pass med både start- och sluttid. Klockslagen på fiskar, händelser och bilder visas som ledtrådar: passet började senast vid första och slutade tidigast vid sista. Knapparna fyller bara i fältet, och inget sparas förrän du trycker Spara. Har du minst 3 pass med tider får du också ett förslag från dina vanliga tider som du kan godkänna direkt.</p>
      ${L.length?L.slice(0,60).map(p=>{const C=ntClues(p),fl=C.L.length?`Klockslag i passet: ${C.L.length>1?`${esc(C.L[0].t)}${C.L[0].d!==C.L[C.L.length-1].d?' ('+esc(shortDate(C.L[0].d))+')':''} till ${esc(C.L[C.L.length-1].t)}${C.L[0].d!==C.L[C.L.length-1].d?' ('+esc(shortDate(C.L[C.L.length-1].d))+')':''}`:esc(C.L[0].t)} (${[...new Set(C.L.map(x=>x.s))].slice(0,3).map(esc).join(', ')})`:'Inga klockslag i passet.';
        const U=ntUsual(p);
        return `<div class="chkrow ntrow" data-ntid="${esc(p.id)}"><div><b>${esc(shortDate(p.date))}${p.dateEnd&&p.dateEnd>p.date?' – '+esc(shortDate(p.dateEnd)):''} · ${esc(p.water||'')}${p.spot?' · '+esc(p.spot):''}</b>
          <p class="sub">${fl}</p>
          ${U?`<div class="ntsug${U.warn.length?' warn':''}"><span>Dina vanliga tider${U.where?' i '+esc(U.where):''} (${U.over?'över natten':'dagpass'}, ${U.n} pass): <b>${esc(U.start)}–${esc(U.end)}</b>${U.warn.length?`<br><span class="sub">Obs: ${U.warn.map(esc).join(', ')}.</span>`:''}</span><button type="button" class="btn small primary" data-ntok data-s="${esc(U.start)}" data-e="${esc(U.end)}">Godkänn</button></div>`:''}
          <div class="row nttimes"><label>Start<input type="time" data-nt="start" value="${esc(p.start||'')}"></label><label>Slut<input type="time" data-nt="end" value="${esc(p.end||'')}"></label>
          ${!p.start&&C.first?`<button type="button" class="btn small" data-ntfill="start" data-v="${esc(C.first.t)}">Start ${esc(C.first.t)}</button>`:''}${!p.end&&C.last?`<button type="button" class="btn small" data-ntfill="end" data-v="${esc(C.last.t)}">Slut ${esc(C.last.t)}</button>`:''}</div></div>
          <div class="row"><button type="button" class="btn small" data-ntskip>Vet inte</button><button type="button" class="btn small primary" data-ntsave>Spara</button></div></div>`}).join('')+(L.length>60?`<p class="sub">Visar 60 av ${L.length}. Spara några så visas fler.</p>`:'')
        :'<p>Alla pass har start- och sluttid.</p>'}
      <div class="row wbtns">${L.some(p=>{const U=ntUsual(p);return U&&!U.warn.length})?`<button type="button" class="btn primary" id="ntAll">Godkänn alla förslag utan Obs (${L.filter(p=>{const U=ntUsual(p);return U&&!U.warn.length}).length})</button>`:''}<button type="button" class="btn" id="ntClose">Stäng</button></div>`;
    $('#ntClose').onclick=()=>{d.close();render();if(done)done()};
    const na=$('#ntAll');if(na)na.onclick=async()=>{let n=0;for(const p of L){const U=ntUsual(p);if(!U||U.warn.length)continue;const rec=all.find(x=>x.id===p.id);if(!rec)continue;rec.start=rec.start||U.start;rec.end=rec.end||U.end;rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);n++}
      refresh();autoSync();draw();toast(n===1?'Tiderna sparade på 1 pass':`Tiderna sparade på ${n} pass`)};
    d.querySelectorAll('.ntrow').forEach(r=>{const p=passes.find(x=>x.id===r.dataset.ntid),s=r.querySelector('[data-nt=start]'),e=r.querySelector('[data-nt=end]');
      r.querySelectorAll('[data-ntfill]').forEach(f=>f.onclick=()=>{const i=f.dataset.ntfill==='start'?s:e;i.value=f.dataset.v;i.focus()});
      const ok=r.querySelector('[data-ntok]');if(ok)ok.onclick=async()=>{const rec=all.find(x=>x.id===p.id);if(!rec)return;rec.start=rec.start||ok.dataset.s;rec.end=rec.end||ok.dataset.e;await saveRec(rec);draw();toast('Tiderna sparade')};
      r.querySelector('[data-ntskip]').onclick=()=>{const k=ntSkip();k.add(p.id);ls.set('fd_ntskip',JSON.stringify([...k]));draw()};
      r.querySelector('[data-ntsave]').onclick=async()=>{const rec=all.find(x=>x.id===p.id);if(!rec)return;rec.start=s.value;rec.end=e.value;await saveRec(rec);draw();toast(s.value&&e.value?'Tiderna sparade':'Sparat. En tid saknas fortfarande.')}});
  };
  draw();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}}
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
    ${multi?`<label class="dg">Dag<select data-k="cdate"${c.date?'':' class="miss"'}><option value="">Okänd dag</option>${days.map(d=>`<option value="${d}"${d===c.date?' selected':''}>${dayLbl(d)}</option>`).join('')}${c.date&&!days.includes(c.date)?`<option value="${esc(c.date)}" selected>${esc(dayLbl(c.date))} (utanför passet)</option>`:''}</select></label>`:''}
    <label class="tm">Tid<input data-k="time" type="time" value="${esc(c.time)}"></label>
    <label class="bt">Bete<span class="clrw"><input data-k="bait" list="baitAll" value="${esc(c.bait)}" placeholder=" "><button type="button" class="clr" data-clr aria-label="Rensa bete">✕</button></span></label>
    <button type="button" class="btn small" data-rm aria-label="Ta bort fisk">✕</button>
    <p class="wwarn" data-ww role="status"${weightWarn(c.species,c.weight,c.length)?'':' hidden'}>⚠️ ${esc(weightWarn(c.species,c.weight,c.length))}</p>
    <div class="rodrow${CA(!c.rod&&!c.angler&&formSpots().length<2)}">${spotSel(c,'data-k="spot"')}${(E.p.rods||[]).length?`<label>Spö<select data-k="rod"><option value="">Inget spö</option>${E.p.rods.map(r=>`<option value="${esc(r.id)}"${c.rod===r.id?' selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`:''}<label>Fångstman<input data-k="angler" list="peopleList" value="${esc(c.angler||'')}" placeholder="Du själv"></label>${c.rig?`<span class="sub">Rigg: ${esc(c.rig)}</span>`:''}</div>
    <div class="wraprow ft-wr${CA(c.wraps==null&&!c.mark)}"><label>Wraps<input data-k="wraps" inputmode="decimal" value="${c.wraps??''}" placeholder="t.ex. 14"></label><span class="wrapm" data-wm>${c.wraps!=null?'≈ '+fmt(wrapM(c),0)+' m':''}</span><label class="mk">Riktmärke<input data-k="mark" list="markList" value="${esc(c.mark||'')}" placeholder="t.ex. vänstra eken"></label><span class="mkslot" data-mkslot></span></div>
    <div class="posline${CA(!c.pos&&!gpsMode(E.p))}"><button type="button" class="btn small${c.pos?' on':''}" data-cpos>📍 ${c.pos?'Plats satt':'Plats för betet'}</button><button type="button" class="btn small ft-gps" data-cgps>📍 Min position nu</button><span class="sub" data-posinfo>${c.pos?esc(posInfo(c.pos,(E&&E.p.water)||'',(E&&E.p.spot)||'')+posAcc(c.pos)):'Med bait boat eller GPS i stället för wraps'}</span></div>
    <div class="tagrow${CA(!cTags(c).length)}"><span class="sub">Etiketter</span>${tagBox(c)}</div>
    <div class="indrow${CA(!c.indiv)}"><span class="sub">Individ</span><button type="button" class="btn small${c.indiv?' on':''}" data-indpick>${c.indiv?'🐟 '+esc(indivName(c.indiv)):'Koppla till individ…'}</button>${c.indiv?`<button type="button" class="btn small ghost" data-indview="${esc(c.indiv)}">Visa</button>`:''}</div>
    <div class="opts">
      <button type="button" class="btn small ghost cmore" data-cmore>Mer…</button>
      <input data-k="notes" class="x${CA(!c.notes)}" placeholder="Notering (valfritt)" value="${esc(c.notes||'')}" style="flex:1 1 180px;width:auto;padding:6px 8px">
      <label class="btn small">${cPhotos(c).length?'Fler bilder':'Bilder på fisken'}<input type="file" accept="image/*" multiple data-photo-in hidden></label>
      ${cPhotos(c).map(id=>`<span class="cph"><img data-photo="${esc(id)}" alt=""><button type="button" data-cph="${esc(id)}" aria-label="Ta bort bild">✕</button><button type="button" class="side" data-side="${esc(id)}" title="Vilken sida av fisken syns? Tryck för att växla.">${SIDE_LBL[(c.sides||{})[id]||'']}</button><button type="button" class="fbx${(c.boxes||{})[id]?' on':''}" data-fbox="${esc(id)}" title="Ruta runt fisken, för Sök återfångster" aria-label="Ruta runt fisken">▭</button></span>`).join('')}
    </div></div>`).join(''):'<p class="sub" style="margin:0">Ingen fisk ännu – sparas som blankpass.</p>';
  {const w=($('#e_water')?.value||E.p.water||'').trim(),sp=($('#e_spot')?.value||E.p.spot||'').trim(),cnt=new Map();
   for(const p of passes)if(normS(p.water)===normS(w))for(const c of p.catches||[])if(c.mark)cnt.set(c.mark,(cnt.get(c.mark)||0)+(normS(p.spot)===normS(sp)?10:1));
   $('#markList').innerHTML=[...cnt.entries()].sort((a,b)=>b[1]-a[1]).map(([m])=>`<option value="${esc(m)}">`).join('')}
  const slot=r=>{const s=r.querySelector('[data-mkslot]'),n=r.querySelector('[data-k=mark]').value.trim(),w=($('#e_water')?.value||'').trim(),sp=($('#e_spot')?.value||'').trim(),m=findMark(w,sp,n);
    s.innerHTML=m&&m.photos?`${markThumb(m)}<button type="button" class="btn small" data-mkcam>Ändra bild</button>`:`<button type="button" class="btn small" data-mkcam${n?'':' disabled title="Skriv riktmärkets namn först"'}>📷 Bild på riktmärket</button>`;
    hydrateImgs(s);bindMarkThumbs(s);s.querySelector('[data-mkcam]').onclick=()=>{const nn=r.querySelector('[data-k=mark]').value.trim();if(!nn){toast('Skriv riktmärkets namn först');return}openMark(w,sp,nn,()=>slot(r))}};
  el.querySelectorAll('.catchrow').forEach(r=>{const i=r.querySelector('[data-k=mark]');if(!i)return;slot(r);i.addEventListener('input',()=>slot(r))});
  el.querySelectorAll('[data-fbox]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id),id=b.dataset.fbox;
    openFishBox([{p:{...E.p,water:($('#e_water')?.value||E.p.water||'')},c,id,side:(c.sides||{})[id]||'',box:(c.boxes||{})[id]||null}],0,n=>{if(n){renderCatches();draftSoon()}},{form:true})});
  el.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);c.sides=c.sides||{};const id=b.dataset.side,n={'':'V','V':'H','H':''}[c.sides[id]||''];if(n)c.sides[id]=n;else delete c.sides[id];renderCatches()});
  el.querySelectorAll('[data-cpos]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);
    openPos(c,{...E.p,water:($('#e_water')?.value||E.p.water||'').trim(),spot:($('#e_spot')?.value||E.p.spot||'').trim()},pos=>{if(pos)c.pos=pos;else delete c.pos;renderCatches()})});
  el.querySelectorAll('[data-k=cdate]').forEach(s=>s.addEventListener('change',()=>s.classList.toggle('miss',!s.value)));
  el.querySelectorAll('[data-k=rod]').forEach(sel=>sel.onchange=()=>{collect();const c=E.p.catches.find(x=>x.id===sel.closest('.catchrow').dataset.id);if(c.rod)fillFromRod(c,E.p);renderCatches()});
  el.querySelectorAll('[data-cmore]').forEach(b=>b.onclick=()=>{const r=b.closest('.catchrow');r.classList.add('more');E.cMore&&E.cMore.add(r.dataset.id)});
  el.querySelectorAll('[data-cgps]').forEach(b=>b.onclick=async()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);b.textContent='Hämtar…';try{c.pos=await gpsPos();renderCatches()}catch(e){toast(e.message);renderCatches()}});
  el.querySelectorAll('[data-indpick]').forEach(b=>b.onclick=()=>{collect();const c=E.p.catches.find(x=>x.id===b.closest('.catchrow').dataset.id);if(!c.species){toast('Skriv art först');return}
    openIndPick(c,{...E.p,water:($('#e_water')?.value||E.p.water||'').trim(),spot:($('#e_spot')?.value||E.p.spot||'').trim(),date:$('#e_date')?.value||E.p.date},id=>{if(id===undefined)return;if(id)c.indiv=id;else delete c.indiv;renderCatches()})});
  el.querySelectorAll('[data-indview]').forEach(b=>b.onclick=()=>openIndView(b.dataset.indview));
  fillTagList();
  bindTagBoxes(el,box=>E.p.catches.find(x=>x.id===box.closest('.catchrow').dataset.id),(box,focus)=>{collect();const id=box.closest('.catchrow').dataset.id;E.cMore&&E.cMore.add(id);renderCatches();draftSoon();
    if(focus)$(`#catches .catchrow[data-id="${CSS.escape(id)}"] [data-tagin]`)?.focus()});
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
const rotatable=id=>!!E&&E.p.kind!=='wnote'&&E.p.kind!=='swim'&&((E.p.photos||[]).includes(id)||(E.p.catches||[]).some(c=>cPhotos(c).includes(id)));
async function rotateInForm(id){collect();const b=E.newBlobs.get(id)||(await getOne('photos',id))?.blob;if(!b)return null;
  const nb=await rotateBlob(b),nid=uid();E.newBlobs.set(nid,nb);urlCache.set(nid,URL.createObjectURL(nb));
  if(phGet(id))E.p.phInfo[nid]=phGet(id);
  if(E.p.env&&E.p.env[id]!==undefined){E.p.env[nid]=E.p.env[id];delete E.p.env[id]}
  if(E.p.cover===id){E.p.cover=nid;delete E.p.coverCrop}
  E.p.photos=(E.p.photos||[]).map(x=>x===id?nid:x);
  for(const c of E.p.catches||[]){const L=cPhotos(c);if(!L.includes(id))continue;setCPhotos(c,L.map(x=>x===id?nid:x));if(c.sides&&c.sides[id]!=null){c.sides[nid]=c.sides[id];delete c.sides[id]}if(c.boxes)delete c.boxes[id]}
  if(E.p.kind==='mask')renderPhotos();else renderCatches();draftSoon();return nid}
/* Omslag i passformuläret: E.p.cover. Utan valt omslag räknas första bilden. Märks med .iscover i formuläret. */
function formCover(){if(!E||!E.p||['mask','wnote','swim'].includes(E.p.kind))return null;
  return {ok:id=>photoIds(E.p).includes(id),get:()=>coverIds(E.p)[0],set:id=>{collect();if(id!==E.p.cover)delete E.p.coverCrop;if(id)E.p.cover=id;else delete E.p.cover;markCover();draftSoon()},
    crop:()=>E.p.coverCrop,setCrop:(id,c)=>{collect();E.p.cover=id;E.p.coverCrop=c;markCover();draftSoon()}}}
function markCover(){const c=E&&E.p&&!['mask','wnote','swim'].includes(E.p.kind)?coverIds(E.p)[0]:null;
  document.querySelectorAll('#editSheet img[data-photo]').forEach(im=>{const on=im.dataset.photo===c;im.classList.toggle('iscover',on);if(on)im.title='Omslag';else if(im.title==='Omslag')im.removeAttribute('title')})}
/* Beskär omslaget: dra bilden och zooma i en ram, med förhandsvisning i de format omslaget visas i.
   done({x,y,z}) när användaren trycker Klar; Avbryt och bakåt ändrar inget. */
async function openCoverCrop(id,c0,done,parent){
  const c={x:c0?c0.x:.5,y:c0?c0.y:.5,z:c0?c0.z:1},u=await photoURL(id);if(!u)return;
  const box=document.createElement('div');box.className='lbx phbox crbox';box.setAttribute('role','dialog');box.setAttribute('aria-label','Beskär omslaget');
  box.innerHTML=`<div class="lbx-top"><b style="font-size:16px">Beskär omslaget</b><div class="row"><button class="btn small" id="crCancel">Avbryt</button><button class="btn small primary" id="crOk">Klar</button></div></div>
    <div class="crwrap"><div class="crmain" id="crMain"><img alt=""><span class="crgrid"></span></div>
      <label class="crzoom"><span>Zoom</span><input type="range" id="crZoom" min="1" max="4" step="0.01" value="${c.z}" aria-label="Zooma"><button class="btn small" id="crReset">Återställ</button></label>
      <p class="sub">Dra i bilden så att fisken hamnar rätt, och zooma med reglaget. Så här visas omslaget:</p>
      <div class="crprev"><figure><span class="crp" style="aspect-ratio:4/3"><img alt=""></span><figcaption>Kort och passlistan</figcaption></figure><figure><span class="crp" style="aspect-ratio:3/2"><img alt=""></span><figcaption>Stor bild</figcaption></figure></div></div>`;
  (parent||document.body).append(box);
  const imgs=[...box.querySelectorAll('img')],main=box.querySelector('#crMain'),zr=box.querySelector('#crZoom');
  const paint=()=>{for(const im of imgs){im.dataset.crop=`${c.x},${c.y},${c.z}`;applyCrop(im)}};
  imgs.forEach(im=>{im.src=u});
  /* håll punkten inom det som kan visas i huvudramen */
  const clampC=()=>{const im=imgs[0];if(!im.naturalWidth)return;const Bw=main.clientWidth,Bh=main.clientHeight,g=cropGeom(Bw,Bh,im.naturalWidth,im.naturalHeight,c);
    const hx=Bw/2/g.Dw,hy=Bh/2/g.Dh;c.x=Math.min(1-hx,Math.max(hx,c.x));c.y=Math.min(1-hy,Math.max(hy,c.y))};
  let drag=null;
  main.addEventListener('pointerdown',e=>{const im=imgs[0];if(!im.naturalWidth)return;const g=cropGeom(main.clientWidth,main.clientHeight,im.naturalWidth,im.naturalHeight,c);drag={x:e.clientX,y:e.clientY,cx:c.x,cy:c.y,Dw:g.Dw,Dh:g.Dh};main.setPointerCapture(e.pointerId);e.preventDefault()});
  main.addEventListener('pointermove',e=>{if(!drag)return;c.x=drag.cx-(e.clientX-drag.x)/drag.Dw;c.y=drag.cy-(e.clientY-drag.y)/drag.Dh;clampC();paint()});
  main.addEventListener('pointerup',()=>{drag=null});main.addEventListener('pointercancel',()=>{drag=null});
  main.addEventListener('wheel',e=>{e.preventDefault();c.z=Math.min(4,Math.max(1,c.z*(e.deltaY<0?1.08:1/1.08)));zr.value=c.z;clampC();paint()},{passive:false});
  zr.oninput=()=>{c.z=+zr.value;clampC();paint()};
  box.querySelector('#crReset').onclick=()=>{c.x=.5;c.y=.5;c.z=1;zr.value=1;paint()};
  const fin=()=>{box.remove();document.removeEventListener('keydown',key,true)};
  /* ovanpå bildrutan: bakåt stänger bara beskärningen, sedan gäller bildrutans steg igen */
  const prevPop=phBoxPop;try{history.pushState({fd:NI,pb:1},'');phBoxPop=()=>{fin();phBoxPop=prevPop}}catch{}
  const close=()=>{if(box.isConnected)history.back()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};document.addEventListener('keydown',key,true);
  box.querySelector('#crCancel').onclick=close;
  box.querySelector('#crOk').onclick=()=>{const r={x:Math.round(c.x*1e4)/1e4,y:Math.round(c.y*1e4)/1e4,z:Math.round(c.z*1e3)/1e3};close();done(r)};
  imgs[0].addEventListener('load',()=>{clampC();paint()},{once:true});if(imgs[0].complete&&imgs[0].naturalWidth){clampC();paint()}
}
/* Zoom i de stora bildvisarna: nyp, dubbeltryck, mushjul, knapparna − och + eller tangenterna + - 0. Dra för att flytta en förstorad bild.
   area = rutan runt bilden (.lbx-img eller .fmbig-img) med en <img>. go(±1) bläddrar när man sveper med fingret i en bild som inte är förstorad.
   Zoomen nollställs när en ny bild laddas. */
const ZOOM_MAX=8;
function zoomArea(area,go){
  const im=area.querySelector('img'),st={z:1,x:0,y:0},pts=new Map();let base=null,moved=false,multi=false,onImg=false,tap=null;
  const ctl=document.createElement('div');ctl.className='zctl';ctl.innerHTML='<button type="button" data-z="out" aria-label="Zooma ut" title="Zooma ut">−</button><button type="button" data-z="in" aria-label="Zooma in" title="Zooma in">+</button>';area.append(ctl);
  const btn=e=>e.target.closest('button');
  const apply=()=>{st.z=Math.min(ZOOM_MAX,Math.max(1,st.z));
    const mx=Math.max(0,(im.offsetWidth*st.z-area.clientWidth)/2),my=Math.max(0,(im.offsetHeight*st.z-area.clientHeight)/2);
    st.x=Math.min(mx,Math.max(-mx,st.x));st.y=Math.min(my,Math.max(-my,st.y));
    const on=st.z>1.001;if(!on)st.z=1;
    im.style.transform=on?`translate(${st.x}px,${st.y}px) scale(${st.z})`:'';area.classList.toggle('zoomed',on);
    ctl.querySelector('[data-z=out]').disabled=!on;ctl.querySelector('[data-z=in]').disabled=st.z>=ZOOM_MAX};
  /* punkten räknat från rutans mitt, där bildens mitt ligger när den inte är flyttad */
  const at=p=>{const r=area.getBoundingClientRect();return {x:p.x-r.left-r.width/2,y:p.y-r.top-r.height/2}};
  /* zooma till z så att det som ligger under punkten c ligger kvar */
  const zoomTo=(z,c={x:0,y:0})=>{z=Math.min(ZOOM_MAX,Math.max(1,z));const k=z/st.z;st.x=c.x-(c.x-st.x)*k;st.y=c.y-(c.y-st.y)*k;st.z=z;apply()};
  const reset=()=>{st.z=1;st.x=st.y=0;apply()};
  const grip=()=>{const P=[...pts.values()].slice(0,2).map(at);return P.length<2?{c:P[0],d:0}:{c:{x:(P[0].x+P[1].x)/2,y:(P[0].y+P[1].y)/2},d:Math.max(10,Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y))}};
  const rebase=()=>{base=pts.size?{...grip(),z:st.z,x:st.x,y:st.y}:null};
  area.addEventListener('pointerdown',e=>{if(btn(e)||(e.pointerType==='mouse'&&e.button))return;
    if(!pts.size){moved=multi=false;onImg=e.target===im}
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});if(pts.size>1)multi=moved=true;
    try{area.setPointerCapture(e.pointerId)}catch{}rebase()});
  area.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||!base)return;p.x=e.clientX;p.y=e.clientY;
    if(Math.hypot(p.x-p.x0,p.y-p.y0)>8)moved=true;
    const g=grip();if(g.d&&base.d){st.z=Math.min(ZOOM_MAX,Math.max(1,base.z*g.d/base.d));const k=st.z/base.z;st.x=g.c.x-(base.c.x-base.x)*k;st.y=g.c.y-(base.c.y-base.y)*k;apply()}
    else if(st.z>1&&moved){st.x=base.x+g.c.x-base.c.x;st.y=base.y+g.c.y-base.c.y;apply()}});
  const up=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);rebase();if(e.type==='pointercancel'||pts.size||multi)return;
    const dx=e.clientX-p.x0,dy=e.clientY-p.y0;
    if(moved){tap=null;if(st.z===1&&e.pointerType!=='mouse'&&go&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1);return}
    if(!onImg)return;
    if(tap&&e.timeStamp-tap.t<350&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<40){tap=null;if(st.z>1)reset();else zoomTo(3,at({x:e.clientX,y:e.clientY}))}
    else tap={t:e.timeStamp,x:e.clientX,y:e.clientY}};
  area.addEventListener('pointerup',up);area.addEventListener('pointercancel',up);
  /* ett tryck bredvid bilden stänger visaren, men inte när man dragit, tryckt på bilden eller zoomat in */
  area.addEventListener('click',e=>{if(!btn(e)&&(moved||onImg||st.z>1))e.stopImmediatePropagation()},true);
  area.addEventListener('wheel',e=>{e.preventDefault();zoomTo(st.z*Math.exp(-e.deltaY*(e.deltaMode?16:1)*(e.ctrlKey?.01:.002)),at({x:e.clientX,y:e.clientY}))},{passive:false});
  ctl.querySelector('[data-z=in]').onclick=()=>zoomTo(st.z*1.5);ctl.querySelector('[data-z=out]').onclick=()=>zoomTo(st.z/1.5);
  const key=e=>{if(!area.isConnected){document.removeEventListener('keydown',key);return}
    if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;
    if(e.key==='+'||e.key==='=')zoomTo(st.z*1.5);else if(e.key==='-')zoomTo(st.z/1.5);else if(e.key==='0')reset()};
  document.addEventListener('keydown',key);
  im.draggable=false;im.addEventListener('load',reset);
  if(window.ResizeObserver)new ResizeObserver(apply).observe(area);
  apply();
}
/* Större bild i passformuläret: tryck på en bild (passbild, fiskbild eller swimbild), bläddra mellan formulärets bilder */
/* o.parent: lägg rutan i en öppen dialog (annars hamnar den bakom), o.cap(id): egen bildtext, o.noRot: ingen Vrid-knapp, o.noCover: ingen Omslag-knapp */
function openPhotoBox(ids,i,o={}){
  const box=document.createElement('div');box.className='lbx phbox';box.setAttribute('role','dialog');box.setAttribute('aria-label','Bild');
  box.innerHTML=`<div class="lbx-top"><span id="pbN" style="font-size:14px;opacity:.8"></span><div class="row"><button class="btn small" id="pbCov" hidden title="Bilden som visas först för passet eller individen">☆ Omslag</button><button class="btn small" id="pbCrop" hidden title="Välj hur omslaget beskärs">✂ Beskär</button><button class="btn small" id="pbRot" title="Vrid bilden ett kvarts varv medurs">↻ Vrid</button><button class="btn small" id="pbClose" aria-label="Stäng">✕ Stäng</button></div></div>
    <div class="lbx-img"><img id="pbImg" alt=""><button class="lbx-nav prev" aria-label="Föregående">‹</button><button class="lbx-nav next" aria-label="Nästa">›</button></div><div class="lbx-cap" id="pbCap"></div>`;
  (o.parent||document.body).append(box);
  const coverOf=()=>o.noCover?null:o.cover||formCover();
  const show=async()=>{const id=ids[i],h=E?phGet(id):null;box.querySelector('#pbN').textContent=ids.length>1?`${i+1} / ${ids.length}`:'';
    const [d,tm]=(h&&h.date||'').split(' ');box.querySelector('#pbCap').textContent=o.cap?o.cap(id):d?`Tagen ${shortDate(d)}${tm?' kl '+tm:''}`:'';
    const im=box.querySelector('#pbImg');im.removeAttribute('src');const u=await photoURL(id);if(u)im.src=u;
    box.querySelector('.prev').hidden=i===0;box.querySelector('.next').hidden=i===ids.length-1;box.querySelector('#pbRot').hidden=!!o.noRot||!rotatable(ids[i]);
    const cv=coverOf(),cb=box.querySelector('#pbCov');cb.hidden=!cv||!cv.ok(ids[i]);
    if(cv&&!cb.hidden){const on=cv.get()===ids[i];cb.textContent=(on?'★ ':'☆ ')+(cv.label||'Omslag');if(cv.title)cb.title=cv.title;cb.setAttribute('aria-pressed',on);cb.classList.toggle('primary',on)}
    box.querySelector('#pbCrop').hidden=!cv||cb.hidden||cv.get()!==ids[i]||!cv.setCrop};
  const crop=()=>{const cv=coverOf();if(!cv||!cv.setCrop)return;const id=ids[i];openCoverCrop(id,cv.get()===id?cv.crop():null,c=>{cv.setCrop(id,c);toast('Omslaget är beskuret');show()},o.parent)};
  box.querySelector('#pbCrop').onclick=crop;
  box.querySelector('#pbCov').onclick=async()=>{const cv=coverOf();if(!cv)return;const on=cv.get()===ids[i];await cv.set(on?null:ids[i]);if(on)toast('Omslaget togs bort, första bilden visas först');await show();if(!on&&cv.setCrop)crop()};
  box.querySelector('#pbRot').onclick=async()=>{const b=box.querySelector('#pbRot');if(b.disabled)return;b.disabled=true;try{const n=await rotateInForm(ids[i]);if(n){ids[i]=n;await show()}}catch(e){toast(e.message||'Bilden gick inte att vrida')}b.disabled=false};
  const go=d=>{const n=i+d;if(n>=0&&n<ids.length){i=n;show()}};
  /* Bakåtknappen stänger bara bilden: ett eget historiksteg som popstate-hanteraren lämnar till phBoxPop */
  const done=()=>{box.remove();document.removeEventListener('keydown',key,true)};
  try{history.pushState({fd:NI,pb:1},'');phBoxPop=done}catch{}
  const close=()=>{if(box.isConnected)history.back()};
  const key=e=>{if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
  document.addEventListener('keydown',key,true);
  box.querySelector('.prev').onclick=()=>go(-1);box.querySelector('.next').onclick=()=>go(1);box.querySelector('#pbClose').onclick=close;
  zoomArea(box.querySelector('.lbx-img'),go);
  box.querySelector('.lbx-img').addEventListener('click',e=>{if(e.target.classList.contains('lbx-img'))close()});
  show()}
document.addEventListener('click',e=>{const im=e.target.closest('#editSheet img[data-photo]');if(!im)return;
  const ids=[...document.querySelectorAll('#editSheet img[data-photo]')].map(x=>x.dataset.photo);openPhotoBox(ids,Math.max(0,ids.indexOf(im.dataset.photo)))});
/* Miljöbild: en passbild som inte hör till en fisk kan visas under vattnet (p.env[id]='') eller vattnet och ett swim (p.env[id]='Udden'). */
function envOpts(id){const v=E.p.env?E.p.env[id]:undefined,sw=[...new Set([...passSpots(E.p),...(v?[v]:[])])];
  return `<option value="-"${v===undefined?' selected':''}>Ingen miljöbild</option><option value="__w"${v===''?' selected':''}>🌲 Miljöbild: vattnet</option>${sw.map(n=>`<option value="${esc(n)}"${v===n?' selected':''}>🌲 Vattnet + ${esc(n)}</option>`).join('')}`}
const envSel=id=>`<select data-env="${esc(id)}" class="envsel" aria-label="Miljöbild">${envOpts(id)}</select>`;
function renderPhotos(){
  const el=$('#photoList');
  /* Alla fiskar i passet går att koppla bilden till, även en ny utan art än, så att flera bilder kan höra till samma fångst */
  const opts=()=>`<option value="">Koppla till fisk…</option>${(E.p.catches||[]).map((c,i)=>`<option value="${esc(c.id)}">→ Fisk ${i+1}: ${catchTxt(c)}${c.time?' kl '+esc(c.time):''}</option>`).join('')}`;
  const sel=id=>(E.p.catches||[]).length?`<select data-move="${esc(id)}" aria-label="Koppla bilden till en fisk">${opts()}</select>`:'';
  el.innerHTML=E.p.photos.map(id=>`<div class="ph${!E.p.kind&&E.p.env&&E.p.env[id]!==undefined?' isenv':''}"><img data-photo="${esc(id)}" alt=""><button type="button" data-id="${esc(id)}" aria-label="Ta bort bild">✕</button>${E.p.kind==='mask'||E.p.kind==='wnote'?'':`<button type="button" class="btn small phfish" data-newfish="${esc(id)}">+ Fångst</button>`}${E.p.kind==='mask'?'':sel(id)}${E.p.kind?'':envSel(id)}</div>`).join('');
  el.querySelectorAll('[data-newfish]').forEach(b=>b.onclick=()=>{collect();const id=b.dataset.newfish,h=phGet(id),[d,tm]=(h&&h.date||'').split(' ');
    const c={id:uid(),species:E.p.target||'',count:1,length:null,weight:null,time:tm||'',bait:'',notes:''};
    if(d&&passDays(E.p).length>1&&passDays(E.p).includes(d))c.date=d;
    if(h&&h.lat!=null&&gpsMode(E.p))c.pos={lat:h.lat,lon:h.lon};
    E.p.photos=E.p.photos.filter(x=>x!==id);setCPhotos(c,[id]);E.p.catches.push(c);renderCatches();renderPhotos();
    const r=[...document.querySelectorAll('.catchrow')].pop();r?.scrollIntoView({block:'center'});r?.querySelector('[data-k=weight]')?.focus();toast('Ny fångst med bilden. Fyll i art och vikt.')});
  el.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{E.p.photos=E.p.photos.filter(x=>x!==b.dataset.id);renderPhotos()});
  el.querySelectorAll('[data-move]').forEach(s=>{const upd=()=>{collect();const h=opts();if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}};s.addEventListener('pointerdown',upd);s.addEventListener('focus',upd)});
  markCover();
  el.querySelectorAll('[data-env]').forEach(s=>{const upd=()=>{try{collect()}catch{}const h=envOpts(s.dataset.env);if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}};s.addEventListener('pointerdown',upd);s.addEventListener('focus',upd);
    s.onchange=()=>{const id=s.dataset.env;E.p.env=E.p.env||{};if(s.value==='-')delete E.p.env[id];else E.p.env[id]=s.value==='__w'?'':s.value;s.closest('.ph').classList.toggle('isenv',s.value!=='-');draftSoon()}});
  el.querySelectorAll('[data-move]').forEach(s=>s.onchange=()=>{if(!s.value)return;if(E.p.env)delete E.p.env[s.dataset.move];collect();const c=E.p.catches.find(x=>x.id===s.value);const id=s.dataset.move;E.p.photos=E.p.photos.filter(x=>x!==id);setCPhotos(c,[...cPhotos(c),id]);phFill(c,id);renderCatches();toast('Bilden kopplades till '+(c.species||'fisken'))});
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
  p.catches=p.catches.filter(c=>c.species||c.length!=null||c.weight!=null||cPhotos(c).length);
  if(p.moves){p.moves=p.moves.filter(m=>m.spot);if(!p.moves.length)delete p.moves}
  for(const m of p.moves||[])if(E.mvPins?.[m.id])await setSwimPos(p.water,m.spot,E.mvPins[m.id]);
  if(p.events)p.events=p.events.filter(e=>!e.catch||p.catches.some(c=>c.id===e.catch)||e.type!=='fish');delete p.live;
  p.moon=moon(p.date);
  if(p.lat!=null&&p.lon!=null&&(!p.weather||p.weather.key!==wxKey(p)||wxOldDst(p))){$('#eSave').disabled=true;const ok=await doWeather(false);$('#eSave').disabled=false;if(!ok&&p.weather&&p.weather.key!==wxKey(p))p.weather=null}
  if(p.lat==null)p.weather=null;
  if(p.cover&&!photoIds(p).includes(p.cover))delete p.cover;
  const used=new Set(blobIds(p));
  if(p.phInfo){for(const id in p.phInfo)if(!used.has(id))delete p.phInfo[id];if(!Object.keys(p.phInfo).length)delete p.phInfo}
  if(p.env){for(const id in p.env)if(!(p.photos||[]).includes(id))delete p.env[id];if(!Object.keys(p.env).length)delete p.env}
  for(const [id,blob] of E.newBlobs)if(used.has(id))await put('photos',{id,blob});
  const old=all.find(x=>x.id===p.id);
  p.updatedAt=new Date().toISOString();p.createdAt=p.createdAt||p.updatedAt;
  await put('passes',p);   // före raderingen, så att bilderna finns kvar om det inte går att spara
  if(old)for(const id of blobIds(old))if(!used.has(id))await del('photos',id);
  all=all.filter(x=>x.id!==p.id).concat(p);refresh();
  if(p.spot&&(E.swimNew?.length||($('#e_swimpos')?.checked&&p.lat!=null))){
    const rec=structuredClone(findSwim(p.water,p.spot)||{id:uid(),kind:'swim',water:p.water,name:p.spot,lat:null,lon:null,notes:'',photos:[]});
    if($('#e_swimpos')?.checked&&p.lat!=null){rec.lat=p.lat;rec.lon=p.lon}
    for(const id of E.swimNew){await put('photos',{id,blob:E.swimBlobs.get(id)});rec.photos=[...(rec.photos||[]),id]}
    rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();
  }
  if(E.fmSkip){fmDoSkip(E.fmSkip);E.fmSkip.done=true}
  clearDraft();closeSheets();navReturn(p.id,()=>setTab('pass'));toast('Passet sparades');autoSync();askPersist();
}
async function removePass(id){
  const p=all.find(x=>x.id===id);for(const ph of blobIds(p))await del('photos',ph);
  if(p.sample){await del('passes',id);all=all.filter(x=>x.id!==id)}
  else{const t={id,deleted:true,updatedAt:new Date().toISOString()};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t)}
  refresh();
}
