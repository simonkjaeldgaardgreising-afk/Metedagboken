/* Platssökning på namn. Namnen ligger som små textfiler på väderservern (vaderserver/statisk/platser på grenen
   claude/project-thread-vwr3mg): Sverige från Lantmäteriet, utlandet från GeoNames. Appen hämtar filen för namnets första
   bokstäver och söker själv, så hela sökordet skickas inte. Ger inget träff, eller svarar servern inte, frågas Open-Meteo.
   Rad i filen: namn, sort, lat, lon, plats, land, folkmängd, annat namn. */
const PS_KIND={S:'sjö',s:'sjö',a:'vattendrag',v:'del av vatten',T:'ort',o:'ort'},PS_FC={S:'LK',s:'LK',a:'STM',v:'BAY',T:'PPL',o:'PPL'};
const PS_CREDIT='Platsnamn: Lantmäteriet och GeoNames (CC BY 4.0)';
const PS_SPEC={'ø':'o','æ':'ae','ß':'ss','đ':'d','ð':'d','þ':'th','ł':'l','ŋ':'n','ı':'i','œ':'oe','ŧ':'t'};
/* Samma regler som nyckel() i vaderserver/verktyg/platser.py */
const psKey=s=>s.toLowerCase().replace(/[øæßđðþłŋıœŧ]/g,c=>PS_SPEC[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const psFiles=new Map();
function psFile(p){
  if(!psFiles.has(p)){const x=fetch(`${WX_SERVER}/platser/${p.replace(/ /g,'-')}.txt`,{signal:AbortSignal.timeout(10000)}).then(async r=>{if(r.status===404)return [];if(!r.ok)throw new Error('HTTP '+r.status);return (await r.text()).split('\n')});
    psFiles.set(p,x);x.catch(()=>psFiles.delete(p))}
  return psFiles.get(p)}
async function psRows(q){let p=q.slice(0,3).trim(),L=await psFile(p);while(L[0]==='+'&&q.length>p.length){p=q.slice(0,p.length+1);L=await psFile(p)}return L[0]==='+'?L.slice(1):L}
/* Närmaste avståndet till ett eget vatten, så att Långtjärnen hemmavid kommer före de andra 800 */
function psNear(){const P=[];const seen=new Set();for(const p of passes)if(p.lat!=null&&!p.sample){const k=(+p.lat).toFixed(1)+(+p.lon).toFixed(1);if(!seen.has(k)){seen.add(k);P.push({lat:+p.lat,lon:+p.lon})}}
  return g=>P.length?Math.min(...P.map(a=>distM(a,{lat:g.latitude,lon:g.longitude}))):0}
/* Sista orden kan vara en kommun, socken eller ett land: "Långtjärnen Mora" */
async function psSearch(text){
  const raw=text.trim(),words=psKey(raw.replace(/,/g,' ')).split(' ').filter(Boolean);if(!words.length)return [];
  const near=psNear(),low=raw.toLowerCase(),land=new Intl.DisplayNames(['sv'],{type:'region'});
  for(let n=words.length;n>0;n--){
    const q=words.slice(0,n).join(' '),where=words.slice(n);if(where.length&&q.length<2)break;
    const out=[];
    for(const row of await psRows(q)){const [name,k,la,lo,plats='',cc='',pop='',alt='']=row.split('\t');if(!k)continue;
      const keys=[name,alt].filter(Boolean).map(psKey),hit=keys.some(x=>x===q)?0:keys.some(x=>x.startsWith(q))?1:keys.some(x=>x.includes(' '+q))?1:-1;if(hit<0)continue;
      const country=cc==='SE'?'':land.of(cc);
      if(where.length&&!where.every(w=>(' '+psKey(plats+' '+country+' '+(cc==='SE'?'sverige':''))).includes(' '+w)))continue;
      if(where.length&&hit)continue;
      out.push({name,kind:k,feature_code:PS_FC[k],latitude:+la,longitude:+lo,admin2:plats,country_code:cc,country,alt,pop:+pop||0,hit,exakt:[name,alt].some(x=>low.startsWith(x.toLowerCase())&&x)?0:1})}
    if(out.length){
      const stad=g=>g.pop>=1e5,w=g=>g.kind==='S'||g.pop>=1000?0:g.kind==='s'||g.kind==='a'?1:g.kind==='v'?3:2;
      out.forEach(g=>{g.d=near(g);g.w=w(g)});
      return out.sort((a,b)=>a.hit-b.hit||(a.hit?0:a.exakt-b.exakt)||(a.hit?0:stad(b)-stad(a))||(b.country_code==='SE')-(a.country_code==='SE')||a.w-b.w||(a.w?0:b.pop-a.pop)||a.d-b.d||a.name.localeCompare(b.name,'sv'))}
  }
  return []}
async function omSearch(q){const j=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=sv&name='+encodeURIComponent(q))).json();return j.results||[]}
/* Alla träffar, bästa först, i samma form som Open-Meteos sökning */
async function placeSearch(q){let r=[];try{r=await psSearch(q)}catch{}return r.length?r:omSearch(q)}
const placeTxt=g=>[g.name+(g.alt?` (${g.alt})`:''),PS_KIND[g.kind],g.admin2,g.admin1,g.kind?g.country:g.country_code].filter(Boolean).join(', ');
async function geoSearch(){
  const q=$('#e_search').value.trim();if(!q)return;const out=$('#geoRes');out.textContent='Söker…';const posOnly=E&&E.posOnly;
  try{const res=await placeSearch(q);if($('#geoRes')!==out||$('#e_search').value.trim()!==q)return;
    out.innerHTML=res.length?'':'<span class="sub">Inga träffar. Klicka i kartan istället.</span>';let n=0;
    const more=k=>{out.querySelector('.psmore')?.remove();
      res.slice(n,n+k).forEach(g=>{const b=document.createElement('button');b.type='button';b.textContent=placeTxt(g);b.onclick=()=>{setPos(g.latitude,g.longitude,true);out.innerHTML='';if(!posOnly&&!$('#e_water').value)$('#e_water').value=g.name};out.append(b)});n+=k;
      const same=res.filter(g=>!g.hit&&g.kind).length;
      const d=document.createElement('div');d.className='psmore sub';
      if(n<res.length){const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=`Visa fler (${res.length-n})`;b.onclick=()=>more(20);d.append(b)}
      if(same>8&&res[0].country_code==='SE')d.append(` Många heter så. Skriv kommunen också, till exempel ${res[0].name} ${(res[0].admin2.split(', ').pop()||'').replace(/s? kommun$/,'')||'Mora'}. `);
      if(res[0]?.kind)d.append(' '+PS_CREDIT);out.append(d)};
    if(res.length)more(8);
  }catch{out.innerHTML='<span class="err">Sökningen misslyckades. Är du uppkopplad?</span>'}
}
