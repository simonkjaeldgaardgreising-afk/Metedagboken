/* Metedagboken – Sök återfångster med fjällmatchning (SIFT), helt i webbläsaren och gratis.
   Varje fiskbild får en ruta runt fisken (c.boxes[bild]=[x0,y0,x1,y1], andelar 0–1) och en sida (c.sides).
   Fjällpunkterna räknas i js/fjall-worker.js (js/fjall.js) och sparas lokalt i lagret meta ('fj2:', finare 'fj3:'), likaså
   resultatet per bildpar ('fjp2:', finare 'fjp3:'). Inget skickas någonstans. Svaren (Samma fisk/Inte samma) sparas i
   posten settings-fjall {no:[fångstpar], log:[[punkter,1|0,brusnivå]]} och synkas, och styr de egna gränserna.
   Gränserna räknas mot sökningens brusnivå (medianen av alla jämförda bildpar), eftersom olika arter och
   bilder ger olika många punkter: gäddor (fläckar) får lägre poäng än gräskarpar (fjäll). */

/* ---------- arbetare ---------- */
let fjWorkers=null,fjJobN=0;
function fjPool(){
  if(fjWorkers)return fjWorkers;
  const n=Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1)),v=(document.querySelector('script[src*="aterfangst.js"]')?.src||'').split('?')[1]||'';
  fjWorkers=Array.from({length:n},()=>{const w=new Worker('js/fjall-worker.js'+(v?'?'+v:''));w.busy=0;w.cb=new Map();
    w.onmessage=e=>{const f=w.cb.get(e.data.job);w.cb.delete(e.data.job);w.busy--;if(f)f(e.data)};
    w.onerror=e=>{for(const f of w.cb.values())f({error:e.message||'Fel i beräkningen'});w.cb.clear();w.busy=0};return w});
  return fjWorkers;
}
function fjRun(msg,transfer){const ws=fjPool(),w=ws.reduce((a,b)=>a.busy<=b.busy?a:b);
  return new Promise((res,rej)=>{const job=++fjJobN;w.busy++;w.cb.set(job,d=>d.error?rej(new Error(d.error)):res(d));w.postMessage({...msg,job},transfer||[])})}
/* kör fn för varje sak, några i taget, tills listan är slut eller S.cancel */
async function fjMap(items,fn,S){let i=0;const run=async()=>{while(i<items.length&&!(S&&S.cancel)){const it=items[i++];try{await fn(it)}catch(e){console.warn('Fjällmatchning',e)}}};
  await Promise.all(Array.from({length:fjPool().length*2},run))}

/* ---------- data ---------- */
const FJ_ID='settings-fjall';
const fjSet=()=>all.find(x=>x.id===FJ_ID&&!x.deleted)||{no:[],log:[]};
async function fjSave(o){const rec={id:FJ_ID,kind:'settings',no:o.no||[],log:o.log||[],updatedAt:new Date().toISOString()};await put('passes',rec);all=all.filter(x=>x.id!==FJ_ID).concat(rec);refresh();autoSync()}
const fjPairKey=(a,b)=>[a,b].sort().join('|');
/* Gränser i gånger brusnivån: stark 2,5 och möjlig 1,7 (provade på 40 bilder av gräskarp och 8 av gädda).
   Efter minst 8 svar (med brusnivå, dvs. från version 2026-12-13b) räknas egna. base = sökningens brusnivå. */
const FJ_BASE=9;
function fjLimits(base){
  base=base||FJ_BASE;const L=(fjSet().log||[]).filter(x=>x[2]>0).map(x=>[x[0]/x[2],x[1]]);let strong=2.5,maybe=1.7;
  if(L.length>=8){
    for(let r=1.5;r<=8;r+=.1){const up=L.filter(x=>x[0]>=r);if(up.length<3)break;if(up.filter(x=>x[1]).length/up.length>=.9){strong=r;break}}
    const yes=L.filter(x=>x[1]).map(x=>x[0]);if(yes.length)maybe=Math.max(1.3,Math.min(maybe,...yes));
  }
  const st=Math.max(15,Math.ceil(strong*base-1e-9)),mb=Math.max(10,Math.min(st-3,Math.ceil(Math.min(maybe,strong-.3)*base-1e-9)));
  return {strong:st,maybe:mb,base,own:L.length>=8,n:L.length};
}
/* Brusnivå: medianen av alla bildpar i sökningen (de flesta par är olika fiskar). Få par: standardvärdet. */
function fjBase(all){if(all.length<10)return FJ_BASE;const a=[...all].sort((x,y)=>x-y);return Math.max(6,Math.min(20,a[a.length>>1]))}
/* Alla fiskbilder av en art i ett vatten */
function fjEntries(w,sp){
  const L=[],s=baseName(sp||'').toLowerCase();
  for(const p of passes)if(!p.pbOnly&&!p.sample&&normS(p.water)===normS(w))for(const c of p.catches||[])
    if(!(c.count>1)&&baseName(c.species||'').toLowerCase()===s)for(const id of cPhotos(c))L.push({p,c,id,side:(c.sides||{})[id]||'',box:(c.boxes||{})[id]||null});
  for(const i of indivs)if(normS(i.water)===normS(w)&&baseName(i.species||'').toLowerCase()===s)for(const c of i.others||[])for(const id of cPhotos(c))L.push({p:extPass(i,c),c,id,side:(c.sides||{})[id]||'',box:(c.boxes||{})[id]||null});
  return L;
}
/* Vatten och arter som har minst två fångster med bild */
function fjWaters(){const m=new Map();
  for(const p of passes)if(!p.pbOnly&&!p.sample&&p.water)for(const c of p.catches||[])if(cPhotos(c).length&&c.species&&!(c.count>1)){
    const k=p.water+'\u0001'+baseName(c.species);m.set(k,(m.get(k)||0)+1)}
  for(const i of indivs)if(i.water&&i.species)for(const c of i.others||[])if(cPhotos(c).length){const k=i.water+'\u0001'+baseName(i.species);m.set(k,(m.get(k)||0)+1)}
  return [...m.entries()].filter(x=>x[1]>=2).map(([k,n])=>{const [w,sp]=k.split('\u0001');return {w,sp,n}}).sort((a,b)=>b.n-a.n)}

/* Bilden ur lagret, eller ur det öppna formuläret om den inte är sparad än */
const fjBlobRec=async id=>(await getOne('photos',id).catch(()=>null))||(E&&E.newBlobs&&E.newBlobs.has(id)?{blob:E.newBlobs.get(id)}:null);
const fjKey=(id,b)=>'fj2:'+id+':'+b.map(v=>(+v).toFixed(3)).join(',');
/* Två uträkningar per bild: rutan skalad till 1200 px bredd och finare, 1800 px. Poängen är medelvärdet: enbart 1800 ger
   fler säkra gräskarpar men sämre gäddor (mätt 2026-12-23). Höga rutor får lägre bredd så att minnet i telefonen räcker. */
const FJ_FINE=1800,FJ_MAXPX=1200*2400;
/* Fjällpunkter för en bild inom rutan (från lagret om de redan är uträknade): {f, f2 (finare, eller null), key} */
async function fjFeat(id,b){
  const key=fjKey(id,b),f=await fjFeatAt(id,b,1200,key);if(!f)return null;
  return {f,f2:await fjFeatAt(id,b,FJ_FINE,'fj3:'+key.slice(4)),key};
}
async function fjFeatAt(id,b,W,k){
  const c=await getOne('meta',k).catch(()=>null);if(c&&c.v)return c.v;
  const rec=await fjBlobRec(id);if(!rec||!rec.blob)return null;
  const bm=await createImageBitmap(rec.blob),sx=b[0]*bm.width,sy=b[1]*bm.height,sw=(b[2]-b[0])*bm.width,sh=(b[3]-b[1])*bm.height;
  if(W>1200)W=Math.min(W,Math.floor(Math.sqrt(FJ_MAXPX*sw/sh)));
  if(sw<20||sh<20||W<1200){bm.close&&bm.close();return null}
  const H=Math.max(16,Math.min(2400,Math.round(sh*W/sw))),cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const x=cv.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(bm,sx,sy,sw,sh,0,0,W,H);bm.close&&bm.close();
  const px=x.getImageData(0,0,W,H).data,g=new Uint8Array(W*H);
  for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=Math.round(.299*px[j]+.587*px[j+1]+.114*px[j+2]);
  const {f}=await fjRun({t:'feat',gray:g,w:W,h:H},[g.buffer]);
  await put('meta',{k,v:f}).catch(()=>{});return f;
}
/* Jämför två bilder (svar från fjFeat): {s: poäng, pr: punktpar [xa,ya,xb,yb] från den uträkning som gav flest} */
async function fjPair(A,B){
  const one=async(fa,fb,ka,kb,pre)=>{const pk=pre+[ka,kb].sort().join('|');let r=(await getOne('meta',pk).catch(()=>null))?.v;
    if(!r){const m=await fjRun({t:'match',a:fa,b:fb});r={a:ka,s:m.score,pr:m.pairs.map(q=>q.map(v=>Math.round(v*1e4)/1e4))};await put('meta',{k:pk,v:r}).catch(()=>{})}
    return {s:r.s,pr:r.a===ka?r.pr:r.pr.map(q=>[q[2],q[3],q[0],q[1]])}};
  const r=await one(A.f,B.f,A.key,B.key,'fjp2:');if(!A.f2||!B.f2)return r;
  const q=await one(A.f2,B.f2,'fj3:'+A.key.slice(4),'fj3:'+B.key.slice(4),'fjp3:');
  return {s:Math.round((r.s+q.s)/2),pr:q.s>r.s?q.pr:r.pr};
}

/* Jämför alla bilder (samma sida, olika fångster) och ge fångstpar med bästa bildparet */
async function fjSearch(S,prog){
  const E0=fjEntries(S.w,S.sp).filter(e=>e.side&&e.box),F=new Map();let n=0;
  prog(`Räknar fjällpunkter, bild 0 av ${E0.length}…`);
  await fjMap(E0,async e=>{const f=await fjFeat(e.id,e.box);if(f&&f.f.n>=8)F.set(e.id,f);prog(`Räknar fjällpunkter, bild ${++n} av ${E0.length}…`)},S);
  const no=new Set(fjSet().no||[]),jobs=[];
  for(let i=0;i<E0.length;i++)for(let j=i+1;j<E0.length;j++){const a=E0[i],b=E0[j];
    if(a.side!==b.side||a.c===b.c||!F.has(a.id)||!F.has(b.id))continue;
    if(a.c.indiv&&a.c.indiv===b.c.indiv)continue;if(no.has(fjPairKey(a.c.id,b.c.id)))continue;jobs.push([a,b])}
  const best=new Map(),scores=[];let m=0;
  await fjMap(jobs,async([a,b])=>{
    const r=await fjPair(F.get(a.id),F.get(b.id));scores.push(r.s);const pr=r.pr,ck=fjPairKey(a.c.id,b.c.id),o=best.get(ck);
    const it={a,b,s:r.s,pr};
    if(!o){best.set(ck,{...it,sides:{[a.side]:it}})}
    else{const q=o.sides[a.side];if(!q||r.s>q.s)o.sides[a.side]=it;if(r.s>o.s)Object.assign(o,it)}
    prog(`Jämför bilder, par ${++m} av ${jobs.length}…`)},S);
  return {list:[...best.values()].sort((x,y)=>y.s-x.s),photos:E0.length,pairs:jobs.length,base:fjBase(scores)};
}

/* Rita två fiskar bredvid varandra med linjer mellan matchande punkter */
async function fjDraw(cv,it){
  const load=async e=>{const r=await fjBlobRec(e.id);return r&&r.blob?createImageBitmap(r.blob):null};
  const [A,B]=await Promise.all([load(it.a),load(it.b)]);if(!A||!B)return;
  /* bredvid varandra på datorn, ovanför varandra i smala fönster */
  const crop=(bm,b)=>({sx:b[0]*bm.width,sy:b[1]*bm.height,sw:(b[2]-b[0])*bm.width,sh:(b[3]-b[1])*bm.height}),ca=crop(A,it.a.box),cb=crop(B,it.b.box),gap=12,stack=(cv.parentElement?.clientWidth||900)<560;
  let wa,ha,wb,hb,ox,oy;
  if(stack){wa=wb=800;ha=Math.round(ca.sh*wa/ca.sw);hb=Math.round(cb.sh*wb/cb.sw);ox=0;oy=ha+gap;cv.width=wa;cv.height=ha+gap+hb}
  else{ha=hb=260;wa=Math.round(ca.sw*ha/ca.sh);wb=Math.round(cb.sw*hb/cb.sh);ox=wa+gap;oy=0;cv.width=wa+gap+wb;cv.height=ha}
  const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,cv.width,cv.height);
  x.drawImage(A,ca.sx,ca.sy,ca.sw,ca.sh,0,0,wa,ha);x.drawImage(B,cb.sx,cb.sy,cb.sw,cb.sh,ox,oy,wb,hb);
  x.strokeStyle='rgba(255,230,0,.75)';x.lineWidth=stack?2:1.5;x.fillStyle='rgba(255,230,0,.95)';
  for(const [x1,y1,x2,y2] of it.pr){const p=[x1*wa,y1*wa],q=[ox+x2*wb,oy+y2*wb];x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke();
    for(const z of [p,q]){x.beginPath();x.arc(z[0],z[1],2.5,0,7);x.fill()}}
  A.close&&A.close();B.close&&B.close();
}

/* ---------- ruta och sida på fiskbilder ---------- */
/* list: [{p,c,id,side,box}]. o.form: bilderna hör till öppna passformuläret (sparas när passet sparas). done(antal ändrade) */
function openFishBox(list,i0,done,o={}){
  const d=$('#fbDlg');let i=i0,box=null,side='',changed=0;
  const showRect=()=>{const r=$('#fbRect');if(!r)return;if(!box){r.hidden=true;return}r.hidden=false;
    Object.assign(r.style,{left:box[0]*100+'%',top:box[1]*100+'%',width:(box[2]-box[0])*100+'%',height:(box[3]-box[1])*100+'%'})};
  const load=()=>{const e=list[i];box=e.box?[...e.box]:null;side=e.side||'';draw()};
  const finish=()=>{d.close();if(changed&&!o.form){refresh();autoSync()}if(done)done(changed)};
  const draw=()=>{const e=list[i],last=i>=list.length-1;
    $('#fbBody').innerHTML=`<h2 id="fbTitle" tabindex="-1" autofocus>Märk fisken</h2>
      <p class="sub" style="margin:0 0 6px">${list.length>1?`Bild ${i+1} av ${list.length} · `:''}${esc(catchDate(e.c,e.p)||'')} · ${esc(e.c.species||'')}${e.c.weight!=null?' · '+fmt(e.c.weight,3)+' kg':''}</p>
      <p class="sub" style="margin:0 0 10px">Dra en ruta runt hela fisken, från nosen till stjärten. Justera med handtagen eller flytta hela rutan. Välj sedan vilken sida som syns. Huvudet åt vänster med ryggen uppåt betyder vänster sida.</p>
      <div class="fbouter"><div class="fbwrap" id="fbWrap"><img data-photo="${esc(e.id)}" alt="" id="fbImg" draggable="false"><span class="fbrect" id="fbRect" hidden>${["nw","n","ne","e","se","s","sw","w"].map(h=>`<i class="fbh ${h}"></i>`).join("")}</span></div></div>
      <div class="row fbside"><span class="sub">Sida som syns:</span><button type="button" class="btn small${side==='V'?' on':''}" data-fbs="V">Vänster</button><button type="button" class="btn small${side==='H'?' on':''}" data-fbs="H">Höger</button></div>
      <div class="row wbtns">${list.length>1?'<button type="button" class="btn" id="fbSkip">Hoppa över</button>':''}<button type="button" class="btn" id="fbClose">${list.length>1?'Klar':'Avbryt'}</button><button type="button" class="btn primary" id="fbSave">${list.length>1&&!last?'Spara och nästa':'Spara'}</button></div>`;
    hydrateImgs($('#fbBody')).then(showRect);
    /* Ny ruta: dra utanför. Justera: dra i ett hörn eller en kant (handtagen). Flytta: dra inuti. */
    const wrap=$('#fbWrap');let drag=null;
    const R=()=>$('#fbImg').getBoundingClientRect(),cl=v=>Math.min(1,Math.max(0,v));
    const at=ev=>{const r=R();return [cl((ev.clientX-r.left)/r.width),cl((ev.clientY-r.top)/r.height)]};
    const hit=(q,r)=>{if(!box)return 'new';const tx=22/r.width,ty=22/r.height,[x0,y0,x1,y1]=box;
      if(q[0]<x0-tx||q[0]>x1+tx||q[1]<y0-ty||q[1]>y1+ty)return 'new';
      const m=(Math.abs(q[1]-y0)<ty?'n':Math.abs(q[1]-y1)<ty?'s':'')+(Math.abs(q[0]-x0)<tx?'w':Math.abs(q[0]-x1)<tx?'e':'');
      return m||'move'};
    const CUR={new:'crosshair',move:'move',n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize',nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize'};
    wrap.onpointerdown=ev=>{ev.preventDefault();wrap.setPointerCapture(ev.pointerId);const q=at(ev);drag={mode:hit(q,R()),q,orig:box?[...box]:null};wrap.style.cursor=CUR[drag.mode]};
    wrap.onpointermove=ev=>{const q=at(ev);
      if(!drag){wrap.style.cursor=CUR[hit(q,R())];return}
      const {mode,orig}=drag,dx=q[0]-drag.q[0],dy=q[1]-drag.q[1];
      if(mode==='new')box=[Math.min(drag.q[0],q[0]),Math.min(drag.q[1],q[1]),Math.max(drag.q[0],q[0]),Math.max(drag.q[1],q[1])];
      else if(mode==='move'){const ddx=Math.min(1-orig[2],Math.max(-orig[0],dx)),ddy=Math.min(1-orig[3],Math.max(-orig[1],dy));box=[orig[0]+ddx,orig[1]+ddy,orig[2]+ddx,orig[3]+ddy]}
      else{const b=[...orig];if(mode.includes('w'))b[0]=cl(orig[0]+dx);if(mode.includes('e'))b[2]=cl(orig[2]+dx);if(mode.includes('n'))b[1]=cl(orig[1]+dy);if(mode.includes('s'))b[3]=cl(orig[3]+dy);
        box=[Math.min(b[0],b[2]),Math.min(b[1],b[3]),Math.max(b[0],b[2]),Math.max(b[1],b[3])]}
      showRect()};
    wrap.onpointerup=wrap.onpointercancel=()=>{if(drag&&box&&(box[2]-box[0]<.03||box[3]-box[1]<.03))box=drag.orig;drag=null;showRect()};
    $('#fbBody').querySelectorAll('[data-fbs]').forEach(b=>b.onclick=()=>{side=b.dataset.fbs;$('#fbBody').querySelectorAll('[data-fbs]').forEach(x=>x.classList.toggle('on',x===b))});
    $('#fbClose').onclick=finish;
    if($('#fbSkip'))$('#fbSkip').onclick=()=>{if(last)finish();else{i++;load()}};
    $('#fbSave').onclick=async()=>{
      if(!box){toast('Dra en ruta runt fisken');return}if(!side){toast('Välj vilken sida som syns');return}
      e.c.boxes=e.c.boxes||{};e.c.boxes[e.id]=box.map(v=>Math.round(v*1000)/1000);e.c.sides=e.c.sides||{};e.c.sides[e.id]=side;e.box=e.c.boxes[e.id];e.side=side;changed++;
      if(e.p.ext)await saveExt(e.p.ext,e.c);else if(!o.form){e.p.updatedAt=new Date().toISOString();await put('passes',e.p)}
      if(last)finish();else{i++;load()}};
  };
  load();if(d.showModal&&!d.open)d.showModal();else d.setAttribute('open','');
}

/* ---------- Sök återfångster ---------- */
const fjDesc=(e)=>[esc(catchDate(e.c,e.p)||''),e.p.ext?'fångad av '+esc(extBy(e.c)):'',e.c.weight!=null?fmt(e.c.weight,3)+' kg':'',e.c.indiv?'🐟 '+esc(indivName(e.c.indiv)):''].filter(Boolean).join(' · ');
/* Fångstparet visat från vald sida (S.side), annars den sida som matchar bäst */
const fjView=(x,S)=>x.sides[S.side[fjPairKey(x.a.c.id,x.b.c.id)]]||x;
/* Bilder av de två fångsterna som saknar ruta eller sida */
const fjNoSide=x=>[x.a.c,x.b.c].reduce((n,c)=>n+cPhotos(c).filter(id=>!(c.sides||{})[id]||!(c.boxes||{})[id]).length,0);
function openRecapSearch(w0,sp0){
  const d=$('#fjDlg'),W=fjWaters();
  const S={w:w0||ui.iWater||(W[0]||{}).w||'',sp:sp0||ui.iSpecies||'',res:null,busy:false,cancel:false,prog:'',done:{},side:{}};
  const fixSp=()=>{const L=W.filter(x=>x.w===S.w);if(!L.some(x=>normS(x.sp)===normS(S.sp)))S.sp=(L[0]||{}).sp||''};fixSp();
  const close=()=>{S.cancel=true;d.close()};
  const draw=()=>{
    const ents=S.w&&S.sp?fjEntries(S.w,S.sp):[],todo=ents.filter(e=>!e.side||!e.box),ok=ents.length-todo.length,lim=fjLimits(S.res&&S.res.base);
    const items=S.res?S.res.list.filter(x=>x.s>=lim.maybe||S.done[fjPairKey(x.a.c.id,x.b.c.id)]):[];
    $('#fjBody').innerHTML=`<h2 id="fjTitle" tabindex="-1" autofocus>Sök återfångster</h2>
      <p class="sub" style="margin:0 0 10px">Appen jämför mönstret på fisken (fjäll och fläckar) i alla fångstbilder av samma art i ett vatten och visar paren som liknar varandra mest. Allt räknas i telefonen eller datorn, utan nät och utan kostnad. Du avgör själv vad som är samma fisk.</p>
      ${W.length?`<div class="scope"><select id="fjW" aria-label="Vatten">${[...new Set(W.map(x=>x.w))].map(w=>`<option${w===S.w?' selected':''}>${esc(w)}</option>`).join('')}</select><select id="fjSp" aria-label="Art">${W.filter(x=>x.w===S.w).map(x=>`<option${normS(x.sp)===normS(S.sp)?' selected':''}>${esc(x.sp)}</option>`).join('')}</select></div>
      <p class="sub" id="fjInfo">${ents.length} ${ents.length===1?'bild':'bilder'} av ${esc(S.sp.toLowerCase())} i ${esc(S.w)}. ${ok} ${ok===1?'har':'har'} ruta och sida${todo.length?`, ${todo.length} saknar`:''}.</p>
      <div class="row">${todo.length?`<button type="button" class="btn" id="fjMark">Märk bilder (${todo.length} kvar)</button>`:''}<button type="button" class="btn primary" id="fjGo"${ok<2||S.busy?' disabled':''}>${S.res?'Sök igen':'Sök'}</button>${S.busy?'<button type="button" class="btn ghost" id="fjStop">Avbryt</button>':''}</div>
      ${ok<2&&!S.busy?'<p class="sub">Minst två bilder behöver ruta och sida.</p>':''}
      <p class="sub" id="fjProg" aria-live="polite">${esc(S.prog)}</p>
      ${S.res?`<h3 class="wsub">${items.length?`${items.length} ${items.length===1?'möjlig återfångst':'möjliga återfångster'}`:'Inga par som liknar varandra tillräckligt'}</h3>
        <p class="sub" style="margin:0 0 8px">${S.res.photos} bilder, ${S.res.pairs} jämförda par. Olika bilder av olika fiskar får i den här sökningen oftast runt ${lim.base} matchande punkter. <b>Stark</b> = minst ${lim.strong}, <b>möjlig</b> = ${lim.maybe}–${lim.strong-1}. ${lim.own?`Gränserna bygger på dina ${lim.n} svar.`:`Gränserna är provade på gräskarp och gädda och blir dina egna när du har svarat på minst 8 par (${lim.n} hittills).`}</p>
        <div class="fjlist">${items.map((x,k)=>{const pk=fjPairKey(x.a.c.id,x.b.c.id),dn=S.done[pk],strong=x.s>=lim.strong,v=fjView(x,S),sd=Object.keys(x.sides).sort().reverse(),miss=fjNoSide(x);
          return `<div class="fjitem" data-fji="${k}"><div class="fjhead"><span class="fjchip${strong?' strong':''}">${strong?'Stark':'Möjlig'}</span><b>${v.s} matchande punkter</b>${sd.length>1?`<span class="fjsides" role="group" aria-label="Sida">${sd.map(z=>`<button type="button" class="btn small${z===v.a.side?' on':''}" data-fjside="${k}" data-side="${z}" aria-pressed="${z===v.a.side}">${SIDE_LBL[z]} sida</button>`).join('')}</span>`:`<span class="sub">${SIDE_LBL[v.a.side]} sida</span>`}</div>${catchDate(x.a.c,x.a.p)&&catchDate(x.a.c,x.a.p)===catchDate(x.b.c,x.b.p)?'<p class="sub fjsame">Samma dag: kontrollera att det är fisken och inte bakgrunden som matchar.</p>':''}
            ${sd.length>1&&v.s<x.s?`<p class="sub fjsnote">Bästa sidan: ${SIDE_LBL[x.a.side].toLowerCase()} med ${x.s} punkter.</p>`:''}
            <canvas class="fjcv" data-fjcv="${k}"></canvas><div class="fjmeta"><span>${fjDesc(x.a)}</span><span>${fjDesc(x.b)}</span></div>
            ${miss?`<p class="sub fjsnote">${miss} ${miss===1?'bild':'bilder'} av de här fångsterna saknar ruta eller sida och är inte jämförda. Märk dem för att kunna byta sida.</p>`:''}
            ${dn?`<p class="fjdone">${esc(dn)}</p>`:`<div class="row fjbtns"><button type="button" class="btn small" data-fjcmp="${k}">Jämför</button><button type="button" class="btn small" data-fjno="${k}">Inte samma</button><button type="button" class="btn small primary" data-fjyes="${k}">Samma fisk</button></div>
            <div class="inew" data-fjnb="${k}" hidden><input data-fjname="${k}" placeholder="Namn, eller tomt för ${esc(autoIndivName(x.a.c.species))}"><button type="button" class="btn" data-fjnew="${k}">Skapa och koppla</button></div>`}</div>`}).join('')}</div>`:''}`
      :'<p class="sub">Det finns inga vatten med minst två fångster med bild av samma art ännu.</p>'}
      <div class="row wbtns"><button type="button" class="btn primary" id="fjClose">Stäng</button></div>`;
    $('#fjClose').onclick=close;
    if(!W.length)return;
    $('#fjW').onchange=e=>{S.w=e.target.value;fixSp();S.res=null;S.prog='';draw()};
    $('#fjSp').onchange=e=>{S.sp=e.target.value;S.res=null;S.prog='';draw()};
    if($('#fjMark'))$('#fjMark').onclick=()=>openFishBox(todo,0,()=>draw());
    if($('#fjStop'))$('#fjStop').onclick=()=>{S.cancel=true};
    $('#fjGo').onclick=async()=>{S.busy=true;S.cancel=false;S.res=null;S.done={};S.side={};draw();
      const prog=t=>{S.prog=t;const el=$('#fjProg');if(el)el.textContent=t};
      try{const r=await fjSearch(S,prog);if(!S.cancel){S.res=r;S.prog=''}else S.prog='Avbrutet.'}
      catch(e){S.prog='Något gick fel: '+e.message}
      S.busy=false;if(d.open)draw()};
    $('#fjBody').querySelectorAll('[data-fjcv]').forEach(cv=>fjDraw(cv,fjView(items[+cv.dataset.fjcv],S)).catch(e=>console.warn(e)));
    $('#fjBody').querySelectorAll('[data-fjside]').forEach(b=>b.onclick=()=>{const k=+b.dataset.fjside,x=items[k],it=b.closest('.fjitem');
      S.side[fjPairKey(x.a.c.id,x.b.c.id)]=b.dataset.side;const v=fjView(x,S);
      it.querySelectorAll('[data-fjside]').forEach(q=>{const on=q.dataset.side===v.a.side;q.classList.toggle('on',on);q.setAttribute('aria-pressed',on)});
      it.querySelector('.fjhead b').textContent=v.s+' matchande punkter';fjDraw(it.querySelector('canvas'),v).catch(e=>console.warn(e))});
    const answer=async(x,same,txt)=>{const s=fjSet(),pk=fjPairKey(x.a.c.id,x.b.c.id),log=[...(s.log||[]),[x.s,same?1:0,S.res.base]].slice(-300),no=[...(s.no||[])];
      if(!same&&!no.includes(pk))no.push(pk);await fjSave({no,log});S.done[pk]=txt;draw();if(ui.tab==='indiv')renderIndivs()};
    const link=async(e,id)=>{e.c.indiv=id;e.p.updatedAt=new Date().toISOString();await put('passes',e.p)};
    $('#fjBody').querySelectorAll('[data-fjno]').forEach(b=>b.onclick=()=>answer(items[+b.dataset.fjno],false,'Sparat: inte samma fisk. Paret visas inte igen.'));
    $('#fjBody').querySelectorAll('[data-fjcmp]').forEach(b=>b.onclick=()=>{const x=items[+b.dataset.fjcmp],v=fjView(x,S);
      /* alla bilder av båda fångsterna med känd sida, så att man kan byta sida i jämförelsen */
      const ph=e=>{const sd=e.c.sides||{},L=cPhotos(e.c).filter(id=>sd[id]).map(id=>({id,side:sd[id],d:catchDate(e.c,e.p),w:e.c.weight}));return {L,i:Math.max(0,L.findIndex(q=>q.id===e.id))}};
      const A=ph(v.a),B=ph(v.b);
      openCompare(A.L,B.L,{title:catchDate(x.b.c,x.b.p)||'okänt datum',leftLbl:catchDate(x.a.c,x.a.p)||'okänt datum',li:A.i,ri:B.i})});
    $('#fjBody').querySelectorAll('[data-fjyes]').forEach(b=>b.onclick=async()=>{const x=items[+b.dataset.fjyes],ia=x.a.c.indiv,ib=x.b.c.indiv;
      if(ia&&ib&&ia!==ib){if(!confirm(`Slå ihop ${indivName(ib)} med ${indivName(ia)}? Alla fångster flyttas till ${indivName(ia)}.`))return;const nm=indivName(ia);await mergeIndiv(ib,ia);refresh();autoSync();return answer(x,true,`Ihopslagen till ${nm}.`)}
      if(ia||ib){const id=ia||ib,e=ia?x.b:x.a;await link(e,id);refresh();autoSync();toast(`Kopplad till ${indivName(id)}`);return answer(x,true,`Kopplad till ${indivName(id)}.`)}
      const nb=$(`[data-fjnb="${b.dataset.fjyes}"]`);nb.hidden=false;nb.querySelector('input').focus()});
    $('#fjBody').querySelectorAll('[data-fjnew]').forEach(b=>b.onclick=async()=>{const x=items[+b.dataset.fjnew],n0=$(`[data-fjname="${b.dataset.fjnew}"]`).value;
      const rec=await newIndiv(n0,x.a.c,x.a.p),n=rec.name;await link(x.a,rec.id);await link(x.b,rec.id);refresh();autoSync();toast(`${n} skapad`);answer(x,true,`Ny individ: ${n}.`)});
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- Förslag i Koppla till individ ---------- */
/* Fiskens bilder med ruta och sida, och samma för varje möjlig individ (inte den här fångsten). */
function fjMine(c){return cPhotos(c).map(id=>({c,id,side:(c.sides||{})[id]||'',box:(c.boxes||{})[id]||null}))}
function fjIndEntries(iid,c){const L=[];for(const x of indivCatches(iid))if(x.c.id!==c.id)for(const id of cPhotos(x.c)){const side=(x.c.sides||{})[id]||'',box=(x.c.boxes||{})[id]||null;if(side&&box)L.push({p:x.p,c:x.c,id,side,box})}return L}
/* Fångster av samma art i vattnet som inte hör till någon individ, nyast först: [{key,p,c}]. p är formulärets pass, så
   fiskarna i det tas därifrån (även osparade). Par som fått svaret Inte samma är inte med. */
const fjNoKey=c=>'c:'+c.id;
function fjNameless(c,p){
  if(!normS(p.water))return [];const s=baseName(c.species||'').toLowerCase(),no=new Set(fjSet().no||[]),L=[];
  for(const q of [p,...passes.filter(x=>x.id!==p.id&&!x.pbOnly&&!x.sample&&normS(x.water)===normS(p.water))])for(const x of q.catches||[])
    if(x.id!==c.id&&!x.indiv&&!(x.count>1)&&cPhotos(x).length&&baseName(x.species||'').toLowerCase()===s&&!no.has(fjPairKey(c.id,x.id)))L.push({key:fjNoKey(x),p:q,c:x});
  return L.sort((a,b)=>(catchDate(b.c,b.p)||'').localeCompare(catchDate(a.c,a.p)||''));
}
const fjMarked=x=>fjMine(x.c).filter(e=>e.side&&e.box).map(e=>({...e,p:x.p}));
/* Jämför fiskens märkta bilder med bilder från samma sida av varje kandidat: groups=[{id,E:[bilder]}], en individ eller en
   fångst utan namn. Ger per kandidat bästa bildparet, nivå (stark/möjlig/ingen) mot gränserna i fjLimits och sökningens brusnivå. */
async function fjIndScores(c,groups,prog,S){
  const mine=fjMine(c).filter(e=>e.side&&e.box),cand=groups.map(x=>({id:x.id,E:x.E.filter(e=>mine.some(m=>m.side===e.side))})).filter(x=>x.E.length);
  const pics=[...mine,...cand.flatMap(x=>x.E)],F=new Map();let n=0,m=0;
  await fjMap(pics,async e=>{if(!F.has(e.id)){const f=await fjFeat(e.id,e.box);if(f&&f.f.n>=8)F.set(e.id,f)}prog(++n,pics.length,'bild')},S);
  const res={},scores=[],jobs=[];
  for(const x of cand)for(const a of mine)for(const b of x.E)if(a.side===b.side&&F.has(a.id)&&F.has(b.id))jobs.push([x.id,a,b]);
  await fjMap(jobs,async([id,a,b])=>{
    const r=await fjPair(F.get(a.id),F.get(b.id)),pr=r.pr;scores.push(r.s);if(!res[id]||r.s>res[id].s)res[id]={a,b,s:r.s,pr};
    prog(++m,jobs.length,'par')},S);
  const base=fjBase(scores),lim=fjLimits(base);
  for(const id in res){const r=res[id];r.lvl=r.s>=lim.strong?'stark':r.s>=lim.maybe?'mojlig':'ingen'}
  return {res,base,lim,mine:mine.length,cands:cand.length};
}
/* Linjerna mellan fiskens och kandidatens bild, ovanpå den öppna dialogen */
function fjLinesBox(it,title,parent){
  const box=document.createElement('div');box.className='lbx phbox fjlbx';box.setAttribute('role','dialog');box.setAttribute('aria-label','Fjällmönstret');
  box.innerHTML=`<div class="lbx-top"><span style="font-size:14px;opacity:.85">${esc(title)}</span><button class="btn small" id="fjlClose" aria-label="Stäng">✕ Stäng</button></div><div class="fjlwrap"><canvas class="fjcv"></canvas><p class="sub">Överst eller till vänster din fisk, sedan den andra fångsten. Gula linjer går mellan punkter som stämmer.</p></div>`;
  (parent||document.body).append(box);
  const done=()=>{box.remove();document.removeEventListener('keydown',key,true)};
  try{history.pushState({fd:NI,pb:1},'');phBoxPop=done}catch{}
  const close=()=>{if(box.isConnected)history.back()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};document.addEventListener('keydown',key,true);
  box.querySelector('#fjlClose').onclick=close;fjDraw(box.querySelector('canvas'),it).catch(e=>console.warn(e));
}
