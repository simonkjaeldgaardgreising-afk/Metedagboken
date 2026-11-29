// Påhittad testdata för Metedagboken. Innehåller inga riktiga pass.
'use strict';
const WATERS = [
  { water: 'Testsjön', swims: ['Udden', 'Norra viken', 'N Swimmet', 'Bryggan'], target: 'Karp' },
  { water: 'Provån', swims: ['Forsen', 'Bron'], target: 'Färna' },
  { water: 'Lilla dammen', swims: ['Västra kanten'], target: 'Gräskarp' },
];
const BAITS = ['Tigernötter', 'Boilies', 'Bröd', 'Bröd/räka', 'bröd ', 'Paranöt', 'Majs'];

function rng(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

function fixtures() {
  const r = rng(42), passes = [];
  let n = 0;
  for (let y = 2023; y <= 2025; y++) {
    for (let k = 0; k < 14; k++) {
      const w = WATERS[k % WATERS.length];
      const m = 4 + Math.floor(r() * 6), d = 1 + Math.floor(r() * 26);
      const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const multi = w.target !== 'Färna' && r() > 0.3;
      const dEnd = multi ? `${y}-${String(m).padStart(2, '0')}-${String(d + 1).padStart(2, '0')}` : '';
      const catches = [];
      const nf = r() > 0.55 ? 1 + Math.floor(r() * 3) : 0;
      for (let i = 0; i < nf; i++) {
        catches.push({ id: `fx-c${n}-${i}`, species: w.target, weight: +(w.target === 'Färna' ? 1 + r() * 1.6 : 5 + r() * 12).toFixed(3),
          length: null, count: 1, time: `0${Math.floor(r() * 9)}:${r() > 0.5 ? '30' : '00'}`, date: multi && r() > 0.5 ? dEnd : '',
          bait: BAITS[Math.floor(r() * BAITS.length)], notes: '' });
      }
      if (w.target === 'Färna' && r() > 0.6) catches.push({ id: `fx-c${n}-x`, species: 'Färna', weight: null, length: null, count: 12, time: '', bait: 'Bröd', notes: 'Flera' });
      passes.push({ id: `fx-p${n++}`, date, dateEnd: dEnd, start: '', end: '', water: w.water, spot: w.swims[Math.floor(k / WATERS.length) % w.swims.length],
        target: w.target, method: '', bait: BAITS[Math.floor(r() * BAITS.length)], waterTemp: +(12 + r() * 12).toFixed(1),
        wxNote: 'Testväder', notes: 'Testpass', lat: null, lon: null, photos: [], catches, weather: null,
        createdAt: '2025-11-01T00:00:00.000Z', updatedAt: '2025-11-01T00:00:00.000Z' });
    }
  }
  // en gammal post från en rekordlista
  passes.push({ id: 'fx-pb1', date: '2010-05-05', dateEnd: '', start: '', end: '', water: 'Rekordsjön', spot: '', target: 'Gädda', method: '', bait: '',
    waterTemp: null, wxNote: '', notes: 'Från rekordlistan', pbOnly: true, lat: null, lon: null, photos: [],
    catches: [{ id: 'fx-pbc1', species: 'Gädda', weight: 9.5, length: null, count: 1, time: '', bait: '', notes: 'Personbästa' }],
    weather: null, createdAt: '2025-11-01T00:00:00.000Z', updatedAt: '2025-11-01T00:00:00.000Z' });
  return { app: 'fiskedagbok', version: 2, exportedAt: '2025-11-01T00:00:00.000Z', passes, photos: [] };
}
module.exports = { fixtures, WATERS };
