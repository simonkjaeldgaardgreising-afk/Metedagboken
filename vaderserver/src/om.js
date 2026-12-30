// Läser enstaka punkter ur Open-Meteos öppna filer (AWS, CC BY 4.0) med tre små hämtningar per fil.
// st räknar hämtningar och byte för mätningen.
import { OmFileReader, OmDataType } from "@openmeteo/file-reader";
import { GRID } from "./rutnat.js";

const BAS = "https://openmeteo.s3.us-west-2.amazonaws.com/data/";
const TIM = 3600;
// Antal timmar per rullande fil (chunk_time_length i modellens meta.json)
const BIT = { metno_nordic_pp: 112, ecmwf_ifs: 504, copernicus_era5: 504, copernicus_era5_land: 504 };

class Bytt extends Error {} // filen skrevs över medan vi läste
class Saknas extends Error {}

class S3 {
  constructor(vag, st) { this.url = BAS + vag; this.st = st; }
  async hamta(range) {
    const h = { range };
    if (this.etag) h["if-match"] = this.etag;
    const r = await fetch(this.url, { headers: h });
    this.st.hamtningar++;
    if (r.status !== 206) {
      await r.body?.cancel();
      if (r.status === 404 || r.status === 403) throw new Saknas(this.url);
      if (r.status === 412) throw new Bytt(this.url);
      throw new Error(`AWS svarade ${r.status}`);
    }
    const b = new Uint8Array(await r.arrayBuffer());
    this.st.byte += b.length;
    return [b, r];
  }
  async oppna() { // filens slut innehåller både trailer och beskrivning
    const [b, r] = await this.hamta("bytes=-1024");
    this.etag = r.headers.get("etag");
    this.storlek = +r.headers.get("content-range").split("/")[1];
    this.slut = b;
    return this;
  }
  async count() { return this.storlek; }
  async getBytes(o, n) {
    const s = o - (this.storlek - this.slut.length);
    if (s >= 0) return this.slut.slice(s, s + n);
    return (await this.hamta(`bytes=${o}-${o + n - 1}`))[0];
  }
  async close() {}
}

// f får en öppnad fil och kan läsa ur den flera gånger. Saknas filen blir svaret null.
async function med(st, vag, f) {
  for (let forsok = 0; ; forsok++) try {
    const r = await OmFileReader.create(await new S3(vag, st).oppna());
    try {
      return await f(ranges => r.read({ type: OmDataType.FloatArray, ranges }), r.getDimensions());
    } finally { r.dispose(); }
  } catch (e) {
    if (e instanceof Saknas) return null;
    if (!(e instanceof Bytt) || forsok === 1) throw e;
  }
}
const las = (st, vag, omraden) => med(st, vag, (las, dim) => {
  const o = omraden(dim);
  return o && las(o);
});

const ett = i => ({ start: i, end: i + 1 });

export async function hojd(st, lat, lon) { // Copernicus DEM 90 m
  const px = lat < 60 ? 800 : 600;
  const rad = Math.floor(lat * 1200 + 90 * 1200) % 1200, kol = Math.floor((lon + 180) * px);
  return (await las(st, `copernicus_dem90/static/lat_${Math.floor(lat)}.om`, () => [ett(rad), ett(kol)]))[0];
}

// Närmaste rutnätspunkt, eller bästa höjd bland nio om höjden skiljer mer än 100 m
export async function punkt(st, modell, lat, lon, elev) {
  const g = GRID[modell], nara = g.near(lat, lon).map(([i, la, lo]) => ({ d: Math.hypot(la - lat, lo - lon), i }));
  const forst = nara.reduce((a, b) => b.d < a.d ? b : a);
  const val = await med(st, `${modell}/static/HSURF.om`, async las => {
    forst.h = (await las([ett(Math.floor(forst.i / g.nx)), ett(forst.i % g.nx)]))[0];
    if (Math.abs(forst.h - elev) <= 100) return forst;
    // De nio punkterna ligger i tre rader om tre intill varandra, så varje rad läses på en gång
    await Promise.all([0, 3, 6].map(async k => {
      const rad = nara.slice(k, k + 3), x = rad[0].i % g.nx;
      const h = await las([ett(Math.floor(rad[0].i / g.nx)), { start: x, end: x + 3 }]);
      rad.forEach((p, i) => { p.h = h[i]; });
    }));
    const b = nara.filter(p => p.h > -999).map(p => [Math.abs(p.h - elev) + p.d * 111 * 30, p]).sort((x, y) => x[0] - y[0])[0];
    return b && b[0] <= 1500 ? b[1] : forst;
  });
  return { i: val.i, h: val.h <= -999 ? 0 : val.h, elev };
}

// n timvärden från t0 (unixtid), saknat blir NaN. Årsfiler går före rullande filer.
export async function serie(st, modell, v, p, t0, n) {
  const ut = new Array(n).fill(NaN), g = GRID[modell], ln = BIT[modell] * TIM;
  const y = Math.floor(p.i / g.nx), x = p.i % g.nx, slut = t0 + (n - 1) * TIM;
  const fyll = async (namn, start) => {
    const a = Math.max(0, (t0 - start) / TIM);
    const d = await las(st, `${modell}/${v}/${namn}.om`, dim => {
      const b = Math.min(dim[2], (t0 - start) / TIM + n);
      return b > a ? [ett(y), ett(x), { start: a, end: b }] : null;
    });
    const o = (start - t0) / TIM + a;
    d?.forEach((q, i) => { if (Number.isNaN(ut[o + i])) ut[o + i] = q; });
  };
  const ar = t => new Date(t * 1e3).getUTCFullYear();
  // Sista årsfilerna är 2022 (IFS) och 2021 (ERA5)
  const sistaAr = { ecmwf_ifs: 2022, copernicus_era5: 2021, copernicus_era5_land: 2021 }[modell] ?? 0;
  for (const a of new Set([ar(t0), ar(slut)])) if (a <= sistaAr) await fyll(`year_${a}`, Date.UTC(a, 0, 1) / 1e3);
  if (ut.some(Number.isNaN))
    for (let c = Math.floor(t0 / ln); c <= Math.floor(slut / ln); c++) await fyll(`chunk_${c}`, c * ln);
  const plus = v === "temperature_2m" || v === "dew_point_2m" ? (p.h - p.elev) * .0065 : 0;
  const pa = v === "pressure_msl" && ut.some(q => q > 2000) ? 100 : 1;
  return ut.map(q => q / pa + plus);
}
