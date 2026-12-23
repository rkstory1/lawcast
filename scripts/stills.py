"""stills.py first [seconds=15] | shots [0.65] | review  -> stills and contact sheets, without picking times by hand.
  first:  one still a second for the opening (the look gate)
  shots:  one still per shot of Video.tsx, at that part of the shot
  review: every shot three times, near its start, middle and end (0.06, 0.65, 0.95): poses must hold at both ends.
          One folder and one set of sheets for each. This is the pass to run before a render
Add --short or --long to override project.json "format", --full to keep the title and the words on the sheets.
Each run writes a new folder in remotion/out/."""
import sys, json, subprocess, time, os
args = [a for a in sys.argv[1:] if not a.startswith('--')]
mode = args[0] if args else 'shots'
if mode not in ('first', 'shots', 'review'): raise SystemExit(__doc__)
if subprocess.run([sys.executable, 'checkcues.py']).returncode: raise SystemExit('fix the cues first')
if os.path.exists('remotion/node_modules/.bin/tsc'):   # a wrong name or prop, before minutes of rendering
    bad = [l for l in subprocess.run(['node_modules/.bin/tsc', '--noEmit', '-p', '.'], cwd='remotion', capture_output=True, text=True).stdout.splitlines() if ': error' in l]
    for l in bad[:8]: print('TYPE', l[:240])
    if bad: print(f'{len(bad)} type errors: most of these draw nothing or draw it wrong, so fix them first')
fmt = 'Long' if '--long' in sys.argv else 'Short' if '--short' in sys.argv else ('Long' if json.load(open('project.json')).get('format') == 'long' else 'Short')
cfg = json.load(open('project.json')); json.dump({k: cfg[k] for k in ('title', 'handle', 'yellow', 'captions') if k in cfg}, open('remotion/src/conf.json', 'w'), indent=1)
info = json.load(open('remotion/out/shots.json'))
starts = [t for _, t in info['shots']] + [info['end']]
at = lambda k: [a + (b - a) * k for a, b in zip(starts, starts[1:])]
if mode == 'first':
    n = float(args[1]) if len(args) > 1 else 15
    runs = [('first', [i + 0.5 for i in range(int(min(n, info['end'])))])]
elif mode == 'shots': runs = [('shots', at(float(args[1]) if len(args) > 1 else 0.65))]
else: runs = [('review-1start', at(.06)), ('review-2mid', at(.65)), ('review-3end', at(.95))]
stamp = time.strftime('%H%M%S')
for name, ts in runs:
    out = f'out/{name}-{fmt.lower()}-{stamp}'
    subprocess.run(['node', 'stills.mjs', fmt, '0.5', out, *[f'{t:.2f}' for t in ts]], cwd='remotion', check=True)
    subprocess.run(['bash', 'sheet.sh', 'remotion/' + out, *(['full'] if '--full' in sys.argv else [])], check=True)
