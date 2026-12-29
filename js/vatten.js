/* Metedagboken – Säsongshjulet, vädret dagarna före, vattenföring, vattenstånd, djupkarta, hitta tillbaka, platser och namnbyte på vatten.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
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
   <details class="wabout"><summary>Hur fungerar hjulet?</summary><p>Hjulet utgår från en <b>grunddata</b>: allmänna erfarenheter av när olika arter brukar ta, och när de stora fiskarna brukar fångas. Den ändras successivt efter <b>dina egna registreringar</b>. Ju fler pass du loggar en viss tid på året, desto mer bygger hjulet på dina egna resultat och desto mindre på grunddatan. Randiga fält visar var det ännu finns få egna pass.</p><p><b>Mina planer</b> (under listan) är resor, fisketurer och mäskningsperioder du lägger in själv. De ritas som en färgad kontur ovanpå ringarna och en bana innanför dem, så att du ser hur de ligger mot din statistik. Pågående mäskningskampanjer kommer med av sig själva.</p><p>I läget <b>Specimenfiske</b> bygger grunddatan på Sportfiskarnas Storfiskregister: när reggorna av varje art registrerats de senaste 20 åren, för hela Sverige eller ett län. Det går att slå av med rutan Storfiskregistret. Datan används med tillstånd från Sportfiskarna. Om ett län har för få reggor av en art används hela Sverige.</p><p class="sub">Hjulet är en betaversion. Berätta gärna i Facebook-gruppen om något ser konstigt ut.</p></details>
   <div class="wctl"><div class="pseg" role="radiogroup"><button type="button" role="radio" aria-checked="${mode==='mangd'}" data-wmode="mangd">Mängdfiske</button><button type="button" role="radio" aria-checked="${mode==='spec'}" data-wmode="spec">Specimenfiske</button></div>
   <select id="wwater" aria-label="Vattendrag">${opts(waters,water,'Alla vattendrag')}</select>
   <select id="wyears" aria-label="Period"><option value="0"${!years?' selected':''}>Alla år</option><option value="3"${years==3?' selected':''}>Senaste 3 åren</option><option value="5"${years==5?' selected':''}>Senaste 5 åren</option></select>${sfrCtl}</div>${spCtl}`;
  if(!D.length){el.innerHTML=head+'<div class="empty">Logga pass med fångster så visas hjulet här.</div>'+plansHtml(D);bindWheel();bindPlans(D);return}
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
  /* egna planer: kontur ovanpå ringarna och en bana innanför */
  g+=planSvg(planItems().filter(planShown),c,R0,R1,pt,arc);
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
    <p class="sub">Ringarna inifrån och ut: ${D.map(d=>esc(d.s)).join(', ')}. Randiga fält bygger på färre än 3 pass. Tryck på en art för att lysa upp den, och på ett fält för detaljer.</p>${sfrNote}<div id="wInfo"></div>${plansHtml(D)}</div></div>`;
  bindWheel(D,mode);bindPlans(D);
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

/* ---------- egna planer i säsongshjulet ----------
   En post (kind 'settings', id settings-plans) med planer {id,name,type,start,end,water,note}.
   Mäskningskampanjer som inte är avslutade visas också (ändras under Mäskning). Hjulet visar planer som pågår eller ligger inom ett år. */
const PLANS_ID='settings-plans';
const PLAN_TYPES={resa:'Resa',tur:'Fisketur',kamp:'Kampanj',mask:'Mäskning',annat:'Annat'};
/* Kampanj = en längre satsning på ett och samma vatten. Passen i vattnet under perioden räknas ihop (bara egna fiskar).
   Med målart (`target`, flera skiljs åt med komma) räknas bara den, övriga fiskar visas för sig. */
const targetList=t=>(t||'').split(',').map(s=>s.trim()).filter(Boolean);
const isTarget=(c,t)=>{const L=targetList(t);return !L.length||L.some(s=>spMatch(c.species,s))};
function campStats(p){if(p.type!=='kamp'||!p.water)return null;const t=todayStr(),to=p.end<t?p.end:t;
  const L=passes.filter(x=>normS(x.water)===normS(p.water)&&x.date>=p.start&&x.date<=p.end&&x.date<=to);
  let fish=0,other=0,best=null,hrs=0,nh=0;
  L.forEach(x=>{(x.catches||[]).filter(c=>c.species&&!c.angler).forEach(c=>{const k=c.count>1?c.count:1;if(!isTarget(c,p.target)){other+=k;return}fish+=k;if(c.weight!=null&&(!best||c.weight>best.weight))best=c});if(x.start&&x.end){hrs+=passLen(x);nh++}});
  return {n:L.length,fish,other,best,hrs,nh,blank:L.filter(x=>!ownCatch(x)).length}}
function campTxt(p){const s=campStats(p);if(!s)return '';if(!s.n)return p.start>todayStr()?'':'Inga pass i vattnet ännu';
  return [`${s.n} pass`,targetList(p.target).length?`${s.fish} ${targetList(p.target).join(' och ').toLowerCase()}`:`${s.fish} ${s.fish===1?'fisk':'fiskar'}`,s.best?`största ${fmt(s.best.weight,3)} kg${s.best.species?' '+s.best.species.toLowerCase():''}`:'',s.nh===s.n&&s.hrs?`${fmt(Math.round(s.hrs))} h, ${fmt(Math.round(s.fish/s.hrs*100)/10)} ${targetList(p.target).length?'per':'fisk/'}${targetList(p.target).length?' ':''}10 h`:'',s.other?`${s.other} av annan art`:''].filter(Boolean).join(' · ')}
const getPlans=()=>(all.find(x=>x.id===PLANS_ID&&!x.deleted)||{plans:[]}).plans||[];
async function savePlans(plans){const rec={id:PLANS_ID,kind:'settings',plans,updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==PLANS_ID).concat(rec);refresh();autoSync()}
function planItems(){const t=todayStr();
  const own=getPlans().map(p=>({...p}));
  const camp=campaigns.filter(c=>c.start&&c.end&&c.end>=t).map(c=>({id:'camp:'+c.id,camp:true,name:c.name||'Mäskning',type:'mask',start:c.start,end:c.end,water:c.water||'',target:c.target||'',note:c.spot?'Swim: '+c.spot:''}));
  return [...own,...camp].sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end))}
const planLen=p=>Math.round((new Date(p.end+'T12:00:00Z')-new Date(p.start+'T12:00:00Z'))/864e5)+1;
const planDates=p=>{const f=d=>{const x=new Date(d+'T12:00:00');return x.getDate()+' '+MON[x.getMonth()]},y=p.start.slice(0,4)!==p.end.slice(0,4)||p.start.slice(0,4)!==todayStr().slice(0,4);
  return p.start===p.end?f(p.start)+(y?' '+p.start.slice(0,4):''):`${f(p.start)}${p.start.slice(0,4)!==p.end.slice(0,4)?' '+p.start.slice(0,4):''}–${f(p.end)}${y?' '+p.end.slice(0,4):''}`};
function planWhen(p){const t=todayStr();if(p.end<t)return 'har varit';if(p.start<=t)return 'pågår';
  const n=Math.round((new Date(p.start+'T12:00:00Z')-new Date(t+'T12:00:00Z'))/864e5);return n===1?'i morgon':n<14?`om ${n} dagar`:n<60?`om ${Math.round(n/7)} veckor`:`om ${Math.round(n/30.4)} månader`}
/* halvmånaderna som planen täcker (högst ett varv) */
function planSegs(p){const out=[];const k=segOf(p.start),e=segOf(p.end),n=planLen(p)>=350?HALF:(e-k+HALF)%HALF+1;for(let i=0;i<n;i++)out.push((k+i)%HALF);return out}
/* vad hjulet (din statistik med nuvarande val) säger om perioden: arter i toppfönster och egna pass samma tid på året */
function planStats(p,D){if(!D||!D.length)return [];const S=planSegs(p);
  return D.map(d=>{const top=S.some(k=>d.wins.some(([a,b])=>((b-a+HALF)%HALF)+1<HALF&&((k-a+HALF)%HALF)<=((b-a+HALF)%HALF)));
    const n=S.reduce((t,k)=>t+d.n[k],0),h=S.reduce((t,k)=>t+d.hit[k],0);return {s:d.s,top,n,h}})}
const planShown=p=>{const t=todayStr();return p.end>=t&&p.start<=addDays(t,365)};
function planSvg(P,c,R0,R1,pt,arc){
  const yl=y=>(y%4===0&&y%100!==0)||y%400===0?366:365;
  const dayAng=d=>{const y=+d.slice(0,4),doy=(Date.UTC(y,+d.slice(5,7)-1,+d.slice(8,10))-Date.UTC(y,0,1))/864e5;return doy/yl(y)*2*Math.PI-Math.PI/2};
  const lanes=[];let g='',o='';
  P.forEach((p,i)=>{let lane=lanes.findIndex(e=>e<p.start);if(lane<0){lane=lanes.length;lanes.push('')}lanes[lane]=p.end;lane=Math.min(lane,1);
    const a0=dayAng(p.start);let a1=dayAng(addDays(p.end,1));while(a1<=a0+.001)a1+=2*Math.PI;a1=Math.min(a1,a0+2*Math.PI-.02);
    const r1=R0-4-lane*12,r0=r1-10,cls=`wplan pl-${esc(p.type||'annat')}`;
    o+=`<path d="${arc(R0-1,R1+1,a0,a1)}" class="${cls} wplo" data-wpl="${i}" pointer-events="none"/>`;
    g+=`<path d="${arc(r0,r1,a0,Math.max(a1,a0+.05))}" class="${cls} wplb" data-wpl="${i}" role="button" tabindex="0" aria-label="${esc(p.name)}, ${esc(planDates(p))}"/>`});
  return o+g}
function plansHtml(D){const all0=planItems(),t=todayStr(),now=all0.filter(p=>p.end>=t),old=getPlans().filter(p=>p.end<t).sort((a,b)=>b.start.localeCompare(a.start));
  const row=(p,i)=>{const top=planStats(p,D).filter(x=>x.top).map(x=>x.s);
    return `<li class="plrow${i!=null?'':' past'}"${i!=null?` data-plrow="${i}"`:''}><span class="pldot pl-${esc(p.type||'annat')}"></span><div class="plmain"><b>${esc(p.name)}</b> <span class="sub">${esc(PLAN_TYPES[p.type]||'Annat')}${p.camp?' (från Mäskning)':''}</span><br>${esc(planDates(p))}${p.end>=t?` · <span class="plwhen">${planWhen(p)}</span>`:''}${p.water?` · ${esc(p.water)}`:''}${p.target?`<br>Målart: <b>${esc(p.target)}</b>`:''}${campTxt(p)?`<br><span class="plcamp">${esc(campTxt(p))}</span>`:''}${p.note?`<br><span class="sub">${esc(p.note)}</span>`:''}${p.end>=t&&D&&D.length?`<br><span class="plst">${top.length?`Toppfönster: ${top.map(esc).join(', ')}`:'Inget toppfönster för dina arter'}</span>`:''}</div>
      ${p.camp?'':`<span class="row plbtns"><button type="button" class="btn small" data-pledit="${esc(p.id)}">Ändra</button><button type="button" class="btn small ghost" data-pldel="${esc(p.id)}" aria-label="Ta bort ${esc(p.name)}">✕</button></span>`}</li>`};
  return `<div class="plans" id="wPlans"><div class="row pltop"><h3 class="wh3">Mina planer</h3><button type="button" class="btn small primary" id="plNew">+ Ny plan</button></div>
    <div id="plForm"></div>
    ${now.length?`<ul class="pllist">${now.map(p=>row(p,all0.filter(planShown).indexOf(p)<0?null:all0.filter(planShown).indexOf(p))).join('')}</ul>`:'<p class="sub">Lägg in resor, fisketurer, kampanjer på ett vatten eller mäskningsperioder så syns de i hjulet ovanpå din statistik. Mäskningskampanjer kommer med av sig själva.</p>'}
    ${old.length?`<details class="plold"><summary>Tidigare planer (${old.length})</summary><ul class="pllist">${old.map(p=>row(p,null)).join('')}</ul></details>`:''}</div>`}
function planForm(p){const f=$('#plForm');if(!f)return;{const sl=$('#speciesList');if(sl&&!sl.options.length)sl.innerHTML=[...new Set([...SPECIES,...speciesList()])].map(s=>`<option>${esc(s)}</option>`).join('')}const t=todayStr();p=p||{id:uid(),name:'',type:'resa',start:addDays(t,7),end:addDays(t,9),water:'',note:''};
  f.innerHTML=`<div class="rigedit"><div class="cform"><label class="w2">Namn<input id="plName" value="${esc(p.name)}" placeholder="t.ex. Resa till Frankrike"></label>
    <label>Typ<select id="plType">${Object.entries(PLAN_TYPES).map(([k,v])=>`<option value="${k}"${p.type===k?' selected':''}>${v}</option>`).join('')}</select></label>
    <label><span id="plWLbl">${p.type==='kamp'?'Vatten':'Vatten (valfritt)'}</span><input id="plWater" value="${esc(p.water||'')}" list="waterList"></label>
    <label>Från<input type="date" id="plStart" value="${esc(p.start)}"></label><label>Till<input type="date" id="plEnd" value="${esc(p.end)}"></label>
    <label class="w2" id="plTL"${p.type==='kamp'?'':' hidden'}>Målart (valfritt)<input id="plTarget" value="${esc(p.target||'')}" list="speciesList" placeholder="t.ex. Karp"></label>
    <label class="w2">Anteckning<input id="plNote" value="${esc(p.note||'')}" placeholder="t.ex. boka stuga, mäska varannan dag"></label></div>
    <div class="row wbtns"><button type="button" class="btn" id="plCancel">Avbryt</button><button type="button" class="btn primary" id="plSave">Spara planen</button></div></div>`;
  const s=$('#plStart'),e=$('#plEnd'),isNew=!getPlans().some(x=>x.id===p.id);let gap=planLen(p)-1,touched=false;
  $('#plType').onchange=()=>{const k=$('#plType').value==='kamp';$('#plWLbl').textContent=k?'Vatten':'Vatten (valfritt)';$('#plTL').hidden=!k;$('#plName').placeholder=k?'t.ex. Höstkampanj i Sjön':'t.ex. Resa till Frankrike';
    if(k&&isNew&&!touched){s.value=t;e.value=addDays(t,89);gap=89}};s.oninput=e.oninput=()=>{touched=true};s.onchange=()=>{touched=true;if(s.value)e.value=addDays(s.value,Math.max(0,gap))};e.onchange=()=>{if(s.value&&e.value&&e.value>=s.value)gap=planLen({start:s.value,end:e.value})-1};
  $('#plName').focus();f.scrollIntoView({block:'nearest'});$('#plCancel').onclick=()=>{f.innerHTML=''};
  $('#plSave').onclick=async()=>{const type=$('#plType').value,start=s.value,end=e.value||start;
    if(!start){toast('Välj datum');return}if(end<start){toast('Slutdatumet är före startdatumet');return}
    if(planLen({start,end})>366){toast('En plan kan vara högst ett år');return}
    if(type==='kamp'&&!$('#plWater').value.trim()){toast('En kampanj behöver ett vatten');$('#plWater').focus();return}
    const n={id:p.id,name:$('#plName').value.trim()||PLAN_TYPES[type],type,start,end,water:$('#plWater').value.trim(),note:$('#plNote').value.trim()};
    if(type==='kamp'&&$('#plTarget').value.trim())n.target=targetList($('#plTarget').value).join(', ');
    await savePlans([...getPlans().filter(x=>x.id!==p.id),n]);toast('Planen sparades');renderWheel();$('#wPlans')?.scrollIntoView({block:'nearest'})}}
function bindPlans(D){const W=$('#wheel');if(!W)return;const P=planItems().filter(planShown);
  const nb=$('#plNew');if(nb)nb.onclick=()=>{const wl=$('#waterList');if(wl&&!wl.options.length)wl.innerHTML=allWaters().map(w=>`<option value="${esc(w)}">`).join('');planForm(null)};
  W.querySelectorAll('[data-pledit]').forEach(b=>b.onclick=()=>planForm(getPlans().find(x=>x.id===b.dataset.pledit)));
  W.querySelectorAll('[data-pldel]').forEach(b=>b.onclick=async()=>{const p=getPlans().find(x=>x.id===b.dataset.pldel);if(!p||!confirm(`Ta bort planen ${p.name}?`))return;await savePlans(getPlans().filter(x=>x.id!==p.id));renderWheel()});
  const show=i=>{const p=P[i];if(!p)return;const box=$('#wInfo');if(!box)return;const st=planStats(p,D),top=st.filter(x=>x.top).map(x=>x.s);
    W.querySelectorAll('.wplan.sel,.plrow.sel').forEach(x=>x.classList.remove('sel'));W.querySelectorAll(`[data-wpl="${i}"],[data-plrow="${i}"]`).forEach(x=>x.classList.add('sel'));
    box.innerHTML=`<div class="winfo"><b>${esc(p.name)}</b> <span class="sub">${esc(PLAN_TYPES[p.type]||'Annat')}</span><br>${esc(planDates(p))} · ${planWhen(p)} · ${planLen(p)} ${planLen(p)===1?'dag':'dagar'}${p.water?`<br>${esc(p.water)}`:''}${p.target?`<br>Målart: ${esc(p.target)}`:''}${campTxt(p)?`<br><b>Hittills:</b> ${esc(campTxt(p))}`:''}${p.note?`<br>${esc(p.note)}`:''}${D&&D.length?`<br>${top.length?`Toppfönster då: ${top.map(esc).join(', ')}`:'Inget toppfönster för dina arter då'}`:''}${st.filter(x=>x.n).map(x=>`<br>${esc(x.s)}: ${x.h} av ${x.n} pass med ${prefs.wheel==='spec'?'stor fisk':'fångst'} samma tid tidigare år`).join('')}</div>`};
  W.querySelectorAll('.wplb').forEach(x=>{x.onclick=()=>show(+x.dataset.wpl);x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+x.dataset.wpl)}}});
  W.querySelectorAll('[data-plrow]').forEach(x=>x.onclick=e=>{if(!e.target.closest('button'))show(+x.dataset.plrow)})}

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
    const j=await r.json();if(!j.hourly)throw new Error(j.reason||'Inget svar');recentCache.set(key,preFromHourly(localTimes(j).hourly,todayStr()))}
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
      if(m.bindTooltip)m.bindTooltip(`${k+1}. ${esc(s.name)}`,{permanent:k<4,direction:'top',offset:[0,-8]});m.on('click',()=>choose(s));m.addTo(stMap);b.push([s.lat,s.lon])});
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
      if(m.bindTooltip)m.bindTooltip(`${k+1}. ${esc(s.name)}`,{permanent:k<4,direction:'top',offset:[0,-8]});m.on('click',()=>choose(s));m.addTo(seaMapL);b.push([s.lat,s.lon])});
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
/* Avstånd mellan djupsiffrorna på kurvorna (prefs.depthLab). Måste vara en jämn multipel av kurvavståndet, annars gäller auto. */
const DEPTH_STEPS=[2,1,.5,.25,.2,.1];
const stepTxt=v=>v<1?fmt(v*100,0)+' cm':fmt(v,1)+' m';
const isMult=(v,st)=>v>=st-1e-9&&Math.abs(v/st-Math.round(v/st))<1e-6;
const autoLab=g=>Math.max(contourStep(g),g.max-g.min<=4?.5:1);
const labelStep=g=>{const v=+prefs.depthLab;return v&&isMult(v,contourStep(g))?v:autoLab(g)};
/* Djupgrupperna i "Djup där fisken togs" (prefs.depthBin) */
const autoBin=g=>{const r=g.max-g.min;return r>12?2:r<=4?.5:1};
const binStep=g=>+prefs.depthBin||autoBin(g);
const stepSel=(cls,lbl,cur,auto,steps)=>`<select class="${cls}" aria-label="${lbl}"><option value="auto">auto (${stepTxt(auto)})</option>${steps.map(v=>`<option value="${v}"${cur===v?' selected':''}>${stepTxt(v)}</option>`).join('')}</select>`;
function depthBins(g,dd){if(dd.length<3)return '';const st=binStep(g),dec=st>=1?0:isMult(st,.1)?1:2,m=new Map();for(const v of dd){const k=Math.floor(v/st+1e-6);m.set(k,(m.get(k)||0)+1)}
  const mx=Math.max(...m.values());
  return `<h3 class="wsub">Djup där fisken togs</h3><label class="sub dbsel">grupper om ${stepSel('dbinstep','Storlek på djupgrupperna',+prefs.depthBin||0,autoBin(g),DEPTH_STEPS)}</label><div class="dbins">${[...m.entries()].sort((a,b)=>a[0]-b[0]).map(([k,n])=>`<div class="dbin"><span>${fmt(k*st,dec)}–${fmt((k+1)*st,dec)} m</span><span class="dbarv" style="width:${Math.round(n/mx*100)}%"></span><b>${n}</b></div>`).join('')}</div>`}
/* Döljer siffror som skulle hamna på varandra i den här zoomen (hela och halva metrar går först). Fler syns när man zoomar in. */
function thinLabels(m,labs){const kept=[];
  for(const o of labs){const el=o.mk.getElement&&o.mk.getElement();if(!el)continue;const p=m.latLngToLayerPoint(o.pt),hit=kept.some(k=>Math.abs(k.x-p.x)<30&&Math.abs(k.y-p.y)<16);
    el.style.display=hit?'none':'';if(!hit)kept.push(p)}}
function addDepthLayers(m,g,opt={}){
  if(!window.L||!g)return {};
  const bounds=[[g.lat0,g.lon0],[g.lat0+g.ny*g.dLat,g.lon0+g.nx*g.dLon]];
  const img=L.imageOverlay?L.imageOverlay(depthImage(g),bounds,{opacity:.85,className:'depthimg'}):null;
  const cl=L.layerGroup?L.layerGroup():null;
  if(cl){const st=contourStep(g),ls=labelStep(g),cs=contours(g),labs=[];
    for(const c of cs){const lab=isMult(c.lv,ls),major=isMult(c.lv,Math.max(ls,.5));const pl=L.polyline(c.segs,{color:'#fff',weight:major?1.7:.7,opacity:major?.85:.55,interactive:false});pl.addTo(cl);
      /* djupsiffror utspridda längs kurvorna */
      if(lab&&L.marker&&L.divIcon){const n=c.segs.length,cnt=ls<.5?Math.min(8,Math.max(1,Math.round(n/30))):Math.min(5,Math.max(1,Math.round(n/80))),used=[],off=ls<.5?(c.lv/ls*.618)%1:.5;
        for(let q=0;q<cnt;q++){const sg=c.segs[Math.floor((q+off)*n/cnt)];if(!sg)continue;const pt=[(sg[0][0]+sg[1][0])/2,(sg[0][1]+sg[1][1])/2];
          if(used.some(u=>Math.abs(u[0]-pt[0])<g.dLat*12&&Math.abs(u[1]-pt[1])<g.dLon*12))continue;used.push(pt);
          const mk=L.marker(pt,{icon:L.divIcon({className:'dlab',html:fmt(c.lv,isMult(c.lv,1)?0:isMult(c.lv,.1)?1:2),iconSize:null}),interactive:false,keyboard:false});mk.addTo(cl);labs.push({mk,pt,pr:isMult(c.lv,1)?0:isMult(c.lv,.5)?1:2})}}}
    if(labs.length&&m.latLngToLayerPoint){labs.sort((a,b)=>a.pr-b.pr);const f=()=>thinLabels(m,labs);m.on('zoomend',f);cl.on('add',f)}}
  if(img&&opt.img!==false)img.addTo(m);if(cl&&opt.lines!==false)cl.addTo(m);
  return {img,lines:cl,bounds};
}
function depthLegend(g,sel){const st=contourStep(g);return `<div class="dlegend"><span>${fmt(g.min,1)} m</span><span class="dbar" style="background:linear-gradient(90deg,${DEPTH_COLS.map(c=>`rgb(${c})`).join(',')})"></span><span>${fmt(g.max,1)} m</span>${sel?`<label class="sub">kurvor var ${stepSel('dstep','Avstånd mellan djupkurvor',+prefs.depthStep||0,autoStep(g),DEPTH_STEPS)}</label><label class="sub">siffror var ${stepSel('dlabstep','Avstånd mellan djupsiffrorna',labelStep(g)===+prefs.depthLab?+prefs.depthLab:0,autoLab(g),DEPTH_STEPS.filter(v=>isMult(v,st)))}</label>`:`<span class="sub">· kurvor var ${stepTxt(st)}</span>`}</div>`}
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
  mk.bindTooltip(esc(x.label),{direction:'top'});mk.on('click',()=>onPick(x));return mk})}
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
  if($('#posGps'))$('#posGps').onclick=async()=>{const b=$('#posGps'),t=b.textContent;b.disabled=true;b.textContent='Hämtar position…';try{const g=await gpsPos();if(!b.isConnected)return;pos={lat:g.lat,lon:g.lon};if(posMap)posMap.setView([pos.lat,pos.lon],17);show()}catch(e){toast(e.message)}finally{b.disabled=false;b.textContent=t}};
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
        if(tgt){tgt.photos=[...(tgt.photos||[]),...(r.photos||[]).filter(id=>!(tgt.photos||[]).includes(id))];mergeViews(tgt,r);if(tgt.lat==null&&r.lat!=null){tgt.lat=r.lat;tgt.lon=r.lon;if(r.area)tgt.area=r.area}
          if(r.notes&&!(tgt.notes||'').includes(r.notes))tgt.notes=[tgt.notes,r.notes].filter(Boolean).join('\n\n');tgt.updatedAt=now;await put('passes',tgt);
          const t={id:r.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==r.id).concat(t);continue}}
      r.water=to;r.updatedAt=now;await put('passes',r);n++}
    await renameGoalWater(w,to);
    for(const k of ['water','sWater','pWater','mWater','aWater','iWater','wWater'])if(ui[k]===w)ui[k]=to;
    refresh();autoSync();d.close();toast(ex?`${w} slogs ihop med ${to}`:`Bytte namn till ${to}`);render();openWaterView(to)};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- anteckningar och tips per vatten ----------
   Egna poster med kind 'wnote': {id,kind:'wnote',water,date,from,text,photos:[],pos?:{lat,lon}}. En post per anteckning,
   så att två enheter som skriver samtidigt inte skriver över varandra i synken. Följer med vid namnbyte (fältet water). */
const wnotesFor=w=>all.filter(x=>!x.deleted&&x.kind==='wnote'&&normS(x.water)===normS(w)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||'').localeCompare(a.createdAt||''));
function wnotesHtml(w,showAll){
  const L=wnotesFor(w),sh=showAll?L:L.slice(0,3);
  return `<div class="wnotes" id="wvNotes"><div class="wnhead"><h2 class="sec">Anteckningar och tips</h2><button type="button" class="btn small" id="wnNew">+ Anteckning</button></div>
    ${L.length?`<div class="wnlist">${sh.map(n=>`<article class="wnote" data-wn="${esc(n.id)}">
      <div class="wnmeta"><div class="wnwho"><span>${n.date?esc(shortDate(n.date)):''}</span>${n.from?`<span class="wnfrom">Tips från ${esc(n.from)}</span>`:''}${n.pos?`<button type="button" class="wnpin" data-wnmap="${esc(n.id)}" title="Visa markören på kartan">📍 På kartan</button>`:''}</div><button type="button" class="btn small ghost" data-wnedit="${esc(n.id)}">Redigera</button></div>
      ${n.text?`<p class="wntext">${esc(n.text)}</p>`:''}
      ${(n.photos||[]).length?`<div class="thumbs wnph">${n.photos.map(id=>`<img data-photo="${esc(id)}" data-wnp="${esc(n.id)}" alt="">`).join('')}</div>`:''}
    </article>`).join('')}</div>${L.length>3?`<button type="button" class="btn small" id="wnAll">${showAll?'Visa färre':`Visa alla ${L.length}`}</button>`:''}`
    :`<p class="sub" style="margin:0">Spara tips du fått av andra fiskare, regler, parkering, var det är djupt eller bilder från vattnet. Bara du ser dem.</p>`}</div>`;
}
function bindWnotes(root,w,reopen){
  const box=root.querySelector('#wvNotes');if(!box)return;
  box.querySelector('#wnNew').onclick=()=>openWaterNote(w,null,reopen);
  const pin=root.querySelector('#wvPin');if(pin)pin.onclick=()=>openWaterNote(w,null,reopen,{pin:true});
  box.querySelectorAll('[data-wnmap]').forEach(b=>b.onclick=()=>{const m=wnMarkers.get(b.dataset.wnmap),el=$('#wvMap');if(!m||!el||el.hidden||!m.getLatLng)return;
    el.scrollIntoView({block:'center',behavior:'smooth'});viewMap.setView(m.getLatLng(),Math.max(viewMap.getZoom(),16));m.openPopup()});
  box.querySelectorAll('[data-wnedit]').forEach(b=>b.onclick=()=>openWaterNote(w,b.dataset.wnedit,reopen));
  const all2=box.querySelector('#wnAll');if(all2)all2.onclick=()=>{const sa=!ui.wnAll;ui.wnAll=sa;const y=$('#viewSheet').scrollTop;box.outerHTML=wnotesHtml(w,sa);bindWnotes(root,w,reopen);hydrateImgs(root.querySelector('#wvNotes'));$('#viewSheet').scrollTop=y};
  box.querySelectorAll('img[data-wnp]').forEach(im=>{im.style.cursor='zoom-in';im.onclick=()=>{const n=all.find(x=>x.id===im.dataset.wnp);if(!n)return;const ids=n.photos||[];
    openPhotoBox(ids,Math.max(0,ids.indexOf(im.dataset.photo)),{noRot:true,cap:()=>[n.date?shortDate(n.date):'',n.from?'Tips från '+n.from:''].filter(Boolean).join(' · ')})}});
}
/* Markör på vattnets karta för en anteckning med plats. Lila nål så att den skiljs från swims (grön) och fångster (orange). */
const wnMarkers=new Map();
function addWnoteMarker(map,n,w,back){
  const mk=L.marker&&L.divIcon?L.marker([n.pos.lat,n.pos.lon],{icon:L.divIcon({className:'wnmk',html:'<span>📍</span>',iconSize:[28,28],iconAnchor:[14,26],popupAnchor:[0,-24]})}).addTo(map)
    :L.circleMarker([n.pos.lat,n.pos.lon],{radius:8,color:'#fff',weight:2,fillColor:'#7048e8',fillOpacity:1}).addTo(map);
  const t=(n.text||'').split('\n')[0];if(mk.bindTooltip&&t)mk.bindTooltip(esc(t.length>28?t.slice(0,27)+'…':t),{direction:'top',offset:[0,-22]});
  const pop=document.createElement('div');pop.className='wnpop';
  pop.innerHTML=`${n.text?`<p>${esc(n.text.length>300?n.text.slice(0,300)+'…':n.text)}</p>`:''}<span class="sub">${[n.date?shortDate(n.date):'',n.from?'Tips från '+esc(n.from):''].filter(Boolean).join(' · ')}</span>${(n.photos||[]).length?`<div class="thumbs">${n.photos.slice(0,3).map(id=>`<img data-photo="${esc(id)}" alt="">`).join('')}</div>`:''}`;
  const a=document.createElement('a');a.href='#';a.textContent='Redigera';a.onclick=e=>{e.preventDefault();openWaterNote(w,n.id,back)};pop.append(a);
  mk.bindPopup(pop);if(mk.on)mk.on('popupopen',()=>hydrateImgs(pop));wnMarkers.set(n.id,mk);return mk}
function openWaterNote(w,id,back,o={}){
  navPush({t:'edit'});
  const ex=id?all.find(x=>x.id===id&&!x.deleted):null;
  const p=ex?structuredClone(ex):{id:uid(),kind:'wnote',water:w,date:todayStr(),from:'',text:'',photos:[]};
  p.photos=p.photos||[];
  E={p,newBlobs:new Map(),hints:[]};
  const sh=$('#editSheet');
  const close=()=>{sh.hidden=true;E=null};
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>Avbryt</button><h2>${ex?'Anteckning':'Ny anteckning'}</h2><button class="btn primary" id="eSave">Spara</button></div></div>
  <form class="wrap" id="eForm" autocomplete="off">
    <p class="sub" style="margin:14px 0 0">${esc(w)}</p>
    <div class="form"><label>Datum<input type="date" id="wn_date" value="${esc(p.date||'')}"></label>
      <label>Tips från (valfritt)<input id="wn_from" list="wnFromList" value="${esc(p.from||'')}" placeholder="t.ex. Kalle vid bryggan"></label></div>
    <datalist id="wnFromList">${[...new Set([...wnFroms(),...peopleNames()])].slice(0,40).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
    <fieldset><legend>Anteckning</legend><textarea id="wn_text" rows="7" placeholder="Vad har du fått veta? Djup, botten, bra swims, beten, regler, parkering, fiskekort…">${esc(p.text||'')}</textarea></fieldset>
    <fieldset><legend>Plats på kartan (valfritt)</legend>
      <div class="row"><span id="wnPosTxt" style="flex:1 1 180px"></span><button type="button" class="btn small" id="wnPos"></button><button type="button" class="btn small" id="wnPosDel" hidden>Ta bort platsen</button></div>
      <p class="sub" style="margin:6px 0 0">Med en plats syns anteckningen som en markör på vattnets karta.</p>
    </fieldset>
    <fieldset><legend>Bilder</legend>
      <div class="row"><label class="btn small">Ladda upp bilder<input type="file" id="ePhotos" accept="image/*" multiple hidden></label><span class="sub">Till exempel en karta någon ritat, en skylt eller utsikten.</span></div>
      <div class="photos" id="photoList"></div>
    </fieldset>
    ${ex?'<div style="margin:24px 0"><button type="button" class="btn" id="eDel" style="color:var(--fly)">Ta bort anteckningen</button></div>':''}
  </form>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=0;
  sh.querySelector('[data-close]').onclick=()=>navBack(close);
  $('#ePhotos').onchange=async e=>{const files=[...e.target.files];e.target.value='';for(const f of files)await addBlob(await shrink(f));renderPhotos()};
  const posUi=()=>{$('#wnPosTxt').innerHTML=p.pos?`<b>📍 ${posTxt(p.pos)}</b>`:'<span class="sub">Ingen plats</span>';$('#wnPos').textContent=p.pos?'Flytta markören':'📍 Sätt ut på kartan';$('#wnPosDel').hidden=!p.pos};
  const pickPos=()=>openPos({pos:p.pos||null},{water:w,...(wiPos(w)||wnotesFor(w).find(n=>n.pos)?.pos||(()=>{const s0=swims.find(x=>normS(x.water)===normS(w)&&x.lat!=null);return s0?{lat:+s0.lat,lon:+s0.lon}:{}})())},pos=>{if(pos)p.pos={lat:pos.lat,lon:pos.lon};else delete p.pos;posUi()},{title:'Var ska markören stå?',what:'markören ska stå',gps:true,noSwim:true});
  $('#wnPos').onclick=pickPos;$('#wnPosDel').onclick=()=>{delete p.pos;posUi()};posUi();
  if(o.pin&&!p.pos)setTimeout(pickPos,50);
  const doSave=async()=>{
    p.date=$('#wn_date').value||todayStr();p.from=$('#wn_from').value.trim();p.text=$('#wn_text').value.trim();
    if(!p.text&&!p.photos.length&&!p.pos){toast('Skriv något, lägg till en bild eller sätt ut en plats');return}
    if(!p.from)delete p.from;delete p.phInfo;
    for(const [bid,blob] of E.newBlobs)if(p.photos.includes(bid))await put('photos',{id:bid,blob});
    const now=new Date().toISOString();p.updatedAt=now;p.createdAt=p.createdAt||now;
    await put('passes',p);all=all.filter(x=>x.id!==p.id).concat(p);refresh();
    if(ex)for(const bid of ex.photos||[])if(!p.photos.includes(bid))await del('photos',bid);
    close();toast('Anteckningen sparades');autoSync();if(back)back();
  };
  $('#eForm').onsubmit=e=>{e.preventDefault();doSave()};$('#eSave').onclick=doSave;
  if(ex)$('#eDel').onclick=async()=>{const b=$('#eDel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tryck igen för att ta bort';return}
    await removePass(p.id);close();toast('Anteckningen togs bort');autoSync();if(back)back()};
  renderPhotos();
}
const wnFroms=()=>{const m=new Map();for(const x of all)if(!x.deleted&&x.kind==='wnote'&&x.from)m.set(normS(x.from),x.from);return [...m.values()]};

/* ---------- miljöbilder och översiktskarta ----------
   Miljöbild = passbild markerad i p.env[id]: '' hör till vattnet, ett swimnamn hör till vattnet och swimmet.
   Väljs under passbilden i formuläret eller med 🌲 Miljöbild i live-läget. */
function envPhotos(w,swim){const L=[];
  for(const p of passes){if(normS(p.water)!==normS(w)||!p.env)continue;
    for(const id of p.photos||[]){const v=p.env[id];if(v===undefined)continue;if(swim!=null&&normS(v)!==normS(swim))continue;
      const h=p.phInfo&&p.phInfo[id];L.push({id,p,swim:v,date:(h&&h.date||p.date||'').slice(0,10)})}}
  return L.sort((a,b)=>b.date.localeCompare(a.date))}
const envCap=x=>[x.date?shortDate(x.date):'',x.swim].filter(Boolean).join(' · ');
function envHtml(w,showAll){const L=envPhotos(w),nc=envCands(w).length;if(!L.length&&!nc)return '';const sh=showAll?L:L.slice(0,8);
  return `<div id="wvEnv"><div class="wnhead"><h2 class="sec">Miljöbilder</h2>${nc?`<button type="button" class="btn small" id="envFind">🔍 Hitta miljöbilder (${nc})</button>`:''}</div>${L.length?'':`<p class="sub" style="margin:0">Du har ${nc} passbilder från ${esc(w)} som inte hör till någon fisk. Tryck på Hitta miljöbilder och välj de som visar vattnet.</p>`}<div class="envgal">${sh.map((x,i)=>`<figure data-envi="${i}"${x.id===waterThumbPick(w)?' class="isthumb"':''}><img data-photo="${esc(x.id)}" alt=""><figcaption>${esc(envCap(x))}</figcaption></figure>`).join('')}</div>${L.length>8?`<button type="button" class="btn small" id="envAll">${showAll?'Visa färre':`Visa alla ${L.length}`}</button>`:''}</div>`}
function bindEnv(root,w){const box=root.querySelector('#wvEnv');if(!box)return;const L=envPhotos(w);
  box.querySelectorAll('[data-envi]').forEach(f=>{f.style.cursor='zoom-in';f.onclick=()=>openPhotoBox(L.map(x=>x.id),+f.dataset.envi,{noRot:true,cover:waterThumbCover(w,()=>box.querySelectorAll('[data-envi]').forEach(fg=>{const x=L[+fg.dataset.envi];fg.classList.toggle('isthumb',!!x&&x.id===waterThumbPick(w))})),cap:id=>{const x=L.find(y=>y.id===id);return x?envCap(x):''}})});
  const fb=box.querySelector('#envFind');if(fb)fb.onclick=()=>openEnvFind(w,()=>{const y=$('#viewSheet').scrollTop;openWaterView(w);$('#viewSheet').scrollTop=y});
  const a=box.querySelector('#envAll');if(a)a.onclick=()=>{ui.envAll=!ui.envAll;const y=$('#viewSheet').scrollTop;box.outerHTML=envHtml(w,ui.envAll);bindEnv(root,w);hydrateImgs(root.querySelector('#wvEnv'));$('#viewSheet').scrollTop=y}}
/* Bild för vattnet i listan och på översiktskartan: senaste miljöbilden, annars en swimbild eller en bild ur anteckningarna. */
function waterPics(w){return [...envPhotos(w).map(x=>x.id),...swims.filter(x=>normS(x.water)===normS(w)).flatMap(x=>x.photos||[]),...wnotesFor(w).flatMap(x=>x.photos||[])]}
/* Användaren kan välja bilden själv (★ I listan i bildvisningen), sparas som waterinfo.thumb. */
function waterThumbPick(w){const wi=winfo(w);return wi&&wi.thumb&&waterPics(w).includes(wi.thumb)?wi.thumb:null}
async function setWaterThumb(w,id){const ex=winfo(w),now=new Date().toISOString();
  const rec=ex?structuredClone(ex):{id:uid(),kind:'waterinfo',water:w,createdAt:now};
  if(id)rec.thumb=id;else delete rec.thumb;await saveRec(rec)}
function waterThumbCover(w,after){return {ok:id=>waterPics(w).includes(id),get:()=>waterThumbPick(w),set:async id=>{await setWaterThumb(w,id);if(after)after();toast(id?'Bilden visas för vattnet i listan':'Senaste miljöbilden visas i listan igen')},label:'I listan',title:'Bilden som visas för vattnet i listan och på kartan'}}
function waterThumb(w){const t=waterThumbPick(w);if(t)return t;const e=envPhotos(w)[0];if(e)return e.id;
  const s=swims.find(x=>normS(x.water)===normS(w)&&(x.photos||[]).length);if(s)return s.photos[0];
  const n=wnotesFor(w).find(x=>(x.photos||[]).length);return n?n.photos[0]:null}
let ovMap=null;
function renderOverviewMap(rows){
  const el=$('#wOvMap');if(!el)return;if(ovMap){rmMap(ovMap);ovMap=null}
  const pts=rows.map(([w,o])=>{const p=waterPos(w)||wiPos(w);return p?{w,o,...p}:null}).filter(Boolean);
  if(!window.L||!pts.length){el.hidden=true;return}el.hidden=false;
  ovMap=L.map('wOvMap',{scrollWheelZoom:false});addBase(ovMap);
  const mx=Math.max(1,...pts.map(x=>x.o.n));
  for(const x of pts){const mk=L.circleMarker([x.lat,x.lon],{radius:6+Math.round(8*Math.sqrt(x.o.n/mx)),color:'#fff',weight:2,fillColor:x.o.n?'#ff7a1f':'#5fb2df',fillOpacity:.95}).addTo(ovMap);
    if(mk.bindTooltip)mk.bindTooltip(esc(x.w),{direction:'top',offset:[0,-8]});
    const pop=document.createElement('div');pop.className='ovpop';const th=waterThumb(x.w);
    pop.innerHTML=`${th?`<img data-photo="${esc(th)}" alt="">`:''}<b>${esc(x.w)}</b><span class="sub">${x.o.n} pass · ${x.o.c} fisk${x.o.last?' · senast '+esc(x.o.last):''}</span>`;
    const a=document.createElement('a');a.href='#';a.textContent='Öppna vattnet';a.onclick=e=>{e.preventDefault();openWaterView(x.w)};pop.append(a);
    mk.bindPopup(pop);if(mk.on)mk.on('popupopen',()=>hydrateImgs(pop))}
  if(pts.length>1)ovMap.fitBounds(pts.map(x=>[x.lat,x.lon]),{padding:[30,30],maxZoom:9});else ovMap.setView([pts[0].lat,pts[0].lon],8);
  setTimeout(()=>ovMap&&ovMap.invalidateSize&&ovMap.invalidateSize(),60)}

/* Hitta miljöbilder: passbilder från vattnet som inte hör till en fisk och inte redan är miljöbilder (fiskbilder ligger i c.photos, inte i p.photos).
   Inget sparas förrän användaren valt bilder och tryckt Spara. */
function envCands(w){const L=[];
  for(const p of passes){if(normS(p.water)!==normS(w))continue;
    for(const id of p.photos||[]){if(p.env&&p.env[id]!==undefined)continue;const h=p.phInfo&&p.phInfo[id];L.push({id,p,date:(h&&h.date||p.date||'').slice(0,10)})}}
  return L.sort((a,b)=>b.date.localeCompare(a.date))}
function openEnvFind(w,done){const d=$('#wiDlg');wiState=null;const L=envCands(w),sel=new Map();
  const spots=p=>passSpots(p).filter(Boolean);
  const draw=()=>{
    $('#wiBody').innerHTML=`<div class="efwrap"><h2 id="wiTitle" tabindex="-1">Hitta miljöbilder</h2>
      <p class="sub">${L.length} passbilder från ${esc(w)} som inte hör till någon fisk, nyaste först. Tryck på de bilder som visar vattnet eller swimmet. 🔍 visar bilden stor.</p>
      <div class="efgrid">${L.map((x,i)=>{const on=sel.has(x.id),sp=spots(x.p);return `<div class="efcell${on?' on':''}" data-efi="${i}"><button type="button" class="efpick" aria-pressed="${on}" aria-label="Välj bilden från ${esc(shortDate(x.date))}"><img data-photo="${esc(x.id)}" alt=""><span class="efchk">${on?'✓':''}</span></button><button type="button" class="efzoom" data-efz="${i}" aria-label="Visa stor">🔍</button>
        <span class="efcap">${esc(x.date?shortDate(x.date):'')}${sp.length?' · '+esc(sp.join(', ')):''}</span>
        ${on?`<select data-efs="${i}" aria-label="Miljöbild för"><option value="__w">Vattnet</option>${sp.map(n=>`<option value="${esc(n)}"${sel.get(x.id)===n?' selected':''}>Vattnet + ${esc(n)}</option>`).join('')}</select>`:''}</div>`}).join('')}</div>
      <div class="row wbtns efbar"><span class="sub" style="flex:1">${sel.size?`${sel.size} valda`:'Inga valda än'}</span><button type="button" class="btn" id="efClose">Stäng</button><button type="button" class="btn primary" id="efSave"${sel.size?'':' disabled'}>Spara som miljöbilder</button></div></div>`;
    hydrateImgs($('#wiBody'));
    $('#wiBody').querySelectorAll('.efpick').forEach(b=>b.onclick=()=>{const x=L[+b.closest('[data-efi]').dataset.efi];if(sel.has(x.id))sel.delete(x.id);else sel.set(x.id,'');const y=d.scrollTop;draw();d.scrollTop=y});
    $('#wiBody').querySelectorAll('[data-efs]').forEach(s=>s.onchange=()=>{sel.set(L[+s.dataset.efs].id,s.value==='__w'?'':s.value)});
    $('#wiBody').querySelectorAll('[data-efz]').forEach(b=>b.onclick=()=>openPhotoBox(L.map(x=>x.id),+b.dataset.efz,{parent:d,noRot:true,cap:id=>{const x=L.find(y=>y.id===id);return x?[x.date?shortDate(x.date):'',spots(x.p).join(', ')].filter(Boolean).join(' · '):''}}));
    $('#efClose').onclick=()=>d.close();
    $('#efSave').onclick=async()=>{const now=new Date().toISOString(),ch=new Map();
      for(const x of L)if(sel.has(x.id)){const p=ch.get(x.p.id)||structuredClone(x.p);p.env={...(p.env||{}),[x.id]:sel.get(x.id)};ch.set(p.id,p)}
      for(const p of ch.values()){p.updatedAt=now;await put('passes',p);all=all.filter(y=>y.id!==p.id).concat(p)}
      refresh();autoSync();d.close();toast(`${sel.size} ${sel.size>1?'miljöbilder':'miljöbild'} sparades`);if(done)done()}};
  draw();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}}
