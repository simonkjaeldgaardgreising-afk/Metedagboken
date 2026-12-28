/* Metedagboken – Statistik, prognos, vattendrag och rekord, album, Mitt fiskeår och dela fångst.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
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
  const TG=ui.sTag||'',noTag=TG?L0.reduce((a,p)=>a+(p.catches||[]).filter(c=>(!sp||c.species===sp)&&!hasTag(c,TG)).length,0):0;
  const L=SZ||TG?L0.map(p=>({...p,catches:(p.catches||[]).filter(c=>(!SZ||SZ.ok(c))&&(!TG||hasTag(c,TG)))})):L0;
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
  const facs=FACTORS.filter(F=>F.k!=='tod'&&M.stats[F.k].some(b=>b.n>0)).sort((a,b)=>informativeness(M,b)-informativeness(M,a));
  el.innerHTML=`
  ${SZ?`<div class="notice sznote"><span>Bara fiskar med ${SIZE_NAME[SZ.k]} ${SZ.txt}${sp?' ('+esc(sp)+')':''} räknas.${noSize?` ${noSize} fisk${noSize===1?'':'ar'} utan ${SIZE_NAME[SZ.k]} är inte med.`:''}</span><button type="button" class="btn small" id="szClear">Visa alla storlekar</button></div>`:''}
  ${TG?`<div class="notice sznote tgnote"><span>Bara fiskar med etiketten <b>${esc(TG)}</b>${sp?' ('+esc(sp)+')':''} räknas.${noTag?` ${noTag} fisk${noTag===1?'':'ar'} utan etiketten är inte med.`:''}</span><button type="button" class="btn small" id="tgClear">Visa alla fiskar</button></div>`:''}
  <div class="kpis">
    <div class="kpi"><b>${L.length}</b><span>pass${perTxt?' '+perTxt:''}${hours?`, ${fmt(hours,0)} timmar`:''}</span></div>
    <div class="kpi"><b>${pct(M.ys/L.length)}</b><span>av passen gav ${sp?esc(sp):'fisk'}${SZ?' '+SZ.txt:''}${TG?' med etiketten '+esc(TG):''}</span></div>
    <div class="kpi"><b>${fmt(nFish/L.length,2)}</b><span>fisk per pass</span></div>
    <div class="kpi"><b>${hours?fmt(nFish/hours,2):nFish}</b><span>${hours?'fisk per timme':'fiskar totalt'}</span></div>
    <div class="kpi"><b>${catches.filter(isRegga).length}</b><span>reggor${Object.keys(regSettings().limits||{}).length?'':' (sätt gränser under Personliga rekord)'}</span></div>
    <div class="kpi"><b>${kg.length?fmt(kg.reduce((s,c)=>s+c.weight,0)/kg.length,2)+' kg':'–'}</b><span>snittvikt</span></div>
  </div>
  ${(()=>{const n=checkItems().length;return n?`<div class="notice chknote"><span>${n===1?'1 värde ser felskrivet ut':n+' värden ser felskrivna ut'} och kan ge konstig statistik, till exempel en vikt i gram eller ett pass som räcker i månader.</span><button class="btn small" id="chkOpen">Visa och rätta</button></div>`:''})()}
  ${(()=>{const n=noTimeItems().length;return n?`<div class="notice ntnote"><span>${n===1?'1 pass saknar':n+' pass saknar'} start- eller sluttid, så timmar och fisk per 10 h räknas inte på ${n===1?'det':'dem'}.</span><button class="btn small" id="ntOpen">Fyll i tider</button></div>`:''})()}
  ${noPos.length?`<div class="notice"><span>${noPos.length} vattendrag saknar position, så deras pass får inget väder: ${esc(noPos.slice(0,6).join(', '))}${noPos.length>6?' m.fl.':''}.</span><button class="btn small" id="goPos">Sätt positioner</button></div>`:''}
  ${missing.length?`<div class="notice"><span>${missing.length} pass har plats men saknar väder. Statistik och prognos blir bättre med väder på alla pass.</span><button class="btn small" id="fillWx">Hämta väder för alla</button></div>`:''}
  <h2 class="sec">Vad ger fisk?</h2>
  <p class="sub" style="margin:0">Andel pass med fångst per förhållande${sp?` (pass med målart eller fångst ${esc(sp)})`:''}. Strecket är ditt snitt (${pct(M.base)}). Bleka rader har färre än tre pass. Ordnat efter var din data visar störst skillnad. ${withW} av ${L.length} pass har väderdata.</p>
  <div class="factors">${todHtml(L,sp)}${facs.map(F=>{const S=M.stats[F.k];return `<div class="factor"><h3>${F.name}</h3>${S.map((s,i)=>{if(!s.n)return '';const r=s.y/s.n,sm=smooth(s,M.base);const cls=sm>M.base+.05?'up':sm<M.base-.05?'dn':'';const tip=`${esc(F.bins[i])}: ${s.y} av ${s.n} pass gav ${sp?esc(sp):'fisk'} (${pct(r)}). ${s.c} fisk${s.c===1?'':'ar'}, ${fmt(s.c/s.n,1)} per pass. Ditt snitt: ${pct(M.base)} av passen.`;return `<div class="frow${s.n<3?' few':''}" data-tip="${tip}" tabindex="0"><span class="fl">${esc(F.bins[i])}<small>${s.n} pass · ${fmt(s.c/s.n,1)} fisk/pass</small></span><span class="fbar"><i class="${cls}" style="width:${Math.max(2,r*100)}%"></i><b style="left:${M.base*100}%"></b></span><span class="fv">${pct(r)}</span></div>`}).join('')}</div>`}).join('')}</div>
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
  ${SZ||TG?'':landStatsHtml(L,sp)}
  ${SZ||TG?'':seenStatsHtml(L,sp)}
  <p style="height:40px"></p>`;
  const tgc=$('#tgClear');if(tgc)tgc.onclick=()=>{ui.sTag='';render()};
  const szc=$('#szClear');if(szc)szc.onclick=()=>{ui.sSize='';ui.sMin='';ui.sMax='';syncSizeUi();renderStats()};
  el.querySelectorAll('[data-rodby]').forEach(b=>b.onclick=()=>{ui.sRodBy=b.dataset.rodby;renderStats()});
  el.querySelectorAll('[data-lostby]').forEach(b=>b.onclick=()=>{const y=window.scrollY;ui.sLostBy=b.dataset.lostby;renderStats();window.scrollTo(0,y)});
  const fb=$('#fillWx');if(fb)fb.onclick=()=>fillWeather(missing,fb);
  const bc=$('#baitClean');if(bc)bc.onclick=()=>openBaitClean();
  const gp=$('#goPos');if(gp)gp.onclick=()=>setTab('vatten');
  const co=$('#chkOpen');if(co)co.onclick=openCheck;const nto=$('#ntOpen');if(nto)nto.onclick=()=>openNoTimes();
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
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${(+ref.lat).toFixed(4)}&longitude=${(+ref.lon).toFixed(4)}&hourly=${HOURLY}&daily=sunrise,sunset&past_days=1&forecast_days=7&timezone=auto&wind_speed_unit=ms`).then(r=>r.json()).then(j=>{if(!j.hourly)throw new Error(j.reason||'Inget svar');fcCache.set(key,localTimes(j));if(ui.tab==='prognos')renderPrognos();else if(ui.tab==='idag'){renderPrognos();renderIdag()}}).catch(e=>{el.innerHTML=`<p class="err">Kunde inte hämta prognos (${esc(e.message)}). Är du uppkopplad?</p>`});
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
  const PARTS=TOD;
  const days=j.daily.time.filter(d=>d>=todayStr()).slice(0,7);
  const grid=days.map(d=>{
    const di=j.daily.time.indexOf(d);
    const sr=hm(j.daily.sunrise[di]?.slice(11,16))??360,ss=hm(j.daily.sunset[di]?.slice(11,16))??1080;
    const H=m=>Math.max(0,Math.min(23,Math.round(m/60)));
    const d2=addDays(d,1),di2=j.daily.time.indexOf(d2);
    const sr2=di2>=0?hm(j.daily.sunrise[di2]?.slice(11,16))??sr:sr;
    const nn=H((sr+ss)/2);
    const ranges=[[H(sr)-1,H(sr)+1],[H(sr)+2,Math.max(H(sr)+2,nn-1)],[Math.max(H(sr)+3,nn),Math.max(H(sr)+3,H(ss)-2)],[H(ss)-1,Math.min(23,H(ss)+1)],[Math.round(ss/60)+2,24+Math.round(sr2/60)-2]];
    return ranges.map(([a,b],pi)=>{
      a=Math.max(0,a);b=Math.max(a,b);
      const idx=[];for(let hh=a;hh<=b;hh++){const day=hh>23?d2:d;const i=h.time.indexOf(day+'T'+pad2(hh%24)+':00');if(i>=0&&h.temperature_2m[i]!=null)idx.push(i)}
      if(!idx.length)return null;
      const w=windowStats(h,idx);
      const x={...w,premask:premaskFor(ui.pWater,d),moonp:moon(d).phase,month:+d.slice(5,7)-1,tod:pi};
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
   todayFc={day:todayStr(),water:ui.pWater,sp,base:M.base,best:tb?{p:tb.p,lbl:partLbl(tb),a:tb.a,b:tb.b,word:word(tb.p),w:tb.w,d:tb.d}:null,next:best?{p:best.p,lbl:partLbl(best),w:best.w,d:best.d}:null}}
  el.innerHTML=`${thinTxt}
   ${best?`<div class="best"><b>${pct(best.p)}</b><div><div style="font-weight:600;font-size:18px">Bäst: ${partLbl(best)}, kl ${pad2(best.a%24)}–${pad2((best.b+1)%24)}</div><div style="opacity:.85;font-size:14px">Chans till ${sp?esc(sp):'fisk'} jämfört med ditt snitt på ${pct(M.base)} i ${esc(ui.pWater)}</div></div></div>`:''}
   <div class="scroll"><div class="fgrid"><div></div>${PARTS.map((p,i)=>`<div class="h"><span class="hl">${p}</span><span class="hs">${['Gryn.','Förm.','Efterm.','Skymn.','Natt'][i]}</span></div>`).join('')}
   ${grid.map((row,ri)=>`<div class="d">${dl(days[ri])}<small>${esc(WMO[row.find(Boolean)?.w.code]||'')}</small></div>${row.map(c=>c?`<div class="cell${c.past?' past':''}${ui.pSel===c.d+c.pi?' sel':''}" data-k="${c.d+c.pi}" style="background:${color(c.p)}"><b>${Math.round(c.p*100)}</b><span>${fmt(c.w.temp,0)}° ${fmt(c.w.wind,0)} m/s ${c.w.trend==null?'':c.w.trend<-1.5?'↘':c.w.trend>1.5?'↗':'→'}</span></div>`:'<div></div>').join('')}`).join('')}
   </div></div>
   <div id="why"></div><div id="likeDays"></div>
   <p class="sub" style="margin-top:14px">Prognosen bygger på ${scopeTxt} och jämför kommande väder (lufttryck och trend, vind, moln, regn, temperatur), tid på dygnet, månfas och säsong med hur det gått tidigare. ${M.n<25?'Med färre än 25 pass vägs även allmänna tumregler in, t.ex. att gryning, skymning och fallande tryck brukar vara bra.':''} Det är sannolikheter, inga löften.</p>`;
  const showWhy=()=>{const c=cells.find(c=>c.d+c.pi===ui.pSel)||grid.flat().find(c=>c&&c.d+c.pi===ui.pSel);const w=$('#why');if(!c){w.innerHTML='';return}
    w.innerHTML=`<h2 class="sec">${partLbl(c)} · ${pct(c.p)} · ${word(c.p)}</h2>
    <p class="sub" style="margin:2px 0 0">${esc(WMO[c.w.code]||'')}, ${fmt(c.w.temp,0)}°, ${fmt(c.w.wind,0)} m/s ${compass(c.w.dir)}, ${fmt(c.w.pressure,0)} hPa ${trendTxt(c.w.trend)}, ${fmt(c.w.cloud,0)} % moln${c.w.precip>.2?', '+fmt(c.w.precip)+' mm regn':''}, ${esc(moon(c.d).name.toLowerCase())}.</p>
    <div class="reasons">${c.reasons.slice(0,6).map(r=>`<div class="reason"><span class="${r.d>0?'up':'dn'}">${r.d>0?'▲':'▼'}</span><span><b>${esc(r.F.name)}: ${esc(r.F.bins[r.b].toLowerCase())}.</b> ${r.s.n?`${r.s.y} av ${r.s.n} pass gav fisk (${pct(r.s.y/r.s.n)}).`:'Inga egna pass med detta än.'}${Math.abs(r.pr)>.02?' <span class="sub">Tumregel vägs in.</span>':''}</span></div>`).join('')||'<p class="sub">Inget sticker ut – förhållandena liknar ditt snitt.</p>'}</div>`;likeRender(c,partLbl(c))};
  el.querySelectorAll('.cell').forEach(c=>c.onclick=()=>{ui.pSel=c.dataset.k;el.querySelectorAll('.cell').forEach(x=>x.classList.toggle('sel',x===c));showWhy()});
  showWhy();
}

/* ---------- liknande dagar: prognosen mot uppmätt väder i tidigare pass ---------- */
/* Jämför prognosen för en dygnsdel med p.weather (Open-Meteo, uppmätt/historik) i tidigare pass.
   Varje faktor blir lika (2), nära (1) eller annat (0); vikterna i LIKE_W, lufttrycket väger tyngst.
   Pass med minst 60 % likhet och tryck inom 6 hPa visas, högst 10. Inget gissas: pass utan väder räknas inte. */
const LIKE_W={press:3,trend:2,temp:2,wind:1.5,dir:1,moon:1,cloud:.7,season:1.5};
const likeTrend=t=>t==null?null:t<-1.5?0:t>1.5?2:1;
const likeMoon=p=>p<.125||p>=.875?0:p<.375?1:p<.625?2:3;
const likeDoy=d=>{const x=new Date(d+'T12:00:00');return Math.floor((x-new Date(x.getFullYear(),0,1))/864e5)};
const LIKE_MON=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
function likeCmp(T,p){const w=p.weather;if(!w||w.pressure==null||T.pressure==null)return null;const m=p.moon||moon(p.date);const F=[];
  const add=(k,lbl,txt,lev)=>F.push({k,lbl,txt,lev});
  const dp=Math.abs(w.pressure-T.pressure);add('press','Tryck',fmt(w.pressure,0)+' hPa',dp<=3?2:dp<=6?1:0);
  const tc=likeTrend(w.trend),Tc=likeTrend(T.trend);add('trend','Trend',['fallande','stabilt','stigande'][tc]??'–',tc==null||Tc==null?0:tc===Tc?2:Math.abs(tc-Tc)===1?1:0);
  const dt=w.temp==null||T.temp==null?99:Math.abs(w.temp-T.temp);add('temp','Luft',w.temp==null?'–':fmt(w.temp,0)+'°',dt<=2?2:dt<=4?1:0);
  const dw=w.wind==null||T.wind==null?99:Math.abs(w.wind-T.wind);add('wind','Vind',w.wind==null?'–':fmt(w.wind,0)+' m/s',dw<=1.5?2:dw<=3?1:0);
  const da=w.dir==null||T.dir==null?999:Math.abs(((w.dir-T.dir)%360+540)%360-180);add('dir','Från',compass(w.dir)||'–',da<=45?2:da<=90?1:0);
  const mm=likeMoon(m.phase),Tm=likeMoon(moon(T.d).phase);add('moon','Måne',['nymåne','tilltagande','fullmåne','avtagande'][mm],mm===Tm?2:Math.abs(mm-Tm)%2===1?1:0);
  const dc=w.cloud==null||T.cloud==null?99:Math.abs(w.cloud-T.cloud);add('cloud','Moln',w.cloud==null?'–':fmt(w.cloud,0)+' %',dc<=20?2:dc<=40?1:0);
  let dd=Math.abs(likeDoy(p.date)-likeDoy(T.d));dd=Math.min(dd,365-dd);add('season','Årstid',LIKE_MON[+p.date.slice(5,7)-1],dd<=21?2:dd<=45?1:0);
  const tot=Object.values(LIKE_W).reduce((a,b)=>a+b,0);
  return {p,F,sc:F.reduce((s,f)=>s+LIKE_W[f.k]*f.lev/2,0)/tot}}
/* T = {...väder från windowStats, d: datum}. Ger null om inget pass har väder. */
function likeDays(T,water,sp,all){
  const own=passes.some(p=>!p.sample&&!p.pbOnly);
  const pool=modelPasses(passes.filter(p=>(all||p.water===water)&&(!own||!p.sample)&&p.date<todayStr()),sp);
  const withWx=pool.filter(p=>p.weather&&p.weather.pressure!=null);if(!withWx.length)return null;
  const fishOf=p=>(p.catches||[]).filter(c=>!c.angler&&c.species&&(!sp||c.species===sp));
  const top=withWx.map(p=>likeCmp(T,p)).filter(r=>r&&r.sc>=.6&&r.F[0].lev>0).sort((a,b)=>b.sc-a.sc).slice(0,10);
  top.forEach(r=>r.fish=fishOf(r.p));
  const yes=top.filter(r=>r.fish.length).length,baseY=withWx.filter(p=>fishOf(p).length).length;
  const fish=top.flatMap(r=>r.fish.map(c=>({c,p:r.p}))),nf=fish.reduce((t,x)=>t+cnt(x.c),0);
  const bait={},swim={};fish.forEach(({c,p})=>{if(c.bait){const k=normB(c.bait);(bait[k]=bait[k]||{name:c.bait.trim(),n:0}).n+=cnt(c)}const s=spotOf(p,c);if(s)swim[s]=(swim[s]||0)+cnt(c)});
  return {top,yes,base:withWx.length,baseY,noWx:pool.length-withWx.length,fish,nf,
    topB:Object.values(bait).sort((a,b)=>b.n-a.n)[0]||null,topS:Object.entries(swim).sort((a,b)=>b[1]-a[1])[0]||null,
    big:fish.filter(x=>x.c.weight!=null&&!(x.c.count>1)).sort((a,b)=>b.c.weight-a.c.weight)[0]||null}}
const likeDate=d=>{const x=new Date(d+'T12:00:00');return DAYS[x.getDay()]+' '+x.toLocaleDateString('sv-SE',{day:'numeric',month:'short',year:'numeric'})};
function likeRender(c,lbl){const el=$('#likeDays');if(!el)return;
  const T={...c.w,d:c.d},all=!!ui.lkAll,sp=ui.pSpecies,D=likeDays(T,ui.pWater,sp,all);
  const tr=['fallande','stabilt','stigande'][likeTrend(T.trend)]||'';
  const head=`<div class="lkhead"><h2 class="sec" style="margin:0">Liknande dagar i dagboken</h2><span class="lkseg" role="group"><button type="button" data-lkall="0" class="${all?'':'on'}">${esc(ui.pWater)}</button><button type="button" data-lkall="1" class="${all?'on':''}">Alla vatten</button></span></div>
    <p class="sub" style="margin:4px 0 0">Prognos ${esc(lbl)}: ${fmt(T.pressure,0)} hPa ${tr}, ${fmt(T.temp,0)}°, ${fmt(T.wind,0)} m/s från ${compass(T.dir)}, ${fmt(T.cloud,0)} % moln, ${esc(moon(T.d).name.toLowerCase())}.</p>`;
  const foot=`<p class="sub" style="margin-top:12px">Jämför prognosen med det uppmätta vädret (Open-Meteo) under dina tidigare pass: lufttryck och trend, temperatur, vind och vindriktning, moln, månfas och årstid. Lufttrycket väger tyngst och får skilja högst 6 hPa. Visar pass med minst 60 % likhet, högst 10.${D&&D.noWx?` ${D.noWx} pass saknar hämtat väder och är inte med.`:''}</p>`;
  if(!D||!D.top.length){el.innerHTML=`<section class="lk">${head}<p class="empty" style="margin-top:10px">${D?'Inga av dina pass hade liknande väder.':'Dina pass här saknar hämtat väder. Hämta väder under Synk &amp; backup så kan de jämföras.'}</p>${foot}</section>`;bindLike(c,lbl);return}
  const n=D.top.length,show=ui.lkMore?D.top:D.top.slice(0,6),spTxt=sp?esc(sp.toLowerCase()):'fisk';
  el.innerHTML=`<section class="lk">${head}
   <div class="lksum"><span class="big">${D.yes} av ${n}</span><div><b>liknande pass gav ${spTxt} (${pct(D.yes/n)})</b><div class="vs">Alla dina pass ${all?'':'i '+esc(ui.pWater)+' '}med väder: ${pct(D.baseY/D.base)} (${D.base} pass)</div></div>
    <div class="lkbar">${D.top.map(r=>`<i class="${r.fish.length?'y':''}"></i>`).join('')}</div></div>
   ${D.big||D.topB||D.topS?`<div class="lkfacts">
    ${D.big?`<div class="lkfact"><span class="sub">Största fisken de dagarna</span><b>${esc(D.big.c.species)} ${fmt(D.big.c.weight,1)} kg</b>${esc(D.big.p.date)}${spotOf(D.big.p,D.big.c)?' · '+esc(spotOf(D.big.p,D.big.c)):''}</div>`:''}
    ${D.topB?`<div class="lkfact"><span class="sub">Bete som gav mest</span><b>${esc(D.topB.name)}</b>${D.topB.n} av ${D.nf} fiskar</div>`:''}
    ${D.topS?`<div class="lkfact"><span class="sub">Swim som gav mest</span><b>${esc(D.topS[0])}</b>${D.topS[1]} ${D.topS[1]===1?'fisk':'fiskar'}</div>`:''}</div>`:''}
   <div class="lkleg"><span class="lkc l">lika</span><span class="lkc n">nära</span><span class="lkc">annat</span><span>jämfört med prognosen</span></div>
   <div class="lklist">${show.map(r=>{const f=r.fish,nfi=f.reduce((t,c)=>t+cnt(c),0);
    return `<button type="button" class="lkcard" data-lkp="${esc(r.p.id)}"><span class="lktop"><span class="d">${likeDate(r.p.date)}</span><span class="w">${all?esc(r.p.water)+(r.p.spot?' · ':''):''}${esc(r.p.spot||'')}${r.p.start?' · '+esc(r.p.start)+(r.p.end?'–'+esc(r.p.end):''):''}</span>
     <span class="lkres ${nfi?'y':'n'}">${nfi?nfi+' '+(nfi===1?'fisk':'fiskar'):'Blankpass'}</span></span>
     ${nfi?`<span class="lkfish">${f.slice(0,3).map(catchTxt).join(', ')}${f.length>3?' …':''}${f[0].bait?` <span class="sub">· ${esc(f[0].bait)}</span>`:''}</span>`:''}
     <span class="lkchips">${r.F.map(x=>`<span class="lkc${x.lev===2?' l':x.lev===1?' n':''}"><span class="k">${x.lbl}</span> ${esc(x.txt)}</span>`).join('')}<span class="lkmatch">Likhet <span class="m"><i style="width:${Math.round(r.sc*100)}%"></i></span> ${Math.round(r.sc*100)} %</span></span></button>`}).join('')}</div>
   ${n>6&&!ui.lkMore?`<button type="button" class="btn small lkmore" id="lkMore">Visa alla ${n}</button>`:''}
   ${foot}</section>`;
  bindLike(c,lbl)}
function bindLike(c,lbl){const el=$('#likeDays');
  el.querySelectorAll('[data-lkall]').forEach(b=>b.onclick=()=>{ui.lkAll=b.dataset.lkall==='1';ui.lkMore=false;likeRender(c,lbl)});
  el.querySelectorAll('[data-lkp]').forEach(b=>b.onclick=()=>openView(b.dataset.lkp));
  const m=$('#lkMore');if(m)m.onclick=()=>{ui.lkMore=true;likeRender(c,lbl)}}
/* Rutan på Idag: dagens bästa dygnsdel, annars den bästa framöver */
function likeIdagCard(fc,card){const x=fc&&(fc.best||fc.next);if(!x||!x.w||!x.d)return'';
  const D=likeDays({...x.w,d:x.d},fc.water,fc.sp,false);if(!D||!D.top.length)return'';
  return card('prognos','🔁','Liknande dagar',`Prognosen ${esc(x.lbl)} liknar <b>${D.top.length}</b> av dina pass. <b>${D.yes}</b> gav ${fc.sp?esc(fc.sp.toLowerCase()):'fisk'} (${pct(D.yes/D.top.length)}, snitt ${pct(D.baseY/D.base)}).<br><span class="sub">${esc(fc.water)}${D.topB?' · mest på '+esc(D.topB.name.toLowerCase()):''}</span>`)}

/* ---------- waters & records ---------- */
function renderWaters(){
  const m={};
  for(const p of passes){const w=p.water||'Okänt';const o=m[w]||(m[w]={n:0,c:0,last:'',sp:{},bait:{},best:null,pos:false,nowx:0});o.n++;const cs=p.catches||[];o.c+=nCatch(p);if(p.date>o.last)o.last=p.date;if(p.lat!=null)o.pos=true;else if(!p.pbOnly)o.nowx++;
    for(const c of cs){if(c.species)o.sp[c.species]=(o.sp[c.species]||0)+cnt(c);if(c.bait)o.bait[c.bait]=(o.bait[c.bait]||0)+1;if(!o.best||(c.weight??0)>(o.best.weight??0))o.best=c}}
  for(const wi of waterinfo)if(wi.src==='import'&&wi.water&&!Object.keys(m).some(k=>normS(k)===normS(wi.water)))m[wi.water]={n:0,c:0,last:'',sp:{},bait:{},best:null,pos:wi.lat!=null,nowx:0,imp:true};
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'–';
  const rows=Object.entries(m).sort((a,b)=>b[1].n-a[1].n||a[0].localeCompare(b[0],'sv'));
  $('#waterTable').innerHTML=rows.length?`<thead><tr><th>Vattendrag</th><th>Pass</th><th>Fångster</th><th>Per pass</th><th>Vanligast</th><th>Bästa bete</th><th>Senast</th><th>Position</th></tr></thead><tbody>${rows.map(([w,o])=>`<tr class="click" data-w="${esc(w)}"><td>${(t=>t?`<img class="wthumb" data-photo="${esc(t)}" alt="">`:'')(waterThumb(w))}<b>${esc(w)}</b>${o.best?`<div class="sub">Största: ${catchTxt(o.best)}</div>`:''}${(k=>k?`<div class="sub wncount">${k} ${k>1?'anteckningar':'anteckning'}</div>`:'')(wnotesFor(w).length)}</td><td class="n" data-l="Pass">${o.n}</td><td class="n" data-l="Fångster">${o.c}</td><td class="n" data-l="Per pass">${(o.n?fmt(o.c/o.n):'–')}</td><td data-l="Vanligast">${esc(top(o.sp))}</td><td data-l="Bästa bete">${esc(top(o.bait))}</td><td class="n" data-l="Senast">${esc(o.last)}</td><td class="pos">${o.imp?`<button class="btn small" data-wipos="${esc(w)}">${o.pos?'Ändra':'Sätt plats'}</button>`:`<button class="btn small" data-pos="${esc(w)}">${o.pos?(o.nowx?'Sätt för '+o.nowx+' till':'Ändra'):'Sätt plats'}</button>`}</td></tr>`).join('')}</tbody>`:'<tr><td class="empty">Inga vattendrag ännu.</td></tr>';
  hydrateImgs($('#waterTable'));renderOverviewMap(rows);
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
    <div class="row" style="justify-content:space-between"><span class="sub" id="wvMapNote"></span><span class="row" style="gap:8px"><button class="btn small" id="wvPin">📍 Markör på kartan</button><button class="btn small" id="wvPos">Position för vattnet</button></span></div>
    ${envHtml(w,ui.envAll)}
    ${wnotesHtml(w,ui.wnAll)}
    <div id="wvFlow" class="flowbox"></div><div id="wvSea" class="flowbox"></div>
    ${preWindStats(w)}
    ${landStatsHtml(list.filter(p=>!p.pbOnly&&!p.live),'',true)}
    ${seenStatsHtml(list.filter(p=>!p.pbOnly&&!p.live),'',true)}
    ${(()=>{const dg=depthFor(w),cp=list.flatMap(p=>(p.catches||[]).filter(c=>c.pos).map(c=>({p,c})));
      const dd=dg?cp.map(x=>depthAt(dg.grid,x.c.pos.lat,x.c.pos.lon)).filter(v=>v!=null):[];
      return `<div class="depthbox">
        ${dg?`${depthLegend(dg.grid,true)}${dg.grid.cell>2.5?`<p class="notice" style="margin:6px 0">Djupkartan har rutor om ${fmt(dg.grid.cell,1)} m. Importera filen från Lakebook igen med <b>Ersätt djupdata</b> så blir den mer detaljerad (rutor om 2 m).</p>`:''}<div class="row dtog"><label><input type="checkbox" id="wvDImg" checked> Djupkarta</label><label><input type="checkbox" id="wvDLines" checked> Djupkurvor</label>${cp.length?'<label><input type="checkbox" id="wvDPts" checked> Fångstpunkter</label>':''}${masks.some(m=>normS(m.water)===normS(w)&&m.lat!=null)?'<label><input type="checkbox" id="wvDMask" checked> Mäskplatser</label>':''}</div>
          <p class="sub" style="margin:4px 0">Djupkarta från ${esc(dg.source||'ekolod')}: ${(dg.points||0).toLocaleString('sv')} mätpunkter, ${fmt(dg.grid.min,1)}–${fmt(dg.grid.max,1)} m, rutor om ${fmt(dg.grid.cell,1)} m. Tryck på kartan för att se djupet.</p>`
        :`<p class="sub" style="margin:4px 0">Har du ett Deeper-ekolod? Exportera mätdata från Lakebook (maps.deepersonar.com) som CSV och importera filen här, så visas djupkartan på sjön.</p>`}
        <div class="row"><label class="btn small">${dg?'Lägg till djupdata':'Importera djupdata (Deeper)'}<input type="file" accept=".csv,.txt,text/csv" id="wvDFile" hidden></label>${dg?'<label class="btn small">Ersätt djupdata<input type="file" accept=".csv,.txt,text/csv" id="wvDRepl" hidden></label><button type="button" class="btn small" id="wvDDel">Ta bort djupkartan</button>':''}${cp.length?`<button type="button" class="btn small" id="wvGpx">Exportera fångstpunkter (GPX)</button>`:''}</div>
        <span class="sub" id="wvDSt"></span>
        ${dg?depthBins(dg.grid,dd):''}
      </div>`})()}
    <h2 class="sec">Swims</h2>
    <p class="sub" style="margin:0">Tryck på ett swim för att visa dess pass nedan. Har du döpt samma plats olika? Dra <b>⠿</b> på ett swim och släpp det på det andra, så slås de ihop. ${noSwim?`${noSwim} pass saknar swim.`:''}</p>
    <div class="swims">${names.length?names.map(n=>{const r=findSwim(w,n),st=stat(n);return `<div class="swim${selSwim&&normS(selSwim)===normS(n)?' sel':''}" data-swim="${esc(n)}">
      <h3>${esc(n)}<span class="swimtag${r&&r.lat!=null?' ok':''}">${r?.area?.length>2?'Område, '+areaTxt(areaM2(r.area)):r&&r.lat!=null?'På kartan':'Ej utmarkerat'}</span></h3>
      <span class="sub">${st.ps.length} pass · ${st.fish} fisk · ${st.ps.length?pct(st.succ/st.ps.length)+' med fisk':'–'}${st.last?' · senast '+esc(st.last):''}${st.hn?` · ${fmt(st.h,1)} h när du flyttat mellan swim`:''}</span>
      ${r?.notes?`<span class="sub">${esc(r.notes.length>110?r.notes.slice(0,110)+'…':r.notes)}</span>`:''}
      ${(()=>{const ids=[...(r?.photos||[]),...envPhotos(w,n).map(x=>x.id)];return ids.length?`<div class="thumbs">${ids.slice(0,5).map(id=>`<img data-photo="${esc(id)}" alt="">`).join('')}</div>`:''})()}
      <div class="row"><button type="button" class="btn small" data-swedit="${esc(n)}">${r&&r.lat!=null?'Redigera':'Markera på kartan'}</button><button type="button" class="btn small" data-swkast="${esc(n)}">🎯 Kastvy</button>${names.length>1?`<button type="button" class="btn small drag" aria-label="Dra för att slå ihop ${esc(n)} med ett annat swim" title="Dra till ett annat swim för att slå ihop">⠿ Dra</button>`:''}</div></div>`}).join(''):'<p class="sub">Inga swims än. Lägg till ett med + Nytt swim, eller skriv swimmets namn när du registrerar ett pass.</p>'}</div>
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
  bindEnv(sh,w);
  bindWnotes(sh,w,()=>{const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y});
  hydrateImgs(sh);bindMarkThumbs(sh);
  sh.querySelectorAll('.swim .drag').forEach(h=>swimDrag(h,sh,w,selSwim));
  sh.querySelectorAll('[data-swim]').forEach(c=>c.onclick=e=>{if(e.target.closest('[data-swedit],[data-swkast],.drag'))return;const n=c.dataset.swim;const y=sh.scrollTop;openWaterView(w,selSwim&&normS(selSwim)===normS(n)?null:n);sh.scrollTop=y});
  sh.querySelectorAll('[data-swedit]').forEach(b=>b.onclick=()=>openSwimEdit(w,b.dataset.swedit));
  sh.querySelectorAll('[data-swkast]').forEach(b=>b.onclick=()=>openKast(w,b.dataset.swkast,()=>{const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y}));
  sh.querySelectorAll('.prow').forEach(r=>r.onclick=()=>openView(r.dataset.p,back));
  sh.querySelectorAll('[data-kpi]').forEach(k=>k.onclick=()=>{const t=k.dataset.kpi;
    if(t==='pass'){closeSheets();Object.assign(ui,{water:w,species:'',q:'',sort:'new'});$('#fq').value='';$('#fsort').value='new';setTab('pass');window.scrollTo(0,0)}
    else if(t==='succ')openFishList(w,'succ');else if(t==='fish')openFishList(w,'fish');
    else if(t==='big'&&big)openView(big.p.id,back,big.c.id)});
  const wa=$('#wvAll');if(wa)wa.onclick=()=>{const y=sh.scrollTop;openWaterView(w,null);sh.scrollTop=y};
  hydrateImgs(sh);
  // karta
  const pts=swims.filter(s=>normS(s.water)===normS(w)&&s.lat!=null);
  const ref=list.find(p=>p.lat!=null)||wiPos(w);
  const wnPts=wnotesFor(w).filter(n=>n.pos);
  renderFlowBox(w,list);renderSeaBox(w,list);
  {const imp=async(inp,merge)=>{const f=inp.files[0];inp.value='';if(!f)return;$('#wvDSt').textContent='Läser in djupdata…';
      try{const r=await importDepth(w,f,merge);toast(`${r.n.toLocaleString('sv')} mätpunkter importerade, ${fmt(r.grid.min,1)}–${fmt(r.grid.max,1)} m`);const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y}
      catch(e){$('#wvDSt').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
    const f1=$('#wvDFile');if(f1)f1.onchange=()=>imp(f1,true);const f2=$('#wvDRepl');if(f2)f2.onchange=()=>imp(f2,false);
    const dl=$('#wvDDel');if(dl)dl.onclick=async()=>{if(!confirm('Ta bort djupkartan för '+w+'?'))return;const g=depthFor(w);const t={id:g.id,deleted:true,updatedAt:new Date().toISOString()};await put('passes',t);all=all.filter(x=>x.id!==g.id).concat(t);refresh();autoSync();openWaterView(w,selSwim)};
    const gx=$('#wvGpx');if(gx)gx.onclick=()=>{const pts=[];for(const p of list)for(const c of p.catches||[])if(c.pos)pts.push({lat:c.pos.lat,lon:c.pos.lon,name:`${catchDate(c,p)} ${c.species||''}${c.weight!=null?' '+fmt(c.weight,3)+' kg':''}`.trim(),desc:[p.spot,c.bait].filter(Boolean).join(' · ')});
      for(const s0 of swims.filter(s=>normS(s.water)===normS(w)&&s.lat!=null))pts.push({lat:+s0.lat,lon:+s0.lon,name:'Swim: '+s0.name});gpxDownload(w+' fångstpunkter',pts);toast(`${pts.length} punkter exporterade`)}}
  if(window.L&&(pts.length||ref||wnPts.length||depthFor(w))){
    viewMap=L.map('wvMap',{scrollWheelZoom:true,wheelPxPerZoomLevel:90});addBase(viewMap);
    const b=[];
    for(const s0 of pts){const st=stat(s0.name);const col=selSwim&&normS(selSwim)===normS(s0.name)?'#e8590c':'#2f7d32';
      const isArea=s0.area?.length>2&&L.polygon;
      const mk=isArea?L.polygon(s0.area,{color:col,weight:2,fillColor:col,fillOpacity:.3}).addTo(viewMap):L.circleMarker([s0.lat,s0.lon],{radius:9,color:'#fff',weight:2,fillColor:col,fillOpacity:.95}).addTo(viewMap);
      if(mk.bindTooltip)mk.bindTooltip(esc(s0.name),isArea?{permanent:true,direction:'center',className:'areatip'}:{permanent:true,direction:'top',offset:[0,-8]});
      if(isArea)for(const v of s0.area)b.push(v);
      const pop=document.createElement('div');pop.innerHTML=`<b>${esc(s0.name)}</b><br>${st.ps.length} pass · ${st.fish} fisk<br>`;const a=document.createElement('a');a.href='#';a.textContent='Visa pass';a.onclick=e=>{e.preventDefault();openWaterView(w,s0.name)};pop.append(a);mk.bindPopup(pop);b.push([s0.lat,s0.lon])}
    const dg=depthFor(w),dl=dg?addDepthLayers(viewMap,dg.grid):{};
    if(dg&&!b.length){b.push(dl.bounds[0],dl.bounds[1])}
    const cpl=L.layerGroup?L.layerGroup():null;
    for(const p of list)for(const c of p.catches||[])if(c.pos){const big=isRegga(c);const cm=L.circleMarker([c.pos.lat,c.pos.lon],{radius:big?8:6,color:'#fff',weight:1.5,fillColor:big?'#d9480f':'#ff922b',fillOpacity:.95});
      const dd=dg?depthAt(dg.grid,c.pos.lat,c.pos.lon):null;cm.bindPopup(`<b>${catchTxt(c)}</b><br>${esc(catchDate(c,p))}${p.spot?' · '+esc(p.spot):''}${dd!=null?'<br>'+fmt(dd,1)+' m djup':''}`);if(cpl)cm.addTo(cpl)}
    if(cpl)cpl.addTo(viewMap);
    for(const n of wnPts){addWnoteMarker(viewMap,n,w,back);b.push([n.pos.lat,n.pos.lon])}
    const mpl=L.layerGroup?L.layerGroup():null;
    for(const m of masks.filter(x=>normS(x.water)===normS(w)&&x.lat!=null)){const mm=L.circleMarker([m.lat,m.lon],{radius:5,color:'#fff',weight:1,fillColor:'#9c36b5',fillOpacity:.85});mm.bindPopup(`<b>Mäskning ${esc(m.date)}</b><br>${(m.items||[]).map(itemTxt).join(', ')}`);if(mpl)mm.addTo(mpl)}
    if(mpl)mpl.addTo(viewMap);const mt=$('#wvDMask');if(mt&&mpl)mt.onchange=()=>{if(mt.checked)mpl.addTo(viewMap);else viewMap.removeLayer(mpl)};
    if(dg)viewMap.on('click',e=>{const dd=depthAt(dg.grid,e.latlng.lat,e.latlng.lng);if(dd!=null&&L.popup)L.popup().setLatLng(e.latlng).setContent(`Djup ≈ <b>${fmt(dd,1)} m</b>`).openOn(viewMap)});
    for(const [cls,key] of [['dstep','depthStep'],['dlabstep','depthLab'],['dbinstep','depthBin']])sh.querySelectorAll('.'+cls).forEach(sel=>sel.onchange=()=>{prefs[key]=sel.value;savePrefs();const y=sh.scrollTop;openWaterView(w,selSwim);sh.scrollTop=y});
    const tg=(id,ly)=>{const el=$(id);if(el&&ly)el.onchange=()=>{if(el.checked)ly.addTo(viewMap);else viewMap.removeLayer(ly)}};tg('#wvDImg',dl.img);tg('#wvDLines',dl.lines);tg('#wvDPts',cpl);
    if(b.length>1)viewMap.fitBounds(b,{padding:dg?[12,12]:wnPts.length?[56,56]:[40,40],maxZoom:18});else viewMap.setView(b[0]||[ref.lat,ref.lon],b.length?16:14);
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
      tgt.photos=[...(tgt.photos||[]),...(from.photos||[]).filter(id=>!(tgt.photos||[]).includes(id))];mergeViews(tgt,from);
      if(tgt.lat==null&&from.lat!=null){tgt.lat=from.lat;tgt.lon=from.lon;if(from.area)tgt.area=from.area}
      if(from.notes&&!(tgt.notes||'').includes(from.notes))tgt.notes=[tgt.notes,from.notes].filter(Boolean).join('\n\n');
      const t={id:from.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==from.id).concat(t);
    }
    tgt.updatedAt=now;await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
  }else if(from){
    const tgt={...structuredClone(from),name:toName,updatedAt:now};await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
  }
  let moved=0;
  for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,fromName,toName)){x.updatedAt=now;await put('passes',x);moved++}await renameIndivSpots(w,fromName,toName);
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
  $('#eGeo').onclick=()=>gpsPos().then(g=>setPos(g.lat,g.lon,true),e=>toast(e.message));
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
      tgt.photos=[...(tgt.photos||[]),...p.photos.filter(id=>!(tgt.photos||[]).includes(id))];mergeViews(tgt,p);
      if(tgt.lat==null&&num($('#e_lat').value)!=null){tgt.lat=num($('#e_lat').value);tgt.lon=num($('#e_lon').value);const ar=E.getArea?.();if(ar)tgt.area=ar}
      const nt=$('#sw_notes').value.trim();if(nt&&!(tgt.notes||'').includes(nt))tgt.notes=[tgt.notes,nt].filter(Boolean).join('\n\n');
      tgt.updatedAt=now;await put('passes',tgt);all=all.filter(x=>x.id!==tgt.id).concat(tgt);
      if(ex){const t={id:ex.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==ex.id).concat(t)}
      let moved=0;for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,oldName,tgt.name)){x.updatedAt=now;await put('passes',x);moved++}await renameIndivSpots(w,oldName,tgt.name);
      refresh();sh.hidden=true;if(map){rmMap(map);map=null;marker=null}E=null;toast(`Swimmen slogs ihop, ${moved} pass flyttades till ${tgt.name}`);autoSync();back();return;
    }
    p.name=nm;p.notes=$('#sw_notes').value;p.lat=num($('#e_lat').value);p.lon=num($('#e_lon').value);delete p._hintLat;delete p._hintLon;
    {const ar=E.getArea?E.getArea():null;if(ar){p.area=ar;const c=areaCentroid(ar);p.lat=+c[0].toFixed(5);p.lon=+c[1].toFixed(5)}else delete p.area}
    if(p.views){p.views=swimViews(p);if(!p.views.length)delete p.views}
    for(const [id,blob] of E.newBlobs)if(p.photos.includes(id))await put('photos',{id,blob});
    const now=new Date().toISOString();p.updatedAt=now;p.createdAt=p.createdAt||now;
    await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);
    if(ex)for(const id of ex.photos||[])if(!p.photos.includes(id))await del('photos',id);
    let moved=0;if(oldName&&normS(oldName)!==normS(nm))for(const x of [...passes,...masks])if(normS(x.water)===normS(w)&&renameSpot(x,oldName,nm)){x.updatedAt=now;await put('passes',x);moved++}await renameIndivSpots(w,oldName,nm);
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
  $('#eGeo').onclick=()=>gpsPos().then(g=>setPos(g.lat,g.lon,true),e=>toast(e.message));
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
    html+=`<figure class="tile" data-i="${i}">${it.c&&pbTags(it.c)?`<div class="tpb">${pbTags(it.c)}</div>`:''}<img data-photo="${esc(it.id)}" alt="" loading="lazy"><figcaption><b>${capTitle(it,false)}</b>${capIndiv(it)}<span>${esc(it.water||'')} · ${esc(shortDate(it.date))}</span></figcaption></figure>`;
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
/* Individens namn under bilden. På passbilder gäller det samma fiskar som rubriken räknar upp. */
function capIndiv(it){
  const cs=it.c?[it.c]:it.p?(it.p.catches||[]).slice(0,2):[];
  const n=[...new Set(cs.map(c=>c.indiv).filter(id=>id&&indivs.some(x=>x.id===id)))].map(indivName);
  return n.length?`<span class="capind">🐟 ${esc(n.join(', '))}</span>`:'';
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
    box.querySelector('#lbxCap').innerHTML=`<b>${capTitle(it)}</b>${capIndiv(it)}<span>${esc(it.water||'')}${src.spot?' · '+esc(src.spot):''} · ${esc(shortDate(it.date))}${det?' · '+det:''}</span>`;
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
  zoomArea(box.querySelector('.lbx-img'),go);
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
  const recap=new Map();for(const x of cs)if(x.c.indiv&&indivOwn(x.c.indiv).length>1)recap.set(x.c.indiv,(recap.get(x.c.indiv)||0)+1);
  const topInd=[...recap.entries()].sort((a,b)=>b[1]-a[1])[0];
  const ev=ps.flatMap(p=>p.events||[]);
  const mkg=masks.filter(m=>m.date&&m.date.startsWith(yr)).reduce((t,m)=>t+kgOf(m.items),0);
  const bm=mon.indexOf(Math.max(...mon));
  return {yr,passes:ps.length,blank:ps.filter(p=>!nCatch(p)).length,days:days.size,fish,species:sp.size,waters:new Set(ps.map(p=>p.water)).size,
    topSp:top(sp),topBait:top(bait),topWater:top(wat),mon,bestMonth:fish?bm:null,big,bigPh,pbs,regs,recapN:[...recap.values()].reduce((a,b)=>a+b,0),
    topInd:topInd?{name:indivName(topInd[0]),n:indivOwn(topInd[0]).length}:null,runs:ev.filter(e=>e.type==='run').length,lost:ev.filter(e=>e.type==='lost').length,maskKg:mkg};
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
      <div class="row wbtns"><button type="button" class="btn" id="yrPlay3">▶ Bläddra genom året</button><button type="button" class="btn" id="yrRap3">Säsongsbokslut</button><button type="button" class="btn" id="yrSave">Spara bild</button>${navigator.share?'<button type="button" class="btn primary" id="yrShare">Dela</button>':''}</div>`;
    const cv=$('#yrCanvas');await drawYear(cv,S,st);
    $('#yrYear').onchange=e=>{st.yr=e.target.value;draw()};
    $('#yrPlay3').onclick=()=>{d.close();openYearStory(st.yr)};$('#yrRap3').onclick=()=>{d.close();openReport(st.yr)};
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
  if(c.indiv){const L=indivOwn(c.indiv),i=L.findIndex(x=>x.c===c);if(L.length>1&&i>0)tags.push(`Fångad för ${ordSv(i+1)} gången`)}
  return {tags,indiv:c.indiv&&indivOwn(c.indiv).length>1?indivName(c.indiv):''}}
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
/* ---------- individen som bild att dela (samma stil som fångstkortet) ---------- */
async function drawIndiv(cv,i,o){
  const story=o.format!=='feed',W=1080,Hh=story?1920:1350;cv.width=W;cv.height=Hh;const x=cv.getContext('2d');
  try{await Promise.all(['700 80px "Barlow Condensed"','600 40px Barlow','500 30px Barlow'].map(f=>document.fonts.load(f)))}catch{}
  const FC='"Barlow Condensed",Barlow,system-ui,sans-serif',FB='Barlow,system-ui,sans-serif';
  const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#061726');g.addColorStop(.55,'#0d3550');g.addColorStop(.85,'#7a3d22');g.addColorStop(1,'#e8783a');x.fillStyle=g;x.fillRect(0,0,W,Hh);
  const sg=x.createRadialGradient(W/2,Hh*.93,10,W/2,Hh*.93,W*.7);sg.addColorStop(0,'rgba(255,210,150,.55)');sg.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=sg;x.fillRect(0,0,W,Hh);
  const t=(s,X,Y,f,col='#f3f7f6',al='left')=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.fillText(s,X,Y)};
  const fit=(s,maxW,f)=>{x.font=f;let str=String(s);while(x.measureText(str).width>maxW&&str.length>3)str=str.slice(0,-2);return str===String(s)?str:str.slice(0,-1)+'…'};
  const st=indivStats(i.id),L=st.L,phs=indivPhotos(i.id);
  let y=story?120:92;t('METEDAGBOKEN',64,y,`700 34px ${FC}`,'#ffb27a');t('INDIVID',W-64,y,`700 34px ${FC}`,'#ffb27a','right');
  y+=story?50:36;
  const ph=o.ph>=0?phs[o.ph]:null;const im=ph?await loadImg(await photoURL(ph.id)):null;
  if(im){const phH=story?820:520;x.save();rrect(x,64,y,W-128,phH,36);x.clip();const g=cropGeom(W-128,phH,im.width,im.height,indivCrop(i,ph.id));x.drawImage(im,64+g.L,y+g.T,g.Dw,g.Dh);x.restore();y+=phH+(story?150:116)}
  else y+=story?200:120;
  /* namn och art */
  let fs=story?132:110;x.font=`700 ${fs}px ${FC}`;while(x.measureText(i.name).width>W-128&&fs>60){fs-=6;x.font=`700 ${fs}px ${FC}`}t(i.name,64,y,`700 ${fs}px ${FC}`);
  y+=story?62:52;t(fit([i.species,o.hideWater?'':i.water].filter(Boolean).join(' · ')||'Fisk',W-128,`600 ${story?44:38}px ${FB}`),64,y,`600 ${story?44:38}px ${FB}`,'#ffd2a0');
  /* nyckeltal */
  y+=story?70:52;
  const span=st.first&&st.last&&st.first!==st.last?Math.round((new Date(st.last.d)-new Date(st.first.d))/864e5):0;
  const kp=[[String(st.n),(st.n===1?'fångst':'fångster')+(st.nExt?`, ${st.nExt} av andra`:'')],st.big&&[fmt(st.big.c.weight,3)+' kg','tyngst'],st.perYear!=null?[(st.perYear>=0?'+':'')+fmt(st.perYear,2)+' kg','per år']:span&&[span>730?fmt(span/365.25,1)+' år':span+' d','mellan första och senaste']].filter(Boolean);
  const kw=(W-128-(kp.length-1)*20)/kp.length,kh=story?150:128;
  kp.forEach(([v,l],n)=>{const X=64+n*(kw+20);x.save();rrect(x,X,y,kw,kh,26);x.fillStyle='rgba(255,255,255,.10)';x.fill();x.restore();
    t(fit(v,kw-36,`700 ${story?64:54}px ${FC}`),X+22,y+(story?78:66),`700 ${story?64:54}px ${FC}`);t(fit(l,kw-36,`500 26px ${FB}`),X+22,y+kh-28,`500 26px ${FB}`,'#ffd2a0')});
  y+=kh+(story?50:36);
  /* viktkurva */
  const ws=L.filter(z=>z.c.weight!=null);
  if(ws.length>=2&&Hh-y>(story?420:300)){const gh=story?200:150,gx=64,gw=W-128,t0=new Date(ws[0].d).getTime(),t1=new Date(ws[ws.length-1].d).getTime()||t0+1;
    const v0=Math.min(...ws.map(z=>z.c.weight)),v1=Math.max(...ws.map(z=>z.c.weight)),pad=(v1-v0)*.15||1;
    const px=z=>gx+30+(t1>t0?(new Date(z.d).getTime()-t0)/(t1-t0):.5)*(gw-60),py=z=>y+gh-20-((z.c.weight-(v0-pad))/((v1+pad)-(v0-pad)))*(gh-40);
    t('Vikt över tid',64,y,`500 28px ${FB}`,'#ffb27a');y+=20;
    x.strokeStyle='#ff9a4d';x.lineWidth=6;x.lineJoin='round';x.beginPath();ws.forEach((z,n)=>n?x.lineTo(px(z),py(z)):x.moveTo(px(z),py(z)));x.stroke();
    for(const z of ws){x.fillStyle='#fff';x.beginPath();x.arc(px(z),py(z),10,0,7);x.fill()}
    const lb=(z,al)=>t(fmt(z.c.weight,1)+' kg · '+z.d.slice(0,4),px(z),py(z)+(py(z)>y+gh/2?-24:50),`600 26px ${FB}`,'#e9eef0',al);
    lb(ws[0],'left');lb(ws[ws.length-1],'right');y+=gh+(story?40:24)}
  /* fångsterna */
  const rows=[...L].reverse(),rh=story?62:54,room=Math.max(0,Math.floor((Hh-y-100)/rh));
  if(room){t('Fångster',64,y,`500 28px ${FB}`,'#ffb27a');y+=story?54:46;
    for(const z of rows.slice(0,room)){t(shortDate(z.d)+(z.ext?' · annan fiskare':''),64,y,`600 ${story?36:32}px ${FB}`,'#e9eef0');t(z.c.weight!=null?fmt(z.c.weight,3)+' kg':'ej vägd',W-64,y,`700 ${story?44:38}px ${FC}`,'#f3f7f6','right');y+=rh}
    if(rows.length>room)t(`+ ${rows.length-room} till`,64,y-8,`500 26px ${FB}`,'#ffd2a0')}
  t('Gjord med Metedagboken',W/2,Hh-56,`600 30px ${FB}`,'rgba(255,255,255,.85)','center');
}
function openIndivCard(id){
  const i=indivs.find(x=>x.id===id);if(!i)return;const d=$('#yrDlg'),phs=indivPhotos(id),n=phs.length;
  const big=indivStats(id).big,ci=i.cover?phs.findIndex(p=>p.id===i.cover):-1,bi=ci>=0?ci:big?phs.findIndex(p=>cPhotos(big.c).includes(p.id)):-1;
  const st={format:'story',ph:n?Math.max(0,bi):-1,hideWater:true};
  const draw=async()=>{
    $('#yrBody').innerHTML=`<h2 id="yrTitle" tabindex="-1" autofocus>Dela ${esc(i.name)}</h2>
      <div class="row yrctl"><div class="pseg"><button type="button" role="radio" aria-checked="${st.format==='story'}" data-yf="story">Story 9:16</button><button type="button" role="radio" aria-checked="${st.format==='feed'}" data-yf="feed">Inlägg 4:5</button></div>
        ${n?`<select id="icPh" aria-label="Bild">${phs.map((p,k)=>`<option value="${k}"${st.ph===k?' selected':''}>Bild ${k+1}: ${esc(p.d)}${p.side?' · '+SIDE_LBL[p.side]:''}</option>`).join('')}<option value="-1"${st.ph<0?' selected':''}>Ingen bild</option></select>`:''}</div>
      <div class="row yropt"><label><input type="checkbox" id="icHide"${st.hideWater?' checked':''}> Dölj vattennamn</label></div>
      <div class="yrprev"><canvas id="yrCanvas"></canvas></div>
      <p class="sub">${n?'':'Individen har inga bilder än. '}Bilden skapas på telefonen och delas bara om du själv väljer det.</p>
      <div class="row wbtns"><button type="button" class="btn" id="yrSave">Spara bild</button>${navigator.share?'<button type="button" class="btn primary" id="yrShare">Dela</button>':''}</div>`;
    const cv=$('#yrCanvas');await drawIndiv(cv,i,st);
    $('#yrBody').querySelectorAll('[data-yf]').forEach(b=>b.onclick=()=>{st.format=b.dataset.yf;draw()});
    if($('#icPh'))$('#icPh').onchange=e=>{st.ph=+e.target.value;draw()};
    $('#icHide').onchange=e=>{st.hideWater=e.target.checked;draw()};
    const blob=()=>new Promise(r=>cv.toBlob(r,'image/jpeg',.92));const name=`${i.name.replace(/[^\wåäöÅÄÖ-]+/g,'-')}.jpg`;
    $('#yrSave').onclick=async()=>{const b=await blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
    if($('#yrShare'))$('#yrShare').onclick=async()=>{const b=await blob(),f=new File([b],name,{type:'image/jpeg'});
      try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:i.name});else $('#yrSave').click()}catch(e){if(e.name!=='AbortError')$('#yrSave').click()}};
  };
  draw();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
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
/* ---------- Säsongsbokslut: året mot förra året (eller snittet av tidigare år), privat och utskrivbart.
   Wrapped (Mitt fiskeår) är festen att dela; bokslutet är siffrorna. Bara egna fiskar (inte c.angler). */
/* Filter i bokslutet (vatten och art). Artfiltret räknar spegel-, fjäll- och läderkarp som karp (spMatch). */
let rapF={w:'',sp:''};
const rapOwn=c=>c.species&&!c.angler&&(!rapF.sp||spMatch(c.species,rapF.sp));
function rapOpts(){const P=passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live&&p.date),W=new Map(),S=new Map();
  for(const p of P){if(p.water)W.set(p.water,(W.get(p.water)||0)+1);for(const c of p.catches||[])if(c.species&&!c.angler){const k=baseName(c.species);S.set(k,(S.get(k)||0)+cnt(c))}}
  const so=m=>[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'sv')).map(x=>x[0]);
  const sp=so(S);if(!sp.includes('Karp')&&sp.some(x=>/(spegel|fjäll|läder)karp$/i.test(x)))sp.push('Karp');
  return {w:so(W),sp}}
const rapYears=()=>[...new Set(passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live&&p.date).map(p=>p.date.slice(0,4)))].sort();
function rapStats(ys){ys=ys.map(String);
  const inY=d=>ys.some(y=>d.startsWith(y));
  const P=passes.filter(p=>!p.pbOnly&&!p.sample&&!p.live&&p.date&&(!rapF.w||normS(p.water)===normS(rapF.w))),ps=P.filter(p=>inY(p.date));
  /* fiskarna räknas efter fångstdatum (inte passets), så att en fisk aldrig hamnar på fel år */
  const cs=P.flatMap(p=>(p.catches||[]).filter(rapOwn).map(c=>({c,p,d:catchDate(c,p)}))).filter(x=>inY(x.d));
  const own=p=>(p.catches||[]).filter(rapOwn);
  const timed=ps.filter(p=>p.start&&p.end);
  const days=new Set();for(const p of ps)for(const d of passDays(p))if(inY(d))days.add(d);
  const w=cs.filter(x=>x.c.weight!=null&&!(x.c.count>1)).sort((a,b)=>b.c.weight-a.c.weight);
  const mon=Array(12).fill(0);for(const x of cs)mon[+x.d.slice(5,7)-1]+=cnt(x.c);
  return {ys,n:ys.length,ps,cs,timed:timed.length,fish:cs.reduce((t,x)=>t+cnt(x.c),0),hrs:timed.reduce((t,p)=>t+passLen(p),0),fishT:timed.reduce((t,p)=>t+own(p).reduce((s,c)=>s+cnt(c),0),0),
    days:days.size,blank:ps.filter(p=>!own(p).length).length,regs:cs.filter(x=>isRegga(x.c)).length,species:new Set(cs.map(x=>baseName(x.c.species))).size,waters:new Set(ps.map(p=>p.water)).size,
    avgW:w.length?w.reduce((t,x)=>t+x.c.weight,0)/w.length:null,big:w[0]||null,mon}}
const rapPer10=(f,h)=>h>0?f/h*10:null;
function rapDelta(a,b,dec=0,unit='',inv=false){if(a==null||b==null)return '<span class="rpd">–</span>';const d=a-b;if(Math.abs(d)<Math.pow(10,-dec)/2)return '<span class="rpd">±0</span>';
  return `<span class="rpd ${(inv?d<0:d>0)?'up':'down'}">${d>0?'+':'−'}${fmt(Math.abs(d),dec)}${unit}</span>`}
function rapGroup(S,key){const m=new Map(),g=k=>m.get(k)||m.set(k,{k,ps:0,hrs:0,fT:0,fish:0,ws:[],big:null,regs:0}).get(k);
  if(key==='water')for(const p of S.ps){const o=g(p.water||'–'),f=(p.catches||[]).filter(rapOwn);o.ps++;if(p.start&&p.end){o.hrs+=passLen(p);o.fT+=f.reduce((t,c)=>t+cnt(c),0)}}
  for(const x of S.cs){const o=g(key==='water'?(x.p.water||'–'):baseName(x.c.species));o.fish+=cnt(x.c);if(isRegga(x.c))o.regs++;
    if(x.c.weight!=null&&!(x.c.count>1)){o.ws.push(x.c.weight);if(!o.big||x.c.weight>o.big.weight)o.big=x.c}}
  for(const o of m.values())o.avg=o.ws.length?o.ws.reduce((a,b)=>a+b)/o.ws.length:null;
  return m}
function rapMonSvg(A,B){const W=640,H=170,bw=W/12,bv=B?B.mon.map(v=>v/B.n):null,mx=Math.max(1,...A.mon,...(bv||[]));
  let s=`<svg viewBox="0 0 ${W} ${H+26}" class="rpmon" role="img" aria-label="Fiskar per månad"><line x1="0" x2="${W}" y1="${H}" y2="${H}" class="rpax"/>`;
  for(let i=0;i<12;i++){const x=i*bw,ha=A.mon[i]/mx*(H-18),one=!bv;
    if(bv&&bv[i]){const hb=bv[i]/mx*(H-18);s+=`<rect x="${x+bw*.14}" y="${H-hb}" width="${bw*.34}" height="${hb}" rx="3" class="rpb" data-tip="${esc(rapLbl(B))}: ${fmt(bv[i],B.n>1?1:0)} fiskar" tabindex="0"/>`}
    if(A.mon[i]){const bx=one?x+bw*.25:x+bw*.52,ww=one?bw*.5:bw*.34;s+=`<rect x="${bx}" y="${H-ha}" width="${ww}" height="${ha}" rx="3" class="rpa"/><text x="${bx+ww/2}" y="${H-ha-5}" class="rpv">${A.mon[i]}</text>`}
    s+=`<text x="${x+bw/2}" y="${H+19}" class="rpml">${MONL[i]}</text>`}
  return s+'</svg>'}
const rapLbl=B=>!B?'':B.n===1?B.ys[0]:`snitt ${B.ys[0]}–${B.ys[B.ys.length-1]}`;
function rapHtml(y,cmp){y=String(y);const A=rapStats([y]),PBx=computePB();
  const earlier=rapYears().filter(x=>x<y);
  const cys=cmp==='avg'?earlier:cmp&&cmp!=='none'?[cmp]:[];const B=cys.length?rapStats(cys):null,bn=B?B.n:1,bl=rapLbl(B);
  const bd=v=>bn>1?1:v;   /* decimaler för snitt av flera år */
  const kp=(l,a,b,dec=0,unit='',inv=false,bdec=dec)=>{const f=(v,d)=>v==null?'–':fmt(v,d)+unit;
    return `<tr><th>${l}</th><td><b>${f(a,dec)}</b></td>${B?`<td>${f(b,bdec)}</td><td>${rapDelta(a,b,Math.max(dec,bdec),unit===' %'?' %-enh':unit,inv)}</td>`:''}</tr>`};
  const cnt1=(l,a,b)=>kp(l,a,B?b/bn:null,0,'',false,bd(0));
  const pa=rapPer10(A.fishT,A.hrs),pb=B&&rapPer10(B.fishT,B.hrs);
  /* timmar finns bara för pass med start- och sluttid; jämför bara när nästan alla pass har tider (gissar aldrig) */
  const cov=S=>S&&S.ps.length?S.timed/S.ps.length:0,full=x=>x>=.8,okCmp=full(cov(A))&&(!B||full(cov(B)));
  const hrsRow=(l,a,b,dec)=>{const f=(v,d)=>v==null?'–':fmt(v,d),sub=S=>S.timed<S.ps.length?`<br><span class="rpsub">${S.timed} av ${S.ps.length} pass</span>`:'';
    return `<tr><th>${l}</th><td><b>${f(a,dec)}</b>${sub(A)}</td>${B?`<td>${f(b,bn>1&&!dec?1:dec)}${sub(B)}</td><td>${okCmp?rapDelta(a,b,Math.max(dec,bn>1?1:0)):'<span class="rpd" title="För få pass med tider för att jämföra">–</span>'}</td>`:''}</tr>`};
  const kpis=`${cnt1('Pass',A.ps.length,B&&B.ps.length)}${hrsRow('Timmar vid vattnet',Math.round(A.hrs),B&&B.hrs/bn,0)}${cnt1('Dagar vid vattnet',A.days,B&&B.days)}${cnt1('Fiskar',A.fish,B&&B.fish)}
    ${hrsRow('Fisk per 10 h',pa,pb,1)}${kp('Blankpass',A.ps.length?A.blank/A.ps.length*100:null,B&&B.ps.length?B.blank/B.ps.length*100:null,0,' %',true)}
    ${cnt1('Reggor',A.regs,B&&B.regs)}${cnt1('Arter',A.species,B&&(bn>1?B.ys.reduce((t,x)=>t+rapStats([x]).species,0):B.species))}${cnt1('Vatten',A.waters,B&&(bn>1?B.ys.reduce((t,x)=>t+rapStats([x]).waters,0):B.waters))}
    ${kp('Snittvikt (vägda)',A.avgW,B&&B.avgW,1,' kg')}${(()=>{const f=x=>x?`<b>${fmt(x.c.weight,3)} kg</b><br><span class="rpsub">${esc(baseName(x.c.species))}<br>${+x.d.slice(8,10)} ${MONL[+x.d.slice(5,7)-1]}</span>`:'–';
      return `<tr><th>Största</th><td>${f(A.big)}</td>${B?`<td>${f(B.big).replace(/<\/?b>/g,'')}</td><td>${rapDelta(A.big&&A.big.c.weight,B.big&&B.big.c.weight,3,' kg')}</td>`:''}</tr>`})()}`;
  /* mål för året */
  const rules=yearRules(getGoals(+y));
  const goals=rules.map(r=>{const R=ruleProgress(r,+y),b=R.best;
    return `<li class="rpgoal${R.done?' ok':''}"><span class="rpgi" aria-hidden="true">${R.done?'✓':'–'}</span><span><b>${esc(ruleTxt(r,+y))}</b><br><span class="sub">${R.done?(b?`Klart. Bästa: ${esc(b.c.species)}${b.c.weight!=null?' '+fmt(b.c.weight,3)+' kg':''}, ${esc(shortDate(b.d))}`:'Klart.')
      :R.near?`Inte nått. Närmast: ${esc(R.near.c.species)}${R.near.c.weight!=null?' '+fmt(R.near.c.weight,3)+' kg':''} (${Math.round(R.near.q*100)} %)`:`Inte nått. ${R.parts.map(p=>`${p.v} av ${p.goal}${p.l?' '+p.l:''}`).join(', ')}.`}</span></span></li>`}).join('');
  /* per vatten och art */
  const WA=rapGroup(A,'water'),WB=B?rapGroup(B,'water'):null,SA=rapGroup(A,'sp'),SB=B?rapGroup(B,'sp'):null;
  const wrows=[...WA.values()].sort((a,b)=>b.fish-a.fish||b.ps-a.ps).map(o=>{const ob=WB&&WB.get(o.k),r=rapPer10(o.fT,o.hrs),rb=ob&&rapPer10(ob.fT,ob.hrs);
    return `<tr><th>${esc(o.k)}</th><td>${o.ps}</td><td>${Math.round(o.hrs)}</td><td><b>${o.fish}</b></td><td>${r==null?'–':fmt(r,1)}</td>${B?`<td>${ob?rapDelta(r,rb,1):'<span class="rpd new">nytt</span>'}</td>`:''}<td class="rpw">${o.big?fmt(o.big.weight,3)+' kg':'–'}</td></tr>`}).join('');
  const isPB=c=>{const b=PBx[(c.species||'').trim()];return !!(b&&b.w&&b.w.c===c)};
  const srows=[...SA.values()].sort((a,b)=>b.fish-a.fish).map(o=>{const ob=SB&&SB.get(o.k);
    return `<tr><th>${esc(o.k)}</th><td><b>${o.fish}</b></td>${B?`<td>${ob?fmt(ob.fish/bn,bd(0)):0}</td>`:''}<td>${o.avg==null?'–':fmt(o.avg,1)}</td>${B?`<td>${ob&&ob.avg!=null&&o.avg!=null?rapDelta(o.avg,ob.avg,1):''}</td>`:''}<td class="rpw">${o.big?fmt(o.big.weight,3)+' kg':'–'}${o.big&&isPB(o.big)?' <span class="rppb">PB</span>':''}</td><td>${o.regs||''}</td></tr>`}).join('');
  /* individer */
  const ids=[...new Set(A.cs.map(x=>x.c.indiv).filter(Boolean))].filter(id=>indivs.some(i=>i.id===id));
  const ir=ids.map(id=>{const L=indivOwn(id).filter(z=>!z.c.angler),inY=L.filter(z=>z.d.startsWith(y));if(!inY.length)return null;const prev=L.filter(z=>z.d<inY[0].d).pop(),last=inY[inY.length-1];
    return {id,L,prev,last,first:L[0],dw:prev&&prev.c.weight!=null&&last.c.weight!=null?last.c.weight-prev.c.weight:null}}).filter(Boolean).sort((a,b)=>b.L.length-a.L.length||(b.dw||0)-(a.dw||0));
  const rec=ir.filter(r=>r.prev);
  const irows=rec.map(r=>`<tr><th><a href="#" data-rpind="${esc(r.id)}">${esc(indivName(r.id))}</a></th><td>${r.L.length}</td><td class="rpf1">${esc(r.first.d.slice(0,4))}</td><td>${r.prev.c.weight!=null?fmt(r.prev.c.weight,3):'–'} → <b>${r.last.c.weight!=null?fmt(r.last.c.weight,3):'–'}</b></td><td>${r.dw==null?'–':rapDelta(r.dw,0,2,' kg')}</td></tr>`).join('');
  /* personbästa och beten */
  const pbs=Object.entries(PBx).filter(([s,b])=>b.w&&A.cs.some(x=>x.c===b.w.c)).map(([s,b])=>({s,c:b.w.c,p:b.w.p})).sort((a,b)=>b.c.weight-a.c.weight);
  const bm=new Map();for(const x of A.cs)if(x.c.bait)bm.set(x.c.bait,(bm.get(x.c.bait)||0)+cnt(x.c));
  const bt=[...bm.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6),bmx=bt.length?bt[0][1]:1;
  const opts=rapYears().filter(x=>x!==y).reverse();
  return `<div class="rphead"><div><p class="rpk">Säsongsbokslut</p><h2 id="rpTitle" tabindex="-1">${y}${rapF.w||rapF.sp?` <span class="rpfil">${[rapF.w,rapF.sp].filter(Boolean).map(esc).join(' · ')}</span>`:''}${B?` <span class="sub">jämfört med ${esc(bl)}</span>`:''}</h2></div>
    <div class="row rpbtn"><select id="rpYear" aria-label="År">${rapYears().reverse().map(x=>`<option${x===y?' selected':''}>${x}</option>`).join('')||`<option>${y}</option>`}</select>
      <select id="rpCmp" aria-label="Jämför med">${opts.map(x=>`<option value="${x}"${cmp===x?' selected':''}>mot ${x}</option>`).join('')}${earlier.length>1?`<option value="avg"${cmp==='avg'?' selected':''}>mot snittet av tidigare år</option>`:''}<option value="none"${!B?' selected':''}>ingen jämförelse</option></select>
      ${(()=>{const O=rapOpts();return `<select id="rpWater" aria-label="Vatten"><option value="">Alla vatten</option>${O.w.map(x=>`<option${x===rapF.w?' selected':''}>${esc(x)}</option>`).join('')}</select><select id="rpSp" aria-label="Art"><option value="">Alla arter</option>${O.sp.map(x=>`<option${x===rapF.sp?' selected':''}>${esc(x)}</option>`).join('')}</select>`})()}
      <button type="button" class="btn small" id="rpPrint">🖨 Skriv ut / PDF</button><button type="button" class="btn small" id="rpStory">▶ Wrapped</button><button type="button" class="btn small" id="rpClose" aria-label="Stäng">✕ Stäng</button></div></div>
  ${!A.ps.length?`<div class="empty">Inga pass ${y}${rapF.w?' i '+esc(rapF.w):''}.</div>`:`
  <section><h3>Året i siffror</h3><div class="rptw"><table class="rpt rpkpi"><thead><tr><th></th><th>${y}</th>${B?`<th>${esc(bl)}</th><th>Skillnad</th>`:''}</tr></thead><tbody>${kpis}</tbody></table></div>
    <p class="sub rpnote">Timmar och fisk per 10 h räknas bara på pass med start- och sluttid (${A.timed} av ${A.ps.length} i ${y}${B?`, ${B.timed} av ${B.ps.length} ${bn>1?'tidigare':'i '+esc(bl)}`:''}). De jämförs bara när minst 80 % av passen har tider. Sällskapets fiskar räknas inte.${rapF.sp?` Blankpass är pass utan ${esc(rapF.sp.toLowerCase())}.`:''}${B&&bn>1?' Snittet är antal per år.':''}${noTimeItems(y).length?` <button type="button" class="btn small" id="rpNt">Fyll i tider (${noTimeItems(y).length} pass)</button>`:''}</p></section>
  ${A.fish?`<section><h3>Månad för månad</h3>${B?`<div class="rplg"><span><i class="rpa"></i>${y}</span><span><i class="rpb"></i>${esc(bl)}</span></div>`:''}${rapMonSvg(A,B)}</section>`:''}
  ${goals&&!rapF.w&&!rapF.sp?`<section><h3>Årets mål</h3><ul class="rpgoals">${goals}</ul></section>`:''}
  ${rapF.w?'':`<section><h3>Per vatten</h3><div class="rptw"><table class="rpt"><thead><tr><th>Vatten</th><th>Pass</th><th>Tim</th><th>Fisk</th><th>/10 h</th>${B?`<th>mot ${esc(bl)}</th>`:''}<th class="rpw">Största</th></tr></thead><tbody>${wrows}</tbody></table></div></section>`}
  ${srows?`<section><h3>Per art</h3><div class="rptw"><table class="rpt"><thead><tr><th>Art</th><th>${y}</th>${B?`<th>${esc(bl)}</th>`:''}<th>Snitt kg</th>${B?`<th>mot ${esc(bl)}</th>`:''}<th class="rpw">Största</th><th>Reggor</th></tr></thead><tbody>${srows}</tbody></table></div></section>`:''}
  ${ir.length?`<section><h3>Individer och återfångster</h3><p>${ir.length} ${ir.length===1?'känd individ':'kända individer'} fångade ${y}: <b>${rec.length} återfångade</b> från tidigare och <b>${ir.length-rec.length} nya</b>.</p>
    ${irows?`<div class="rptw"><table class="rpt"><thead><tr><th>Individ</th><th>Fångster</th><th class="rpf1">Först</th><th>Kg förra → ${y}</th><th>Ändring</th></tr></thead><tbody>${irows}</tbody></table></div>`:''}</section>`:''}
  <div class="rpcols">
    <section><h3>Nya personbästa</h3>${pbs.length?`<ul class="rplist">${pbs.map(x=>`<li><b>${esc(x.s)} ${fmt(x.c.weight,3)} kg</b><span class="sub">${esc(shortDate(catchDate(x.c,x.p)))} · ${esc(x.p.water||'')}</span></li>`).join('')}</ul>`:`<p class="sub">Inga nya personbästa ${y}.</p>`}</section>
    ${bt.length?`<section><h3>Beten som gav fisk</h3>${bt.map(([k,v])=>`<div class="frow rpfr"><span>${esc(k)}</span><span class="rpbar"><i style="width:${v/bmx*100}%"></i></span><span>${v}</span></div>`).join('')}</section>`:''}
  </div>`}
  <p class="sub rpfoot">Räknat på enheten från dina egna pass. Inget lämnar telefonen. Metedagboken ${new Date().toLocaleDateString('sv-SE')}.</p>`}
function openReport(yr){
  const ys=rapYears();yr=String(yr||ys[ys.length-1]||new Date().getFullYear());
  const prev=y=>{const e=rapYears().filter(x=>x<y);return e.length?e[e.length-1]:'none'};
  const st={y:yr,cmp:prev(yr)};rapF={w:'',sp:''};
  navPush({t:'lbx'});
  const ov=document.createElement('div');ov.className='rapov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Säsongsbokslut');
  ov.innerHTML='<div class="rap" id="rap"></div>';document.body.append(ov);document.body.style.overflow='hidden';document.documentElement.classList.add('rapping');
  const close=fromNav=>{if(!ov.isConnected)return;ov.remove();document.body.style.overflow='';document.documentElement.classList.remove('rapping');document.removeEventListener('keydown',key,true);lbxClose=null;if(fromNav!==true)navBack(()=>{})};
  lbxClose=close;
  const key=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',key,true);
  const draw=()=>{const el=ov.querySelector('#rap');el.innerHTML=rapHtml(st.y,st.cmp);
    el.querySelector('#rpYear').onchange=e=>{st.y=e.target.value;st.cmp=prev(st.y);draw()};
    el.querySelector('#rpCmp').onchange=e=>{st.cmp=e.target.value;draw()};
    el.querySelector('#rpWater').onchange=e=>{rapF.w=e.target.value;draw()};el.querySelector('#rpSp').onchange=e=>{rapF.sp=e.target.value;draw()};
    el.querySelector('#rpPrint').onclick=()=>window.print();
    el.querySelector('#rpStory').onclick=()=>{close();openYearStory(st.y)};
    el.querySelector('#rpClose').onclick=close;
    const nt=el.querySelector('#rpNt');if(nt)nt.onclick=()=>openNoTimes(st.y,draw);
    el.querySelectorAll('[data-rpind]').forEach(a=>a.onclick=e=>{e.preventDefault();const id=a.dataset.rpind;close();setTimeout(()=>openIndView(id),0)});
    ov.scrollTop=0;};
  draw();ov.querySelector('#rpTitle').focus({preventScroll:true});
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
  if(S.topInd){const id=indivs.find(i=>i.name===S.topInd.name)?.id,p0=id?(indivs.find(i=>i.id===id).cover?indivCover(id):indivPhotos(id).find(x=>!x.ext)):null;slides.push(`<div class="ys-photo">${p0?img(p0.id,'ys-bg'):''}<div class="ys-over"><p class="ys-k">Mest återfångade</p><p class="ys-mega2">${esc(S.topInd.name)}</p><p class="ys-p">Fångad ${S.topInd.n} gånger totalt</p></div></div>`)}
  {const pm=new Map(),am=new Map();
    for(const p of ps){for(const n of companyList(p)){const k=normS(n);if(!pm.has(k))pm.set(k,{n,c:0});pm.get(k).c++}
      for(const c of p.catches||[])if(c.angler&&c.species){const k=normS(c.angler);if(!am.has(k))am.set(k,{n:c.angler,c:0,big:null,p:null,ph:[]});const a=am.get(k);a.c+=c.count>1?c.count:1;{const f=cPhotos(c)[0];if(f)a.ph.push({f,w:c.weight||0})}if(c.weight!=null&&!(c.count>1)&&(!a.big||c.weight>a.big.weight)){a.big=c;a.p=p}}}
    const shared=ps.filter(p=>companyList(p).length).length;
    if(pm.size||am.size){const ppl=[...pm.values()].sort((a,b)=>b.c-a.c).slice(0,5),an=[...am.values()].sort((a,b)=>b.c-a.c).slice(0,5);
      slides.push(`<div class="ys-c"><p class="ys-k">Sällskapet</p><h2 class="ys-h">Du fiskade inte bara ensam</h2>${shared?`<p class="ys-p">${shared} av ${ps.length} pass med sällskap.</p>`:''}${ppl.length?`<div class="ys-list">${ppl.map(x=>`<div class="ys-li"><span class="ys-th none">👥</span><span><b>${esc(x.n)}</b><br><span class="ys-s">${x.c} pass tillsammans</span></span></div>`).join('')}</div>`:''}${an.length?`<p class="ys-p" style="margin-top:22px">Fiskar som andra fick</p><div class="ys-list">${an.map(x=>{const ph=x.ph.sort((a,b)=>b.w-a.w).slice(0,4);return `<div class="ys-ang"><div class="ys-li">${ph.length?img(ph[0].f,'ys-th'):'<span class="ys-th none">🐟</span>'}<span><b>${esc(x.n)}: ${x.c} ${x.c===1?'fisk':'fiskar'}</b>${x.big?`<br><span class="ys-s">Största ${esc(x.big.species)} ${fmt(x.big.weight,3)} kg · ${esc(x.p.water)}</span>`:''}</span></div>${ph.length>1?`<div class="ys-angph">${ph.slice(1).map(y=>img(y.f,'ys-th')).join('')}</div>`:''}</div>`}).join('')}</div>`:''}</div>`)}}
  if(S.runs||S.maskKg>=1||S.topBait)slides.push(`<div class="ys-c"><p class="ys-k">Bakom kulisserna</p>${S.topBait?`<p class="ys-p">Bästa bete</p><p class="ys-h2">${esc(S.topBait[0])}</p><p class="ys-s">${S.topBait[1]} fiskar</p>`:''}${S.runs?`<p class="ys-p" style="margin-top:28px">Runs</p><p class="ys-h2">${S.runs}${S.lost?` <span class="ys-s">· ${S.lost} tappade</span>`:''}</p>`:''}${S.maskKg>=1?`<p class="ys-p" style="margin-top:28px">Mäskat</p><p class="ys-h2">${fmt(S.maskKg,0)} kg</p>`:''}</div>`);
  if(withPh.length>=2)slides.push(`<div class="ys-c ys-mos"><p class="ys-k">Året i bilder</p><div class="ys-grid g${Math.min(withPh.length,9)>4?3:2}">${withPh.slice(0,9).map(x=>img(ph(x))).join('')}</div></div>`);
  slides.push(`<div class="ys-c"><p class="ys-k">Ditt fiskeår ${yr}</p><h2 class="ys-h">Dela med dig</h2><p class="ys-p">Skapa en bild med årets höjdpunkter att lägga upp i sociala medier.</p><button type="button" class="btn primary big" id="ysShare">Skapa bild</button><button type="button" class="btn big ys-again" id="ysRap">Säsongsbokslut</button><button type="button" class="btn big ys-again" id="ysAgain">Börja om</button></div>`);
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
    const sh=$('#ysShare');if(sh){el.querySelector('.ys-nav').hidden=true;sh.onclick=()=>{close();openYear(yr)};$('#ysAgain').onclick=()=>{i=0;draw()};$('#ysRap').onclick=()=>{close();openReport(yr)}}
    clearTimeout(timer);if(i<slides.length-1)timer=setTimeout(()=>go(1),7000)};
  const go=d=>{const n=i+d;if(n<0)return;if(n>=slides.length){close();return}i=n;draw()};
  const key=e=>{if(el.hidden)return;if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key==='Escape')close()};
  let sx=null;el.ontouchstart=e=>{sx=e.touches[0].clientX};el.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){e.preventDefault();go(dx<0?1:-1)}sx=null};
  function close(){clearTimeout(timer);if(au){au.pause();au=null}el.hidden=true;document.body.style.overflow='';document.removeEventListener('keydown',key)}
  document.addEventListener('keydown',key);el.hidden=false;document.body.style.overflow='hidden';draw();music();
}
function renderYearBox(){const el=$('#yrBox');if(!el)return;const y=new Date().getFullYear(),m=new Date().getMonth();const yr=m===0?y-1:y;
  if(!passes.some(p=>!p.pbOnly&&!p.sample&&p.date&&p.date.startsWith(String(yr)))){el.innerHTML='';return}
  el.innerHTML=`<div class="yrbanner"><span>🎉</span><span><b>Mitt fiskeår ${yr}</b><br><span class="sub">Bläddra genom året, skapa en bild att dela eller se bokslutet</span></span><span class="yrbtns"><button type="button" class="btn small" id="yrPlay">▶ Bläddra</button><button type="button" class="btn small" id="yrOpen">Skapa bild</button><button type="button" class="btn small" id="yrRap">Bokslut</button></span></div>`;
  $('#yrOpen').onclick=()=>openYear(yr);$('#yrRap').onclick=()=>openReport(yr);$('#yrPlay').onclick=()=>openYearStory(yr);yrBannerTap(el,yr);setTimeout(ysPrefetch,1500)}
/* Ett tryck var som helst på bannern gör samma sak som ▶ Bläddra (utom på knapparna). */
function yrBannerTap(box,yr){const b=box.querySelector('.yrbanner');if(!b)return;b.classList.add('tap');
  b.onclick=e=>{if(e.target.closest('button'))return;openYearStory(yr)}}
