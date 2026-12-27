/* Kamera inne i appen, bara på Android. Telefonens egen kamera är en annan app, och Android kan stänga Metedagboken medan den är
   öppen: då startar sidan om och bilden är borta. Här stannar man kvar på sidan. Alla filfält med accept="image/*" fångas upp
   (data-nocam undantar), och bilden lämnas tillbaka till fältet som om den valts där, så att varje fälts egen kod är oförändrad.
   Galleriet och telefonens kamera går fortfarande att välja. iPhone och dator använder sina egna väljare. */
const camOk=()=>/Android/.test(navigator.userAgent)&&!!navigator.mediaDevices?.getUserMedia;
const CAM_ERR={NotAllowedError:'Kameran är inte tillåten. Tillåt den för metedagboken.se i webbläsarens inställningar, och för webbläsaren under telefonens Inställningar → Appar → Behörigheter.',
  NotFoundError:'Telefonen hittar ingen kamera.',NotReadableError:'Kameran gick inte att starta. Den kan vara upptagen av en annan app.'};
let camPass=false;
function camNative(inp,camera){
  const had=inp.getAttribute('capture');
  if(camera)inp.setAttribute('capture','environment');else inp.removeAttribute('capture');
  if(!ls.get('fd_cam'))ls.set('fd_cam',JSON.stringify({t:Date.now()}));
  camPass=true;try{inp.click()}finally{camPass=false;if(had==null)inp.removeAttribute('capture');else inp.setAttribute('capture',had)}
}
document.addEventListener('click',e=>{const i=e.target;
  if(camPass||!(i instanceof HTMLInputElement)||i.type!=='file'||i.accept!=='image/*'||i.dataset.nocam!=null||!camOk())return;
  e.preventDefault();openCam(i)},true);
for(const t of ['change','cancel'])document.addEventListener(t,e=>{if(e.target.type==='file')ls.del('fd_cam')},true);
function openCam(inp){
  const d=document.createElement('dialog');d.className='camdlg';d.setAttribute('aria-label','Ta bild');document.body.append(d);
  let stream=null,run=0,torch=false,shot=null,url=null;
  const stop=()=>{run++;stream?.getTracks().forEach(t=>t.stop());stream=null;torch=false};
  const finish=()=>{stop();if(url)URL.revokeObjectURL(url);url=null;document.removeEventListener('visibilitychange',vis);d.close();d.remove()};
  const cancel=()=>{finish();inp.dispatchEvent(new Event('cancel'));ls.del('fd_cam')};
  const native=camera=>{finish();camNative(inp,camera)};
  const vis=()=>{if(document.hidden)stop();else if(d.querySelector('video')&&!stream)live()};
  document.addEventListener('visibilitychange',vis);
  d.addEventListener('cancel',e=>{e.preventDefault();cancel()});
  const on=(s,f)=>{const b=d.querySelector(s);if(b)b.onclick=f};
  const menu=()=>{
    d.innerHTML=`<div class="cammenu"><h2 tabindex="-1" autofocus>Lägg till bild</h2><button type="button" class="btn big primary" data-c="live">📷 Ta bild</button><button type="button" class="btn big" data-c="gal">🖼️ Välj ur galleriet</button><button type="button" class="btn ghost" data-c="x">Avbryt</button></div>`;
    on('[data-c=live]',live);on('[data-c=gal]',()=>native(false));on('[data-c=x]',cancel)};
  const fail=e=>{stop();
    d.innerHTML=`<div class="cammenu"><h2 tabindex="-1">Kameran startade inte</h2><p>${esc(CAM_ERR[e?.name]||`Fel: ${e?.name||e}`)}</p><button type="button" class="btn big primary" data-c="live">Försök igen</button><button type="button" class="btn big" data-c="nat">Telefonens kamera</button><button type="button" class="btn big" data-c="gal">🖼️ Välj ur galleriet</button><button type="button" class="btn ghost" data-c="x">Avbryt</button></div>`;
    on('[data-c=live]',live);on('[data-c=nat]',()=>native(true));on('[data-c=gal]',()=>native(false));on('[data-c=x]',cancel)};
  const live=async()=>{
    stop();const my=run;
    d.innerHTML=`<video autoplay playsinline muted></video><p class="camwait">Startar kameran. Svara ja om telefonen frågar om lov.</p>
      <div class="cambar"><button type="button" class="btn" data-c="x">Avbryt</button><button type="button" class="camshut" data-c="shot" aria-label="Ta bilden" disabled></button><button type="button" class="btn" data-c="gal">🖼️ Galleri</button></div><button type="button" class="btn camtorch" data-c="torch" aria-pressed="false" hidden>🔦 Lampa</button>`;
    on('[data-c=x]',cancel);on('[data-c=gal]',()=>native(false));
    let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1440}}})}catch(e){if(my===run)fail(e);return}
    if(my!==run){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const v=d.querySelector('video'),track=s.getVideoTracks()[0];v.srcObject=s;
    try{await v.play()}catch{}
    if(my!==run)return;
    d.querySelector('.camwait')?.remove();const b=d.querySelector('[data-c=shot]');b.disabled=false;b.onclick=()=>take(v,track,b);
    const tb=d.querySelector('[data-c=torch]');
    if(track.getCapabilities?.().torch){tb.hidden=false;tb.onclick=async()=>{try{await track.applyConstraints({advanced:[{torch:!torch}]});torch=!torch;tb.setAttribute('aria-pressed',torch);tb.classList.toggle('primary',torch)}catch{toast('Lampan gick inte att tända')}}}
  };
  /* takePhoto ger bättre bild men hänger sig på en del telefoner: då tas bilden ur videon */
  const frame=v=>new Promise((res,rej)=>{const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;if(!c.width)return rej(new Error('ingen bild från kameran'));
    c.getContext('2d').drawImage(v,0,0);c.toBlob(b=>b?res(b):rej(new Error('bilden gick inte att skapa')),'image/jpeg',.92)});
  const take=async(v,track,b)=>{
    b.disabled=true;const my=run;let blob=null;
    if(window.ImageCapture)blob=await Promise.race([new ImageCapture(track).takePhoto().catch(()=>null),new Promise(r=>setTimeout(r,4000,null))]).catch(()=>null);
    try{if(!blob?.size)blob=await frame(v)}catch(e){if(my===run)fail(e);return}
    if(my!==run)return;
    navigator.vibrate?.(40);stop();shot=blob;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
    d.innerHTML=`<img alt="Bilden du tog" src="${url}"><div class="cambar"><button type="button" class="btn big" data-c="re">Ta om</button><button type="button" class="btn big primary" data-c="ok">Använd bilden</button></div>`;
    on('[data-c=re]',live);on('[data-c=ok]',()=>{const f=new File([shot],`kamera-${Date.now()}.jpg`,{type:shot.type||'image/jpeg'}),dt=new DataTransfer();dt.items.add(f);
      finish();inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));ls.del('fd_cam')});
  };
  d.showModal();if(inp.hasAttribute('capture'))live();else menu();
}
