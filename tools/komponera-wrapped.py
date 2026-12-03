# Eget stycke för Metedagbokens "Mitt fiskeår" ("Morgondimma"). Syntetiseras från grunden, inga samplingar. Användning: python3 tools/komponera-wrapped.py ut.wav
import numpy as np, wave, sys
SR = 44100
BPM = 96
beat = 60 / BPM
bars = 24                      # 24 bars of 4/4 = 60 s
N = int(SR * beat * 4 * bars) + SR * 3
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def midi(n): return 440 * 2 ** ((n - 69) / 12)
def env(n, a, d, s, r, sus_len):
    t = np.arange(n) / SR
    e = np.zeros(n)
    A, D, Rl = int(a*SR), int(d*SR), int(r*SR); S = int(sus_len*SR)
    seg = []
    e[:A] = np.linspace(0, 1, A, endpoint=False) if A else []
    e[A:A+D] = np.linspace(1, s, max(1, min(D, n-A)))[:max(0, min(D, n-A))]
    e[A+D:S] = s
    if S < n: e[S:S+Rl] = np.linspace(s, 0, max(1, min(Rl, n-S)))[:max(0, min(Rl, n-S))]
    return e
def add(buf_l, buf_r, start, sig, pan=0.0):
    i = int(start*SR); j = min(N, i+len(sig)); sig = sig[:j-i]
    gl = np.cos((pan+1)*np.pi/4); gr = np.sin((pan+1)*np.pi/4)
    buf_l[i:j] += sig*gl; buf_r[i:j] += sig*gr

def tone(f, dur, harm, a=0.01, d=0.2, s=0.5, r=0.4, vib=0.0, det=0.0):
    n = int((dur + r) * SR); t = np.arange(n)/SR
    ph = 2*np.pi*f*t + (vib*np.sin(2*np.pi*5*t) if vib else 0)
    sig = np.zeros(n)
    for k, amp in harm:
        sig += amp*np.sin(k*ph)
        if det: sig += amp*0.6*np.sin(k*ph*(1+det))
    return sig*env(n, a, d, s, r, dur)

# C major-ish, warm progression: Am F C G | Am F C Em ... with lift
prog = [(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62]),
        (57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(52,[52,55,59])]
bar = beat*4
for b in range(bars):
    root, ch = prog[b % 8]
    t0 = b*bar
    intro = b < 2; outro = b >= bars-2
    # pad
    for n in ch:
        add(L, R, t0, 0.055*tone(midi(n+12), bar, [(1,1),(2,.35),(3,.15)], a=.6, d=.5, s=.8, r=1.2, det=.004), pan=(n%3-1)*.4)
    # bass
    if not intro:
        for k, off in enumerate([0, 1.5, 2, 3.5]):
            add(L, R, t0+off*beat, 0.16*tone(midi(root-12), beat*(0.9 if k%2==0 else .45), [(1,1),(2,.25)], a=.005, d=.15, s=.6, r=.12))
    # arpeggio pluck (8ths)
    if b >= 2:
        pat = [0,1,2,1,0,2,1,2] if b % 2 == 0 else [0,2,1,2,0,1,2,1]
        for i, p in enumerate(pat):
            n = ch[p] + 24
            add(L, R, t0+i*beat/2, 0.05*tone(midi(n), .18, [(1,1),(2,.5),(3,.25),(4,.12)], a=.002, d=.12, s=.15, r=.25), pan=.35 if i%2 else -.35)
    # melody from bar 6, simple motif
    if 6 <= b < bars-2:
        mot = [(0,ch[2]+12,1),(1,ch[1]+12,.5),(1.5,ch[2]+12,.5),(2,ch[0]+24,1.5),(3.5,ch[2]+12,.5)] if b%2==0 else \
              [(0,ch[1]+12,1.5),(1.5,ch[0]+12,.5),(2,ch[1]+12,1),(3,ch[2]+12,1)]
        for off, n, ln in mot:
            add(L, R, t0+off*beat, 0.07*tone(midi(n), ln*beat*.95, [(1,1),(2,.2),(3,.08)], a=.02, d=.2, s=.7, r=.3, vib=.6), pan=.1)
    # drums
    if not intro and not outro:
        for q in range(4):
            tt = t0+q*beat
            if q in (0, 2):  # kick
                n = int(.35*SR); t = np.arange(n)/SR
                k = np.sin(2*np.pi*(45*t + 60*(1-np.exp(-t*30))/30)) * np.exp(-t*9)
                add(L, R, tt, .35*k)
            if q in (1, 3):  # soft snare / clap
                n = int(.25*SR); t = np.arange(n)/SR
                s = rng.standard_normal(n)*np.exp(-t*18)*.5 + np.sin(2*np.pi*190*t)*np.exp(-t*25)*.3
                add(L, R, tt, .12*s)
            for h in (0, .5):  # hats
                n = int(.06*SR); t = np.arange(n)/SR
                hh = np.diff(rng.standard_normal(n+1))*np.exp(-t*70)
                add(L, R, tt+h*beat, .03*hh, pan=.3)

# simple stereo reverb-ish: a few delayed taps
def verb(x):
    y = x.copy()
    for dt, g in [(.031,.25),(.053,.2),(.089,.15),(.137,.12),(.211,.08)]:
        d = int(dt*SR); y[d:] += g*x[:-d]
    return y
L, R = verb(L), verb(R)
# fades
fi = int(1.5*SR); fo = int(4*SR); end = int(bars*bar*SR)+int(2*SR)
L, R = L[:end], R[:end]
for a in (L, R):
    a[:fi] *= np.linspace(0, 1, fi); a[-fo:] *= np.linspace(1, 0, fo)
m = max(np.abs(L).max(), np.abs(R).max()); L, R = L/m*.89, R/m*.89
pcm = (np.stack([L, R], 1)*32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(L)/SR, 's')
