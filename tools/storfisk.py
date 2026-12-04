#!/usr/bin/env python3
"""Gör storfisk.json (säsongshjulet) av en lista från Sportfiskarnas Storfiskregistret.

Indata: CSV med kolumnerna art, lan, datum (ÅÅÅÅ-MM-DD), som tools/storfisk.py läser.
Listan själv läggs aldrig i repot. Bara antal registreringar per art, län och halvmånad
hamnar i storfisk.json. Används med tillstånd från Sportfiskarna (2026-12-04).

Kör: python3 tools/storfisk.py lista.csv storfisk.json
"""
import csv, json, sys, collections
src, out = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(src, encoding='utf8')))
seg = lambda d: (int(d[5:7]) - 1) * 2 + (1 if int(d[8:10]) > 15 else 0)
tot = collections.defaultdict(lambda: [0] * 24)
lan = collections.defaultdict(lambda: collections.defaultdict(lambda: [0] * 24))
datum = sorted(r['datum'] for r in rows if r['datum'])
for r in rows:
    d, a, l = r['datum'], r['art'].strip(), r['lan'].strip()
    if not d or not a: continue
    k = seg(d); tot[a][k] += 1
    if l: lan[a][l][k] += 1
arter = {}
for a in sorted(tot, key=lambda x: -sum(tot[x])):
    e = {'n': sum(tot[a]), 'seg': tot[a]}
    L = {l: v for l, v in sorted(lan[a].items()) if sum(v) >= 10}
    if L: e['lan'] = L
    arter[a] = e
json.dump({'kalla': 'Sportfiskarnas Storfiskregistret, med tillstånd', 'fran': datum[0], 'till': datum[-1], 'n': len(rows), 'arter': arter},
          open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'registreringar,', len(arter), 'arter')
