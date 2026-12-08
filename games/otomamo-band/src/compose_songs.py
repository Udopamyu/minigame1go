# Six stage songs, 16 bars x 16 steps (16th notes), dance-pop leaning.
# Event: [step, notes, len, soundLv, attackLv(, vel)]
#   soundLv: the part plays this note from that level up
#   attackLv: the girl attacks on this note from that level up (9 = never, texture only)
# Pattern chars: '1','2','3' sound=attack=level; a=(1,2) b=(1,3) c=(2,3); x=(1,-) y=(2,-) z=(3,-)
import json, sys

BARS = 16
PM = {'1': (1, 1), '2': (2, 2), '3': (3, 3), 'a': (1, 2), 'b': (1, 3), 'c': (2, 3), 'x': (1, 9), 'y': (2, 9), 'z': (3, 9)}
PCN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'M7': [0, 4, 7, 11], 'sus4': [0, 5, 7], 'dim': [0, 3, 6]}

def nm(s):
    pc = PCN[s[0]]; i = 1
    if s[1:2] == '#': pc += 1; i = 2
    elif s[1:2] == 'b': pc -= 1; i = 2
    return 12 * (int(s[i:]) + 1) + pc

def chord(name):
    pc = PCN[name[0]]; i = 1
    if name[1:2] == '#': pc += 1; i = 2
    elif name[1:2] == 'b': pc -= 1; i = 2
    return (pc % 12, QUAL[name[i:]])

class Song:
    def __init__(s, name, bpm, chords, style):
        s.name, s.bpm, s.style = name, bpm, style
        s.ch = []
        for c in chords:
            p = c.split()
            s.ch.append([chord(p[0]), chord(p[1] if len(p) > 1 else p[0])])
        s.parts = {}
    def at(s, b, st): return s.ch[b % BARS][0 if st < 8 else 1]
    def pcs(s, ch): return {(ch[0] + i) % 12 for i in ch[1]}

def tones(S, ch, lo, hi, color=False, noroot=False):
    iv = ch[1] if color else [i for i in ch[1] if i != 11]
    if noroot and 11 in ch[1]: iv = [i for i in iv if i != 0]
    P = {(ch[0] + i) % 12 for i in iv}
    return [m for m in range(lo, hi + 1) if m % 12 in P]
def near(S, ch, t, lo=0, hi=127):
    T = tones(S, ch, lo, hi); return min(T, key=lambda m: (abs(m - t), m))
def root(ch, lo):
    r = ch[0]
    while r < lo: r += 12
    return r

def pats(A, B=None, over=None):
    out = [A] * 8 + [B or A] * 8
    for k, v in (over or {}).items(): out[k] = v
    return [p.replace(' ', '') for p in out]

def gen(S, P, pitch, vel=None, minlen=1):
    ev = []
    for b in range(BARS):
        p = P[b]; assert len(p) == 16, (S.name, b, p)
        idx = [i for i in range(16) if p[i] != '.']
        for j, st in enumerate(idx):
            c = p[st]; sl, al = PM[c]; nxt = idx[j + 1] if j + 1 < len(idx) else 16
            ch = S.at(b, st); notes = pitch(b, st, ch, c)
            if not notes: continue
            if isinstance(notes, int): notes = [notes]
            v = vel(b, st, c) if vel else (0.6 if c in 'xyz' else 1)
            L = nxt - st
            if st < 8 and nxt > 8 and S.ch[b][0] != S.ch[b][1]: L = 8 - st
            e = [b * 16 + st, sorted(set(notes)), max(minlen, L), sl, al]
            if abs(v - 1) > 1e-6: e.append(round(v, 2))
            ev.append(e)
    return ev

def drums(rows):
    ev = []
    for code, P in rows.items():
        for b in range(BARS):
            p = P[b]; assert len(p) == 16, (code, b, p)
            for st in range(16):
                c = p[st]
                if c == '.': continue
                sl, al = PM[c]; v = 0.6 if c in 'xyz' else 1
                if code in (3, 4, 6) and c in 'xyz': v = 0.8
                e = [b * 16 + st, [code], 1, sl, al]
                if v != 1: e.append(v)
                ev.append(e)
    return ev

def melody(S, bars, lv=None):
    """bars: 16 strings of 16 tokens. note / '-' hold / '.' rest"""
    ev = []
    for b, line in enumerate(bars):
        tk = line.split(); assert len(tk) == 16, (S.name, b, len(tk), line)
        for i, t in enumerate(tk):
            if t in '-.': continue
            L = 1
            while i + L < 16 and tk[i + L] == '-': L += 1
            al = lv(i) if lv else (1 if i % 4 == 0 else 2 if i % 2 == 0 else 3)
            ev.append([b * 16 + i, [nm(t)], L, 1, al])
    return ev

def harmony(S, mel, slA=3, slB=2, lo=48, below=True):
    out = []
    for e in mel:
        b, st = divmod(e[0], 16); m = e[1][0]; ch = S.at(b, st); h = None
        rng = range(3, 10) if below else range(-9, -2)
        for d in rng:
            if (m - d) % 12 in S.pcs(ch) and m - d >= lo: h = m - d; break
        if h is None: continue
        out.append([e[0], [h], e[2], slB if b >= 8 else slA, 9])
    return out

def check(S, mel, ins):
    bad = []
    for e in mel:
        b, st = divmod(e[0], 16)
        if st % 4: continue
        ch = S.at(b, st)
        if e[1][0] % 12 not in S.pcs(ch):
            iv = (e[1][0] - ch[0]) % 12
            if iv not in (2, 5, 9, 11, 10, 6): bad.append((b, st, e[1][0], iv))
    if bad: print('  CHECK', S.name, ins, bad)

def pad(S):
    out = []
    for b in range(BARS):
        for h in (0, 1):
            ch = S.ch[b][h]
            if h == 1 and S.ch[b][1] == S.ch[b][0]: continue
            v = sorted(near(S, ch, t, 52, 72) for t in (55, 60, 64))
            L = 16 if S.ch[b][1] == S.ch[b][0] else 8
            out.append([b * 16 + h * 8, sorted(set(v)), L])
    return out

def voice_line(S, lo, hi, start):
    st = {'p': start}
    def f(b, s, ch, c):
        T = tones(S, ch, lo, hi, noroot=True); n = min(T, key=lambda m: (abs(m - st['p']), m)); st['p'] = n; return n
    return f

def stab(S, top, n=3, lo=48, color=False):
    def f(b, s, ch, c):
        out = []
        for m in tones(S, ch, lo, top, color)[::-1]:
            if any(abs(m - o) in (1, 2) for o in out): continue
            out.append(m)
            if len(out) == n: break
        return out
    return f

def arp(S, lo, seq, span=26):
    def f(b, s, ch, c):
        T = tones(S, ch, lo, lo + span, noroot=True); return T[seq[s] % len(T)]
    return f

def bassfn(S, lo=36, offs=None):
    offs = offs or {}
    def f(b, s, ch, c):
        r = root(ch, lo)
        o = offs.get(s, 0)
        if o == 'b7': return r + (10 if 10 in ch[1] else 7)
        if o == 'third': return r + ch[1][1]
        if o == 'appr':
            nb, ns = (b + (s + 2) // 16) % BARS, (s + 2) % 16
            nr = root(S.at(nb, ns), lo)
            T = [m for m in tones(S, ch, lo - 5, lo + 14) if m != r]
            return min(T, key=lambda m: (abs(m - nr), m))
        return r + o
    return f

def falling(S, hi, span=14):
    def f(b, s, ch, c):
        T = tones(S, ch, hi - span, hi, noroot=True)[::-1]
        k = (s // 2) % len(T)
        return T[min(k, len(T) - 1)]
    return f

# ---------------------------------------------------------------- S1 はじまりの草原
def s1():
    S = Song('sunny', 128, ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'G Em', 'C D'],
             dict(dr='disco', ba='synth', gt='cut', kb='synth', tp='bright', vo='lead', vn='pad', pump=.28, rv=.45, dly=.75))
    M = melody(S, [
        'G4 - . B4 - . D5 - - - B4 - G4 - A4 -',
        'A4 - - - . . F#4 - A4 - - - D5 - A4 -',
        'G4 - . B4 - . E5 - - - D5 - B4 - G4 -',
        'E4 - - - G4 - - - . . C5 - B4 - G4 -',
        'D5 - . B4 - . D5 - G5 - - - F#5 - D5 -',
        'E5 - D5 - - - A4 - - - . . A4 - B4 -',
        'C5 - - - E5 - - - D5 - C5 - - - B4 -',
        'A4 - - - - - - - . . D5 - E5 - F#5 -',
        'G5 - - - E5 - . G5 - . E5 - D5 - C5 -',
        'D5 - - - A4 - . D5 - . F#5 - E5 - D5 -',
        'D5 - - - B4 - . D5 - . F#5 - E5 - D5 -',
        'E5 - - - - - - - . . G4 - B4 - D5 -',
        'E5 - - - G5 - . E5 - . D5 - C5 - - -',
        'D5 - - - F#5 - . A5 - - - - G5 - F#5 -',
        'G5 - - - D5 - - - E5 - - - B4 - - -',
        'C5 - - - E5 - - - D5 - - - - - . .'])
    check(S, M, 'vo')
    S.parts['vo'] = M + harmony(S, M, lo=60)
    fill = {7: '1...1...1...1...', 15: '1...1...1...1...'}
    S.parts['dr'] = drums({
        0: pats('1...1...1...1...'),
        7: pats('....a.......a...'),
        3: pats('..a...a...a...a.'),
        2: pats('.y.y.y.y.y.y.y.y'),
        8: pats('z.z.z.z.z.z.z.z.'),
        4: pats('y...............', over={8: 'y...............'}) ,
        6: pats('................', over={7: '............zzzz', 15: '............zzzz'}),
        1: pats('................', over={7: '.......z.....z.z', 15: '..........z.z.zz'}),
    })
    S.parts['ba'] = gen(S, pats('1.cza.c.1.cza.cz'), bassfn(S, 36, {2: 12, 3: 12, 6: 12, 10: 12, 11: 12, 14: 12, 15: 12}))
    S.parts['gt'] = gen(S, pats('.ya3yy13.ya3yy13'), stab(S, 71, 3, 60), vel=lambda b, s, c: .5 if c in 'xyz' else (1 if s % 4 == 2 else .8))
    S.parts['kb'] = gen(S, pats('1..b..a...1..b.a'), stab(S, 76, 3, 60))
    S.parts['tp'] = gen(S, pats('1.......a..b..a.', '1.....a...a..b..'), stab(S, 79, 2, 67))
    S.parts['sx'] = gen(S, pats('1.......a...b.b.'), voice_line(S, 55, 67, 62))
    S.parts['vn'] = gen(S, pats('1...b...a...b...'), voice_line(S, 76, 88, 79))
    S.parts['hp'] = gen(S, pats('1.b.a.b.1zbza.b.'), arp(S, 67, [0, 0, 1, 1, 2, 2, 3, 3, 4, 3, 3, 2, 2, 1, 1, 0]))
    S.parts['fl'] = gen(S, pats('........1.b.a.b.', '1.......a.b.1.b.'), falling(S, 91))
    return S

# ---------------------------------------------------------------- S2 こおりの小道
def s2():
    S = Song('winter', 108, ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'E'],
             dict(dr='soft', ba='soft', gt='clean', kb='ep', tp='muted', vo='choir', vn='lead', pump=.12, rv=.7, dly=.75))
    M = melody(S, [
        'E5 - - - - - . . A5 - - - G5 - E5 -',
        'F5 - - - - - . . C5 - - - D5 - E5 -',
        'E5 - - - - - . . G5 - - - E5 - D5 -',
        'D5 - - - - - - - . . B4 - C5 - D5 -',
        'E5 - - - - - . . C6 - - - B5 - A5 -',
        'A5 - - - - - . . F5 - - - G5 - A5 -',
        'F5 - - - E5 - D5 - - - . . F5 - A5 -',
        'G#5 - - - - - - - B5 - - - - - . .',
        'C6 - - - A5 - - - F5 - - - A5 - C6 -',
        'D6 - - - B5 - - - G5 - - - B5 - D6 -',
        'E6 - - - - - - - D6 - B5 - G5 - - -',
        'A5 - - - - - - - . . . . E5 - A5 -',
        'C6 - - - A5 - - - F5 - - - A5 - C6 -',
        'D6 - - - B5 - - - D6 - - - E6 - F6 -',
        'E6 - - - - - - - D6 - C6 - - - B5 -',
        'B5 - - - G#5 - - - E5 - - - - - . .'])
    check(S, M, 'vn')
    S.parts['vn'] = M + harmony(S, M, lo=64)
    S.parts['dr'] = drums({
        0: pats('1.......1.......', '1...y...1...y.y.'),
        5: pats('....a.......a...', '................'),
        7: pats('................', '....a.......a...'),
        2: pats('..c...c...c...c.'),
        8: pats('.y.y.y.y.y.y.y.y'),
        3: pats('..............z.'),
        4: pats('y...............', over={8: 'y...............'}),
    })
    S.parts['ba'] = gen(S, pats('1.....c.a.....c.', '1.....c.a..z..c.'), bassfn(S, 33, {6: 7, 11: 12, 14: 'appr'}))
    S.parts['gt'] = gen(S, pats('1.b.a.b.1.b.a...'), arp(S, 52, [0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 4, 4, 3, 3, 2, 2]))
    S.parts['kb'] = gen(S, pats('1.......a...b.b.'), stab(S, 71, 4, 52), vel=lambda b, s, c: .7 if s in (12, 14) else 1)
    S.parts['hp'] = gen(S, pats('1zbza.b.1zbza.b.'), arp(S, 76, [0, 1, 1, 2, 2, 3, 3, 4, 4, 3, 3, 2, 2, 1, 1, 0], 18))
    S.parts['vo'] = gen(S, pats('1.......a.......'), voice_line(S, 62, 74, 67))
    S.parts['fl'] = gen(S, pats('........1...a.b.', '1.......a...b.b.'), falling(S, 93))
    S.parts['tp'] = gen(S, pats('1.......a...b...'), voice_line(S, 60, 70, 64))
    S.parts['sx'] = gen(S, pats('1.......a.....b.'), voice_line(S, 52, 62, 57))
    return S

# ---------------------------------------------------------------- S3 よぞらの森
def s3():
    S = Song('night', 124, ['Dm7', 'Am7', 'BbM7', 'C', 'Dm7', 'Am7', 'BbM7', 'C A7', 'BbM7', 'C', 'Am7', 'Dm7', 'BbM7', 'C', 'Gm7', 'A7'],
             dict(dr='disco', ba='synth', gt='cut', kb='ep', tp='bright', vo='choir', vn='pad', pump=.3, rv=.5, dly=.75))
    M = melody(S, [
        'A4 - - - . . A4 - C5 - - - D5 - . .',
        'E5 - - - . . C5 - A4 - - - G4 - . .',
        'F4 - - - . . A4 - D5 - - - C5 - Bb4 -',
        'C5 - - - - - - - . . E5 - G5 - E5 -',
        'F5 - - - . . E5 - D5 - - - C5 - A4 -',
        'C5 - - - . . A4 - G4 - - - E4 - . .',
        'D5 - - - - - F5 - - - E5 - D5 - - -',
        'E5 - - - - - G5 - E5 - - - C#5 - - -',
        'D5 - F5 - - - A5 - - - F5 - D5 - C5 -',
        'E5 - G5 - - - C6 - - - G5 - E5 - - -',
        'E5 - - - A5 - - - G5 - E5 - C5 - - -',
        'D5 - - - - - - - . . F5 - E5 - D5 -',
        'D5 - F5 - - - A5 - - - F5 - D5 - C5 -',
        'E5 - G5 - - - C6 - - - B5 - G5 - - -',
        'Bb5 - - - A5 - G5 - - - F5 - D5 - - -',
        'E5 - - - C#5 - - - A4 - - - - - . .'])
    check(S, M, 'sx')
    S.parts['sx'] = M + harmony(S, M, lo=55)
    S.parts['dr'] = drums({
        0: pats('1...1...1...1...'),
        7: pats('....a.......a...'),
        3: pats('..a...a...a...a.'),
        2: pats('.y.y.y.y.y.y.y.y'),
        1: pats('.......z.z....z.', over={7: '.......z..z.zzzz', 15: '..........zzzzzz'}),
        4: pats('y...............', over={8: 'y...............'}),
        5: pats('................', '...z......z.....'),
    })
    S.parts['ba'] = gen(S, pats('1.cxa.cz1.cxa.cz'), bassfn(S, 38, {2: 12, 3: 12, 6: 'b7', 7: 12, 10: 12, 11: 12, 14: 'b7', 15: 12}))
    S.parts['gt'] = gen(S, pats('.ya3yy13.ya3yy13'), stab(S, 74, 3, 62), vel=lambda b, s, c: .5 if c in 'xyz' else (1 if s % 4 == 2 else .8))
    S.parts['kb'] = gen(S, pats('1.....a.....b.b.'), stab(S, 72, 4, 55, True))
    S.parts['tp'] = gen(S, pats('......1.......a.', '......1...b...a.'), stab(S, 79, 2, 67))
    S.parts['vo'] = gen(S, pats('1.......a.......'), voice_line(S, 62, 72, 65))
    S.parts['vn'] = gen(S, pats('1...b...a...b...'), voice_line(S, 76, 88, 81))
    S.parts['hp'] = gen(S, pats('1.b.a.b.1zbza.b.'), arp(S, 69, [0, 0, 2, 2, 1, 1, 3, 3, 2, 2, 4, 4, 3, 3, 1, 1]))
    S.parts['fl'] = gen(S, pats('........1.b.a.b.', '1.......a.b.1.b.'), falling(S, 93))
    return S

# ---------------------------------------------------------------- S4 ふたまたの花畑
def s4():
    S = Song('bossa', 112, ['GM7', 'F#m7', 'Em7', 'A7', 'DM7', 'Bm7', 'Em7', 'A7', 'GM7', 'A7', 'F#m7', 'Bm7', 'GM7', 'A7', 'Bm7 E7', 'Em7 A7'],
             dict(dr='brush', ba='soft', gt='clean', kb='ep', tp='muted', vo='choir', vn='pad', pump=.14, rv=.55, dly=.75))
    M = melody(S, [
        'B5 - - - A5 - - - F#5 - - - D5 - . .',
        'E5 - - - - - . . A5 - - - C#6 - - -',
        'B5 - - - G5 - - - E5 - - - D5 - . .',
        'E5 - - - - - . . G5 - - - A5 - B5 -',
        'A5 - - - F#5 - - - C#6 - - - A5 - . .',
        'B5 - - - - - D6 - - - C#6 - B5 - A5 -',
        'G5 - - - - - B5 - - - A5 - G5 - E5 -',
        'C#6 - - - - - - - . . A5 - B5 - C#6 -',
        'D6 - - - B5 - - - F#6 - - - D6 - - -',
        'C#6 - - - A5 - - - E6 - - - C#6 - - -',
        'A5 - - - - - C#6 - - - E6 - - - C#6 -',
        'D6 - - - - - - - . . B5 - C#6 - D6 -',
        'D6 - - - B5 - - - F#6 - - - D6 - - -',
        'E6 - - - C#6 - - - G6 - - - E6 - - -',
        'F#6 - - - D6 - - - E6 - - - B5 - G#5 -',
        'G5 - - - B5 - - - A5 - - - C#6 - - -'])
    check(S, M, 'fl')
    S.parts['fl'] = M + harmony(S, M, lo=69)
    S.parts['dr'] = drums({
        0: pats('1...1...1...1...'),
        2: pats('..a...a...a...a.'),
        5: pats('y..y..y...y..y..', 'y..y..y...y..y..'),
        8: pats('.z.z.z.z.z.z.z.z'),
        1: pats('................', '....y.......y...'),
        4: pats('................', over={8: 'y...............'}),
    })
    S.parts['ba'] = gen(S, pats('1..c..a.1..c..a.'), bassfn(S, 38, {3: 12, 6: 7, 11: 12, 14: 7}))
    S.parts['gt'] = gen(S, pats('b..1..a...1..b..'), stab(S, 66, 4, 52), vel=lambda b, s, c: .85)
    S.parts['kb'] = gen(S, pats('1.......a.....b.'), stab(S, 74, 4, 57, True))
    S.parts['vo'] = gen(S, pats('1.......a...b...'), voice_line(S, 62, 72, 66))
    S.parts['vn'] = gen(S, pats('1...........a...'), voice_line(S, 76, 88, 81))
    S.parts['tp'] = gen(S, pats('..........1.a.b.', '......1...a...b.'), falling(S, 79, 12))
    S.parts['sx'] = gen(S, pats('1.......a.....b.'), voice_line(S, 52, 64, 59))
    S.parts['hp'] = gen(S, pats('1.b.a.b.1.b.a.b.'), arp(S, 62, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 3, 3, 2, 2, 1, 1]))
    return S

# ---------------------------------------------------------------- S5 ゆうやけの港
def s5():
    S = Song('ska', 144, ['Bb', 'F', 'Gm', 'Eb', 'Bb', 'F', 'Eb', 'F', 'Eb', 'F', 'Dm', 'Gm', 'Eb', 'F', 'Gm Cm7', 'F'],
             dict(dr='rock', ba='pick', gt='funk', kb='piano', tp='bright', vo='choir', vn='pad', pump=.2, rv=.42, dly=.75))
    lead = [
        'D5 - - - F5 - - - . . Bb5 - - - A5 -',
        'A5 - - - F5 - - - C5 - - - . . . .',
        'Bb4 - - - D5 - - - G5 - - - F5 - D5 -',
        'Eb5 - - - - - . . G5 - - - F5 - Eb5 -',
        'F5 - - - D5 - - - . . F5 - Bb5 - D6 -',
        'C6 - - - - - A5 - - - F5 - - - . .',
        'G5 - - - F5 - Eb5 - - - G5 - Bb5 - - -',
        'A5 - - - - - - - . . F5 - G5 - A5 -',
        'Bb5 - - - G5 - - - Eb5 - - - G5 - Bb5 -',
        'C6 - - - A5 - - - F5 - - - A5 - C6 -',
        'D6 - - - - - C6 - A5 - - - F5 - - -',
        'G5 - - - - - - - . . D5 - F5 - G5 -',
        'Bb5 - - - G5 - - - Eb5 - - - G5 - Bb5 -',
        'C6 - - - A5 - - - C6 - - - D6 - Eb6 -',
        'D6 - - - Bb5 - - - C6 - - - G5 - - -',
        'A5 - - - - - - - F5 - - - - - . .']
    M = melody(S, lead)
    check(S, M, 'tp')
    S.parts['tp'] = M
    H = harmony(S, M, lo=58)
    S.parts['sx'] = [[e[0], e[1], e[2], 1, (1 if e[0] % 4 == 0 else 2 if e[0] % 2 == 0 else 3)] for e in H]
    S.parts['dr'] = drums({
        0: pats('1...1...1...1...'),
        1: pats('....a.......a...'),
        3: pats('..a...a...a...a.'),
        2: pats('.y.y.y.y.y.y.y.y'),
        6: pats('................', over={7: '............zzzz', 15: '..........zz.zzz'}),
        4: pats('y...............', over={8: 'y...............', 4: 'y...............', 12: 'y...............'}),
    })
    S.parts['ba'] = gen(S, pats('1.c.a.c.1.c.a.c.'), bassfn(S, 34, {2: 'third', 4: 7, 6: 12, 10: 'third', 12: 7, 14: 'appr'}))
    S.parts['gt'] = gen(S, pats('..1y..ay..1y..ay'), stab(S, 70, 3, 58))
    S.parts['kb'] = gen(S, pats('..a...1...a...1.'), stab(S, 77, 3, 62))
    S.parts['vo'] = gen(S, pats('1.......a...b...', '1...b...a...b...'), voice_line(S, 62, 74, 65))
    S.parts['vn'] = gen(S, pats('1.......a...b...'), voice_line(S, 77, 89, 82))
    S.parts['hp'] = gen(S, pats('1.b.a.b.1.b.a.b.'), arp(S, 70, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 3, 3, 2, 2, 1, 1]))
    S.parts['fl'] = gen(S, pats('........1.b.a.b.', '1.......a.b.1.b.'), falling(S, 94))
    return S

# ---------------------------------------------------------------- S6 ほしぞらのお城
def s6():
    S = Song('castle', 136, ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'Am B', 'B'],
             dict(dr='rock', ba='pick', gt='drive', kb='synth', tp='bright', vo='choir', vn='lead', pump=.22, rv=.6, dly=.75))
    M = melody(S, [
        'B5 - - - - - . . G5 - - - E5 - G5 -',
        'C6 - - - - - . . G5 - - - E5 - C6 -',
        'B5 - - - D6 - - - G5 - - - B5 - D6 -',
        'F#6 - - - - - - - E6 - D6 - A5 - - -',
        'G6 - - - - - . . E6 - - - B5 - G5 -',
        'E6 - - - - - . . C6 - - - G5 - E5 -',
        'A5 - - - C6 - - - E6 - - - D6 - C6 -',
        'B5 - - - - - - - D#6 - - - F#6 - - -',
        'E6 - - - - - E6 - G6 - - - E6 - D6 -',
        'F#6 - - - - - F#6 - A6 - - - F#6 - E6 -',
        'D6 - - - - - D6 - F#6 - - - D6 - B5 -',
        'E6 - - - - - - - . . B5 - D6 - E6 -',
        'E6 - - - - - E6 - G6 - - - E6 - D6 -',
        'F#6 - - - - - A6 - - - G6 - F#6 - E6 -',
        'E6 - - - C6 - - - D#6 - - - F#6 - - -',
        'B5 - - - - - - - . . . . . . . .'])
    check(S, M, 'vn')
    S.parts['vn'] = M + harmony(S, M, lo=67)
    S.parts['dr'] = drums({
        0: pats('1...1...1...1...', '1...1...1...1.z.'),
        1: pats('....a.......a...'),
        2: pats('..a...a...a...a.'),
        8: pats('.z.z.z.z.z.z.z.z'),
        6: pats('................', over={7: '........zz.zzzzz', 15: '....zz.zzz.zzzzz'}),
        4: pats('y...............', over={4: 'y...............', 8: 'y...............', 12: 'y...............'}),
    })
    S.parts['ba'] = gen(S, pats('1.c.a.c.1.c.a.c.', '1zczazcz1zczazcz'), bassfn(S, 36, {}))
    S.parts['gt'] = gen(S, pats('1.c.a.c.1.c.a.c.'), lambda b, s, ch, c: [root(ch, 40), root(ch, 40) + 7, root(ch, 40) + 12])
    S.parts['kb'] = gen(S, pats('1zzzbzzza.zzbzzz', '1zzzbzzza.zzbzzz'), lambda b, s, ch, c: stab(S, 76, 4, 60)(b, s, ch, c) if s % 4 == 0 else arp(S, 72, [0, 0, 1, 2, 0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3], 16)(b, s, ch, c))
    S.parts['vo'] = gen(S, pats('1.......a...b...'), voice_line(S, 64, 76, 67))
    S.parts['tp'] = gen(S, pats('1.....a.....b.b.', '1..b..a...a...b.'), stab(S, 79, 2, 64))
    S.parts['sx'] = gen(S, pats('1.......a.....b.'), voice_line(S, 52, 64, 55))
    S.parts['hp'] = gen(S, pats('1.b.a.b.1.b.a.b.'), arp(S, 64, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 4, 4, 2, 2]))
    S.parts['fl'] = gen(S, pats('........1.b.a.b.', '1.......a.b.1.b.'), falling(S, 95))
    return S

def out(S):
    d = dict(name=S.name, bpm=S.bpm, bars=BARS, style=S.style, pad=pad(S), parts=S.parts)
    # hit counts per level (attack steps per bar)
    hits = {}
    for ins, ev in S.parts.items():
        r = []
        for L in (1, 2, 3):
            st = {e[0] for e in ev if e[3] <= L and e[4] <= L}
            r.append(round(len(st) / BARS, 2))
        hits[ins] = r
    d['hits'] = hits
    return d

songs = [out(f()) for f in (s1, s2, s3, s4, s5, s6)]
for s in songs: print(s['name'], s['bpm'], s['hits'])
txt = json.dumps(songs, separators=(',', ':'))
open(__import__('pathlib').Path(__file__).with_name('songs.json'), 'w').write(txt)
print('bytes', len(txt))
