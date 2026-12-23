"""srt.py -> out/captions.srt from the timed words (script spelling), for upload as the subtitle file.
Lines up to 42 characters. One sentence at a time, cut where it reads well: never after a small word like "the" or "to",
and never with one word left alone (the same rule as the words on the screen, engine/frame.tsx)."""
import json, os, re
TL = json.load(open('remotion/src/timeline.json'))
def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{min(999, int(round((s % 1) * 1000))):03d}'
words = [w for p in TL['parts'] for w in p['words']]
WEAK = set('a an the to of in on at by for from with and but or nor so as if than that this these those his her its my your our their he she it we they i you is are was were be been has had have do did does not no very too into onto over under one two even before after until because when while'.split())
MAX = 42
def cut(w):
    n = len(w); ln = lambda a, b: sum(len(q['t']) + 1 for q in w[a:b]) - 1
    goal = ln(0, n) / -(-ln(0, n) // MAX); best, frm = [0] + [1e9] * n, [0] * (n + 1)
    for b in range(1, n + 1):
        for a in range(b - 1, -1, -1):
            l = ln(a, b)
            if l > MAX and b - a > 1: break
            t = w[b - 1]['t']; c = best[a] + 30 + ((l - goal) / 3) ** 2
            if b < n: c += -25 if t[-1] in ',;:' else 70 if re.sub('[^a-z]', '', t.lower()) in WEAK else 0
            if n > 2 and b - a == 1 and l < 11: c += 60
            if b == n and a > 0 and l < MAX * .36: c += 30
            if c < best[b]: best[b], frm[b] = c, a
    out, b = [], n
    while b: out.insert(0, w[frm[b]:b]); b = frm[b]
    return out
cues, sent = [], []
for i, w in enumerate(words):
    sent.append(w)
    if i == len(words) - 1 or re.search(r'[.?!]["\')]*$', w['t']):
        cues += [(c[0]['s'], c[-1]['e'] + .15, ' '.join(x['t'] for x in c)) for c in cut(sent)]; sent = []
os.makedirs('out', exist_ok=True)
with open('out/captions.srt', 'w') as f:
    for k, (a, b, t) in enumerate(cues, 1):
        if k < len(cues): b = min(b, cues[k][0] - .02)
        f.write(f'{k}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
print(len(cues), 'captions -> out/captions.srt')
