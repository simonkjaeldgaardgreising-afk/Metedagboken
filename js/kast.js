/* Kastvyn: ett foto taget från land passas in mot kartan, så att man ser var i vattnet kastet landar.
   Riktningen kommer ur bilden, längden ur wraps (aldrig ur bilden: på håll är några meter bara en bildpunkt eller två).
   Sparas på swimmet: swim.views=[{id,photo,ar,f35,lat,lon,h,refs:[{x,y,lat,lon,name,water}],hz:{v0,roll},aim:{brg,w},casts:[{id,name,brg,w,ft}]}].
   photo ligger också i swim.photos, så att bilden synkas och skyddas som swimmets övriga bilder.
   Mått i bilden: u och v är avstånd från bildens mitt i bildbredder (v nedåt), f är brännvidden i bildbredder. x och y är andelar av bilden. */
const KA_RAD=Math.PI/180,KA_COL=['#e8590c','#7048e8','#1971c2','#c2255c','#2f9e44','#f08c00'];
const kaWrap=a=>((a+540)%360+360)%360-180;
const kaNorm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},kaDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* Kameran ur horisontlinjen: v0 = horisontens läge i bildens mitt, roll = lutning i grader. h = höjd över vattnet i meter. */
function kaCam(f,v0,roll,h){
  const U=kaNorm([Math.tan(roll*KA_RAD),-1,v0/f]),F=kaNorm([-U[2]*U[0],-U[2]*U[1],1-U[2]*U[2]]);
  return {f,v0,roll,h,U,F,R:[F[1]*U[2]-F[2]*U[1],F[2]*U[0]-F[0]*U[2],F[0]*U[1]-F[1]*U[0]]}}
/* Bildpunkt till vinkel i sidled (az) och nedåt från horisonten (dep), i grader */
function kaAng(c,u,v){const d=[u,v,c.f],r=kaDot(d,c.R),f=kaDot(d,c.F);return {az:Math.atan2(r,f)/KA_RAD,dep:Math.atan2(-kaDot(d,c.U),Math.hypot(r,f))/KA_RAD}}
/* Punkt på vattnet (sidvinkel i grader, avstånd i meter) till bildpunkt. null = bakom kameran */
function kaProj(c,az,D){const s=Math.sin(az*KA_RAD)*D,k=Math.cos(az*KA_RAD)*D,P=[0,1,2].map(i=>c.R[i]*s+c.F[i]*k-c.U[i]*c.h);return P[2]>.01?{u:c.f*P[0]/P[2],v:c.f*P[1]/P[2]}:null}
/* Brännvidd i bildbredder ur kamerans uppgift om 35 mm-motsvarighet (räknas på bildens diagonal) */
const kaF35=(f35,ar)=>f35>0?f35/43.267*Math.hypot(1,ar):null;
const kaMove=(p,brg,D)=>({lat:p.lat+D*Math.cos(brg*KA_RAD)/M_LAT,lon:p.lon+D*Math.sin(brg*KA_RAD)/mLon(p.lat)});
const kaRefs=v=>(v.refs||[]).filter(r=>r.lat!=null);
/* Horisontens läge ur landmärken som är markerade där de möter vattnet: på avståndet D ligger vattenlinjen atan(h/D) under horisonten. */
function kaHorizon(v,f,roll,L){let s=0,n=0;const t=Math.tan(roll*KA_RAD);
  for(const r of L){if(r.water===false)continue;const D=distM(v,r);if(D<5)continue;const u=r.x-.5,y=(r.y-.5)*v.ar,want=Math.atan(v.h/D)/KA_RAD;let hi=y-u*t,lo=hi-2;
    for(let i=0;i<45;i++){const m=(lo+hi)/2;if(kaAng(kaCam(f,m,roll,v.h),u,y).dep>want)lo=m;else hi=m}
    s+=(lo+hi)/2*D;n+=D}
  return n?s/n:null}
/* Passar in fotot. Kamerans brännvidd (EXIF) räcker med ett landmärke, annars räknas den ut ur minst två.
   Ger {cam,head,err,auto} eller {why}. err = största avvikelsen i grader, null när inget finns att kontrollera mot. */
function kaSolve(v){
  const L=kaRefs(v),f0=kaF35(v.f35,v.ar);if(!(v.h>0))return {why:'höjd'};
  if(!L.length)return {why:'landmärke'};if(L.length<2&&!f0)return {why:'två'};
  const roll=v.hz?.roll||0,brg=L.map(r=>bearingDeg(v,r));
  const at=f=>{const auto=kaHorizon(v,f,roll,L),v0=v.hz?.v0??auto??0,cam=kaCam(f,v0,roll,v.h),off=L.map((r,i)=>brg[i]-kaAng(cam,r.x-.5,(r.y-.5)*v.ar).az);
    const head=Math.atan2(off.reduce((a,o)=>a+Math.sin(o*KA_RAD),0),off.reduce((a,o)=>a+Math.cos(o*KA_RAD),0))/KA_RAD,res=off.map(o=>kaWrap(o-head));
    return {cam,head:(head+360)%360,res,auto,cost:res.reduce((a,x)=>a+x*x,0)+(f0?(Math.log(f/f0)/.08)**2:0)}};
  if(L.length<2){const s=at(f0);return {...s,err:null}}
  if(!f0){const xs=L.map(r=>r.x);if(Math.max(...xs)-Math.min(...xs)<.12)return {why:'isär'}}
  let a=Math.log(.3),b=Math.log(8);
  for(let k=0;k<5;k++){let best=null,n=60,st=(b-a)/n;for(let i=0;i<=n;i++){const x=a+i*st,c=at(Math.exp(x)).cost;if(!best||c<best.c)best={x,c}}a=best.x-st;b=best.x+st}
  const s=at(Math.exp((a+b)/2));return {...s,err:L.length>2||f0||Math.max(...s.res.map(Math.abs))>2?Math.max(...s.res.map(Math.abs)):null}}
/* Punkt på kartan till bilden (andelar), null = bakom kameran eller närmare än en meter */
function kaToPic(v,s,p){const D=distM(v,p);if(D<1)return null;const q=kaProj(s.cam,kaWrap(bearingDeg(v,p)-s.head),D);return q&&{x:q.u+.5,y:q.v/v.ar+.5}}
const kaRings=w=>{const step=w>25?10:5,top=Math.max(20,Math.ceil(w/step)*step);return Array.from({length:Math.round(top/step)},(_,i)=>(i+1)*step)};
/* Kastets landning mot en känd plats: meter längre (+) eller kortare (−), och meter åt höger (+) eller vänster (−), sett från dig */
function kaCompare(me,land,p){const D=distM(me,land),a=kaWrap(bearingDeg(me,land)-bearingDeg(me,p))*KA_RAD;return {lon:D*Math.cos(a)-distM(me,p),side:D*Math.sin(a)}}

const swimViews=s=>(s?.views||[]).filter(v=>(s.photos||[]).includes(v.photo));
/* Slås två swims ihop följer kastvyerna med (bilderna flyttas av den som slår ihop) */
function mergeViews(tgt,from){const L=(from.views||[]).filter(v=>!(tgt.views||[]).some(x=>x.id===v.id));if(L.length)tgt.views=[...(tgt.views||[]),...structuredClone(L)]}

function openKast(w,name,back){
  $('#kastDlg')?.remove();
  const d=document.createElement('dialog');d.id='kastDlg';d.className='navdlg kastdlg';
  d.innerHTML=`<div class="navhead"><div><b>🎯 Kastvy</b><br><span class="sub">${esc(name)} · ${esc(w)}</span></div><button type="button" class="btn ghost dlgx" aria-label="Stäng">✕</button></div><div id="kaBody"></div>`;
  document.body.append(d);
  const body=d.querySelector('#kaBody'),grid=depthFor(w)?.grid||null,ft=()=>prefs.wrapFt||12,wm=()=>ft()*FT;
  let v=null,m=null,step='',added=null,saved=false,lay=[],z=1,ox=0,oy=0,sol=null,showPts=true,dirty=false;
  const rec=()=>findSwim(w,name),views=()=>swimViews(rec());
  const killMap=()=>{if(m){const x=m;m=null;rmMap(x)}lay=[]};
  /* En ny bild ligger i lagret men hör inte till swimmet förrän kastvyn sparats. extBlobs skyddar den från synkens städning. */
  const dropPhoto=async()=>{if(!added)return;const id=added;added=null;if(!views().some(x=>x.photo===id)&&!(rec()?.photos||[]).includes(id))await del('photos',id);extBlobs.delete(id)};
  const save=async()=>{const r=structuredClone(rec()||{id:uid(),kind:'swim',water:w,name,lat:null,lon:null,notes:'',photos:[]});
    r.photos=r.photos||[];if(!r.photos.includes(v.photo))r.photos.push(v.photo);
    const c=structuredClone(v);r.views=[...(r.views||[]).filter(x=>x.id!==v.id),c];await saveRec(r);saved=true;dirty=false;if(added===v.photo){extBlobs.delete(added);added=null}};
  const close=async()=>{if(dirty&&!confirm('Stäng utan att spara passningen?'))return;killMap();window.removeEventListener('resize',fit);d.close();d.remove();await dropPhoto();if(saved&&back)back()};
  d.querySelector('.dlgx').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});

  /* ---- foto och ståndplats ---- */
  const setPhoto=async(id,info)=>{const u=await photoURL(id);if(!u)return toast('Bilden finns inte på den här enheten');
    const im=new Image();im.src=u;try{await im.decode()}catch{return toast('Bilden går inte att visa')}
    const sp=swimPos(w,name),me=info?.lat!=null?{lat:info.lat,lon:info.lon}:sp;
    v={id:uid(),photo:id,ar:+(im.naturalHeight/im.naturalWidth).toFixed(5),f35:info?.f35||null,lat:me?.lat??null,lon:me?.lon??null,h:prefs.camH||null,refs:[],hz:{},aim:null,casts:[]};
    v.src=info?.lat!=null?'bilden':sp?'swimmet':'';stepFoto()};
  const newPhoto=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    const info=await exifInfo(f).catch(()=>null),b=await shrink(f,2400,.86),id=uid();if(!d.open)return;await dropPhoto();extBlobs.add(id);added=id;await put('photos',{id,blob:b});setPhoto(id,info)};
  const posTxt2=()=>v.lat==null?'Ingen plats vald än.':`📍 ${posTxt(v)}${v.src?` <span class="sub">(från ${v.src})</span>`:''}`;
  function stepFoto(){step='foto';killMap();
    const old=[...(rec()?.photos||[]),...envPhotos(w,name).map(x=>x.id)].filter((x,i,a)=>a.indexOf(x)===i&&x!==added);
    body.innerHTML=`<div class="kafoto">
      ${v?`<img class="kaprev" data-photo="${esc(v.photo)}" alt="Vald bild">`:'<p style="margin:0">Välj en bild tagen där du står när du kastar, så passas den in mot kartan. Sedan ser du ovanifrån var kastet landar.</p>'}
      <p class="sub" style="margin:0">Bäst blir en vanlig bild i 1x, liggande och inte beskuren, med horisonten rak och minst två saker som du känner igen på kartan: en udde, en brygga, en vasskant.</p>
      <div class="row"><label class="btn${v?'':' primary'}">${v?'Byt bild':'Ta eller välj bild'}<input type="file" id="kaFile" accept="image/*" hidden></label></div>
      ${old.length?`<p class="sub" style="margin:0">Eller en bild som redan finns på swimmet:</p><div class="thumbs kaold">${old.slice(0,12).map(id=>`<button type="button" data-kold="${esc(id)}" aria-label="Använd bilden"><img data-photo="${esc(id)}" alt=""></button>`).join('')}</div>`:''}
      ${v?`<fieldset><legend>Var stod du när bilden togs?</legend><p style="margin:0 0 8px" id="kaPos">${posTxt2()}</p><button type="button" class="btn small" id="kaSetPos">${v.lat==null?'Välj plats':'Ändra plats'}</button></fieldset>
      <fieldset><legend>Kamerans höjd över vattnet</legend><div class="row"><input id="kaH" inputmode="decimal" style="width:90px" value="${v.h?esc(fmt(v.h,2)):''}" aria-label="Höjd i meter"> m</div><p class="sub" style="margin:6px 0 0">Från vattenytan till telefonen. Står du på en brant är det brantens höjd plus höjden till telefonen.</p></fieldset>
      <div class="row"><button type="button" class="btn primary" id="kaNext">Passa in mot kartan</button></div>`:''}</div>`;
    hydrateImgs(body);
    $('#kaFile').onchange=newPhoto;
    body.querySelectorAll('[data-kold]').forEach(b=>b.onclick=async()=>{const id=b.dataset.kold;await dropPhoto();const p=await getOne('photos',id);setPhoto(id,p?await exifInfo(p.blob).catch(()=>null):null)});
    if(!v)return;
    $('#kaH').onchange=()=>{const h=num($('#kaH').value);v.h=h>0&&h<100?h:null;if(v.h){prefs.camH=v.h;savePrefs()}};
    $('#kaSetPos').onclick=()=>openPos({pos:v.lat!=null?{lat:v.lat,lon:v.lon}:null},{water:w,spot:name},p=>{if(!p)return;v.lat=p.lat;v.lon=p.lon;v.src='';stepFoto()},{title:'Var stod du?',what:'du stod när bilden togs',gps:true,noSwim:true});
    $('#kaNext').onclick=()=>{$('#kaH').onchange();if(v.lat==null)return toast('Välj var du stod');if(!v.h)return toast('Skriv kamerans höjd över vattnet i meter');dirty=true;stepPassa()}}

  /* ---- foto + karta sida vid sida ---- */
  function shell(panel){killMap();z=1;ox=oy=0;
    body.innerHTML=`<div class="kagrid"><div class="kaph" id="kaPh"><div class="kain" id="kaIn"><img alt="Bilden från swimmet" draggable="false"><svg id="kaSvg" preserveAspectRatio="none" viewBox="0 0 1000 ${Math.round(1000*v.ar)}"></svg><div id="kaLab"></div></div><button type="button" class="btn small kazoom" id="kaZoom">Förstora</button></div><div class="kamap" id="kaMap"></div><div class="kapanel">${panel}</div></div>`;
    photoURL(v.photo).then(u=>{const im=body.querySelector('#kaIn img');if(im&&u)im.src=u});
    m=L.map('kaMap',{scrollWheelZoom:true,wheelPxPerZoomLevel:90}).setView([v.lat,v.lon],17);addBase(m);
    if(grid)addDepthLayers(m,grid);
    $('#kaZoom').onclick=()=>{const c=focus();z=z>1?1:3;centre(c)};
    fit();setTimeout(()=>{if(m){m.invalidateSize();fit()}},80)}
  const fit=()=>{const p=$('#kaPh');if(!p)return;const g=p.parentElement,cs=getComputedStyle(g),two=cs.gridTemplateColumns.split(' ').length>1;
    const W=two?g.clientWidth/2-6:g.clientWidth,H=innerHeight*(two?.62:.4),k=Math.min(W,H/v.ar);p.style.width=k+'px';p.style.height=k*v.ar+'px';place()};
  const place=()=>{const p=$('#kaPh'),i=$('#kaIn');if(!p)return;const W=p.clientWidth,H=p.clientHeight;ox=Math.min(0,Math.max(W-W*z,ox));oy=Math.min(0,Math.max(H-H*z,oy));Object.assign(i.style,{width:W*z+'px',height:H*z+'px',left:ox+'px',top:oy+'px'});const b=$('#kaZoom');if(b)b.textContent=z>1?'Hela bilden':'Förstora'};
  const centre=c=>{const p=$('#kaPh');if(!p)return;ox=p.clientWidth/2-c.x*p.clientWidth*z;oy=p.clientHeight/2-c.y*p.clientHeight*z;place()};
  const focus=()=>{if(step==='kast'){const q=kaToPic(v,sol,land());if(q&&q.x>0&&q.x<1)return q}const r=v.refs[v.refs.length-1];return r||{x:.5,y:.5}};
  const at=e=>{const r=$('#kaIn').getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))}};
  const add=l=>{lay.push(l.addTo(m));return l},wipe=()=>{for(const l of lay)m.removeLayer(l);lay=[]};
  const numIcon=(t,c,cls='')=>L.divIcon({className:'kamk '+cls,html:`<span style="background:${c}">${t}</span>`,iconSize:[30,30],iconAnchor:[15,15]});
  const lab=(p,t,cls='',c='')=>p&&p.x>-.02&&p.x<1.02&&p.y>-.02&&p.y<1.02?`<span class="kalab ${cls}" style="left:${(p.x*100).toFixed(2)}%;top:${(p.y*100).toFixed(2)}%${c?';background:'+c:''}">${t}</span>`:'';
  const poly=(pts,cls)=>{let s='',on=false;for(const p of pts){if(!p||p.x<-1||p.x>2||p.y<-1||p.y>3){on=false;continue}s+=(on?'L':'M')+(p.x*1000).toFixed(1)+' '+(p.y*1000*v.ar).toFixed(1);on=true}return s?`<path class="${cls}" d="${s}"/>`:''};
  const horizon=s=>{const t=Math.tan(s.cam.roll*KA_RAD);return poly([0,1].map(x=>({x,y:(s.cam.v0+(x-.5)*t)/v.ar+.5})),'kahor')};

  /* ---- passa in ---- */
  function stepPassa(){step='passa';
    shell(`<div id="kaRefs"></div><p id="kaQ" class="sub" style="margin:0"></p>
      <details class="kahz"><summary>Horisonten</summary><p class="sub" style="margin:6px 0">Den streckade linjen räknas ut ur landmärkena som möter vattnet. Ligger den fel kan du flytta den. Lutningen behövs bara om bilden är sned.</p>
      <label>Höjd<input type="range" id="kaV0" min="-0.5" max="0.5" step="0.001"></label><label>Lutning<input type="range" id="kaRoll" min="-10" max="10" step="0.1"></label><button type="button" class="btn small" id="kaAuto">Räkna ut igen</button></details>
      <div class="row"><button type="button" class="btn" id="kaBack">Bild och plats</button><button type="button" class="btn primary" id="kaDone">Klar, visa kastet</button></div>`);
    /* Hjälpen överst, så att nästa steg syns utan att rulla i mobilen */
    body.querySelector('.kagrid').insertAdjacentHTML('afterbegin','<p id="kaHelp" class="kahelp" aria-live="polite"></p>');
    const ph=$('#kaPh');let dn=null;ph.style.touchAction='pan-y';
    ph.onpointerdown=e=>{if(e.target.closest('.kazoom')||e.button>0)return;const mk=e.target.closest('[data-kr]');dn={x:e.clientX,y:e.clientY,ox,oy,r:mk?v.refs[+mk.dataset.kr]:null,mv:false};if(mk||z>1){e.preventDefault();try{ph.setPointerCapture(e.pointerId)}catch{}}};
    ph.onpointermove=e=>{if(!dn)return;if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>8)dn.mv=true;if(!dn.mv)return;
      if(dn.r){Object.assign(dn.r,at(e));dirty=true;drawPassa(true)}else if(z>1){ox=dn.ox+e.clientX-dn.x;oy=dn.oy+e.clientY-dn.y;place()}};
    ph.onpointercancel=()=>{dn=null};
    ph.onpointerup=e=>{const s=dn;dn=null;if(!s)return;if(s.r){drawPassa();return}if(s.mv)return;
      const o=v.refs.find(r=>r.lat==null),q=at(e);if(o)Object.assign(o,q);else{if(v.refs.length>=6)return toast('Sex landmärken räcker');v.refs.push({...q,lat:null,lon:null,name:'',water:true})}dirty=true;drawPassa()};
    const setRef=(p,nm)=>{const o=v.refs.find(r=>r.lat==null);if(!o)return toast('Tryck först på landmärket i bilden');o.lat=+p.lat.toFixed(6);o.lon=+p.lon.toFixed(6);if(nm&&!o.name)o.name=nm;dirty=true;drawPassa()};
    m.on('click',e=>setRef({lat:e.latlng.lat,lon:e.latlng.lng}));
    addPtDots(m,navPts(w).filter(p=>p.kind==='swim'&&distM(v,p)>8),p=>setRef(p,p.spot));
    $('#kaV0').oninput=e=>{v.hz.v0=+e.target.value;dirty=true;drawPassa(true)};$('#kaRoll').oninput=e=>{v.hz.roll=+e.target.value;dirty=true;drawPassa(true)};
    $('#kaAuto').onclick=()=>{v.hz={};dirty=true;drawPassa()};
    $('#kaBack').onclick=stepFoto;
    $('#kaDone').onclick=async()=>{v.refs=kaRefs(v);sol=kaSolve(v);if(sol.why)return;if(!v.aim)v.aim={brg:Math.round(sol.head*10)/10,w:10};await save();stepKast()};
    const L0=kaRefs(v);if(L0.length)m.fitBounds([[v.lat,v.lon],...L0.map(r=>[r.lat,r.lon])],{padding:[40,40],maxZoom:18});
    drawPassa()}
  function drawPassa(light){if(!m)return;wipe();sol=kaSolve(v);const ok=!sol.why,pend=v.refs.find(r=>r.lat==null),n=kaRefs(v).length;
    const mk=add(L.marker([v.lat,v.lon],{draggable:true,icon:numIcon('Du','#1971c2','me')}));mk.on('dragend',()=>{const p=mk.getLatLng();v.lat=+p.lat.toFixed(6);v.lon=+p.lng.toFixed(6);v.src='';dirty=true;drawPassa()});
    v.refs.forEach((r,i)=>{if(r.lat==null)return;const q=add(L.marker([r.lat,r.lon],{draggable:true,icon:numIcon(i+1,KA_COL[i])}));q.on('dragend',()=>{const p=q.getLatLng();r.lat=+p.lat.toFixed(6);r.lon=+p.lng.toFixed(6);dirty=true;drawPassa()})});
    if(ok)for(const x of [0,1]){const a=sol.head+kaAng(sol.cam,x-.5,sol.cam.v0).az,e=kaMove(v,a,250);add(L.polyline([[v.lat,v.lon],[e.lat,e.lon]],{color:'#fff',weight:2,dashArray:'6 6',interactive:false}))}
    $('#kaSvg').innerHTML=ok?horizon(sol):'';
    $('#kaLab').innerHTML=v.refs.map((r,i)=>`<button type="button" class="kref${r.lat==null?' pend':''}" data-kr="${i}" style="left:${r.x*100}%;top:${r.y*100}%;background:${KA_COL[i]}" aria-label="Landmärke ${i+1}">${i+1}</button>`).join('');
    $('#kaHelp').innerHTML=pend?`Tryck nu på <b>samma plats på kartan</b> (landmärke ${v.refs.indexOf(pend)+1}).`:!n?'Tryck på ett landmärke <b>i bilden</b>, precis där det möter vattnet.':sol.why==='två'?'Ett till: tryck på nästa landmärke <b>i bilden</b>. Bilden saknar uppgift om kamerans vinkel, så det behövs minst två.':sol.why==='isär'?'Landmärkena ligger för nära varandra i bilden. Ta ett till, längre åt sidan.':n<3?'Lägg gärna till ett landmärke till, gärna långt ifrån de andra, så blir det säkrare.':'Dra i siffrorna om något ligger fel.';
    const q=$('#kaQ');q.classList.toggle('err',ok&&sol.err>3);
    q.textContent=!ok?'':sol.err==null?(n<2?'Med ett landmärke går det inte att kontrollera passningen.':'Med två landmärken går det inte att kontrollera passningen. Ett tredje visar om de stämmer.'):sol.err>3?`Landmärkena stämmer inte överens, de skiljer ${fmt(sol.err,1)}°. Kontrollera siffrorna, var du stod och att bilden inte är beskuren.`:`Landmärkena stämmer inom ${fmt(Math.max(.1,sol.err),1)}°. Det är ${fmt(Math.tan(Math.max(.1,sol.err)*KA_RAD)*20*wm(),1)} m i sidled på 20 wraps.`;
    $('#kaDone').disabled=!ok||!!pend;
    if(!light){const el=$('#kaRefs');el.innerHTML=v.refs.map((r,i)=>`<div class="karef"><span class="kanum" style="background:${KA_COL[i]}">${i+1}</span><input data-krn="${i}" placeholder="Namn, t.ex. Udden" value="${esc(r.name||'')}" aria-label="Namn på landmärke ${i+1}"><label><input type="checkbox" data-krw="${i}"${r.water!==false?' checked':''}> möter vattnet</label><button type="button" class="btn small ghost" data-krd="${i}" aria-label="Ta bort landmärke ${i+1}">✕</button></div>`).join('');
      el.querySelectorAll('[data-krn]').forEach(x=>x.oninput=()=>{v.refs[+x.dataset.krn].name=x.value.trim();dirty=true});
      el.querySelectorAll('[data-krw]').forEach(x=>x.onchange=()=>{v.refs[+x.dataset.krw].water=x.checked;dirty=true;drawPassa(true)});
      el.querySelectorAll('[data-krd]').forEach(x=>x.onclick=()=>{v.refs.splice(+x.dataset.krd,1);dirty=true;drawPassa()})}
    if(ok){$('#kaV0').value=sol.cam.v0;$('#kaRoll').value=sol.cam.roll}}

  /* ---- kastet ---- */
  const land=()=>kaMove(v,v.aim.brg,v.aim.w*wm());
  let known=[];
  function stepKast(){step='kast';sol=kaSolve(v);if(sol.why)return stepPassa();if(!v.aim)v.aim={brg:sol.head,w:10};dirty=false;
    known=[...kaRefs(v).filter(r=>r.name).map(r=>({lat:r.lat,lon:r.lon,label:r.name,kind:'ref'})),...navPts(w).filter(p=>p.kind!=='pass').map(p=>({...p,label:p.kind==='swim'?p.spot:p.label}))].filter(p=>{const D=distM(v,p);return D>8&&D<400});
    known=known.filter((p,i)=>!known.slice(0,i).some(q=>q.kind==='ref'&&distM(p,q)<5));
    const vs=views();
    shell(`<p class="kares" id="kaRes" aria-live="polite"></p>
      <label class="kalen"><span>Kastets längd</span><input type="range" id="kaLen" min="1" max="45" step="0.5"><b id="kaLenT"></b></label>
      <p class="sub" style="margin:0">Dra i sidled i bilden för att sikta, eller tryck på kartan där kastet ska landa. De vita linjerna är samma avstånd i bilden och på kartan. En wrap räknas som ${fmt(ft())} fot, det ändrar du i inställningarna.</p>
      <div class="row"><input id="kaName" placeholder="Namn på kastet, t.ex. Grundklacken" style="flex:1 1 180px;width:auto"><button type="button" class="btn primary" id="kaSave">Spara kastet</button></div>
      <div id="kaCasts" class="row"></div>
      ${known.length?`<label><input type="checkbox" id="kaPts"${showPts?' checked':''}> Visa sparade platser i bilden</label>`:''}
      ${vs.length>1?`<p class="sub" style="margin:0">Bilder från swimmet:</p><div class="thumbs kaold">${vs.map(x=>`<button type="button" data-kv="${esc(x.id)}" aria-pressed="${x.id===v.id}" aria-label="Visa bilden"><img data-photo="${esc(x.photo)}" alt=""></button>`).join('')}</div>`:''}
      <div class="row"><button type="button" class="btn small" id="kaFit">Passa in igen</button><button type="button" class="btn small" id="kaNew">Ny bild</button><button type="button" class="btn small" id="kaDel" style="color:var(--fly)">Ta bort kastvyn</button></div>`);
    hydrateImgs(body.querySelector('.kapanel'));
    const ph=$('#kaPh');let drag=false;ph.style.touchAction='pan-y';
    const aim=e=>{const x=at(e).x,q=kaToPic(v,sol,land());v.aim.brg=(sol.head+kaAng(sol.cam,x-.5,((q?.y??.5)-.5)*v.ar).az+360)%360;drawKast()};
    ph.onpointerdown=e=>{if(e.target.closest('.kazoom')||e.button>0)return;drag=true;try{ph.setPointerCapture(e.pointerId)}catch{}aim(e)};
    ph.onpointermove=e=>{if(drag)aim(e)};ph.onpointerup=ph.onpointercancel=()=>{drag=false};
    ph.tabIndex=0;ph.onkeydown=e=>{const k={ArrowLeft:-.5,ArrowRight:.5}[e.key];if(!k)return;e.preventDefault();v.aim.brg=(v.aim.brg+k+360)%360;drawKast()};
    const hit=p=>{v.aim={brg:bearingDeg(v,p),w:Math.min(45,Math.max(1,Math.round(distM(v,p)/wm()*10)/10))};drawKast()};
    m.on('click',e=>hit({lat:e.latlng.lat,lon:e.latlng.lng}));
    addPtDots(m,known.filter(p=>p.kind!=='ref'),hit);
    for(const r of known.filter(p=>p.kind==='ref'))L.circleMarker([r.lat,r.lon],{radius:5,color:'#fff',weight:2,fillColor:'#7048e8',fillOpacity:1,bubblingMouseEvents:false}).addTo(m).bindTooltip(esc(r.label),{permanent:true,direction:'right',className:'katip'}).on('click',()=>hit(r));
    L.marker([v.lat,v.lon],{interactive:false,icon:numIcon('Du','#1971c2','me')}).addTo(m);
    $('#kaLen').oninput=e=>{v.aim.w=+e.target.value;drawKast()};
    if($('#kaPts'))$('#kaPts').onchange=e=>{showPts=e.target.checked;drawKast()};
    $('#kaSave').onclick=async()=>{const nm=$('#kaName').value.trim();if(!nm){$('#kaName').focus();return toast('Skriv ett namn på kastet')}v.casts=[...(v.casts||[]),{id:uid(),name:nm,brg:+v.aim.brg.toFixed(1),w:v.aim.w,ft:ft()}];await save();$('#kaName').value='';casts();toast('Kastet sparades')};
    const casts=()=>{const el=$('#kaCasts');el.innerHTML=(v.casts||[]).map((c,i)=>`<span class="kacast"><button type="button" class="btn small" data-kc="${i}">${esc(c.name)} · ${fmt(c.w,1)} wraps</button><button type="button" class="btn small ghost" data-kcd="${i}" aria-label="Ta bort ${esc(c.name)}">✕</button></span>`).join('');
      el.querySelectorAll('[data-kc]').forEach(b=>b.onclick=()=>{const c=v.casts[+b.dataset.kc];v.aim={brg:c.brg,w:Math.round(c.w*(c.ft||12)/ft()*10)/10};drawKast()});
      el.querySelectorAll('[data-kcd]').forEach(b=>b.onclick=async()=>{const c=v.casts[+b.dataset.kcd];if(!confirm(`Ta bort ${c.name}?`))return;v.casts=v.casts.filter(x=>x!==c);await save();casts()})};casts();
    body.querySelectorAll('[data-kv]').forEach(b=>b.onclick=()=>{v=structuredClone(views().find(x=>x.id===b.dataset.kv));stepKast()});
    $('#kaFit').onclick=stepPassa;$('#kaNew').onclick=()=>{v=null;stepFoto()};
    $('#kaDel').onclick=async()=>{if(!confirm('Ta bort kastvyn? Bilden finns kvar på swimmet.'))return;const r=structuredClone(rec());r.views=(r.views||[]).filter(x=>x.id!==v.id);if(!r.views.length)delete r.views;await saveRec(r);saved=true;v=structuredClone(views().at(-1)||null);v?stepKast():stepFoto()};
    const R=20*wm();m.fitBounds([0,90,180,270].map(a=>{const p=kaMove(kaMove(v,sol.head,R*.5),a,R*.62);return [p.lat,p.lon]}));
    drawKast()}
  function drawKast(){if(!m)return;wipe();const p=land(),D=v.aim.w*wm(),q=kaToPic(v,sol,p),inPic=q&&q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1;
    let svg='',lb='';const R=kaRings(v.aim.w),hw=kaAng(sol.cam,.5,sol.cam.v0).az+8;
    R.forEach((n,i)=>{const r=n*wm(),pts=[];for(let a=-hw;a<=hw;a+=1){const c=kaProj(sol.cam,a,r);pts.push(c&&{x:c.u+.5,y:c.v/v.ar+.5})}svg+=poly(pts,'karing');
      /* Långt ut ligger linjerna tätt i bilden: etiketterna sätts bredvid varandra i stället för ovanpå */
      const x=.08+.13*(i%7),near=pts.filter(Boolean).reduce((b,c)=>!b||Math.abs(c.x-x)<Math.abs(b.x-x)?c:b,null);if(near)lb+=lab(near,n+(i?'':' wraps'),'ring');
      add(L.circle([v.lat,v.lon],{radius:r,color:'#fff',weight:1.5,opacity:.85,fill:false,interactive:false}));const e=kaMove(v,sol.head-24,r);add(L.marker([e.lat,e.lon],{interactive:false,icon:L.divIcon({className:'karingl',html:`<span>${n}</span>`,iconSize:[26,18],iconAnchor:[13,9]})}))});
    const line=[];for(let i=1;i<=30;i++)line.push(kaToPic(v,sol,kaMove(v,v.aim.brg,Math.max(1.5,D*i/30))));svg+=poly(line,'kacastl');
    if(showPts)for(const k of known){const c=kaToPic(v,sol,k);lb+=lab(c,'','dot',k.kind==='ref'?'#7048e8':ptColor(k.kind));if(k.kind==='ref'||k.kind==='swim')lb+=lab(c,esc(k.label),'name')}
    if(inPic)lb+=lab(q,'','land');
    $('#kaSvg').innerHTML=svg;$('#kaLab').innerHTML=lb;
    add(L.polyline([[v.lat,v.lon],[p.lat,p.lon]],{color:'#ff7a1f',weight:3,interactive:false}));add(L.circleMarker([p.lat,p.lon],{radius:8,color:'#fff',weight:2,fillColor:'#ff7a1f',fillOpacity:1,interactive:false}));
    $('#kaLen').value=v.aim.w;$('#kaLenT').textContent=`${fmt(v.aim.w,1)} wraps`;
    const dd=grid?depthAt(grid,p.lat,p.lon):null,near=known.map(k=>({k,d:distM(k,p)})).filter(x=>x.d<60).sort((a,b)=>a.d-b.d)[0];
    let t=`<b>${fmt(D,0)} m ut</b> (${fmt(v.aim.w,1)} wraps) åt ${dirName(v.aim.brg)}${dd!=null?`, <b>${fmt(dd,1)} m djup</b> enligt din djupkarta`:''}.`;
    if(near){const c=kaCompare(v,p,near.k),a=Math.round(c.lon),b=Math.round(c.side);t+=near.d<3?` Rakt på <b>${esc(near.k.label)}</b>.`:` Jämfört med <b>${esc(near.k.label)}</b> landar du ${[a?`${Math.abs(a)} m ${a>0?'längre ut':'kortare'}`:'',b?`${Math.abs(b)} m till ${b>0?'höger':'vänster'}`:''].filter(Boolean).join(' och ')}.`}
    if(!inPic)t+=' Kastet ligger utanför bilden.';
    $('#kaRes').innerHTML=t}

  window.addEventListener('resize',fit);
  if(d.showModal)d.showModal();else d.setAttribute('open','');
  if(!window.L){body.innerHTML='<p>Kartan kunde inte laddas. Försök igen när du har nät.</p>';return}
  const last=views().at(-1);if(last){v=structuredClone(last);stepKast()}else stepFoto();
}
