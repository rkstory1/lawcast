// The pen: smooth hand-drawn curves, ink lines whose width changes along the stroke, limbs as tapered tubes.
// A point is [x, y]. Everything returns SVG path strings or point lists; nothing is random at render time (seeds only).
import { clamp, lerp, noise, rnd } from './core';
export type V = [number, number];
const n1 = (v: number) => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) ? 0 : r; };

/** Catmull-Rom curve through the points, as a list of points (k steps between two points) */
export function curve(p: V[], closed = false, k = 6): V[] {
  const n = p.length; if (n < 3) return p.slice();
  const g = (i: number) => (closed ? p[((i % n) + n) % n] : p[clamp(i, 0, n - 1)]);
  const out: V[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const q = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3);
      out.push([q(0), q(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
/** straight-segment path */
export const poly = (p: V[], closed = true) => (p.length ? 'M' + p.map((v) => `${n1(v[0])},${n1(v[1])}`).join('L') + (closed ? 'Z' : '') : '');
/** smooth path through the points (cubic Beziers) */
export function smooth(p: V[], closed = false): string {
  const n = p.length; if (n < 3) return poly(p, closed);
  const g = (i: number) => (closed ? p[((i % n) + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = `M${n1(p[0][0])},${n1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)},${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)},${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])},${n1(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
const normals = (p: V[]): V[] => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as V; });

/** An ink stroke along a point list: thin at the ends, fuller in the middle, with a little pressure change. */
export function stroke(p: V[], w: number, { a = 0.25, b = 0.15, seed = 1, vary = 0.22, smoothIt = true }: { a?: number; b?: number; seed?: number; vary?: number; smoothIt?: boolean } = {}): string {
  const q = smoothIt && p.length > 2 ? curve(p, false, 5) : p.length === 2 ? [p[0], [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] as V, p[1]] : p;
  if (q.length < 2) return '';
  const N = normals(q), n = q.length - 1, L: V[] = [], R: V[] = [];
  q.forEach((v, i) => {
    const t = i / n, end = lerp(t < 0.3 ? a : 1, 1, clamp(t / 0.3)) * lerp(t > 0.65 ? b : 1, 1, clamp((1 - t) / 0.35));
    const h = (w / 2) * end * (1 + noise(t * 4 + seed * 3.3, seed) * vary);
    L.push([v[0] + N[i][0] * h, v[1] + N[i][1] * h]); R.push([v[0] - N[i][0] * h, v[1] - N[i][1] * h]);
  });
  return poly([...L, ...R.reverse()]);
}
/** The outline of a closed shape as ink: heavier on the side away from the light (light -1 = from the left). */
export function contour(p: V[], w: number, light = -1, seed = 1): string {
  const n = p.length; if (n < 3) return '';
  let area = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1, O: V[] = [], I: V[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (s * (b[1] - a[1])) / d, ny = (-s * (b[0] - a[0])) / d;   // outward
    const h = (w / 2) * (1 + 0.32 * (nx * -light * 0.8 + ny * 0.6) + noise(i * 0.21, seed) * 0.16);
    O.push([p[i][0] + nx * h, p[i][1] + ny * h]); I.push([p[i][0] - nx * h, p[i][1] - ny * h]);
  }
  return poly(O) + poly(I.reverse());
}

/** a limb: centre line with radii -> the two sides (inner side cleaned where the joint folds) */
export type Tube = { L: V[]; R: V[]; all: V[]; C: V[]; r: number[] };
export function tube(joints: V[], radius: (t: number) => number, { k = 7, round = 0.34, capA = true, capB = true }: { k?: number; round?: number; capA?: boolean | number; capB?: boolean | number } = {}): Tube {
  // round the corners, then sample evenly
  const c: V[] = [];
  joints.forEach((p, i) => {
    if (i === 0 || i === joints.length - 1) { c.push(p); return; }
    const a = joints[i - 1], b = joints[i + 1];
    const A: V = [lerp(p[0], a[0], round), lerp(p[1], a[1], round)], B: V = [lerp(p[0], b[0], round), lerp(p[1], b[1], round)];
    for (let j = 0; j <= 5; j++) { const t = j / 5, u = 1 - t; c.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
  });
  const len: number[] = [0]; for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const T = len[len.length - 1] || 1, m = k * (joints.length - 1), C: V[] = [];
  for (let i = 0, j = 0; i <= m; i++) { const d = (T * i) / m; while (j < len.length - 2 && len[j + 1] < d) j++; const u = (d - len[j]) / (len[j + 1] - len[j] || 1); C.push([lerp(c[j][0], c[j + 1][0], u), lerp(c[j][1], c[j + 1][1], u)]); }
  const N = normals(C), r = C.map((_, i) => radius(i / m));
  const side = (s: number) => { const raw = C.map((p, i) => [p[0] + N[i][0] * r[i] * s, p[1] + N[i][1] * r[i] * s] as V), clean = raw.filter((q) => C.every((p, i) => Math.hypot(p[0] - q[0], p[1] - q[1]) > r[i] * 0.965 - 0.4)); return clean.length > 2 ? clean : raw; };   // a limb pointing straight at us is almost a dot: keep it whole
  const L = side(1), R = side(-1);
  const cap = (i: number, dir: number, deep: number): V[] => { const n = N[i], t: V = [n[1] * dir, -n[0] * dir], K = 9; return Array.from({ length: K }, (_, q) => { const a = ((q + 1) / (K + 1)) * Math.PI, s = Math.cos(a) * (dir > 0 ? 1 : -1), h = Math.sin(a) * deep; return [C[i][0] + n[0] * r[i] * s + t[0] * r[i] * h, C[i][1] + n[1] * r[i] * s + t[1] * r[i] * h] as V; }); };
  const all = [...L, ...(capB ? cap(m, 1, +capB) : []), ...R.slice().reverse(), ...(capA ? cap(0, -1, +capA) : [])];
  return { L, R, all, C, r };
}
export const along = (T: Tube, t: number, u: number): V => { const m = T.C.length - 1, i = clamp(Math.round(t * m), 0, m), n = normals(T.C)[i]; return [T.C[i][0] + n[0] * T.r[i] * u, T.C[i][1] + n[1] * T.r[i] * u]; };

/** a slightly uneven straight line, the way a hand rules it (kept still: same seed, same line) */
export function ruled(a: V, b: V, seed = 1, amp = 1.2): V[] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.min(9, Math.round(d / 70))), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1), out: V[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, o = (rnd(seed * 7.7 + i * 3.1) - 0.5) * 2 * amp * Math.min(1, d / 90); out.push([lerp(a[0], b[0], t) + nx * o, lerp(a[1], b[1], t) + ny * o]); }
  return out;
}
/** closed polygon with hand-ruled sides */
export const ruledPoly = (p: V[], seed = 1, amp = 1.2): V[] => p.flatMap((v, i) => ruled(v, p[(i + 1) % p.length], seed + i * 1.7, amp).slice(0, -1));
/** a blob around a centre: patches of fallen plaster, leaves, clouds of steam */
export const blob = (x: number, y: number, rx: number, ry: number, seed = 1, n = 11, rough = 0.35): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 - rough / 2 + rough * rnd(seed * 5.1 + i * 2.3); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k] as V; });
export const rot = (p: V, deg: number, o: V = [0, 0]): V => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
