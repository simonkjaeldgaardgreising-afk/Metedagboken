// Låtsasversioner av Google (inloggning, Drive, Foto), Open-Meteo och kartbiblioteket,
// så att testerna kan köras utan nät och utan riktiga konton.
'use strict';
const fs = require('fs');
const path = require('path');

const PNG = fs.readFileSync(path.join(__dirname, '..', 'icon-192.png'));

// Minimal stand-in för Leaflet som registrerar anrop och klickhanterare
const LEAFLET_STUB = `(function(){window.__mapCalls=[];const obj=k=>{const o={_h:{},addTo(){return o},setView(){return o},fitBounds(){return o},
on(ev,f){o._h[ev]=f;if(k==='map')window.__map=o;return o},off(ev){delete o._h[ev];return o},removeLayer(){return o},remove(){},setLatLng(){return o},
bindPopup(){return o},bindTooltip(){return o}};return o};
window.L={map:()=>obj('map'),tileLayer:u=>{window.__mapCalls.push('tile:'+u);return obj()},layerGroup:()=>obj(),marker:()=>obj(),circleMarker:()=>obj(),
polyline:()=>obj(),polygon:p=>{window.__mapCalls.push('polygon:'+p.length);return obj()},control:{layers:()=>{window.__mapCalls.push('layers');return obj()}}}})();`;

function createDrive() {
  const files = new Map(); let fid = 0;
  return { files, hooks: {}, writes: 0,
    json() { const f = [...files.values()].find(f => f.name === 'fiskedagbok.json'); return f ? JSON.parse(f.body.toString()) : null; },
    file(name) { return [...files.values()].find(f => f.name === name); },
    names() { return [...files.values()].map(f => f.name).filter(n => !n.startsWith('photo-')).sort(); },
    add(name, body) { const id = 'f' + (++fid); files.set(id, { id, name, body, mt: new Date().toISOString(), v: 1 }); return id; } };
}

async function setup(ctx, drive) {
  await ctx.route(/fonts\.g|openstreetmap|arcgisonline/, r => r.abort());
  await ctx.route(/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.js/, r => r.fulfill({ contentType: 'text/javascript', body: LEAFLET_STUB }));
  await ctx.route(/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.css/, r => r.fulfill({ contentType: 'text/css', body: '' }));
  await ctx.route(/accounts\.google\.com\/gsi/, r => r.fulfill({ contentType: 'text/javascript',
    body: `window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){setTimeout(()=>o.callback({access_token:'tok',expires_in:3600}),10)}}),revoke(){}}}}` }));
  await ctx.route(/open-meteo/, r => {
    const u = new URL(r.request().url());
    if (u.host.startsWith('geocoding')) return r.fulfill({ json: { results: [{ name: 'Testsjön', latitude: 56.9, longitude: 14.8, admin1: 'Testlän', country_code: 'SE' }] } });
    const s = u.searchParams.get('start_date'), e = u.searchParams.get('end_date'), days = [];
    if (!s) { for (let i = -1; i < 7; i++) days.push(new Date(Date.now() + i * 864e5).toISOString().slice(0, 10)); }
    else { let d = new Date(s + 'T12:00:00Z'); const end = new Date(e + 'T12:00:00Z'); while (d <= end) { days.push(d.toISOString().slice(0, 10)); d = new Date(d.getTime() + 864e5); } }
    const H = { time: [], temperature_2m: [], pressure_msl: [], wind_speed_10m: [], wind_gusts_10m: [], wind_direction_10m: [], cloud_cover: [], precipitation: [], relative_humidity_2m: [], weather_code: [] };
    let k = 0;
    for (const d of days) for (let h = 0; h < 24; h++) { k++; H.time.push(`${d}T${String(h).padStart(2, '0')}:00`); H.temperature_2m.push(5 + h / 3); H.pressure_msl.push(1012 + 8 * Math.sin(k / 14));
      H.wind_speed_10m.push(2 + (k % 7)); H.wind_gusts_10m.push(9); H.wind_direction_10m.push((k * 20) % 360); H.cloud_cover.push((k * 13) % 100); H.precipitation.push(k % 11 ? 0 : .6); H.relative_humidity_2m.push(80); H.weather_code.push(k % 11 ? 3 : 61); }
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
    if (u.pathname === '/drive/v3/files' && m === 'GET') return r.fulfill({ json: { files: [...drive.files.values()].map(f => ({ id: f.id, name: f.name, modifiedTime: f.mt, version: String(f.v) })) } });
    const mm = u.pathname.match(/files\/(\w+)/);
    if (m === 'GET' && mm) { const f = drive.files.get(mm[1]); if (!f) return r.fulfill({ status: 404, body: '' });
      if (u.searchParams.get('alt') !== 'media') return r.fulfill({ json: { id: f.id, version: String(f.v), modifiedTime: f.mt } });
      if (drive.hooks.onGet) drive.hooks.onGet(f); return r.fulfill({ body: f.body }); }
    if (m === 'POST') { const s = req.postDataBuffer().toString('latin1'); const name = s.match(/"name":"([^"]+)"/)[1];
      const boundary = s.split('\r\n')[0], part = s.split(boundary)[2], i = part.indexOf('\r\n\r\n');
      const id = drive.add(name, Buffer.from(part.slice(i + 4, part.length - 2), 'latin1')); return r.fulfill({ json: { id, name, modifiedTime: new Date().toISOString() } }); }
    if (m === 'PATCH') { const f = drive.files.get(mm[1]); f.body = req.postDataBuffer(); f.v++; f.mt = new Date().toISOString(); drive.writes++; return r.fulfill({ json: { id: f.id } }); }
    if (m === 'DELETE') { drive.files.delete(mm[1]); return r.fulfill({ status: 204 }); }
    r.fulfill({ status: 404, body: '' });
  });
}
module.exports = { setup, createDrive, PNG };
