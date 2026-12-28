/* ---------- egna förslagslistor på Android ----------
   Telefonens egen förslagslista (<datalist>) är svår att träffa och ser olika ut i olika webbläsare. På Android tas
   list-attributet därför bort när man trycker i fältet, och listan ritas här i stället, ur samma
   <datalist>. Trycker man i fältet visas allt, skriver man visas det som matchar. Samma händelser (input och change)
   skickas som när man väljer i webbläsarens lista, så fältens egen kod är oförändrad. Laddas före start.js, så att
   dess tömning av listfält inte körs när list-attributet är borta. */
if(/Android/.test(navigator.userAgent)){
  document.documentElement.classList.add('egnalistor');
  let box=null,inp=null,busy=false;
  const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const field=e=>{const i=e.target;if(!(i instanceof HTMLInputElement))return null;
    /* fillWaterListF kan sätta tillbaka list-attributet, så det flyttas varje gång */
    if(i.hasAttribute('list')){i.dataset.flista=i.getAttribute('list');i.removeAttribute('list')}
    return i.dataset.flista?i:null};
  const read=id=>{const dl=document.getElementById(id);return dl?[...new Set([...dl.options].map(o=>o.value.trim()).filter(Boolean))]:[]};
  /* q tom: allt. Annars de som börjar så, sedan de där ett ord börjar så, sedan övriga träffar. Å, ä och ö matchar även a och o. */
  const match=(L,q)=>{if(!q)return L;const r=o=>{const f=fold(o);return f.startsWith(q)?0:f.split(/[\s,(/-]+/).some(w=>w.startsWith(q))?1:f.includes(q)?2:3};
    return L.map((o,i)=>({o,i,r:r(o)})).filter(x=>x.r<3).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.o)};
  const close=()=>{if(box)box.remove();if(inp)inp.setAttribute('aria-expanded','false');box=null;inp=null};
  function open(i,q){
    const A=read(i.dataset.flista),a=match(A,q),
      /* Vattenlistan är filtrerad efter fisketyp. Vatten av annan typ visas sist, annars går de inte att hitta. */
      b=i.dataset.flista==='waterListF'?match(read('waterList').filter(x=>!A.includes(x)),q):[];
    if(!a.length&&!b.length||q&&a.length+b.length===1&&fold((a[0]||b[0]))===q)return close();
    const host=i.closest('dialog')||document.body;
    if(!box||inp!==i||box.parentNode!==host){close();box=document.createElement('div');box.className='flista';box.id='flista';box.setAttribute('role','listbox');host.append(box);inp=i;
      i.setAttribute('role','combobox');i.setAttribute('aria-controls','flista');i.setAttribute('aria-expanded','true');
      /* Fältet behåller fokus, annars stängs listan innan trycket hinner fram */
      box.addEventListener('mousedown',e=>e.preventDefault());
      box.addEventListener('click',e=>{const o=e.target.closest('[role=option]');if(o)pick(o.dataset.v)})}
    const now=fold(i.value),row=o=>`<div role="option" data-v="${esc(o)}" aria-selected="${fold(o)===now}">${esc(o)}</div>`;
    box.innerHTML=a.map(row).join('')+(b.length?`<div class="flsub" role="presentation">Andra fisketyper</div>`+b.map(row).join(''):'');
    box.scrollTop=0;place()}
  function place(){
    if(!box||!inp)return;if(!inp.isConnected||!inp.getClientRects().length)return close();
    const r=inp.getBoundingClientRect(),v=window.visualViewport,top=v?v.offsetTop:0,bot=top+(v?v.height:innerHeight),
      under=bot-r.bottom-12,over=r.top-top-12,up=under<150&&over>under,s=box.style;
    if(r.bottom<top||r.top>bot)return close();
    s.width=r.width+'px';s.maxHeight=Math.max(96,Math.min(320,up?over:under))+'px';s.left='0px';s.top='0px';
    /* Utgå från var rutan faktiskt hamnar, ifall en förälder flyttar fasta element */
    const z=box.getBoundingClientRect();s.left=r.left-z.left+'px';s.top=(up?r.top-z.height-4:r.bottom+4)-z.top+'px'}
  function pick(v){const i=inp;close();busy=true;
    try{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));if(i.isConnected)i.dispatchEvent(new Event('change',{bubbles:true}))}finally{busy=false}}
  document.addEventListener('pointerdown',e=>{field(e)},true);
  document.addEventListener('focusin',e=>{field(e)});
  document.addEventListener('click',e=>{const i=field(e);if(i&&i===document.activeElement&&!i.readOnly&&!i.disabled)open(i,'')});
  document.addEventListener('input',e=>{if(busy)return;const i=field(e);if(i)open(i,fold(i.value))});
  document.addEventListener('focusout',e=>{if(e.target===inp)close()});
  document.addEventListener('close',close,true);
  document.addEventListener('keydown',e=>{if(box&&(e.key==='Escape'||e.key==='Enter')){if(e.key==='Escape'){e.preventDefault();e.stopPropagation()}close()}},true);
  document.addEventListener('scroll',e=>{if(e.target!==box)place()},true);
  window.addEventListener('resize',place);
  if(window.visualViewport){visualViewport.addEventListener('resize',place);visualViewport.addEventListener('scroll',place)}
}
