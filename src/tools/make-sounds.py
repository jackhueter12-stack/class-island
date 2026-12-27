#!/usr/bin/env python3
"""Class Island: makes sounds.mp3 (every sound effect), music.mp3 (the notes the music is played with) and sound-map.js.

Everything here is a recording of a real instrument: marimba, thumb piano (kalimba), hand chimes, wood blocks, a log
drum, shakers, bongos, a cajon, claps, a gong. The recordings are from the Versilian Community Sample Library
(https://github.com/sgossner/VCSL), which is CC0: free for any use, no credit needed. Nothing is made by a computer
voice or a synthesizer. This script picks the hits, tunes them, plays little tunes with them and mixes them.

All the notes are from the same five as the music (C D E G A), so a class full of sounds at once still fits together.

  python3 tools/make-sounds.py FOLDER_WITH_THE_RECORDINGS OUT_FOLDER
Needs numpy, scipy and ffmpeg. The recordings aren't kept in this project; the names below say which ones to get.
"""
import sys, os, glob, json, subprocess, hashlib
import numpy as np
from scipy.io import wavfile
from scipy import signal
SR = 44100
RAW, OUT = sys.argv[1], sys.argv[2]
R = np.random.default_rng(7)

# ---------- recordings ----------
_c = {}
def rec(name):
    """one recording, mono, starting right at the hit, loudest point = 1"""
    if name in _c: return _c[name]
    f = glob.glob(os.path.join(RAW, glob.escape(name) + '*.wav')); assert f, name
    sr, x = wavfile.read(sorted(f)[0]); x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(axis=1)
    x -= x[-2000:].mean() if len(x) > 4000 else 0
    if sr != SR: g = np.gcd(sr, SR); x = signal.resample_poly(x, SR // g, sr // g)
    x /= np.abs(x).max(); on = max(0, int(np.argmax(np.abs(x) > 0.04)) - 60); x = x[on:].copy(); x[:40] *= np.linspace(0, 1, 40)
    _c[name] = x; return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pitch(x, r):
    if abs(r - 1) < 1e-4: return x
    n = int(len(x) / r); return signal.resample(x, n) if n > 8 else x
def bend(x, a, b, d):
    """plays it at speed a, sliding to speed b over d seconds"""
    n = int(d * SR * 2); t = np.arange(n) / SR; v = a * (b / a) ** np.clip(t / d, 0, 1); p = np.cumsum(v); p = p[p < len(x) - 1]; return np.interp(p, np.arange(len(x)), x)
def shape(x, d, curve=5.0, hold=0.0):
    """let it ring for d seconds"""
    n = min(len(x), int((d + hold) * SR)); t = np.arange(n) / SR; e = np.where(t < hold, 1, np.exp(-curve * (t - hold) / d)); y = x[:n] * e; k = min(n, int(.012 * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)

KITS = {
  # name: [(real pitch in Hz, recording)], soft ones first where there are two
  'mar': [(131, 'Marimba__Marimba_hit_Outrigger_C2_{v}_01'), (196, 'Marimba__Marimba_hit_Outrigger_G2_{v}_01'), (247, 'Marimba__Marimba_hit_Outrigger_B2_{v}_01'), (349, 'Marimba__Marimba_hit_Outrigger_F3_{v}_01'), (525, 'Marimba__Marimba_hit_Outrigger_C4_{v}_01'), (783, 'Marimba__Marimba_hit_Outrigger_G4_{v}_01'), (988, 'Marimba__Marimba_hit_Outrigger_B4_{v}_01'), (1395, 'Marimba__Marimba_hit_Outrigger_F5_{v}_01'), (2093, 'Marimba__Marimba_hit_Outrigger_C6_{v}_01')],
  'kal': [(270, 'Kalimba_Tanzania__MBira3_pluck_Main_C#3_k16'), (357, 'Kalimba_Tanzania__MBira3_pluck_Main_F3_k17'), (396, 'Kalimba_Tanzania__MBira3_pluck_Main_G3_k6'), (557, 'Kalimba_Tanzania__MBira3_pluck_Main_C#4_k5'), (626, 'Kalimba_Tanzania__MBira3_pluck_Main_D#4_k20'), (709, 'Kalimba_Tanzania__MBira3_pluck_Main_F4_k3'), (799, 'Kalimba_Tanzania__MBira3_pluck_Main_G4_k22'), (963, 'Kalimba_Tanzania__MBira3_pluck_Main_B4_k23'), (1302, 'Kalimba_Tanzania__MBira3_pluck_Main_E5_k25'), (1671, 'Kalimba_Tanzania__MBira3_pluck_Main_G#5_k26')],
  'chi': [(264, 'Hand_Chimes__sus_C3'), (331, 'Hand_Chimes__sus_E3'), (416, 'Hand_Chimes__sus_G#3'), (524, 'Hand_Chimes__sus_C4'), (660, 'Hand_Chimes__sus_E4'), (832, 'Hand_Chimes__sus_G#4'), (1047, 'Hand_Chimes__sus_C5'), (1322, 'Hand_Chimes__sus_E5'), (1665, 'Hand_Chimes__sus_G#5'), (2091, 'Hand_Chimes__sus_C6')],
  'glo': [(1054, 'Glockenspiel__glock_medium_C5_01'), (1579, 'Glockenspiel__glock_medium_G5_01'), (2111, 'Glockenspiel__glock_loud_C6_01'), (3165, 'Glockenspiel__glock_medium_G6_01')],
}
def note(kit, m, d=0.5, v=1.0, curve=5.0):
    """one note. m: 60 is middle C. d: how long it rings. v: how hard it's played"""
    f = hz(m); p, n = min(KITS[kit], key=lambda q: abs(np.log2(q[0] / f))); n = n.replace('{v}', 'loud' if v > .55 else 'med')
    x = shape(pitch(rec(n), f / p), d, curve)
    if v < .8: x = lp(x, 1400 + 9000 * v)          # a softer hit is a duller one
    return x / np.abs(x).max() * v

class Mix:
    def __init__(s, d): s.x = np.zeros(int(d * SR))
    def add(s, y, t=0.0, g=1.0):
        i = int(max(0, t) * SR); n = min(len(y), len(s.x) - i)
        if n > 0: s.x[i:i + n] += y[:n] * g
        return s
    def tune(s, kit, ms, t=0.0, gap=0.08, d=0.5, v=0.9, g=1.0, last=None, human=.006):
        """a run of notes, played like a person would: never quite even"""
        for i, m in enumerate(ms):
            z = i == len(ms) - 1
            for q in (m if isinstance(m, (list, tuple)) else [m]): s.add(note(kit, q, last if z and last else d, v * (1 if z else R.uniform(.82, .95))), t + i * gap + (0 if i == 0 else R.uniform(-human, human)), g)
        return s
# a small wooden room, so everything sounds like it was played in the same place
_n = int(.42 * SR); ROOM = R.standard_normal(_n) * np.exp(-np.arange(_n) / SR * 15); ROOM = lp(hp(ROOM, 300), 5200); ROOM[:int(.009 * SR)] = 0; ROOM /= np.sqrt((ROOM ** 2).sum())
def room(x, wet): return x if not wet else np.concatenate([x, np.zeros(int(.25 * SR))]) + wet * np.concatenate([signal.fftconvolve(x, ROOM), np.zeros(0)])[:len(x) + int(.25 * SR)]
def loud(x):
    """how loud an ear hears it: the loudest tenth of a second, with the lows and highs turned down the way ears do"""
    b = signal.sosfilt(signal.butter(2, 140, 'high', fs=SR, output='sos'), x); h = signal.sosfilt(signal.butter(1, 1500, 'high', fs=SR, output='sos'), x); y = b + .58 * h
    n = int(.1 * SR); p = np.convolve(np.concatenate([y ** 2, np.zeros(n)]), np.ones(n) / n)[:len(y) + n]; return 10 * np.log10(p.max() + 1e-12)
def finish(x, target, wet=.1, top=15000):
    x = room(x, wet); x = lp(hp(x, 70), top); x *= 10 ** ((target - loud(x)) / 20); pk = np.abs(x).max()
    if pk > .7: x = np.where(np.abs(x) > .55, np.sign(x) * (.55 + .35 * np.tanh((np.abs(x) - .55) / .35)), x)   # rounds off the tallest hits
    e = np.abs(x) > 10 ** (-66 / 20); end = len(x) - np.argmax(e[::-1]) if e.any() else len(x); x = x[:min(len(x), end + 200)]; k = min(len(x), int(.07 * SR)); x[-k:] *= np.linspace(1, 0, k) ** 1.5; return x

# ---------- things that aren't notes ----------
def hit(name, r=1.0, d=.3, curve=5): return shape(pitch(rec(name), r), d, curve)
def claps(d, n, rise=.15):
    m = Mix(d + .2)
    for i in range(n):
        t = d * (R.beta(1.5, 2.1)); k = R.integers(1, 7); m.add(hit(f'Claps__Clap_rr{k}', R.uniform(.84, 1.12), .12), t, R.uniform(.18, .6) * min(1, .4 + t / rise))
    return hp(m.x, 350)
def sea(d, f1=500, f2=3500, peak=.4, take=1):
    """a wave: the ocean drum (a drum full of beads), swelling and falling"""
    x = rec(f'Ocean_Drum__OceanDrum_Sus_{take}_Mid'); i = int(R.uniform(3, 12) * SR); n = int(d * SR); x = x[i:i + n] / np.sqrt((x[i:i + n] ** 2).mean()) * .2; t = np.linspace(0, 1, n); e = np.where(t < peak, (t / peak) ** 1.6, ((1 - t) / (1 - peak)) ** 1.8); lo = lp(x, f1, 2); hi = lp(hp(x, 250), f2, 1); return (lo * (1 - e) + hi * e) * e
def air(d, up=True, peak=.45): 
    x = sea(d, 700, 5200, peak, 2); y = sea(d, 500, 1500, peak, 3); t = np.linspace(0, 1, len(x)); t = t if up else 1 - t; return x * t + y * (1 - t)
def drop(a, b, d=.09, v=1.0): return shape(bend(rec('Slit_Drum__LogDrumHi_MedM_v2'), a, b, d), .16, 6) * v      # a water drop: a log drum, bent upward
def poof(d=.35): return hp(sea(d, 900, 3800, .08, 1), 400)
def swell(d): x = rec('Suspended_Cymbal_1__susCymb1_cresc_1.5s'); p = int(np.argmax(np.convolve(x ** 2, np.ones(2000), 'same'))); y = x[max(0, p - int(d * SR)):p].copy(); y *= np.linspace(0, 1, len(y)) ** 1.4; return y
def drum(name='Cajon__Cajon_hit2_f_rr1', r=1.0, d=.22): return hit(name, r, d)

S = {}   # name -> list of takes
def put(name, x, target, wet=.1, top=15000): S.setdefault(name, []).append(finish(x, target, wet, top))

# ---------- the small ones, heard hundreds of times: short, quiet, never the same twice ----------
for i, (n, r) in enumerate([('Woodblock__wood_click_pp_rr1', .74), ('Woodblock__wood_click_pp_rr2', .8), ('Woodblock__wood_click_mp', .77)]): put('click', lp(hit(n, r, .07, 6), 3800), -37, .05)
for m in (67, 69, 72, 74): put('pop', Mix(.22).add(note('mar', m, .13, .7, 6)).add(lp(hit('Woodblock__wood_click_pp_rr3', .8, .05), 3500), 0, .22).x, -33, .06)
for n in ('Ratchet__Ratchet1_Crank_rr1', 'Ratchet__Ratchet1_Crank_rr3', 'Ratchet__Ratchet2_Crank_v1_rr2'): put('tick', lp(hit(n, .62, .05, 6), 5200), -35, .04)
for p in (.42, .5): put('whoosh', air(.34, True, p), -34, .05, 9000)
put('zoomout', Mix(.6).add(air(.42, False, .3), 0, .8).tune('kal', [79, 74, 67], .03, .085, .3, .5, .35).x, -32, .12)
for a, b in ((72, 79), (74, 81), (76, 81), (79, 84)): put('join', Mix(.6).tune('kal', [a, b], 0, .085, .24, .8, last=.42).x, -28, .14)
for ms in ((88, 91), (91, 96), (86, 91)): put('coin', Mix(.55).tune('glo', ms, 0, .062, .1, .8, last=.34).add(lp(hit('Woodblock__wood_click_pp_rr2', 1.1, .04), 6000), 0, .5).x, -29, .1, 11000)

# ---------- answers ----------
# right: three quick notes going up on a marimba, with a chime on the last. Four of them, each one higher, so a streak climbs
for ms in ((67, 72, 76), (69, 74, 79), (72, 76, 81), (72, 79, 84)):
    put('good', Mix(1.0).tune('mar', ms, 0, .078, .3, .95, last=.6).add(note('chi', ms[2] , .7, .8), .156, .42).add(note('mar', ms[2] - 12, .4, .6), .156, .4).add(hit('Shaker_Small__Mid_ShakerHighFaster_Up_rr1', 1, .1), .156, .25).x, -23, .14)
# wrong: two low, soft notes. It says "not that one" without shouting it
for a, b in ((57, 52), (55, 50)): put('bad', Mix(.7).add(lp(note('mar', a, .2, .8, 6), 1900), 0).add(lp(note('mar', b, .4, .9), 1700), .15).add(lp(hit('Slit_Drum__LogDrumLo_MedM_v2', 1.3, .2), 1200), .15, .5).x, -28, .08, 5000)

# ---------- good things ----------
put('win', Mix(1.7).tune('mar', [67, 72, 76, 79], 0, .085, .28, .85).add(note('mar', 84, .8, 1), .34).add(note('mar', 79, .8, .8), .345, .7).add(note('mar', 76, .8, .8), .35, .6).add(note('chi', 84, 1.0, .8), .34, .4).add(drum('Bongos__BongoH_Hit1_v3_rr1'), 0, .35).add(drum('Bongos__BongoL_Hit1_v3_rr2'), .17, .35).add(hit('Claps__Clap_rr2', .95, .14), .34, .4).add(hit('Shaker_Small__Mid_Shaker_Slap_rr1', 1, .3), .34, .3).x, -21, .15)
put('win', Mix(1.7).tune('mar', [72, 74, 79, 81], 0, .085, .28, .85).add(note('mar', 84, .8, 1), .34).add(note('mar', 79, .8, .8), .345, .7).add(note('mar', 88, .8, .8), .35, .6).add(note('chi', 88, 1.0, .8), .34, .35).add(drum('Bongos__BongoL_Hit1_v3_rr1'), 0, .35).add(drum('Bongos__BongoH_Hit1_v3_rr2'), .17, .35).add(hit('Claps__Clap_rr4', .95, .14), .34, .4).add(hit('Shaker_Small__Mid_Shaker_Slap_rr2', 1, .3), .34, .3).x, -21, .15)
def fanfare():
    m = Mix(3.2); q = .15
    for t, ch, v in ((0, (60, 67, 72), .8), (q, (60, 67, 72), .75), (2 * q, (60, 67, 72), .85), (3 * q, (64, 69, 76), .95), (5 * q, (62, 71, 79), .95), (6 * q, (62, 71, 79), .85), (7 * q, (64, 72, 79, 84), 1.0)):
        big = t == 7 * q
        for i, k in enumerate(ch): m.add(note('mar', k, 1.3 if big else .36, v), t + i * .006, .9); m.add(note('kal', k + 12, .9 if big else .3, .6), t + .004, .28)
    for t, n, g in ((0, 'Cajon__Cajon_hit2_mp_rr1', .6), (2 * q, 'Bongos__BongoH_Hit1_v3_rr1', .4), (3 * q, 'Cajon__Cajon_hit2_mp_rr2', .7), (4 * q, 'Bongos__BongoL_Hit1_v3_rr2', .45), (5 * q, 'Cajon__Cajon_hit2_mp_rr1', .6), (5.5 * q, 'Bongos__BongoH_Hit1_v2_rr1', .4), (6 * q, 'Bongos__BongoH_Hit1_v3_rr2', .45), (6.5 * q, 'Bongos__BongoL_Hit1_v3_rr1', .5), (7 * q, 'Cajon__Cajon_hit2_f_rr1', .9)): m.add(drum(n), t, g)
    m.add(swell(.7), 7 * q - .7, .5).add(hit('Suspended_Cymbal_1__susCymb1_hit_mp1', 1, 1.1, 4), 7 * q, .4).add(shape(rec('Mark_Trees__Legacy__windchimes_fastAsc1'), 1.1, 3.4), 7 * q + .02, .28)
    for i, k in enumerate((84, 88, 91)): m.add(note('chi', k, 1.4, .8), 7 * q + .01 * i, .3)
    return m.add(claps(.9, 26), 7 * q + .02, .32).x
put('fanfare', fanfare(), -19, .16)
put('cheer', Mix(1.6).add(claps(1.35, 58), 0, .9).tune('kal', [72, 79, 84], .02, .09, .3, .8, .5, .6).x, -24, .12)
put('find', Mix(1.7).tune('chi', [72, 76, 79, 84], 0, .1, .6, .8, .8, 1.1).tune('kal', [72, 76, 79, 84], .004, .1, .3, .7, .4, .6).add(shape(rec('Mark_Trees__Legacy__windchimes_fastAsc1'), .9, 3.6), .28, .22).x, -23, .16)
put('prize', Mix(1.4).tune('mar', [[72, 76], [79, 84]], 0, .1, .4, .95, last=.9).add(note('chi', 84, 1.0, .8), .1, .45).add(poof(.3), .02, .3).add(hit('Claps__Clap_rr5', .95, .14), .1, .3).x, -22, .15)

# ---------- packs ----------
put('open', Mix(.8).add(drum('Cajon__Cajon_hit3_p_rr1', 1.1), 0, .9).add(hit('Shaker_Large__LShaker_Hit_rr1', .8, .2), .01, .35).tune('mar', [60, 64, 67], .1, .06, .22, .7, .6).x, -26, .1)
# each color of the tide: a wave coming in and a higher, fuller chord every time
for i, ch in enumerate(((60,), (60, 64), (64, 67), (67, 72, 76), (72, 76, 79), (76, 79, 84, 88))):
    m = Mix(1.2).add(sea(.5, 600, 2600 + i * 500, .35), 0, .5 + i * .05).add(drum('Cajon__Cajon_hit2_mp_rr1', .95 + i * .04), .12, .35)
    for j, k in enumerate(ch): m.add(note('mar', k, .5 + i * .05, .9), .12 + j * .02, .8); (i > 1) and m.add(note('kal', k + 12, .4, .6), .125 + j * .02, .3); (i > 3) and m.add(note('chi', k, .8, .8), .13 + j * .02, .3)
    put(f'climb{i}', m.x, -27 + i * .9, .13)
put('burst', Mix(.9).add(hit('Slapstick__slapstick_quiet_rr1', .8, .1), 0, .6).add(hp(shape(rec('Shaker_Small__Mid_Shaker_Roll_Fast_rr2')[int(.3 * SR):], .26, 4), 900), .01, .5).add(poof(.4), .02, .8).add(shape(rec('Mark_Trees__Legacy__windchimes_fastAsc1'), .5, 4), .08, .3).x, -25, .1)

# ---------- building and digging ----------
for ms in ((67, 72), (72, 76), (74, 79)): put('build', Mix(.9).add(hit('Woodblock__wood_click_f_rr1', .5, .09), 0, .8).add(drum('Cajon__Cajon_hit3_p_rr2', 1.2, .12), 0, .4).add(hit('Woodblock__wood_click_f_rr2', .54, .09), .12, .9).add(drum('Cajon__Cajon_hit3_p_rr1', 1.25, .12), .12, .4).tune('mar', ms, .26, .075, .25, .85, .75, .45).x, -25, .12)
for n, r in (('Shaker_Large__LShaker_Shake1D_rr2', .55), ('Shaker_Large__LShaker_Shake1D_rr3', .5), ('Shaker_Large__LShaker_Shake1U_rr4', .6)): put('dig', Mix(.45).add(lp(hit(n, r, .24, 4), 4200), 0, 1).add(lp(drum('Cajon__Cajon_hit2_pp_rr1', .9, .12), 900), .02, .7).x, -26, .06, 7000)
for g in (1, 2): put('land', Mix(.6).add(drum('Cajon__Cajon_hit3_mp_rr%d' % g, .8, .18), 0, 1).add(hit('Woodblock__wood_click_f_rr%d' % g, .42, .1), .008, .5).add(lp(note('mar', 48, .25, .9), 1500), 0, .6).add(lp(hit('Shaker_Large__LShaker_Hit_rr%d' % g, .7, .1), 5000), .03, .15).x, -24, .1)

# ---------- water ----------
for a, b in ((1.7, 3.6), (2.0, 4.2), (1.5, 3.2)): put('splash', Mix(.7).add(hp(sea(.5, 900, 6000, .07), 500), 0, .9).add(drop(a, b), .03, .5).add(drop(a * 1.4, b * 1.3, .06), .14, .28).x, -27, .08)
put('plunge', Mix(1.0).add(hp(sea(.55, 700, 4200, .06), 350), 0, .9).add(lp(drum('Cajon__Cajon_hit2_pp_rr2', .8, .14), 700), 0, .5).add(drop(1.3, 2.6, .1), .12, .6).add(drop(1.8, 3.8, .08), .25, .42).add(drop(2.4, 4.8, .07), .35, .28).x, -26, .12)
for p in (.35, .45): put('blow', lp(sea(.6, 500, 2600, p, 3), 3200), -28, .06, 6000)

# ---------- the games ----------
for a, b in ((60, 67), (62, 69), (64, 72)): put('step', Mix(.6).add(note('mar', a, .16, .9, 6), 0).add(note('mar', b, .32, .95), .09).add(hit('Woodblock__wood_click_mp', .7, .06), 0, .4).add(hit('Shaker_Small__Mid_ShakerLowFaster_Up_rr1', 1, .1), .09, .3).x, -25, .1)
for r in (1.0, 1.08): put('hit', Mix(.8).add(drum('Tom_1__Mallet__TomH_HitM_v4_rr1', 1.25 * r, .3), 0, 1).add(drum('Cajon__Cajon_hit1_f_rr1', r, .12), 0, .55).add(hit('Slapstick__slapstick_quiet_rr2', .9, .07), 0, .4).tune('mar', [67, 74], .07, .06, .2, .8, .35).x, -22, .1)
put('bighit', Mix(1.5).add(drum('Bass_Drum_1__BDrumNew_hit_v7_rr1', 1.3, .4), 0, .8).add(drum('Tom_1__Mallet__TomH_HitM_v4_rr2', 1.1, .4), 0, .9).add(hit('Slapstick__slapstick_rr2', .8, .1), 0, .4).add(hit('Suspended_Cymbal_1__susCymb1_hit_f1', 1, .8, 4), 0, .45).tune('mar', [72, 76, 79, 84], .08, .06, .25, .9, .55, .7).x, -19.5, .14)
put('charge', Mix(1.0).tune('mar', [60, 64, 67, 72, 76, 79], 0, .06, .18, .8, .7, .4).add(swell(.42), 0, .4).x, -26, .12)
put('unlock', Mix(1.0).add(lp(shape(rec('Ratchet__Ratchet1_Fast_rr1'), .22, 1.2), 6500), 0, .5).add(hit('Woodblock__wood_click_f_rr2', .55, .1), .24, .9).add(drum('Cajon__Cajon_hit3_p_rr1', 1, .14), .24, .6).tune('chi', [79, 84], .32, .09, .3, .8, .55, .6).x, -24, .12)
# the drum roll before the winners, and the crash after it
def roll(d=1.05):
    m = Mix(d + .3); t = 0; i = 0
    while t < d: v = .25 + .75 * (t / d) ** 1.3; m.add(drum(f"Bongos__Bongo{'HL'[i % 2]}_Hit1_v{3 if v > .5 else 2}_rr{1 + i // 2 % 2}", R.uniform(.98, 1.02), .16), t + R.uniform(-.003, .003), v); t += .085 - .03 * t / d; i += 1
    return m.x
put('drum', roll(), -25, .12)
put('cymbal', Mix(1.6).add(hit('Suspended_Cymbal_1__susCymb1_hit_f1', 1, 1.2, 4.5), 0, .8).add(drum('Cajon__Cajon_hit2_f_rr2', 1, .2), 0, .7).add(note('mar', 72, .5, .8), 0, .4).add(note('mar', 79, .5, .8), .01, .4).x, -23, .12)

# ---------- Ninja Defense ----------
for n, r in (('Shaker_Small__Mid_ShakerHighFaster_Up_rr1', .8), ('Shaker_Small__Mid_ShakerHighFaster_Up_rr2', .72), ('Shaker_Small__Mid_ShakerLowFaster_Up_rr1', .8)): put('n_throw', hp(hit(n, r, .1), 900), -36, .04)
for n, r in (('Bongos__BongoH_HitMuted1_v2_rr1', 1.25), ('Bongos__BongoH_HitMuted1_v2_rr2', 1.12), ('Bongos__BongoL_HitMuted2_v2_rr1', 1.35)): put('n_hit', hit(n, r, .08), -33, .04)
for n in ('Anvil__Anvil_Hit1_v2', 'Anvil__Anvil_Hit2_v2'): put('n_clang', lp(hit(n, .85, .16), 7000), -31, .08)
put('n_place', Mix(.5).add(hit('Slit_Drum__LogDrumLo_MedM_v3', 1.6, .2), 0, .9).add(hit('Slit_Drum__LogDrumHi_MedM_v3', 1.68, .24), .08, .9).add(hit('Shaker_Small__Mid_ShakerDouble_Down_rr2', 1, .12), .08, .2).x, -26, .08)
for a, b in ((84, 88), (86, 91), (88, 93)): put('n_chi', Mix(.6).tune('chi', [a, b], 0, .055, .14, .8, last=.4).x, -29, .1)
put('n_heal', Mix(.7).tune('kal', [76, 81], 0, .09, .25, .7, last=.5).x, -29, .14)
put('n_up', Mix(1.0).tune('kal', [67, 72, 76, 79], 0, .07, .24, .85, last=.6).add(note('chi', 79, .7, .8), .21, .4).x, -25, .14)
put('n_boom', Mix(1.3).add(drum('Bass_Drum_1__BDrumNew_hit_v7_rr2', 1.2, .5), 0, 1).add(drum('Cajon__Cajon_hit1_fff_rr1', .8, .2), 0, .6).add(lp(hit('Suspended_Cymbal_1__susCymb1_hit_f1', .7, .7), 4500), 0, .5).add(lp(poof(.7), 2200), 0, 1).x, -21, .14)
for a in (91, 96): put('n_ice', Mix(.4).tune('glo', [a, a + 3 if a == 93 else a + 5], 0, .04, .08, .6, last=.18).x, -34, .1)
for a in (1.5, 1.35): put('n_die', Mix(.55).add(shape(bend(rec('Slit_Drum__LogDrumHi_MedM_v3'), a * 1.6, a * .7, .16), .24), 0, .7).add(poof(.3), .05, .7).x, -29, .08)
put('n_gong', shape(rec('Gong_1__gong_f'), 2.6, 4.2), -21, .06)
put('n_bad', Mix(1.0).add(drum('Frame_Drum__HDrumL_Hit_v3_rr2', 1.3, .3), 0, .9).add(lp(note('mar', 55, .3, .9), 1600), 0, .6).add(drum('Frame_Drum__HDrumL_Hit_v3_rr1', 1.1, .4), .19, 1).add(lp(note('mar', 50, .45, .9), 1500), .19, .7).x, -24, .1)
put('n_no', Mix(.3).add(lp(hit('Woodblock__wood_click_mp', .5, .07), 1800), 0).add(lp(hit('Woodblock__wood_click_mp', .46, .07), 1800), .09).x, -32, .04)
put('n_warn', Mix(1.1).add(drum('Darbuka__Darbuka_1_hit_vl2_rr1', 1.1, .24), 0, .8).add(drum('Darbuka__Darbuka_1_hit_vl2_rr2', 1.1, .24), .17, .85).add(drum('Darbuka__Darbuka_1_hit_vl2_rr1', 1.0, .4), .34, 1).add(drum('Frame_Drum__HDrumL_Hit_v3_rr2', 1.2, .5), .34, .8).x, -24, .12)
put('n_leap', Mix(.4).add(shape(bend(rec('Slit_Drum__LogDrumHi_MedM_v3'), 1.6, 3.4, .16), .2), 0, .8).add(hp(hit('Shaker_Small__Mid_ShakerHighFaster_Down_rr1', .8, .12), 900), 0, .3).x, -30, .06)

# ---------- one file, and a list of where each sound starts ----------
# a tick right at the start (.02 s) that nobody hears. Browsers add a little silence when they unpack an mp3, not all the same
# amount, so the page looks for the tick and lines everything up with it.
def packed(S, name):
    lead = np.zeros(int(.12 * SR)); i = int(.02 * SR); lead[i:i + 44] = np.sin(np.arange(44) / SR * 2 * np.pi * 2000) * .8
    GAP = .06; pos = {}; parts = [lead]; at = len(lead)
    for k, takes in S.items():
        pos[k] = []
        for x in takes: pos[k].append([round(at / SR, 4), round(len(x) / SR, 3)]); parts += [x, np.zeros(int(GAP * SR))]; at += len(x) + int(GAP * SR)
    w = os.path.join(OUT, name + '.wav'); wavfile.write(w, SR, (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '80k', os.path.join(OUT, name + '.mp3')], check=True); os.remove(w)
    print(name, round(at / SR, 1), 's', os.path.getsize(os.path.join(OUT, name + '.mp3')) // 1024, 'KB'); return pos
if len(sys.argv) > 3: [wavfile.write(os.path.join(sys.argv[3], f'{k}-{i}.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)) for k, t in S.items() for i, x in enumerate(t)]
for k, t in S.items(): print(f"{k:9s}", ' '.join(f"{len(x) / SR:.2f}s/{loud(x):.0f}dB/pk{np.abs(x).max():.2f}" for x in t))

# ---------- the band: single notes for the music (app-tune.js), which only a teacher's screen plays ----------
B = {}
def band(name, f0, x, d, curve=4.0, wet=.1, hold=0.0): y = shape(x, d, curve, hold); y = room(y, wet); y = y / np.abs(y).max() * .7; k = min(len(y), 1500); y[-k:] *= np.linspace(1, 0, k); B.setdefault(name, []).append((f0, y))
for f, n in ((439, 'Ocarina_Typical__Sustains__SusVib__StdOcarina_SusVib_A3'), (556, 'Ocarina_Typical__Sustains__SusVib__StdOcarina_SusVib_C#4'), (662, 'Ocarina_Typical__Sustains__SusVib__StdOcarina_SusVib_E4'), (833, 'Ocarina_Typical__Sustains__SusVib__StdOcarina_SusVib_G#4'), (1052, 'Ocarina_Typical__Sustains__SusVib__StdOcarina_SusVib_C5'), (1326, 'Ocarina_Small__Sustain__ocarina_E5_sustain0')): band('flute', f, rec(n), .9, 2.2, .16, 1.0)
for f, n in [(159, 'Kalimba_Tanzania__MBira3_pluck_Main_D#2_k14'), (199, 'Kalimba_Tanzania__MBira3_pluck_Main_G2_k15')] + KITS['kal'][:1] + KITS['kal'][2:4] + KITS['kal'][6:7]: band('kalimba', f, rec(n), .9, 5)
for f, n in ((141, 'Zithers__Dan_Tranh__Normal__C#2_f_1'), (211.3, 'Zithers__Dan_Tranh__Normal__G#2_f_1'), (289, 'Zithers__Dan_Tranh__Normal__C#3_f_1'), (369, 'Zithers__Dan_Tranh__Normal__F#3_f_1'), (493, 'Zithers__Dan_Tranh__Normal__B3_f_1'), (623, 'Zithers__Dan_Tranh__Normal__D#4_f_1')): band('zither', f, rec(n), 1.1, 5)
for f, n in ((87, 'Marimba__Marimba_hit_Outrigger_F1_med_01'), (131, 'Marimba__Marimba_hit_Outrigger_C2_med_01')): band('bass', f, rec(n), .8, 4, .05)
for n, r, k, d in (('Cajon__Cajon_hit2_mp_rr1', 1, 'boom', .25), ('Frame_Drum__HDrumL_Hit_v3_rr2', 1.1, 'taiko', .7), ('Woodblock__wood_click_mp', .8, 'tok', .08), ('Bongos__BongoH_Hit1_v2_rr1', 1, 'bongo', .16), ('Shaker_Small__Mid_ShakerHighFaster_Up_rr1', 1, 'shake', .1), ('Shaker_Small__Mid_ShakerHighFaster_Down_rr2', 1, 'shake', .1)): band(k, 0, pitch(rec(n), r), d, 4, .06)
band('wash', 0, rec('Suspended_Cymbal_1__susCymb1_hit_mp1'), 1.3, 4, .06)
bp = packed({k: [y for _, y in v] for k, v in B.items()}, 'music')
ver = lambda f: f + '?v=' + hashlib.sha256(open(os.path.join(OUT, f), 'rb').read()).hexdigest()[:8]; sp = packed(S, 'sounds')
open(os.path.join(OUT, 'sound-map.js'), 'w').write('/* Made by tools/make-sounds.py: where each sound starts in sounds.mp3 and music.mp3, and how long it is, in seconds. */\nwindow.QI_SOUNDS = ' + json.dumps(sp, separators=(',', ':')) + ';\nwindow.QI_BAND = ' + json.dumps({k: [[q[0], q[1], f] for q, (f, _) in zip(bp[k], v)] for k, v in B.items()}, separators=(',', ':')) + ';\nwindow.QI_SOUND_FILES = ' + json.dumps([ver('sounds.mp3'), ver('music.mp3')]) + ';\n')
