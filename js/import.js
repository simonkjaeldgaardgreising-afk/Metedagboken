/* Metedagboken – Hitta saknade pass i bilder och importera vatten.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- hitta saknade pass i bilder ----------
   Läser tagningstid (EXIF DateTimeOriginal) och plats ur bildfiler, eller tagningstid ur Google Foto (där tar Google
   bort platsen). Bilderna grupperas per tur och jämförs med passen. Inget skapas automatiskt: varje förslag öppnas
   som ett nytt pass som användaren själv sparar. Förslag som avfärdats sparas i fd_photoskip. */
let fmState=null;
const FM_NEAR=5000;
const fmSkip=()=>{try{return new Set(JSON.parse(ls.get('fd_photoskip')||'[]'))}catch{return new Set()}};
const fmKey=c=>c.days[0]+'|'+(c.lat!=null?c.lat.toFixed(2)+','+c.lon.toFixed(2):'');
/* Avfärdade bilder sparas en och en (fd_photoskip2), så att turen hålls borta även om bilderna väljs i en annan uppsättning
   och turen därför delas upp lite annorlunda. En tur räknas som avfärdad när minst hälften av bilderna är det. */
const fmPk=x=>x.date+' '+x.time+'|'+(x.name||'');
const fmSkipP=()=>{try{return new Set(JSON.parse(ls.get('fd_photoskip2')||'[]'))}catch{return new Set()}};
const fmIsSkipped=(c,sk,sp)=>sk.has(fmKey(c))||c.items.filter(x=>sp.has(fmPk(x))).length*2>=c.items.length;
function fmDoSkip(c){const s=fmSkip();s.add(fmKey(c));ls.set('fd_photoskip',JSON.stringify([...s].slice(-2000)));
  const p=fmSkipP();for(const x of c.items)p.add(fmPk(x));ls.set('fd_photoskip2',JSON.stringify([...p].slice(-20000)))}
/* Listan sparas (utan bilderna själva) i fd_fmlist så att den finns kvar tills man gått igenom den */
function fmSave(){if(!fmState)return;const S=fmState;
  ls.set('fd_fmlist',JSON.stringify({src:S.src,n:S.n,skip:S.skip,at:S.at||0,items:S.items.map(({date,time,lat,lon,name,gp})=>({date,time,lat,lon,name,...(gp?{gp}:{})}))}))}
function fmLoad(){try{const j=JSON.parse(ls.get('fd_fmlist')||'null');if(j&&Array.isArray(j.items)&&j.items.length){fmState={...j,restored:true,clusters:fmCluster(j.items.map(x=>({...x})))}}}catch{}}
/* Packar upp JPEG-filer ur en zip (som Google Foto ger när man laddar ner flera bilder). */
/* ---------- Importera vatten: Google Maps (via Google Takeout), KML/KMZ, GeoJSON och GPX ---------- */
const wiOf=w=>waterinfo.find(x=>normS(x.water)===normS(w));
const wiPos=w=>{const r=wiOf(w);return r&&r.lat!=null?{lat:+r.lat,lon:+r.lon}:null};
const SWE={lat:62.5,lon:16};
const pinWater=(w,cur,done)=>openPos({pos:cur},{water:w},done,{title:'Var ligger '+(w||'vattnet')+'?',what:'vattnet ligger',gps:true,noSwim:true,center:SWE,zoom:5});
/* Koordinater i en Google Maps-länk: !3d…!4d… (platsen), annars @lat,lon, /search/lat,lon eller q=lat,lon */
function gmCoords(u){if(!u)return null;try{u=decodeURIComponent(String(u))}catch{u=String(u)}
  const m=u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||u.match(/[@/=:](-?\d{1,2}\.\d{3,}),\s*\+?(-?\d{1,3}\.\d{3,})/);if(!m)return null;
  const lat=+m[1],lon=+m[2];return Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat||lon)?{lat:+lat.toFixed(6),lon:+lon.toFixed(6)}:null}
function parseCsvText(t){const R=[];let row=[],f='',q=false;t=t.replace(/^\uFEFF/,'');
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);R.push(row);row=[];f=''}else f+=c}
  if(f||row.length){row.push(f);R.push(row)}return R}
/* Läser en fil och ger platser [{name,lat,lon,note,list}] */
async function placesFrom(name,blob){const ext=(name.match(/\.([a-z]+)$/i)||[])[1]?.toLowerCase(),list=name.split('/').pop().replace(/\.[^.]+$/,''),out=[];
  if(ext==='zip'||ext==='kmz'){for(const x of await unzipFiles(blob,/\.(json|geojson|csv|kml|gpx)$/i)){if(/review|recension|kommentar|comment/i.test(x.name))continue;out.push(...await placesFrom(ext==='kmz'?list+'.kml':x.name,x.blob))}return out}
  const txt=await blob.text();
  if(ext==='json'||ext==='geojson'){let j;try{j=JSON.parse(txt)}catch{return out}
    for(const f of j&&j.type==='FeatureCollection'?j.features||[]:[]){const pr=f.properties||{},c=f.geometry?.coordinates;
      let pos=Array.isArray(c)&&(+c[0]||+c[1])?{lat:+(+c[1]).toFixed(6),lon:+(+c[0]).toFixed(6)}:null;pos=pos||gmCoords(pr.google_maps_url||pr['Google Maps URL']);
      const nm=pr.location?.name||pr.Title||pr.title||pr.name||pr.Name||'';out.push({name:String(nm).trim(),...pos,note:pr.location?.address||'',list})}}
  else if(ext==='csv'){const R=parseCsvText(txt).filter(r=>r.some(x=>x.trim()));if(!R.length)return out;const h=R[0].map(x=>x.trim().toLowerCase());
    const col=(...k)=>h.findIndex(x=>k.includes(x)),hasH=col('title','titel','name','namn','url','webbadress')>=0;
    let ni=col('title','titel','name','namn'),ui=col('url','webbadress','länk'),oi=col('note','anteckning','comment','kommentar');if(ni<0)ni=0;
    for(const r of hasH?R.slice(1):R){const hi=ui>=0?ui:r.findIndex(x=>/^https?:/.test(x||'')),u=hi>=0?r.slice(hi).join(','):'';const pos=gmCoords(u);const nm=(r[ni]||'').trim();if(!nm&&!pos)continue;out.push({name:nm,...pos,note:(oi>=0?r[oi]:'')||'',list})}}
  else if(ext==='kml'){const doc=new DOMParser().parseFromString(txt,'application/xml');
    for(const pm of doc.getElementsByTagName('Placemark')){const nm=(pm.getElementsByTagName('name')[0]?.textContent||'').trim(),c=(pm.getElementsByTagName('coordinates')[0]?.textContent||'').trim().split(/\s+/)[0].split(',');
      const pos=c.length>=2&&isFinite(+c[0])&&isFinite(+c[1])&&c[0]!==''?{lat:+(+c[1]).toFixed(6),lon:+(+c[0]).toFixed(6)}:null;out.push({name:nm,...pos,note:'',list})}}
  else if(ext==='gpx'){for(const w of parseGpx(txt))if(w.kind==='wpt')out.push({name:w.name,lat:+w.lat.toFixed(6),lon:+w.lon.toFixed(6),note:'',list})}
  return out}
const GEO_KIND={LK:'sjö',LKS:'sjöar',LKN:'sjö',STM:'vattendrag',STMI:'vattendrag',RSV:'reservoar',PND:'damm',PNDS:'dammar',BAY:'vik',COVE:'vik',CHN:'kanal',CNL:'kanal',SD:'sund',INLT:'vik'};
let wiState=null;
function openWaterImport(){wiState={rows:[]};const d=$('#wiDlg');wiRender();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}}
function wiExisting(){const m=new Map();for(const w of allWaters())m.set(normS(w),w);return m}
function wiRender(){const d=$('#wiDlg'),S=wiState,ex=wiExisting();
  for(const r of S.rows){r.exists=ex.get(normS(r.name))||null;if(r.exists)r.on=false}
  const lists=[...new Set(S.rows.map(r=>r.list))],nOn=S.rows.filter(r=>r.on&&r.name.trim()).length,nEx=S.rows.filter(r=>r.exists).length;
  const row=(r,i)=>{const pos=r.lat!=null?{lat:r.lat,lon:r.lon}:null;
    return `<div class="wirow${r.exists?' wiex':''}" data-i="${i}"><input type="checkbox" data-wion aria-label="Ta med ${esc(r.name||'platsen')}"${r.on?' checked':''}${r.exists?' disabled':''}>
      <div class="wimain"><input data-winame value="${esc(r.name)}" aria-label="Vattnets namn" placeholder="Namn saknas"${r.exists?' disabled':''}>
      <div class="sub">${r.exists?`Finns redan i dagboken${normS(r.exists)===normS(r.name)&&r.exists!==r.name?' ('+esc(r.exists)+')':''}`:pos?`📍 ${posTxt(pos)}${r.posSrc?' ('+esc(r.posSrc)+')':''}${r.near?' · ligger nära '+esc(r.near):''}`:'Ingen position i filen'}</div>
      ${r.exists?'':`<div class="wiact">${!pos?`<select data-wigeo aria-label="Position för ${esc(r.name)}"><option value="">${r.geo||!r.on?'Utan position':'Söker förslag…'}</option>${(r.geo||[]).map((g,k)=>`<option value="${k}">${esc([g.name,GEO_KIND[g.feature_code],g.admin2,g.admin1,g.country_code!=='SE'?g.country:''].filter(Boolean).join(', '))}</option>`).join('')}<option value="map">Välj på kartan…</option></select>`:`<button type="button" class="btn small" data-wimap>Ändra på kartan</button>`}</div>`}</div></div>`};
  $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Importera vatten</h2>
    ${S.rows.length?'':`<p class="sub"><b>Från en lista i Google Maps:</b> gå till <a href="https://takeout.google.com/" target="_blank" rel="noopener">takeout.google.com</a>, tryck <i>Avmarkera alla</i>, kryssa i <b>Sparat</b> (dina listor) och <b>Maps (dina platser)</b> (stjärnmärkta platser) och skapa exporten. Välj sedan zip-filen här. En delad länk till listan går inte att läsa, eftersom appen inte har någon server.</p>
    <p class="sub">KML/KMZ från Google My Maps, GeoJSON och GPX-filer går också.</p>`}
    <div class="row"><label class="btn${S.rows.length?'':' primary'}">${S.rows.length?'Välj fler filer':'Välj fil'}<input type="file" id="wiFile" accept=".zip,.json,.geojson,.csv,.kml,.kmz,.gpx" multiple hidden></label><span class="sub" id="wiStatus">${esc(S.msg||'')}</span></div>
    ${S.rows.length?`<p class="sub">${S.rows.length} platser${nEx?`, varav ${nEx} finns redan och läggs inte till`:''}. Vatten utan position kan du ge en plats nu eller senare under Vattendrag. Inget sparas förrän du trycker Lägg till.</p>
      ${lists.map(l=>{const ix=S.rows.map((r,i)=>r.list===l?i:-1).filter(i=>i>=0);return `<div class="wigrp"><h3>${esc(l)} <span class="sub">(${ix.length})</span> <button type="button" class="btn small" data-wiall="${esc(l)}">Alla</button> <button type="button" class="btn small" data-winone="${esc(l)}">Inga</button></h3>${ix.map(i=>row(S.rows[i],i)).join('')}</div>`}).join('')}`:''}
    <div class="row wbtns"><button type="button" class="btn" id="wiClose">${S.rows.length?'Avbryt':'Stäng'}</button>${S.rows.length?`<button type="button" class="btn primary" id="wiSave"${nOn?'':' disabled'}>Lägg till ${nOn} vatten</button>`:''}</div>`;
  $('#wiClose').onclick=()=>d.close();
  $('#wiFile').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;S.msg='Läser…';$('#wiStatus').textContent=S.msg;
    let L=[];try{for(const f of files)L.push(...await placesFrom(f.name,f))}catch(err){S.msg='Filen gick inte att läsa';wiRender();return}
    const seen=new Set(S.rows.map(r=>normS(r.name)));let added=0;
    for(const x of L){const k=normS(x.name);if(!k&&x.lat==null)continue;if(k&&seen.has(k)){const o=S.rows.find(r=>normS(r.name)===k);if(o&&o.lat==null&&x.lat!=null){o.lat=x.lat;o.lon=x.lon}continue}if(k)seen.add(k);
      S.rows.push({name:x.name||'',lat:x.lat??null,lon:x.lon??null,list:x.list||'Fil',on:true,near:null});added++}
    S.msg=added?'':(L.length?'Inga nya platser i filen':'Hittade inga platser i filen');wiNear();wiRender();wiGeo()};
  if(!S.rows.length)return;
  const rowOf=el=>S.rows[+el.closest('.wirow').dataset.i];
  d.querySelectorAll('[data-wion]').forEach(b=>b.onchange=()=>{const r=rowOf(b);r.on=b.checked;wiCount();if(r.on&&!r.geo&&r.lat==null){wiRender();wiGeo()}});
  d.querySelectorAll('[data-winame]').forEach(b=>b.onchange=()=>{const r=rowOf(b),n=b.value.trim();if(n!==r.name)r.geo=null;r.name=n;wiRender();wiGeo()});
  d.querySelectorAll('[data-wiall],[data-winone]').forEach(b=>b.onclick=()=>{const l=b.dataset.wiall??b.dataset.winone;for(const r of S.rows)if(r.list===l&&!r.exists)r.on=b.dataset.wiall!=null;wiRender();wiGeo()});
  const pick=r=>pinWater(r.name,r.lat!=null?{lat:r.lat,lon:r.lon}:(r.geo&&r.geo[0]?{lat:r.geo[0].latitude,lon:r.geo[0].longitude}:null),pos=>{if(pos){r.lat=pos.lat;r.lon=pos.lon;r.posSrc='vald på kartan'}else{r.lat=r.lon=null;r.posSrc=null}wiNear();wiRender()});
  d.querySelectorAll('[data-wigeo]').forEach(s=>s.onchange=()=>{const r=rowOf(s);if(s.value==='map'){s.value='';pick(r);return}const g=r.geo?.[+s.value];if(!g)return;r.lat=+(+g.latitude).toFixed(6);r.lon=+(+g.longitude).toFixed(6);r.posSrc='sökträff, kontrollera';wiNear();wiRender()});
  d.querySelectorAll('[data-wimap]').forEach(b=>b.onclick=()=>pick(rowOf(b)));
  $('#wiSave').onclick=wiSave}
function wiCount(){const n=wiState.rows.filter(r=>r.on&&!r.exists&&r.name.trim()).length,b=$('#wiSave');if(b){b.textContent=`Lägg till ${n} vatten`;b.disabled=!n}}
/* Platser nära ett vatten som redan finns (inom 300 m) kryssas ur, men kan kryssas i igen */
function wiNear(){const known=allWaters().map(w=>({w,p:waterPos(w)})).filter(x=>x.p);
  for(const r of wiState.rows){if(r.lat==null||r.exists){r.near=null;continue}const n=known.find(x=>distM(x.p,{lat:r.lat,lon:r.lon})<300);const was=r.near;r.near=n?n.w:null;if(r.near&&!was)r.on=false}}
/* Förslag på position för ikryssade platser som saknar den i filen (bara de som ska sparas, så att stora listor går fort).
   Användaren väljer själv, inget väljs automatiskt. Bara en sökning i taget; nya ikryssningar tas med i samma varv. */
async function wiGeo(){const S=wiState;if(!S||S.geoBusy)return;S.geoBusy=true;
  try{for(;;){if(S!==wiState)return;const r=S.rows.find(r=>r.on&&!r.geo&&r.lat==null&&!r.exists&&r.name);if(!r)break;const nm=r.name;
  try{const j=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=sv&name='+encodeURIComponent(nm))).json();
    const g=(j.results||[]).sort((a,b)=>(b.country_code==='SE')-(a.country_code==='SE')||(!!GEO_KIND[b.feature_code])-(!!GEO_KIND[a.feature_code]));if(r.name===nm)r.geo=g}catch{if(r.name===nm)r.geo=[]}
  if(wiIdle())wiRender()}}finally{S.geoBusy=false}
  if(S===wiState&&wiIdle())wiRender()}
const wiIdle=()=>{const a=document.activeElement;return $('#wiDlg').open&&!(a&&$('#wiDlg').contains(a)&&a.matches('[data-winame],select'))};
/* Nytt vatten direkt under Vattendrag: namn och valfri plats. Sparas som waterinfo (src 'import') så att det syns utan pass. */
function openNewWater(){const d=$('#wiDlg');let pos=null;wiState=null;
  $('#wiBody').innerHTML=`<h2 id="wiTitle" tabindex="-1">Nytt vatten</h2>
    <label class="nwl">Namn<input id="nwName" placeholder="t.ex. Karpdammen" autocomplete="off"></label>
    <p class="sub" id="nwMsg"></p>
    <div class="row"><button type="button" class="btn" id="nwPos">📍 Sätt plats på kartan</button><span class="sub" id="nwPosTxt">Platsen är valfri, men behövs för väder.</span></div>
    <p class="sub">Swim lägger du till inne i vattnet med + Nytt swim.</p>
    <div class="row wbtns"><button type="button" class="btn" id="nwCancel">Avbryt</button><button type="button" class="btn primary" id="nwSave" disabled>Spara</button></div>`;
  const chk=()=>{const n=$('#nwName').value.trim(),ex=n&&wiExisting().get(normS(n));$('#nwMsg').textContent=ex?`${ex} finns redan.`:'';$('#nwSave').disabled=!n||!!ex};
  $('#nwName').oninput=chk;
  $('#nwPos').onclick=()=>pinWater($('#nwName').value.trim(),pos,np=>{pos=np||null;$('#nwPosTxt').textContent=pos?'📍 '+posTxt(pos):'Platsen är valfri, men behövs för väder.';$('#nwPos').textContent=pos?'📍 Ändra plats':'📍 Sätt plats på kartan'});
  $('#nwCancel').onclick=()=>d.close();
  $('#nwSave').onclick=async()=>{chk();if($('#nwSave').disabled)return;const w=$('#nwName').value.trim(),now=new Date().toISOString();
    const rec={id:uid(),kind:'waterinfo',water:w,src:'import',createdAt:now,updatedAt:now};if(pos){rec.lat=pos.lat;rec.lon=pos.lon}
    await put('passes',rec);all.push(rec);refresh();d.close();render();toast(w+' lades till');autoSync();openWaterView(w)};
  if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}setTimeout(()=>$('#nwName')?.focus(),50)}
async function wiSave(){const S=wiState,ex=wiExisting(),now=new Date().toISOString();let n=0;
  for(const r of S.rows){const w=r.name.trim();if(!r.on||!w||ex.has(normS(w)))continue;ex.set(normS(w),w);
    const rec={id:uid(),kind:'waterinfo',water:w,src:'import',createdAt:now,updatedAt:now};if(r.lat!=null){rec.lat=r.lat;rec.lon=r.lon}
    await put('passes',rec);all.push(rec);n++}
  refresh();$('#wiDlg').close();wiState=null;render();toast(n===1?'1 vatten lades till':n+' vatten lades till');autoSync()}
async function unzipImages(file){return (await unzipFiles(file,/\.(jpe?g|heic|heif)$/i)).map(x=>new File([x.blob],x.name.split('/').pop(),{type:/\.jpe?g$/i.test(x.name)?'image/jpeg':'image/heic'}))}
/* Packar upp de filer i en zip vars namn matchar re. Ger [{name,blob}] med hela sökvägen i zip-filen. */
async function unzipFiles(file,re){
  const buf=await file.arrayBuffer(),v=new DataView(buf),out=[];
  let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)return out;
  let o=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);
  for(let i=0;i<n&&v.getUint32(o,true)===0x02014b50;i++){
    const meth=v.getUint16(o+10,true),csz=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),xl=v.getUint16(o+30,true),cl=v.getUint16(o+32,true),lo=v.getUint32(o+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,o+46,nl));o+=46+nl+xl+cl;
    if(!re.test(name)||name.startsWith('__MACOSX'))continue;
    const start=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=new Blob([new Uint8Array(buf,start,csz)]);
    try{const blob=meth===0?raw:meth===8&&window.DecompressionStream?await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():null;
      if(blob)out.push({name,blob})}catch{}
  }
  return out}
/* Grupperar bilder till turer: samma tur om det gått kort tid sedan förra bilden och platsen stämmer. */
function fmCluster(items){
  items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const ms=x=>new Date(x.date+'T'+(x.time||'12:00')+':00').getTime(),C=[];
  for(const it of items){
    const ok=c=>{const gap=(ms(it)-ms(c.items[c.items.length-1]))/36e5;return (it.lat==null||c.lat==null||distM(it,c)<=3000)&&gap<=(it.lat!=null&&c.lat!=null?30:14)};
    /* Helst en tur med samma plats, annars den senaste som passar */
    const c=C.slice(-6).reverse().find(c=>ok(c)&&it.lat!=null&&c.lat!=null)||C.slice(-6).reverse().find(ok);
    if(c){c.items.push(it);if(c.lat==null&&it.lat!=null){c.lat=it.lat;c.lon=it.lon}}
    else C.push({items:[it],lat:it.lat??null,lon:it.lon??null})}
  for(const c of C){const d=new Set(c.items.map(x=>x.date));c.days=[...d].sort();c.first=c.items[0];c.last=c.items[c.items.length-1];
    const g=c.items.filter(x=>x.lat!=null);if(g.length){c.lat=g.reduce((t,x)=>t+x.lat,0)/g.length;c.lon=g.reduce((t,x)=>t+x.lon,0)/g.length}}
  return C}
/* Finns redan ett pass för turen? Samma dag, eller inom 6 timmar från passets tider (nattpass utan slutdatum räknas till morgonen efter),
   och på samma ställe om båda har plats. Passets plats tas från passet, annars från swimmet. */
const fmMs=(d,t)=>new Date(d+'T'+(t||'12:00')+':00').getTime();
function fmWin(p){const e=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;let a=fmMs(p.date,p.start||'00:00'),b=fmMs(e,p.end||'23:59');if(b<a)b+=864e5;return [a,b]}
const fmPassPos=p=>p.lat!=null&&p.lon!=null?{lat:+p.lat,lon:+p.lon}:swimPos(p.water,p.spot);
const fmNearPos=(c,p)=>{const q=fmPassPos(p);return c.lat==null||!q||distM(c,q)<=FM_NEAR};
const fmCovered=c=>{const a=fmMs(c.first.date,c.first.time),b=fmMs(c.last.date,c.last.time);
  return passes.some(p=>{if(p.sample||!p.date||!fmNearPos(c,p))return false;if(passDays(p).some(d=>c.days.includes(d)))return true;const [s,e]=fmWin(p);return a<=e+6*36e5&&b>=s-6*36e5})};
/* Pass några dagar ifrån som kanske är samma tur (fel datum i passet eller i kameran) */
const fmMaybe=c=>passes.filter(p=>!p.sample&&p.date&&fmNearPos(c,p)&&Math.abs(fmMs(p.date)-fmMs(c.days[0]))<=2.5*864e5).sort((x,y)=>Math.abs(fmMs(x.date)-fmMs(c.days[0]))-Math.abs(fmMs(y.date)-fmMs(c.days[0])))[0];
function fmPlace(c){if(c.lat==null)return null;let best=null;for(const k of knownPlaces()){const d=distM(c,k);if(d<=3000&&(!best||d<best.d))best={...k,d}}return best}
async function fmFromFiles(files){
  const st=$('#fmStatus');let list=[];
  for(const f of files){if(/\.zip$/i.test(f.name)||f.type==='application/zip'){st.textContent=`Packar upp ${f.name}…`;list.push(...await unzipImages(f))}else list.push(f)}
  const items=[],skip={nodate:0,unread:0,cr3:0};
  for(let i=0;i<list.length;i++){if(i%20===0){st.textContent=`Läser bild ${i+1} av ${list.length}…`;await sleep(0)}
    const f=list[i];const x=await exifInfo(f);
    if(!x){const h=new Uint8Array(await f.slice(0,2).arrayBuffer());if(h[0]===0xFF&&h[1]===0xD8||notJpeg(f))skip.nodate++;else skip.unread++;continue}
    if(!x.orig||!x.date){skip.nodate++;continue}
    const [date,time]=x.date.split(' ');items.push({date,time,lat:x.lat??null,lon:x.lon??null,file:f,name:f.name})}
  /* Samma bild som både RAW/HEIC och JPEG (samma namn och tid) räknas en gång: JPEG-filen behålls */
  const base=it=>it.name.replace(/\.[^.]+$/,'').toLowerCase()+'|'+it.date+' '+it.time,jp=new Set(items.filter(it=>!notJpeg(it.file)).map(base));
  const out=items.filter(it=>!notJpeg(it.file)||!jp.has(base(it)));
  return {items:out,skip,src:'file',n:list.length-(items.length-out.length)}}
async function fmFromGoogle(win){
  const st=$('#fmStatus');gpCancel=false;
  await login();st.textContent='Öppnar Google Foto…';
  const s=await (await gfetch('https://photospicker.googleapis.com/v1/sessions',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json();
  const uri=s.pickerUri+'/autoclose';if(win&&!win.closed)win.location.href=uri;else win=window.open(uri,'gphotos');
  st.innerHTML=`Välj bilderna i Google Foto och tryck Klar. ${win?'':`<a class="btn small" href="${esc(uri)}" target="_blank" rel="noopener">Öppna Google Foto</a>`} <button type="button" class="btn small" id="fmGpCancel">Avbryt</button>`;
  $('#fmGpCancel').onclick=()=>{gpCancel=true};
  const iv=(parseFloat(s.pollingConfig?.pollInterval)||4)*1000,deadline=Date.now()+(parseFloat(s.pollingConfig?.timeoutIn)||900)*1000;let sess=s;
  while(!sess.mediaItemsSet){if(gpCancel||Date.now()>deadline)throw new Error('Avbrutet');await sleep(iv);sess=await (await gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id)).json()}
  let all0=[],pt='';do{const j=await (await gfetch(`https://photospicker.googleapis.com/v1/mediaItems?sessionId=${s.id}&pageSize=100${pt?'&pageToken='+pt:''}`)).json();all0.push(...(j.mediaItems||[]));pt=j.nextPageToken}while(pt);
  const items=[],skip={nodate:0,unread:0};
  for(const m of all0){if(m.type==='VIDEO'||!m.mediaFile?.baseUrl)continue;const md=m.mediaFile.mediaFileMetadata||{};
    /* Utan kamera i metadatan är bilden troligen omsparad (skärmdump, Messenger m.m.), och då kan tiden vara fel. */
    if(!m.createTime||!(md.cameraMake||md.cameraModel)){skip.nodate++;continue}
    const d=new Date(m.createTime);items.push({date:localDate(d),time:d.toTimeString().slice(0,5),lat:null,lon:null,gp:m.mediaFile.baseUrl,name:m.mediaFile.filename})}
  return {items,skip,src:'google',n:all0.length,at:Date.now()}}
const fmUi={sort:'new',year:'',show:25};
/* Miniatyr eller större bild av en bild i ett förslag. Från Google Foto hämtas den med inloggningen (adressen gäller en timme). */
/* Förhandsbilder (ca 480 px) sparas i meta ('fmth:'+fmPk) så att listan visar bilderna även efter en omstart,
   när bildfilerna inte finns kvar och Google Fotos länkar slutat gälla (efter en timme). */
const FMTH='fmth:';
const fmThumbGet=it=>getOne('meta',FMTH+fmPk(it)).then(r=>r&&r.v||null).catch(()=>null);
const fmThumbPut=(it,b)=>put('meta',{k:FMTH+fmPk(it),v:b}).catch(()=>{});
const fmThumbClear=()=>tx('meta','readwrite',st=>st.delete(IDBKeyRange.bound(FMTH,FMTH+'\uffff'))).catch(()=>{});
const fmLive=it=>!!it.file||!!(it.gp&&fmState&&Date.now()-fmState.at<55*6e4);
async function fmImgUrl(it,big){
  const k=big?'bigUrl':'url';if(it[k])return it[k];
  if(it.file){if(!it.url){const b=await fmFileJpeg(it);it.url=URL.createObjectURL(b);fmThumbGet(it).then(async h=>{if(!h)fmThumbPut(it,await shrink(b,480,.7))})}return it.url}
  if(fmLive(it)){const b=await (await gfetch(it.gp+(big?'=w1600-h1600':'=w480-h480'))).blob();if(!big)fmThumbPut(it,b);it[k]=URL.createObjectURL(b);return it[k]}
  const h=await fmThumbGet(it);if(!h)return null;it.url=it.url||URL.createObjectURL(h);if(big)it.small=true;return it.url}
let fmQ=Promise.resolve();
function fmThumbs(root){
  const S=fmState,load=im=>{const [i,j]=im.dataset.fmimg.split('-').map(Number),it=S.clusters[i].items[j];
    fmQ=fmQ.then(()=>im.isConnected?fmImgUrl(it,false).then(u=>{if(u)im.src=u;else im.classList.add('gone')}).catch(()=>im.classList.add('gone')):null)};
  const io=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);load(e.target)}}),{rootMargin:'300px'}):null;
  root.querySelectorAll('[data-fmimg]').forEach(im=>{io?io.observe(im):load(im);im.onclick=()=>{const [i,j]=im.dataset.fmimg.split('-').map(Number);fmBig(S.clusters[i],j)}})}
/* Större bild, bläddra mellan turens bilder */
function fmBig(c,j){
  const box=document.createElement('div');box.className='fmbig';box.setAttribute('role','dialog');
  box.innerHTML=`<div class="fmbig-top"><span id="fmbN"></span><button type="button" class="btn small" id="fmbX">✕ Stäng</button></div><div class="fmbig-img"><img alt=""><button class="lbx-nav prev" aria-label="Föregående">‹</button><button class="lbx-nav next" aria-label="Nästa">›</button></div><div class="fmbig-cap" id="fmbCap"></div>`;
  $('#fmDlg').append(box);
  const show=async()=>{const it=c.items[j],im=box.querySelector('img');box.querySelector('#fmbN').textContent=`${j+1} / ${c.items.length}`;box.querySelector('#fmbCap').textContent=`${shortDate(it.date)} kl ${it.time}${it.name?' · '+it.name:''}`;
    box.querySelector('.prev').hidden=j===0;box.querySelector('.next').hidden=j===c.items.length-1;im.removeAttribute('src');
    try{const u=await fmImgUrl(it,true);if(u){im.src=u;if(it.small)box.querySelector('#fmbCap').textContent+=' · förhandsbild, välj bilderna igen för full storlek'}else box.querySelector('#fmbCap').textContent+=' · bilden kunde inte hämtas, välj bilderna igen'}catch{}};
  const go=d=>{const n=j+d;if(n>=0&&n<c.items.length){j=n;show()}};
  box.querySelector('.prev').onclick=()=>go(-1);box.querySelector('.next').onclick=()=>go(1);box.querySelector('#fmbX').onclick=()=>box.remove();
  box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();box.remove()}});
  zoomArea(box.querySelector('.fmbig-img'),go);box.tabIndex=-1;box.focus();show()}
function fmRender(){
  const b=$('#fmBody'),S=fmState,sk=fmSkip(),sp=fmSkipP();
  const intro=`<h2 id="fmTitle" tabindex="-1" autofocus>Hitta saknade pass</h2>
    <p>Välj bilder från dina fisketurer, så letar appen efter turer som saknar pass. Inget skapas av sig självt: du ser förslagen och väljer själv.</p>
    <div class="row"><label class="btn primary">Välj bildfiler<input type="file" id="fmFiles" accept="image/jpeg,.jpg,.jpeg,.heic,.heif,image/heic,image/heif,.cr3,.zip,application/zip,.nef,.nrw,.cr2,.arw,.srf,.sr2,.dng,.orf,.rw2,.pef,.raf,.3fr,.erf,.kdc,.mrw,.srw,.iiq" multiple hidden></label>${'webkitdirectory' in document.createElement('input')&&!/iPhone|iPad|iPod/.test(navigator.userAgent)?'<label class="btn">Välj en mapp<input type="file" id="fmDir" webkitdirectory multiple hidden></label>':''}${clientId()?'<button type="button" class="btn" id="fmGoogle">Från Google Foto</button>':''}</div>
    <p class="sub"><b>Bildfiler</b> ger både tid och plats, även RAW-filer (till exempel NEF, CR2, CR3, ARW, DNG, ORF och RAF) och HEIC från iPhone. HEIC-bilder visas bara i webbläsare som klarar formatet, till exempel Safari. <b>Välj en mapp</b> tar med alla bilder i mappen och dess undermappar. Välj fler mappar en i taget, de läggs till i listan. Du kan också dra flera mappar och bilder hit på en gång. På datorn kan du söka på till exempel "fisk" på photos.google.com, markera bilderna och välja Ladda ner. Zip-filen går att välja direkt här.${clientId()?' <b>Google Foto</b> ger bara datum, eftersom Google tar bort platsen när en app hämtar bilderna.':''}</p>
    <p class="sub">Bara kamerans tagningstid används. Bilder utan den, som skärmdumpar och bilder som skickats via Messenger eller WhatsApp, hoppas över så att de inte ger fel datum.</p>
    <p class="sub" id="fmStatus" aria-live="polite"></p>`;
  if(!S){b.innerHTML=intro;fmBind();return}
  const cov=S.clusters.filter(c=>fmCovered(c)).length,noPos=S.items.length&&!S.items.some(x=>x.lat!=null);
  const props=S.clusters.filter(c=>!c.done&&!fmIsSkipped(c,sk,sp)&&!fmCovered(c));
  if(!props.length){ls.del('fd_fmlist');fmThumbClear()}
  const noFile=S.items.some(x=>!fmLive(x));
  const years=[...new Set(props.map(c=>c.days[0].slice(0,4)))].sort().reverse();if(fmUi.year&&!years.includes(fmUi.year))fmUi.year='';
  const L=props.filter(c=>!fmUi.year||c.days[0].startsWith(fmUi.year)).sort((a,b)=>fmUi.sort==='many'?b.items.length-a.items.length:fmUi.sort==='old'?a.days[0].localeCompare(b.days[0]):(b.days[0]+b.first.time).localeCompare(a.days[0]+a.first.time));
  const sum=[`${S.n} bild${S.n===1?'':'er'} lästa`,`${S.clusters.length} tur${S.clusters.length===1?'':'er'}`,cov?`${cov} har redan pass`:'',S.skip.nodate?`${S.skip.nodate} saknar tagningstid och hoppades över`:'',S.skip.unread?`${S.skip.unread} kunde inte läsas (JPEG och de flesta RAW-format stöds, inte HEIC)`:'',S.skip.cr3?`${S.skip.cr3} CR3-filer stöds inte än`:''].filter(Boolean).join(', ');
  const old=S.src==='google'&&Date.now()-S.at>55*6e4;
  b.innerHTML=intro+`<p class="fmsum">${esc(sum)}.</p>`+
    (noPos?`<p class="sub fmnote">${S.src==='google'?'Bilderna från Google Foto har ingen plats, så förslagen jämförs bara med datum.':'Bilderna saknar plats. Har telefonen platstjänster avstängda för kameran sparas ingen position i bilden.'}</p>`:'')+
    (props.length?`<p class="sub fmnote">Listan sparas tills du gått igenom den${noFile?`. ${old?'Google Foto släpper bilderna efter en timme, och bildfiler':'Bildfilerna'} finns inte kvar efter en omstart, så du ser små förhandsbilder. För att få med bilderna i full storlek i passen: välj samma bilder igen. Det du redan avfärdat kommer inte tillbaka`:''}. <button type="button" class="btn small" id="fmClear">Rensa listan</button></p>`:'')+
    (props.length?`<h3 class="fmh">${props.length} möjliga pass saknas</h3>
      <div class="row fmctl"><select id="fmSort" aria-label="Sortering"><option value="new"${fmUi.sort==='new'?' selected':''}>Nyast först</option><option value="old"${fmUi.sort==='old'?' selected':''}>Äldst först</option><option value="many"${fmUi.sort==='many'?' selected':''}>Flest bilder</option></select>
        ${years.length>1?`<select id="fmYear" aria-label="År"><option value="">Alla år</option>${years.map(y=>`<option${fmUi.year===y?' selected':''}>${y}</option>`).join('')}</select>`:''}</div>
      <div class="fmlist">${L.slice(0,fmUi.show).map(c=>{const i=S.clusters.indexOf(c),pl=fmPlace(c),
      d0=c.days[0],d1=c.days[c.days.length-1],when=d0===d1?`${shortDate(d0)} kl ${c.first.time}${c.last.time!==c.first.time?'–'+c.last.time:''}`:`${shortDate(d0)} – ${shortDate(d1)}`;
      const sh=c.items.length<=5?c.items:[0,1,2,3].map(k=>c.items[Math.round(k*(c.items.length-1)/3)]);
      return `<div class="fmcard" data-fm="${i}"><div class="fmthumbs">${sh.map(x=>`<img data-fmimg="${i}-${c.items.indexOf(x)}" alt="Bild ${c.items.indexOf(x)+1}" tabindex="0">`).join('')}${c.items.length>sh.length?`<button type="button" class="fmmore" data-fmall="${i}">+${c.items.length-sh.length}</button>`:''}</div>
        <div class="fmtxt"><b>${esc(when)}</b><span class="sub">${c.items.length} bild${c.items.length===1?'':'er'} · ${pl?`nära ${esc(pl.water)}${pl.spot?' · '+esc(pl.spot):''} (${pl.d<1000?Math.round(pl.d/10)*10+' m':fmt(pl.d/1000,1)+' km'})`:c.lat!=null?`${fmt(c.lat,4)}, ${fmt(c.lon,4)}, inget känt vatten i närheten`:'plats saknas'}</span></div>
        ${(m=>m?`<p class="sub fmmaybe">Du har ett pass ${esc(shortDate(m.date))}${m.water?' vid '+esc(m.water):''}. Är det samma tur?</p>`:'')(fmMaybe(c))}
        <div class="row"><button type="button" class="btn small primary" data-fmnew="${i}">Skapa pass</button><button type="button" class="btn small" data-fmmask="${i}">Skapa mäskning</button>${(m=>m?`<button type="button" class="btn small" data-fmadd="${i}" data-pid="${esc(m.id)}">Lägg bilderna i det passet</button><button type="button" class="btn small" data-fmskip="${i}">Samma tur, har redan pass</button>`:'')(fmMaybe(c))}<button type="button" class="btn small" data-fmskip="${i}">Inte ett fiskepass</button></div></div>`}).join('')}</div>
      ${L.length>fmUi.show?`<button type="button" class="btn fmshow" id="fmShow">Visa fler (${L.length-fmUi.show} till)</button>`:''}`
    :`<p class="fmnone">${S.clusters.length?'Alla turer i bilderna har redan pass. Inget saknas.':'Inga bilder med tagningstid hittades.'}</p>`);
  fmBind();fmThumbs(b);
  const so=$('#fmSort');if(so)so.onchange=e=>{fmUi.sort=e.target.value;fmUi.show=25;fmRender()};
  const yr=$('#fmYear');if(yr)yr.onchange=e=>{fmUi.year=e.target.value;fmUi.show=25;fmRender()};
  const sm=$('#fmShow');if(sm)sm.onclick=()=>{fmUi.show+=25;const y=b.closest('dialog').scrollTop;fmRender();b.closest('dialog').scrollTop=y};
  b.querySelectorAll('[data-fmall]').forEach(x=>x.onclick=()=>fmBig(S.clusters[+x.dataset.fmall],0));
  const fc=$('#fmClear');if(fc)fc.onclick=()=>{ls.del('fd_fmlist');fmSet(null)};
  b.querySelectorAll('[data-fmskip]').forEach(x=>x.onclick=()=>{fmDoSkip(S.clusters[+x.dataset.fmskip]);const y=b.closest('dialog').scrollTop;fmRender();b.closest('dialog').scrollTop=y});
  b.querySelectorAll('[data-fmnew]').forEach(x=>x.onclick=()=>fmCreate(S.clusters[+x.dataset.fmnew]));
  b.querySelectorAll('[data-fmmask]').forEach(x=>x.onclick=()=>fmMask(S.clusters[+x.dataset.fmmask]));
  b.querySelectorAll('[data-fmadd]').forEach(x=>x.onclick=()=>fmAddTo(S.clusters[+x.dataset.fmadd],x.dataset.pid));
}
/* Går igenom släppta mappar rekursivt (zip tas bara med om den släpps direkt, inte inne i en mapp) */
async function dropFiles(ents){const out=[];
  const walk=async(en,top)=>{if(en.isFile){const f=await new Promise((res,rej)=>en.file(res,rej));if(top||!/\.zip$/i.test(f.name))out.push(f)}
    else if(en.isDirectory){const rd=en.createReader();for(;;){const L=await new Promise((res,rej)=>rd.readEntries(res,rej));if(!L.length)break;for(const x of L)await walk(x,false)}}};
  for(const en of ents)await walk(en,true);return out}
function fmBind(){
  const f=$('#fmFiles');if(f)f.onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;
    try{const r=await fmFromFiles(files);fmSet(r)}catch(err){$('#fmStatus').innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}};
  /* Dra och släpp: flera mappar (med undermappar) och filer på en gång */
  const dlg=$('#fmDlg');if(dlg&&!dlg._drop){dlg._drop=true;
    dlg.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();dlg.classList.add('fmdrop')}});
    dlg.addEventListener('dragleave',e=>{if(e.target===dlg)dlg.classList.remove('fmdrop')});
    dlg.addEventListener('drop',async e=>{e.preventDefault();dlg.classList.remove('fmdrop');const st=$('#fmStatus');
      const ents=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean),loose=ents.length?[]:[...e.dataTransfer.files];
      try{if(st)st.textContent='Letar efter bilder i mapparna…';const files=[...loose,...await dropFiles(ents)].filter(x=>/\.(jpe?g|zip)$/i.test(x.name)||notJpeg(x));
        if(!files.length){if(st)st.textContent='Inga bilder hittades.';return}
        fmSet(await fmFromFiles(files))}catch(err){if(st)st.innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}})}
  /* Hel mapp med undermappar: bara bildfiler tas med (inte zip, sidofiler och liknande) */
  const fd=$('#fmDir');if(fd)fd.onchange=async e=>{const files=[...e.target.files].filter(x=>/\.(jpe?g)$/i.test(x.name)||notJpeg(x));e.target.value='';
    if(!files.length){$('#fmStatus').textContent='Inga bilder i mappen.';return}
    try{const r=await fmFromFiles(files);fmSet(r)}catch(err){$('#fmStatus').innerHTML=`<span class="err">${esc(err.message||'Bilderna gick inte att läsa')}</span>`}};
  const g=$('#fmGoogle');if(g)g.onclick=async()=>{let win=null;if(tokenValid())win=window.open('','gphotos');
    try{const r=await fmFromGoogle(win);fmSet(r)}catch(err){if(win&&!win.closed&&gpCancel)win.close();const el=$('#fmStatus');if(el)el.innerHTML=`<span class="err">${esc(err.message==='login'?'Logga in igen och försök på nytt.':err.message)}</span>`}};
}
function fmSet(r){const prev=fmState;if(prev)for(const c of prev.clusters)for(const x of c.items){if(x.url)URL.revokeObjectURL(x.url);if(x.bigUrl)URL.revokeObjectURL(x.bigUrl)}fmUi.year='';fmUi.show=25;
  if(!r){fmState=null;fmThumbClear();fmRender();return}
  /* Nya bilder läggs till i den sparade listan; samma bild två gånger räknas en gång (den nya, som har bilden kvar) */
  if(prev){const have=new Set(r.items.map(fmPk)),keep=prev.items.filter(x=>!have.has(fmPk(x))).map(({url,bigUrl,...x})=>x);
    if(keep.length)r={...r,items:[...r.items,...keep],n:r.n+keep.length,skip:{nodate:r.skip.nodate+(prev.skip?.nodate||0),unread:r.skip.unread+(prev.skip?.unread||0),cr3:(r.skip.cr3||0)+(prev.skip?.cr3||0)},at:r.at||prev.at}}
  fmState={...r,clusters:fmCluster(r.items)};fmSave();fmRender()}
/* Öppnar ett nytt pass ifyllt från bilderna. Det sparas först när användaren trycker Spara. */
async function fmCreate(c){
  const d=$('#fmDlg'),pl=fmPlace(c),d0=c.days[0],d1=c.days[c.days.length-1];
  const p={id:uid(),date:d0,start:c.first.time||'',end:c.last.time&&c.last.time!==c.first.time||d1>d0?c.last.time:'',water:pl?pl.water:'',spot:pl?pl.spot:'',lat:c.lat!=null?+c.lat.toFixed(6):null,lon:c.lon!=null?+c.lon.toFixed(6):null,notes:'',photos:[],catches:[]};
  if(d1>d0)p.dateEnd=d1;
  c.done=true;fmUi.scroll=d.scrollTop;d.close();openEdit(p,{isNew:true});if(E)E.fromFm=true;
  await fmAddPhotos(c);
  if(!p.water)toast('Skriv in vilket vatten det var');
}
/* Mäskning från bilderna: ny mäskning med turens datum, klockslag, plats och bilder. Turen avfärdas när den sparas. */
async function fmMask(c){
  const d=$('#fmDlg'),pl=fmPlace(c),last=pl?masks.filter(m=>m.water===pl.water).sort((a,b)=>mkey(b).localeCompare(mkey(a)))[0]:null;
  const m={id:uid(),kind:'mask',date:c.days[0],time:c.first.time||'',water:pl?pl.water:'',spot:pl?pl.spot:'',lat:c.lat!=null?+c.lat.toFixed(6):null,lon:c.lon!=null?+c.lon.toFixed(6):null,
    method:last?.method||'',distance:'',depth:null,items:[{id:uid(),bait:'',amount:null,unit:'kg'}],notes:'',photos:[]};
  fmUi.scroll=d.scrollTop;d.close();openMaskEdit(m,false,true);if(!E)return;E.fromFm=true;E.fmSkip=c;
  await fmAddPhotos(c,'Fyll i vad du mäskade med och tryck Spara.');
  if(!m.water)toast('Skriv in vilket vatten det var');
}
/* Lägger turens bilder i passet som är öppet i formuläret */
async function fmAddPhotos(c,next){
  const st=$('#gpStatus'),L=c.items.slice(0,20);let n=0,heic=0;
  for(let i=0;i<L.length;i++){const it=L[i];if(st)st.textContent=`Lägger till bild ${i+1} av ${L.length}…`;
    try{const b=it.file?await fmFileJpeg(it):fmState&&Date.now()-fmState.at<55*6e4?await (await gfetch(it.gp+'=w2048-h2048')).blob():null;if(!b)continue;if(!E)return;
      const h={date:it.date+' '+it.time,...(it.lat!=null?{lat:it.lat,lon:it.lon}:{})};await addBlob(await shrink(b),h);E.hints.push(h);n++;renderPhotos()}catch(e){if(e&&e.heic)heic++}}
  if(st)st.textContent=`${n} bild${n===1?'':'er'} från turen lades till. ${next||'Koppla dem till fiskarna och tryck Spara.'}${c.items.length>20?' Bara de 20 första bilderna togs med.':''}${heic?` ${heic} HEIC-bild${heic===1?'':'er'} kan inte visas i den här webbläsaren. Öppna i Safari, eller spara dem som JPEG.`:''}${L.every(x=>!fmLive(x))?' Bilderna fanns inte kvar efter omstarten. Välj dem igen i Hitta saknade pass, eller lägg till dem här.':''}`;
}
/* Samma tur som ett pass man redan har: öppna passet och lägg till bilderna. Turen avfärdas när passet sparas. */
async function fmAddTo(c,pid){
  const p=passes.find(x=>x.id===pid);if(!p)return;const d=$('#fmDlg');
  fmUi.scroll=d.scrollTop;d.close();openEdit(p);if(!E)return;E.fromFm=true;E.fmSkip=c;
  const sh=$('#editSheet'),ph=sh.querySelector('#photoList');if(ph)ph.scrollIntoView({block:'center'});
  await fmAddPhotos(c);
}
/* Öppnas också igen när ett pass från listan sparats eller stängts (E.fromFm), på samma ställe i listan */
function openFindMissing(){const d=$('#fmDlg');if(!fmState)fmLoad();fmRender();if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
  if(fmUi.scroll){const y=fmUi.scroll;fmUi.scroll=0;requestAnimationFrame(()=>{d.scrollTop=y})}}
