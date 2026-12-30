// Rutnätspunkter, samma val som Open-Meteo gör. Porterat från gratisvader.py.
const rad = Math.PI / 180;

class Regular {
  constructor(nx, ny, d) { Object.assign(this, { nx, ny, d }); }
  near(lat, lon) {
    const x = Math.round((lon + 180) / this.d), y = Math.round((lat + 90) / this.d), ut = [];
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++)
      ut.push([yy * this.nx + xx, yy * this.d - 90, xx * this.d - 180]);
    return ut;
  }
}

class Lambert { // MET Norge Nordic, 1 km
  nx = 1796; ny = 2321; R = 6371229;
  constructor() {
    const p = 63 * rad;
    this.n = Math.sin(p);
    this.F = Math.cos(p) * Math.tan(Math.PI / 4 + p / 2) ** this.n / this.n;
    this.r0 = this.F / Math.tan(Math.PI / 4 + p / 2) ** this.n;
    [this.x0, this.y0] = this.fwd(52.30272, 1.9184653);
    const [x1, y1] = this.fwd(72.18527, 41.764282);
    this.dx = (x1 - this.x0) / (this.nx - 1);
    this.dy = (y1 - this.y0) / (this.ny - 1);
  }
  fwd(lat, lon) {
    const t = this.n * (lon - 15) * rad, p = this.F / Math.tan(Math.PI / 4 + lat * rad / 2) ** this.n;
    return [this.R * p * Math.sin(t), this.R * (this.r0 - p * Math.cos(t))];
  }
  inv(x, y) {
    x /= this.R; y = this.r0 - y / this.R;
    const p = Math.hypot(x, y), t = Math.atan2(x, y);
    return [(2 * Math.atan((this.F / p) ** (1 / this.n)) - Math.PI / 2) / rad, t / this.n / rad + 15];
  }
  near(lat, lon) {
    const [a, b] = this.fwd(lat, lon), ut = [];
    const x = Math.round((a - this.x0) / this.dx), y = Math.round((b - this.y0) / this.dy);
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++)
      ut.push([yy * this.nx + xx, ...this.inv(this.x0 + xx * this.dx, this.y0 + yy * this.dy)]);
    return ut;
  }
}

class GaussO1280 { // ECMWF:s reducerade gaussrutnät, cirka 9 km. Bara norra halvklotet.
  L = 1280; nx = 4 * 1280 * 1289; ny = 1;
  near(lat, lon) {
    const dy = 180 / (2 * this.L + .5), cy = Math.round(this.L - 1 - (lat - dy / 2) / dy), ut = [];
    for (let y = cy - 1; y <= cy + 1; y++) {
      const n = 20 + 4 * y, cx = Math.round(lon / (360 / n));
      for (let x = cx - 1; x <= cx + 1; x++)
        ut.push([2 * y * y + 18 * y + (x % n + n) % n, (this.L - y - 1) * dy + dy / 2, x * 360 / n]);
    }
    return ut;
  }
}

export const GRID = {
  metno_nordic_pp: new Lambert(), ecmwf_ifs: new GaussO1280(),
  copernicus_era5: new Regular(1440, 721, .25), copernicus_era5_land: new Regular(3600, 1801, .1),
};
