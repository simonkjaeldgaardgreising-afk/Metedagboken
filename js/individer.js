/* Metedagboken – Individer, AI-jämförelse, inköpslista, välkomstruta och inställningar.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- individer och återfångster ---------- */
/* En individ (kind 'indiv') är en enskild fisk. Fångster kopplas med c.indiv. Varje fiskbild
   kan märkas med vilken sida som syns (c.sides[bild] = 'V' eller 'H'), eftersom fjällmönstret
   skiljer sig mellan sidorna. */
const SIDE_LBL={'':'Sida?','V':'Vänster','H':'Höger'};
const indivName=id=>(indivs.find(x=>x.id===id)||{}).name||'Okänd individ';
/* Andra fiskares fångster av individen ligger på individen själv: i.others=[{id,indiv,species,date,time,angler,weight,length,girth,spot,bait,
   notes,photos,sides,boxes}]. De finns alltså inte i något pass och kan inte hamna i statistik, PB eller mål. indivCatches ger dem ett
   låtsaspass (p.ext = individens id) och ext:true. indivOwn är bara fångsterna ur dagbokens pass. date får saknas (okänt datum): d blir då ''
   och fångsten sorteras först, men är inte med i tillväxt, tidsavstånd och månader. */
const extBlobs=new Set();
const extPass=(i,c)=>({id:'',ext:i.id,water:i.water||'',spot:c.spot||'',date:c.date,photos:[],catches:[c]});
/* 100 kg eller mer är troligen gram: förslag i kg */
const gramFix=w=>w>=100?{w:Math.round(w)/1000}:null;
const extBy=c=>c.angler||'annan fiskare';
function indivOwn(id){return indivCatches(id).filter(x=>!x.ext)}
async function saveExt(iid,c){const i=indivs.find(x=>x.id===iid);if(!i)return;const L=i.others||[];i.others=L.some(x=>x.id===c.id)?L.map(x=>x.id===c.id?c:x):[...L,c];await saveRec(i)}
async function renameIndivSpots(w,from,to){const now=new Date().toISOString();for(const i of indivs)if(normS(i.water)===normS(w)){let ch=false;for(const c of i.others||[])if(c.spot&&normS(c.spot)===normS(from)){c.spot=to;ch=true}if(ch){i.updatedAt=now;await put('passes',i)}}}
function indivCatches(id){const L=[];for(const p of passes)for(const c of p.catches||[])if(c.indiv===id)L.push({p,c,d:catchDate(c,p)});
  const i=indivs.find(x=>x.id===id);if(i)for(const c of i.others||[])L.push({p:extPass(i,c),c,d:c.date||'',ext:true});return L.sort((a,b)=>(a.d+(a.c.time||'')).localeCompare(b.d+(b.c.time||'')))}
/* Individens omslag (i.cover, valt med ★ Omslag i bildrutan), annars första bilden */
/* Beskärningen gäller bara när bilden är individens valda omslag */
const indivCrop=(i,phId)=>i&&i.cover===phId?i.coverCrop:null;
function indivCover(id){const i=indivs.find(x=>x.id===id),L=indivPhotos(id);return (i&&i.cover&&L.find(x=>x.id===i.cover))||L[0]}
function indivPhotos(id,side){const L=[];for(const x of indivCatches(id).reverse())for(const ph of cPhotos(x.c)){const s=(x.c.sides||{})[ph]||'';L.push({id:ph,side:s,d:x.d,w:x.c.weight,...(x.ext?{ext:true,by:extBy(x.c)}:{})})}
  return side?[...L.filter(x=>x.side===side),...L.filter(x=>!x.side),...L.filter(x=>x.side&&x.side!==side)]:L}
function indivStats(id){const L=indivCatches(id),ws=L.filter(x=>x.c.weight!=null);const D=L.filter(x=>x.d),last=D[D.length-1],first=D[0];
  const big=ws.reduce((m,x)=>!m||x.c.weight>m.c.weight?x:m,null);
  let perYear=null;const wd=ws.filter(x=>x.d);if(wd.length>=2){const a=wd[0],b=wd[wd.length-1];const yrs=(new Date(b.d)-new Date(a.d))/31557600000;if(yrs>=.5)perYear=(b.c.weight-a.c.weight)/yrs}
  return {L,n:L.length,nExt:L.filter(x=>x.ext).length,first,last,big,lastW:ws.length?ws[ws.length-1].c.weight:null,perYear}}
/* Target Fish: i.target={at:dagen den valdes, had:[egna fångster som redan fanns då]}. Nådd när man själv fångat fisken (inte andras
   fångster, inte sällskapets). Hade man redan fångat den krävs en ny fångst från den dagen. x = fångsten som nådde målet. */
const targetOwn=id=>indivOwn(id).filter(x=>!x.c.angler&&!x.p.sample&&!x.p.live);
const newTarget=id=>({at:todayStr(),had:targetOwn(id).map(x=>x.c.id)});
function targetInfo(i){const T=i&&i.target;if(!T)return null;const had=T.had||[],x=targetOwn(i.id).find(x=>!had.includes(x.c.id)&&(!had.length||x.d>=T.at));return {done:!!x,x,again:had.length>0}}
/* Target Fish som visas bland målen för året: de som inte är fångade än och de som fångades under året */
const targetsFor=y=>indivs.map(i=>({i,t:targetInfo(i)})).filter(o=>o.t&&(!o.t.done||o.t.x.d.startsWith(String(y)))).sort((a,b)=>a.i.name.localeCompare(b.i.name,'sv'));
async function saveRec(rec){rec.updatedAt=new Date().toISOString();await put('passes',rec);all=all.filter(x=>x.id!==rec.id).concat(rec);refresh();autoSync()}
/* Automatiskt namn när man inte skriver något: "<Art> <nummer>", t.ex. "Gräskarp 3". Numret är ett mer än det högsta
   som redan finns i ett namn av typen "<Art> <tal>" (även egna namn och andra arter), så det krockar aldrig. Namnet sparas
   och står kvar, och kan bytas ut som vilket namn som helst. */
function autoIndivName(sp,skip){const b=baseName(sp||'')||'Fisk',art=b.charAt(0).toUpperCase()+b.slice(1),re=new RegExp('^'+art.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s+(\\d+)$','i');
  let mx=0;for(const i of indivs){if(i.id===skip)continue;const m=re.exec((i.name||'').trim());if(m)mx=Math.max(mx,+m[1])}return art+' '+(mx+1)}
/* Individer utan namn (äldre data, synk) får ett automatiskt namn, i den ordning de skapades */
async function nameIndivs(){const L=indivs.filter(i=>!(i.name||'').trim()).sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''));
  for(const i of L){i.name=autoIndivName(i.species,i.id);await saveRec(i)}return L.length}
async function newIndiv(name,c,p){name=(name||'').trim()||autoIndivName(c.species);const rec={id:uid(),kind:'indiv',name,species:baseName(c.species||''),water:p.water||'',notes:'',createdAt:new Date().toISOString()};await saveRec(rec);return rec}
/* Kandidater: samma art, helst samma vatten, ordnade efter hur rimlig vikten är och hur nyligen fisken fångades */
function indivCandidates(c,p){
  const sp=baseName(c.species||'').toLowerCase();
  return indivs.filter(i=>baseName(i.species||'').toLowerCase()===sp&&normS(i.water)===normS(p.water)).map(i=>{const st=indivStats(i.id);
    const sameW=normS(i.water)===normS(p.water);
    let wd=.5;if(c.weight!=null&&st.lastW!=null)wd=Math.abs(c.weight-st.lastW)/Math.max(st.lastW,.1);
    const days=st.last?Math.abs((new Date(p.date||todayStr())-new Date(st.last.d))/864e5):9999;
    return {i,st,sameW,score:(sameW?0:2)+Math.min(wd,1.5)+Math.min(days/3650,.5)}}).sort((a,b)=>a.score-b.score);
}
function wChange(c,st){if(c.weight==null||st.lastW==null)return '';const d=c.weight-st.lastW;return ` <span class="${d>=0?'up':'down'}">${d>=0?'+':''}${fmt(d,3)} kg</span>`}
function photoTile(ph,cls='',crop){return ph?`<span class="iph ${cls}"><img data-photo="${esc(ph.id)}"${cropAttr(crop)} alt="">${ph.side?`<em>${SIDE_LBL[ph.side]}</em>`:''}</span>`:'<span class="iph none">Ingen bild</span>'}

/* Välj individ för en fångst. done(id) anropas med id, null (ingen individ) eller undefined (avbrutet). */
function openIndPick(c,p,done){
  const d=$('#indDlg');let ai=null,myPh=[];
  /* Fjällmönstret (gratis, i telefonen): FJ.res per individ (id) och per fångst utan namn (fjNoKey), FJ.busy under räkningen */
  const FJ={res:null,busy:false,prog:'',S:null};
  d.addEventListener('close',()=>{if(FJ.S)FJ.S.cancel=true},{once:true});
  const draw=()=>{
    myPh=cPhotos(c).map(id=>({id,side:(c.sides||{})[id]||''}));
    const cands=indivCandidates(c,p);
    const aiFor=id=>ai&&ai.matches?ai.matches.find(m=>m.id===id):null;
    const fjFor=id=>FJ.res&&FJ.res.res[id];
    let order=ai&&ai.matches?[...cands].sort((a,b)=>((aiFor(b.i.id)||{}).score||0)-((aiFor(a.i.id)||{}).score||0)):cands;
    if(FJ.res)order=[...order].sort((a,b)=>((fjFor(b.i.id)||{}).s??-1)-((fjFor(a.i.id)||{}).s??-1));
    /* Fångster utan namn visas först när de liknar, tillsammans med individerna efter poäng */
    const noname=fjNameless(c,p),nnHit=FJ.res?noname.filter(x=>fjFor(x.key)&&fjFor(x.key).lvl!=='ingen').sort((a,b)=>fjFor(b.key).s-fjFor(a.key).s).slice(0,12):[];
    let rows=[...order.slice(0,12).map(x=>({k:x.i.id,x})),...nnHit.map(x=>({k:x.key,nn:x}))];
    if(FJ.res)rows=rows.sort((a,b)=>((fjFor(b.k)||{}).s??-1)-((fjFor(a.k)||{}).s??-1));
    const topId=FJ.res&&rows[0]&&fjFor(rows[0].k)&&fjFor(rows[0].k).lvl!=='ingen'?rows[0].k:null,topNn=topId&&rows[0].nn;
    const nnDesc=x=>[esc(catchDate(x.c,x.p)||''),x.c.weight!=null?fmt(x.c.weight,3)+' kg':'',x.c.length!=null?fmt(x.c.length)+' cm':'',x.p.spot?esc(x.p.spot):'',x.c.angler?esc(x.c.angler):''].filter(Boolean).join(' · ');
    const mine=fjMine(c),marked=mine.filter(e=>e.side&&e.box),sides=new Set(marked.map(e=>e.side));
    const fjN=cands.filter(x=>fjIndEntries(x.i.id,c).some(e=>sides.has(e.side))).length;
    const sideTxt=[...sides].map(s=>SIDE_LBL[s].toLowerCase()).join(' och ');
    const nnN=noname.filter(x=>fjMarked(x).some(e=>sides.has(e.side))).length;
    /* bilder i vattnet som inte kan jämföras än (fiskarna i det öppna passet märks i formuläret) */
    const todo=normS(p.water)?fjEntries(p.water,c.species).filter(e=>(!e.side||!e.box)&&e.c.id!==c.id&&(!p.id||e.p.id!==p.id)):[];
    const whom=[fjN?(fjN===1?'1 individ':fjN+' individer'):'',nnN?(nnN===1?'1 fångst utan namn':nnN+' fångster utan namn'):''].filter(Boolean).join(' och ');
    const more=todo.length?`<span class="sub">${todo.length} ${todo.length===1?'bild':'bilder'} av ${esc(baseName(c.species||'').toLowerCase())} i ${esc(p.water)} saknar ruta eller sida och kommer inte med.</span><button type="button" class="btn small" id="fjMarkMore">▭ Märk fler bilder (${todo.length})</button>`:'';
    const fjBox=!(cands.length||noname.length)||!mine.length?'':!marked.length?`<div class="fjsug" id="fjSug"><span class="sub">För att jämföra fjällmönstret behöver bilden en ruta runt fisken och vilken sida den visar.</span><button type="button" class="btn" id="fjMarkMe">▭ Märk bilden</button></div>`
      :FJ.busy?`<div class="fjsug" id="fjSug"><span><b>Jämför fjällmönstret…</b> ${esc(FJ.prog)}</span><div class="fjbar"><i style="width:${FJ.pct||0}%"></i></div><span class="sub">Första gången tar det några sekunder per bild. Punkterna sparas, så nästa gång går det fort.</span></div>`
      :FJ.res?`<div class="fjsug" id="fjSug"><span>${topId?`<b>Klart.</b> ${topNn?`En fångst utan namn (${nnDesc(topNn)})`:esc(indivName(topId))} liknar mest. Du avgör själv om det är samma fisk.`:`<b>Klart.</b> Ingen fisk liknar tydligt. Det kan vara en ny fisk, eller så visar bilderna fisken för olika.`}</span><button type="button" class="btn small" id="fjIndGo">Jämför igen</button>${more}</div>`
      :whom?`<div class="fjsug" id="fjSug"><button type="button" class="btn" id="fjIndGo">🔍 Jämför fjällmönstret</button><span class="sub">Appen jämför bilden (${esc(sideTxt)} sida) med ${whom} i ${esc(p.water||'vattnet')} som har en märkt bild från samma sida. Räknas i telefonen, utan nät och utan kostnad.</span>${more}</div>`
      :`<div class="fjsug" id="fjSug"><span class="sub">Ingen annan fångst har en märkt bild från samma sida (${esc(sideTxt)}), så fjällmönstret kan inte jämföras än.</span>${more}</div>`;
    $('#indBody').innerHTML=`<h2 id="indTitle" tabindex="-1" autofocus>Vilken fisk är det?</h2>
      <p class="sub" style="margin:0 0 10px">${esc(c.species||'')}${c.weight!=null?', '+fmt(c.weight,3)+' kg':''}${c.length!=null?', '+fmt(c.length)+' cm':''} · ${esc(p.water||'')}${p.date?' · '+esc(p.date):''}</p>
      <div class="iphs">${myPh.length?myPh.slice(0,3).map(x=>photoTile(x)).join(''):'<p class="sub">Fisken har inga bilder. Lägg till en bild på hela sidan så blir det lättare att känna igen den.</p>'}</div>
      ${claudeKey()&&myPh.length&&cands.length?`<div class="aibox"><button type="button" class="btn" id="indAI">🔍 Jämför med AI</button><span class="sub" id="aiStatus">${ai?esc(ai.note||''):'Claude jämför fjällmönster och kännetecken mot de mest troliga individerna. Debiteras ditt Anthropic-konto.'}</span>${ai&&ai.summary?`<p class="aisum">${esc(ai.summary)}</p>`:''}${ai&&ai.photoAdvice?`<p class="sub">📸 ${esc(ai.photoAdvice)}</p>`:''}</div>`:''}
      ${fjBox}
      <h3 class="wsub">${nnHit.length?'Möjliga fiskar i '+esc(p.water):cands.length?'Möjliga individer i '+esc(p.water||'vattnet'):'Inga individer av arten i '+esc(p.water||'vattnet')+' ännu'}</h3>
      <div class="icands">${rows.map(({k,x,nn})=>{
        if(nn){const r=fjFor(k),same=catchDate(nn.c,nn.p)===(catchDate(c,p)||p.date);
          return `<div class="icand" data-icand="${esc(k)}">${photoTile({id:r.b.id,side:r.b.side})}<div class="icinfo"><b>Utan namn</b>${topId===k?'<span class="fjtop">Mest lik</span>':''}<br><span class="sub">${nnDesc(nn)}</span>
          <div class="fjres ${r.lvl}"><b>${r.lvl==='stark'?'Stark likhet':'Möjlig'}</b> <span class="sub">${r.s} punkter stämmer (vanligt i sökningen: ${FJ.res.base})</span></div>${same?'<p class="sub fjsame">Samma dag: kontrollera att det är fisken och inte bakgrunden som matchar.</p>':''}
          <div class="inew" data-nnbox="${esc(k)}" hidden><input data-nnname aria-label="Fiskens namn" placeholder="Namn, eller tomt för ${esc(autoIndivName(c.species))}"><button type="button" class="btn primary" data-nnnew="${esc(k)}">Skapa och koppla båda</button></div></div>
          <div class="icbtns"><button type="button" class="btn small" data-fjlines="${esc(k)}">Visa linjerna</button><button type="button" class="btn small primary" data-nnyes="${esc(k)}">${c.indiv?'Koppla till '+esc(indivName(c.indiv)):'Samma fisk'}</button></div></div>`}
        const {i,st,sameW}=x,m=aiFor(i.id),ph=indivPhotos(i.id,myPh[0]?.side)[0];
        return `<div class="icand${c.indiv===i.id?' sel':''}" data-icand="${esc(i.id)}">${photoTile(ph)}<div class="icinfo"><b>${esc(i.name)}</b>${i.target&&!targetInfo(i).done?'<span class="tgt">🎯 Target Fish</span>':''}${topId===i.id?'<span class="fjtop">Mest lik</span>':''}${sameW?'':` <span class="sub">· ${esc(i.water||'')}</span>`}<br><span class="sub">${st.n} ${st.n===1?'fångst':'fångster'}${st.last?' · senast '+esc(st.last.d)+(st.lastW!=null?', '+fmt(st.lastW,3)+' kg':''):st.lastW!=null?' · '+fmt(st.lastW,3)+' kg':''}</span>${wChange(c,st)}
          ${m?`<div class="aires ${m.verdict}"><b>${m.score} %</b> ${{samma:'troligen samma fisk',mojlig:'möjlig',olik:'troligen inte samma'}[m.verdict]||''}${m.reasons&&m.reasons.length?`<ul>${m.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}</div>`:''}
          ${FJ.res?(()=>{const r=fjFor(i.id);if(!r)return '<div class="fjres ingen"><span class="sub">Ingen märkt bild från samma sida att jämföra</span></div>';
            return `<div class="fjres ${r.lvl}"><b>${{stark:'Stark likhet',mojlig:'Möjlig',ingen:'Ingen tydlig likhet'}[r.lvl]}</b> <span class="sub">${r.s} ${r.s===1?'punkt':'punkter'} stämmer${r.lvl!=='ingen'?` (vanligt i sökningen: ${FJ.res.base})`:''}</span></div>`})():''}</div>
          <div class="icbtns">${fjFor(i.id)&&fjFor(i.id).lvl!=='ingen'?`<button type="button" class="btn small" data-fjlines="${esc(i.id)}">Visa linjerna</button>`:myPh.length&&ph?`<button type="button" class="btn small" data-icmp="${esc(i.id)}">Jämför</button>`:''}<button type="button" class="btn small primary" data-ipick="${esc(i.id)}">${c.indiv===i.id?'Vald':'Välj'}</button></div></div>`}).join('')}</div>
      <div class="inew"><input id="indNewName" placeholder="Namn, eller tomt för ${esc(autoIndivName(c.species))}" value=""><button type="button" class="btn" id="indNew">+ Ny individ</button></div>
      <div class="row wbtns">${c.indiv?'<button type="button" class="btn" id="indNone">Ta bort koppling</button>':''}<button type="button" class="btn primary" id="indClose">Stäng</button></div>`;
    hydrateImgs($('#indBody'));
    $('#indClose').onclick=()=>{d.close();done(undefined)};
    if($('#indNone'))$('#indNone').onclick=()=>{d.close();done(null)};
    $('#indNew').onclick=async()=>{const rec=await newIndiv($('#indNewName').value,c,p);d.close();toast(`${rec.name} skapad`);done(rec.id)};
    $('#indBody').querySelectorAll('[data-ipick]').forEach(b=>b.onclick=()=>{d.close();done(b.dataset.ipick)});
    $('#indBody').querySelectorAll('[data-icmp]').forEach(b=>b.onclick=()=>{const m=aiFor(b.dataset.icmp);openCompare(myPh,indivPhotos(b.dataset.icmp,myPh[0]?.side),{title:indivName(b.dataset.icmp),regions:m&&m.regions,onPick:()=>{d.close();done(b.dataset.icmp)}})});
    if($('#fjMarkMe'))$('#fjMarkMe').onclick=()=>openFishBox(fjMine(c).map(e=>({...e,p})),0,n=>{if(n){FJ.res=null;if(E){renderCatches();draftSoon()}}draw()},{form:true});
    if($('#fjIndGo'))$('#fjIndGo').onclick=async()=>{if(FJ.busy)return;FJ.busy=true;FJ.res=null;FJ.prog='';FJ.pct=0;const S=FJ.S={cancel:false};draw();
      try{const r=await fjIndScores(c,[...cands.map(x=>({id:x.i.id,E:fjIndEntries(x.i.id,c)})),...noname.map(x=>({id:x.key,E:fjMarked(x)}))],(k,n,t)=>{FJ.prog=`${t} ${k} av ${n}`;FJ.pct=Math.round(k/n*100);const s=$('#fjSug');if(s&&FJ.busy&&d.open){s.querySelector('span').innerHTML=`<b>Jämför fjällmönstret…</b> ${esc(FJ.prog)}`;s.querySelector('.fjbar i').style.width=FJ.pct+'%'}},S);
        if(!S.cancel)FJ.res=r}catch(e){toast('Fjällmönstret gick inte att jämföra: '+(e.message||e))}
      FJ.busy=false;if(d.open)draw()};
    $('#indBody').querySelectorAll('[data-fjlines]').forEach(b=>b.onclick=()=>{const r=fjFor(b.dataset.fjlines);if(r)fjLinesBox(r,`${r.s} punkter stämmer · ${b.dataset.fjlines.startsWith('c:')?'fångst utan namn':indivName(b.dataset.fjlines)}`,d)});
    if($('#fjMarkMore'))$('#fjMarkMore').onclick=()=>openFishBox(todo,0,n=>{if(n)FJ.res=null;draw()});
    /* Samma fisk som en fångst utan namn: den andra fångsten kopplas direkt, den här när passet sparas */
    const nnLink=async(key,id)=>{const own=(p.catches||[]).find(x=>fjNoKey(x)===key);if(own){own.indiv=id;return}
      for(const q of passes){const x=(q.catches||[]).find(z=>fjNoKey(z)===key);if(!x)continue;x.indiv=id;q.updatedAt=new Date().toISOString();await put('passes',q);refresh();autoSync();return}};
    $('#indBody').querySelectorAll('[data-nnyes]').forEach(b=>b.onclick=async()=>{const key=b.dataset.nnyes;
      if(c.indiv){await nnLink(key,c.indiv);toast(`Kopplad till ${indivName(c.indiv)}`);d.close();done(c.indiv);return}
      const nb=b.closest('.icand').querySelector('[data-nnbox]');nb.hidden=false;nb.querySelector('input').focus()});
    $('#indBody').querySelectorAll('[data-nnnew]').forEach(b=>b.onclick=async()=>{b.disabled=true;
      const rec=await newIndiv(b.closest('[data-nnbox]').querySelector('input').value,c,p);await nnLink(b.dataset.nnnew,rec.id);d.close();toast(`${rec.name} skapad, båda fångsterna kopplade`);done(rec.id)});
    if($('#indAI'))$('#indAI').onclick=async()=>{const btn=$('#indAI');btn.disabled=true;$('#aiStatus').textContent='Claude analyserar bilderna, det kan ta en halv minut…';
      try{ai=await aiIdentify(c,p,myPh,cands.slice(0,5));draw()}catch(e){btn.disabled=false;$('#aiStatus').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* Jämför bilder sida vid sida: zooma och panorera båda samtidigt, spegelvänd vid behov */
function openCompare(left,right,o={}){
  const d=$('#cmpDlg');const st={li:o.li||0,ri:o.ri||0,z:1,x:0,y:0,flip:false};
  /* Byt sida på båda samtidigt när båda har bilder från vänster och höger sida */
  const has=(arr,z)=>arr.some(q=>q.side===z),both=['V','H'].filter(z=>has(left,z)&&has(right,z)).length===2;
  const toSide=(arr,i,z)=>{if((arr[i]||{}).side===z)return i;const j=arr.findIndex(q=>q.side===z);return j<0?i:j};
  const regs=(o.regions||[]);
  const pane=(arr,i,k)=>{const ph=arr[i];return `<div class="cpane"><div class="cview" data-cv="${k}">${ph?`<div class="cinner"><div class="cfit"><img data-photo="${esc(ph.id)}" alt="">${(i===0?regs:[]).map((r,n)=>{const b=k==='l'?r.query:r.candidate;return b?`<span class="creg" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%"><em>${n+1}</em></span>`:''}).join('')}</div></div>`:'<p class="sub">Ingen bild</p>'}</div>
    <div class="cbar">${arr.length>1?`<button type="button" class="btn small" data-cprev="${k}">‹</button>`:''}<span class="sub">${ph?[k==='l'?esc(o.leftLbl||'Ny fångst'):esc(ph.d||''),ph.side?SIDE_LBL[ph.side]+' sida':'',ph.w!=null?fmt(ph.w,3)+' kg':''].filter(Boolean).join(' · '):''}${arr.length>1?` (${i+1}/${arr.length})`:''}</span>${arr.length>1?`<button type="button" class="btn small" data-cnext="${k}">›</button>`:''}</div></div>`};
  const apply=()=>d.querySelectorAll('.cinner').forEach((el,n)=>{el.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.z})${n===1&&st.flip?' scaleX(-1)':''}`});
  const draw=()=>{
    $('#cmpBody').innerHTML=`<h2 tabindex="-1" autofocus>Jämför${o.title?' med '+esc(o.title):''}</h2>
      <div class="cgrid">${pane(left,st.li,'l')}${pane(right,st.ri,'r')}</div>
      ${regs.length?`<ol class="cregs">${regs.map(r=>`<li>${esc(r.note||'')}</li>`).join('')}</ol>`:''}
      ${both?`<div class="row cside" role="group" aria-label="Sida"><span class="sub">Sida:</span>${['V','H'].map(z=>{const on=(left[st.li]||{}).side===z&&(right[st.ri]||{}).side===z;return `<button type="button" class="btn small${on?' on':''}" data-cside="${z}" aria-pressed="${on}">${SIDE_LBL[z]}</button>`}).join('')}</div>`:''}
      <div class="row cctl"><label class="sub">Zoom <input type="range" min="1" max="6" step="0.1" value="${st.z}" id="cz"></label><button type="button" class="btn small" id="cflip">${st.flip?'Normal':'Spegelvänd höger'}</button><button type="button" class="btn small" id="creset">Återställ</button></div>
      <p class="sub" style="margin:4px 0 0">Dra i en bild för att flytta båda. Nyp eller använd reglaget för att zooma.</p>
      <div class="row wbtns">${o.onPick?'<button type="button" class="btn primary" id="cpick">Det är samma fisk</button>':''}<button type="button" class="btn" id="cclose">Stäng</button></div>`;
    hydrateImgs($('#cmpBody'));apply();
    $('#cz').oninput=e=>{st.z=+e.target.value;apply()};
    $('#cflip').onclick=()=>{st.flip=!st.flip;draw()};$('#creset').onclick=()=>{st.z=1;st.x=st.y=0;draw()};
    $('#cclose').onclick=()=>d.close();if($('#cpick'))$('#cpick').onclick=()=>{d.close();o.onPick()};
    d.querySelectorAll('[data-cside]').forEach(b=>b.onclick=()=>{const z=b.dataset.cside;st.li=toSide(left,st.li,z);st.ri=toSide(right,st.ri,z);draw()});
    d.querySelectorAll('[data-cprev],[data-cnext]').forEach(b=>b.onclick=()=>{const k=b.dataset.cprev||b.dataset.cnext,arr=k==='l'?left:right,dir=b.dataset.cprev?-1:1;if(k==='l')st.li=(st.li+dir+arr.length)%arr.length;else st.ri=(st.ri+dir+arr.length)%arr.length;draw()});
    const pts=new Map();let base=null;
    d.querySelectorAll('.cview').forEach(v=>{
      v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});base={x:st.x,y:st.y,z:st.z,pts:new Map(pts)}};
      v.onpointermove=e=>{if(!pts.has(e.pointerId)||!base)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        const P=[...pts.values()],B=[...base.pts.values()];
        if(P.length>=2&&B.length>=2){const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);st.z=Math.max(1,Math.min(6,base.z*dist(P[0],P[1])/Math.max(10,dist(B[0],B[1]))));const r=$('#cz');if(r)r.value=st.z}
        else{const b0=base.pts.get(e.pointerId);if(b0){st.x=base.x+(e.clientX-b0.x);st.y=base.y+(e.clientY-b0.y)}}
        apply()};
      v.onpointerup=v.onpointercancel=e=>{pts.delete(e.pointerId);base=pts.size?{x:st.x,y:st.y,z:st.z,pts:new Map(pts)}:null};
      v.onwheel=e=>{e.preventDefault();st.z=Math.max(1,Math.min(6,st.z*(e.deltaY<0?1.12:1/1.12)));const r=$('#cz');if(r)r.value=st.z;apply()};
    });
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- AI-identifiering med Claude (frivillig, användarens egen nyckel) ---------- */
/* Nyckeln sparas bara på den här enheten och skickas bara till Anthropic. Den synkas aldrig. */
const claudeKey=()=>ls.get('fd_claude_key')||'';
const AI_MODEL='claude-opus-5-6';
let anthropicMod=null;
async function anthropicClient(){
  if(!anthropicMod){try{anthropicMod=(await import(new URL('anthropic-sdk-1.8.0.js',document.baseURI).href)).default}catch(e){throw new Error(navigator.onLine?'AI-biblioteket saknas på webbplatsen. Filen anthropic-sdk-1.8.0.js behöver laddas upp tillsammans med de andra filerna.':'Du är offline. AI-jämförelsen kräver nät.')}}
  return new anthropicMod({apiKey:claudeKey(),dangerouslyAllowBrowser:true,maxRetries:1,timeout:180000});
}
/* Bilden skalas ned till högst 1568 px på längsta sidan, vilket räcker för fjällmönster */
async function photoB64(id,max=1568){
  const blob=(E&&E.newBlobs&&E.newBlobs.get(id))||(await getOne('photos',id))?.blob;if(!blob)return null;
  const bmp=await createImageBitmap(blob).catch(()=>null);if(!bmp)return null;
  const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);
  cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
  return cv.toDataURL('image/jpeg',.88).split(',')[1];
}
const AI_SCHEMA={type:'object',additionalProperties:false,required:['matches','summary','photoAdvice'],properties:{
  summary:{type:'string'},photoAdvice:{type:'string'},
  matches:{type:'array',items:{type:'object',additionalProperties:false,required:['candidate','score','verdict','reasons','regions'],properties:{
    candidate:{type:'string'},score:{type:'integer'},verdict:{type:'string',enum:['samma','mojlig','olik']},
    reasons:{type:'array',items:{type:'string'}},
    regions:{type:'array',items:{type:'object',additionalProperties:false,required:['note','query','candidate'],properties:{note:{type:'string'},
      query:{type:'object',additionalProperties:false,required:['x','y','w','h'],properties:{x:{type:'number'},y:{type:'number'},w:{type:'number'},h:{type:'number'}}},
      candidate:{type:'object',additionalProperties:false,required:['x','y','w','h'],properties:{x:{type:'number'},y:{type:'number'},w:{type:'number'},h:{type:'number'}}}}}}}}}}};
const AI_SYSTEM=`Du hjälper sportfiskare att känna igen enskilda fiskar (oftast karp) som fångats igen. Du jämför en fisk (FRÅGAN) med ett antal kandidater utifrån bilder. FRÅGAN kan vara en ny fångst som ska jämföras med kända individer, eller en känd individ som ska jämföras med andra fångster.
Gå noggrant igenom det som är unikt för individen: fjällmönster (särskilt hos spegelkarp: storlek, form och placering av enskilda fjäll längs ryggen, sidolinjen, stjärtspolen och vid fenorna), luckor och oregelbundenheter i fjällraderna, ärr, skador och läkta sår, fenornas form och skador, munnens form och skador, färgteckning och kroppsform.
Jämför bara samma sida av fisken med varandra. Om bilderna visar olika sidor, eller om bilderna är för dåliga för en säker bedömning, säg det och sätt en låg poäng.
Vikt och längd kan ändras mellan fångsterna (tillväxt, lek, årstid), så väg bara in dem som stöd.
Poäng 0–100 = hur säker du är på att det är samma individ. verdict: "samma" (minst 80), "mojlig" (40–79), "olik" (under 40).
reasons: 1–4 korta, konkreta skäl på svenska som fiskaren själv kan kontrollera i bilderna.
regions: upp till 3 områden som matchar (eller skiljer sig), som rutor i procent av bildens bredd och höjd (x,y = övre vänstra hörnet), i FRÅGANS första bild (query) och i kandidatens första bild (candidate), med en kort förklaring (note).
summary: en eller två meningar på svenska. photoAdvice: ett kort tips om hur bilderna kan bli bättre för igenkänning, eller tom sträng.`;
async function aiIdentify(c,p,myPh,cands){
  const key=claudeKey();if(!key)throw new Error('Lägg in din API-nyckel under Inställningar.');
  if(!navigator.onLine)throw new Error('Du är offline. AI-jämförelsen kräver nät.');
  const side=myPh[0]?.side||'';
  const content=[{type:'text',text:`FRÅGAN är en ny fångst: ${c.species||''}${c.weight!=null?', '+c.weight+' kg':''}${c.length!=null?', '+c.length+' cm':''}, ${p.water||''}, ${p.date||''}. Bilder:`}];
  for(const ph of myPh.slice(0,2)){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`Ny fångst, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}
  const ids=[];
  for(const [n,{i,st}] of cands.entries()){const label='K'+(n+1);ids.push([label,i.id]);
    content.push({type:'text',text:`KANDIDAT ${label}: "${i.name}", ${st.n} tidigare fångster${st.last?', senast '+st.last.d+(st.lastW!=null?', '+st.lastW+' kg':''):''}.${i.notes?' Kännetecken enligt fiskaren: '+i.notes:''} Bilder:`});
    for(const ph of indivPhotos(i.id,side).slice(0,2)){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`${label}, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}, ${ph.d||'okänt datum'}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}}
  return aiCall(content,ids);
}
async function aiCall(content,ids){
  content.push({type:'text',text:`Bedöm varje kandidat (${ids.map(x=>x[0]).join(', ')}) och svara enligt schemat. Ange kandidaten med dess etikett, t.ex. "K1".`});
  const {j,usd,tokens}=await aiRequest({system:AI_SYSTEM,content,schema:AI_SCHEMA,effort:'high',max:16000});
  const map=Object.fromEntries(ids);
  return {summary:j.summary,photoAdvice:j.photoAdvice,matches:(j.matches||[]).filter(m=>map[m.candidate]).map(m=>({...m,id:map[m.candidate],score:Math.max(0,Math.min(100,Math.round(m.score)))})),
    note:`Klart. Kostnad ungefär ${fmt(usd*11,1)} kr (${tokens.toLocaleString('sv')} tokens). Du bestämmer själv vilken fisk det är.`};
}
/* Ett anrop till Claude med strukturerat svar. Returnerar tolkat svar och ungefärlig kostnad i dollar. */
async function aiRequest({system,content,schema,effort,max}){
  const client=await anthropicClient(),Anthropic=anthropicMod;
  let r;
  try{
    r=await client.beta.messages.create({model:AI_MODEL,max_tokens:max,betas:['server-side-fallback-2026-07-01'],fallbacks:'default',
      output_config:{effort,format:{type:'json_schema',schema}},system,messages:[{role:'user',content}]});
  }catch(e){
    if(e instanceof Anthropic.AuthenticationError||e instanceof Anthropic.PermissionDeniedError)throw new Error('Anthropic godkände inte nyckeln. Kontrollera den under Inställningar.');
    if(e instanceof Anthropic.RateLimitError)throw new Error('För många anrop just nu, eller slut på krediter i ditt Anthropic-konto. Försök igen om en stund.');
    if(e instanceof Anthropic.APIConnectionError)throw new Error('Kunde inte nå Anthropic. Kontrollera nätet och försök igen.');
    if(e instanceof Anthropic.APIError)throw new Error('Anthropic svarade med ett fel: '+(e.message||e.status));
    throw e;
  }
  if(r.stop_reason==='refusal')throw new Error('Claude avböjde att göra jämförelsen.');
  /* Svaret följde inte schemat: det kan vara avklippt och ska inte användas. Inget nytt försök av sig självt, varje anrop kostar. */
  if(r.stop_reason==='schema_enforcement_failed')throw new Error('Claude gav inget användbart svar den här gången. Försöket kan ändå ha kostat lite. Försök igen.');
  const txt=(r.content||[]).filter(b=>b.type==='text').at(-1)?.text||'';
  let j;try{j=JSON.parse(txt)}catch{throw new Error('Kunde inte läsa svaret från Claude. Försök igen.')}
  const u=r.usage||{},usd=((u.input_tokens||0)+(u.cache_creation_input_tokens||0))*4e-6+(u.cache_read_input_tokens||0)*2e-7+(u.output_tokens||0)*2e-5;
  return {j,usd,tokens:(u.input_tokens||0)+(u.output_tokens||0)};
}

/* Vilken sida av fisken syns? Avgörs av Claude på en nedskalad bild, flera bilder per anrop. */
const SIDE_SCHEMA={type:'object',additionalProperties:false,required:['sides'],properties:{sides:{type:'array',items:{type:'object',additionalProperties:false,required:['image','side'],properties:{image:{type:'string'},side:{type:'string',enum:['V','H','okand']}}}}}};
const SIDE_SYSTEM=`Du avgör vilken sida av en fisk som syns på fångstbilder från sportfiske. Regel: ligger eller hålls fisken med ryggen uppåt och huvudet pekar åt vänster i bilden syns fiskens vänstra sida (V). Pekar huvudet åt höger syns högra sidan (H). Om fisken ligger med buken uppåt blir det omvänt. Om bilden inte visar en fisk från sidan, visar flera fiskar som går åt olika håll, eller om du är osäker: "okand". Svara för varje bild med dess etikett.`;
async function aiSides(ids){
  if(!claudeKey()||!navigator.onLine||!ids.length)return {map:{},usd:0};
  const content=[],labels=[];
  for(const [n,id] of ids.entries()){const b=await photoB64(id,768);if(!b)continue;const l='B'+(n+1);labels.push([l,id]);content.push({type:'text',text:l+':'});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}
  if(!labels.length)return {map:{},usd:0};
  content.push({type:'text',text:`Vilken sida syns på ${labels.map(x=>x[0]).join(', ')}?`});
  const {j,usd}=await aiRequest({system:SIDE_SYSTEM,content,schema:SIDE_SCHEMA,effort:'low',max:4000});
  const lm=Object.fromEntries(labels),map={};
  for(const x of j.sides||[])if(lm[x.image]&&(x.side==='V'||x.side==='H'))map[lm[x.image]]=x.side;
  return {map,usd};
}
/* Nya bilder i redigeringen får sida automatiskt om man har en nyckel. Man kan alltid ändra själv. */
async function autoSides(c,ids){
  if(!claudeKey()||!ids.length)return;
  try{const {map}=await aiSides(ids);if(!E||!E.p.catches.includes(c))return;let n=0;c.sides=c.sides||{};
    for(const id of ids)if(map[id]&&!c.sides[id]&&cPhotos(c).includes(id)){c.sides[id]=map[id];n++}
    if(n){collect();renderCatches();toast(n===1?`Sidan fastställdes: ${SIDE_LBL[map[ids.find(i=>map[i])]]}`:`Sidan fastställdes på ${n} bilder`)}}
  catch(e){console.warn('Sida kunde inte fastställas',e)}
}
/* Märk sida på alla sparade fiskbilder som saknar det */
const photosWithoutSide=()=>{const L=[];for(const p of passes)if(!p.sample)for(const c of p.catches||[])for(const id of cPhotos(c))if(!(c.sides||{})[id])L.push({p,c,id});return L};
async function fillSides(btn,st){
  const L=photosWithoutSide();if(!L.length)return;btn.disabled=true;let done=0,set=0,usd=0;
  try{for(let i=0;i<L.length;i+=10){const part=L.slice(i,i+10);st.textContent=`Tittar på bild ${i+1}–${Math.min(i+10,L.length)} av ${L.length}…`;
      const r=await aiSides(part.map(x=>x.id));usd+=r.usd;const touched=new Set();
      for(const x of part)if(r.map[x.id]){x.c.sides=x.c.sides||{};x.c.sides[x.id]=r.map[x.id];touched.add(x.p);set++}
      const now=new Date().toISOString();for(const p of touched){p.updatedAt=now;await put('passes',p)}done+=part.length}
    st.textContent=`Klart. ${set} av ${done} bilder fick en sida, resten var osäkra. Kostnad ungefär ${fmt(usd*11,1)} kr.`;}
  catch(e){st.innerHTML=`<span class="err">${esc(e.message)}</span>`}
  refresh();autoSync();btn.disabled=false;
}

/* Leta efter samma individ bland andra fångster: individens bilder är FRÅGAN, fångsterna kandidater */
function recapCandidates(i){
  const sp=baseName(i.species||'').toLowerCase(),st=indivStats(i.id),L=[];
  for(const p of passes)if(!p.pbOnly&&normS(p.water)===normS(i.water))for(const c of p.catches||[])if(!c.indiv&&cPhotos(c).length&&baseName(c.species||'').toLowerCase()===sp&&!(c.count>1)){
    const wd=c.weight!=null&&st.lastW!=null?Math.abs(c.weight-st.lastW)/Math.max(st.lastW,.1):.5;
    L.push({p,c,d:catchDate(c,p),score:Math.min(wd,1.5)})}
  return L.sort((a,b)=>a.score-b.score||b.d.localeCompare(a.d));
}
async function aiFindRecaptures(i,batch){
  if(!claudeKey())throw new Error('Lägg in din API-nyckel under Inställningar.');
  if(!navigator.onLine)throw new Error('Du är offline. AI-jämförelsen kräver nät.');
  const st=indivStats(i.id),ref=indivPhotos(i.id).slice(0,3);
  const content=[{type:'text',text:`FRÅGAN är en känd individ: "${i.name}", ${i.species||''}, ${i.water||''}, ${st.n} fångster${st.lastW!=null?', senast '+st.lastW+' kg':''}.${i.notes?' Kännetecken enligt fiskaren: '+i.notes:''} Bilder:`}];
  for(const ph of ref){const b=await photoB64(ph.id);if(b){content.push({type:'text',text:`${i.name}, ${ph.side?SIDE_LBL[ph.side].toLowerCase()+' sida':'okänd sida'}, ${ph.d||'okänt datum'}:`});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}}
  const ids=[];
  for(const [n,x] of batch.entries()){const label='K'+(n+1);ids.push([label,x.c.id]);
    content.push({type:'text',text:`KANDIDAT ${label}: fångst ${x.d}, ${x.p.water||''}${x.c.weight!=null?', '+x.c.weight+' kg':''}${x.c.length!=null?', '+x.c.length+' cm':''}. Bild:`});
    const ph=cPhotos(x.c)[0],b=await photoB64(ph);if(b)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})}
  return aiCall(content,ids);
}

/* Flytta alla fångster från individen from till to, ta med kännetecknen och ta bort from */
async function mergeIndiv(from,to){const i=indivs.find(x=>x.id===from),tgt=indivs.find(x=>x.id===to);if(!tgt)return;const now=new Date().toISOString();
  for(const p of passes)if((p.catches||[]).some(c=>c.indiv===from)){for(const c of p.catches)if(c.indiv===from)c.indiv=to;p.updatedAt=now;await put('passes',p)}
  const ox=i&&i.others||[],nt=i&&i.notes&&!(tgt.notes||'').includes(i.notes);
  if(ox.length)tgt.others=[...(tgt.others||[]),...ox.map(c=>({...c,indiv:to}))];
  if(nt)tgt.notes=[tgt.notes,i.notes].filter(Boolean).join('\n');
  const tg=i&&i.target&&!tgt.target;if(tg)tgt.target=i.target;
  if(ox.length||nt||tg)await saveRec(tgt);
  const t={id:from,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==from).concat(t)}

/* ---------- fliken Individer ---------- */
const tgtChip=i=>{const t=targetInfo(i);return t?`<span class="tgt${t.done?' ok':''}">🎯 Target Fish${t.done?' ✓ fångad':''}</span>`:''};
function renderIndivs(){
  const el=$('#indivList');
  const ws=[...new Set(indivs.map(i=>i.water).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv')),sps=[...new Set(indivs.map(i=>i.species).filter(Boolean))].sort();
  $('#iwater').innerHTML=opts(ws,ui.iWater||'','Alla vattendrag');$('#ispecies').innerHTML=opts(sps,ui.iSpecies||'','Alla arter');$('#isort').value=ui.iSort||'recent';$('#ishow').value=ui.iShow||'';
  const SHOW={target:i=>!!i.target,own:i=>targetOwn(i.id).length>0,not:i=>!targetOwn(i.id).length}[ui.iShow];
  const L=indivs.filter(i=>(!ui.iWater||i.water===ui.iWater)&&(!ui.iSpecies||i.species===ui.iSpecies)&&(!SHOW||SHOW(i))).map(i=>({i,st:indivStats(i.id)}));
  const srt={recent:(a,b)=>(b.st.last?.d||'').localeCompare(a.st.last?.d||''),most:(a,b)=>b.st.n-a.st.n,big:(a,b)=>(b.st.big?.c.weight||0)-(a.st.big?.c.weight||0),name:(a,b)=>a.i.name.localeCompare(b.i.name,'sv')}[ui.iSort||'recent'];
  L.sort(srt);
  const recaps=L.reduce((t,x)=>t+Math.max(0,x.st.n-1),0),top=[...L].sort((a,b)=>b.st.n-a.st.n)[0];
  el.innerHTML=`<div class="kpis" style="margin:14px 0"><div class="kpi"><b>${L.length}</b><span>individer</span></div><div class="kpi"><b>${recaps}</b><span>återfångster</span></div>${top&&top.st.n>1?`<div class="kpi"><b>${top.st.n}×</b><span>${esc(top.i.name)}</span></div>`:''}</div>
   ${L.length?`<div class="igrid">${L.map(({i,st})=>{const ph=indivCover(i.id);return `<button type="button" class="icard" data-iv="${esc(i.id)}">${photoTile(ph&&{...ph,side:''},'',ph&&indivCrop(i,ph.id))}<span class="icb"><b>${esc(i.name)}</b>${tgtChip(i)}<span class="sub">${esc(i.species||'')} · ${esc(i.water||'')}</span><span>${st.n?st.n+(st.n===1?' fångst':' fångster'):'Inga fångster än'}${st.nExt?` (${st.nExt} av andra)`:''}${st.lastW!=null?' · '+fmt(st.lastW,3)+' kg':''}</span>${st.last?`<span class="sub">Senast ${esc(st.last.d)}</span>`:''}</span></button>`}).join('')}</div>`
   :indivs.length?'<div class="empty">Inga individer passar filtret.</div>'
   :`<div class="empty">Inga individer än. Tryck <b>+ Ny individ</b> för att lägga upp en fisk du känner till, även om du inte har fångat den själv. När du registrerar en fisk trycker du <b>Koppla till individ…</b> och ger den ett namn. Fångar du den igen kopplar du den nya fångsten till samma individ, så får du tillväxtkurva och historik.${claudeKey()?'':' Har du ett konto hos Anthropic kan du också låta AI jämföra fjällmönstren, se Inställningar.'}</div>`}`;
  hydrateImgs(el);
  el.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>openIndView(b.dataset.iv));
  $('#iFind').onclick=()=>openRecapSearch();$('#iNew').onclick=()=>openNewIndiv();
  $('#ishow').onchange=e=>{ui.iShow=e.target.value;renderIndivs()};
  $('#iwater').onchange=e=>{ui.iWater=e.target.value;renderIndivs()};$('#ispecies').onchange=e=>{ui.iSpecies=e.target.value;renderIndivs()};$('#isort').onchange=e=>{ui.iSort=e.target.value;renderIndivs()};
}
/* Individens historia: tillväxtdiagram med uppmätta prickar och en streckad, tydligt märkt gissning till idag.
   Gissningen fortsätter från senaste mätningen med lutningen från en rät linje (minsta kvadrat) genom alla mätningar. Visas bara när mätningarna
   spänner över minst ett halvår och den senaste är 30 dagar–3 år gammal. */
const IV_MON=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
const ivDay=d=>{const x=new Date(d+'T12:00:00');return x.getDate()+' '+IV_MON[x.getMonth()]+' '+x.getFullYear()};
function ivGap(a,b){const A=new Date(a+'T12:00:00'),B=new Date(b+'T12:00:00');let m=(B.getFullYear()-A.getFullYear())*12+B.getMonth()-A.getMonth();if(B.getDate()<A.getDate())m--;
  if(m<1){const n=Math.round((B-A)/864e5);return n+(n===1?' dag':' dagar')}const y=Math.floor(m/12),mm=m%12;
  return [y?y+' år':'',mm?mm+(mm===1?' månad':' månader'):''].filter(Boolean).join(' och ')}
function growthEst(L,key){const P=L.filter(x=>x.d&&x.c[key]!=null);if(P.length<2)return null;const a=P[0],b=P[P.length-1],ms=31557600000;
  const ta=new Date(a.d+'T12:00:00').getTime(),tb=new Date(b.d+'T12:00:00').getTime(),tn=new Date(todayStr()+'T12:00:00').getTime();
  if((tb-ta)/ms<.5)return null;const age=(tn-tb)/864e5;if(age<30||age>3*365.25)return null;
  const T=P.map(x=>new Date(x.d+'T12:00:00').getTime()/ms),V=P.map(x=>x.c[key]),mt=T.reduce((s,t)=>s+t,0)/T.length,mv=V.reduce((s,v)=>s+v,0)/V.length;
  const rate=T.reduce((s,t,i)=>s+(t-mt)*(V[i]-mv),0)/T.reduce((s,t)=>s+(t-mt)**2,0);return {v:b.c[key]+rate*(tn-tb)/ms,rate,t:tn,tb,vb:b.c[key],line:P.length>2?t=>mv+rate*(t/ms-mt):null}}
function growthSvg(L,key,unit){
  const pts=L.map((x,n)=>({t:new Date(x.d+'T12:00:00').getTime(),v:x.c[key],d:x.d,n:n+1,by:x.ext?extBy(x.c):''})).filter(p=>p.d&&p.v!=null);if(pts.length<2)return '';
  const E=growthEst(L,key),dec=key==='weight'?3:0;
  const W=640,H=270,ml=52,mr=E?100:30,mt=30,mb=34,t0=pts[0].t,tN=pts[pts.length-1].t,t1=E?E.t:tN;
  let lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v),E?E.v:-Infinity);if(E)lo=Math.min(lo,E.v);if(E&&E.line){lo=Math.min(lo,E.line(t0),E.line(tN));hi=Math.max(hi,E.line(t0),E.line(tN))}const pad=Math.max((hi-lo)*.2,hi*.03,.2);lo-=pad;hi+=pad;
  const X=t=>ml+26+(t-t0)/Math.max(1,t1-t0)*(W-ml-mr-52),Y=v=>mt+(1-(v-lo)/(hi-lo))*(H-mt-mb),col=`var(--${key==='weight'?'fly':'lake2'})`;
  let g='';const y0=new Date(t0).getFullYear(),y1=new Date(t1).getFullYear(),step=Math.max(1,Math.ceil((y1-y0)/7));
  for(let y=y0+1;y<=y1;y++){const x=X(new Date(y,0,1).getTime());g+=`<line x1="${x}" x2="${x}" y1="${mt}" y2="${H-mb}" stroke="var(--line)" opacity=".6"/>`;if((y-y0)%step===0&&(y-y0>1||y1-y0<3))g+=`<text x="${x}" y="${H-12}" text-anchor="middle" class="gax">${y}</text>`}
  g+=`<text x="${X(t0)}" y="${H-12}" text-anchor="middle" class="gax">${y1>y0?y0:fmtDay(pts[0].d)}</text>`;
  g+=[lo+pad,(lo+hi)/2,hi-pad].map(v=>`<text x="${ml-6}" y="${Y(v)+5}" text-anchor="end" class="gax">${fmt(v,key==='weight'?1:0)}</text><line x1="${ml}" x2="${W-mr+20}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="2 4"/>`).join('');
  if(E&&E.line)g+=`<line x1="${X(t0)}" y1="${Y(E.line(t0))}" x2="${X(tN)}" y2="${Y(E.line(tN))}" class="ivreg"/>`;
  for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],yrs=(b.t-a.t)/31557600000,dv=b.v-a.v;
    g+=`<line x1="${X(a.t)}" y1="${Y(a.v)}" x2="${X(b.t)}" y2="${Y(b.v)}" stroke="${col}" stroke-width="2.5"/>`;
    /* Texten under linjen bara om den får plats mellan prickarna, annars utan "per år" */
    const d0=`${dv>=0?'+':''}${fmt(dv,key==='weight'?1:0)} ${unit}`,d1=yrs>=1?`${d0} · ${dv>=0?'+':''}${fmt(dv/yrs,1)}/år`:d0,fits=t=>X(b.t)-X(a.t)>t.length*7.6+30,dt=fits(d1)?d1:fits(d0)?d0:'';
    if(dt)g+=`<text x="${(X(a.t)+X(b.t))/2}" y="${(Y(a.v)+Y(b.v))/2+34}" text-anchor="middle" class="ivseg">${dt}</text>`}
  if(E){g+=`<line x1="${X(E.tb)}" y1="${Y(E.vb)}" x2="${X(E.t)}" y2="${Y(E.v)}" class="ivtrend"/><line x1="${X(E.t)}" x2="${X(E.t)}" y1="${mt}" y2="${H-mb}" stroke="var(--mute)" stroke-dasharray="2 3" opacity=".6"/>
    <circle cx="${X(E.t)}" cy="${Y(E.v)}" r="9" class="ivestc"><title>Gissning, inte uppmätt</title></circle><text x="${X(E.t)+14}" y="${Y(E.v)+30}" class="ivest">≈${fmt(E.v,key==='weight'?1:0)} ${unit}</text><text x="${X(E.t)+14}" y="${Y(E.v)+48}" class="ivestl">idag, gissning</text>`}
  g+=pts.map(p=>`<g><circle cx="${X(p.t)}" cy="${Y(p.v)}" r="13" fill="${p.by?'var(--reed)':col}"${p.by?' class="ivext"':''}><title>${esc(p.d)}: ${fmt(p.v,dec)} ${unit}${p.by?', '+esc(p.by):''}</title></circle><text x="${X(p.t)}" y="${Y(p.v)+5}" text-anchor="middle" class="ivnum">${p.n}</text><text x="${X(p.t)}" y="${Y(p.v)-19}" text-anchor="${p.t===tN&&!E?'end':p.t===t0?'start':'middle'}" class="ivval">${fmt(p.v,key==='weight'?1:0)} ${unit}</text></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="gsvg" role="img" aria-label="${key==='weight'?'Vikt':'Längd'} över tid">${g}</svg>`;
}
/* Var fångsten togs: betets/fiskens position, annars swimmets, annars passets eller vattnets */
function ivPos(x){const c=x.c,p=x.p;if(c.pos&&c.pos.lat!=null)return {lat:+c.pos.lat,lon:+c.pos.lon,exact:true};
  const sp=spotOf(p,c),sw=sp?findSwim(p.water,sp):null;if(sw&&sw.lat!=null)return {lat:+sw.lat,lon:+sw.lon};
  if(p.lat!=null&&p.lon!=null)return {lat:+p.lat,lon:+p.lon};try{return waterPos(p.water)||null}catch{return null}}
function ivCount(L,f){const m=new Map();for(const x of L){const k=f(x);if(k)m.set(k,(m.get(k)||0)+1)}return [...m].sort((a,b)=>b[1]-a[1])}
function openIndView(id){
  const d=$('#indView');let i=indivs.find(x=>x.id===id);if(!i)return;
  const RS={limit:10,res:null,done:0,note:''},VS={side:null,key:null};let ivMap=null;
  d.addEventListener('close',()=>{if(ivMap){rmMap(ivMap);ivMap=null}},{once:true});
  const draw=()=>{i=indivs.find(x=>x.id===id)||i;const st=indivStats(id),L=st.L;if(ivMap){rmMap(ivMap);ivMap=null}
    const span=st.first&&st.last&&st.first!==st.last?Math.round((new Date(st.last.d)-new Date(st.first.d))/864e5):0;
    const byS={V:[],H:[],'':[]};for(const ph of indivPhotos(id))byS[ph.side].push(ph);
    /* Sida: den användaren valt, annars den med flest bilder */
    const cov=i.cover&&indivPhotos(id).find(x=>x.id===i.cover);
    const hasV=byS.V.length>0,hasH=byS.H.length>0,side=VS.side&&(VS.side==='V'?hasV:hasH)?VS.side:cov&&cov.side?cov.side:hasH&&byS.H.length>byS.V.length?'H':hasV?'V':hasH?'H':'';
    const phOn=(x,sd)=>cPhotos(x.c).find(ph=>((x.c.sides||{})[ph]||'')===sd),anyPh=x=>cPhotos(x.c)[0];
    const covX=cov&&(!side||cov.side===side)?L.find(x=>cPhotos(x.c).includes(cov.id)):null;
    const heroX=covX||[...L].reverse().find(x=>side?phOn(x,side):anyPh(x)),hero=covX?cov.id:heroX&&(side?phOn(heroX,side):anyPh(heroX));
    const wN=L.filter(x=>x.d&&x.c.weight!=null).length,lN=L.filter(x=>x.d&&x.c.length!=null).length,noD=L.some(x=>!x.d),tg=targetInfo(i);
    const key=VS.key==='length'&&lN>=2||wN<2&&lN>=2?'length':'weight',unit=key==='weight'?'kg':'cm',gs=growthSvg(L,key,unit),est=gs&&growthEst(L,key);
    /* Felskriven vikt eller längd (samma regler som i passformuläret). Gram kan rättas med ett tryck. */
    const odd=L.map((x,k)=>({x,n:k+1,m:weightWarn(x.c.species,x.c.weight,x.c.length),fix:gramFix(x.c.weight)})).filter(o=>o.m&&(o.fix||o.x.c.length>=250));
    const pos=L.map(ivPos),hasPos=pos.some(Boolean);
    const tod=(x,i)=>{if(!x.d||!x.c.time||!pos[i])return null;const [h,m]=x.c.time.split(':').map(Number);if(isNaN(h))return null;const r=todAt(h*60+(m||0),sunDay(x.d,pos[i].lat,pos[i].lon));return r==null?null:TOD[r].toLowerCase()};
    const pat=[['Swim',ivCount(L,x=>spotOf(x.p,x.c))],['Bete',ivCount(L,x=>x.c.bait&&x.c.bait.trim())],['Månad',ivCount(L,x=>x.d&&IV_MON[+x.d.slice(5,7)-1])],['Tid på dygnet',ivCount(L.map((x,k)=>({x,k})),o=>tod(o.x,o.k))]].filter(r=>r[1].length);
    $('#ivBody').innerHTML=`<div class="ivhead"><h2 id="ivTitle" tabindex="-1" autofocus>${esc(i.name)}</h2><div class="row"><button type="button" class="btn small${i.target?' on':''}" id="ivTarget" aria-pressed="${!!i.target}" title="En fisk du vill fånga. Visas bland dina mål på Idag.">🎯 Target Fish</button><button type="button" class="btn small" id="ivCard">Dela som bild</button><button type="button" class="btn small" id="ivEdit">Ändra</button></div></div>
      <p class="sub" style="margin:0 0 12px">${esc(i.species||'')} · ${esc(i.water||'')}${st.first?` · första gången ${esc(ivDay(st.first.d))}`:''}</p>
      ${tg?`<p class="ivtg${tg.done?' ok':''}">🎯 <b>${tg.done?`Target Fish fångad ${esc(ivDay(tg.x.d))}!`:'Target Fish.'}</b> ${tg.done?'Grattis!':tg.again?`Målet är att fånga den igen, från ${esc(ivDay(i.target.at))}.`:'Du har inte fångat den än.'} ${tg.done?'':'När du gör det: välj den under <b>Koppla till individ…</b> på fångsten, så nås målet.'}</p>`:''}
      ${hero?`<div class="ivhero">${photoTile({id:hero,side:side&&(heroX.c.sides||{})[hero]?side:''},'',indivCrop(i,hero))}${heroX.d?`<span class="ivhy">${heroX.d.slice(0,4)}</span>`:''}</div>`:''}
      ${L.length>1&&L.some(anyPh)?`<h3 class="wsub">${side?'Samma sida genom åren':'Bilderna genom åren'}</h3>
        ${hasV&&hasH?`<div class="seg ivseg2"><button type="button" data-ivside="V" aria-pressed="${side==='V'}">Vänster sida</button><button type="button" data-ivside="H" aria-pressed="${side==='H'}">Höger sida</button></div>`:''}
        <div class="ivstrip">${L.map(x=>{const ph=side?phOn(x,side):anyPh(x);return `<figure>${ph?photoTile({id:ph,side:''}):`<span class="iph none">${side?'Ingen bild från den sidan':'Ingen bild'}</span>`}<figcaption><b>${esc(x.d.slice(0,4)||'Okänt år')}</b> ${x.c.weight!=null?fmt(x.c.weight,3)+' kg':x.c.length!=null?fmt(x.c.length)+' cm':''}</figcaption></figure>`}).join('')}</div>`:''}
      <div class="kpis" style="margin-top:14px"><div class="kpi"><b>${st.n}</b><span>${st.n===1?'fångst':'fångster'}${st.nExt?`, varav ${st.nExt} av andra`:''}</span></div>${st.big?`<div class="kpi"><b>${fmt(st.big.c.weight,3)} kg</b><span>tyngst, ${esc(st.big.d||'okänt datum')}</span></div>`:''}${st.perYear!=null?`<div class="kpi"><b>${st.perYear>=0?'+':''}${fmt(st.perYear,2)} kg</b><span>per år</span></div>`:''}${span?`<div class="kpi"><b>${span>730?fmt(span/365.25,1)+' år':span+' d'}</b><span>mellan första och senaste</span></div>`:''}</div>
      ${i.notes?`<p class="ivnotes"><b>Kännetecken:</b> ${esc(i.notes)}</p>`:''}
      <h3 class="wsub">Tillväxt</h3>
      ${gs?`${wN>=2&&lN>=2?`<div class="seg ivseg2"><button type="button" data-ivkey="weight" aria-pressed="${key==='weight'}">Vikt</button><button type="button" data-ivkey="length" aria-pressed="${key==='length'}">Längd</button></div>`:''}
        ${odd.map(({x,n,m,fix})=>`<div class="wwarn"><span>⚠️ Fångst ${n}: ${esc(m)} Kurvan blir missvisande tills det är rättat.</span>${fix?`<button type="button" class="btn small" data-ivfix="${esc(x.c.id)}">Ändra till ${fmt(fix.w,3)} kg</button>`:''}</div>`).join('')}
        ${est?`<p class="ivestbox">Uppskattad ${key==='weight'?'vikt':'längd'} idag: <b>≈${fmt(est.v,key==='weight'?1:0)} ${unit}</b> <span class="sub">gissning utifrån trendlinjen, inte uppmätt</span></p>`:''}
        ${gs}<p class="sub">Hel linje och fyllda prickar: uppmätt vid fångsterna, siffran är fångsten nedanför.${L.some(x=>x.ext&&x.c[key]!=null)?' Gröna prickar är andra fiskares fångster.':''}${est?` <b>Streckad linje och ihålig ring: gissning.</b> Den fortsätter från senaste mätningen med lutningen från en rak linje genom alla mätningar (${est.rate>=0?'+':''}${fmt(est.rate,key==='weight'?2:1)} ${unit} per år${est.line?', den blå prickade linjen':''}). Den tar inte hänsyn till säsong (vikten skiftar över året) och blir osäkrare ju längre sedan senaste fångsten.`:''}</p>`
        :'<p class="sub">Tillväxtkurvan visas när fisken är vägd eller mätt vid minst två fångster.</p>'}
      <div class="ivfh"><h3 class="wsub">Fångster</h3><button type="button" class="btn small" id="ivExt">+ Annan fiskares fångst</button></div>
      <ol class="ivtl">${L.map((x,n)=>{const bef=x.d?L.slice(0,n).filter(y=>y.d).reverse():[],pw=bef.find(y=>y.c.weight!=null),pl=bef.find(y=>y.c.length!=null);
        const dw=pw&&x.c.weight!=null?x.c.weight-pw.c.weight:null,dl=pl&&x.c.length!=null?x.c.length-pl.c.length:null,sp=spotOf(x.p,x.c),tags=cTags(x.c);
        return `<li${x.ext?' class="ivx"':''}><span class="ivdot">${n+1}</span><div class="ivcard" data-ivp="${esc(x.p.id)}">
          <div class="ivtop"><b>${x.d?esc(ivDay(x.d)):'Okänt datum'}</b>${x.c.time?` <span class="sub">kl ${esc(x.c.time)}</span>`:''}${!x.d?'':`<span class="ivbadge${bef.length?'':' first'}">${bef.length?'Återfångad efter '+ivGap(bef[0].d,x.d):noD?'Första med datum':'Första fångsten'}</span>`}</div>
          <div class="sub">${esc(x.p.water||'')}${sp?' · '+esc(sp):''}${x.ext||x.c.angler?' · fångad av '+esc(extBy(x.c)):''}</div>
          <div class="ivvals">${x.c.weight!=null?`<span><b>${fmt(x.c.weight,3)} kg</b>${dw!=null?` <i class="${dw>=0?'up':'down'}">${dw>=0?'+':''}${fmt(dw,3)}</i>`:''}</span>`:''}${x.c.length!=null?`<span><b>${fmt(x.c.length)} cm</b>${dl!=null?` <i class="${dl>=0?'up':'down'}">${dl>=0?'+':''}${fmt(dl)}</i>`:''}</span>`:''}${x.c.girth!=null?`<span><b>${fmt(x.c.girth)} cm</b> omkrets</span>`:''}${x.c.weight==null&&x.c.length==null?'<span class="sub">Inte vägd eller mätt</span>':''}</div>
          ${x.c.bait||x.c.rig?`<div class="ivmeta">${x.c.bait?`<span>🎣 ${esc(x.c.bait)}</span>`:''}${x.c.rig?`<span>${esc(x.c.rig)}</span>`:''}</div>`:''}
          ${tags.length?`<div class="ctags">${tags.map(t=>`<span class="ctag">${esc(t)}</span>`).join('')}</div>`:''}
          ${cPhotos(x.c).length?`<div class="iphs">${cPhotos(x.c).map(ph=>photoTile({id:ph,side:(x.c.sides||{})[ph]||''})).join('')}</div>`:''}
          ${x.ext?`${x.c.notes?`<p class="ivxn">${esc(x.c.notes)}</p>`:''}<button type="button" class="ivlink" data-ivxed="${esc(x.c.id)}">Ändra fångsten ›</button>`:`<button type="button" class="ivlink" data-ivopen="${esc(x.p.id)}">Öppna passet ›</button>`}</div></li>`}).join('')}</ol>
      ${hasPos?`<h3 class="wsub">Var den fångats</h3><div id="ivMap" class="ivmap"></div><p class="sub">Nålen sitter där betet låg om du satt ut det på kartan, annars på swimmets position, passets eller vattnets. Siffrorna är fångsterna ovanför.${pos.some(p=>!p)?` ${pos.filter(p=>!p).length} fångst${pos.filter(p=>!p).length===1?'':'er'} saknar position.`:''}</p>`:''}
      ${pat.length&&L.length>1?`<h3 class="wsub">Så har ${esc(i.name)} fångats</h3><div class="ivpat">${pat.map(([h,r])=>`<div><h4>${h}</h4>${r.map(([k,v])=>`<div class="ivprow"><span>${esc(k)}</span><b>${v}</b></div>`).join('')}</div>`).join('')}</div>
        <p class="sub">Räknat på fångsterna av just den här fisken.${L.length<6?' Med så få fångster är det en sammanställning, inte statistik.':''}</p>`:''}
      ${(()=>{const rc=recapCandidates(i);if(!rc.length)return `<h3 class="wsub">Hitta fler fångster av ${esc(i.name)}</h3><p class="sub">Det finns inga andra ${esc((i.species||'fiskar').toLowerCase())} med bild i ${esc(i.water||'samma vatten')} som inte redan är kopplade till en individ.</p>`;
        const aiOn=claudeKey()&&indivPhotos(id).length,res=RS.res,shown=RS.res?rc.filter(x=>RS.res[x.c.id]).sort((a,b)=>RS.res[b.c.id].score-RS.res[a.c.id].score):rc.slice(0,RS.limit);
        return `<h3 class="wsub">Hitta fler fångster av ${esc(i.name)}</h3>
        <div class="row" style="margin:0 0 8px"><button type="button" class="btn" id="ivFj">Sök med fjällmatchning</button></div>
        <p class="sub" style="margin:0 0 8px">${rc.length} ${rc.length===1?'fångst':'fångster'} av samma art med bild i ${esc(i.water||'samma vatten')} är inte kopplade till någon individ.${aiOn?'':(claudeKey()?' Lägg till en bild på individen för att kunna söka med AI.':' Med en egen Anthropic-nyckel (Inställningar) kan AI leta åt dig.')}</p>
        ${aiOn?`<div class="aibox"><div class="row"><button type="button" class="btn" id="ivAI">🔍 Sök med AI${RS.done?' bland '+Math.min(8,rc.length-RS.done)+' till':' bland de '+Math.min(8,rc.length)+' troligaste'}</button>${RS.res?'<button type="button" class="btn ghost" id="ivAIclr">Visa alla</button>':''}</div><span class="sub" id="ivAiSt">${esc(RS.note||'Claude jämför individens bilder med fångsterna, 8 åt gången. Debiteras ditt Anthropic-konto.')}</span></div>`:''}
        <div class="icands">${shown.map(x=>{const m=res&&res[x.c.id];return `<div class="icand">${photoTile({id:cPhotos(x.c)[0],side:(x.c.sides||{})[cPhotos(x.c)[0]]||''})}<div class="icinfo"><b>${esc(x.d)}</b> <span class="sub">· ${esc(x.p.water||'')}${x.p.spot?' · '+esc(x.p.spot):''}</span><br><span class="sub">${x.c.weight!=null?fmt(x.c.weight,3)+' kg':'ej vägd'}${x.c.length!=null?', '+fmt(x.c.length)+' cm':''}${x.c.bait?' · '+esc(x.c.bait):''}</span>
          ${m?`<div class="aires ${m.verdict}"><b>${m.score} %</b> ${{samma:'troligen samma fisk',mojlig:'möjlig',olik:'troligen inte samma'}[m.verdict]||''}${m.reasons&&m.reasons.length?`<ul>${m.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}</div>`:''}</div>
          <div class="icbtns">${indivPhotos(id).length?`<button type="button" class="btn small" data-rcmp="${esc(x.c.id)}">Jämför</button>`:''}<button type="button" class="btn small primary" data-rlink="${esc(x.c.id)}">Koppla</button></div></div>`}).join('')}</div>
        ${!RS.res&&rc.length>RS.limit?`<button type="button" class="btn small" id="ivMore">Visa fler (${rc.length-RS.limit})</button>`:''}`})()}
      <div class="row wbtns"><button type="button" class="btn" id="ivMerge">Slå ihop med…</button><button type="button" class="btn" id="ivDel">Ta bort individ</button><button type="button" class="btn primary" id="ivClose">Stäng</button></div>`;
    hydrateImgs($('#ivBody'));
    $('#ivClose').onclick=()=>d.close();
    /* Tryck på en bild: alla individens bilder i stort format, i samma ordning som på sidan */
    const allPh=['V','H',''].flatMap(s=>byS[s]),phOf=new Map(allPh.map(ph=>[ph.id,ph]));
    $('#ivBody').querySelectorAll('.ivhero img[data-photo],.ivstrip img[data-photo],.ivtl .iphs img[data-photo]').forEach(im=>{im.style.cursor='zoom-in';im.onclick=()=>openPhotoBox(allPh.map(x=>x.id),Math.max(0,allPh.findIndex(x=>x.id===im.dataset.photo)),{parent:d,noRot:true,cover:{ok:pid=>phOf.has(pid),get:()=>indivCover(id)?.id,set:async pid=>{if(pid!==i.cover)delete i.coverCrop;if(pid)i.cover=pid;else delete i.cover;await saveRec(i);draw()},crop:()=>i.coverCrop,setCrop:async(pid,c)=>{i.cover=pid;i.coverCrop=c;await saveRec(i);draw()}},
      cap:pid=>{const ph=phOf.get(pid);return ph?[ph.d,ph.w!=null?fmt(ph.w,3)+' kg':'',ph.side?SIDE_LBL[ph.side]+' sida':'',ph.by?'fångad av '+ph.by:''].filter(Boolean).join(' · '):''}})});
    $('#ivBody').querySelectorAll('[data-ivfix]').forEach(b=>b.onclick=async()=>{const x=indivCatches(id).find(q=>q.c.id===b.dataset.ivfix),f=x&&gramFix(x.c.weight);if(!f)return;x.c.weight=f.w;
      if(x.ext)await saveExt(id,x.c);else{x.p.updatedAt=new Date().toISOString();await put('passes',x.p);refresh();autoSync()}toast(`Vikten ändrades till ${fmt(f.w,3)} kg`);exDone()});
    const exDone=()=>{draw();if(ui.tab==='indiv')renderIndivs()};
    $('#ivExt').onclick=()=>openExtCatch(id,null,exDone);
    $('#ivBody').querySelectorAll('[data-ivxed]').forEach(b=>b.onclick=()=>openExtCatch(id,b.dataset.ivxed,exDone));
    $('#ivCard').onclick=()=>openIndivCard(id);
    $('#ivTarget').onclick=async()=>{if(i.target)delete i.target;else i.target=newTarget(id);await saveRec(i);toast(i.target?`${i.name} är nu en Target Fish och syns bland målen på Idag`:`${i.name} är inte längre en Target Fish`);draw();if(ui.tab==='indiv')renderIndivs();if(ui.tab==='idag')renderIdag()};
    const findC=cid=>recapCandidates(i).find(x=>x.c.id===cid);
    if($('#ivMore'))$('#ivMore').onclick=()=>{RS.limit+=20;draw()};
    if($('#ivFj'))$('#ivFj').onclick=()=>{d.close();openRecapSearch(i.water,i.species)};
    if($('#ivAIclr'))$('#ivAIclr').onclick=()=>{RS.res=null;draw()};
    $('#ivBody').querySelectorAll('[data-rcmp]').forEach(b=>b.onclick=()=>{const x=findC(b.dataset.rcmp);if(!x)return;const m=RS.res&&RS.res[x.c.id];
      openCompare(indivPhotos(id),cPhotos(x.c).map(ph=>({id:ph,side:(x.c.sides||{})[ph]||'',d:x.d,w:x.c.weight})),{title:x.d,leftLbl:i.name,regions:m&&m.regions,onPick:()=>link(x)})});
    const link=async x=>{x.c.indiv=id;x.p.updatedAt=new Date().toISOString();await put('passes',x.p);refresh();autoSync();if(RS.res)delete RS.res[x.c.id];toast(`Fångsten ${x.d} kopplades till ${i.name}`);draw();if(ui.tab==='indiv')renderIndivs();if(ui.tab==='pass')renderList()};
    $('#ivBody').querySelectorAll('[data-rlink]').forEach(b=>b.onclick=()=>{const x=findC(b.dataset.rlink);if(x)link(x)});
    if($('#ivAI'))$('#ivAI').onclick=async()=>{const rc=recapCandidates(i),batch=rc.slice(RS.done,RS.done+8);if(!batch.length){RS.done=0;return draw()}
      $('#ivAI').disabled=true;$('#ivAiSt').textContent=`Claude jämför ${batch.length} fångster, det kan ta en halv minut…`;
      try{const r=await aiFindRecaptures(i,batch);RS.res=RS.res||{};for(const m of r.matches)RS.res[m.id]=m;RS.done+=batch.length;if(RS.done>=rc.length)RS.done=0;
        const hits=r.matches.filter(m=>m.verdict!=='olik').length;RS.note=(hits?`${hits} ${hits===1?'möjlig träff':'möjliga träffar'}. `:'Inga troliga träffar bland dessa. ')+r.note;draw();$('#ivAI')?.scrollIntoView({block:'start'})}
      catch(e){$('#ivAI').disabled=false;$('#ivAiSt').innerHTML=`<span class="err">${esc(e.message)}</span>`}};
    $('#ivBody').querySelectorAll('[data-ivopen]').forEach(r=>r.onclick=()=>{d.close();openView(r.dataset.ivopen)});
    $('#ivBody').querySelectorAll('[data-ivside]').forEach(b=>b.onclick=()=>{VS.side=b.dataset.ivside;draw()});
    $('#ivBody').querySelectorAll('[data-ivkey]').forEach(b=>b.onclick=()=>{VS.key=b.dataset.ivkey;draw()});
    if(hasPos&&window.L&&$('#ivMap'))setTimeout(()=>{const el=$('#ivMap');if(!el||!d.open)return;const LF=window.L;ivMap=LF.map(el,{scrollWheelZoom:false});addBase(ivMap);
      const grp=new Map();pos.forEach((p,k)=>{if(!p)return;const g=p.lat.toFixed(5)+'|'+p.lon.toFixed(5);if(!grp.has(g))grp.set(g,{p,n:[]});grp.get(g).n.push(k+1)});
      const ll=[];for(const {p,n} of grp.values()){ll.push([p.lat,p.lon]);LF.marker([p.lat,p.lon],{icon:LF.divIcon({className:'ivpin',html:`<span${n.every(k=>L[k-1].ext)?' class="x"':''}>${n.join(',')}</span>`,iconSize:[30,30],iconAnchor:[15,30]})}).addTo(ivMap).bindTooltip(n.map(k=>`${k}: ${esc(L[k-1].d||'okänt datum')}${spotOf(L[k-1].p,L[k-1].c)?' · '+esc(spotOf(L[k-1].p,L[k-1].c)):''}`).join('<br>'),{direction:'top'})}
      if(ll.length>1)ivMap.fitBounds(ll,{padding:[40,40],maxZoom:17});else ivMap.setView(ll[0],16)},50);
    $('#ivEdit').onclick=()=>{/* Art och vatten kan bara ändras så länge inga egna pass är kopplade, annars säger passen något annat */
      const free=!indivOwn(id).length;$('#ivBody').insertAdjacentHTML('afterbegin',`<div class="ivform"><label>Namn<input id="ivName" value="${esc(i.name)}" placeholder="Tomt ger ${esc(autoIndivName(i.species,i.id))}"></label>${free?`<label>Art<input id="ivSp" list="ivSps" value="${esc(i.species||'')}"></label><label>Vattendrag<input id="ivWa" list="ivWas" autocomplete="off" value="${esc(i.water||'')}"></label>${indLists('ivSps','ivWas')}`:''}<label>Kännetecken<textarea id="ivNotes" rows="3" placeholder="T.ex. tre stora fjäll vid ryggfenan, hack i stjärtfenan">${esc(i.notes||'')}</textarea></label><div class="row"><button type="button" class="btn primary" id="ivSave">Spara</button></div></div>`);$('#ivEdit').remove();
      $('#ivSave').onclick=async()=>{if(free){const sp=baseName($('#ivSp').value.trim()),wa=indWater($('#ivWa').value);if(!sp||!wa){toast('Fyll i art och vattendrag');return}i.species=sp;i.water=wa;for(const c of i.others||[])c.species=sp}
      const n=$('#ivName').value.trim()||autoIndivName(i.species,i.id);i.name=n;i.notes=$('#ivNotes').value.trim();await saveRec(i);draw();if(ui.tab==='indiv')renderIndivs()}};
    $('#ivDel').onclick=async()=>{if(!confirm(`Ta bort ${i.name}? Fångsterna i dina pass finns kvar men kopplas loss från individen.${(i.others||[]).length?` Andra fiskares fångster (${i.others.length}) tas bort med individen.`:''}`))return;const now=new Date().toISOString();
      for(const p of passes)if((p.catches||[]).some(c=>c.indiv===id)){for(const c of p.catches)if(c.indiv===id)delete c.indiv;p.updatedAt=now;await put('passes',p)}
      for(const ph of (i.others||[]).flatMap(cPhotos))await del('photos',ph);
      const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t);refresh();d.close();autoSync();render();toast('Individen togs bort')};
    $('#ivMerge').onclick=()=>{const others=indivs.filter(x=>x.id!==id&&baseName(x.species||'').toLowerCase()===baseName(i.species||'').toLowerCase()&&normS(x.water)===normS(i.water));if(!others.length){toast('Det finns inga andra individer av samma art i samma vatten');return}
      $('#ivBody').insertAdjacentHTML('beforeend',`<div class="ivform"><label>Slå ihop ${esc(i.name)} med<select id="ivMt">${others.map(o=>`<option value="${esc(o.id)}">${esc(o.name)} (${indivStats(o.id).n} fångster)</option>`).join('')}</select></label><p class="sub">Alla fångster flyttas till den valda individen och ${esc(i.name)} tas bort.</p><div class="row"><button type="button" class="btn primary" id="ivMgo">Slå ihop</button></div></div>`);
      $('#ivMgo').onclick=async()=>{const to=$('#ivMt').value,tgt=indivs.find(x=>x.id===to);await mergeIndiv(id,to);refresh();autoSync();d.close();render();toast(`Ihopslagen med ${tgt.name}`);openIndView(to)};
      $('#ivMt').scrollIntoView({block:'center'})};
  };
  draw();if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* Art- och vattenlistor till individens fält. indWater ger vattnets stavning i dagboken om det redan finns. */
const indWater=v=>{const t=v.trim();return allWaters().find(x=>normS(x)===normS(t))||t};
const indLists=(a,b)=>{const S=new Map();for(const s of [...speciesList(),...indivs.map(i=>i.species)].filter(Boolean).map(baseName))if(!S.has(s.toLowerCase()))S.set(s.toLowerCase(),s);const o=L=>L.map(x=>`<option value="${esc(x)}">`).join('');
  return `<datalist id="${a}">${o([...S.values()].sort((x,y)=>x.localeCompare(y,'sv')))}</datalist><datalist id="${b}">${o(allWaters())}</datalist>`};
/* Ny individ från fliken Individer, även en fisk man inte fångat själv. Samma formulär som andras fångster, med fiskens uppgifter överst. */
function openNewIndiv(){openExtCatch(null,null,id=>{const i=indivs.find(x=>x.id===id);if(!i)return;
  if(ui.iWater&&ui.iWater!==i.water)ui.iWater='';if(ui.iSpecies&&ui.iSpecies!==i.species)ui.iSpecies='';if(ui.iShow==='own'||ui.iShow==='target'&&!i.target)ui.iShow='';
  if(ui.tab==='indiv')renderIndivs();openIndView(id)})}
/* Lägg till eller ändra en annan fiskares fångst av individen (cid = null: ny, iid = null: ny individ, där fångsten är frivillig). Bilderna sparas direkt i lagret men skyddas av
   extBlobs tills fångsten är sparad; stängs rutan utan att spara tas de nya bort igen. */
function openExtCatch(iid,cid,done){
  const neu=!iid,i=neu?{id:uid(),kind:'indiv',name:'',species:ui.iSpecies||'',water:ui.iWater||'',notes:''}:indivs.find(x=>x.id===iid);if(!i)return;const old=(i.others||[]).find(x=>x.id===cid),d=$('#extDlg'),added=new Set();let saved=false;
  const c=old?structuredClone(old):{id:uid(),indiv:i.id,species:i.species||'',photos:[]};
  const dc=v=>v==null?'':String(v).replace('.',',');
  const names=[...new Set([...indivs.flatMap(x=>(x.others||[]).map(o=>o.angler)).filter(Boolean),...peopleNames()])];
  $('#extBody').innerHTML=`<h2 id="extTitle" tabindex="-1" autofocus>${neu?'Ny individ':old?'Ändra fångsten':'Annan fiskares fångst'}</h2>
    <p class="sub" style="margin:0 0 10px">${neu?'Lägg upp en fisk du vill hålla koll på, även om du inte har fångat den själv.':`${esc(i.name)} · ${esc(i.water||'')}. Fångsten räknas bara för den här fisken: tillväxt, historik och karta. Den kommer inte med i din statistik, dina rekord eller dina mål.`}</p>
    <form class="ivform extform" id="extForm" autocomplete="off">
      ${neu?`<label class="w">Namn<input id="nName" placeholder="Tomt ger ett automatiskt namn"></label>
      <label>Art<input id="nSp" list="nSps" value="${esc(i.species)}" placeholder="T.ex. Karp"></label><label>Vattendrag<input id="nWa" list="nWas" value="${esc(i.water)}"></label>${indLists('nSps','nWas')}
      <label class="w">Kännetecken<textarea id="nNotes" rows="2" placeholder="T.ex. tre stora fjäll vid ryggfenan, hack i stjärtfenan"></textarea></label>
      <label class="acheck w"><input type="checkbox" id="nTarget"><span><b>🎯 Target Fish</b><br><span class="sub">Jag vill fånga den. Visas bland målen på Idag.</span></span></label>
      <div class="w xsec"><h3 class="wsub">Någon annans fångst av fisken</h3><p class="sub">Valfritt. Fyll i det du vet. Räknas inte i din statistik eller dina rekord. Har du fångat fisken själv: spara individen och koppla den på fångsten i passet.</p></div>`:''}
      <label>Fångad av<input id="xAngler" list="xNames" value="${esc(c.angler||'')}" placeholder="Namn (valfritt)"></label><datalist id="xNames">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
      <label>Datum<input type="date" id="xDate" max="${todayStr()}" value="${esc(c.date||'')}"></label><label>Klockslag<input type="time" id="xTime" value="${esc(c.time||'')}"></label>
      <p class="sub w" style="margin:0">Lämna datumet tomt om det är okänt. Då kommer fångsten inte med i tillväxtkurvan.</p>
      <label>Vikt kg<input id="xWeight" inputmode="decimal" value="${dc(c.weight)}"></label><label>Längd cm<input id="xLength" inputmode="decimal" value="${dc(c.length)}"></label><label>Omkrets cm<input id="xGirth" inputmode="decimal" value="${dc(c.girth)}"></label>
      <div class="wwarn w" id="xWarn" role="status" hidden></div>
      <label>Swim<input id="xSpot" list="xSpots" value="${esc(c.spot||'')}"></label><datalist id="xSpots">${swimNames(i.water||'').map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
      <label>Bete<input id="xBait" list="baitList" value="${esc(c.bait||'')}"></label>
      <label class="w">Anteckning<textarea id="xNotes" rows="2">${esc(c.notes||'')}</textarea></label>
      <div class="w"><label class="btn small xup">Lägg till bilder<input type="file" id="xPh" accept="image/*" multiple hidden></label><div id="xPhs" class="xphs"></div></div>
    </form>
    <div class="row wbtns">${old?'<button type="button" class="btn" id="xDel">Ta bort</button>':''}<button type="button" class="btn" id="xCancel">Avbryt</button><button type="button" class="btn primary" id="xSave">Spara</button></div>`;
  fillBaitList();
  if(neu){const spots=()=>{$('#xSpots').innerHTML=swimNames(indWater($('#nWa').value)).map(n=>`<option value="${esc(n)}">`).join('')};$('#nWa').addEventListener('input',spots);$('#nWa').addEventListener('change',spots);
    $('#nSp').addEventListener('change',()=>warn())}
  const sp=()=>neu?$('#nSp').value.trim():i.species;
  /* "21 390" ska läsas som 21390, inte som 21 */
  const xnum=el=>num($('#'+el).value.replace(/\s/g,''));
  const warn=()=>{const w=xnum('xWeight'),m=weightWarn(sp(),w,xnum('xLength')),f=gramFix(w),el=$('#xWarn');el.hidden=!m;
    el.innerHTML=m?`<span>⚠️ ${esc(m)}</span>${f?`<button type="button" class="btn small" id="xFix">Ändra till ${fmt(f.w,3)} kg</button>`:''}`:'';
    if($('#xFix'))$('#xFix').onclick=()=>{$('#xWeight').value=dc(f.w);warn()}};
  $('#xWeight').oninput=$('#xLength').oninput=warn;warn();
  const phs=()=>{const el=$('#xPhs'),L=cPhotos(c);
    el.innerHTML=L.map(id=>`<div class="xph"><span class="iph"><img data-photo="${esc(id)}" alt=""></span><div class="row"><button type="button" class="btn small" data-xs="${esc(id)}" title="Vilken sida av fisken syns? Tryck för att växla.">${SIDE_LBL[(c.sides||{})[id]||'']}</button><button type="button" class="btn small${(c.boxes||{})[id]?' on':''}" data-xb="${esc(id)}" title="Ruta runt fisken, för fjällmatchningen">▭ Ruta</button><button type="button" class="btn small" data-xr="${esc(id)}" aria-label="Ta bort bild">✕</button></div></div>`).join('')+(L.length?'<p class="sub">Välj sida och dra en ruta runt fisken, så används bilden när du jämför fjällmönstret.</p>':'');
    hydrateImgs(el);
    el.querySelectorAll('[data-xs]').forEach(b=>b.onclick=()=>{const id=b.dataset.xs;c.sides=c.sides||{};const n={'':'V','V':'H','H':''}[c.sides[id]||''];if(n)c.sides[id]=n;else delete c.sides[id];phs()});
    el.querySelectorAll('[data-xb]').forEach(b=>b.onclick=()=>{const id=b.dataset.xb;openFishBox([{p:{date:$('#xDate').value},c:Object.assign(c,{species:sp()}),id,side:(c.sides||{})[id]||'',box:(c.boxes||{})[id]||null}],0,()=>phs(),{form:true})});
    el.querySelectorAll('[data-xr]').forEach(b=>b.onclick=()=>{const id=b.dataset.xr;setCPhotos(c,L.filter(x=>x!==id));for(const k of ['sides','boxes'])if(c[k])delete c[k][id];phs()})};
  phs();
  $('#xPh').onchange=async e=>{const files=[...e.target.files];e.target.value='';
    for(const f of files){const info=await exifInfo(f).catch(()=>null),b=await shrink(f),id=uid();if(!d.open)return;extBlobs.add(id);added.add(id);await put('photos',{id,blob:b});setCPhotos(c,[...cPhotos(c),id]);
      if(info&&info.date&&!$('#xDate').value){const [dd,tt]=info.date.split(' ');$('#xDate').value=dd;if(tt&&!$('#xTime').value)$('#xTime').value=tt.slice(0,5);toast('Datumet hämtades från bilden')}}
    phs()};
  $('#extForm').onsubmit=e=>{e.preventDefault();save()};
  const drop=async ids=>{for(const id of ids){extBlobs.delete(id);await del('photos',id)}};
  const save=async()=>{const date=$('#xDate').value;
    if(neu&&!$('#nSp').value.trim()){toast('Fyll i vilken art det är');$('#nSp').focus();return}
    if(neu&&!$('#nWa').value.trim()){toast('Fyll i vilket vatten fisken finns i');$('#nWa').focus();return}
    if(date>todayStr()){toast('Datumet har inte varit än');return}
    if(date)c.date=date;else delete c.date;for(const [k,el] of [['time','xTime'],['angler','xAngler'],['spot','xSpot'],['bait','xBait'],['notes','xNotes']]){const v=$('#'+el).value.trim();if(v)c[k]=v;else delete c[k]}
    for(const [k,el,l] of [['weight','xWeight','Vikten'],['length','xLength','Längden'],['girth','xGirth','Omkretsen']]){const t=$('#'+el).value.trim(),v=xnum(el);if(t&&!(v>0)){toast(l+' måste vara ett tal större än noll');$('#'+el).focus();return}if(v!=null)c[k]=v;else delete c[k]}
    const any=cPhotos(c).length||['date','time','angler','spot','bait','notes','weight','length','girth'].some(k=>c[k]!=null);
    if(!neu&&!any){toast('Fyll i något om fångsten');return}
    if(saved)return;saved=true;const keep=new Set(cPhotos(c));
    if(neu){i.species=baseName($('#nSp').value.trim());i.water=indWater($('#nWa').value);i.name=$('#nName').value.trim()||autoIndivName(i.species);i.notes=$('#nNotes').value.trim();i.createdAt=new Date().toISOString();
      if($('#nTarget').checked)i.target={at:todayStr(),had:[]};if(any){c.species=i.species;i.others=[c]}await saveRec(i)}
    else await saveExt(iid,c);await drop([...new Set([...added,...(old?cPhotos(old):[])])].filter(x=>!keep.has(x)));
    d.close();toast(neu?`${i.name} skapad`:old?'Fångsten ändrades':`Fångsten lades till på ${i.name}`);done(i.id)};
  $('#xSave').onclick=save;$('#xCancel').onclick=()=>d.close();
  if(old)$('#xDel').onclick=async()=>{const b=$('#xDel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tryck igen för att ta bort';return}
    const r=indivs.find(x=>x.id===iid);if(r){saved=true;r.others=(r.others||[]).filter(x=>x.id!==cid);if(!r.others.length)delete r.others;if(cPhotos(old).includes(r.cover)){delete r.cover;delete r.coverCrop}await saveRec(r);await drop([...added,...cPhotos(old)])}
    d.close();toast('Fångsten togs bort');done()};
  d.addEventListener('close',()=>{if(!saved)drop([...added])},{once:true});
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}

/* ---------- inköpslista ---------- */
/* Sakerna sparas som egna poster (kind 'shop') bland passen, så de synkas som allt annat. */
const shopKey=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
let shopSyncT;const shopSync=()=>{clearTimeout(shopSyncT);shopSyncT=setTimeout(autoSync,1500)};
async function shopPut(it){it.updatedAt=new Date().toISOString();await put('passes',it);all=all.filter(x=>x.id!==it.id).concat(it);refresh();shopSync()}
async function shopDel(ids){const now=new Date().toISOString();for(const id of ids){const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t)}refresh();shopSync()}
function shopBadge(){const n=shop.filter(x=>!x.done).length,b=$('#shopBadge');if(b){b.hidden=!n;b.textContent=n}const m=$('#moreBadge');if(m){m.hidden=!n;m.textContent=n}}
/* Länk till produkten: skrivs eller klistras in i samma fält som namnet, eller läggs till med ✎. Bara http(s) sparas.
   Sidan kan inte hämtas (webbshoppar släpper inte in appen), så en länk utan namn får sitt namn ur adressen. */
function shopUrl(t){t=(t||'').trim();if(!t)return '';try{const u=new URL(/^https?:\/\//i.test(t)?t:'https://'+t);return /^https?:$/.test(u.protocol)&&/\.[a-z]{2,}$/i.test(u.hostname)?u.href:''}catch{return ''}}
const shopHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return ''}};
function shopNameFromUrl(u){let s='';try{s=decodeURIComponent(new URL(u).pathname.split('/').filter(x=>/[a-zåäö]{3}/i.test(x)).pop()||'')}catch{}
  s=s.replace(/\.(html?|php|aspx?)$/i,'').replace(/[-_+]+/g,' ').replace(/\s+/g,' ').trim();return s?s[0].toUpperCase()+s.slice(1):shopHost(u)}
function shopParse(t){const m=t.match(/(?:https?:\/\/|www\.)\S+/i),url=m?shopUrl(m[0]):'';if(!url)return {text:t.trim(),url:''};
  return {url,text:t.replace(m[0],' ').replace(/\s+/g,' ').trim()||shopNameFromUrl(url)}}
async function shopAdd(input){
  const {text,url}=shopParse(input);if(!text)return;
  const k=shopKey(text),same=shop.find(x=>shopKey(x.text)===k);
  if(same&&!same.done){if(url&&url!==same.url){same.url=url;await shopPut(same);renderShop();toast(`Länken sparades på ${same.text}`)}else toast(`${same.text} står redan på listan`);return}
  {let h=[];try{h=JSON.parse(ls.get('fd_shophist')||'[]')}catch{}h=[text,...h.filter(x=>shopKey(x)!==k)].slice(0,150);ls.set('fd_shophist',JSON.stringify(h))}
  if(same){same.done=false;same.doneAt=null;same.text=text;same.addedAt=new Date().toISOString();if(url)same.url=url;await shopPut(same)}
  else await shopPut({id:uid(),kind:'shop',text,...(url?{url}:{}),done:false,addedAt:new Date().toISOString(),createdAt:new Date().toISOString()});
  renderShop();shopBadge();
}
function renderShop(){
  const sf=$('#shopList [data-sform]'),keep=sf&&sf.dataset.sform===ui.shopEdit?[sf.elements.t.value,sf.elements.u.value]:null;   // en synk ritar om listan mitt i en ändring
  const open=shop.filter(x=>!x.done).sort((a,b)=>(a.addedAt||'').localeCompare(b.addedAt||''));
  const done=shop.filter(x=>x.done).sort((a,b)=>(b.doneAt||'').localeCompare(a.doneAt||''));
  const row=x=>ui.shopEdit===x.id?`<li class="sitem sedit"><form data-sform="${esc(x.id)}" autocomplete="off"><label>Namn<input name="t" value="${esc(x.text)}"></label><label>Länk till webbshop<input name="u" inputmode="url" value="${esc(x.url||'')}" placeholder="Klistra in adressen"></label><div class="row"><button type="submit" class="btn small primary">Spara</button><button type="button" class="btn small" data-scancel>Avbryt</button></div></form></li>`:`<li class="sitem${x.done?' done':''}"><div class="smain"><label><input type="checkbox" data-shop="${esc(x.id)}"${x.done?' checked':''}><span>${esc(x.text)}</span></label>${shopUrl(x.url)?`<a class="slink" href="${esc(shopUrl(x.url))}" target="_blank" rel="noopener noreferrer" aria-label="Öppna ${esc(x.text)} hos ${esc(shopHost(x.url))}">🔗 ${esc(shopHost(x.url))}</a>`:''}</div><button type="button" class="sedb" data-sed="${esc(x.id)}" aria-label="Ändra ${esc(x.text)} eller lägg till länk" title="Ändra eller lägg till länk">✎</button><button type="button" class="sdel" data-sdel="${esc(x.id)}" aria-label="Ta bort ${esc(x.text)}">×</button></li>`;
  $('#shopList').innerHTML=`${open.length?`<ul class="slist">${open.map(row).join('')}</ul>`:`<div class="empty">${done.length?'Allt är handlat.':'Listan är tom. Skriv upp det du behöver köpa när du kommer på det, och bocka av när du handlat.'}</div>`}
   ${done.length?`<div class="sdone"><div class="row" style="justify-content:space-between;align-items:center"><h3>Handlat (${done.length})</h3><button type="button" class="btn small" id="shopClear">Rensa handlat</button></div><ul class="slist">${done.slice(0,50).map(row).join('')}</ul><p class="sub">Bocka ur en sak för att lägga tillbaka den på listan.</p></div>`:''}`;
  if(keep){const f=$('#shopList [data-sform]');if(f)[f.elements.t.value,f.elements.u.value]=keep}
  /* förslag: sådant du skrivit förut men som inte står på listan nu */
  let hist=[];try{hist=JSON.parse(ls.get('fd_shophist')||'[]')}catch{}
  const seen=new Set(open.map(o=>shopKey(o.text))),sug=[];for(const t of [...hist,...shop.map(x=>x.text)]){const k=shopKey(t);if(!seen.has(k)){seen.add(k);sug.push(t)}}
  $('#shopSug').innerHTML=sug.map(t=>`<option value="${esc(t)}">`).join('');
  $('#shopList').querySelectorAll('[data-shop]').forEach(c=>c.onchange=async()=>{const it=shop.find(x=>x.id===c.dataset.shop);if(!it)return;it.done=c.checked;it.doneAt=c.checked?new Date().toISOString():null;if(!c.checked)it.addedAt=new Date().toISOString();await shopPut(it);c.closest('li').classList.toggle('done',c.checked);setTimeout(()=>{renderShop();shopBadge()},c.checked?350:0)});
  $('#shopList').querySelectorAll('[data-sed]').forEach(b=>b.onclick=()=>{ui.shopEdit=b.dataset.sed;renderShop();const f=$('#shopList [data-sform]');if(f)f.elements.u.focus()});
  $('#shopList').querySelectorAll('[data-scancel]').forEach(b=>b.onclick=()=>{ui.shopEdit='';renderShop()});
  $('#shopList').querySelectorAll('[data-sform]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const it=shop.find(x=>x.id===f.dataset.sform),raw=f.elements.u.value.trim(),url=shopUrl(raw),text=f.elements.t.value.trim()||(url?shopNameFromUrl(url):'');
    if(!it)return;if(!text){toast('Skriv ett namn');return}if(raw&&!url){toast('Länken ser inte ut som en webbadress');return}
    it.text=text;it.url=url;ui.shopEdit='';await shopPut(it);renderShop();shopBadge()});
  $('#shopList').querySelectorAll('[data-sdel]').forEach(b=>b.onclick=async()=>{await shopDel([b.dataset.sdel]);renderShop();shopBadge()});
  const cl=$('#shopClear');if(cl)cl.onclick=async()=>{await shopDel(done.map(x=>x.id));toast('Handlade saker borttagna');renderShop();shopBadge()};
}
$('#shopForm').onsubmit=async e=>{e.preventDefault();const i=$('#shopIn');const v=i.value;i.value='';await shopAdd(v);i.focus()};

/* ---------- välkomstruta och nyheter ---------- */
function showWelcome(kind){
  const d=$('#welcome');if(!d||d.open)return;
  if((kind==='news'||kind==='newsall')&&NYHET){
    const seen=ls.get('fd_news')||'',valid=/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(seen);
    let E2=kind==='newsall'?NYHETER:valid?NYHETER.filter(n=>n.id>seen):NYHETER.slice(0,1);if(!E2.length)E2=NYHETER.slice(0,1);
    const more=kind!=='newsall'&&E2.length>8;if(more)E2=E2.slice(0,8);
    const dl=id=>{const d=new Date(id.slice(0,10)+'T12:00:00');return d.getDate()+' '+['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'][d.getMonth()]};
    $('#wBody').innerHTML=`<h2 id="wTitle" tabindex="-1" autofocus>${NYHET.titel}</h2><p class="sub" style="margin:-2px 0 8px">${kind==='newsall'?'Alla ändringar, senaste först.':valid&&E2.length>1?'Sedan ditt senaste besök.':''}</p>
      ${E2.map((n,k)=>`${E2.length>1?`<h3 class="wver">${dl(n.id)} <span class="sub">· version ${esc(n.id)}</span></h3>`:''}<ul class="wnews">${n.punkter.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}
      ${more?'<p class="sub">…och fler ändringar tidigare. Hela loggen finns under Inställningar.</p>':''}
      ${(NYHET.kommande||[]).length?`<h3 class="wsub">På gång</h3><ul class="wnews">${NYHET.kommande.map(x=>`<li>${x}</li>`).join('')}</ul>${NYHET.kommandeNot?`<p class="sub">${NYHET.kommandeNot}</p>`:''}`:''}
      <div class="row wbtns"><button type="button" class="btn primary" id="wClose">Okej</button></div>`;
  }else{
    const V=VALKOMMEN;
    $('#wBody').innerHTML=`<h2 id="wTitle" tabindex="-1" autofocus>${V.titel}</h2><p class="wintro">${V.intro}</p>
      ${V.delar.map(x=>`<div class="wpart"><span class="wico" aria-hidden="true">${x.ikon}</span><div><h3>${x.rubrik}</h3><p>${x.text}</p></div></div>`).join('')}
      <div class="row wbtns"><button type="button" class="btn" id="wSync">Ställ in synk</button><button type="button" class="btn primary" id="wClose">Kom igång</button></div>`;
    $('#wSync').onclick=()=>{closeWelcome();setTab('sync')};
  }
  $('#wClose').onclick=closeWelcome;
  d.onclose=()=>{ls.set('fd_welcome','1');if(NYHET)ls.set('fd_news',NYHET.id)};
  if(d.showModal)d.showModal();else d.setAttribute('open','');
}
function closeWelcome(){const d=$('#welcome');if(d.close)d.close();else{d.removeAttribute('open');d.onclose()}}
/* Kör fn först när inget formulär, live-läge eller dialog är öppet. */
function whenIdle(fn){if(!busy())return fn();const t=setInterval(()=>{if(!busy()){clearInterval(t);setTimeout(()=>{if(!busy())fn();else whenIdle(fn)},800)}},2000)}
function maybeWelcome(existing){
  if(!ls.get('fd_welcome')&&!existing)return showWelcome('welcome');
  if(!ls.get('fd_welcome'))ls.set('fd_welcome','1');
  {const seen=ls.get('fd_news')||'';if(NYHET&&seen!==NYHET.id&&!(/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(seen)&&seen>NYHET.id))whenIdle(()=>showWelcome('news'))}
  setTimeout(()=>whenIdle(()=>{try{maybeAskGoals()}catch(e){console.error(e)}}),900);
}

/* ---------- inställningar ---------- */
function renderPrefs(){
  const seg=(k,opts)=>`<div class="pseg" role="radiogroup">${opts.map(([v,l])=>`<button type="button" role="radio" aria-checked="${prefs[k]===v}" data-pref="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const tog=(k,l,d)=>`<label class="ptog"><input type="checkbox" data-pref="${k}"${prefs[k]?' checked':''}><span><b>${l}</b><br><span class="sub">${d}</span></span></label>`;
  $('#prefs').innerHTML=`
   <div class="psect"><h3>Utseende</h3>${seg('theme',[['auto','Som enheten'],['light','Ljust'],['dark','Mörkt']])}<p class="sub">"Som enheten" följer telefonens eller datorns inställning för mörkt läge.</p>${julSeason()?`<label class="ptog" style="margin-top:10px"><input type="checkbox" id="pJul"${prefs.noJul?'':' checked'}><span><b>Jultema</b><br><span class="sub">Snö och julbelysning i sidhuvudet. Försvinner av sig självt efter nyårsafton.</span></span></label>`:''}</div>
   <div class="psect"><h3>Diagram på passkorten</h3>${seg('spark',[['pressure','Lufttryck'],['temp','Temperatur'],['wind','Vind'],['cloud','Moln'],['precip','Nederbörd'],['off','Inget']])}
     <p class="sub">Diagrammet visar några timmar före, under (ljust fält) och efter passet. Orange prickar är fångster.</p><div id="prefDemo"></div></div>
   <div class="psect"><h3>Passkorten</h3>${tog('wx','Väderrad','Väder, vind, tryck och månfas under rubriken.')}${tog('thumbs','Bilder','Små bilder på fångsterna.')}</div>
   <div class="psect"><h3>Passformuläret</h3><p class="sub" style="margin:0 0 6px">Fisketypen styr också: wraps och riktmärke döljs vid is och båt i Enkelt, och knappen Min position nu visas bara där.</p>${seg('form',[['enkel','Enkelt'],['avancerad','Avancerat']])}<p class="sub"><b>Enkelt</b> visar det viktigaste: plats, tid, art, vikt, bete och bild. Resten finns bakom Mer om passet och Mer… på varje fisk, och fält du redan fyllt i visas alltid. <b>Avancerat</b> visar alla fält direkt.</p></div>
   <div class="psect"><h3>Under passet</h3>${tog('seen','Sedd fisk','Logga fisk du ser men inte fångar: följare, hopp, bubblor eller fisk i ytan. Ger en knapp i live-läget och + Sedd fisk i passformuläret.')}</div>
   <div class="psect"><h3>Startsidan Idag</h3><p class="sub" style="margin:0 0 6px">Välj vad som ska visas på startsidan.</p><div class="idset">${IDAG_PARTS.map(([k,l])=>`<label><input type="checkbox" data-idag="${k}"${(prefs.idag||{})[k]!==false?' checked':''}> ${l}</label>`).join('')}</div></div>
   <div class="psect"><h3>Wraps</h3><label class="wrapset">Ett wrap är<input id="pWrapFt" type="number" min="1" max="30" step="0.5" inputmode="decimal" value="${prefs.wrapFt}">fot <span class="sub" id="pWrapM">(≈ ${fmt(prefs.wrapFt*FT,2)} m)</span></label>
     <p class="sub">Standard är 12 fot, ett vanligt avstånd mellan wrapstickorna. Ändringen gäller fiskar du registrerar från och med nu, redan sparade fiskar behåller sin längd.</p></div>
   <div class="psect"><h3>AI-identifiering av fiskar</h3>
     <p>Har du ett konto hos <b>Anthropic</b> kan du låta AI-modellen Claude jämföra fjällmönster och kännetecken när du kopplar en fångst till en individ. Det är frivilligt och kostar ungefär 1–2 kr per jämförelse, som dras från ditt eget Anthropic-konto.</p>
     <p class="sub">Nyckeln sparas bara på den här enheten och synkas inte. Bilderna skickas direkt från enheten till Anthropic och inte till någon annan. Skapa en nyckel på console.anthropic.com under API Keys.</p>
     <div class="row aikey"><input id="pAiKey" type="password" autocomplete="off" placeholder="${claudeKey()?'Nyckel sparad ('+esc(claudeKey().slice(0,10))+'…)':'sk-ant-…'}"><button type="button" class="btn primary" id="pAiSave">Spara</button>${claudeKey()?'<button type="button" class="btn" id="pAiDel">Ta bort</button>':''}</div>
     ${claudeKey()?`<p class="sub" style="margin-top:12px">Med nyckel märks nya fiskbilder automatiskt med vilken sida av fisken som syns. ${(()=>{const n=photosWithoutSide().length;return n?`${n} sparade ${n===1?'bild saknar':'bilder saknar'} sida.</p><div class="row"><button type="button" class="btn" id="pSides">Fastställ sida på ${n===1?'bilden':'alla '+n+' bilder'}</button><span class="sub" id="pSidesSt">Ungefär ${fmt(Math.max(.1,n*.03),1)} kr.</span></div>`:'Alla sparade fiskbilder har en sida.</p>'})()}`:''}</div>
   <div class="psect"><h3>Besöksräkning</h3><label class="ptog"><input type="checkbox" id="pCount"${prefs.count===true?' checked':''}><span><b>Räkna mitt besök</b><br><span class="sub">Av tills du säger ja. Räknetjänsten GoatCounter får veta att appen öppnats och att enheten varit aktiv en viss dag och månad, och tre datum sparas på enheten. Stänger du av tas datumen bort. Inget från din dagbok skickas.</span></span></label></div>
   <div class="psect"><h3>Information</h3><div class="row"><button type="button" class="btn" id="pWelcome">Visa välkomstinformationen</button>${NYHET?'<button type="button" class="btn" id="pNews">Visa alla nyheter</button>':''}<a class="btn" id="pPolicy" href="integritet.html" target="_blank" rel="noopener">Integritetspolicy</a></div></div>`;
  $('#pWrapFt').onchange=e=>{const v=num(e.target.value);if(v&&v>0&&v<=30){prefs.wrapFt=v;savePrefs();$('#pWrapM').textContent=`(≈ ${fmt(v*FT,2)} m)`;toast(`Ett wrap = ${fmt(v)} fot`)}else e.target.value=prefs.wrapFt};
  $('#pAiSave').onclick=()=>{const v=$('#pAiKey').value.trim();if(!v){toast('Klistra in nyckeln först');return}if(!/^sk-ant-/.test(v)){toast('Nyckeln ska börja med sk-ant-');return}ls.set('fd_claude_key',v);toast('Nyckeln sparades på den här enheten');renderPrefs()};
  if($('#pSides'))$('#pSides').onclick=()=>fillSides($('#pSides'),$('#pSidesSt'));
  if($('#pAiDel'))$('#pAiDel').onclick=()=>{ls.del('fd_claude_key');toast('Nyckeln togs bort');renderPrefs()};
  $('#prefs').querySelectorAll('[data-idag]').forEach(i=>i.onchange=()=>{prefs.idag={...(prefs.idag||{}),[i.dataset.idag]:i.checked};savePrefs()});
  if($('#pJul'))$('#pJul').onchange=e=>{prefs.noJul=!e.target.checked;savePrefs();applyJul()};
  $('#pCount').onchange=e=>{setCount(e.target.checked);toast(e.target.checked?'Besöket räknas':'Besöket räknas inte längre')};
  $('#pWelcome').onclick=()=>showWelcome('welcome');if(NYHET)$('#pNews').onclick=()=>showWelcome('newsall');
  const demo=passes.filter(p=>p.weather&&p.weather.series).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
  const dm=$('#prefDemo');
  if(demo&&prefs.spark!=='off'){dm.innerHTML=`<p class="sub" style="margin:10px 0 2px">Exempel: ${esc(demo.water||'')} ${esc(demo.date)}</p><div class="spark card-demo" data-spark="${esc(demo.id)}"></div>`;drawSpark(dm.querySelector('.spark'),demo)}
  $('#prefs').querySelectorAll('button[data-pref]').forEach(b=>b.onclick=()=>{prefs[b.dataset.pref]=b.dataset.v;savePrefs();applyTheme();renderPrefs()});
  $('#prefs').querySelectorAll('input[data-pref]').forEach(b=>b.onchange=()=>{prefs[b.dataset.pref]=b.checked;savePrefs()});
}
