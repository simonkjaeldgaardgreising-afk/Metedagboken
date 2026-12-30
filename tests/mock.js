// Låtsasversioner av Google (inloggning, Drive, Foto), Open-Meteo och kartbiblioteket,
// så att testerna kan köras utan nät och utan riktiga konton.
'use strict';
const fs = require('fs');
const path = require('path');
const sha = b => require('crypto').createHash('sha256').update(b).digest('hex');

const PNG = fs.readFileSync(path.join(__dirname, '..', 'icon-192.png'));

// Minimal stand-in för Leaflet som registrerar anrop och klickhanterare
const LEAFLET_STUB = `(function(){window.__mapCalls=[];const obj=k=>{const o={_h:{},addTo(){return o},setView(){return o},fitBounds(){return o},
on(ev,f){o._h[ev]=f;if(k==='map')window.__map=o;return o},off(ev){delete o._h[ev];return o},removeLayer(){return o},remove(){},setLatLng(){return o},
bindPopup(){return o},bindTooltip(){return o},invalidateSize(){return o},setContent(c){window.__popup=c;return o},openOn(){return o}};return o};
window.L={map:()=>obj('map'),tileLayer:u=>{window.__mapCalls.push('tile:'+u);return obj()},layerGroup:()=>obj(),marker:()=>obj(),circleMarker:()=>obj(),circle:()=>obj(),divIcon:()=>({}),
polyline:()=>{window.__mapCalls.push('polyline');return obj()},imageOverlay:(u,b)=>{window.__mapCalls.push('imageOverlay');return obj()},popup:()=>obj(),polygon:p=>{window.__mapCalls.push('polygon:'+p.length);return obj()},control:{layers:()=>{window.__mapCalls.push('layers');return obj()}}}})();`;

const wxOpts = { dir: null };
function createDrive() {
  const files = new Map(); let fid = 0;
  return { files, hooks: {}, writes: 0, reads: 0,
    json() { const f = [...files.values()].find(f => f.name === 'fiskedagbok.json'); return f ? JSON.parse(f.body.toString()) : null; },
    file(name) { return [...files.values()].find(f => f.name === name); },
    names() { return [...files.values()].map(f => f.name).filter(n => !n.startsWith('photo-')).sort(); },
    add(name, body) { const id = 'f' + (++fid); files.set(id, { id, name, body, mt: new Date().toISOString(), v: 1 }); return id; } };
}

async function setup(ctx, drive, opts = {}) {
  // Välkomstrutan och nyheten räknas som redan visade, utom i testet för just dem.
  if (!opts.welcome) {
    const m = require('fs').readFileSync(require('path').join(__dirname, '..', 'app.js'), 'utf8').match(/const NYHETER=\[\s*\{id:'([^']+)'/);
    await ctx.addInitScript(id => { localStorage.setItem('fd_welcome', '1'); if (id) localStorage.setItem('fd_news', id); }, m ? m[1] : '');
  }
  // Testerna fyller i alla fält, så formuläret är avancerat om inte testet själv valt annat.
  await ctx.addInitScript(() => { try { const p = JSON.parse(localStorage.getItem('fd_prefs') || '{}'); if (!p.form) { p.form = 'avancerad'; localStorage.setItem('fd_prefs', JSON.stringify(p)); } } catch {} });
  await ctx.route(/fonts\.g|openstreetmap|arcgisonline/, r => r.abort());
  await ctx.route(/vendor\/leaflet\/leaflet\.js/, r => r.fulfill({ contentType: 'text/javascript', body: LEAFLET_STUB }));
  await ctx.route(/vendor\/leaflet\/leaflet\.css/, r => r.fulfill({ contentType: 'text/css', body: '' }));
  await ctx.route(/accounts\.google\.com\/gsi/, r => r.fulfill({ contentType: 'text/javascript',
    body: `window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){setTimeout(()=>o.callback({access_token:'tok',expires_in:3600}),10)}}),revoke(){}}}}` }));
  // Väderservern (wxOpen) svarar inte här, så testerna går på reserven Open-Meteo. Den provas i 'Vädret i Sverige från egen server'
  await ctx.route(/metedagboken-vader\./, r => r.abort());
  await ctx.route(/open-meteo/, r => {
    const u = new URL(r.request().url());
    if (u.host.startsWith('geocoding')) return r.fulfill({ json: { results: [{ name: 'Testsjön', latitude: 56.9, longitude: 14.8, admin1: 'Testlän', country_code: 'SE' }] } });
    const s = u.searchParams.get('start_date'), e = u.searchParams.get('end_date'), days = [];
    if (!s) { const pd = +(u.searchParams.get('past_days') || 1), fd = +(u.searchParams.get('forecast_days') || 7); for (let i = -pd; i < fd; i++) days.push(new Date(Date.now() + i * 864e5).toISOString().slice(0, 10)); }
    else { let d = new Date(s + 'T12:00:00Z'); const end = new Date(e + 'T12:00:00Z'); while (d <= end) { days.push(d.toISOString().slice(0, 10)); d = new Date(d.getTime() + 864e5); } }
    const H = { time: [], temperature_2m: [], pressure_msl: [], wind_speed_10m: [], wind_gusts_10m: [], wind_direction_10m: [], cloud_cover: [], precipitation: [], relative_humidity_2m: [], weather_code: [] };
    let k = 0;
    for (const d of days) for (let h = 0; h < 24; h++) { k++; H.time.push(`${d}T${String(h).padStart(2, '0')}:00`); H.temperature_2m.push(5 + h / 3); H.pressure_msl.push(1012 + 8 * Math.sin(k / 14));
      H.wind_speed_10m.push(2 + (k % 7)); H.wind_gusts_10m.push(9); H.wind_direction_10m.push(wxOpts.dir != null ? wxOpts.dir : (k * 20) % 360); H.cloud_cover.push((k * 13) % 100); H.precipitation.push(k % 11 ? 0 : .6); H.relative_humidity_2m.push(80); H.weather_code.push(k % 11 ? 3 : 61); }
    r.fulfill({ json: { hourly: H, daily: { time: days, sunrise: days.map(d => d + 'T05:30'), sunset: days.map(d => d + 'T20:00') } } });
  });
  await ctx.route(/googleapis\.com|googleusercontent\.com/, async r => {
    const req = r.request(), u = new URL(req.url()), m = req.method();
    if (u.host === 'photospicker.googleapis.com') {
      if (m === 'POST') return r.fulfill({ json: { id: 'S1', pickerUri: 'https://photos.google.com/picker/S1', pollingConfig: { pollInterval: '0.2s', timeoutIn: '60s' } } });
      if (u.pathname.endsWith('/mediaItems')) return r.fulfill({ json: { mediaItems: [{ id: 'm1', type: 'PHOTO', createTime: '2025-06-03T06:14:00Z', mediaFile: { baseUrl: 'https://lh3.googleusercontent.com/img1', mimeType: 'image/png' } }] } });
      return r.fulfill({ json: { id: 'S1', mediaItemsSet: true } });
    }
    if (u.host.startsWith('lh3.')) return r.fulfill({ body: PNG, contentType: 'image/png' });
    if (u.pathname === '/drive/v3/files' && m === 'GET') return r.fulfill({ json: { files: [...drive.files.values()].map(f => ({ id: f.id, name: f.name, modifiedTime: f.mt, version: String(f.v), sha256Checksum: sha(f.body) })) } });
    const mm = u.pathname.match(/files\/(\w+)/);
    if (m === 'GET' && mm) { const f = drive.files.get(mm[1]); if (!f) return r.fulfill({ status: 404, body: '' });
      if (u.searchParams.get('alt') !== 'media') return r.fulfill({ json: { id: f.id, version: String(f.v), modifiedTime: f.mt } });
      if (f.name === 'fiskedagbok.json') drive.reads++; if (drive.hooks.onGet) drive.hooks.onGet(f); return r.fulfill({ body: f.body }); }
    if (m === 'POST') { const s = req.postDataBuffer().toString('latin1'); const name = s.match(/"name":"([^"]+)"/)[1];
      const boundary = s.split('\r\n')[0], part = s.split(boundary)[2], i = part.indexOf('\r\n\r\n');
      const id = drive.add(name, Buffer.from(part.slice(i + 4, part.length - 2), 'latin1')); return r.fulfill({ json: { id, name, modifiedTime: new Date().toISOString() } }); }
    if (m === 'PATCH') { const f = drive.files.get(mm[1]); f.body = req.postDataBuffer(); f.v++; f.mt = new Date().toISOString(); drive.writes++; return r.fulfill({ json: { id: f.id } }); }
    if (m === 'DELETE') { drive.files.delete(mm[1]); return r.fulfill({ status: 204 }); }
    r.fulfill({ status: 404, body: '' });
  });
}
// Gemensam låtsas-molnlagring för Dropbox och OneDrive
function createCloud() {
  const files = new Map(); let n = 0, tok = 0;
  return { files, writes: 0, reads: 0, tokens: new Set(), refreshes: 0, hooks: {},
    newToken() { const t = 'at-' + (++tok); this.tokens.add(t); return t; },
    byName(name) { return [...files.values()].find(f => f.name === name); },
    json() { const f = this.byName('fiskedagbok.json'); return f ? JSON.parse(f.body.toString()) : null; },
    names() { return [...files.values()].map(f => f.name).filter(x => !x.startsWith('photo-')).sort(); },
    put(name, body) { const ex = this.byName(name); if (ex) { ex.body = body; ex.rev++; ex.mt = new Date().toISOString(); return ex; }
      const f = { id: 'id:' + (++n), name, body, rev: 1, mt: new Date().toISOString() }; files.set(f.id, f); return f; } };
}
const redirectBack = (r, extra) => { const u = new URL(r.request().url()); const back = new URL(u.searchParams.get('redirect_uri'));
  back.searchParams.set('code', 'code-' + Date.now()); back.searchParams.set('state', u.searchParams.get('state'));
  r.fulfill({ status: 302, headers: { Location: back.toString() } }); };
const authOk = (cloud, req) => cloud.tokens.has((req.headers()['authorization'] || '').replace('Bearer ', ''));

async function setupDropbox(ctx, cloud) {
  await ctx.route(/www\.dropbox\.com\/oauth2\/authorize/, r => redirectBack(r));
  await ctx.route(/api\.dropboxapi\.com|content\.dropboxapi\.com/, async r => {
    const req = r.request(), u = new URL(req.url());
    if (u.pathname === '/oauth2/token') { const f = new URLSearchParams(req.postData());
      if (f.get('grant_type') === 'refresh_token') cloud.refreshes++;
      return r.fulfill({ json: { access_token: cloud.newToken(), expires_in: 14400, refresh_token: 'dbx-rt', token_type: 'bearer' } }); }
    if (!authOk(cloud, req)) return r.fulfill({ status: 401, json: { error_summary: 'expired_access_token/' } });
    const arg = () => JSON.parse(req.headers()['dropbox-api-arg'] || '{}');
    const meta = f => ({ '.tag': 'file', id: f.id, name: f.name, rev: String(f.rev), server_modified: f.mt });
    if (u.pathname === '/2/files/list_folder') return r.fulfill({ json: { entries: [...cloud.files.values()].map(meta), has_more: false, cursor: 'c' } });
    if (u.pathname === '/2/files/download') { const a = arg(); const f = cloud.files.get(a.path); if (!f) return r.fulfill({ status: 409, json: { error_summary: 'path/not_found/' } });
      if (f.name === 'fiskedagbok.json') cloud.reads++; if (cloud.hooks.onGet) cloud.hooks.onGet(f); return r.fulfill({ body: f.body }); }
    if (u.pathname === '/2/files/upload') { const a = arg(), body = req.postDataBuffer() || Buffer.from('');
      if (a.path.startsWith('id:')) { const f = cloud.files.get(a.path);
        if (a.mode && a.mode['.tag'] === 'update' && String(f.rev) !== String(a.mode.update)) return r.fulfill({ status: 409, json: { error_summary: 'path/conflict/file/' } });
        f.body = body; f.rev++; f.mt = new Date().toISOString(); cloud.writes++; return r.fulfill({ json: meta(f) }); }
      const f = cloud.put(a.path.slice(1), body); return r.fulfill({ json: meta(f) }); }
    if (u.pathname === '/2/files/delete_v2') { const a = JSON.parse(req.postData()); cloud.files.delete(a.path); return r.fulfill({ json: {} }); }
    if (u.pathname === '/2/auth/token/revoke') return r.fulfill({ json: {} });
    r.fulfill({ status: 404, body: '' });
  });
}
async function setupOneDrive(ctx, cloud) {
  await ctx.route(/login\.microsoftonline\.com\/common\/oauth2\/v2\.0\/authorize/, r => redirectBack(r));
  await ctx.route(/login\.microsoftonline\.com\/common\/oauth2\/v2\.0\/token/, r => { const f = new URLSearchParams(r.request().postData());
    if (f.get('grant_type') === 'refresh_token') cloud.refreshes++;
    r.fulfill({ json: { access_token: cloud.newToken(), expires_in: 3600, refresh_token: 'od-rt', token_type: 'Bearer' } }); });
  await ctx.route(/graph\.microsoft\.com/, async r => {
    const req = r.request(), u = new URL(req.url()), m = req.method(), p = decodeURIComponent(u.pathname);
    if (!authOk(cloud, req)) return r.fulfill({ status: 401, json: { error: { message: 'InvalidAuthenticationToken' } } });
    const item = f => ({ id: f.id, name: f.name, eTag: '"' + f.id + ',' + f.rev + '"', lastModifiedDateTime: f.mt, file: {} });
    if (m === 'GET' && p.endsWith('/special/approot/children')) return r.fulfill({ json: { value: [...cloud.files.values()].map(item) } });
    let mm = p.match(/\/special\/approot:\/(.+):\/content$/);
    if (m === 'PUT' && mm) { const f = cloud.put(mm[1], req.postDataBuffer() || Buffer.from('')); return r.fulfill({ json: item(f) }); }
    mm = p.match(/\/items\/([^/]+)\/content$/);
    if (mm && m === 'GET') { const f = cloud.files.get(mm[1]); if (cloud.hooks.onGet) cloud.hooks.onGet(f); return r.fulfill({ body: f.body }); }
    if (mm && m === 'PUT') { const f = cloud.files.get(mm[1]); const im = req.headers()['if-match'];
      if (im && im !== item(f).eTag) return r.fulfill({ status: 412, json: { error: { message: 'Precondition failed' } } });
      f.body = req.postDataBuffer(); f.rev++; f.mt = new Date().toISOString(); cloud.writes++; return r.fulfill({ json: item(f) }); }
    mm = p.match(/\/items\/([^/]+)$/);
    if (mm && m === 'DELETE') { cloud.files.delete(mm[1]); return r.fulfill({ status: 204 }); }
    r.fulfill({ status: 404, body: '' });
  });
}
module.exports = { wxOpts, setup, createDrive, createCloud, setupDropbox, setupOneDrive, PNG };
