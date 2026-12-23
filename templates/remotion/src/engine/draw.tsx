// Drawing for sets and props: hand-ruled shapes with thin brown ink, worn plaster, bricks, hatching.
// Sh, Bl, Ln draw in the local plane (inside <At>). Q3, L3 draw through the camera, for walls and floors that recede.
import React from 'react';
import { clamp, lerp, mix, rnd } from './core';
import { V, blob, poly, ruledPoly, ruled, smooth, stroke } from './ink';
import { INK } from './palette';
import { project, useInk, useStage } from './stage';

export const dark = (c: string, k = 0.3) => mix(c, '#2E1A2E', k);        // shadows go to plum, not to black
export const lite = (c: string, k = 0.2) => mix(c, '#FFEBC4', k);        // light is lamp yellow
/** background ink is softer than the ink on people, so people stand out */
export const setInk = (c: string, k = 0.7) => mix(c, INK, k);

export const Sh: React.FC<{ p: V[]; c: string; w?: number; seed?: number; amp?: number; ink?: string; o?: number; round?: boolean }> = ({ p, c, w = 0.8, seed = 1, amp = 1, ink, o = 1, round }) => {
  const lw = useInk(), d = round ? smooth(p, true) : poly(ruledPoly(p, seed, amp));
  return <path className="ls" d={d} fill={c} stroke={w ? ink || setInk(c) : 'none'} strokeWidth={lw * w} strokeLinejoin="round" opacity={o} />;
};
export const R = ({ x, y, w, h, ...r }: { x: number; y: number; w: number; h: number; c: string; lw?: number; seed?: number; amp?: number; ink?: string; o?: number }) => <Sh p={[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]} {...r} w={r.lw ?? 0.8} seed={r.seed ?? x + y * 0.3} />;
export const Bl: React.FC<{ x: number; y: number; rx: number; ry: number; c: string; w?: number; seed?: number; rough?: number; n?: number; o?: number }> = ({ x, y, rx, ry, c, w = 0.8, seed = 1, rough = 0.3, n = 11, o = 1 }) => { const lw = useInk(); return <path className="ls" d={smooth(blob(x, y, rx, ry, seed, n, rough), true)} fill={c} stroke={w ? setInk(c) : 'none'} strokeWidth={lw * w} opacity={o} />; };
export const Ln: React.FC<{ p: V[]; w?: number; c?: string; o?: number; seed?: number; a?: number; b?: number }> = ({ p, w = 0.7, c = INK, o = 0.75, seed = 1, a = 0.3, b = 0.2 }) => { const lw = useInk(); return <path className={c === INK ? 'ln' : undefined} d={stroke(p, lw * w, { a, b, seed })} fill={c} opacity={o} />; };
/** many ruled lines in one path (cheap) */
export const Lines: React.FC<{ l: [V, V][]; w?: number; c?: string; o?: number; seed?: number; amp?: number }> = ({ l, w = 0.6, c = INK, o = 0.5, seed = 1, amp = 1.2 }) => { const lw = useInk(); return <path className={c === INK ? 'ln' : undefined} d={l.map(([a, b], i) => poly(ruled(a, b, seed + i * 1.3, amp), false)).join('')} fill="none" stroke={c} strokeWidth={lw * w} strokeLinecap="round" opacity={o} />; };
/** slanted pen hatching inside a box: corners, undersides */
export const Hatch: React.FC<{ x: number; y: number; w: number; h: number; gap?: number; o?: number; c?: string; slant?: number; seed?: number }> = ({ x, y, w, h, gap = 11, o = 0.3, c = INK, slant = 0.5, seed = 1 }) => {
  const l: [V, V][] = []; for (let i = 0; i * gap < w; i++) { const k = 0.55 + 0.45 * rnd(seed + i * 1.7); l.push([[x + i * gap, y], [x + i * gap - h * slant * k, y + h * k]]); } return <Lines l={l} w={0.5} o={o} c={c} seed={seed} />;
};
/** fallen plaster with bricks showing */
export const Worn: React.FC<{ x: number; y: number; rx: number; ry: number; seed?: number; brick?: string; wall: string }> = ({ x, y, rx, ry, seed = 1, brick = '#A9583A', wall }) => {
  const id = `wn${Math.round(x * 7 + y * 3 + seed * 11 + 99999)}`, b = blob(x, y, rx, ry, seed, 14, 0.55), bx0 = rx * 1.6, by0 = ry * 1.6, rows = Math.ceil((by0 * 2) / 21), lw = useInk();
  return <g><clipPath id={id}><path d={poly(b)} /></clipPath><path d={poly(b)} fill={dark(wall, 0.3)} transform="translate(-3,-4)" />
    <g clipPath={`url(#${id})`}><rect x={x - bx0} y={y - by0} width={bx0 * 2} height={by0 * 2} fill={mix(brick, wall, 0.35)} />
      <path d={Array.from({ length: rows }, (_, r) => Array.from({ length: Math.ceil(bx0 / 22) + 2 }, (_, q) => { const bx = x - bx0 + q * 45 + (r % 2) * 22, by = y - by0 + r * 21; return rnd(seed + r * 3 + q) > 0.2 ? poly(ruledPoly([[bx, by], [bx + 40, by], [bx + 40, by + 16], [bx, by + 16]], r + q, 0.8)) : ''; }).join('')).join('')} className="ls" fill={brick} stroke={setInk(brick, 0.6)} strokeWidth={lw * 0.5} /></g>
    <path d={poly(b)} className="ln" fill="none" stroke={setInk(wall, 0.65)} strokeWidth={lw * 0.7} /></g>;
};
export const Crack: React.FC<{ x: number; y: number; h: number; seed?: number; o?: number }> = ({ x, y, h, seed = 1, o = 0.5 }) => <Ln w={0.7} o={o} seed={seed} b={0.05} p={Array.from({ length: 6 }, (_, i) => [x + (rnd(seed + i * 2) - 0.5) * h * 0.28, y + (h * i) / 5] as V)} />;
/** blotches of old paint over a wall */
export const Stains: React.FC<{ x: number; y: number; w: number; h: number; c: string; n?: number; seed?: number; o?: number }> = ({ x, y, w, h, c, n = 9, seed = 1, o = 0.16 }) => <g className="pt" opacity={o}>{Array.from({ length: n }, (_, i) => { const r = (k: number) => rnd(seed * 3.3 + i * 5.1 + k); return <path key={i} d={smooth(blob(x + r(1) * w, y + r(2) * h, 30 + r(3) * w * 0.16, 24 + r(4) * h * 0.12, i + seed, 10, 0.6), true)} fill={i % 2 ? dark(c, 0.5) : lite(c, 0.6)} />; })}</g>;

type P3 = [number, number, number];
export const Q3: React.FC<{ p: P3[]; c: string; w?: number; seed?: number; ink?: string; o?: number }> = ({ p, c, w = 0.8, seed = 1, ink, o = 1 }) => {
  const s = useStage(); if (p.every((q) => q[2] - s.cam.z < 40)) return null;
  // keep things that pass the lens sensible
  const v = p.map((q) => project(s, q[0], q[1], Math.max(q[2], s.cam.z + 40))), k = v.reduce((a, q) => a + q[2], 0) / v.length;
  return <path className="ls" d={poly(ruledPoly(v.map((q) => [q[0], q[1]] as V), seed, 1.1))} fill={c} stroke={w ? ink || setInk(c) : 'none'} strokeWidth={w * 2.7 * Math.pow(clamp(k, 0.05, 6), 0.54)} strokeLinejoin="round" opacity={o} />;
};
export const L3: React.FC<{ l: [P3, P3][]; c?: string; w?: number; o?: number; seed?: number }> = ({ l, c = INK, w = 0.6, o = 0.5, seed = 1 }) => {
  const s = useStage(); let k = 0; const d = l.map(([a, b], i) => { const A = project(s, a[0], a[1], Math.max(a[2], s.cam.z + 40)), B = project(s, b[0], b[1], Math.max(b[2], s.cam.z + 40)); k += (A[2] + B[2]) / 2 / l.length; return poly(ruled([A[0], A[1]], [B[0], B[1]], seed + i, 1), false); }).join('');
  return <path className="ln" d={d} fill="none" stroke={c} strokeWidth={w * 2.7 * Math.pow(clamp(k, 0.05, 6), 0.54)} strokeLinecap="round" opacity={o} />;
};
/** a hanging wire in the local plane */
export const Wire: React.FC<{ a: V; b: V; sag?: number; w?: number; o?: number; swing?: number }> = ({ a, b, sag = 60, w = 0.9, o = 0.85, swing = 0 }) => <Ln w={w} o={o} a={1} b={1} p={Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [lerp(a[0], b[0], t) + swing * Math.sin(Math.PI * t), lerp(a[1], b[1], t) + sag * 4 * t * (1 - t)] as V; })} />;
