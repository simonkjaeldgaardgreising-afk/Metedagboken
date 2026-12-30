// GET /prognos?lat=59.45&lon=16.8&fran=<unixtid>&timmar=168
// GET /historik?lat=…&lon=…&fran=…&timmar=96
// Servern får bara plats och tid, och sparar ingenting.
import { WorkerEntrypoint } from "cloudflare:workers";
import { hojd, punkt, serie } from "./om.js";
import { HOURLY, RAW, EXTRA, harled, metKod, blanda } from "./vader.js";

const MET = HOURLY.filter(v => v !== "weather_code");
// Två variabler per del: gratisnivån ger 10 ms processortid och 50 hämtningar per del, högst 32 delar per förfrågan
const grupper = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const mat = async f => {
  const st = { hamtningar: 0, byte: 0 }, svar = await f(st);
  return { svar, ...st };
};

export class Del extends WorkerEntrypoint {
  punkter(lat, lon, modeller) {
    return mat(async st => {
      const elev = await hojd(st, lat, lon);
      return Object.fromEntries(await Promise.all(modeller.map(async m => [m, await punkt(st, m, lat, lon, elev)])));
    });
  }
  serier(modell, variabler, p, t0, n) {
    return mat(async st => Object.fromEntries(await Promise.all(
      variabler.map(async v => [v, await serie(st, modell, v, p, t0, n)]))));
  }
}

// Servern anropar sig själv (ctx.exports), så att arbetet delas upp och varje del har egna gränser
async function hamta(del, st, modell, variabler, p, t0, n) {
  const delar = await Promise.all(grupper(variabler, st.per).map(g => del.serier(modell, g, p, t0, n)));
  delar.forEach(d => bokfor(st, d));
  return Object.assign({}, ...delar.map(d => d.svar));
}
const bokfor = (st, d) => { st.delar++; st.hamtningar += d.hamtningar; st.byte += d.byte; };

async function prognos(del, st, lat, lon, t0, n) {
  const P = await del.punkter(lat, lon, ["metno_nordic_pp", "ecmwf_ifs"]);
  bokfor(st, P);
  const { metno_nordic_pp: pm, ecmwf_ifs: pi } = P.svar;
  const [met, raw] = await Promise.all([
    hamta(del, st, "metno_nordic_pp", MET, pm, t0, n), hamta(del, st, "ecmwf_ifs", [...RAW, ...EXTRA], pi, t0, n)]);
  met.weather_code = metKod(met);
  const ifs = harled(raw, pi);
  // vindriktning kan inte blandas som ett vanligt medelvärde
  return Object.fromEntries(HOURLY.map(v =>
    [v, blanda(met[v], ifs[v], v !== "weather_code" && v !== "wind_direction_10m")]));
}

async function historik(del, st, lat, lon, t0, n) {
  const raw = {};
  let kvar = RAW, pi, elev;
  for (const m of ["ecmwf_ifs", "copernicus_era5_land", "copernicus_era5"]) {
    // ECMWF IFS börjar 2017
    if (m === "ecmwf_ifs" && t0 + n * 3600 < Date.UTC(2017, 0, 1) / 1e3) {
      const P = await del.punkter(lat, lon, [m]);
      bokfor(st, P); pi = P.svar[m];
      continue;
    }
    const vill = m === "copernicus_era5_land" ? kvar.filter(v => v === "temperature_2m" || v === "dew_point_2m") : kvar;
    if (vill.length) {
      const P = await del.punkter(lat, lon, [m]);
      bokfor(st, P);
      if (m === "ecmwf_ifs") pi = P.svar[m];
      const d = await hamta(del, st, m, vill, P.svar[m], t0, n);
      for (const v in d) raw[v] = raw[v] ? raw[v].map((q, i) => Number.isNaN(q) ? d[v][i] : q) : d[v];
    }
    kvar = RAW.filter(v => !raw[v] || raw[v].some(Number.isNaN));
    if (!kvar.length) break;
  }
  return harled(raw, pi);
}

const svara = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), {
  status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "x-robots-tag": "noindex", ...extra } });

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), tal = k => u.searchParams.has(k) ? +u.searchParams.get(k) : NaN;
    if (req.method !== "GET") return svara({ fel: "Bara GET" }, 405);
    const f = { "/prognos": prognos, "/historik": historik }[u.pathname];
    if (!f) return svara({ fel: "Finns inte" }, 404);
    const lat = tal("lat"), lon = tal("lon"), t0 = tal("fran"), n = tal("timmar");
    if (!(lat >= 54.9 && lat <= 70 && lon >= 10 && lon <= 25)) return svara({ fel: "Platsen ligger utanför Sverige" }, 400);
    if (!(Number.isInteger(t0 / 3600) && t0 >= -9e8 && Number.isInteger(n) && n > 0 && n <= 240))
      return svara({ fel: "Fel tid" }, 400);
    // ?per= variabler per del, bara för att mäta processortiden
    const st = { per: Math.min(6, Math.max(1, tal("per") | 0 || 2)), delar: 0, hamtningar: 0, byte: 0 };
    try {
      const h = await f(ctx.exports.Del, st, lat, lon, t0, n);
      const time = Array.from({ length: n }, (_, i) => t0 + i * 3600);
      return svara({ kalla: "Open-Meteo.com (CC BY 4.0): MET Norway, ECMWF, Copernicus ERA5", matt: st,
        hourly: { time, ...Object.fromEntries(HOURLY.map(v => [v, h[v].map(x => Number.isFinite(x) ? Math.round(x * 100) / 100 : null)])) } });
    } catch (e) {
      return svara({ fel: String(e?.message || e) }, 502);
    }
  },
};
