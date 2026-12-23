// The head. Features sit on a 3D head and are projected for any turn (yaw 0 front, 40 three-quarter, 90 profile,
// 180 back), the face outline is drawn at those key angles and blended, and hair is grown in locks on the skull.
// Local units: 200 tall, y down, eyes near y = 0, chin near y = 100. Facing right is positive yaw.
import React, { useId } from 'react';
import { P, clamp, lerp, mix, noise, rnd } from './core';
import { V, blob, contour, curve, poly, smooth, stroke } from './ink';
import { Look } from './look';
import { INK } from './palette';

type V3 = [number, number, number];
const K: Record<number, V[]> = {
  0: [[0, -100], [38, -88], [61, -55], [67, -20], [67, 2], [67.5, 14], [67, 24], [65.5, 34], [63, 45], [59, 56], [55.5, 68], [45, 85], [25, 97], [0, 101], [-25, 97], [-45, 85], [-59, 62], [-67, 20]],
  40: [[-8, -100], [38, -90], [61, -58], [66, -24], [60.5, 0], [62, 13], [63.5, 23], [62.5, 33], [59, 45], [56, 56], [54, 67], [50, 83], [39, 96], [20, 99], [-4, 92], [-28, 78], [-45, 56], [-54, 15]],
  90: [[-15, -100], [32, -90], [59, -56], [66, -22], [59, -1], [66, 14], [88, 34], [73, 45], [74, 57], [68, 64], [72, 72], [64, 86], [54, 97], [38, 97], [18, 88], [-1, 75], [-12, 50], [-12, 10]],
  135: [[-8, -100], [30, -90], [56, -56], [61, -22], [57, 0], [58, 12], [60, 22], [59, 32], [57, 44], [54, 54], [49, 64], [40, 78], [28, 87], [10, 87], [-8, 81], [-24, 74], [-36, 55], [-46, 15]],
};
K[180] = K[0];
const KEYS = [0, 40, 90, 135, 180];

// ---------- hair grown on the skull
type Lock = { s: V3[]; w: number; c: number; front: boolean; r: number };
const SC: V3 = [0, -20, -10], SR: V3 = [73, 82, 84];
const dir = (az: number, el: number): V3 => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return [Math.sin(a) * Math.cos(e), -Math.sin(e), Math.cos(a) * Math.cos(e)]; };
const nrm = (v: V3): V3 => { const d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d, v[2] / d]; };
const at = (d: V3, lift: number): V3 => [SC[0] + d[0] * (SR[0] + lift), SC[1] + d[1] * (SR[1] + lift), SC[2] + d[2] * (SR[2] + lift)];
const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const slerp = (a: V3, b: V3, t: number): V3 => { const c = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), o = Math.acos(c); if (o < 0.01) return a; const s = Math.sin(o); return nrm(add([a[0] * Math.sin((1 - t) * o) / s, a[1] * Math.sin((1 - t) * o) / s, a[2] * Math.sin((1 - t) * o) / s], b, Math.sin(t * o) / s)); };
const cache = new Map<string, Lock[]>();
function growHair(style: string, seed: number): Lock[] {
  const key = style + seed; const hit = cache.get(key); if (hit) return hit;
  const r = (k: number) => rnd(seed * 9.13 + k * 1.37), out: Lock[] = [];
  let q = 1;
  if (style === 'messy' || style === 'side' || style === 'crop' || style === 'swept') {
    const crown = style === 'side' ? dir(-62, 58) : dir(170, 58), opp: V3 = crown;
    const L = style === 'crop' ? 0.55 : 1;
    // back and sides, bottom rows first
    for (const el of [2, 18, 36, 54]) for (let az = 62; az <= 298; az += style === 'crop' ? 17 : 20) { if (style !== 'crop' && el === 2 && (az < 100 || az > 260)) continue; flowFrom(opp, dir(az + r(q) * 9, el + r(q + 7) * 6), (30 + r(q + 3) * 10) * L * (el < 10 ? 0.6 : 1), (r(q + 4) - 0.5) * 26, 5, (6 + r(q + 5) * 8) * L, (15 + r(q + 6) * 6), false, q++); }
    for (const el of [86, 70]) for (let az = -160; az < 180; az += el > 80 ? 60 : 32) flowFrom(opp, dir(az + r(q) * 12, el), (34 + r(q + 3) * 14) * L, (r(q + 4) - 0.5) * 30, 6, 9 + r(q + 5) * 8 * L, 19 + r(q + 6) * 6, false, q++);
    // the front hairline
    if (style === 'swept') for (let az = -58; az <= 58; az += 13) flowFrom(dir(0, -20), dir(az, 44 + r(q) * 4), 44 + r(q + 3) * 12, 18 + r(q + 4) * 22, 5, 17 + r(q + 5) * 7, 19 + r(q + 6) * 5, true, q++);
    else if (style === 'side') for (let az = -40; az <= 66; az += 11) flowFrom(opp, dir(az, 54 - Math.abs(az) * 0.12 + r(q) * 4), 24 + r(q + 3) * 12, 20 + r(q + 4) * 14, 8, 13 + r(q + 5) * 6, 18 + r(q + 6) * 5, true, q++);
    else for (let az = -66; az <= 66; az += style === 'crop' ? 11 : 12) flowFrom(opp, dir(az + (r(q) - 0.5) * 8, 52 - Math.abs(az) * 0.16 + r(q + 1) * 5), (20 + r(q + 3) * 17) * L, 10 + (r(q + 4) - 0.35) * 46, 9, (11 + r(q + 5) * 9) * (0.4 + 0.6 * L), 17 + r(q + 6) * 6, true, q++);
    // the parting of `side` hair: broad locks over the crown, or the two halves stand apart and the wall shows between them
    if (style === 'side') for (const [a, b, c, d, w] of [[-100, 30, -14, 66, 46], [-80, 22, -40, 72, 40], [-126, 46, 20, 74, 46]]) { const u = dir(a, b), v = dir(c, d); out.push({ s: Array.from({ length: 7 }, (_, i) => at(slerp(u, v, i / 6), -19)), w, c: -1, front: true, r: q++ }); }
    // sideburns
    for (const sd of [-1, 1]) for (const e of [16, 4]) flowFrom(opp, dir(sd * (74 + r(q) * 4), e + 10), 20 * L + 4, 0, 3, 3, 13, true, q++);
  } else if (style === 'balding') {
    for (const el of [-2, 12, 26]) for (let az = 74; az <= 286; az += 15) flowFrom(dir(180, 88), dir(az + r(q) * 8, el), 20 + r(q + 3) * 8, (r(q + 4) - 0.5) * 30, 3, 6 + r(q + 5) * 8, 15, az < 92 || az > 268, q++);
    for (let i = 0; i < 4; i++) flowFrom(dir(-90, 20), dir(-40 + i * 7, 74 + i * 3), 62, -8 + i * 6, 2, 3, 5, false, q++);
  } else if (style === 'curly') {
    for (let i = 0; i < 74; i++) { const y = 1 - (i / 73) * 1.18, a = i * 137.5; const el = (Math.asin(clamp(y, -1, 1)) * 180) / Math.PI; const az = ((a + 180) % 360) - 180; if (Math.abs(az) < 62 && el < 42) continue; if (Math.abs(az) < 82 && el < 4) continue; const d = dir(az, el); const c = at(d, 9 + r(q) * 7); out.push({ s: [c], w: 15 + r(q + 1) * 6, c: r(q + 2), front: Math.abs(az) < 95 && el < 66, r: q++ }); }
  } else if (style !== 'bald') {
    // long hair: parted, swept over the sides to a point at the back (bun, braid, tail) or falling (bob)
    const part = style === 'ponytail' ? 0 : -8, goal = style === 'bob' ? null : dir(180, style === 'ponytail' ? 38 : -2);
    for (const sd of [-1, 1]) for (let i = 0; i < 11; i++) {
      const u = i / 10, root = u < 0.62 ? dir(part + sd * (2 + u * 92), 39 - u * 12 - u * u * 18) : dir(sd * (60 + (u - 0.62) * 66), 20 - (u - 0.62) * 62);
      const way = dir(sd * (94 + u * 8), 66 - u * 74 + (style === 'ponytail' ? 16 : 0)), end = goal || dir(sd * (96 + u * 62), -34), s: V3[] = [];
      for (let k = 0; k <= 7; k++) { const t = k / 7; const d = slerp(slerp(root, way, t), slerp(way, end, t), t); s.push(at(d, 5 + Math.sin(t * Math.PI) * 4 + (style === 'bob' ? t * t * 16 : 0))); }
      if (style === 'bob') { const e = s[7]; s.push([e[0] * 1.04, e[1] + 34, e[2] + 6]); }
      out.push({ s, w: 17 + r(q) * 5, c: r(q + 1), front: true, r: q++ });
    }
    for (let i = 0; i < 12; i++) { const az = part + (i - 5.5) * 17, root = dir(az * 0.5 + (Math.abs(az) > 60 ? 180 : 0), 86 - Math.abs(i - 5.5) * 3), end = goal || dir(100 + i * 14, -34), s: V3[] = []; for (let k = 0; k <= 6; k++) s.push(at(slerp(root, end, k / 6), 6)); if (style === 'bob') { const e = s[6]; s.push([e[0], e[1] + 32, e[2]]); } out.push({ s, w: 21, c: r(q), front: false, r: q++ }); }
    // loose strands at the temples
    for (const sd of [-1, 1]) { const a = at(dir(sd * 58, 34), 5); out.push({ s: [a, [a[0] + sd * 7, a[1] + 22, a[2] - 2], [a[0] + sd * 5, a[1] + 48, a[2] - 6], [a[0] + sd * 10, a[1] + 72, a[2] - 2]], w: 5.5, c: 0.5, front: true, r: q++ }); }
  }
  // a lock flows away from `from`, starting at `root`, for `deg` degrees, bending sideways and lifting at the tip
  function flowFrom(from: V3, root: V3, deg: number, bend: number, l0: number, l1: number, w: number, front: boolean, k: number) {
    // tangent at root pointing away from `from`
    const dot = root[0] * from[0] + root[1] * from[1] + root[2] * from[2], t0 = nrm(add([-from[0], -from[1], -from[2]], root, dot)), side = nrm(cross(root, t0)), s: V3[] = [], n = 6;
    for (let i = 0; i <= n; i++) { const t = i / n, a = (deg * t * Math.PI) / 180, b = (bend * t * t * Math.PI) / 180; const d = nrm(add(add([root[0] * Math.cos(a), root[1] * Math.cos(a), root[2] * Math.cos(a)], t0, Math.sin(a)), side, Math.sin(b))); s.push(at(d, lerp(l0, l1, t * t))); }
    out.push({ s, w, c: r(k + 0.5), front, r: k });
  }
  cache.set(key, out); return out;
}

export type HeadProps = { look: Look; pose: P; frame: number; lw: number; light: number; tone: (c: string) => string; detail?: number };
export const Head: React.FC<HeadProps> = ({ look, pose: p, frame, lw, light: light0, tone, detail = 1 }) => {
  const id = 'h' + useId().replace(/[^a-zA-Z0-9]/g, '');
  let yaw = p.yaw ?? 0; yaw = ((yaw + 180) % 360 + 360) % 360 - 180;
  const flip = yaw < 0 ? -1 : 1, yw = Math.abs(yaw), light = light0 * flip;
  // a drawn three-quarter view shows both eyes well: features turn a little less than the head at first
  const yf = yw < 40 ? yw * 0.7 : yw < 90 ? 28 + (yw - 40) * 1.24 : yw, th = (yf * Math.PI) / 180, C = Math.cos(th), S = Math.sin(th), pitch = p.pitch ?? 0;
  const seed = look.seed ?? 1, fem = look.sex === 'f', age = look.age ?? 0.2;
  const fw = (look.faceW ?? 1) * (fem ? 0.95 : 1), jw = (look.jaw ?? 1) * (fem ? 0.88 : 1), nk = (look.nose ?? 1) * (fem ? 0.8 : 1);
  const X = (x: number, y: number, z: number): V => [(x * C + z * S) * fw, y + pitch * (z * 0.17 + 2)];
  const Z = (x: number, z: number) => -x * S + z * C;
  const skin = tone(look.skin || '#B97A4E'), ink = tone(INK), skinInk = mix(skin, ink, 0.82);
  const hairC = tone(mix(look.hairColor || '#2C1B16', '#B9AEA2', look.grey ?? 0));
  const shadeC = mix(skin, '#552A44', 0.36), warmC = mix(skin, '#CC4F42', 0.36);
  const visor = yw < 128;

  // ---- outline of the face
  let i = 0; while (i < KEYS.length - 2 && yw > KEYS[i + 1]) i++;
  const k = clamp((yw - KEYS[i]) / (KEYS[i + 1] - KEYS[i])), A = K[KEYS[i]], B = K[KEYS[i + 1]];
  const back = yw > 135;
  const jd = (p.open ?? 0) * 7;
  const face: V[] = A.map((a, n) => { let x = lerp(a[0], B[n][0], k) * fw, y = lerp(a[1], B[n][1], k); if (y > 34) x = lerp(x, x * jw, clamp((y - 34) / 40) * (1 - 0.6 * S)); if (y > 60) y += jd * clamp((y - 60) / 36) + (fem ? -3 : 0) * clamp((y - 60) / 40); if (n === 6 && yw > 40) x = lerp(x, x + (nk - 1) * 16, clamp((yw - 40) / 50)); y += pitch * 5 * clamp((y + 60) / 100); return [x, y]; });
  // hairline, projected and kept inside the outline
  const rec = look.hair === 'balding' || look.hair === 'bald' ? 1 : 0;
  const HL: V3[] = rec ? [[-67, 2, 4], [-66, -30, 6], [-56, -66, 6], [-30, -88, 14], [0, -96, 20], [30, -88, 14], [56, -66, 6]]
    : [[-68, 12, 6], [-62, -16, 26], [-57, -40, 36], [-42, -56, 52], [-20, -62, 62], [0, -63, 66], [20, -62, 62], [42, -56, 52]];
  const lim = curve([face[1], face[2], face[3]], false, 6);
  const hl = HL.map(([x, y, z]) => { const q = X(x, y, z); const e = lim.reduce((a, b) => (Math.abs(b[1] - q[1]) < Math.abs(a[1] - q[1]) ? b : a)); return [Math.min(q[0], e[0]), q[1]] as V; }).filter((q, n, a) => n === 0 || q[0] > a[n - 1][0] - 1);
  const skinPts = curve([...(rec ? face.slice(1) : face.slice(2)), ...hl], true, 5);
  const jaw = curve(face.slice(2), false, 6), rim = curve(face.slice(2, 13), false, 6);
  const clampX = (v: V, m = 0.5): V => { const e = rim.reduce((a, b) => (Math.abs(b[1] - v[1]) < Math.abs(a[1] - v[1]) ? b : a)); return [Math.min(v[0], e[0] - m), v[1]]; };

  // ---- hair
  const style = look.hair || 'messy';
  const locks = growHair(style, seed);
  const sway = (z: number) => noise(frame / 34 + z, seed) * 0.8;
  const drawLock = (l0: Lock, cut = false) => {
    let l = l0; if (cut && l.s.length > 5) { const n = l.s.findIndex(([x, , z]) => Z(x, z) < -6); if (n >= 0) l = { ...l, s: l.s.slice(0, Math.max(3, n + 1)) }; }
    if (l.s.length === 1) { const [x, y, z] = l.s[0]; const q = X(x, y, z); return { d: smooth(blob(q[0] + sway(l.r), q[1], l.w, l.w * 0.94, l.r, 9, 0.16), true), z: Z(x, z), q: [q], w: l.w, fold: false }; }
    const q = l.s.map(([x, y, z], n) => { const v = X(x, y, z); return [v[0] + sway(l.r * 0.3) * (n / l.s.length), v[1]] as V; }), z = Z(l.s[2][0], l.s[2][2] + 10), ze = Z(l.s[l.s.length - 1][0], l.s[l.s.length - 1][2] + 10);
    const c = curve(q, false, 4), L: V[] = [], R: V[] = [], m = c.length - 1, long = l0.s.length > 7; let fold = false;
    c.forEach((v, n) => { const a = c[Math.max(0, n - 1)], b = c[Math.min(m, n + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = n / m; const w = (l.w / 2) * (long ? 0.7 + 0.5 * Math.sin(Math.PI * t) : Math.min(1, 0.45 + t * 3) * Math.min(1, (1 - t) * 1.75) * (1.08 + 0.12 * Math.sin(t * 9 + l0.r)) + 0.15); L.push([v[0] - ((b[1] - a[1]) / d) * w, v[1] + ((b[0] - a[0]) / d) * w]); R.push([v[0] + ((b[1] - a[1]) / d) * w, v[1] - ((b[0] - a[0]) / d) * w]); if (n) for (const s of [L, R]) if ((s[n][0] - s[n - 1][0]) * (v[0] - c[n - 1][0]) + (s[n][1] - s[n - 1][1]) * (v[1] - c[n - 1][1]) < 0) fold = true; });
    let ring = [...L, ...R.reverse()], ar = 0; for (let n = 0; n < ring.length; n++) { const a = ring[n], b = ring[(n + 1) % ring.length]; ar += a[0] * b[1] - b[0] * a[1]; }
    if (ar < 0) ring = ring.reverse();   // same winding everywhere, so overlapping locks never cut holes
    return { d: smooth(ring.filter((_, n) => n % 2 === 0 || n === m), true), z: long ? z : Math.min(z, ze + 26), q, w: l.w, fold };
  };
  const D = locks.map((l) => ({ l, ...drawLock(l) })).filter((d) => !look.cap || d.q.every((v) => v[1] > -46));   // a cap presses the hair down
  const isLong = ['bun', 'braid', 'ponytail', 'bob'].includes(style), rowsBack = D.filter((d) => d.z > -40 && !(yw > 14 && yw < 96 && d.q.some((v) => v[1] > -26 && v[0] > 58))), rowsFront = (isLong ? locks.filter((l) => l.front).map((l) => ({ l, ...drawLock(l, true) })) : D).filter((d) => d.z > (d.l.front ? -6 : 8));
  // on the far side of a turned head no hair shows below the brow
  const far = (x: number, y: number) => (yw > 14 && yw < 96 && x > 0 ? Math.min(x, clampX([999, y])[0] - 1 + clamp((-20 - y) / 26) * 14) : x);
  const skullC = X(0, -20, -10), skR = (rec ? 73 : 78) * fw + 5 * S;
  const skull = smooth(Array.from({ length: 20 }, (_, n) => { const a = (n / 20) * Math.PI * 2; const x = skullC[0] + Math.cos(a) * skR, y = skullC[1] + Math.sin(a) * (rec ? 82 : 87); return [y > -46 ? far(x, y) : x, y] as V; }), true);
  const nape = X(0, 10, -46), napeD = smooth(blob(nape[0], nape[1], 34 + 28 * Math.abs(C), 34, 3, 12, 0.05), true);
  const hairInk = mix(ink, '#160A0A', 0.75);   // darker than the hair, or close-ups show a red edge round every lock
  // one outline round all locks. A lock that folds over itself is its own path: inside the big one it would cut a hole
  const Union: React.FC<{ ds: string[]; own?: string[]; fill: string }> = ({ ds, own = [], fill }) => { const all = [ds.join(''), ...own]; return <>{all.map((d, n) => <path key={'i' + n} className="ln" d={d} fill={hairInk} stroke={hairInk} strokeWidth={lw * 1.7} strokeLinejoin="round" />)}{all.map((d, n) => <path key={'f' + n} d={d} fill={fill} />)}</>; };
  const split = (rows: typeof D) => ({ ds: rows.filter((d) => !d.fold).map((d) => d.d), own: rows.filter((d) => d.fold).map((d) => d.d) });
  const strands = (rows: typeof D) => detail < 0.4 ? null : <g className="ln">
    {rows.filter((d) => d.l.c >= 0).map(({ l, q, w }) => q.length === 1
      ? <path key={l.r} d={stroke([[q[0][0] - w * 0.55, q[0][1] + w * 0.1], [q[0][0] - w * 0.2, q[0][1] - w * 0.55], [q[0][0] + w * 0.45, q[0][1] - w * 0.3], [q[0][0] + w * 0.3, q[0][1] + w * 0.35]], lw * 0.85, { seed: l.r })} fill={l.c > 0.6 ? mix(hairC, '#D08A54', 0.35) : mix(hairC, ink, 0.6)} opacity={0.8} />
      : <g key={l.r}>
        <path d={stroke(q.map((v, n) => [v[0] + w * 0.33 * (1 - n / q.length), v[1] + w * 0.12] as V), lw * 0.8, { seed: l.r, a: 0.1, b: 0.1 })} fill={mix(hairC, '#120605', 0.6)} opacity={0.75} />
        {l.c > 0.35 && [0.1, -0.12].map((o, m) => <path key={m} d={stroke(q.slice(m, 5).map((v) => [v[0] - w * o, v[1] - w * o * 0.4] as V), Math.max(lw * 0.8, w * 0.1), { seed: l.r + 3 + m, a: 0, b: 0 })} fill={mix(hairC, '#C98656', 0.3 - m * 0.1)} opacity={0.75} />)}
      </g>)}
  </g>;

  // ---- things behind the head: bun, braid, tail
  const tailC = X(0, style === 'ponytail' ? -62 : 22, -98), tz = Z(0, -98), swing = noise(frame / 22, seed + 4) * 5 + (p.hairSwing ?? 0);
  const Extra = () => {
    if (style === 'bun') { const b = blob(tailC[0], tailC[1], 35, 32, seed, 12, 0.12); return <g><path d={smooth(b, true)} fill={hairC} className="ls" stroke={ink} strokeWidth={lw * 0.9} />{[0, 1, 2, 3].map((n) => <path key={n} d={stroke([[tailC[0] - 24 + n * 9, tailC[1] + 16 - n * 3], [tailC[0] - 12 + n * 9, tailC[1] - 14], [tailC[0] + 10 + n * 5, tailC[1] - 18 + n * 6]], lw * 0.8, { seed: n })} fill={n % 2 ? mix(hairC, '#C98656', 0.35) : mix(hairC, '#120605', 0.6)} />)}</g>; }
    if (style === 'braid') return <g>{Array.from({ length: 9 }, (_, n) => { const t = n / 9, x = tailC[0] + swing * t * 3 + C * 14 * Math.min(1, t * 3), y = tailC[1] + 14 + n * 24, w = 19 - n * 1.1; return <g key={n}><path d={smooth([[x - w, y - 8], [x - w * 0.4, y - 17], [x + w * 0.6, y - 12], [x + w, y + 2], [x + w * 0.2, y + 16], [x - w * 0.7, y + 10]], true)} fill={hairC} className="ls" stroke={ink} strokeWidth={lw * 0.8} /><path d={stroke([[x - w * 0.6, y - 5], [x, y + 1], [x + w * 0.3, y + 12]], lw * 0.8, { seed: n })} fill={mix(hairC, '#C98656', 0.35)} /></g>; })}<path d={smooth([[tailC[0] + swing * 3 + C * 14 - 9, tailC[1] + 226], [tailC[0] + swing * 3 + C * 14 + 9, tailC[1] + 226], [tailC[0] + swing * 3.4 + C * 14 + 6, tailC[1] + 256], [tailC[0] + swing * 3.4 + C * 14 - 4, tailC[1] + 262]], true)} fill={hairC} className="ls" stroke={ink} strokeWidth={lw * 0.8} /></g>;
    if (style === 'ponytail') { const x = tailC[0], y = tailC[1], q: V[] = [[x + 10, y - 14], [x - 20 * S - 24, y + 4], [x - 30 * S - 28 + swing, y + 66], [x - 18 * S - 16 + swing * 2, y + 146], [x - 6 * S + swing * 2.4, y + 168], [x + 14 + swing * 1.6, y + 118], [x + 22 + swing * 0.6, y + 56], [x + 24, y + 6]]; return <g><path d={smooth(q, true)} fill={hairC} className="ls" stroke={ink} strokeWidth={lw} />{[0, 1, 2].map((n) => <path key={n} d={stroke([[x - 14 + n * 11, y + 10], [x - 18 * S - 14 + n * 12 + swing, y + 74], [x - 10 * S - 8 + n * 7 + swing * 2, y + 138]], lw * 0.9, { seed: n })} fill={n === 1 ? mix(hairC, '#C98656', 0.4) : mix(hairC, '#120605', 0.6)} />)}</g>; }
    return null;
  };

  // ---- ears
  const ear = (sd: number) => {
    const c = X(sd * 69, 7, -6), vis = Z(sd * 69, -6), wide = 9 + 12 * S * (sd < 0 ? 1 : 0), s = back || yw > 100 ? (c[0] < 0 ? -1 : 1) : sd;
    if (sd > 0 && yw > 14 && yw < 120) return null;
    if (vis < -40 && !back) return null;
    const e: V[] = [[c[0] - s * wide * 0.55, c[1] + 16], [c[0] - s * wide * 0.5, c[1] - 12], [c[0] + s * wide * 0.3, c[1] - 24], [c[0] + s * wide, c[1] - 14], [c[0] + s * wide * 0.85, c[1] + 6], [c[0] + s * wide * 0.3, c[1] + 22], [c[0] - s * wide * 0.2, c[1] + 24]];
    const cs = curve(e, true, 5);
    return <g key={sd}><path d={poly(cs)} fill={mix(skin, warmC, 0.45)} /><path d={contour(cs, lw * 0.95, light, seed)} className="ln" fill={ink} />
      {detail > 0.4 && <><path d={stroke([[c[0] - s * wide * 0.1, c[1] - 14], [c[0] + s * wide * 0.55, c[1] - 11], [c[0] + s * wide * 0.4, c[1] + 6], [c[0] + s * wide * 0.05, c[1] + 11]], lw * 0.8, { seed: 2 })} className="ln" fill={skinInk} /><path d={stroke([[c[0] - s * wide * 0.2, c[1] - 4], [c[0] + s * wide * 0.2, c[1] - 1], [c[0] - s * wide * 0.05, c[1] + 8]], lw * 0.7, { seed: 4 })} className="ln" fill={skinInk} /></>}
      {look.earring && <circle cx={c[0] + s * wide * 0.1} cy={c[1] + 27} r={4.6} fill={tone(look.earring)} className="ls" stroke={ink} strokeWidth={lw * 0.5} />}
    </g>;
  };

  // ---- features
  const lids0 = p.lids ?? 0.1, wide = p.wide ?? 1;
  const cyc = 74 + Math.floor(rnd(seed * 3.1) * 60), ph = (frame + Math.floor(rnd(seed) * cyc)) % cyc;
  const blink = (p.blink ?? -1) >= 0 ? p.blink : ph < 2 ? (ph + 1) / 2.5 : ph < 4 ? 1 : ph < 6 ? 1 - (ph - 3) / 3 : 0;
  const lid = clamp(lids0 + blink * (1 - lids0));
  const browW = (look.browK ?? 1) * (fem ? 0.68 : 1), browC = mix(hairC, ink, 0.4);
  const eye = (sd: number) => {
    const vis = Math.cos(th + (sd * 28 * Math.PI) / 180); if (vis < 0.2) return null;
    const I = X(sd * 13.5, 6.5, 59), O = X(sd * 48, 1.5, 42), M = X(sd * 31, 3, 57);
    const up = (fem ? 14 : 13) * wide, dn = (fem ? 7.6 : 7.6) * lerp(1, wide, 0.8) * (1 - 0.35 * clamp((p.smile ?? 0) - 0.3)), hw = Math.abs(O[0] - I[0]) / 2;
    const sad = clamp((p.browIn ?? 0) / 9) * (1 - lid * 0.4), bsk = (p.browSk ?? 0) * sd * flip, lidY = (y: number) => lerp(y - up, y + dn * 0.7, lid);   // sad = the lid falls toward the outer corner
    const U: V[] = [I, [lerp(I[0], M[0], 0.45), lidY(lerp(I[1], M[1], 0.45)) + up * 0.22 * (1 - lid) - sad * 1.2], [M[0], lidY(M[1])], [lerp(M[0], O[0], 0.6), lidY(lerp(M[1], O[1], 0.6)) + up * 0.18 * (1 - lid) + sad * 3], O];
    const Lw: V[] = [O, [lerp(M[0], O[0], 0.55), M[1] + dn * 0.86], [M[0], M[1] + dn], [lerp(I[0], M[0], 0.45), M[1] + dn * 0.82], I];
    const Us = curve(U, false, 5), Ls = curve(Lw, false, 5), shape = [...Us, ...Ls.slice(1)];
    const ir = (fem ? 9 : 8.4) * (0.75 + 0.25 * (p.pupil ?? 1)), rx = ir * clamp(hw / 15.5, 0.5, 1), gx = M[0] + (p.eyeX ?? 0) * flip * hw * 0.5 + S * 1.6, gy = M[1] - 1.2 + (p.eyeY ?? 0) * 5.2;
    const bi = X(sd * 12, -22 - (p.browUp ?? 0) - (p.browIn ?? 0) - bsk * 0.7, 62), bm = X(sd * 31, -31 - (p.browUp ?? 0) - (p.browIn ?? 0) * 0.15 - bsk * 1.15, 56), bo = X(sd * 53, -23 - (p.browUp ?? 0) * 0.7 + (p.browIn ?? 0) * 0.45 - bsk * 0.8, 38);
    const bw = 9.5 * browW;
    const bl: V[] = curve([[bi[0], bi[1] - bw * 0.35], [lerp(bi[0], bm[0], 0.6), lerp(bi[1], bm[1], 0.75) - bw * 0.52], [bm[0], bm[1] - bw * 0.34], bo, [bm[0], bm[1] + bw * 0.42], [lerp(bi[0], bm[0], 0.5), lerp(bi[1], bm[1], 0.5) + bw * 0.5], [bi[0], bi[1] + bw * 0.6]], true, 4);
    return <g key={sd}>
      {/* socket warmth */}
      <path className="sh" d={smooth([[I[0], I[1] - up - 9], [M[0], M[1] - up - 9], [O[0], O[1] - 7], [O[0], O[1] + 7], [M[0], M[1] + dn + 6], [I[0], I[1] + 8]], true)} fill={shadeC} opacity={0.3} />
      {lid < 0.93 && <>
        <clipPath id={`${id}e${sd + 1}`}><path d={poly(shape)} /></clipPath>
        <path d={poly(shape)} fill={tone('#F3E6CE')} />
        <g clipPath={`url(#${id}e${sd + 1})`}>
          <ellipse cx={gx} cy={gy} rx={rx} ry={ir} fill={tone('#4A2817')} />
          <ellipse cx={gx} cy={gy + ir * 0.35} rx={rx * 0.72} ry={ir * 0.5} fill={tone('#7C4A26')} />
          <ellipse cx={gx} cy={gy} rx={rx * 0.5 * (p.pupil ?? 1)} ry={ir * 0.5 * (p.pupil ?? 1)} fill="#160807" />
          <path d={poly([...Us, ...Us.map((v) => [v[0], v[1] + 5] as V).reverse()])} className="sh" fill="#6B2E1E" opacity={0.28} />
          <circle cx={gx + light * rx * 0.38} cy={gy - ir * 0.38} r={2.3} fill="#FFF7E6" />
        </g>
      </>}
      <path d={stroke(lid > 0.93 ? curve([I, [M[0], M[1] + dn * 0.75], O], false, 5) : Us, lw * (fem ? 1.9 : 1.55), { a: 0.4, b: fem ? 0.8 : 0.4, seed: 1, smoothIt: false })} className="ln" fill={ink} />
      {fem && lid < 0.9 && <path d={stroke([[lerp(M[0], O[0], 0.8), O[1] - 4], [O[0] + sd * 2, O[1] - 2], [O[0] + sd * 6 * vis, O[1] - 6]], lw * 1.3, { b: 0.05 })} className="ln" fill={ink} />}
      {detail > 0.4 && lid < 0.9 && <path d={stroke(Ls.slice(3, -4), lw * 0.7, { seed: 2, smoothIt: false })} className="ln" fill={skinInk} opacity={0.75} />}
      {detail > 0.4 && <path d={stroke([[lerp(I[0], M[0], 0.4), M[1] - up - 3.4 + lid * 3], [M[0], M[1] - up - 5.4 + lid * 4], [O[0], O[1] - 7]], lw * 0.7, { seed: 6 })} className="ln" fill={skinInk} opacity={0.7} />}
      {detail > 0.4 && (age > 0.45 || (p.tired ?? 0) > 0.2 || sad > 0.5) && <path d={stroke([[I[0], I[1] + 9], [M[0], M[1] + dn + 7], [O[0], O[1] + 9]], lw * 0.7, { seed: 7 })} className="ln" fill={skinInk} opacity={0.5} />}
      {detail > 0.4 && age > 0.5 && vis > 0.5 && [0, 1].map((n) => <path key={n} d={stroke([[O[0] + sd * 3, O[1] + 1 + n * 5], [O[0] + sd * 10, O[1] - 2 + n * 9]], lw * 0.65, { b: 0.05 })} className="ln" fill={skinInk} opacity={0.6} />)}
      {detail > 0.4 && sad > 0.3 && <path className="ln" d={stroke([[bi[0] - sd * 1, bi[1] + bw + 1], [lerp(bi[0], bm[0], 0.42), bi[1] + bw * 1.05 + 3], [bm[0], bm[1] + bw * 0.9 + 4.5]], lw * 0.65, { a: 0.05, b: 0.05, seed: 8 })} fill={skinInk} opacity={0.5 * sad} />}
      {detail > 1.2 && lid < 0.8 && <g>{[-0.62, -0.2, 0.25, 0.62].map((q) => <path key={q} className="ln" d={stroke([[gx + rx * q * 0.5, gy + ir * 0.35], [gx + rx * q, gy + ir * 0.78]], lw * 0.45)} fill="#2C140C" opacity={0.55} />)}<path className="ln" d={stroke([[lerp(I[0], M[0], 0.5), M[1] + dn + 3.4], [M[0], M[1] + dn + 4.6], [lerp(M[0], O[0], 0.7), M[1] + dn + 2.6]], lw * 0.5, { a: 0, b: 0 })} fill={skinInk} opacity={0.5} /></g>}
      <path d={poly(bl)} fill={browC} />
      {detail > 1.2 && [0.12, 0.28, 0.44, 0.6, 0.76, 0.9].map((q, n) => { const u = q < 0.5 ? q * 2 : (q - 0.5) * 2, c0: V = q < 0.5 ? [lerp(bi[0], bm[0], u), lerp(bi[1], bm[1], u)] : [lerp(bm[0], bo[0], u), lerp(bm[1], bo[1], u)]; return <path key={n} className="ln" d={stroke([[c0[0] - sd * 2.5, c0[1] + bw * 0.5 * (1 - q * 0.5)], [c0[0] + sd * 1.5, c0[1] - bw * 0.55 * (1 - q * 0.5)]], lw * 0.5, { a: 0.6, b: 0 })} fill={n % 2 ? mix(browC, '#C98656', 0.4) : ink} opacity={0.6} />; })}
    </g>;
  };
  const nose = () => {
    const tip = X(0, 35, 62 + 27 * nk), base = clampX(X(0, 46, 72 + 6 * nk), 2), wR = X(14 * nk, 41, 60), wL = X(-14 * nk, 41, 60), ang = clamp((yw - 6) / 22);
    const right = Math.min(tip[0] + 3, yw < 60 ? 999 : tip[0]);
    return <g>
      <path d={smooth([X(-5, 0, 62), X(-9 * nk, 22, 64), wL, base, [tip[0] - 6, tip[1] + 2], X(2, 8, 66)], true)} className="sh" fill={shadeC} opacity={0.34} />
      {yw < 74 && <path d={smooth([[tip[0], tip[1] - 9], [tip[0] + 7 * nk, tip[1] + 1], [tip[0], tip[1] + 8], [tip[0] - 9 * nk, tip[1] + 1]], true)} className="sh" fill={warmC} opacity={0.42} />}
      {yw < 66 && ang > 0.05 && <path d={stroke([X(4, -2, 66), X(3, 14, 72), [right - 1, tip[1] - 7], [right + 1.5, tip[1] + 2], [lerp(right, base[0], 0.45), base[1] + 1.5]], lw * 1.05 * lerp(0.55, 1, ang), { a: 0.1, b: 0.5, seed: 3 })} className="ln" fill={skinInk} opacity={lerp(0.3, 1, ang)} />}
      {yw < 26 && <path d={stroke([X(-10 * nk, 43, 66), base, X(10 * nk, 43, 66)], lw, { a: 0.3, b: 0.3 })} className="ln" fill={skinInk} />}
      {(yw >= 20) && <path d={stroke([[lerp(right, base[0], 0.35), base[1] + 1], [base[0] - 3 * S, base[1] + 1.5], [lerp(base[0], wL[0], 0.7), base[1] - 1]], lw * 0.9, { a: 0.4, b: 0.2 })} className="ln" fill={skinInk} />}
      <path d={stroke([[wL[0] + 4, wL[1] - 9], [wL[0] - 1, wL[1] - 2], [wL[0] + 1.5, wL[1] + 5], [wL[0] + 7, wL[1] + 4]], lw * 0.95, { a: 0.15, b: 0.2 })} className="ln" fill={skinInk} />
      {yw < 22 && <path d={stroke([[wR[0] - 4, wR[1] - 9], [wR[0] + 1, wR[1] - 2], [wR[0] - 1.5, wR[1] + 5], [wR[0] - 7, wR[1] + 4]], lw * 0.95, { a: 0.15, b: 0.2 })} className="ln" fill={skinInk} />}
      {detail > 0.4 && <ellipse cx={lerp(base[0], wL[0], 0.5)} cy={base[1] - 2.6} rx={3.6 * (0.6 + 0.4 * C)} ry={1.8} className="ln" fill={ink} opacity={0.8} />}
      {detail > 0.4 && yw < 40 && <ellipse cx={lerp(base[0], wR[0], 0.5)} cy={base[1] - 2.6} rx={3.4 * C * (1 - yw / 60)} ry={1.7} className="ln" fill={ink} opacity={0.8} />}
    </g>;
  };
  const sm = p.smile ?? 0, open = clamp(p.open ?? 0), round = clamp(p.round ?? 0);
  const mouth = () => {
    const m = (fem ? 20 : 23) * (1 - 0.42 * round) * (1 + 0.16 * Math.max(0, sm)), my = 67, cu = sm < 0 ? -sm * 9 : -sm * 5.2, pout = clamp(p.lip ?? 0), sk = (p.skew ?? 0) * 4.5 * flip, dm = sm < 0 ? sm * 2.4 - pout * 2.2 : 0;
    const Lc = X(-m, my + cu + sk, 57), Rc = clampX(X(m, my + cu - sk, 57)), L2 = X(-m * 0.5, my + sm * 1.8 - open * 2.5 + sk * 0.35, 69), R2 = clampX(X(m * 0.5, my + sm * 1.8 - open * 2.5 - sk * 0.35, 69)), U = clampX(X(0, my - 1 + sm * 2.6 - open * 2.5 + dm, 74));
    const low = open * 25, lipC = tone(look.lips || mix(look.skin || '#B97A4E', '#9E3B30', fem ? 0.55 : 0.3));
    const top = curve([Lc, L2, U, R2, Rc], false, 4);
    const lb = clampX(X(0, my + 2 + sm * 2.6 + low, 72)), l1 = X(-m * 0.62, my + 1 + sm * 1.6 + low * 0.86, 66), l2 = clampX(X(m * 0.62, my + 1 + sm * 1.6 + low * 0.86, 66));
    const bot = curve([Rc, l2, lb, l1, Lc], false, 4), cid = `${id}m`;
    const fat = (fem ? 7.4 : 5.2) * (1 + 0.4 * pout);
    return <g>
      {/* lips */}
      <path d={smooth([Lc, [L2[0], L2[1] - fat * 0.55], [lerp(L2[0], U[0], 0.6), U[1] - fat * 0.85], [U[0], U[1] - fat * 0.6], [lerp(U[0], R2[0], 0.4), U[1] - fat * 0.85], [R2[0], R2[1] - fat * 0.55], Rc, [l2[0], l2[1] + fat * 0.75], [lb[0], lb[1] + fat * 1.05], [l1[0], l1[1] + fat * 0.75]], true)} fill={lipC} opacity={fem ? 0.92 : 0.6} />
      {open > 0.06 ? <>
        <clipPath id={cid}><path d={poly([...top, ...bot])} /></clipPath>
        <path d={poly([...top, ...bot])} fill={tone('#4B1514')} />
        <g clipPath={`url(#${cid})`}>
          <path d={poly([...top.map((v) => [v[0], v[1] - 3] as V), ...top.slice().reverse().map((v) => [v[0], v[1] + 3.6 + low * 0.2] as V)])} fill={tone('#F4E8D2')} />
          <ellipse cx={lb[0]} cy={lb[1] + 3} rx={m * 0.62 * (0.6 + 0.4 * C)} ry={3 + low * 0.34} fill={tone('#B4524A')} />
        </g>
        <path d={stroke(bot, lw * 0.95, { a: 0.5, b: 0.5, smoothIt: false })} className="ln" fill={ink} />
      </> : null}
      <path d={stroke(top, lw * 1.35, { a: 0.45, b: 0.35, smoothIt: false, seed: 5 })} className="ln" fill={ink} />
      {/* the lower lip catches light and throws a small shadow on the chin */}
      {detail > 0.4 && open < 0.3 && <path className="sh" d={smooth([[lerp(l1[0], lb[0], 0.25), lb[1] + fat * 0.35], [lb[0], lb[1] + fat * 0.2], [lerp(lb[0], l2[0], 0.55), lb[1] + fat * 0.35], [lb[0], lb[1] + fat * 0.85]], true)} fill={mix(lipC, '#FFDCC4', 0.5)} opacity={0.5} />}
      {detail > 0.4 && <path className="sh" d={smooth([[lerp(l1[0], lb[0], -0.1), lb[1] + fat + 1.5], [lb[0], lb[1] + fat + 2.6], [lerp(lb[0], l2[0], 0.9), lb[1] + fat + 1.5], [lb[0], lb[1] + fat + 8.5]], true)} fill={shadeC} opacity={0.42} />}
      {detail > 0.4 && pout > 0.3 && <path className="ln" d={stroke([X(-9, 87, 66), X(0, 85, 70), clampX(X(9, 87, 66))], lw * 0.7, { a: 0, b: 0 })} fill={skinInk} opacity={0.55 * pout} />}
      {detail > 0.4 && sm < -0.3 && !(age > 0.35) && [-1, 1].map((sd) => sd > 0 && yw > 52 ? null : <path key={sd} className="ln" d={stroke([X(sd * 18, 47, 62), X(sd * 26, 56, 57), X(sd * 30, 66, 51)].map((v) => clampX(v)), lw * 0.6, { a: 0.05, b: 0 })} fill={skinInk} opacity={0.4} />)}
      {detail > 0.4 && <path d={stroke([[lerp(l1[0], lb[0], 0.3), lb[1] + fat + 3.4], [lb[0], lb[1] + fat + 5], [lerp(lb[0], l2[0], 0.6), lb[1] + fat + 3.4]], lw * 0.85, { a: 0.1, b: 0.1 })} className="ln" fill={skinInk} opacity={0.75} />}
      {detail > 0.4 && Math.abs(sm) > (fem && age < 0.3 ? 0.9 : 0.35) && <path d={stroke([[Lc[0] - 3, Lc[1] - 4 * Math.sign(sm)], [Lc[0] - 5, Lc[1] + 1], [Lc[0] - 2, Lc[1] + 5 * Math.sign(sm)]], lw * 0.8)} className="ln" fill={skinInk} opacity={0.8} />}
      {detail > 0.4 && ((sm > 0.45 && !(fem && age < 0.3)) || age > 0.35) && [-1, 1].map((sd) => sd > 0 && yw > 52 ? null : <path key={sd} d={stroke([X(sd * 17, 45, 62), X(sd * (28 + sm * 3), 57, 56), X(sd * (31 + sm * 3), 70, 50)].map((v) => clampX(v)), lw * 0.8, { a: 0.1, b: 0.05 })} className="ln" fill={skinInk} opacity={clamp((age < 0.3 ? 0.1 : 0.25) + age * 0.5 + sm * 0.3)} />)}
    </g>;
  };
  const stache = () => { return <g><path d={smooth([X(-3, 50, 76), X(-16, 51, 68), X(-29, 61 - sm * 2, 56), X(-33, 69 - sm * 4, 50), X(-20, 65 - sm * 2, 64), X(0, 61, 76), X(20, 65 - sm * 2, 64), X(33, 69 - sm * 4, 50), X(29, 61 - sm * 2, 56), X(16, 51, 68), X(3, 50, 76)], true)} fill={hairC} className="ls" stroke={ink} strokeWidth={lw * 0.7} strokeLinejoin="round" />{detail > 0.4 && [-24, -16, -8, 8, 16, 24].filter((x) => Z(x, 64) > 12).map((x) => <path key={x} d={stroke([X(x * 0.7, 52, 72), X(x, 58, 66), X(x * 1.15, 63, 60)], lw * 0.7)} fill={x % 16 ? mix(hairC, '#C98656', 0.35) : mix(hairC, '#120605', 0.5)} />)}</g>; };
  const beardIn: V3[] = [[-67, 2, 6], [-60, 34, 26], [-44, 55, 46], [-30, 52, 58], [-14, 50, 70], [0, 53, 76], [14, 50, 70], [30, 52, 58], [44, 55, 46], [60, 34, 26]];
  const beardPath = () => { const inn = beardIn.map(([x, y, z]) => X(x, y, z)).filter((v, n, a) => n === 0 || v[0] > a[n - 1][0]).map((v) => [Math.min(v[0], 62), v[1]] as V); const lo = face.slice(8); return poly(curve([...lo, ...inn], true, 4)); };

  const shadeSide = light < 0 ? 1 : -1;     // the side in shadow
  const faceShade: V[] = shadeSide > 0
    ? [...jaw, [X(-10, 0, 40)[0], 130], [X(4, 92, 60)[0], 96], [X(22, 64, 58)[0] + 3, 66], [X(26, 30, 56)[0] + 8, 34], [X(34, 8, 52)[0] + 8, 6], [X(38, -30, 50)[0] + 4, -30], [X(30, -70, 50)[0] + 6, -80], [90, -110]]
    : [[-90, -100], [X(-44, -60, 46)[0], -70], [X(-48, -20, 40)[0], -20], [X(-44, 12, 44)[0], 14], [X(-50, 34, 40)[0], 36], [X(-36, 62, 50)[0], 62], [X(-16, 88, 60)[0], 92], [X(0, 100, 50)[0], 112], [-90, 130]];

  return (
    <g transform={flip < 0 ? 'scale(-1,1)' : undefined}>
      <defs><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2.6} /></filter><radialGradient id={`${id}r`}><stop offset="0" stopColor={warmC} stopOpacity="0.75" /><stop offset="1" stopColor={warmC} stopOpacity="0" /></radialGradient><clipPath id={`${id}f`}><path d={poly(skinPts)} /></clipPath></defs>
      {tz < 0 && <Extra />}
      {style !== 'bald' && !(style === 'balding') && <Union ds={[skull, ...(style === 'bun' || style === 'ponytail' ? [] : [napeD]), ...split(rowsBack).ds]} own={split(rowsBack).own} fill={hairC} />}
      {(style === 'bald' || style === 'balding') && <Union ds={[skull, napeD]} fill={skin} />}
      {style === 'balding' && <Union {...split(rowsBack)} fill={hairC} />}
      {yw > 100 && <>{strands(rowsBack)}</>}
      {!isLong || yw > 100 ? null : <>{ear(-1)}{ear(1)}</>}
      {!isLong && <>{ear(1)}</>}
      {visor && <>
        <path d={poly(skinPts)} fill={skin} />
        <g clipPath={`url(#${id}f)`}>
          {[-1, 1].map((sd) => { const c = X(sd * 36, 34, 52); return <ellipse key={sd} className="sh" cx={c[0]} cy={c[1]} rx={26 * (sd > 0 ? 0.4 + 0.6 * C : 1)} ry={19} fill={`url(#${id}r)`} opacity={0.5 + 0.5 * (p.blush ?? 0.3)} />; })}
          <g className="sh" filter={`url(#${id}b)`}>
            <path d={smooth(faceShade, true)} fill={shadeC} opacity={0.68} />
            {!rec && <path d={poly([...hl.map((v) => [v[0], v[1] - 30] as V), ...hl.slice().reverse().map((v) => [v[0], v[1] + 13] as V)])} fill={shadeC} opacity={0.75} />}
            <path d={smooth(light < 0 ? [X(-60, -8, 24), X(-46, -30, 44), X(-40, -52, 50), X(-24, -44, 60), X(-30, 20, 56), X(-44, 40, 44)] : [X(56, -30, 30), X(30, -50, 56), X(20, -36, 62), X(36, 24, 54), X(52, 34, 40)], true)} fill={mix(skin, '#FFE6C4', 0.62)} opacity={0.36} />
          </g>
          {(() => { const k = look.cheek ?? (fem ? 0.15 : 0.35) + age * 0.35, sd = shadeSide > 0 ? 1 : -1; return k > 0.02 && <g className="sh" filter={`url(#${id}b)`}>{[-1, 1].map((q) => <path key={q} d={smooth([X(q * 60, 22, 26), X(q * 44, 36, 46), X(q * 32, 54, 54), X(q * 36, 66, 50), X(q * 50, 52, 38), X(q * 60, 40, 24)], true)} fill={shadeC} opacity={k * (q === sd ? 0.7 : 0.5)} />)}</g>; })()}
          {look.beard === 'stubble' && <g><path d={beardPath()} fill={mix(hairC, skin, 0.35)} opacity={0.3} filter={`url(#${id}b)`} />{detail > 0.6 && Array.from({ length: detail > 1.2 ? 330 : 130 }, (_, n) => { const a = rnd(n * 3.1 + seed), b = rnd(n * 5.7 + seed), side = Math.abs(a - 0.5) * 2, top = side > 0.62 ? lerp(56, 22, (side - 0.62) / 0.38) : side < 0.4 ? 78 : 66, z = 58 - side * side * 54, x = lerp(-62, 62, a), y = lerp(top, 99 - side * 26, b); if (Z(x, z) < 4) return null; const v = X(x, y, z), l = 2.6 + rnd(n) * 1.8; return <path key={n} className="ln" d={`M${v[0].toFixed(1)},${v[1].toFixed(1)}l${((a - 0.5) * 2.2).toFixed(2)},${l.toFixed(1)}`} stroke={mix(hairC, ink, 0.5)} strokeWidth={lw * 0.42} strokeLinecap="round" opacity={0.62} />; })}</g>}
          {/* worry: the inner brows push the forehead into short curved lines */}
          {detail > 0.4 && (p.browIn ?? 0) > 4 && <g opacity={clamp(((p.browIn ?? 0) - 4) / 4)}>{[0, 1].map((n) => <path key={n} className="ln" d={stroke([X(-20 + n * 7, -45 - n * 8 - (p.browUp ?? 0) * 0.5, 58), X(-8, -48 - n * 8 - (p.browUp ?? 0) * 0.5, 63), X(8, -47 - n * 8 - (p.browUp ?? 0) * 0.5, 63), X(21 - n * 8, -44 - n * 8 - (p.browUp ?? 0) * 0.5, 58)], lw * 0.7, { a: 0, b: 0, seed: n + 4 })} fill={skinInk} opacity={0.6} />)}{[-1, 1].map((sd) => <path key={sd} className="ln" d={stroke([X(sd * 6, -33 - (p.browUp ?? 0) * 0.5, 65), X(sd * 7.5, -26 - (p.browUp ?? 0) * 0.5, 65), X(sd * 5.5, -19, 65)], lw * 0.65, { a: 0, b: 0 })} fill={skinInk} opacity={0.6} />)}</g>}
          {look.beard === 'full' && <><path d={beardPath()} fill={hairC} />{detail > 0.4 && Array.from({ length: 26 }, (_, n) => { const a = n / 25, x = lerp(-62, 62, a), y0 = lerp(48, 74, 1 - Math.abs(a - 0.5) * 2) + rnd(n) * 8, z = 54 - Math.abs(a - 0.5) * 60; return Z(x, z) > 0 ? <path key={n} d={stroke([X(x, y0, z), X(x * 0.96, y0 + 10, z), X(x * 0.88, y0 + 20 + rnd(n + 3) * 6, z - 4)], lw * 0.65)} fill={n % 3 ? mix(hairC, '#2A1A20', 0.42) : mix(hairC, '#FFF6E6', 0.35)} /> : null; })}</>}
          {look.beard === 'goatee' && <path d={smooth([X(-15, 80, 64), X(0, 77, 72), X(15, 80, 64), X(13, 96, 58), X(0, 104, 58), X(-13, 96, 58)], true)} fill={hairC} />}
          {detail > 0.4 && (age > 0.4 || (p.browUp ?? 0) > (fem && age < 0.4 ? 9 : 6)) && [0, 1, 2].slice(0, age > 0.7 ? 3 : 2).map((n) => <path key={n} d={stroke([X(-30 + n * 4, -37 - n * 8 - (p.browUp ?? 0) * 0.4, 52), X(-8, -40 - n * 8 - (p.browUp ?? 0) * 0.6, 62), X(12, -39 - n * 8 - (p.browUp ?? 0) * 0.6, 62), X(32 - n * 4, -36 - n * 8 - (p.browUp ?? 0) * 0.4, 52)], lw * 0.75, { seed: n + 2, a: 0.05, b: 0.05 })} className="ln" fill={skinInk} opacity={0.55} />)}
          {detail > 0.4 && (p.browIn ?? 0) < (age < 0.3 ? -5 : -3) && [-1, 1].map((sd) => <path key={sd} d={stroke([X(sd * 5, -26, 65), X(sd * 4, -14, 65)], lw * 0.9)} className="ln" fill={skinInk} opacity={0.8} />)}
          <path className="sh" d={smooth(face.slice(light < 0 ? 11 : 2, light < 0 ? 18 : 10))} fill="none" stroke={mix(skin, '#FFD9A6', 0.78)} strokeWidth={9} opacity={0.5} />
        </g>
        <path d={stroke(jaw, lw * 1.35, { a: 0.6, b: 0.5, seed, smoothIt: false })} className="ln" fill={ink} />
        {nose()}
        {look.beard === 'mustache' || look.beard === 'full' ? <>{mouth()}{stache()}</> : mouth()}
        {eye(1)}{eye(-1)}
        {look.bindi && yw < 80 && (() => { const b = X(0, -22, 66); return <ellipse cx={b[0]} cy={b[1]} rx={3.4 * (0.5 + 0.5 * C)} ry={3.6} fill={tone(look.bindi)} />; })()}
        {(p.tear ?? 0) > 0.1 && [-1].map((sd) => { const q = X(sd * 30, 14 + ((frame * 1.1) % 34), 58); return <path key={sd} d={`M${q[0]},${q[1] - 7}q6,8 0,11q-6,-3 0,-11z`} fill="#CFE6E4" className="ls" stroke={skinInk} strokeWidth={0.8} opacity={p.tear} />; })}
      </>}
      {visor && style !== 'bald' && <><Union {...split(rowsFront)} fill={hairC} />{strands(rowsFront)}</>}
      {!isLong && ear(-1)}
      {tz >= 0 && <Extra />}
      {look.glasses && yw < 100 && <g fill="none" className="ls" stroke={ink} strokeWidth={lw * 1.5}>
        {[-1, 1].map((sd) => { const c = X(sd * 31, 5, 62), vis = Math.cos(th + (sd * 24 * Math.PI) / 180); if (vis < 0.2) return null; return <g key={sd}><ellipse cx={c[0]} cy={c[1]} rx={22 * clamp(vis, 0.3, 1)} ry={20} fill="#FFE9BE" fillOpacity={0.13} /><path d={`M${c[0] - 10 * vis},${c[1] + 10}L${c[0] + 4 * vis},${c[1] - 12}`} stroke="#FFF3D6" strokeWidth={lw * 1.6} opacity={0.35} /></g>; })}
        <path d={smooth([X(-9, 3, 68), X(0, 0, 72), X(9, 3, 68)])} />
        <path d={smooth([X(-53, 3, 52), X(-64, 0, 20), X(-68, -2, -4)])} />
      </g>}
      {look.cap && (() => { const c = tone(look.cap!); const b: V[] = [X(-72, -34, -4), X(-66, -72, -4), X(-34, -104, -8), X(0, -110, -8), X(36, -104, -8), X(68, -70, -4), X(72, -34, -2)]; const xs = b.map((v) => v[0]), lo = Math.min(...xs, skullC[0] - skR - 4), hi = Math.max(...xs, skullC[0] + skR + 4); const dome = curve([[lo, -32], [lo + 6, -74], [lerp(lo, hi, 0.28), -104], [lerp(lo, hi, 0.62), -107], [hi - 8, -78], [hi, -34], [lerp(lo, hi, 0.5), -44]], true, 5); const br = [X(-46, -38, 58), X(-30, -34, 104), X(0, -32, 116), X(30, -34, 104), X(46, -38, 58)]; return <g><path d={poly(dome)} fill={c} /><path d={contour(dome, lw * 1.3, light)} className="ln" fill={ink} />{!back && yw < 120 && <path d={smooth([...br, X(20, -46, 66), X(-20, -46, 66)], true)} fill={mix(c, '#2a0f10', 0.3)} className="ls" stroke={ink} strokeWidth={lw} />}<path d={stroke([X(0, -108, 0), X(-22, -80, 40), X(-28, -48, 58)], lw * 0.8)} className="ln" fill={ink} opacity={0.5} /></g>; })()}
    </g>
  );
};
