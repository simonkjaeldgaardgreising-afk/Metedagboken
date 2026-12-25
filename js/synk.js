/* Metedagboken – Google-inloggning och synk med Drive, Dropbox och OneDrive.
   Alla filerna i js/ laddas som vanliga skript i ordning efter app.js (se index.html) och delar samma globala namn.
   Kod som körs direkt vid laddning får bara använda det som finns i samma eller tidigare filer. */
/* ---------- Google: sign-in, Drive sync, Photos picker ---------- */
const SCOPES='https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/photospicker.mediaitems.readonly';
const clientId=()=>ls.get('fd_cid')||GOOGLE_CLIENT_ID;
let gTok=ls.get('fd_tok'),gExp=+(ls.get('fd_exp')||0),syncing=false,syncErr='',syncMsg='';
/* Avbruten synk (skärmlås, tappat nät): fortsätter av sig själv. syncPend = det finns en avbruten synk att ta upp igen,
   syncBeat räknas upp när något händer, syncAbort avbryter anrop som hängt sig medan telefonen sov. */
let syncPend=false,syncTries=0,syncTimer=null,syncBeat=0,syncAbort=null,syncLock=null,syncBig=false;
const SYNC_WAIT=[2000,5000,15000],SYNC_STUCK=45000;
const syncSignal=()=>syncing&&syncAbort?{signal:syncAbort.signal}:{};
const isNetErr=e=>e?.name==='AbortError'?!!syncAbort?.signal.aborted:e instanceof TypeError&&/fetch|network|load failed|connection/i.test(e.message);
/* Skärmen hålls tänd medan bilder synkas, annars pausar telefonen appen när skärmen släcks av sig själv. */
async function syncAwake(){
  if(!syncing||!syncBig||syncLock||document.visibilityState!=='visible'||!navigator.wakeLock)return;
  try{const w=await navigator.wakeLock.request('screen');if(!syncing||syncLock){w.release().catch(()=>{});return}
    syncLock=w;w.addEventListener('release',()=>{if(syncLock===w)syncLock=null})}catch{}
}
function syncAsleep(){syncBig=false;const w=syncLock;syncLock=null;try{w?.release()?.catch(()=>{})}catch{}}
/* Appen syns igen: ta upp en avbruten synk, eller avbryt ett anrop som inte kommer vidare (då görs ett nytt försök). */
function syncResume(){
  syncTries=0;
  if(syncing){syncAwake();const b=syncBeat,a=syncAbort;setTimeout(()=>{if(syncing&&syncAbort===a&&syncBeat===b)a.abort()},SYNC_STUCK);return}
  if(activeP()?.ready()&&(syncPend||Date.now()-Date.parse(ls.get('fd_lastshow')||0)>120000))sync();
}
const tokenValid=()=>gTok&&Date.now()<gExp-60000;
function loadGIS(){return new Promise((res,rej)=>{if(window.google?.accounts?.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=res;s.onerror=()=>rej(new Error('Kunde inte ladda Google-inloggningen'));document.head.append(s)})}
async function login(){
  if(tokenValid())return gTok;
  const cid=clientId();if(!cid)throw new Error('Ange Google Client ID under Synk & backup');
  await loadGIS();
  return new Promise((res,rej)=>{
    const tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:SCOPES,
      callback:r=>{if(r.error)return rej(new Error(r.error_description||r.error));gTok=r.access_token;gExp=Date.now()+r.expires_in*1000;ls.set('fd_tok',gTok);ls.set('fd_exp',gExp);ls.set('fd_gconn','1');res(gTok)},
      error_callback:e=>rej(new Error(e.type==='popup_closed'?'Inloggningen avbröts':e.type==='popup_failed_to_open'?'Webbläsaren blockerade inloggningsfönstret':'Inloggningen misslyckades'))});
    tc.requestAccessToken({prompt:ls.get('fd_gconn')?'':'consent'});
  });
}
async function gfetch(url,opt={}){
  if(!tokenValid())throw new Error('login');
  const r=await fetch(url,{...syncSignal(),...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+gTok}});syncBeat++;
  if(r.status===401){gTok=null;ls.del('fd_tok');throw new Error('login')}
  if(!r.ok){let m='';try{m=(await r.json()).error?.message||''}catch{}throw new Error(`Google svarade ${r.status}${m?': '+m:''}`)}
  return r;
}
const DRIVE='https://www.googleapis.com/drive/v3/files',UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
async function driveList(){let files=[],pt='';do{const j=await (await gfetch(`${DRIVE}?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,modifiedTime,version,sha256Checksum)${pt?'&pageToken='+pt:''}`)).json();files.push(...(j.files||[]).map(f=>({...f,tag:f.sha256Checksum})));pt=j.nextPageToken}while(pt);return files}
async function driveCreate(name,blob){const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify({name,parents:['appDataFolder']})],{type:'application/json'}));fd.append('file',blob);return (await gfetch(`${UPLOAD}?uploadType=multipart&fields=id,name,modifiedTime`,{method:'POST',body:fd})).json()}
const driveUpdate=(id,blob)=>gfetch(`${UPLOAD}/${id}?uploadType=media`,{method:'PATCH',body:blob});
const driveGet=id=>gfetch(`${DRIVE}/${id}?alt=media`);
const unsynced=()=>{const t=ls.get('fd_last')||'';return all.filter(p=>!p.sample&&(p.updatedAt||'')>t).length};
const sha256=async blob=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function driveMeta(id){return (await gfetch(`${DRIVE}/${id}?fields=id,version,modifiedTime`)).json()}
/* En säkerhetskopia per dag av dagboksfilen i Drive, de senaste sju sparas */
async function driveBackup(files,txt){
  const name='fiskedagbok-backup-'+todayStr()+'.json';
  if(!files.some(f=>f.name===name))await driveCreate(name,new Blob([txt],{type:'application/json'}));
  const old=files.filter(f=>/^fiskedagbok-backup-\d{4}-\d\d-\d\d\.json$/.test(f.name)&&f.name!==name).sort((a,b)=>b.name.localeCompare(a.name)).slice(6);
  for(const f of old)await gfetch(`${DRIVE}/${f.id}`,{method:'DELETE'}).catch(()=>{});
}
/* ---------- lagringsplatser för synk: Google Drive, Dropbox, OneDrive ---------- */
const redirectUri=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const b64url=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function pkcePair(){const v=b64url(crypto.getRandomValues(new Uint8Array(48)));const c=b64url(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));return {v,c}}
async function oauthRedirect(p,authUrl,params){
  const {v,c}=await pkcePair();const state=b64url(crypto.getRandomValues(new Uint8Array(16)));
  ls.set('fd_pkce',JSON.stringify({p,v,state}));
  location.href=authUrl+'?'+new URLSearchParams({...params,response_type:'code',redirect_uri:redirectUri(),code_challenge:c,code_challenge_method:'S256',state});
  return new Promise(()=>{});
}
async function tokenPost(url,form){
  const r=await fetch(url,{...syncSignal(),method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)});
  let j={};try{j=await r.json()}catch{}
  if(!r.ok)throw Object.assign(new Error(j.error_description||j.error||('HTTP '+r.status)),{status:r.status});
  return j;
}
/* gemensam token-hantering för Dropbox och OneDrive (inloggningen hålls vid liv med refresh token) */
function tokenStore(pre){
  return {at:()=>ls.get(pre+'at'),valid:()=>!!ls.get(pre+'at')&&Date.now()<+(ls.get(pre+'exp')||0)-60000,rt:()=>ls.get(pre+'rt'),
    save:j=>{ls.set(pre+'at',j.access_token);ls.set(pre+'exp',Date.now()+(j.expires_in||3600)*1000);if(j.refresh_token)ls.set(pre+'rt',j.refresh_token)},
    clear:()=>['at','exp','rt'].forEach(k=>ls.del(pre+k))};
}
const dbxKey=()=>ls.get('fd_dbxkey')||DROPBOX_APP_KEY;
const odId=()=>ls.get('fd_odid')||ONEDRIVE_CLIENT_ID;
const DBX=tokenStore('fd_dbx_'),OD=tokenStore('fd_od_');
const OD_AUTH='https://login.microsoftonline.com/common/oauth2/v2.0',OD_SCOPE='Files.ReadWrite.AppFolder offline_access';
function makeFetcher(store,refresh,name){
  return async function(url,opt={},retry=true){
    if(!store.valid()){if(store.rt())await refresh();else throw new Error('login')}
    const r=await fetch(url,{...syncSignal(),...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+store.at()}});syncBeat++;
    if(r.status===401&&retry&&store.rt()){ls.del(store===DBX?'fd_dbx_exp':'fd_od_exp');return makeFetcher(store,refresh,name)(url,opt,false)}
    if(r.status===401){store.clear();throw new Error('login')}
    return r;
  };
}
/* Logga bara ut när tjänsten själv nekar, inte när nätet är borta */
const refreshFail=(store,e)=>{if(e.status>=400&&e.status<500&&e.status!==429){store.clear();throw new Error('login')}throw e};
const dbxRefresh=async()=>{try{DBX.save(await tokenPost('https://api.dropboxapi.com/oauth2/token',{grant_type:'refresh_token',refresh_token:DBX.rt(),client_id:dbxKey()}))}catch(e){refreshFail(DBX,e)}};
const odRefresh=async()=>{try{OD.save(await tokenPost(OD_AUTH+'/token',{grant_type:'refresh_token',refresh_token:OD.rt(),client_id:odId(),scope:OD_SCOPE}))}catch(e){refreshFail(OD,e)}};
const dfetch=makeFetcher(DBX,dbxRefresh,'Dropbox'),ofetch=makeFetcher(OD,odRefresh,'OneDrive');
const okOr=async(r,who)=>{if(r.ok)return r;let m='';try{const j=await r.json();m=j.error_summary||j.error?.message||''}catch{}throw new Error(`${who} svarade ${r.status}${m?': '+m:''}`)};
const dbxArg=o=>JSON.stringify(o).replace(/[\u007f-￿]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
const DBXAPI='https://api.dropboxapi.com/2',DBXC='https://content.dropboxapi.com/2',GRAPH='https://graph.microsoft.com/v1.0/me/drive';
const PROV={
  google:{id:'google',name:'Google Drive',configured:()=>!!clientId(),ready:()=>tokenValid(),
    ensure:async()=>{if(!tokenValid())throw new Error('login')},login:()=>login(),
    logout:()=>{try{gTok&&google.accounts.oauth2.revoke(gTok)}catch{}gTok=null;['fd_tok','fd_exp','fd_gconn'].forEach(ls.del)},
    list:driveList,getText:async id=>(await driveGet(id)).text(),getBlob:async id=>(await driveGet(id)).blob(),
    create:driveCreate,
    update:async(id,blob,ver)=>{const m=await driveMeta(id);if(ver!=null&&m.version!=null&&String(m.version)!==String(ver))throw new Error('conflict');await driveUpdate(id,blob);return sha256(blob).catch(()=>'')},
    remove:id=>gfetch(`${DRIVE}/${id}`,{method:'DELETE'})},
  dropbox:{id:'dropbox',name:'Dropbox',configured:()=>!!dbxKey(),ready:()=>DBX.valid()||!!DBX.rt(),
    ensure:async()=>{if(!DBX.valid()){if(DBX.rt())await dbxRefresh();else throw new Error('login')}},
    login:()=>oauthRedirect('dropbox','https://www.dropbox.com/oauth2/authorize',{client_id:dbxKey(),token_access_type:'offline'}),
    exchange:async(code,v)=>DBX.save(await tokenPost('https://api.dropboxapi.com/oauth2/token',{grant_type:'authorization_code',code,client_id:dbxKey(),code_verifier:v,redirect_uri:redirectUri()})),
    logout:()=>{if(DBX.at())fetch(DBXAPI+'/auth/token/revoke',{method:'POST',headers:{Authorization:'Bearer '+DBX.at()}}).catch(()=>{});DBX.clear()},
    list:async()=>{const out=[];let r=await okOr(await dfetch(DBXAPI+'/files/list_folder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:''})}),'Dropbox'),j=await r.json();
      for(;;){for(const e of j.entries||[])if(e['.tag']==='file')out.push({id:e.id,name:e.name,modifiedTime:e.server_modified,version:e.rev,tag:e.rev});
        if(!j.has_more)break;j=await (await okOr(await dfetch(DBXAPI+'/files/list_folder/continue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cursor:j.cursor})}),'Dropbox')).json()}
      return out},
    getText:async id=>(await okOr(await dfetch(DBXC+'/files/download',{method:'POST',headers:{'Dropbox-API-Arg':dbxArg({path:id})}}),'Dropbox')).text(),
    getBlob:async id=>(await okOr(await dfetch(DBXC+'/files/download',{method:'POST',headers:{'Dropbox-API-Arg':dbxArg({path:id})}}),'Dropbox')).blob(),
    create:async(name,blob)=>{const j=await (await okOr(await dfetch(DBXC+'/files/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:'/'+name,mode:'overwrite',mute:true})},body:blob}),'Dropbox')).json();return {id:j.id,name:j.name,modifiedTime:j.server_modified,version:j.rev}},
    update:async(id,blob,ver)=>{const r=await dfetch(DBXC+'/files/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:id,mode:ver?{'.tag':'update',update:ver}:'overwrite',mute:true,autorename:false})},body:blob});
      if(r.status===409)throw new Error('conflict');return (await (await okOr(r,'Dropbox')).json().catch(()=>({}))).rev},
    remove:async id=>okOr(await dfetch(DBXAPI+'/files/delete_v2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:id})}),'Dropbox')},
  onedrive:{id:'onedrive',name:'OneDrive',configured:()=>!!odId(),ready:()=>OD.valid()||!!OD.rt(),
    ensure:async()=>{if(!OD.valid()){if(OD.rt())await odRefresh();else throw new Error('login')}},
    login:()=>oauthRedirect('onedrive',OD_AUTH+'/authorize',{client_id:odId(),scope:OD_SCOPE,response_mode:'query'}),
    exchange:async(code,v)=>OD.save(await tokenPost(OD_AUTH+'/token',{grant_type:'authorization_code',code,client_id:odId(),code_verifier:v,redirect_uri:redirectUri(),scope:OD_SCOPE})),
    logout:()=>OD.clear(),
    list:async()=>{const out=[];let url=GRAPH+'/special/approot/children?$select=id,name,lastModifiedDateTime,eTag,file&$top=1000';
      while(url){const j=await (await okOr(await ofetch(url),'OneDrive')).json();for(const e of j.value||[])if(e.file)out.push({id:e.id,name:e.name,modifiedTime:e.lastModifiedDateTime,version:e.eTag,tag:e.eTag});url=j['@odata.nextLink']}
      return out},
    getText:async id=>(await okOr(await ofetch(`${GRAPH}/items/${id}/content`),'OneDrive')).text(),
    getBlob:async id=>(await okOr(await ofetch(`${GRAPH}/items/${id}/content`),'OneDrive')).blob(),
    create:async(name,blob)=>{const j=await (await okOr(await ofetch(`${GRAPH}/special/approot:/${encodeURIComponent(name)}:/content`,{method:'PUT',body:blob}),'OneDrive')).json();return {id:j.id,name:j.name,modifiedTime:j.lastModifiedDateTime,version:j.eTag}},
    update:async(id,blob,ver)=>{const r=await ofetch(`${GRAPH}/items/${id}/content`,{method:'PUT',headers:ver?{'If-Match':ver}:{},body:blob});if(r.status===412)throw new Error('conflict');return (await (await okOr(r,'OneDrive')).json().catch(()=>({}))).eTag},
    remove:async id=>okOr(await ofetch(`${GRAPH}/items/${id}`,{method:'DELETE'}),'OneDrive')},
};
const provId=()=>{const v=ls.get('fd_provider');if(v&&PROV[v]&&PROV[v].configured())return v;return PROV.google.configured()?'google':Object.keys(PROV).find(k=>PROV[k].configured())||''};
const activeP=()=>{const id=provId();return id?PROV[id]:null};
/* tillbaka från Dropbox/Microsofts inloggningssida */
async function handleOAuthReturn(){
  const q=new URLSearchParams(location.search);const code=q.get('code'),state=q.get('state'),err=q.get('error');
  if(!code&&!err)return false;
  try{history.replaceState(history.state,'',redirectUri()+location.hash)}catch{}
  let pk=null;try{pk=JSON.parse(ls.get('fd_pkce')||'null')}catch{}
  if(!pk||pk.state!==state||!PROV[pk.p]){toast('Inloggningen kunde inte slutföras. Försök igen.');return false}
  ls.del('fd_pkce');
  if(err){toast('Inloggningen avbröts');return false}
  try{await PROV[pk.p].exchange(code,pk.v);ls.set('fd_provider',pk.p);toast(`Inloggad med ${PROV[pk.p].name}`);return true}
  catch(e){toast('Inloggningen misslyckades: '+e.message);return false}
}
/* En säkerhetskopia per dag av dagboksfilen, de senaste sju sparas. txt kan vara en funktion som hämtar filen, om den inte redan är nedladdad */
async function cloudBackup(P,files,txt){
  const name='fiskedagbok-backup-'+todayStr()+'.json';
  if(!files.some(f=>f.name===name)){if(typeof txt==='function')txt=await txt();await P.create(name,new Blob([txt],{type:'application/json'}))}
  const old=files.filter(f=>/^fiskedagbok-backup-\d{4}-\d\d-\d\d\.json$/.test(f.name)&&f.name!==name).sort((a,b)=>b.name.localeCompare(a.name)).slice(6);
  for(const f of old)await P.remove(f.id).catch(()=>{});
}
/* Dagboken i molnet laddas bara ner när den ändrats sedan förra synken. tag är filens innehåll (SHA-256 i Drive) eller version
   (Dropbox, OneDrive), st är [id,updatedAt] för allt i filen. Stämmer inte taggen, eller saknas något här, laddas filen ner som vanligt. */
const CLOUD_KEY='cloud-seen';
async function cloudSeen(P,jf,local){
  if(!jf.tag)return null;
  const c=(await getOne('meta',CLOUD_KEY).catch(()=>null))?.v;
  if(!c||c.f!==P.id+':'+jf.id||c.tag!==jf.tag||!Array.isArray(c.st))return null;
  return c.st.every(([id,t])=>{const l=local.get(id);return l&&(l.updatedAt||'')>=t})?c.st.map(([id,updatedAt])=>({id,updatedAt})):null;
}
const cloudSave=(P,jf,tag,list)=>put('meta',{k:CLOUD_KEY,v:{f:P.id+':'+jf.id,tag:tag||'',st:list.map(p=>[p.id,p.updatedAt||''])}}).catch(()=>{});
async function sync(){
  const P=activeP();
  if(syncing||!P)return;
  if(!navigator.onLine){syncUI();return}
  if(!P.ready()){syncUI();return}
  clearTimeout(syncTimer);syncPend=false;syncAbort=new AbortController();
  syncing=true;syncErr='';syncMsg='Synkar…';syncUI();
  try{
    await P.ensure();
    const started=new Date().toISOString();
    let files,byName,merged,needed,done=false;
    for(let attempt=0;attempt<4&&!done;attempt++){
      files=await P.list();
      byName=new Map(files.map(f=>[f.name,f]));
      const jf=byName.get('fiskedagbok.json');
      let remote=[],txt='',ver=null;
      const m=new Map(all.filter(p=>!p.sample).map(p=>[p.id,p]));
      const seen=jf?await cloudSeen(P,jf,m):null;
      if(jf)ver=jf.version;
      if(seen)remote=seen;
      else if(jf){
        txt=await P.getText(jf.id);
        let j;try{j=JSON.parse(txt)}catch{throw new Error(`Dagboken i ${P.name} gick inte att läsa. Inget skrevs över.`)}
        if(!j||!Array.isArray(j.passes))throw new Error(`Dagboken i ${P.name} har fel format. Inget skrevs över.`);
        remote=j.passes;
      }
      const rm=new Map(remote.map(p=>[p.id,p]));
      let pushNeeded=!jf;
      for(const r of remote){const l=m.get(r.id);if(!l||(r.updatedAt||'')>(l.updatedAt||'')){m.set(r.id,r);await put('passes',r)}}
      for(const [id,l] of m){const r=rm.get(id);if(!r||(l.updatedAt||'')>(r.updatedAt||''))pushNeeded=true}
      merged=[...m.values()];
      needed=new Set(merged.filter(p=>!p.deleted).flatMap(blobIds));
      const localIds=new Set(await getKeys('photos'));
      const up=[...localIds].filter(id=>needed.has(id)&&!byName.has('photo-'+id+'.jpg'));
      const down=[...needed].filter(id=>!localIds.has(id)&&byName.has('photo-'+id+'.jpg'));
      if(up.length||down.length){syncBig=true;syncAwake()}
      for(let i=0;i<up.length;i++){syncMsg=`Laddar upp bild ${i+1}/${up.length}…`;syncUI();const ph=await getOne('photos',up[i]);const f=await P.create('photo-'+up[i]+'.jpg',ph.blob);byName.set(f.name,f);syncTries=0;syncBeat++}
      for(let i=0;i<down.length;i++){syncMsg=`Hämtar bild ${i+1}/${down.length}…`;syncUI();const b=await P.getBlob(byName.get('photo-'+down[i]+'.jpg').id);await put('photos',{id:down[i],blob:b});syncTries=0;syncBeat++}
      // needed räknades ut innan bilderna fördes över. Pass som sparats sedan dess finns i all, så deras bilder får inte städas bort.
      const busy=busyBlobIds();for(const p of all)if(!p.deleted)for(const id of blobIds(p))busy.add(id);
      for(const id of localIds)if(!needed.has(id)&&!busy.has(id)){await del('photos',id);urlCache.delete(id)}
      if(pushNeeded){
        syncMsg='Sparar dagboken…';syncUI();
        const body=new Blob([JSON.stringify({app:'fiskedagbok',version:2,updatedAt:started,passes:merged})],{type:'application/json'});
        if(jf){
          await cloudBackup(P,files,txt||(()=>P.getText(jf.id)));
          let tag;try{tag=await P.update(jf.id,body,ver)}catch(e){if(e.message==='conflict'){syncMsg='En annan enhet sparade samtidigt, slår ihop igen…';syncUI();continue}throw e}
          await cloudSave(P,jf,tag,merged);
        }else await P.create('fiskedagbok.json',body);
      }else if(!seen)await cloudSave(P,jf,jf.tag,remote);
      done=true;
    }
    if(!done)throw new Error('En annan enhet sparar just nu. Försök igen om en stund.');
    for(const p of all)if(!p.deleted&&!p.sample)for(const id of blobIds(p))needed.add(id);   // även det som sparats under synken
    for(const f of files)if(f.name.startsWith('photo-')){const id=f.name.slice(6,-4);if(!needed.has(id)&&Date.now()-Date.parse(f.modifiedTime)>864e5)await P.remove(f.id).catch(()=>{})}
    // behåll ändringar som gjordes i appen medan synken pågick
    const fin=new Map(merged.map(p=>[p.id,p]));
    for(const x of all)if(!x.sample){const f=fin.get(x.id);if(!f||(x.updatedAt||'')>(f.updatedAt||''))fin.set(x.id,x)}
    let keep=all.filter(p=>p.sample);
    if(keep.length&&merged.some(p=>!p.deleted)){for(const x of keep)await del('passes',x.id);keep=[]}
    all=[...fin.values(),...keep];refresh();try{await nameIndivs()}catch(e){console.error(e)}
    ls.set('fd_last',started);ls.set('fd_lastshow',new Date().toISOString());
    syncing=false;syncMsg='';syncTries=0;syncAsleep();render();
    if(all.some(x=>!x.sample&&(x.updatedAt||'')>started))setTimeout(autoSync,500);
  }catch(e){
    const net=isNetErr(e),hid=document.visibilityState!=='visible';
    syncing=false;syncMsg='';syncAsleep();
    if(net){
      // det som redan laddats upp ligger kvar, så nästa försök tar bara resten
      syncPend=true;
      if(syncTries<SYNC_WAIT.length){syncTimer=setTimeout(sync,SYNC_WAIT[syncTries++]);syncUI();return}
      syncTries=0;if(hid||!navigator.onLine){syncUI();return}
    }
    syncErr=e.message==='login'?'':net?`Ingen kontakt med ${P.name}. Tryck Synka för att försöka igen.`:e.message;
    if(syncErr&&!e.stored)toast('Synk misslyckades: '+syncErr);syncUI()}
}
const autoSync=()=>{const P=activeP();if(P&&P.ready())sync();else syncUI()};
async function loginAndSync(){const P=activeP();if(!P){setTab('sync');return}
  if(!P.ready()&&inAppBrowser()&&!await iabHelp('login',P.name))return;
  try{if(!P.ready())await P.login();await sync()}catch(e){toast(e.message==='login'?'Logga in igen':e.message)}}
/* Öppnad i en annan apps webbläsare (Messenger m.fl.): Google stoppar inloggning där (sidan blir vit), och det som sparas
   stannar i den appen. Rutan visar hur man öppnar sidan i Chrome/Safari. Ger true om användaren väljer att fortsätta ändå. */
function iabHelp(why,prov){
  const app=inAppBrowser(),d=$('#iabDlg'),url=redirectUri(),u=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1;
  const andr=/Android/.test(u)||/Android/.test(ls.get('fd_iabtest')||'');
  const intent='intent://'+url.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(url)+';end';
  const ext=ios?'Safari':andr?'Chrome':'din vanliga webbläsare';
  return new Promise(res=>{
    $('#iabBody').innerHTML=`<h2 id="iabTitle" tabindex="-1">Öppna i ${esc(ext)}</h2>
      <p>Metedagboken är öppnad inuti ${esc(app)}. ${why==='login'?`Där fungerar inte inloggningen${prov?' till '+esc(prov):''}: Google stoppar inloggning i andra appars webbläsare, så sidan blir vit om du väljer Fortsätt med Google.`:'Där fungerar inte allt, till exempel inloggning med Google för synken.'}</p>
      <p>Det du sparar här stannar dessutom i ${esc(app)}s webbläsare och syns inte när du öppnar appen i ${esc(ext)}.</p>
      <div class="row wbtns iabbtns">${andr?`<a class="btn primary" id="iabChrome" href="${esc(intent)}">Öppna i Chrome</a>`:ios?`<a class="btn primary" id="iabSafari" href="${esc('x-safari-'+url)}">Öppna i Safari</a>`:''}<button type="button" class="btn" id="iabCopy">Kopiera länken</button></div>
      <p class="sub">Fungerar inte knappen? Tryck på <b>⋯</b> uppe till höger och välj <b>Öppna i extern webbläsare</b> (eller Öppna i ${esc(ext)}). Du kan också kopiera länken och klistra in den i ${esc(ext)}. Lägg gärna till appen på hemskärmen därifrån.</p>
      <div class="row wbtns">${why==='login'?'<button type="button" class="btn" id="iabGo">Försök ändå</button>':''}<button type="button" class="btn" id="iabClose">${why==='login'?'Avbryt':'Stäng'}</button></div>`;
    let out=false;const done=v=>{out=v;d.close()};
    d.onclose=()=>{d.onclose=null;res(out)};
    $('#iabCopy').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('Länken är kopierad')}catch{prompt('Kopiera länken:',url)}};
    $('#iabClose').onclick=()=>done(false);
    const g=$('#iabGo');if(g)g.onclick=()=>done(true);
    if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}
  })}
/* "i dag 21:14", "i går 21:14" eller "3 dec 21:14" (med år om det inte är i år). */
function syncWhen(t){const d=localDate(t),hm=t.toTimeString().slice(0,5);if(d===todayStr())return 'i dag '+hm;if(d===addDays(todayStr(),-1))return 'i går '+hm;
  return t.getDate()+' '+MON[t.getMonth()]+(t.getFullYear()!==new Date().getFullYear()?' '+t.getFullYear():'')+' '+hm}
function syncUI(){
  const dot=$('#syncDot'),txt=$('#syncTxt');
  const last=ls.get('fd_lastshow');const t=last?new Date(last):null;
  const tstr=t?syncWhen(t):'';
  const n=unsynced();
  dot.className='dot';
  if(!navigator.onLine){txt.textContent=unsynced()?`Offline · ${unsynced()} väntar`:'Offline';dot.classList.add('warn')}
  else if(!activeP()){txt.textContent='Synk av'}
  else if(syncing){txt.textContent=syncMsg||'Synkar…';dot.classList.add('warn')}
  else if(syncPend&&!syncErr&&activeP().ready()){txt.textContent='Synken fortsätter strax…';dot.classList.add('warn')}
  else if(syncErr){txt.textContent='Synkfel';dot.classList.add('warn')}
  else if(!activeP().ready()){txt.textContent=n?`${n} osynkade · Synka`:'Synka';dot.classList.add(n?'warn':'x')}
  else if(n){txt.textContent=`${n} osynkade`;dot.classList.add('warn')}
  else{txt.textContent=tstr?'Synkad '+tstr:'Synkad';dot.classList.add('ok')}
  if(ui.tab==='sync')renderSyncBox();
}
function renderSync(){
  $('#cidInput').value=ls.get('fd_cid')||'';
  $('#originInfo').innerHTML=`Den här sidans adress (för Authorized JavaScript origins): <code>${esc(location.origin)}</code>`;
  $('#dbxKeyInput').value=ls.get('fd_dbxkey')||'';$('#odIdInput').value=ls.get('fd_odid')||'';
  document.querySelectorAll('.redirInfo').forEach(e=>e.textContent=redirectUri());
  if(!activeP())$('#cidBox').open=true;
  renderSyncBox();storageInfo();
}
/* Förklaring av synkalternativen för användaren */
const PROV_INFO={
  google:{who:'För dig som har ett Google-konto (Gmail).',
    pros:['Samma inloggning ger tillgång till dina bilder i Google Foto','Dagboken ligger i en dold appmapp i din Google Drive'],
    cons:['Inloggningen gäller ungefär en timme, sedan trycker du Synka för att logga in igen','Google visar en varning om att appen inte är granskad, välj Avancerat → Fortsätt','Medan appen är i testläge kan bara konton som appens ägare godkänt logga in']},
  dropbox:{who:'För dig som har eller kan skapa ett gratis Dropbox-konto.',
    pros:['Du förblir inloggad, synken sker automatiskt','Dagboken och dagliga säkerhetskopior syns i Dropbox under Appar/Metedagboken','Fungerar lika bra på iPhone, Android och dator'],
    cons:['Gratiskontot har 2 GB, vilket räcker för många tusen bilder','Bilder från Google Foto kräver ändå Google-inloggning']},
  onedrive:{who:'För dig som har ett Microsoft-konto (Outlook, Hotmail, Live eller Windows-inloggning).',
    pros:['Gratiskontot har 5 GB','Dagboken och dagliga säkerhetskopior syns i OneDrive under Appar/Metedagboken'],
    cons:['Inloggningen behöver förnyas ungefär en gång per dygn, det är Microsofts regel för webbappar','Bilder från Google Foto kräver ändå Google-inloggning']},
};
const PROV_COMMON='För alla alternativ gäller: dagboken sparas i ditt eget konto och ingen annan, inte heller den som driver Metedagboken, kan se den. Du kan logga appen offline, och allt synkas när nätet är tillbaka. Krockskydd och en daglig säkerhetskopia ingår.';
function provInfoHtml(p,full){const i=PROV_INFO[p.id];if(!i)return '';
  return `<div class="pinfo">${full?`<b>${esc(p.name)}</b> `:''}<span class="sub">${esc(i.who)}</span><ul>${i.pros.map(x=>`<li class="pro">${esc(x)}</li>`).join('')}${i.cons.map(x=>`<li class="con">${esc(x)}</li>`).join('')}</ul></div>`}
function renderSyncBox(){
  const b=$('#syncBox');const last=ls.get('fd_lastshow');const n=unsynced();
  const avail=Object.values(PROV).filter(p=>p.configured());
  if(!avail.length){b.innerHTML='<div class="notice"><span>Synk är inte aktiverad. Gör inställningen för någon av tjänsterna nedan (görs en gång).</span></div>';return}
  const P=activeP();
  b.innerHTML=`${avail.length>1?`<p style="margin:0 0 6px;font-weight:600">Synka via</p><div class="seg" role="group" aria-label="Synka via" style="margin:0 0 10px">${avail.map(p=>`<button type="button" data-prov="${p.id}" aria-pressed="${p===P}">${esc(p.name)}</button>`).join('')}</div>`:''}
  <div class="notice"><span>${syncing?esc(syncMsg):syncPend&&!syncErr&&P.ready()?'Synken avbröts och fortsätter strax.':P.ready()?`Inloggad med ${esc(P.name)}. ${last?'Senast synkad '+esc(syncWhen(new Date(last))):'Inte synkad än'}.`:`Inte inloggad med ${esc(P.name)} på den här enheten.`}${n?` ${n} ändring${n>1?'ar':''} väntar.`:''}${syncErr?` <span class="err">${esc(syncErr)}</span>`:''}</span>
    <span class="row"><button class="btn small primary" id="sNow" ${syncing?'disabled':''}>${P.ready()?'Synka nu':'Logga in och synka'}</button>${P.ready()?'<button class="btn small" id="sOut">Logga ut</button>':''}</span></div>`;
  b.insertAdjacentHTML('beforeend',`${provInfoHtml(P,false)}${avail.length>1?`<details class="pcompare"><summary>Jämför alternativen</summary><div class="pgrid">${avail.map(p=>provInfoHtml(p,true)).join('')}</div><p class="sub">${esc(PROV_COMMON)}</p></details>`:`<p class="sub">${esc(PROV_COMMON)}</p>`}<p class="sub">Utan synk fungerar appen ändå, men bara på en enhet. Exportera då en säkerhetskopia ibland.</p>`);
  if(inAppBrowser()){b.insertAdjacentHTML('afterbegin',`<div class="notice iabnote"><span>⚠️ Appen är öppnad inuti ${esc(inAppBrowser())}. Där fungerar inte inloggning med Google. Öppna den i Chrome eller Safari först.</span><span class="row"><button type="button" class="btn small primary" id="iabOpen">Visa hur</button></span></div>`);$('#iabOpen').onclick=()=>iabHelp('start')}
  $('#sNow').onclick=loginAndSync;
  const o=$('#sOut');if(o)o.onclick=()=>{P.logout();syncErr='';syncUI();renderSyncBox()};
  b.querySelectorAll('[data-prov]').forEach(x=>x.onclick=()=>{if(x.dataset.prov===P.id)return;ls.set('fd_provider',x.dataset.prov);syncErr='';
    toast(`Synkar nu via ${PROV[x.dataset.prov].name}. Logga in för att flytta dit dagboken.`);syncUI();renderSyncBox()});
}
let gpCancel=false;
async function pickGooglePhotos(){
  const st=$('#gpStatus'),myE=E;let win=null;gpCancel=false;
  if(!tokenValid()&&inAppBrowser()&&!await iabHelp('login','Google'))return;
  if(tokenValid())win=window.open('','gphotos');
  try{
    await login();
    st.textContent='Öppnar Google Foto…';
    const s=await (await gfetch('https://photospicker.googleapis.com/v1/sessions',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json();
    const uri=s.pickerUri+'/autoclose';
    if(win&&!win.closed)win.location.href=uri;else win=window.open(uri,'gphotos');
    st.innerHTML=`Välj bilder i Google Foto och tryck Klar. ${win?'':`<a class="btn small" href="${esc(uri)}" target="_blank" rel="noopener">Öppna Google Foto</a>`} <button type="button" class="btn small" id="gpCancel">Avbryt</button>`;
    $('#gpCancel').onclick=()=>{gpCancel=true};
    const iv=(parseFloat(s.pollingConfig?.pollInterval)||4)*1000,deadline=Date.now()+(parseFloat(s.pollingConfig?.timeoutIn)||900)*1000;
    let sess=s;
    while(!sess.mediaItemsSet){if(gpCancel||E!==myE||Date.now()>deadline)throw new Error('Avbrutet');await sleep(iv);sess=await (await gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id)).json()}
    let items=[],pt='';do{const j=await (await gfetch(`https://photospicker.googleapis.com/v1/mediaItems?sessionId=${s.id}&pageSize=100${pt?'&pageToken='+pt:''}`)).json();items.push(...(j.mediaItems||[]));pt=j.nextPageToken}while(pt);
    items=items.filter(i=>i.type!=='VIDEO'&&i.mediaFile?.baseUrl);
    for(let i=0;i<items.length;i++){if(E!==myE)return;st.textContent=`Hämtar bild ${i+1} av ${items.length}…`;
      const b=await (await gfetch(items[i].mediaFile.baseUrl+'=w2048-h2048')).blob();let h=null;
      if(items[i].createTime){const d=new Date(items[i].createTime);h={date:localDate(d)+' '+d.toTimeString().slice(0,5)};E.hints.push(h)}
      await addBlob(await shrink(b),h);
      renderPhotos()}
    gfetch('https://photospicker.googleapis.com/v1/sessions/'+s.id,{method:'DELETE'}).catch(()=>{});
    st.textContent=`${items.length} bild${items.length===1?'':'er'} hämtade från Google Foto.`;showHint();
  }catch(e){
    if(win&&!win.closed&&gpCancel)win.close();
    if(E===myE)st.innerHTML=`<span class="err">${esc(e.message==='login'?'Logga in igen och försök på nytt.':e.message==='Failed to fetch'?'Bilden gick inte att hämta från Google Foto i den här webbläsaren. Använd Ladda upp bilder istället.':e.message)}</span>`;
  }
}
