// node render.mjs [scale] [Short|Long] -> out/master-<Short|Long>-<scale>x.mp4
// (scale 1 = 1080p, 2 = 4K; Short is 9:16, Long is 16:9; the default comes from project.json "format")
// Renders 15 s segments (450 frames), each in a fresh browser, and checks each for one-frame flashes with ../flicker.py.
// A flash that comes back on the same frames is in the drawing (a fast shake, a blink of light), not a broken frame: then it
// stops trying and tells you which second to look at. Segments are joined without re-encoding.
// Env: CONC   parallel frames, default 3 (2 when the computer is busy; 4 ran out of memory on a 16 GB Mac)
//      TRIES  most tries for one segment, default 3
//      RESUME=1       go on after a stop: segments already done are kept
//      ONLY=<frame>   render one segment again after a change, then run RESUME=1 to join. Any frame in the segment will do:
//                     it is rounded down to a multiple of 450 (a change at 47 s: 47 x 30 = 1410, so ONLY=1410 renders 1350 to 1799)
//      BROWSER=/path  only if Remotion's own headless browser will not start
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'fs';
import path from 'path';
import TL from './src/timeline.json' with { type: 'json' };

const cfg = JSON.parse(readFileSync('../project.json', 'utf8'));
const scale = +(process.argv[2] || 1), id = process.argv[3] || (cfg.format === 'long' ? 'Long' : 'Short'), SEG = 450, total = Math.ceil(TL.end * 30);
const dir = `out/seg-${id}-${scale}x`; mkdirSync(dir, { recursive: true });
const pad = (n) => String(n).padStart(5, '0');
const PY = process.env.PY || path.resolve('../py');
const flashes = (f) => [...execFileSync(PY, ['../flicker.py', f]).toString().matchAll(/^frame (\d+) /gm)].map((m) => +m[1]);   // the frames that flash
const segs = []; for (let s = 0; s < total; s += SEG) segs.push([s, Math.min(s + SEG, total) - 1]);

if (!process.env.RESUME && !process.env.ONLY) rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const bx = process.env.BROWSER ? { browserExecutable: process.env.BROWSER } : {};
const conc = +(process.env.CONC || 3);
const composition = await selectComposition({ serveUrl, id, ...bx });
const only = process.env.ONLY ? Math.floor(+process.env.ONLY / SEG) * SEG : null;
if (only !== null && !(only < total)) { console.log(`ONLY=${process.env.ONLY}: this film has ${total} frames`); process.exit(1); }
for (const [s, e] of segs) {
  if (only !== null && s !== only) continue;
  const f = `${dir}/s${pad(s)}-${pad(e)}.mp4`, mark = f.replace('.mp4', '.flashes');
  if (only === null && existsSync(f) && existsSync(mark)) continue;
  let best = Infinity, before = null;
  for (let t = 0; t < +(process.env.TRIES || 3) && best > 0; t++) {
    const tmp = f.replace('.mp4', '.try.mp4');
    await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: tmp, frameRange: [s, e], scale, crf: scale === 1 ? 12 : 16,
      x264Preset: scale === 1 ? 'slow' : undefined, muted: true, concurrency: conc, logLevel: 'error', overwrite: true, ...bx });
    const hits = flashes(tmp), n = hits.length, same = before && n > 0 && hits.filter((h) => before.includes(h)).length >= n * 0.8;
    console.log(`frames ${s}-${e} try ${t + 1}: ${n} flashes`);
    if (n < best) { best = n; renameSync(tmp, f); } else rmSync(tmp);
    if (same) {
      const secs = [...new Set(hits.map((h) => ((s + h) / 30).toFixed(2)))].slice(0, 6);
      console.log(`  the same frames again, so it is in the drawing, not a broken render. Look at this frame: ${secs.join(' s, ')} s\n  (node stills.mjs ${id} 0.5 out/flash ${secs.map((q) => (+q - 0.03).toFixed(2) + ' ' + q + ' ' + (+q + 0.03).toFixed(2)).slice(0, 2).join(' ')}). A shaking or blinking thing is fine if it looks right; slow it down to clear the count.`);
      break;
    }
    before = hits;
  }
  writeFileSync(mark, String(best));
}
if (only !== null) process.exit(0);
writeFileSync(`out/segs-${id}.txt`, segs.map(([s, e]) => `file '${path.resolve(`${dir}/s${pad(s)}-${pad(e)}.mp4`)}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `out/segs-${id}.txt`, '-c', 'copy', `out/master-${id}-${scale}x.mp4`], { stdio: 'inherit' });
const left = segs.filter(([s, e]) => +readFileSync(`${dir}/s${pad(s)}-${pad(e)}.flashes`, 'utf8'));
console.log('done', `out/master-${id}-${scale}x.mp4`, left.length ? `segments still with flashes: ${JSON.stringify(left)}` : 'all segments clean');
