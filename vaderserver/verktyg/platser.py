"""Bygger namnregistret för platssökningen: python3 -I platser.py <ortnamn_se.gpkg> <mapp med GeoNames-filer> <utmapp>
Sverige: Lantmäteriet, Ortnamn Nedladdning, vektor (CC BY 4.0). Utlandet: GeoNames (CC BY 4.0): XX.txt för länderna i EU och SE,
cities500.txt, admin1CodesASCII.txt, admin2Codes.txt och sv.txt (raderna med språket sv ur alternateNamesV2.txt). Kräver pyproj.

Resultatet är små textfiler efter namnets tre första bokstäver (nyckel()), så att appen bara hämtar den som behövs.
Blir filen för stor delas den på en bokstav till (mellanslag skrivs -): första raden är då "+" och resten är de viktigaste träffarna.
Rad: namn, sort, lat, lon, plats, land, folkmängd, annat namn (tabb emellan).
Sort: S stor sjö, s sjö, a vattendrag, v del av vatten, T tätort, o ort"""
import collections, math, os, re, shutil, sqlite3, sys, unicodedata
from pyproj import Transformer

GPKG, GN, UT = sys.argv[1:4]
EU = 'NO DK FI GB IE FR DE NL BE ES IT PL AT CH CZ HU PT EE LV LT LU HR SI SK RO BG GR IS RS UA'.split()
MAX = 100_000   # tecken per fil innan den delas
SPEC = str.maketrans({'ø': 'o', 'æ': 'ae', 'ß': 'ss', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ł': 'l', 'ŋ': 'n', 'ı': 'i', 'œ': 'oe', 'ŧ': 't'})
# Ord som inte säger så mycket: "Västra Ringsjön" ska även hittas på Ringsjön
FORORD = set('stora lilla stor lill norra sodra ostra vastra ovre nedre yttre inre mellersta gamla nya lake loch lough llyn lac lago etang river rio riviere the la le les de du des of see jezioro laguna embalse lagoa'.split())

def nyckel(s):
    s = unicodedata.normalize('NFD', s.lower().translate(SPEC))
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in s if not unicodedata.combining(c))).strip()

def las(f):
    with open(os.path.join(GN, f), encoding='utf8') as h:
        for r in h:
            yield r.rstrip('\n').split('\t')

def grupper(pts, d):
    """Punkter (n, e) inom d meter från varandra hör ihop, i kedja. Rutnät så att det går fort."""
    ruta = collections.defaultdict(list)
    for i, (n, e) in enumerate(pts):
        ruta[int(n // d), int(e // d)].append(i)
    kvar, ut = set(range(len(pts))), []
    while kvar:
        ko = [kvar.pop()]; g = []
        while ko:
            i = ko.pop(); g.append(i); n, e = pts[i]
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for j in ruta.get((int(n // d) + a, int(e // d) + b), ()):
                        if j in kvar and math.hypot(pts[j][0] - n, pts[j][1] - e) <= d:
                            kvar.discard(j); ko.append(j)
        ut.append(g)
    return ut

def mitt(rader):
    """Den riktiga etiketten närmast mitten, så att punkten ligger i vattnet"""
    n = sum(r[0] for r in rader) / len(rader); e = sum(r[1] for r in rader) / len(rader)
    return min(rader, key=lambda r: math.hypot(r[0] - n, r[1] - e))

def sverige():
    kommun = {r[0][-4:]: re.sub(r' (Kommun|kommun|Stad|stad|Municipality)$', '', r[1]) for r in las('admin2Codes.txt') if r[0].startswith('SE.')}
    folk = {}
    for r in las('cities500.txt'):
        if r[8] == 'SE':
            folk[r[1], r[11]] = int(r[14])
    T = Transformer.from_crs(3006, 4326)
    sort = {'VATTTX': 's', 'VATTDRTX': 'a', 'VATTDELTX': 'v', 'BEBTÄTTX': 'T', 'BEBTX': 'o'}
    namn = collections.defaultdict(list)
    q = f"select ortnamn,nkoordinat,ekoordinat,detaljtyp,kommunkod,sockenstadnamn from ortnamn where detaljtyp in ({','.join('?' * len(sort))})"
    for o, n, e, d, k, s in sqlite3.connect(GPKG).execute(q, list(sort)):
        namn[o].append((n, e, sort[d], k, s))
    ut = []
    for o, L in namn.items():
        def lagg(r, k):
            la, lo = T.transform(r[0], r[1])
            km = kommun.get(r[3], '')
            plats = 'flera kommuner' if k == 'S' else ', '.join(x for x in (r[4] if k not in 'T' and r[4] != km else '', km and km + ' kommun') if x)
            ut.append((o, k, la, lo, plats, 'SE', folk.get((o, r[3]), 0) if k == 'T' else 0, ''))
        sjo, drag = [r for r in L if r[2] == 's'], [r for r in L if r[2] == 'a']
        # Vattendrag: en träff per kommun och sträcka. Etiketter av sorten vatten längs samma å är samma å.
        if drag:
            nara = lambda r: any(math.hypot(r[0] - x[0], r[1] - x[1]) < 8000 for x in drag)
            if re.search(r'(ån|älven|bäcken|å|älv|bäck|kanalen|kanal|johka|joki|jåhkå)$', o):
                drag += [r for r in sjo if nara(r)]; sjo = [r for r in sjo if r not in drag]
            per = collections.defaultdict(list)
            for r in drag: per[r[3]].append(r)
            for R in per.values():
                for g in grupper([r[:2] for r in R], 8000): lagg(mitt([R[i] for i in g]), 'a')
        # Stora sjöar har många etiketter långt ifrån varandra. Vanliga namn (Långtjärnen) är däremot många olika sjöar.
        if 6 <= len(sjo) <= 80:
            stor = max(grupper([r[:2] for r in sjo], 12000), key=len)
            if len(stor) >= max(6, .6 * len(sjo)):
                R = [sjo[i] for i in stor]; lagg(mitt(R), 'S')
                sjo = [r for r in sjo if r not in R and min(math.hypot(r[0] - x[0], r[1] - x[1]) for x in R) > 3000]
        for k, R, d in (('s', sjo, 1500), ('v', [r for r in L if r[2] == 'v'], 1000), ('T', [r for r in L if r[2] == 'T'], 3000), ('o', [r for r in L if r[2] == 'o'], 1500)):
            for g in grupper([r[:2] for r in R], d) if R else ():
                r = mitt([R[i] for i in g])
                # byn är redan med som tätort
                if k == 'o' and any(x[2] == 'T' and math.hypot(x[0] - r[0], x[1] - r[1]) < 3000 for x in L): continue
                lagg(r, k)
    return ut

def tillagg(P):
    """Svenska vatten och orter ur GeoNames som Lantmäteriet inte har med samma namn inom 15 km (ofta andra stavningar)"""
    finns = collections.defaultdict(list)
    for p in P: finns[nyckel(p[0])].append(p)
    kommun = {r[0][3:]: re.sub(r' [Kk]ommun$', ' kommun', r[1]) for r in las('admin2Codes.txt') if r[0].startswith('SE.')}
    lan = {r[0][3:]: r[1] for r in las('admin1CodesASCII.txt') if r[0].startswith('SE.')}
    ut = []
    for r in las('SE.txt'):
        k = 's' if r[7] in SJO else 'a' if r[7] in DRAG else 'o' if r[6] == 'P' and r[7] not in PDEL else None
        if not k: continue
        la, lo, n = float(r[4]), float(r[5]), nyckel(r[1])
        if any(math.hypot((p[2] - la) * 111, (p[3] - lo) * 111 * math.cos(math.radians(la))) < 15 for p in finns[n]): continue
        ut.append((r[1], k, la, lo, kommun.get(f'{r[10]}.{r[11]}') or lan.get(r[10], ''), 'SE', 0, ''))
        finns[n].append(ut[-1])
    return ut

SJO = set('LK LKS PND PNDS RSV LKN LKO LKC LKX LGN RSVT'.split()); DRAG = set('STM STMS STMX STMA STMB STMC STMI CNL'.split())
PDEL = {'PPLX', 'PPLH', 'PPLQ', 'PPLW'}   # stadsdelar och övergivna orter

def utlandet():
    a1 = {r[0]: (r[1], r[3]) for r in las('admin1CodesASCII.txt')}
    a2 = {r[0]: r[1] for r in las('admin2Codes.txt')}
    sv = {}
    for r in las('sv.txt'):   # föredraget svenskt namn, annars det första; historiska och slang räknas inte
        if r[1] not in sv or r[4] == '1':
            if '1' not in r[6:8]: sv[r[1]] = r[3]
    ut, sedda = [], set()
    def lagg(r, k):
        if r[0] in sedda: return
        sedda.add(r[0]); land = r[8]
        reg, rid = a1.get(f'{land}.{r[10]}', ('', ''))
        reg = sv.get(rid, reg)
        lan = a2.get(f'{land}.{r[10]}.{r[11]}', '') if k not in 'T' else ''
        n, annat = r[1], ''
        s = sv.get(r[0])
        if s and s != n: n, annat = s, n
        ut.append((n, k, float(r[4]), float(r[5]), ', '.join(dict.fromkeys(x for x in (lan, reg) if x and x != n)), land, int(r[14] or 0), annat))
    for r in las('cities500.txt'):
        if r[8] != 'SE': lagg(r, 'T')
    for l in EU:
        for r in las(l + '.txt'):
            if r[6] == 'H' and r[7] in SJO: lagg(r, 's')
            elif r[6] == 'H' and r[7] in DRAG: lagg(r, 'a')
            elif l in ('NO', 'DK', 'FI') and r[6] == 'P' and r[7] not in PDEL: lagg(r, 'o')
    return ut

def skriv(poster):
    index = collections.defaultdict(set)
    for i, p in enumerate(poster):
        for n in (p[0], p[7]):
            if not n: continue
            ord_ = nyckel(n).split()
            while ord_:
                k = ' '.join(ord_); index[k].add(i)
                if ord_.pop(0) not in FORORD: break
    vikt = lambda p: ({'S': 0, 'T': 1, 's': 2, 'a': 2, 'o': 3, 'v': 4}[p[1]], p[5] != 'SE', -p[6])
    text = lambda p: '\t'.join((p[0], p[1], f'{p[2]:.4f}', f'{p[3]:.4f}', p[4], p[5], str(p[6] or ''), p[7])).rstrip('\t')
    rader = [text(p) for p in poster]
    shutil.rmtree(UT, ignore_errors=True); os.makedirs(UT)
    antal = collections.Counter()
    def fil(pre, nycklar):
        ids = sorted({i for k in nycklar for i in index[k]}, key=lambda i: (vikt(poster[i]), rader[i]))
        delas = sum(len(rader[i]) for i in ids) > MAX and any(len(k) > len(pre) for k in nycklar) and len(pre) < 12
        if delas:
            dela = collections.defaultdict(list)
            for k in nycklar: dela[(k + ' ')[:len(pre) + 1]].append(k)
            hel = {i for k in nycklar if k == pre.strip() for i in index[k]}
            for p, N in dela.items():
                if len(p) > len(pre) and N != [pre]: fil(p, N)
            ids = [i for i in ids if i in hel] + [i for i in ids if i not in hel][:150]
        with open(os.path.join(UT, pre.replace(' ', '-') + '.txt'), 'w', encoding='utf8') as h:
            h.write('\n'.join((['+'] if delas else []) + [rader[i] for i in ids]))
        antal['filer'] += 1; antal['delade'] += delas
        antal['störst'] = max(antal['störst'], sum(len(rader[i]) for i in ids))
    forsta = collections.defaultdict(list)
    for k in index: forsta[k[:3].strip()].append(k)
    for p, N in forsta.items(): fil(p, N)
    print(dict(antal))

if __name__ == '__main__':
    P = sverige(); print('Sverige', len(P), collections.Counter(p[1] for p in P))
    G = tillagg(P); print('Sverige ur GeoNames', len(G), collections.Counter(p[1] for p in G))
    U = utlandet(); print('utlandet', len(U), collections.Counter(p[1] for p in U))
    skriv(P + G + U)
