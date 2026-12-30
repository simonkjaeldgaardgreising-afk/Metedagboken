/* Metedagboken – EXIF och RAW/CR3/HEIC, väder, fångstmodellen och personbästa.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- EXIF (date + GPS from photos) ---------- */
/* RAW-filer: de flesta (NEF, CR2, ARW, DNG, ORF, PEF, RW2 …) är byggda som TIFF, med EXIF och en inbyggd JPEG-förhandsbild.
   Bara början av filen läses för tid och plats. RAF (Fujifilm) har en hel JPEG med EXIF på en känd plats.
   CR3 (Canon) och HEIC/HEIF (iPhone) är ISOBMFF-filer: lådor med storlek och typ. CR3 har EXIF i CMT1/CMT2/CMT4 och en JPEG-förhandsbild i PRVW.
   HEIC har EXIF som ett eget objekt (iinf/iloc), men bilden är HEVC och kan bara visas där webbläsaren klarar det (Safari). */
const RAW_EXT=/\.(nef|nrw|cr2|arw|srf|sr2|dng|orf|rw2|pef|raf|3fr|erf|kdc|mrw|srw|iiq|cr3)$/i;
const isRaw=f=>!!f&&RAW_EXT.test(f.name||'');
const isCr3=f=>/\.cr3$/i.test(f.name||'');
const isHeic=f=>!!f&&/\.(heic|heif)$/i.test(f.name||'');
const notJpeg=f=>isRaw(f)||isHeic(f);
const fourcc=(v,o)=>String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));
/* Lådorna mellan start och end i en ISOBMFF-fil (läser bara huvudena) */
async function bmffBoxes(file,start,end){const out=[];let o=start;
  while(o+8<=end&&out.length<500){const h=new DataView(await file.slice(o,o+16).arrayBuffer());if(h.byteLength<8)break;
    let size=h.getUint32(0),hd=8;if(size===1&&h.byteLength>=16){size=Number(h.getBigUint64(8));hd=16}else if(size===0)size=end-o;if(size<hd)break;
    out.push({type:fourcc(h,4),data:o+hd,end:Math.min(o+size,end)});o+=size}
  return out}
const bmffUuid=async(file,b)=>[...new Uint8Array(await file.slice(b.data,b.data+16).arrayBuffer())].map(x=>x.toString(16).padStart(2,'0')).join('');
/* CR3: metadata (CMT1 = IFD0, CMT2 = EXIF, CMT4 = GPS) och förhandsbilden PRVW (ca 1600 px) eller THMB (160 px) */
async function cr3Parts(file){const top=await bmffBoxes(file,0,file.size),out={};
  const moov=top.find(b=>b.type==='moov');
  if(moov)for(const b of await bmffBoxes(file,moov.data,moov.end))if(b.type==='uuid'&&await bmffUuid(file,b)==='85c0b687820f11e08111f4ce462b6a48')
    for(const c of await bmffBoxes(file,b.data+16,b.end))if(/^(CMT[124]|THMB)$/.test(c.type))out[c.type]=c;
  for(const b of top)if(b.type==='uuid'&&await bmffUuid(file,b)==='eaf42b5e1c984b88b9fbb7dc406e4d16')
    for(const o of [24,16]){const c=(await bmffBoxes(file,b.data+o,b.end)).find(c=>c.type==='PRVW');if(c){out.PRVW=c;break}}
  return out}
async function cr3Exif(file){const P=await cr3Parts(file),dv=async b=>b?new DataView(await file.slice(b.data,b.end).arrayBuffer()):null,out={};
  const c1=await dv(P.CMT1),c2=await dv(P.CMT2),c4=await dv(P.CMT4);
  if(c2)Object.assign(out,tiff(c2,0,'exif'));if(c1){const i=tiff(c1,0);if(!out.date&&i.date)out.date=i.date;if(i.orient)out.orient=i.orient}if(c4)Object.assign(out,tiff(c4,0,'gps'));
  return out.date||out.lat!=null?out:null}
async function cr3Preview(file){const P=await cr3Parts(file);
  for(const b of [P.PRVW,P.THMB]){if(!b)continue;const h=new Uint8Array(await file.slice(b.data,Math.min(b.data+64,b.end)).arrayBuffer());
    for(let i=0;i+2<h.length;i++)if(h[i]===0xFF&&h[i+1]===0xD8&&h[i+2]===0xFF){const ex=await cr3Exif(file).catch(()=>null);return {blob:file.slice(b.data+i,b.end,'image/jpeg'),orient:ex&&ex.orient||1}}}
  return null}
/* HEIC/HEIF: EXIF-objektet hittas via iinf (typ Exif) och iloc (var i filen det ligger) */
async function heicExif(file){
  const meta=(await bmffBoxes(file,0,Math.min(file.size,64<<20))).find(b=>b.type==='meta');if(!meta||meta.end-meta.data>(4<<20))return null;
  const v=new DataView(await file.slice(meta.data,meta.end).arrayBuffer());
  const kids=(s,e)=>{const r=[];let o=s;while(o+8<=e){const sz=v.getUint32(o);if(sz<8)break;r.push({t:fourcc(v,o+4),s:o+8,e:Math.min(o+sz,e)});o+=sz}return r};
  const K=kids(4,v.byteLength),iinf=K.find(k=>k.t==='iinf'),iloc=K.find(k=>k.t==='iloc');if(!iinf||!iloc)return null;
  let o=iinf.s+4;o+=v.getUint8(iinf.s)?4:2;let exifId=null;
  for(const b of kids(o,iinf.e)){if(b.t!=='infe')continue;const ver=v.getUint8(b.s);if(ver<2)continue;const w=ver===2?2:4,id=w===2?v.getUint16(b.s+4):v.getUint32(b.s+4);if(fourcc(v,b.s+4+w+2)==='Exif'){exifId=id;break}}
  if(exifId==null)return null;
  o=iloc.s;const lv=v.getUint8(o);o+=4;const a=v.getUint8(o),c=v.getUint8(o+1);o+=2;const offS=a>>4,lenS=a&15,baseS=c>>4,idxS=lv?c&15:0;
  const rd=n=>{const x=n===2?v.getUint16(o):n===4?v.getUint32(o):n===8?Number(v.getBigUint64(o)):0;o+=n;return x};
  const cnt=rd(lv<2?2:4);
  for(let i=0;i<cnt;i++){const id=rd(lv<2?2:4),cm=lv?rd(2)&15:0;rd(2);const base=rd(baseS),ec=rd(2);let first=null;
    for(let j=0;j<ec;j++){if(lv&&idxS)rd(idxS);const eo=rd(offS),el=rd(lenS);if(!first)first={eo,el}}
    if(id!==exifId)continue;if(cm!==0||!first)return null;
    const st=base+first.eo,d=new DataView(await file.slice(st,st+Math.min(first.el||1<<20,1<<20)).arrayBuffer());return tiff(d,4+d.getUint32(0))}
  return null}
const tiffMagic=v=>{const b=v.getUint16(0);if(b!==0x4949&&b!==0x4D4D)return false;const m=v.getUint16(2,b===0x4949);return m===42||m===0x4F52||m===0x5352||m===0x55};
async function rafJpeg(file){const h=await file.slice(0,92).arrayBuffer();if(new TextDecoder().decode(h.slice(0,8))!=='FUJIFILM')return null;const v=new DataView(h);const off=v.getUint32(84),len=v.getUint32(88);return off&&len?file.slice(off,off+len,'image/jpeg'):null}
/* Läser IFD-kedjan i en TIFF-baserad RAW och ger den största inbyggda JPEG-bilden och orienteringen */
async function rawPreview(file){
  if(/\.raf$/i.test(file.name)){const j=await rafJpeg(file);return j?{blob:j,orient:1}:null}
  if(isCr3(file))return await cr3Preview(file).catch(()=>null);
  for(const size of [1<<20,8<<20]){try{
    const v=new DataView(await file.slice(0,Math.min(size,file.size)).arrayBuffer());if(!tiffMagic(v))return null;
    const le=v.getUint16(0)===0x4949,u16=o=>v.getUint16(o,le),u32=o=>v.getUint32(o,le);
    const val=(e)=>{const ty=u16(e+2),n=u32(e+4);return ty===3?(n===1?u16(e+8):null):ty===4?(n===1?u32(e+8):null):null};
    const cands=[],seen=new Set();let orient=1;
    const walk=(off,depth)=>{while(off&&!seen.has(off)&&depth<6){seen.add(off);const n=u16(off),T={};
        for(let i=0;i<n;i++){const e=off+2+i*12;T[u16(e)]=e}
        if(depth===0&&T[0x112]&&orient===1)orient=val(T[0x112])||1;
        if(T[0x201]&&T[0x202])cands.push({off:val(T[0x201]),len:val(T[0x202])});
        if(T[0x103]&&val(T[0x103])===6&&T[0x111]&&T[0x117])cands.push({off:val(T[0x111]),len:val(T[0x117])});
        if(T[0x14A]){const e=T[0x14A],k=u32(e+4),p=k===1?e+8:u32(e+8);for(let j=0;j<k;j++)walk(u32(p+j*4),depth+1)}
        off=u32(off+2+n*12);depth++}};
    walk(u32(4),0);
    const ok=cands.filter(c=>c.off&&c.len>100&&c.off+c.len<=file.size).sort((a,b)=>b.len-a.len);
    for(const c of ok){const b=file.slice(c.off,c.off+c.len,'image/jpeg');const h=new Uint8Array(await b.slice(0,2).arrayBuffer());if(h[0]===0xFF&&h[1]===0xD8)return {blob:b,orient}}
    return null}catch(e){if(!(e instanceof RangeError))return null}}
  return null}
/* Visbar JPEG för en bild i Hitta saknade pass: vanliga bilder som de är, RAW via den inbyggda förhandsbilden (förminskad och rättvänd) */
/* Reserv när createImageBitmap inte klarar formatet men <img> gör det (HEIC i Safari) */
async function imgJpeg(f,max){const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
  const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('jpeg')),'image/jpeg',.84))}finally{URL.revokeObjectURL(u)}}
async function fmFileJpeg(it){const f=it.file;if(it.jpg)return it.jpg;
  if(isHeic(f)){let b=await shrink(f,1800);if(b===f)b=await imgJpeg(f,1800).catch(()=>f);if(b===f){const e=new Error('HEIC-bilden kan inte visas i den här webbläsaren');e.heic=true;throw e}return it.jpg=b}
  if(!isRaw(f))return f;
  const pr=await rawPreview(f);if(!pr)throw new Error('Ingen förhandsbild i RAW-filen');
  let b=await shrink(pr.blob);const deg={3:180,6:90,8:270}[pr.orient];if(deg)b=await rotateBlob(b,deg);return it.jpg=b}
async function exifInfo(file){
  try{
    const h=new DataView(await file.slice(0,12).arrayBuffer());
    if(h.byteLength>=12&&fourcc(h,4)==='ftyp')return fourcc(h,8)==='crx '?await cr3Exif(file):await heicExif(file);
    if(/\.raf$/i.test(file.name||'')){const j=await rafJpeg(file);return j?await exifInfo(j):null}
    for(const size of [262144,2<<20]){const v0=new DataView(await file.slice(0,Math.min(size,file.size)).arrayBuffer());
      if(!tiffMagic(v0))break;try{return tiff(v0,0)}catch(e){if(!(e instanceof RangeError))return null}}
    const v=new DataView(await file.slice(0,262144).arrayBuffer());
    if(v.getUint16(0)!==0xFFD8)return null;
    let o=2;
    while(o<v.byteLength-10){const m=v.getUint16(o),len=v.getUint16(o+2);if(m===0xFFE1&&v.getUint32(o+4)===0x45786966)return tiff(v,o+10);if((m&0xFF00)!==0xFF00)break;o+=2+len}
  }catch{}
  return null;
}
function tiff(v,t,kind){
  const le=v.getUint16(t)===0x4949,u16=p=>v.getUint16(p,le),u32=p=>v.getUint32(p,le);
  const ifd=off=>{const n=u16(t+off),tags={};for(let i=0;i<n;i++){const e=t+off+2+i*12;tags[u16(e)]={count:u32(e+4),vo:e+8}}return tags};
  const str=g=>{const p=g.count>4?t+u32(g.vo):g.vo;let s='';for(let i=0;i<g.count-1;i++)s+=String.fromCharCode(v.getUint8(p+i));return s};
  const rat=g=>{const p=t+u32(g.vo),a=[];for(let i=0;i<g.count;i++)a.push(u32(p+i*8)/(u32(p+i*8+4)||1));return a};
  const out={},i0=ifd(u32(t+4));
  const ex=kind==='exif'?i0:!kind&&i0[0x8769]?ifd(u32(i0[0x8769].vo)):null;
  if(ex){const d=ex[0x9003]||ex[0x9004];if(d){out.date=str(d);out.orig=true}const f=ex[0xA405];if(f&&u16(f.vo))out.f35=u16(f.vo)}
  if(!kind&&!out.date&&i0[0x0132])out.date=str(i0[0x0132]);
  if(!kind&&i0[0x112])out.orient=u16(i0[0x112].vo);
  if(out.date&&/^\d{4}:\d\d:\d\d \d\d:\d\d/.test(out.date))out.date=out.date.slice(0,4)+'-'+out.date.slice(5,7)+'-'+out.date.slice(8,10)+' '+out.date.slice(11,16);else delete out.date;
  const gi=kind==='gps'?i0:!kind&&i0[0x8825]?ifd(u32(i0[0x8825].vo)):null;
  if(gi){const g=gi;if(g[2]&&g[4]){const dms=a=>a[0]+a[1]/60+a[2]/3600;let la=dms(rat(g[2])),lo=dms(rat(g[4]));if(g[1]&&String.fromCharCode(v.getUint8(g[1].vo))==='S')la=-la;if(g[3]&&String.fromCharCode(v.getUint8(g[3].vo))==='W')lo=-lo;if(la||lo){out.lat=la;out.lon=lo}}}
  return out;
}

/* ---------- weather ---------- */
const HOURLY='temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,cloud_cover,precipitation,weather_code';
const compass=d=>d==null?'':['N','NO','O','SO','S','SV','V','NV'][Math.round(((d%360)+360)%360/45)%8];
function moon(dateStr){
  const t=new Date(dateStr+'T12:00:00Z').getTime()/864e5+2440587.5;
  let p=((t-2451550.1)/29.530588853)%1;if(p<0)p+=1;
  const names=['Nymåne','Tilltagande skära','Första kvarter','Tilltagande måne','Fullmåne','Avtagande måne','Sista kvarter','Avtagande skära'];
  return {phase:p,name:names[Math.round(p*8)%8],illum:Math.round((1-Math.cos(2*Math.PI*p))/2*100)};
}
function passWindow(p){
  const multi=p.dateEnd&&p.dateEnd>p.date;
  const sh=p.start?parseInt(p.start):multi?16:8;
  let endDate=multi?p.dateEnd:p.date,eh=p.end?parseInt(p.end):multi?10:p.start?Math.min(sh+4,23):16;
  if(!multi&&p.end&&eh<sh)endDate=addDays(p.date,1);
  return {from:p.date+'T'+pad2(sh)+':00',to:endDate+'T'+pad2(eh)+':00',endDate};
}
/* Open-Meteo räknar alla datum med den tidszon som gäller den dag man frågar (utc_offset_seconds). Ett sommarpass som hämtas
   på vintern hamnar därför en timme fel. Här räknas varje tid om till platsens klocka den dagen, med sommar- och vintertid. */
function localTimes(j){
  const h=j&&j.hourly,off=j&&j.utc_offset_seconds;
  if(!h||!h.time||!j.timezone||off==null)return j;
  let f;try{f=new Intl.DateTimeFormat('sv-SE',{timeZone:j.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}catch{return j}
  const conv=s=>{const t=Date.parse(s+'Z');return isNaN(t)?s:f.format(t-off*1000).replace(' ','T')};
  /* natten då klockan ställs tillbaka finns timmen 02 två gånger: den första behålls, nederbörden läggs ihop */
  const time=[],at=[];h.time.forEach((t,i)=>{const c=conv(t);if(c===time[time.length-1]){if(h.precipitation)h.precipitation[at[at.length-1]]+=h.precipitation[i]||0}else{time.push(c);at.push(i)}});
  for(const k in h)if(k!=='time'&&Array.isArray(h[k]))h[k]=at.map(i=>h[k][i]);
  h.time=time;
  /* midnattssol och polarnatt anges som 00:00 både upp och ned, det är inga klockslag */
  const {sunrise:up,sunset:ned}=j.daily||{};
  if(up&&ned)up.forEach((s,i)=>{if(!s||!ned[i]||s.endsWith('T00:00')&&ned[i].endsWith('T00:00'))return;up[i]=conv(s);ned[i]=conv(ned[i])});
  return j;
}
/* Vädret i Sverige: egen server (vaderserver/ på en egen gren) som läser Open-Meteos öppna data (CC BY 4.0) och svarar med samma
   timvärden som deras API. Får bara plats och tid, sparar inget. Utanför Sverige, eller om servern inte svarar, används Open-Meteos API. */
const WX_SERVER='https://metedagboken-vader.simon-kjaeldgaardgreising.workers.dev';
const WX_CREDIT='Open-Meteo.com, öppna data (CC BY 4.0) från MET Norway, ECMWF och Copernicus';
/* Sveriges gräns och kust, förenklad (Natural Earth, fri att använda): fastlandet med Öland och Gotland, lon,lat i hundradels grader */
const SVERIGE=[[1100,5901,1109,5907,1103,5910,1117,5918,1118,5911,1136,5909,1145,5889,1167,5891,1182,5925,1169,5960,1190,5970,1186,5987,1215,5989,1249,6007,1254,6016,1250,6031,1262,6042,1260,6052,1236,6080,1226,6100,1271,6104,1290,6135,1262,6156,1242,6159,1217,6173,1232,6229,1210,6259,1217,6271,1210,6290,1223,6300,1201,6329,1223,6347,1218,6359,1269,6395,1299,6405,1324,6408,1396,6400,1415,6416,1410,6447,1366,6459,1432,6508,1439,6523,1452,6531,1457,6570,1466,6580,1455,6612,1506,6614,1549,6627,1544,6649,1567,6659,1605,6688,1641,6703,1645,6721,1614,6742,1619,6749,1649,6755,1662,6764,1679,6789,1732,6810,1793,6796,1820,6819,1815,6840,1817,6853,1844,6856,1864,6849,1904,6850,2001,6835,2025,6848,2000,6854,2024,6865,2036,6878,2035,6892,2014,6901,2062,6903,2091,6897,2090,6889,2140,6874,2174,6858,2192,6856,2203,6848,2281,6838,2313,6823,2315,6812,2330,6813,2338,6804,2365,6795,2347,6787,2354,6759,2342,6748,2348,6743,2375,6741,2377,6733,2360,6727,2357,6715,2399,6680,2388,6676,2387,6657,2365,6647,2365,6631,2372,6620,2391,6614,2401,6604,2418,6578,2428,6580,2425,6574,2375,6558,2357,6569,2343,6565,2331,6568,2299,6555,2276,6559,2269,6542,2253,6540,2242,6532,2208,6533,2182,6528,2168,6499,2140,6484,2143,6472,2155,6468,2170,6453,2171,6439,2107,6407,2097,6389,2106,6382,2105,6369,2093,6356,2078,6353,2071,6368,2062,6368,2034,6354,1995,6350,1974,6332,1939,6333,1910,6307,1895,6309,1875,6304,1867,6289,1853,6276,1834,6272,1813,6249,1773,6232,1776,6218,1760,6209,1750,6189,1763,6174,1761,6159,1751,6151,1735,6155,1732,6151,1739,6130,1731,6116,1746,6076,1761,6076,1775,6069,1798,6071,1826,6051,1832,6061,1846,6061,1869,6033,1889,6026,1898,6005,1916,5997,1920,5974,1902,5951,1907,5939,1904,5930,1893,5925,1880,5909,1861,5907,1837,5882,1821,5878,1805,5884,1790,5874,1768,5878,1706,5852,1703,5830,1687,5805,1690,5789,1676,5758,1679,5738,1662,5721,1670,5708,1687,5738,1704,5748,1719,5744,1724,5730,1654,5613,1642,5610,1633,5615,1627,5644,1613,5618,1589,5597,1566,5596,1554,5605,1497,5605,1475,5589,1453,5592,1433,5578,1447,5562,1447,5547,1422,5528,1368,5530,1331,5522,1278,5528,1271,5542,1284,5566,1258,5599,1263,5605,1246,5611,1233,5629,1237,5639,1250,5642,1263,5657,1249,5674,1227,5684,1198,5723,1182,5731,1178,5752,1161,5763,1154,5782,1144,5788,1130,5807,1128,5823,1112,5828,1109,5840,1114,5858,1106,5868,1109,5882,1100,5890],[1803,5739,1799,5752,1804,5763,1864,5803,1898,5803,1923,5811,1945,5802,1941,5786,1893,5761,1904,5745,1901,5731,1883,5726,1878,5714,1856,5707,1849,5693,1835,5683,1816,5679,1803,5687,1808,5704,1798,5724],[1939,5847,1945,5834,1933,5824,1917,5824,1907,5836,1908,5845,1915,5851]];
function inSweden(lat,lon){const x=lon*100,y=lat*100;
  return SVERIGE.some(a=>{let inne=false;for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)if((a[i+1]>y)!==(a[j+1]>y)&&x<(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])+a[i])inne=!inne;return inne})}
let wxDown=0; /* svarar servern inte får den vila i fem minuter */
/* kind: 'prognos' eller 'historik'. Hela dygn d0–d1, svensk tid, i samma form som Open-Meteos svar efter localTimes() */
async function wxOpen(kind,lat,lon,d0,d1){
  if(!inSweden(lat,lon))throw new Error('Utanför Sverige');
  if(Date.now()-wxDown<3e5)throw new Error('Väderservern svarar inte');
  const H=36e5,t0=Date.parse(d0+'T00:00Z')-2*H,n=Math.round((Date.parse(d1+'T22:00Z')-t0)/H)+1,parts=[];
  for(let i=0;i<n;i+=240)parts.push(`${WX_SERVER}/${kind}?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}&fran=${t0/1000+i*3600}&timmar=${Math.min(240,n-i)}`);
  let R;try{R=await Promise.all(parts.map(async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok||!j.hourly)throw Object.assign(new Error(j.fel||'HTTP '+r.status),{fraga:r.status===400});return j.hourly}))}
  catch(e){if(!e.fraga)wxDown=Date.now();throw e}
  const h={};for(const k of ['time',...HOURLY.split(',')])h[k]=R.flatMap(x=>x[k]);
  if(h.temperature_2m.some(v=>v==null))throw new Error('Vädret finns inte för hela tiden');
  const iso=t=>new Date(t).toISOString().slice(0,16);h.time=h.time.map(t=>iso(t*1000));
  const daily={time:[],sunrise:[],sunset:[]};
  for(let d=d0;d<=d1;d=addDays(d,1)){const noon=Date.parse(d+'T12:00Z')-lon*24e4,ev=astroEvents(noon-12*H,noon+12*H,lat,lon).filter(e=>e.k==='sol'),up=ev.find(e=>e.up),ned=ev.find(e=>!e.up);
    daily.time.push(d);daily.sunrise.push(up&&ned?iso(up.t+3e4):d+'T00:00');daily.sunset.push(up&&ned?iso(ned.t+3e4):d+'T00:00')}
  const j=localTimes({timezone:'Europe/Stockholm',utc_offset_seconds:0,hourly:h,daily}),keep=[];
  j.hourly.time.forEach((t,i)=>{if(t.slice(0,10)>=d0&&t.slice(0,10)<=d1)keep.push(i)});
  for(const k in j.hourly)j.hourly[k]=keep.map(i=>j.hourly[k][i]);
  return {...j,credit:WX_CREDIT};
}
/* Dagarna runt idag (prognosen och Senaste dagarna) */
async function wxAround(lat,lon,past,days){
  try{return await wxOpen('prognos',lat,lon,addDays(todayStr(),-past),addDays(todayStr(),days-1))}
  catch{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&hourly=${HOURLY}&daily=sunrise,sunset&past_days=${past}&forecast_days=${days}&timezone=auto&wind_speed_unit=ms`);
    const j=await r.json();if(!j.hourly)throw new Error(j.reason||'Inget svar');return {...localTimes(j),credit:'Open-Meteo.com (CC BY 4.0)'}}
}
/* true om vädret hämtades före rättningen (saknar dst) och under den andra halvan av året, alltså ligger en timme fel */
const tzOff=t=>new Date(t).getTimezoneOffset();
const wxOldDst=p=>{const w=p.weather;return !!(w&&!w.dst&&w.fetchedAt&&!p.sample&&tzOff(w.fetchedAt)!==tzOff(p.date+'T12:00'))};
async function fetchWeather(p){
  const lat=+p.lat,lon=+p.lon,date=p.date,pw=passWindow(p);
  const x=tzOff(date+'T12:00')!==tzOff(Date.now())||tzOff(pw.endDate+'T12:00')!==tzOff(Date.now())?1:0; /* en dag extra i var ände, så att timmen som flyttas finns med */
  const qs=`latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&start_date=${addDays(date,-3-x)}&end_date=${addDays(pw.endDate,x)}&hourly=${HOURLY}&daily=sunrise,sunset&timezone=auto&wind_speed_unit=ms`;
  const age=(new Date(todayStr())-new Date(date))/864e5;
  const api=u=>async()=>{const r=await fetch(u);const j=await r.json();if(!r.ok||j.error)throw new Error(j.reason||('HTTP '+r.status));return {...localTimes(j),credit:u.includes('archive')?'Open-Meteo historik (ERA5)':'Open-Meteo'}};
  const fc=api('https://api.open-meteo.com/v1/forecast?'+qs), ar=api('https://archive-api.open-meteo.com/v1/archive?'+qs);
  const egen=()=>wxOpen(age<60?'prognos':'historik',lat,lon,addDays(date,-3),pw.endDate);
  const order=[egen,...age<0?[fc]:age<60?[fc,ar]:[ar,fc]];
  let lastErr;
  for(const get of order){
    try{
      const j=await get(),w=summarize(j,p);
      if(w)return {...w,source:j.credit,fetchedAt:new Date().toISOString(),key:wxKey(p),dst:1};
      lastErr=new Error('Inga värden för den tiden');
    }catch(e){lastErr=e}
  }
  throw lastErr;
}
const wxKey=p=>[(+p.lat).toFixed(3),(+p.lon).toFixed(3),p.date,p.dateEnd||'',p.start||'',p.end||''].join('|');
function windowStats(h,idx){
  const vals=k=>idx.map(i=>h[k][i]).filter(v=>v!=null);
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  let sx=0,sy=0;idx.forEach(i=>{const d=h.wind_direction_10m[i];if(d!=null){sx+=Math.sin(d*Math.PI/180);sy+=Math.cos(d*Math.PI/180)}});
  const i0=idx[0],pr0=h.pressure_msl[i0],prb=i0>=3?h.pressure_msl[i0-3]:null;
  const t=vals('temperature_2m'),codes=vals('weather_code');
  return {temp:avg(t),tmin:Math.min(...t),tmax:Math.max(...t),pressure:avg(vals('pressure_msl')),trend:pr0!=null&&prb!=null?pr0-prb:null,wind:avg(vals('wind_speed_10m')),gust:Math.max(0,...vals('wind_gusts_10m')),dir:(sx||sy)?(Math.atan2(sx,sy)*180/Math.PI+360)%360:null,cloud:avg(vals('cloud_cover')),humidity:avg(vals('relative_humidity_2m')),precip:vals('precipitation').reduce((x,y)=>x+y,0),code:codes.length?Math.max(...codes):null};
}
function preFromHourly(h,date){const pre=[];for(let k=3;k>=1;k--){const d=addDays(date,-k),ix=[];h.time.forEach((t,i)=>{if(t.startsWith(d)&&h.temperature_2m[i]!=null)ix.push(i)});if(ix.length<12)continue;
    const st=windowStats(h,ix),pr=ix.map(i=>h.pressure_msl[i]).filter(v=>v!=null);pre.push({date:d,temp:st.temp,tmin:st.tmin,tmax:st.tmax,wind:st.wind,gust:st.gust,dir:st.dir,cloud:st.cloud,precip:st.precip,code:st.code,pressure:st.pressure,dp:pr.length>1?pr[pr.length-1]-pr[0]:null})}
  return pre}
function summarize(j,p){
  const h=j.hourly;if(!h||!h.time)return null;
  const pw=passWindow(p);
  const idx=[];h.time.forEach((t,i)=>{if(t>=pw.from&&t<=pw.to&&h.temperature_2m[i]!=null)idx.push(i)});
  if(!idx.length)return null;
  const a=Math.max(0,idx[0]-3),b=Math.min(h.time.length-1,idx[idx.length-1]+3);
  const sl=k=>(h[k]||[]).slice(a,b+1);
  const series={time:h.time.slice(a,b+1),temp:sl('temperature_2m'),pressure:sl('pressure_msl'),wind:sl('wind_speed_10m'),gust:sl('wind_gusts_10m'),cloud:sl('cloud_cover'),precip:sl('precipitation'),code:sl('weather_code'),from:idx[0]-a,to:idx[idx.length-1]-a};
  const di=j.daily&&j.daily.time?j.daily.time.indexOf(p.date):-1;
  if(!p.start)series.approx=true;
  /* dagarna före passet, en sammanfattning per dygn */
  const pre=preFromHourly(h,p.date);
  return {...windowStats(h,idx),sunrise:di>=0&&j.daily.sunrise[di]?j.daily.sunrise[di].slice(11,16):null,sunset:di>=0&&j.daily.sunset[di]?j.daily.sunset[di].slice(11,16):null,series,pre};
}
const passDays=p=>{const out=[];if(!p.date)return out;let d=p.date;const end=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;while(d<=end&&out.length<31){out.push(d);d=addDays(d,1)}return out};
const dayLbl=d=>{const x=new Date(d+'T12:00:00');return DAYS[x.getDay()]+' '+x.getDate()+' '+MON[x.getMonth()]};
const catchDate=(c,p)=>c.date||p.date;
const trendTxt=t=>t==null?'':t>1.5?'↗ stigande':t<-1.5?'↘ fallande':'→ stabilt';
function wxLine(p){
  const w=p.weather;
  if(!w){const parts=[p.wxNote?`<span style="white-space:normal">${esc(p.wxNote)}</span>`:'',p.lat!=null&&!p.pbOnly?'<span class="nowx">Väder ej hämtat</span>':'',p.moon?`<span>${esc(p.moon.name)}</span>`:''].filter(Boolean);return parts.length?`<div class="wx">${parts.join('')}</div>`:''}
  return `<div class="wx"><span>${esc(WMO[w.code]||'')} ${fmt(w.temp,0)}°</span><span>${fmt(w.wind,0)}${w.gust>w.wind+2?'–'+fmt(w.gust,0):''} m/s ${compass(w.dir)}</span><span>${fmt(w.pressure,0)} hPa ${trendTxt(w.trend)}</span>${w.precip>0.1?`<span>${fmt(w.precip)} mm</span>`:''}${p.moon?`<span>${esc(p.moon.name)}</span>`:''}</div>`;
}

/* ---------- catch model ---------- */
function todClass(mid,sr,ss){if(mid==null)return null;if(Math.abs(mid-sr)<=120)return 0;if(Math.abs(mid-ss)<=120)return 3;if(mid>sr&&mid<ss)return mid<(sr+ss)/2?1:2;return 4}
const TOD=['Gryning','Förmiddag','Eftermiddag','Skymning','Natt'];
/* Tid på dygnet räknat på timmar och fångsttider i stället för passens mittpunkt.
   Solens upp- och nedgång räknas fram för varje dag och plats (soluppgångsekvationen), så att nätter i flerdygnspass också räknas.
   Gryning = soluppgång ±2 h, Skymning = solnedgång ±2 h, Natt resten. Dagen däremellan delas mitt på,
   när solen står som högst (inte kl 12), så att halvorna blir lika långa även när dagen är kort. Midnattssol = För-/Eftermiddag, polarnatt = Natt. */
function sunDay(date,lat,lon){
  const rad=Math.PI/180,J0=Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10))/864e5+2440587.5;
  const Js=Math.ceil(J0-2451545+0.0008)-lon/360;
  const M=(357.5291+0.98560028*Js)%360,C=1.9148*Math.sin(M*rad)+0.02*Math.sin(2*M*rad)+0.0003*Math.sin(3*M*rad);
  const L=(M+C+180+102.9372)%360,Jt=2451545+Js+0.0053*Math.sin(M*rad)-0.0069*Math.sin(2*L*rad);
  const dec=Math.asin(Math.sin(L*rad)*Math.sin(23.4397*rad));
  const cw=(Math.sin(-0.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec));
  const loc=J=>{const d=new Date((J-2440587.5)*864e5);return d.getHours()*60+d.getMinutes()};
  if(cw<-1)return {all:1,noon:loc(Jt)};if(cw>1)return {all:4};
  const w=Math.acos(cw)/rad/360;
  return {sr:loc(Jt-w),ss:loc(Jt+w)};
}
/* Sol- och månhöjd för en tidpunkt (ms) och plats, i grader. Solen och tiden som SunCalc (V. Agafonkin, BSD-licens);
   månen enligt Meeus, Astronomical Algorithms kap. 47, med de största termerna (upp/ned stämmer inom ett par minuter).
   phase(t): 0 = ny, 0,25 = första kvarter, 0,5 = full, räknat från vinkeln mellan sol och måne just då. */
const AST=(()=>{const rad=Math.PI/180,e=rad*23.4397,dd=t=>t/864e5-0.5+2440588-2451545;
  const ra=(l,b)=>Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)),dec=(l,b)=>Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l));
  const alt=(H,phi,d)=>Math.asin(Math.sin(phi)*Math.sin(d)+Math.cos(phi)*Math.cos(d)*Math.cos(H)),sid=(d,lw)=>rad*(280.16+360.9856235*d)-lw;
  const sunL=d=>{const M=rad*(357.5291+0.98560028*d);return M+rad*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M))+rad*102.9372+Math.PI};
  const sun=(t,lat,lon)=>{const d=dd(t),L=sunL(d);return alt(sid(d,rad*-lon)-ra(L,0),rad*lat,dec(L,0))/rad};
  const LT=[[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036]];
  const BT=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822]];
  const moonLB=d=>{const T=d/36525,D=rad*(297.8501921+445267.1114034*T),M=rad*(357.5291092+35999.0502909*T),Mp=rad*(134.9633964+477198.8675055*T),F=rad*(93.2720950+483202.0175233*T);
    const sum=tb=>tb.reduce((s,[a,b,c,f,k])=>s+k*Math.sin(a*D+b*M+c*Mp+f*F),0)/1e6;
    return [rad*(218.3164477+481267.88123421*T+sum(LT)),rad*sum(BT)]};
  const moonA=(t,lat,lon)=>{const d=dd(t),[l,b]=moonLB(d);return alt(sid(d,rad*-lon)-ra(l,b),rad*lat,dec(l,b))/rad};
  const phase=t=>{const d=dd(t);let f=(moonLB(d)[0]-sunL(d))/(2*Math.PI)%1;return f<0?f+1:f};
  return {sun,moon:moonA,phase}})();
/* Upp- och nedgångar mellan t0 och t1 (ms), steg 5 min: solen vid −0,833°, månen vid 0,125° (Meeus) */
function astroEvents(t0,t1,lat,lon){const out=[],st=3e5;
  for(const [k,f,h0] of [['sol',AST.sun,-0.833],['mane',AST.moon,0.125]]){let pt=t0,pv=f(t0,lat,lon)-h0;
    for(let t=t0+st;t<=t1;t+=st){const v=f(t,lat,lon)-h0;if((v>0)!==(pv>0))out.push({k,up:v>0,t:pt+(t-pt)*pv/(pv-v)});pt=t;pv=v}}
  return out}
function todAt(min,s){if(s.all!=null)return s.all===1&&min>=s.noon?2:s.all;return todClass(min,s.sr,s.ss)}
function passPos(p){if(p.lat!=null&&p.lon!=null)return {lat:+p.lat,lon:+p.lon};try{return typeof waterPos==='function'?waterPos(p.water,p.spot):null}catch(e){return null}}
function todStats(L,sp){
  const o={h:[0,0,0,0,0],f:[0,0,0,0,0],n:0,noTime:0,noPos:0,fishNoTime:0,fishSkip:0,long:null,short:null};
  const ext=(d,s,w)=>{if(s.all!=null)return;const len=s.ss-s.sr,x={d,s,w};if(!o.long||len>o.long.s.ss-o.long.s.sr)o.long=x;if(!o.short||len<o.short.s.ss-o.short.s.sr)o.short=x};
  for(const p of L){
    const fish=(p.catches||[]).filter(c=>!sp||c.species===sp);
    if(!p.start||!p.end){o.noTime++;o.fishSkip+=fish.reduce((s,c)=>s+cnt(c),0);continue}
    const pos=passPos(p);if(!pos){o.noPos++;o.fishSkip+=fish.reduce((s,c)=>s+cnt(c),0);continue}
    const sun=new Map(),S=d=>{if(!sun.has(d))sun.set(d,sunDay(d,pos.lat,pos.lon));return sun.get(d)};
    let endD=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;if(endD===p.date&&hm(p.end)<=hm(p.start))endD=addDays(p.date,1);
    const a=new Date(p.date+'T'+p.start+':00').getTime(),b=new Date(endD+'T'+p.end+':00').getTime();
    if(!(b>a)||b-a>14*864e5){o.noTime++;o.fishSkip+=fish.reduce((s,c)=>s+cnt(c),0);continue}
    o.n++;
    for(let d=p.date;d<=endD;d=addDays(d,1))ext(d,S(d),p.water);
    for(let t=a;t<b;t+=6e5){const st=Math.min(6e5,b-t),m=new Date(t+st/2);o.h[todAt(m.getHours()*60+m.getMinutes(),S(localDate(m)))]+=st/36e5}
    for(const c of fish){
      if(!c.time){o.fishNoTime+=cnt(c);continue}
      let d=c.date||p.date;if(!c.date&&endD!==p.date&&hm(c.time)<hm(p.start))d=addDays(p.date,1);
      o.f[todAt(hm(c.time),S(d))]+=cnt(c);
    }
  }
  return o;
}
/* Klockslagen för varje dygnsdel en viss dag (samma regler som todClass): [från,till] i minuter, null = ingen */
function todSpans(s){
  const g=[s.sr-120,s.sr+120],mid=(s.sr+s.ss)/2,dag=s.sr+120<s.ss-120,sk=[Math.max(s.sr+120,s.ss-120),s.ss+120],n=s.ss+120<s.sr-120+1440?[s.ss+120,s.sr-120+1440]:null;
  return [g,dag?[s.sr+120,mid]:null,dag?[mid,s.ss-120]:null,sk[1]>sk[0]?sk:null,n];
}
const todClock=m=>{m=Math.round(((m%1440)+1440)%1440);return pad2(Math.floor(m/60)%24)+':'+pad2(m%60)};
const todSpanTxt=x=>x?todClock(x[0])+'–'+todClock(x[1]):'ingen';
function todTimesHtml(T,bins){
  const cols=[T.long,T.short].filter((x,i,a)=>x&&(i===0||x.d!==a[0].d||x.w!==a[0].w));if(!cols.length)return '';
  const one=cols.length===1,dl=x=>`${+x.d.slice(8,10)} ${MON[+x.d.slice(5,7)-1]} ${x.d.slice(0,4)}`;
  const head=cols.map((x,i)=>`<th>${one?'Dina pass':i?'Kortaste dagen':'Längsta dagen'}<small>${dl(x)}${x.w?' · '+esc(x.w):''}</small></th>`).join('');
  const sp=cols.map(x=>todSpans(x.s));
  return `<div class="todtimes"><h4>Klockslag</h4><table><thead><tr><th></th>${head}</tr></thead><tbody>${bins.map((b,i)=>`<tr><th>${b}</th>${sp.map(s=>`<td>${todSpanTxt(s[i])}</td>`).join('')}</tr>`).join('')}
    <tr class="todsun"><th>Sol upp/ned</th>${cols.map(x=>`<td>${todClock(x.s.sr)} / ${todClock(x.s.ss)}</td>`).join('')}</tr></tbody></table>
    <p class="sub">Gränserna flyttas varje dag med solen och skiljer sig mellan platser. ${one?'Tabellen visar dagen i dina pass.':'Tabellen visar dagen med längst och kortast dagsljus i dina pass; övriga dagar ligger mellan.'}</p></div>`;
}
function todHtml(L,sp){
  const T=todStats(L,sp),H=T.h.reduce((a,b)=>a+b,0),F=T.f.reduce((a,b)=>a+b,0);
  const bins=TOD,rate=i=>T.h[i]?T.f[i]/T.h[i]*10:0,avg=H?F/H*10:0;
  const mx=Math.max(...bins.map((_,i)=>rate(i)),avg,.01);
  const skip=[T.noTime?`${T.noTime} pass utan start- och sluttid`:'',T.noPos?`${T.noPos} pass utan position`:''].filter(Boolean).join(' och ');
  const rows=H?bins.map((b,i)=>{if(!T.h[i])return '';const r=rate(i),cls=T.h[i]>=10&&r>avg*1.15?'up':T.h[i]>=10&&r<avg*.85?'dn':'';
    const tip=`${b}: ${T.f[i]} fisk${T.f[i]===1?'':'ar'} på ${fmt(T.h[i],0)} timmar, ${fmt(r,2)} per 10 timmar. Ditt snitt: ${fmt(avg,2)} per 10 timmar.`;
    return `<div class="frow${T.h[i]<10?' few':''}" data-tip="${tip}" tabindex="0"><span class="fl">${b}<small>${fmt(T.h[i],0)} tim · ${T.f[i]} fisk</small></span><span class="fbar"><i class="${cls}" style="width:${Math.max(2,r/mx*100)}%"></i><b style="left:${avg/mx*100}%"></b></span><span class="fv">${fmt(r,1)}</span></div>`}).join(''):'<p class="sub" style="margin:0">Fyll i start- och sluttid på passen så räknas timmarna här.</p>';
  return `<div class="factor todfac"><h3>Tid på dygnet <small class="sub">fisk/10 h</small></h3>${rows}
    <p class="sub todnote">Fisk per 10 timmar du fiskat i varje del av dygnet, efter fiskarnas klockslag. Gryning och skymning är 2 timmar före och efter solens upp- och nedgång på platsen. Dagen däremellan delas mitt på, när solen står som högst, i förmiddag och eftermiddag. ${T.n} pass räknas${skip?`; ${skip} kan inte delas upp och är inte med`:''}.${T.fishNoTime?` ${T.fishNoTime} fisk${T.fishNoTime===1?'':'ar'} saknar klockslag och räknas inte.`:''}</p>${H?todTimesHtml(T,bins):''}</div>`;
}
function featPass(p){
  const w=p.weather||{},m=p.moon||moon(p.date);
  let mid=null;
  if(p.start){const s=hm(p.start);let e=p.end?hm(p.end):s+180;if(e<s)e+=1440;mid=((s+e)/2)%1440}
  if(p.dateEnd&&p.dateEnd>p.date)mid=null;
  return {premask:premaskFor(p.water,p.date),waterTemp:p.waterTemp??null,trend:w.trend??null,pressure:w.pressure??null,wind:w.wind??null,dir:w.dir??null,cloud:w.cloud??null,precip:p.weather?w.precip:null,temp:w.temp??null,moonp:m.phase,month:+p.date.slice(5,7)-1,tod:todClass(mid,hm(w.sunrise)??360,hm(w.sunset)??1140),seaCls:p.sea?.cls??null,seaTr:p.sea?.tr??null,flowCls:p.flow?.cls??null,flowTr:p.flow?.tr??null};
}
const LVL3={'lågt':0,'normalt':1,'högt':2},TR3={'sjunkande':0,'stabilt':1,'stigande':2};
const FACTORS=[
  {k:'trend',name:'Lufttryckstrend',bins:['Fallande','Stabilt','Stigande'],f:x=>x.trend==null?null:x.trend<-1.5?0:x.trend>1.5?2:1},
  {k:'tod',name:'Tid på dygnet',bins:TOD,f:x=>x.tod},
  {k:'press',name:'Lufttryck',bins:['Lågtryck <1005','Normalt','Högtryck >1020'],f:x=>x.pressure==null?null:x.pressure<1005?0:x.pressure>1020?2:1},
  {k:'wind',name:'Vindstyrka',bins:['Svag <2 m/s','Måttlig 2–5','Frisk 5–8','Hård >8'],f:x=>x.wind==null?null:x.wind<2?0:x.wind<5?1:x.wind<8?2:3},
  {k:'dir',name:'Vindriktning',bins:['N','NO','O','SO','S','SV','V','NV'],f:x=>x.dir==null||x.wind<1?null:Math.round(x.dir/45)%8},
  {k:'cloud',name:'Molnighet',bins:['Klart','Halvklart','Mulet'],f:x=>x.cloud==null?null:x.cloud<30?0:x.cloud<=70?1:2},
  {k:'rain',name:'Nederbörd',bins:['Uppehåll','Regn'],f:x=>x.precip==null?null:x.precip>0.2?1:0},
  {k:'temp',name:'Lufttemperatur',bins:['Under −5°','−5–0°','0–5°','5–10°','10–15°','15–20°','20–25°','25–30°','Över 30°'],f:x=>x.temp==null?null:x.temp<-5?0:x.temp<0?1:x.temp<5?2:x.temp<10?3:x.temp<15?4:x.temp<20?5:x.temp<25?6:x.temp<30?7:8},
  {k:'moon',name:'Månfas',bins:['Nymåne','Tilltagande','Fullmåne','Avtagande'],f:x=>x.moonp==null?null:x.moonp<.125||x.moonp>=.875?0:x.moonp<.375?1:x.moonp<.625?2:3},
  {k:'premask',name:'Förmäskning',bins:['Ej förmäskat','Förmäskat senaste 7 dagarna'],f:x=>x.premask},
  {k:'wtemp',name:'Vattentemperatur',bins:['Under 10°','10–15°','15–20°','20–24°','Över 24°'],f:x=>x.waterTemp==null?null:x.waterTemp<10?0:x.waterTemp<15?1:x.waterTemp<20?2:x.waterTemp<24?3:4},
  {k:'sealvl',name:'Vattenstånd (kust)',bins:['Lågt','Normalt','Högt'],f:x=>LVL3[x.seaCls]??null},
  {k:'seatr',name:'Vattenståndet inför passet',bins:['Sjunkande','Stabilt','Stigande'],f:x=>TR3[x.seaTr]??null},
  {k:'flowlvl',name:'Vattenföring',bins:['Låg','Normal','Hög'],f:x=>LVL3[x.flowCls]??null},
  {k:'flowtr',name:'Vattenföringen inför passet',bins:['Sjunkande','Stabil','Stigande'],f:x=>TR3[x.flowTr]??null},
  {k:'season',name:'Säsong',bins:['Vinter','Vår','Sommar','Höst'],f:x=>[0,0,1,1,1,2,2,2,3,3,3,0][x.month]}
];
/* General rules of thumb, used only while you have few own passes (fades out by 25 passes). */
const PRIOR={trend:[.3,.1,-.3],tod:[.4,-.2,-.2,.4,0],wind:[0,.2,0,-.4],cloud:[-.15,0,.15],moon:[.1,0,.1,0]};
/* Flera swim i samma pass: p.moves=[{id,spot,date,time}] är flyttar efter passets första swim (p.spot); klockslaget är valfritt.
   En fisk eller händelse hör till c.spot om det är valt, annars till swimmet man flyttat till vid klockslaget, annars p.spot. */
const passSpots=p=>{const out=[];for(const s of [p.spot,...(p.moves||[]).map(m=>m.spot)])if(s&&!out.some(x=>normS(x)===normS(s)))out.push(s);return out};
const mvKey=(m,p)=>(m.date||p.date)+' '+(m.time||'');
function spotAt(p,date,time){let s=p.spot||'';if(!time)return s;const k=(date||p.date)+' '+time;
  for(const m of (p.moves||[]).filter(m=>m.time&&m.spot).sort((a,b)=>mvKey(a,p).localeCompare(mvKey(b,p))))if(mvKey(m,p)<=k)s=m.spot;return s}
const spotOf=(p,c)=>c.spot||spotAt(p,c.date,c.time);
const inSpot=(p,n)=>passSpots(p).some(s=>normS(s)===normS(n));
const spotsTxt=p=>passSpots(p).join(' → ');
/* Timmar per swim i ett pass: bara när passet har start och slut och alla flyttar har klockslag */
function spotHours(p){const o=new Map();if(!p.start||!p.end)return o;const ms=(p.moves||[]).filter(m=>m.spot);if(ms.some(m=>!m.time))return o;
  const t=k=>new Date(k.replace(' ','T')+':00').getTime()/36e5;let endD=p.dateEnd&&p.dateEnd>p.date?p.dateEnd:p.date;if(endD===p.date&&p.end<p.start)endD=addDays(p.date,1);
  const a=t(p.date+' '+p.start),b=t(endD+' '+p.end);if(!(b>a))return o;
  const seg=[[a,p.spot||'']].concat(ms.map(m=>[t(mvKey(m,p)),m.spot]).filter(x=>x[0]>a&&x[0]<b).sort((x,y)=>x[0]-y[0]));
  seg.forEach(([s,n],i)=>{const e=i+1<seg.length?seg[i+1][0]:b;if(n){const k=normS(n);o.set(k,(o.get(k)||0)+(e-s))}});return o}
/* Byter namn på ett swim överallt i en post: passets swim, flyttar, fiskar och händelser */
function renameSpot(x,from,to){let ch=false;const f=normS(from);
  if(normS(x.spot)===f){x.spot=to;ch=true}
  for(const m of x.moves||[])if(normS(m.spot)===f){m.spot=to;ch=true}
  for(const c of x.catches||[])if(c.spot&&normS(c.spot)===f){c.spot=to;ch=true}
  for(const e of x.events||[])if(e.spot&&normS(e.spot)===f){e.spot=to;ch=true}
  return ch}
const success=(p,sp)=>(p.catches||[]).some(c=>!sp||c.species===sp);
const cnt=c=>c.count>1?c.count:1;
const nCatch=(p,sp)=>(p.catches||[]).filter(c=>!sp||c.species===sp).reduce((s,c)=>s+cnt(c),0);
/* Vilka pass räknas som försök på arten? Pass med arten som mål eller fångst, pass utan mål och pass
   med en närbesläktad målart (t.ex. gräskarp när man tittar på karp). Annars syns bara lyckade pass. */
const spGroup=s=>{const t=baseName(s||'').toLowerCase();return /karp/.test(t)?'karp':t};
const relTarget=(t,sp)=>!t||spGroup(t)===spGroup(sp);
const modelPasses=(list,sp)=>list.filter(p=>!p.pbOnly&&!p.live&&(!sp||success(p,sp)||relTarget(p.target,sp)));
/* Kallvattenkänsliga arter: tumregel för luft- och vattentemperatur */
const WARM_SP=new Set(['karp','gräskarp','sutare','ruda','ål','sarv','braxen']);
const TEMP_PRIOR={temp:[-1.3,-1.3,-1.3,-.5,0,.2,.2,.2,.2],wtemp:[-1.4,-.3,.15,.25,.1]};
function buildModel(list,sp){
  const rows=list.map(p=>({x:featPass(p),y:success(p,sp)?1:0,c:nCatch(p,sp)}));
  const n=rows.length,ys=rows.reduce((s,r)=>s+r.y,0);
  const base=(ys+1)/(n+2);
  const stats={};
  for(const F of FACTORS){const s=F.bins.map(()=>({n:0,y:0,c:0}));for(const r of rows){const b=F.f(r.x);if(b!=null){s[b].n++;s[b].y+=r.y;s[b].c+=r.c}}stats[F.k]=s}
  const monthN=Array(12).fill(0);for(const r of rows)if(r.x.month!=null)monthN[r.x.month]++;
  return {n,ys,base,stats,rows,sp,monthN};
}
/* Säsongens tumregel för arten (månad), som tonas ut när man har egna pass just den månaden */
function seasonPrior(M,month){
  if(!M.sp||month==null)return 0;const pk=priorKey(M.sp);if(!pk)return 0;
  const prof=SEASON_PRIOR[pk].mangd,mean=prof.reduce((a,b)=>a+b,0)/12,cl=v=>Math.min(.95,Math.max(.03,.04+.9*v));
  const nM=M.monthN[month]||0,w=6/(nM+6);
  return .8*(logit(cl(prof[month]))-logit(cl(mean)))*w;
}
const logit=x=>Math.log(x/(1-x));
const smooth=(s,base)=>(s.y+5*base)/(s.n+5);
function predict(M,x){
  let lo=logit(M.base);const reasons=[];
  const warm=M.sp&&WARM_SP.has((priorKey(M.sp)||baseName(M.sp)).toLowerCase());
  for(const F of FACTORS){
    const b=F.f(x);if(b==null)continue;
    const s=M.stats[F.k][b];
    const own=.35*(logit(smooth(s,M.base))-logit(M.base));
    /* tumreglerna tonas ut när man har egna pass i just det här läget, inte totalt */
    const pw=Math.max(0,1-s.n/12);
    let pr=(PRIOR[F.k]?.[b]||0)*pw;
    if(warm&&TEMP_PRIOR[F.k])pr+=TEMP_PRIOR[F.k][b]*pw;
    if(F.k==='season')pr+=seasonPrior(M,x.month);
    lo+=own+pr;
    if(Math.abs(own+pr)>.02)reasons.push({F,b,s,own,pr,d:own+pr});
  }
  const p=Math.min(.92,Math.max(.05,1/(1+Math.exp(-lo))));
  reasons.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
  return {p,reasons};
}
function informativeness(M,F){return M.stats[F.k].reduce((s,b)=>s+b.n*(smooth(b,M.base)-M.base)**2,0)}

/* ---------- personal bests ---------- */
function computePB(){
  const best={};
  for(const p of passes)for(const c of p.catches||[]){
    const s=(c.species||'').trim();if(!s||c.angler)continue;
    const b=best[s]||(best[s]={count:0,w:null,l:null});
    b.count++;
    b.count+=cnt(c)-1;if(c.count>1)continue;
    if(c.weight!=null&&(!b.w||c.weight>b.w.c.weight))b.w={c,p};
    if(c.length!=null&&(!b.l||c.length>b.l.c.length))b.l={c,p};
  }
  return best;
}
let PB={};
const baseName=n=>(n||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
const latinOf=n=>((n||'').match(/\(([^)]+)\)/)||[])[1]||'';
const regLimit=sp=>{const L=regSettings().limits||{};const t=baseName(sp).toLowerCase();const k=Object.keys(L).find(k=>baseName(k).toLowerCase()===t);return k?L[k]:null};
/* Slår ihop gränser sparade som "Abborre (Perca fluviatilis)" med "Abborre"; det latinska namnet sparas separat */
function mergeRegLimits(st){
  const L=st.limits||{},lat={...(st.latin||{})},out={};let changed=false;
  const canon=n=>{const b=baseName(n);const hit=[...SPECIES,...speciesList(),...Object.keys(out)].find(x=>x.toLowerCase()===b.toLowerCase());return hit||b.charAt(0).toUpperCase()+b.slice(1)};
  for(const [k,v] of Object.entries(L)){const c=canon(k);if(c!==k)changed=true;const la=latinOf(k);if(la&&!lat[c])lat[c]=la;if(out[c]==null||(v!=null&&k.includes('(')))out[c]=v}
  return {changed,limits:out,latin:lat};
}
const isRegga=c=>{if(c.weight==null||c.count>1)return false;const l=regLimit(c.species);return l!=null&&c.weight>=l};
function pbTags(c){const b=PB[(c.species||'').trim()];let s=isRegga(c)?'<span class="pb reg">Regga</span>':'';if(!b)return s;if(b.w&&b.w.c===c)s+='<span class="pb">PB vikt</span>';if(b.l&&b.l.c===c)s+='<span class="pb">PB längd</span>';return s}
/* Wraps: antal spölängder ut till riktmärket. Wraplängden (fot) sparas på fisken så att
   avståndet inte ändras om man senare byter inställning. */
const FT=0.3048;
const wrapM=c=>c.wraps!=null?c.wraps*(c.wrapFt||prefs.wrapFt||12)*FT:null;
const wrapTxt=c=>c.wraps==null?'':`${fmt(c.wraps)} wraps${c.mark?' mot '+esc(c.mark):''} <span class="sub">(≈ ${fmt(wrapM(c),0)} m)</span>`;
/* Riktmärken med bild: en post (kind 'mark') per vatten, swim och namn, med en bild tagen
   från platsen och en markering (x,y i procent) där riktmärket syns. */
const findMark=(w,sw,n)=>n?marks.find(m=>normS(m.water)===normS(w)&&normS(m.swim)===normS(sw)&&normS(m.name)===normS(n))||marks.find(m=>normS(m.water)===normS(w)&&normS(m.name)===normS(n)):null;
const markThumb=m=>m&&m.photos&&m.photos[0]?`<button type="button" class="mkthumb" data-mkv="${esc(m.id)}" aria-label="Visa bild på ${esc(m.name)}"><img data-photo="${esc(m.photos[0])}" alt=""><span class="mkdot" style="left:${m.x}%;top:${m.y}%"></span></button>`:'';
function bindMarkThumbs(root){root.querySelectorAll('[data-mkv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=marks.find(x=>x.id===b.dataset.mkv);if(m)openMark(m.water,m.swim,m.name,null,true)})}
function openMark(water,swim,name,onDone,viewOnly){
  const d=$('#markDlg');if(d.open)d.close();
  const ex=findMark(water,swim,name);
  const st={photo:ex&&ex.photos?ex.photos[0]:null,blob:null,x:ex?ex.x:null,y:ex?ex.y:null,edit:!viewOnly||!ex};
  const draw=()=>{
    const img=st.photo?`<div class="mkimg${st.edit?' edit':''}"><img id="mkImg" ${st.blob?`src="${urlCache.get(st.photo)}"`:`data-photo="${esc(st.photo)}"`} alt="Bild mot ${esc(name)}">${st.x!=null?`<span class="mkpin${st.y>72?' up':''}" style="left:${st.x}%;top:${st.y}%"><span>${esc(name)}</span></span>`:''}</div>`:`<div class="mkempty">Ingen bild ännu. Ställ dig där du kastar ifrån och ta en bild mot riktmärket.</div>`;
    $('#mkBody').innerHTML=`<h2 id="mkTitle" tabindex="-1" autofocus>${esc(name)}</h2><p class="sub" style="margin:0 0 10px">${esc(water||'')}${swim?' · '+esc(swim):''}</p>${img}
      ${st.edit?`${st.photo?`<p class="sub mkhelp">${st.x==null?'<b>Tryck på bilden där riktmärket är.</b>':'Tryck någon annanstans på bilden för att flytta markeringen.'}</p>`:''}
      <div class="row mkbtns"><label class="btn">📷 Ta bild<input type="file" accept="image/*" capture="environment" id="mkCam" hidden></label><label class="btn">Välj bild<input type="file" accept="image/*" data-nocam id="mkPick" hidden></label></div>
      <div class="row wbtns">${ex?'<button type="button" class="btn" id="mkDel">Ta bort bilden</button>':''}<button type="button" class="btn" id="mkCancel">Avbryt</button><button type="button" class="btn primary" id="mkSave"${st.photo&&st.x!=null?'':' disabled'}>Spara</button></div>`
      :`<div class="row wbtns"><button type="button" class="btn" id="mkEdit">Ändra</button><button type="button" class="btn primary" id="mkCancel">Stäng</button></div>`}`;
    hydrateImgs($('#mkBody'));
    const im=$('#mkBody .mkimg.edit');if(im)im.onclick=e=>{const r=$('#mkImg').getBoundingClientRect();st.x=+((e.clientX-r.left)/r.width*100).toFixed(1);st.y=+((e.clientY-r.top)/r.height*100).toFixed(1);st.x=Math.max(0,Math.min(100,st.x));st.y=Math.max(0,Math.min(100,st.y));draw()};
    const vi=$('#mkBody .mkimg:not(.edit) img');if(vi){vi.style.cursor='zoom-in';vi.onclick=()=>openPhotoBox([st.photo],0,{parent:d,noRot:true,noCover:true,cap:()=>name})}
    const pick=async inp=>{const f=inp.files[0];inp.value='';if(!f)return;const b=await shrink(f);const id=uid();urlCache.set(id,URL.createObjectURL(b));st.photo=id;st.blob=b;st.x=st.y=null;draw()};
    if($('#mkCam'))$('#mkCam').onchange=e=>pick(e.target);if($('#mkPick'))$('#mkPick').onchange=e=>pick(e.target);
    $('#mkCancel').onclick=()=>d.close();
    if($('#mkEdit'))$('#mkEdit').onclick=()=>{st.edit=true;draw()};
    if($('#mkSave'))$('#mkSave').onclick=async()=>{
      const now=new Date().toISOString();
      if(st.blob)await put('photos',{id:st.photo,blob:st.blob});
      const rec=ex?structuredClone(ex):{id:uid(),kind:'mark',water,swim:swim||'',name,createdAt:now};
      const old=ex&&ex.photos?ex.photos[0]:null;
      Object.assign(rec,{photos:[st.photo],x:st.x,y:st.y,updatedAt:now});
      await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();
      if(old&&old!==st.photo){await del('photos',old);urlCache.delete(old)}
      d.close();toast('Riktmärket sparades');autoSync();if(onDone)onDone(rec)};
    if($('#mkDel'))$('#mkDel').onclick=async()=>{if(!confirm('Ta bort bilden på riktmärket?'))return;const now=new Date().toISOString();const t={id:ex.id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==ex.id).concat(t);refresh();for(const id of ex.photos||[])await del('photos',id);d.close();toast('Bilden togs bort');autoSync();if(onDone)onDone(null)};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}
const catchTxt=c=>[(c.count>1?c.count+' × ':'')+esc(c.species||'Okänd'),c.length!=null?fmt(c.length)+' cm':'',c.weight!=null?fmt(c.weight,3)+' kg':''].filter(Boolean).join(' ');
/* Passets längd i timmar för sortering: med klockslag exakt, annars hela dygn (0 för en dag utan tider) */
const passLen=p=>{const days=p.dateEnd&&p.dateEnd>p.date?Math.round((new Date(p.dateEnd+'T12:00:00')-new Date(p.date+'T12:00:00'))/864e5):0;
  if(p.start&&p.end){let d=hm(p.end)-hm(p.start)+days*1440;if(d<0)d+=1440;return d/60}return days*24};
const fishMax=(p,k)=>Math.max(0,...(p.catches||[]).filter(c=>!ui.species||c.species===ui.species).map(c=>c[k]||0));
const biggest=p=>Math.max(0,...(p.catches||[]).map(c=>c.weight??((c.length||0)**3/100000)));
const watersList=()=>[...new Set(passes.map(p=>p.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
const speciesList=()=>[...new Set(passes.flatMap(p=>(p.catches||[]).map(c=>c.species)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv'));
const opts=(arr,sel,first)=>`<option value="">${first}</option>`+arr.map(w=>`<option${w===sel?' selected':''}>${esc(w)}</option>`).join('');
