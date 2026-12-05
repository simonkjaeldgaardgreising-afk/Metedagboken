/* Ritar appens ikoner med samma flöte som delningsbilderna (drawYear/drawCatch i app.js).
   Kör från repots rot: node tools/ikoner.js */
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = [
  ['icon-512.png', 512, 'rund'], ['icon-192.png', 192, 'rund'], ['favicon-32.png', 32, 'rund'],
  ['apple-touch-icon.png', 180, 'full'], ['icon-maskable-512.png', 512, 'mask'],
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent('<canvas id="c"></canvas>');
  for (const [file, size, typ] of OUT) {
    const data = await p.evaluate(([size, typ]) => {
      const S = 512, big = document.createElement('canvas'); big.width = big.height = S; const x = big.getContext('2d');
      if (typ === 'rund') { x.beginPath(); x.roundRect(0, 0, S, S, 92); x.clip(); }
      const wl = typ === 'mask' ? 316 : 328;
      x.fillStyle = '#0b3954'; x.fillRect(0, 0, S, wl); x.fillStyle = '#145e86'; x.fillRect(0, wl, S, S - wl);
      const k = typ === 'mask' ? 3.1 : 3.7, fx = 256, fy = wl - 6 * k;
      /* vattenringar */
      x.strokeStyle = '#fff'; x.lineWidth = 4.5;
      for (const [rx, ry, dy] of [[160, 14, 22], [110, 11, 54]]) { x.beginPath(); x.ellipse(fx, wl + dy * (k / 4.2), rx * (k / 4.2), ry * (k / 4.2), 0, 0, 7); x.stroke(); }
      /* flötet, samma form som i app.js men skalat k gånger */
      const P = (a, c) => [fx + a * k, fy + c * k];
      const body = () => { x.beginPath(); x.moveTo(...P(-22, -36)); x.quadraticCurveTo(...P(0, -46), ...P(22, -36)); x.lineTo(...P(16, 10)); x.quadraticCurveTo(...P(0, 18), ...P(-16, 10)); x.closePath(); };
      x.fillStyle = '#ff7a1f'; x.beginPath(); x.roundRect(...P(-6, -58), 12 * k, 26 * k, 6 * k); x.fill();
      body(); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(...P(-22, -36)); x.quadraticCurveTo(...P(0, -46), ...P(22, -36)); x.lineTo(...P(20, -20)); x.quadraticCurveTo(...P(0, -28), ...P(-20, -20)); x.closePath(); x.fill();
      /* delen under vattnet tonas */
      x.save(); body(); x.clip(); x.fillStyle = 'rgba(122,166,191,.85)'; x.fillRect(0, wl, S, S); x.restore();
      const c = document.getElementById('c'); c.width = c.height = size; const y = c.getContext('2d');
      y.imageSmoothingQuality = 'high'; y.clearRect(0, 0, size, size); y.drawImage(big, 0, 0, size, size);
      return c.toDataURL('image/png').split(',')[1];
    }, [size, typ]);
    fs.writeFileSync(file, Buffer.from(data, 'base64')); console.log(file, size);
  }
  await b.close();
})();
