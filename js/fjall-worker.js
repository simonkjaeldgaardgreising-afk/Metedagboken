/* Metedagboken – Web Worker för fjällmatchningen. Räknar fjällpunkter (SIFT) och jämför bildpar utan att låsa sidan.
   Meddelanden: {t:'feat',job,gray,w,h} -> {job,f}; {t:'match',job,a,b} -> {job,score,pairs}. */
importScripts('fjall.js' + (self.location.search || ''));
self.onmessage = e => {
  const m = e.data;
  try {
    if (m.t === 'feat') { const f = siftFeatures(m.gray, m.w, m.h, 1500); self.postMessage({ job: m.job, f }, [f.xy.buffer, f.d.buffer]); }
    else if (m.t === 'match') { const r = fjallMatch(m.a, m.b); self.postMessage({ job: m.job, score: r.score, pairs: r.pairs.slice(0, 80) }); }
  } catch (err) { self.postMessage({ job: m.job, error: String(err && err.message || err) }); }
};
