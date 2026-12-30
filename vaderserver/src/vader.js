// Härledda värden och hopslagning av modeller, som Open-Meteos API gör. Porterat från gratisvader.py.
export const HOURLY = ["temperature_2m", "relative_humidity_2m", "pressure_msl", "wind_speed_10m", "wind_gusts_10m",
  "wind_direction_10m", "cloud_cover", "precipitation", "weather_code"];
export const RAW = ["temperature_2m", "dew_point_2m", "pressure_msl", "wind_u_component_10m", "wind_v_component_10m",
  "wind_gusts_10m", "cloud_cover", "precipitation", "snowfall_water_equivalent"];
export const EXTRA = ["showers", "cape", "visibility"]; // bara för väderkoden i prognosen

const steg = (x, l) => { for (const [g, c] of l) if (x >= g) return c; };

function kod(moln, regn, sno, skurar = 0, cape = 0, sikt = NaN) {
  if (![moln, regn, sno].every(Number.isFinite)) return NaN;
  regn += 1e-4; sno += 1e-4; // avrundning vid gränserna
  if (skurar > 0 || cape >= 800) {
    const c = steg(sno, [[.8, 86], [.01, 85]]) ?? steg(regn, [[7.6, 82], [2.5, 81], [1.3, 80]]);
    if (c) return c;
  }
  return steg(sno, [[.8, 75], [.2, 73], [.01, 71]])
    ?? steg(regn, [[7.6, 65], [2.5, 63], [1.3, 61], [1, 55], [.5, 53], [.01, 51]])
    ?? (sikt <= 1000 ? 45 : moln < 20 ? 0 : moln < 50 ? 1 : moln < 80 ? 2 : 3);
}

export function harled(r, p) { // p: rutnätspunkten i ECMWF
  const t = r.temperature_2m, u = r.wind_u_component_10m, v = r.wind_v_component_10m;
  const f = x => Math.exp(17.625 * x / (243.04 + x));
  // Snö räknas som regn vid plusgrader när modellens höjd skiljer mer än 100 m från platsens
  const sno = r.snowfall_water_equivalent.map((s, i) => Math.abs(p.h - p.elev) > 100 && t[i] >= 0 ? 0 * s : s);
  return {
    temperature_2m: t, pressure_msl: r.pressure_msl, wind_gusts_10m: r.wind_gusts_10m,
    cloud_cover: r.cloud_cover, precipitation: r.precipitation,
    relative_humidity_2m: t.map((x, i) => Math.min(100, Math.max(0, 100 * f(r.dew_point_2m[i]) / f(x)))),
    wind_speed_10m: u.map((x, i) => Math.hypot(x, v[i])),
    wind_direction_10m: u.map((x, i) => (Math.atan2(-x, -v[i]) * 180 / Math.PI + 360) % 360),
    weather_code: t.map((_, i) => kod(r.cloud_cover[i], r.precipitation[i], sno[i] * .7,
      r.showers?.[i], r.cape?.[i], r.visibility?.[i])),
  };
}

export const metKod = m => m.temperature_2m.map((t, i) =>
  kod(m.cloud_cover[i], m.precipitation[i], t < 0 ? m.precipitation[i] * .7 : t >= 0 ? 0 : NaN));

// Fyll luckor i hog med lag, med tre timmars mjuk övergång
export function blanda(hog, lag, mjuk) {
  const ut = [...hog];
  let sedan = 3;
  for (let x = ut.length - 1; x >= 0; x--) {
    sedan++;
    if (Number.isNaN(lag[x])) continue;
    if (Number.isNaN(ut[x])) { sedan = 0; ut[x] = lag[x]; }
    else if (mjuk && sedan <= 3) ut[x] = (lag[x] * (4 - sedan) + ut[x] * sedan) / 4;
  }
  return ut;
}
