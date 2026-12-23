// A whole person, about 6.4 heads tall. The origin is the ground between the feet, up is negative, 650 units = grown-up.
// The torso is a stack of ovals, so a shirt front, its buttons, pockets, checks and a shawl turn with the body
// (body yaw 0 front, 90 profile, 180 back). Arms and legs bend by themselves toward the place a hand or foot is sent to.
import React, { useId } from 'react';
import { P, clamp, lerp, mix, noise, rnd } from './core';
import { V, along, contour, curve, poly, rot, ruledPoly, smooth, stroke, tube } from './ink';
import { Hand, HandKind } from './Hand';
import { Head } from './Head';
import { Look } from './look';
import { INK } from './palette';
import { useInk } from './stage';

export const REST: P = {
  yaw: 0, body: 0, pitch: 0, tilt: 0, lean: 0, hipX: 0, hipY: 0, shrug: 0, headX: 0, headY: 0,
  lhx: -86, lhy: -262, rhx: 86, rhy: -262, lBend: 0, rBend: 0, lw: 0, rw: 0, lfx: -27, lfy: 0, rfx: 27, rfy: 0,
  smile: 0.12, open: 0, round: 0, talk: 0, lids: 0.12, wide: 1, pupil: 1, browUp: 0, browIn: 0, eyeX: 0, eyeY: 0, blink: -1, blush: 0.35, tear: 0, lip: 0, skew: 0, browSk: 0,
};
function ik(s: V, h: V, l1: number, l2: number, bend: number, side: number, fold = false): { e: V; h: V } {
  let dx = h[0] - s[0], dy = h[1] - s[1], d = Math.hypot(dx, dy) || 0.001; const max = (l1 + l2) * 0.997, min = Math.abs(l1 - l2) + 14;
  if (d > max || d < min) { const q = clamp(d, min, max); dx *= q / d; dy *= q / d; d = q; h = [s[0] + dx, s[1] + dy]; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), q = Math.sqrt(Math.max(0, l1 * l1 - a * a)), sol = (b: number): V => [s[0] + (dx * a) / d - (b * q * dy) / d, s[1] + (dy * a) / d + (b * q * dx) / d];
  if (!bend) { const u = sol(1), v = sol(-1); bend = side * u[0] + 1.5 * u[1] >= side * v[0] + 1.5 * v[1] ? 1 : -1; }
  // a hand held near the chest or face: the arm comes toward us, so the elbow hangs down and both bones look shorter
  const sm = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); }, w = sm((0.8 - d / (l1 + l2)) / 0.22) * sm((120 - (h[1] - s[1])) / 60), e0 = sol(bend);
  // an elbow that goes out to the side also goes back: it stays closer to the body than flat geometry says (no wings)
  if (fold) { const out = side * (e0[0] - s[0]), low = sm((h[1] - s[1] - 60) / 70), cap = Math.max(40, side * (h[0] - s[0]) * 0.6 + 16); if (out > cap) e0[0] = s[0] + side * lerp(out, cap + (out - cap) * 0.3, low); const ex = e0[0] - h[0]; if (Math.hypot(ex, e0[1] - h[1]) < 70 && low > 0) e0[1] = lerp(e0[1], h[1] - Math.sqrt(Math.max(0, 4900 - ex * ex)), low); }
  if (w > 0.001 && fold) { let lo = 24, hi = l1 * 0.97; const at = (b: number): V => [s[0] + side * (12 + (l1 - b) * 0.42), s[1] + b]; if (Math.hypot(at(hi)[0] - h[0], at(hi)[1] - h[1]) > l2) { for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, q = at(m); if (Math.hypot(q[0] - h[0], q[1] - h[1]) > l2) hi = m; else lo = m; } } else lo = hi; const q = at(lo); return { e: [lerp(e0[0], q[0], w), lerp(e0[1], q[1], w)], h }; }
  return { e: e0, h };
}

export type PersonProps = {
  look: Look; pose?: P; x?: number; y?: number; s?: number; frame?: number; light?: number; tone?: (c: string) => string;
  handL?: HandKind; handR?: HandKind; holdL?: React.ReactNode; holdR?: React.ReactNode; flipL?: boolean; flipR?: boolean;
  legs?: boolean; shadow?: boolean; detail?: number; armsBehind?: boolean; armOver?: 'l' | 'r' | null; children?: React.ReactNode;
};
export const Person: React.FC<PersonProps> = ({ look, pose, x = 0, y = 0, s = 1, frame = 0, light = -1, tone = (c) => c, handL = 'relax', handR = 'relax', holdL, holdR, flipL, flipR, legs = true, shadow = true, detail = 1, armsBehind, children }) => {
  const id = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '');
  // nobody stands frozen: a slow shift of weight, a small turn of the head, a glance now and then
  const p: P = { ...REST, ...(pose || {}) }, s0 = look.seed ?? 1, idle = (n: number, k: number) => noise((frame / 30) * n, s0 * 1.7 + k), gl = Math.floor(frame / 34 + s0 * 0.37), glance = rnd(gl + s0 * 7) > 0.62 ? (rnd(gl * 3 + s0) - 0.5) * 0.8 : 0;
  p.hipX += idle(0.5, 1) * 5; p.yaw += idle(0.6, 2) * 5; p.body += idle(0.4, 3) * 4; p.tilt += idle(0.7, 4) * 2.4; p.eyeX = clamp(p.eyeX + glance, -1, 1);
  const seed = look.seed ?? 1, fem = look.sex === 'f', bd = look.build ?? 1, hs = look.height ?? 1;
  const lw = useInk() / (s * hs), ink = tone(INK);
  const t = frame / 30, breath = Math.sin(t * 1.7 + seed * 1.3), sw = noise(t * 0.45, seed) * 0.9;
  const lean = p.lean + sw * 0.5, HIP = -335 + p.hipY, hx0 = p.hipX;
  const ps = (p.body * Math.PI) / 180, C = Math.cos(ps), Sn = Math.sin(ps), face = Sn >= 0 ? 1 : -1;
  const top = look.top || 'shirt', tc = tone(look.topColor || '#5E8577'), td = tone(look.topDark || mix(look.topColor || '#5E8577', '#2C1E3C', 0.38)), sleeve = look.sleeve || (top === 'tee' || top === 'sari' || top === 'blouse' ? 'short' : top === 'hoodie' || top === 'sweater' || top === 'jacket' ? 'long' : 'rolled');
  const skin = tone(look.skin || '#B97A4E'), skD = mix(skin, '#552A44', 0.36), skInk = mix(skin, ink, 0.85);
  const bc = tone(look.bottom || '#4A3A34'), bD = mix(bc, '#191630', 0.38);
  const belly = look.belly ?? 0;

  // ---- the torso as ovals: [height above the hip, half width, half depth, forward shift]
  const LV = (fem
    ? [[-196, 22, 21, 2], [-184, 40, 26, 0], [-168, 56, 32, 0], [-128, 55, 43, 7], [-66, 44, 33, 3], [0, 59, 42, -2], [44, 63, 45, 0], [120, 62, 44, 2], [330, 74, 52, 2]]
    : [[-196, 25, 23, 2], [-185, 46, 29, 0], [-170, 63, 36, 0], [-154, 67, 39, 1], [-128, 64, 42, 4], [-60, 54 + belly * 14, 37 + belly * 22, 4 + belly * 14], [0, 57 + belly * 9, 40 + belly * 12, 2 + belly * 8], [48, 61 + belly * 3, 43 + belly * 4, 0], [120, 62, 44, 2], [330, 70, 50, 2]]
  ).map((v) => [v[0], v[1] * (v[0] < -180 ? 1 : bd), v[2] * bd, v[3]]);
  const lvl = (yy: number) => { let i = 0; while (i < LV.length - 2 && yy > LV[i + 1][0]) i++; const a = LV[i], b = LV[i + 1], u = clamp((yy - a[0]) / (b[0] - a[0])), q = u * u * (3 - 2 * u) * 0.5 + u * 0.5; return [1, 2, 3].map((k) => lerp(a[k], b[k], q)); };
  const bend = (v: V): V => { const u = clamp(-v[1] / 190), k = lean * (0.3 + 0.7 * u) * (v[1] > 0 ? clamp(1 - v[1] / 60) : 1); const r = rot([v[0], v[1] - (v[1] < -60 ? breath * 1.6 + p.shrug * 10 * clamp((-v[1] - 60) / 90) : 0)], k); return [r[0] + hx0, r[1] + HIP]; };
  const S = (phi: number, yy: number, out = 0): V => { const [a, b, c] = lvl(yy), f = (phi * Math.PI) / 180, X = (a + out) * Math.sin(f), Z = (b + out) * Math.cos(f) + c; return bend([X * C + Z * Sn, yy]); };
  const facing = (phi: number) => Math.cos((phi * Math.PI) / 180 + ps);
  const side = (sd: number, yy: number, out = 0): V => { const [a, b, c] = lvl(yy); return bend([c * Sn + sd * (Math.hypot(a * C, b * Sn) + out), yy]); };
  const hem = { shirt: 56, tee: 42, hoodie: 44, kurta: lerp(178, 40, clamp(p.hipY / 120)), sari: 0, sweater: 40, jacket: 50, blouse: 6 }[top], long = hem > 100;
  const stepX = (p.lfx + p.rfx) / 2 - hx0, spread = Math.abs(p.rfx - p.lfx), sway = noise(t * 1.3, seed + 9) * 3;
  const hemPt = (sd: number, yy: number): V => { const v = side(sd, yy); if (yy < 60) return v; const k = clamp((yy - 60) / 120); return [v[0] + (stepX * 0.55 + sd * Math.max(0, spread - 60) * 0.22 + sway) * k, v[1]]; };
  const ys = [-194, -186, -176, -164, -146, -122, -92, -60, -28, 4, 30, ...(long ? [60, 110, hem] : [hem])];
  const Ls = ys.map((q) => hemPt(-1, q)), Rs = ys.map((q) => hemPt(1, q));
  const torso = [...curve(Ls, false, 3), ...curve([Ls[Ls.length - 1], bend([long ? stepX * 0.55 : 0, hem + 7]), Rs[Rs.length - 1]], false, 5), ...curve(Rs, false, 3).reverse()];
  const onS = (pts: [number, number, number?][]) => pts.map(([a, b, c]) => S(a, b, c ?? 0));

  // ---- shoulders, arms (l and r are the sides of the PICTURE, so a hand target means the same from the back)
  const swd = (fem ? 46 : 56) * bd, shY = -147;
  const sh = (sd: number): { v: V; z: number } => ({ v: bend([sd * swd * C + 2 * Sn, shY]), z: -sd * swd * Sn });
  const U = (fem ? 110 : 118), Fo = (fem ? 96 : 103), ar = (fem ? 0.8 : 1) * (0.7 + 0.3 * bd);
  const armOf = (sd: number) => {
    const a = sh(sd), scr = C < -0.2 ? -sd : sd, h: V = scr < 0 ? [p.lhx + hx0, p.lhy] : [p.rhx + hx0, p.rhy], q = ik(a.v, [h[0], h[1] - breath * 0.8], U, Fo, scr < 0 ? p.lBend : p.rBend, Math.abs(Sn) > 0.6 ? -face : scr, true);
    return { sd: scr, s: a.v, z: a.z, e: q.e, h: q.h, ang: (Math.atan2(q.h[1] - q.e[1], q.h[0] - q.e[0]) * 180) / Math.PI };
  };
  const aL = armOf(C < -0.2 ? 1 : -1), aR = armOf(C < -0.2 ? -1 : 1);
  const shX = light < 0 ? 1 : -1;
  const LIGHT: V = [light * 0.78, -0.62];
  const shadeOf = (T: ReturnType<typeof tube>, from = 0.1) => { const m = T.C.length - 1, a = T.C[0], b = T.C[m], nx = -(b[1] - a[1]), ny = b[0] - a[0], sg = nx * LIGHT[0] + ny * LIGHT[1] > 0 ? -1 : 1; return poly([...T.C.map((_, i) => along(T, i / m, sg * lerp(1, from, clamp(i / (m * 0.3))))), ...(sg > 0 ? T.L : T.R).slice().reverse()]); };
  const cloth = (T: ReturnType<typeof tube>, c: string, dk: string, open: [number, number] = [0.1, 0], out = 0) => <g>
    <path d={poly(T.all)} fill={c} /><path className="sh" d={shadeOf(T)} fill={dk} opacity={0.62} />
    {look.plaid && c !== bc && detail > 0.4 && plaidTube(T)}
    {[T.L, T.R].map((q, i) => { const o = T[i ? 'L' : 'R'], outer = (q[1][0] - o[1][0]) * out > Math.abs(q[1][1] - o[1][1]) * 0.1 ? 0 : open[0]; return <path key={i} d={stroke(q.slice(Math.round(q.length * (out ? outer : open[0]))), lw * 1.25, { a: 0.3, b: 0.8, smoothIt: false, seed: i + 1 })} className="ln" fill={ink} />; })}
    {open[0] > 0 && open[1] === 0 && out !== 0 && T.all.length > T.L.length + T.R.length && (() => { const cap = T.all.slice(-9), o = T.L[1][0] * out > T.R[1][0] * out; return <path className="ln" d={stroke(o ? [...cap.slice(5), T.L[0]] : [T.R[0], ...cap.slice(0, 4)], lw * 1.25, { a: o ? 0.1 : 1, b: o ? 1 : 0.1, smoothIt: false })} fill={ink} />; })()}
  </g>;
  const plaidTube = (T: ReturnType<typeof tube>) => <g fill={tone(look.plaid!)} opacity={0.55}>{[0.15, 0.32, 0.5, 0.68, 0.86].map((q) => <path key={q} d={stroke([along(T, q, -1), along(T, q, 0), along(T, q, 1)], lw * 1.6, { a: 1, b: 1 })} />)}{[-0.4, 0.4].map((u) => <path key={u} d={stroke([0, 0.25, 0.5, 0.75, 1].map((q) => along(T, q, u)), lw * 1.6, { a: 1, b: 1 })} />)}</g>;
  const elbowFolds = (a: ReturnType<typeof armOf>, T: ReturnType<typeof tube>, te: number) => {
    const cr = (a.e[0] - a.s[0]) * (a.h[1] - a.e[1]) - (a.e[1] - a.s[1]) * (a.h[0] - a.e[0]), inn = cr > 0 ? 1 : -1, bent = Math.abs(cr) / (U * Fo);
    return <g className="ln" fill={ink} opacity={0.85}>
      {bent > 0.2 && <><path d={stroke([along(T, te - 0.02, inn * 0.95), along(T, te - 0.06, inn * 0.3), along(T, te - 0.1, -inn * 0.25)], lw * 0.9, { a: 0.7, b: 0 })} /><path d={stroke([along(T, te + 0.03, inn * 0.95), along(T, te + 0.05, inn * 0.35), along(T, te + 0.03, -inn * 0.1)], lw * 0.8, { a: 0.6, b: 0 })} /></>}
      <path d={stroke([along(T, 0.2, 0.95), along(T, 0.3, 0.45), along(T, 0.42, 0.25)], lw * 0.75, { a: 0.5, b: 0 })} opacity={0.75} />
      <path d={stroke([along(T, te - 0.2, -0.95), along(T, te - 0.13, -0.5), along(T, te - 0.1, -0.1)], lw * 0.7, { a: 0.5, b: 0 })} opacity={0.65} />
    </g>;
  };
  // the shawl lies over the upper sleeve and under the forearm: its edge follows the top of the forearm
  const shawlClip = (): V[] => {
    const low = -432 + p.hipY, arms = [aL, aR].filter((a) => !behind(a) && !raised(a) && Math.abs(a.h[0] - a.e[0]) > 34);
    const lim = (x: number) => { let y = 999; for (const a of arms) { const out = (x - a.e[0]) * a.sd > 0, u = clamp((x - a.e[0]) / (a.h[0] - a.e[0])), past = !out && Math.abs(x - a.e[0]) > Math.abs(a.h[0] - a.e[0]) - 8; if (!out && past && Math.abs(x - a.h[0]) > 60) continue; const dy = a.h[1] - a.e[1], dx = Math.abs(a.h[0] - a.e[0]), off = (past ? 34 : 21) * ar * Math.hypot(1, Math.min(1.5, Math.abs(dy) / dx)); y = Math.min(y, lerp(a.e[1], a.h[1], u) - off); } return y === 999 ? low : y; };
    const xs = Array.from({ length: 29 }, (_, i) => hx0 - 140 + i * 10);
    return [[hx0 - 140, -560 + p.hipY], [hx0 + 140, -560 + p.hipY], ...xs.reverse().map((x) => [x, lim(x)] as V)];
  };
  // a raised arm folds back over itself: the upper sleeve first, then (over the shawl) the forearm and the hand
  const raised = (a: ReturnType<typeof armOf>) => sleeve !== 'short' && a.h[1] < a.e[1] - 26;
  const Arm = ({ a, part = 'all' }: { a: ReturnType<typeof armOf>; part?: 'all' | 'up' | 'fore' }) => {
    const kind = a.sd < 0 ? handL : handR, hold = a.sd < 0 ? holdL : holdR, turn = a.sd < 0 ? p.lw : p.rw;
    const skinT = part === 'fore' ? tube([a.e, [lerp(a.e[0], a.h[0], 0.5), lerp(a.e[1], a.h[1], 0.5)], a.h], (q) => lerp(16.2, 9.6, q) * ar, { capA: false, capB: false }) : tube([a.s, a.e, a.h], (q) => (q < 0.5 ? lerp(20, 15.5, q * 2) : q < 0.68 ? lerp(15.5, 16, (q - 0.5) / 0.18) : lerp(16, 9.6, (q - 0.68) / 0.32)) * ar, { capA: false, capB: false, round: 0.44, k: 9 });
    const deltoid = (q: number) => 1.7 * Math.exp(-Math.pow((q - 0.13) / 0.11, 2)), R = (q: number, k: number, f: number) => (lerp(24.2, 19.6, Math.min(1, q * k)) + deltoid(q) + f) * ar;
    const mid: V = [lerp(a.s[0], a.e[0], 0.7), lerp(a.s[1], a.e[1], 0.7)], fore: V = [lerp(a.e[0], a.h[0], 0.42), lerp(a.e[1], a.h[1], 0.42)], wr: V = [lerp(a.e[0], a.h[0], 0.93), lerp(a.e[1], a.h[1], 0.93)];
    if (part === 'up') { const m: V = [lerp(a.s[0], a.e[0], 0.5), lerp(a.s[1], a.e[1], 0.5)], T = tube([a.s, m, a.e], (q) => lerp(24.5, sleeve === 'long' ? 20 : 20.5, q) * ar, { capA: true, capB: true }); return <g>{cloth(T, a.sd === shX ? mix(tc, td, 0.2) : tc, td, [0.3, 0], a.sd)}<path d={stroke(T.all.slice(T.L.length - 2, T.all.length - T.R.length + 2), lw * 1.25, { a: 0.9, b: 0.9, smoothIt: false })} className="ln" fill={ink} />{detail > 0.4 && <path d={stroke([along(T, 0.3, 0.95), along(T, 0.42, 0.45), along(T, 0.55, 0.25)], lw * 0.75, { a: 0.5, b: 0 })} className="ln" fill={ink} opacity={0.75} />}</g>; }
    const only = part === 'fore', e1: V = [lerp(a.e[0], a.h[0], 0.02), lerp(a.e[1], a.h[1], 0.02)], half: V = [lerp(a.e[0], a.h[0], 0.5), lerp(a.e[1], a.h[1], 0.5)];
    const T = only ? (sleeve === 'rolled' ? tube([e1, [lerp(a.e[0], a.h[0], 0.2), lerp(a.e[1], a.h[1], 0.2)], fore], (q) => lerp(20, 18, q) * ar, { capB: false }) : tube([e1, half, wr], (q) => lerp(20.5, top === 'hoodie' ? 15 : 12.5, q) * ar, { capB: false })) : sleeve === 'short' ? tube([a.s, [lerp(a.s[0], a.e[0], 0.35), lerp(a.s[1], a.e[1], 0.35)], mid], (q) => R(q, 0.9, q * 1.5), { capA: true, capB: false })
      : sleeve === 'rolled' ? tube([a.s, a.e, fore], (q) => R(q, 1.25, 0) - 1.6 * clamp((q - 0.72) / 0.28) * ar, { capB: false, round: 0.46, k: 9 })
      : tube([a.s, a.e, wr], (q) => (q < 0.5 ? lerp(25, top === 'hoodie' ? 23 : 20, q * 2) : lerp(top === 'hoodie' ? 23 : 20, top === 'hoodie' ? 15 : 12.5, (q - 0.5) * 2) + deltoid(q * 1.6)) * ar, { capB: false, round: 0.44, k: 9 });
    const cuff = sleeve === 'short' ? null : sleeve === 'rolled'
      ? tube([[lerp(a.e[0], a.h[0], 0.31), lerp(a.e[1], a.h[1], 0.31)], [lerp(a.e[0], a.h[0], 0.48), lerp(a.e[1], a.h[1], 0.48)]], (q) => lerp(19.6, 18.6, q) * ar, { k: 6, capA: 0.22, capB: 0.16 })
      : tube([[lerp(a.e[0], a.h[0], 0.84), lerp(a.e[1], a.h[1], 0.84)], [lerp(a.e[0], a.h[0], 0.98), lerp(a.e[1], a.h[1], 0.98)]], () => (top === 'hoodie' ? 13.5 : 13.4) * ar, { k: 5, capA: false, capB: false });
    // the thumb points up unless told otherwise
    const up = Math.cos((a.ang * Math.PI) / 180) >= 0, flip = (a.sd < 0 ? flipL : flipR) ? up : !up;
    return <g>
      <path d={poly(skinT.all)} fill={skin} /><path className="sh" d={shadeOf(skinT, 0.05)} fill={skD} opacity={0.6} />
      {[skinT.L, skinT.R].map((q, i) => <path key={i} d={stroke(q.slice(Math.round(q.length * 0.45)), lw * 1.2, { a: 0.8, b: 0.6, smoothIt: false, seed: i })} className="ln" fill={ink} />)}
      {detail > 0.4 && sleeve !== 'long' && <path d={stroke([along(skinT, 0.62, 0.35), along(skinT, 0.74, 0.2), along(skinT, 0.86, 0.3)], lw * 0.7, { a: 0, b: 0 })} className="ln" fill={skInk} opacity={0.45} />}
      <g transform={`translate(${a.h[0].toFixed(2)},${a.h[1].toFixed(2)})`}><Hand kind={kind} skin={skin} ink={ink} lw={lw} ang={a.ang + turn} flip={flip} s={fem ? 0.88 : 1.02} hold={hold} wiggle={noise(t * 0.9, seed + a.sd) * 1.4} /></g>
      {look.watch && a.sd < 0 && sleeve !== 'long' && (() => { const w = tube([[lerp(a.e[0], a.h[0], 0.88), lerp(a.e[1], a.h[1], 0.88)], [lerp(a.e[0], a.h[0], 0.96), lerp(a.e[1], a.h[1], 0.96)]], () => 11.5 * ar, { k: 3, capA: false, capB: false }); return <path d={poly(w.all)} fill={tone('#4A2C1E')} className="ls" stroke={ink} strokeWidth={lw * 0.8} />; })()}
      {look.bangle && [0.86, 0.91].map((q) => { const w = tube([[lerp(a.e[0], a.h[0], q), lerp(a.e[1], a.h[1], q)], [lerp(a.e[0], a.h[0], q + 0.03), lerp(a.e[1], a.h[1], q + 0.03)]], () => 11.6 * ar, { k: 3, capA: false, capB: false }); return <path key={q} d={poly(w.all)} fill={tone(look.bangle!)} className="ls" stroke={ink} strokeWidth={lw * 0.6} />; })}
      {cloth(T, a.sd === shX ? mix(tc, td, 0.2) : tc, td, [sleeve === 'short' ? 0.3 : 0.17, 0], a.sd)}
      {detail > 0.4 && !only && sleeve !== 'short' && elbowFolds(a, T, sleeve === 'rolled' ? 0.72 : 0.53)}
      {sleeve === 'short' && <path d={stroke([along(T, 1, -1), along(T, 1, 0), along(T, 1, 1)], lw * 1.2, { a: 0.9, b: 0.9 })} className="ln" fill={ink} />}
      {sleeve === 'short' && detail > 0.4 && <path d={stroke([along(T, 0.9, -0.98), along(T, 0.9, 0), along(T, 0.9, 0.98)], lw * 0.6, { a: 0.9, b: 0.9 })} className="ln" fill={ink} opacity={0.6} />}
      {cuff && <g><path d={poly(cuff.all)} fill={sleeve === 'rolled' ? mix(tc, '#FFE9BE', 0.14) : mix(tc, td, 0.3)} /><path className="sh" d={shadeOf(cuff, 0)} fill={td} opacity={0.55} /><path d={contour(cuff.all, lw * 1.1, light)} className="ln" fill={ink} />{sleeve === 'rolled' && detail > 0.4 && <path d={stroke([along(cuff, 0.45, -0.95), along(cuff, 0.55, 0), along(cuff, 0.4, 0.95)], lw * 0.75)} className="ln" fill={ink} opacity={0.8} />}</g>}
    </g>;
  };

  // ---- legs
  const Leg = ({ sd }: { sd: number }) => {
    const h = bend([sd * (fem ? 25 : 27) * Math.abs(C), 6]), fx = sd < 0 ? p.lfx : p.rfx, fy = sd < 0 ? p.lfy : p.rfy, q = ik(h, [fx, fy - 15], 161, 159.5, Math.abs(Sn) > 0.25 ? -face : -sd, sd), loose = look.bottomKind === 'loose'; if (Math.abs(Sn) <= 0.25) q.e[0] = lerp((h[0] + q.h[0]) / 2, q.e[0], 0.35);   // seen from the front a knee bends toward us, not sideways
    const T = tube([h, q.e, q.h], (u) => (u < 0.5 ? lerp(31, loose ? 27 : 21, u * 2) : lerp(loose ? 27 : 21, loose ? 24 : 15, (u - 0.5) * 2)) * (fem ? 0.94 : 1) * lerp(1, bd, 0.5), { capB: false });
    const dirX = Sn * 40 + sd * 10 * C, toe: V = [q.h[0] + dirX, q.h[1] + 8 + Math.abs(C) * 7], shoe = tone(look.shoe || '#4A2A1E');
    const foot = tube([[q.h[0] - Sn * 9, q.h[1] + 4], toe], (u) => 12 - 3 * u, { k: 6 });
    return <g>
      {look.sandals ? <><path d={poly(foot.all)} fill={skin} /><path d={contour(foot.all, lw, light)} className="ln" fill={ink} /><path d={stroke([along(foot, 0.45, -1), along(foot, 0.6, 0), along(foot, 0.5, 1)], lw * 3.4, { a: 1, b: 1 })} fill={shoe} /><path d={stroke([[foot.C[0][0] - Sn * 10, q.h[1] + 15.5], [toe[0] + Sn * 9 + sd * 5 * C, toe[1] + 8]], lw * 3, { a: 1, b: 1 })} fill={shoe} /></>
        : <><path d={poly(foot.all)} fill={shoe} /><path d={contour(foot.all, lw * 1.2, light)} className="ln" fill={ink} /><path d={stroke([[foot.C[0][0] - Sn * 11, q.h[1] + 15], [toe[0] + Sn * 9, toe[1] + 9]], lw * 2.2, { a: 0.8, b: 0.8 })} fill={mix(shoe, '#E8CFA4', 0.6)} /></>}
      {cloth(T, bc, bD, [0.06, 0])}
      <path d={stroke([along(T, 1, -1), along(T, 1, 0), along(T, 1, 1)], lw * 1.1, { a: 0.9, b: 0.9 })} className="ln" fill={ink} />
      {detail > 0.4 && <g className="ln" fill={ink} opacity={0.75}><path d={stroke([along(T, 0.47, -0.92), along(T, 0.5, -0.4), along(T, 0.51, 0.1)], lw * 0.8, { a: 0.6, b: 0 })} /><path d={stroke([along(T, 0.875, 0.92), along(T, 0.89, 0.35), along(T, 0.9, -0.2)], lw * 0.8, { a: 0.6, b: 0 })} /><path d={stroke([along(T, 0.925, -0.92), along(T, 0.94, -0.4), along(T, 0.945, 0.2)], lw * 0.7, { a: 0.6, b: 0 })} /></g>}
    </g>;
  };
  const skirt = () => {   // sari and long skirts
    const y0 = -30, yb = 322 - Math.min(0, p.hipY), c = top === 'sari' ? tc : bc, dk = top === 'sari' ? td : bD, w = (yy: number) => { const u = clamp(yy / yb); return u; };
    const pt = (sd: number, yy: number): V => { const v = side(sd, Math.min(yy, 100)); const u = w(yy); return [v[0] + (stepX * u + sd * Math.max(0, spread - 56) * 0.5 * u + sway * u * 1.6) + sd * u * 8, HIP + yy + (yy < 0 ? 0 : 0)]; };
    const q = curve([...[y0, 0, 40, 100, 200, yb].map((v) => pt(-1, v)), [lerp(pt(-1, yb)[0], pt(1, yb)[0], 0.5), HIP + yb + 8] as V, ...[yb, 200, 100, 40, 0, y0].map((v) => pt(1, v))], true, 4), mid = (u: number, yy: number): V => { const a = pt(-1, yy), b = pt(1, yy); return [lerp(a[0], b[0], u), a[1]]; };
    return <g>
      <path d={poly(q)} fill={c} />
      <path className="sh" d={smooth([mid(light < 0 ? 0.62 : 0, 0), mid(light < 0 ? 0.66 : 0, 160), mid(light < 0 ? 0.6 : 0, yb), mid(light < 0 ? 1 : 0.4, yb), mid(light < 0 ? 1 : 0.34, 160), mid(light < 0 ? 1 : 0.38, 0)], true)} fill={dk} opacity={0.55} />
      {[0.32, 0.4, 0.47, 0.54, 0.62].map((u, i) => <path key={i} d={stroke([mid(u + 0.06, 10), mid(u, 120), mid(u + (u - 0.47) * 0.6, yb - 4)], lw * 0.95, { seed: i, a: 0.2, b: 0.5 })} className="ln" fill={ink} opacity={0.75} />)}
      {look.stripe && <path d={stroke([mid(0.01, yb - 13), mid(0.5, yb - 8), mid(0.99, yb - 13)], 12, { a: 1, b: 1, vary: 0 })} fill={tone(look.stripe)} />}
      <path d={contour(q, lw * 1.25, light)} className="ln" fill={ink} />
    </g>;
  };

  // ---- head and neck
  const nk = bend([3 * Sn, -190]), hc0 = bend([12 * Sn, fem ? -249 : -245]), HS = 0.58 * (fem ? 0.97 : 1), hc: V = [hc0[0] + p.headX, hc0[1] + p.headY];
  const tiltAll = p.tilt + lean * 0.35 + sw * 0.8;
  const nb = rot([hc[0] - Sn * 9 - Math.sin((p.yaw * Math.PI) / 180) * 5, hc[1] + 6], tiltAll, hc), neckT = tube([[nk[0], nk[1] + 14], nb], (q) => (fem ? 17.5 : 22.5) * (1 + 0.62 * Math.pow(1 - q, 4) - 0.08 * q), { capA: false, capB: false });
  const isBack = facing(0) < -0.15;

  const lineOn = (pts: [number, number, number?][], w = 0.9, o = 0.85, key?: any) => pts.every((q) => facing(q[0]) > -0.05) ? <path key={key} d={stroke(onS(pts), lw * w, { a: 0.3, b: 0.1, seed: pts[0][0] + 2 })} className="ln" fill={ink} opacity={o} /> : null;
  const patch = (pts: [number, number, number?][], fill: string, w = 0.95, key?: any, o = 1, sharp = false) => { const v = pts.filter((q) => facing(q[0]) > -0.12); return v.length < 3 ? null : <g key={key} opacity={o}><path d={poly(sharp ? ruledPoly(onS(v), 3, 0.8) : curve(onS(v), true, 3))} fill={fill} /><path d={contour(sharp ? ruledPoly(onS(v), 3, 0.8) : curve(onS(v), true, 3), lw * w, light)} className="ln" fill={ink} /></g>; };
  const collar = () => {
    if (top === 'shirt' || top === 'kurta' || top === 'jacket') return <g>{!isBack && <path d={poly(onS([[-24, -192, 1], [0, -150, 2], [24, -192, 1], [0, -204]]))} fill={look.under ? tone(look.under) : mix(skin, skD, 0.5)} />}
      {top === 'kurta' ? <>{patch([[-32, -200, 4], [0, -184, 5], [32, -200, 4], [34, -190, 5], [0, -172, 6], [-34, -190, 5]], mix(tc, '#FFE9BE', 0.1))}</> : [-1, 1].map((sd) => patch([[sd * 3, -178, 3], [sd * 26, -203, 5], [sd * 74, -202, 5], [sd * 66, -186, 6], [sd * 33, -154, 5]], mix(tc, sd === light ? '#FFE9BE' : '#3A1A20', sd === light ? 0.14 : 0.08), 1.1, sd, 1, true))}
      {isBack && <path d={smooth(onS([[120, -200, 4], [180, -202, 5], [240, -200, 4], [244, -186, 6], [180, -184, 6], [116, -186, 6]]), true)} fill={mix(tc, '#FFE9BE', 0.08)} className="ls" stroke={ink} strokeWidth={lw} />}</g>;
    if (top === 'hoodie') return isBack ? <path d={smooth([side(-1, -186, 4), side(-1, -170, 6), bend([0, -96]), side(1, -170, 6), side(1, -186, 4), bend([0, -200])], true)} fill={mix(tc, td, 0.2)} className="ls" stroke={ink} strokeWidth={lw * 1.2} /> : <g>
      {[-1, 1].map((sd) => patch([[sd * 2, -160, 4], [sd * 14, -182, 5], [sd * 48, -206, 12], [sd * 84, -200, 12], [sd * 70, -174, 8], [sd * 24, -150, 5]], sd === light ? mix(tc, '#FFE9BE', 0.08) : mix(tc, td, 0.3), 1.1, sd))}
      {[-1, 1].map((sd) => facing(sd * 14) > 0.35 && <path key={'s' + sd} d={stroke(onS([[sd * 13, -156, 5], [sd * 12, -130, 5], [sd * 15 + sway, -104, 5]]), lw * 2.2, { a: 1, b: 1 })} fill={tone('#EAD6AC')} />)}</g>;
    if (top === 'tee' || top === 'sweater') return isBack ? null : <path d={stroke(onS([[-58, -200, 2], [-26, -186, 2], [0, -178, 2], [26, -186, 2], [58, -200, 2]]), lw * 4.2, { a: 1, b: 1, vary: 0 })} fill={mix(tc, td, 0.45)} className="ls" stroke={ink} strokeWidth={lw * 0.5} />;
    return null;
  };
  const details = () => <g>
    {look.plaid && detail > 0.35 && <g fill={tone(look.plaid)} opacity={0.55}>
      {[-75, -50, -25, 0, 25, 50, 75, 100, 125, 150, 180, 210, 235, 260].filter((q) => facing(q) > 0.05).map((q) => <path key={q} d={stroke(onS([[q, -186], [q, -120], [q, -60], [q, 0], [q, hem]]), lw * 1.8, { a: 1, b: 1 })} />)}
      {[-165, -132, -99, -66, -33, 0, 33].map((q) => <path key={'h' + q} d={stroke([side(-1, q), S(isBack ? 180 : 0, q + 4), side(1, q)], lw * 1.8, { a: 1, b: 1 })} />)}</g>}
    {look.stripe && top !== 'sari' && detail > 0.35 && <g fill={tone(look.stripe)} opacity={0.8}>{[-150, -118, -86, -54, -22, 10].map((q) => <path key={q} d={stroke([side(-1, q), S(isBack ? 180 : 0, q + 6), side(1, q)], 11, { a: 1, b: 1, vary: 0.05 })} />)}</g>}
    {(top === 'shirt' || top === 'kurta') && !isBack && <>{lineOn([[4, -160], [4, -90], [4, -30], [4, top === 'kurta' ? -60 : hem]], 0.9, 0.9)}{lineOn([[-6, -150], [-6, -90], [-6, -30], [-6, top === 'kurta' ? -60 : hem - 4]], 0.6, 0.5)}
      {(top === 'kurta' ? [-150, -122, -94] : [-138, -104, -70, -36, -2, 30]).map((q) => facing(0) > 0.1 && <circle key={q} cx={S(-1, q)[0]} cy={S(-1, q)[1]} r={2.5} fill={mix(tc, '#FFF0CC', 0.55)} className="ls" stroke={ink} strokeWidth={lw * 0.55} />)}</>}
    {top === 'shirt' && patch([[24, -132], [54, -132], [54, -100], [39, -93], [24, -100]], mix(tc, td, 0.12), 0.75, 'pk', 1, true)}
    {top === 'jacket' && !isBack && <>{patch([[-12, -190], [12, -190], [14, -90], [13, hem - 4], [-13, hem - 4], [-14, -90]], tone(look.under || '#E8D6B0'), 0.95)}</>}
    {top === 'hoodie' && !isBack && patch([[-44, -34], [44, -34], [56, 14], [56, 26], [-56, 26], [-56, 14]], mix(tc, td, 0.16), 0.95, 'pp', 1, true)}
    {(top === 'hoodie' || top === 'sweater') && <path d={stroke([side(-1, hem - 13), S(isBack ? 180 : 0, hem - 7), side(1, hem - 13)], lw * 0.9, { a: 0.9, b: 0.9 })} className="ln" fill={ink} opacity={0.8} />}
    {/* cloth folds: from the armpits, at the waist, down the back */}
    {detail > 0.35 && <g>
      {[-1, 1].map((sd) => lineOn([[sd * 62, -124], [sd * 44, -112], [sd * 30, -108]], 0.95, 0.8, 'a' + sd))}
      {lineOn([[-58, -52], [-38, -42], [-22, -40]], 0.85, 0.7, 'b')}{lineOn([[60, -40], [42, -26], [22, -22]], 0.9, 0.75, 'c')}
      {lineOn([[56, -8], [38, 6], [26, 8]], 0.8, 0.6, 'd')}{lineOn([[-60, 6], [-42, 20], [-30, 34]], 0.85, 0.65, 'e')}
      {lineOn([[140, -130], [160, -80], [170, -40]], 0.9, 0.7, 'f')}{lineOn([[222, -120], [204, -70], [196, -20]], 0.85, 0.65, 'g')}{lineOn([[180, -176], [180, -60], [180, 10]], 0.6, 0.45, 'h')}
      {long && [[-48, -2], [-18, 1], [20, 2], [46, -1]].map(([q, k]) => facing(q) > 0 && <path key={q} d={stroke([S(q, 30), [S(q, 100)[0] + stepX * 0.25, S(q, 100)[1]], [hemPt(1, hem - 14)[0] * (q + 60) / 120 + hemPt(-1, hem - 14)[0] * (60 - q) / 120 + k, HIP + hem - 14]], lw * 0.9, { a: 0, b: 0.3 })} className="ln" fill={ink} opacity={0.6} />)}
    </g>}
  </g>;
  const torsoShade = curve([...[-196, -160, -120, -70, -20, 30, hem].map((q) => { const o = side(shX, q, 14); return o; }), ...[hem, 30, -20, -70, -120, -160, -196].map((q, i) => { const a = side(-1, q), b = side(1, q); return [lerp(a[0], b[0], shX > 0 ? 0.62 - 0.05 * Math.sin(i) : 0.38 + 0.05 * Math.sin(i)), a[1]] as V; })], true, 3);

  const shawl = look.shawl && (() => { const c = tone(look.shawl), dk = mix(c, '#3A1A20', 0.38); const ends = (sd: number) => { const q = curve([S(sd * 80, -196, 9), S(sd * 40, -196, 11), S(sd * 20, -160, 10), S(sd * 24, -60, 9), S(sd * 25, 10, 8), [S(sd * 25, 31, 8)[0] + sway * 2, S(sd * 25, 31)[1]], [S(sd * 27, 34, 8)[0] + sway * 2, S(sd * 27, 34)[1]], [S(sd * 48, 38, 8)[0] + sway * 2, S(sd * 48, 38)[1]], [S(sd * 51, 34, 8)[0] + sway * 2, S(sd * 51, 34)[1]], S(sd * 50, 8, 9), S(sd * 50, -60, 9), S(sd * 56, -150, 10)], true, 4); return <g key={sd}><path d={poly(q)} fill={sd === shX ? mix(c, dk, 0.4) : c} /><path d={contour(q, lw * 1.15, light)} className="ln" fill={ink} /><path d={stroke(onS([[sd * 48, -188, 11], [sd * 34, -120, 10], [sd * 36, -20, 9]]), lw * 0.9)} className="ln" fill={ink} opacity={0.75} />{[14, 23].map((q) => <path key={q} d={stroke(onS([[sd * 25, q, 9], [sd * 50, q + 4, 9]]), q === 14 ? 5 : 2, { a: 1, b: 1, vary: 0 })} fill={mix(c, '#F5D58A', 0.55)} />)}{[27, 32, 37, 42, 47].map((q) => { const v = S(sd * q, 36, 8); return <path key={q} d={stroke([[v[0] + sway * 2, v[1] - 1], [v[0] + sway * 3, v[1] + 9]], lw * 0.9, { a: 1, b: 0.3 })} className="ln" fill={ink} />; })}</g>; }; return isBack ? <path d={smooth(onS([[100, -196, 9], [180, -206, 10], [260, -196, 9], [250, -150, 11], [180, -130, 12], [110, -150, 11]]), true)} fill={c} className="ls" stroke={ink} strokeWidth={lw * 1.2} /> : <g>{ends(-1)}{ends(1)}</g>; })();
  // the far arm goes behind the body, except when its hand works in front of the chest or belly
  const behind = (a: ReturnType<typeof armOf>) => armsBehind || (a.z < -14 && !(!isBack && Math.abs(Sn) < 0.72 && (a.h[0] - hx0) * a.sd < 48 && a.h[1] < -310));
  const yawN = p.yaw;
  return (
    <g transform={`translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${(s * hs).toFixed(4)})`}>
      <defs><clipPath id={`${id}t`}><path d={poly(torso)} /></clipPath><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={3} /></filter></defs>
      {shadow && legs && <ellipse className="sh" cx={8 - light * 26} cy={2} rx={96} ry={13} fill="#3A1420" opacity={0.3} />}
      {[aL, aR].filter(behind).map((a) => <Arm key={a.sd} a={a} />)}
      {top === 'hoodie' && !isBack && <path d={smooth([side(-1, -176, 0), [side(-1, -196, 20)[0], side(-1, -196)[1] - 6], [nk[0] - 6, nk[1] - 30], [side(1, -196, 20)[0], side(1, -196)[1] - 6], side(1, -176, 0)], true)} fill={td} className="ls" stroke={ink} strokeWidth={lw * 1.3} />}
      {legs && top !== 'sari' && look.bottomKind !== 'skirt' && (Sn > 0 ? [1, -1] : [-1, 1]).map((sd) => <Leg key={sd} sd={sd} />)}
      {legs && (top === 'sari' || look.bottomKind === 'skirt') && <>{[-1, 1].map((sd) => { const fx = sd < 0 ? p.lfx : p.rfx, fy = sd < 0 ? p.lfy : p.rfy; return <path key={sd} d={smooth([[fx - 11, fy - 16], [fx + 10 + Sn * 10, fy - 16], [fx + 12 + Sn * 26, fy - 3], [fx + Sn * 14, fy + 3], [fx - 12, fy - 2]], true)} fill={skin} className="ls" stroke={ink} strokeWidth={lw} />; })}{skirt()}</>}
      {/* neck */}
      <path d={poly(neckT.all)} fill={skin} />
      <path className="sh" d={poly(neckT.all)} fill={skD} opacity={0.55} />
      {[neckT.L, neckT.R].map((q, i) => <path key={i} d={stroke(q, lw * 1.1, { a: 0.7, b: 0.6, smoothIt: false })} className="ln" fill={ink} />)}
      {detail > 0.5 && !isBack && <path d={stroke([[nb[0] + Math.sin((yawN * Math.PI) / 180) * 8 - 9, nb[1] + 8], [nk[0] - 5, nk[1] + 4]], lw * 0.7, { a: 0, b: 0.2 })} className="ln" fill={skInk} opacity={0.6} />}
      {/* body */}
      {[aL, aR].filter((a) => !behind(a)).map((a) => <path key={'rim' + a.sd} d={poly(tube([a.s, [lerp(a.s[0], a.e[0], 0.5), lerp(a.s[1], a.e[1], 0.5)]], (q) => lerp((sleeve === 'long' ? 25 : 24.5) * ar + lw * 0.62, 19 * ar, q * q), { capB: false }).all)} className="ln" fill={ink} />)}
      <path d={poly(torso)} fill={tc} />
      <g clipPath={`url(#${id}t)`}>
        {details()}
        <g className="sh" filter={`url(#${id}b)`}>
          <path d={poly(torsoShade)} fill={td} opacity={0.6} />
          <path d={smooth([side(-1, -200, 10), bend([0, -150]), side(1, -200, 10)], true)} fill={td} opacity={0.4} />
          {[aL, aR].filter((a) => !behind(a)).map((a) => <path key={a.sd} d={poly(tube([[lerp(a.s[0], a.e[0], 0.45), lerp(a.s[1], a.e[1], 0.45)], a.e, a.h].map((v) => [v[0] - light * 9, v[1] + 9] as V), (q) => (12 + 9 * Math.min(1, q * 3)) * ar, { capA: true }).all)} fill={mix(td, '#2A0F16', 0.3)} opacity={0.42} />)}
        </g>
      </g>
      <path d={stroke(curve(Ls, false, 3), lw * 1.3, { a: 0.8, b: 0.9, smoothIt: false })} className="ln" fill={ink} />
      <path d={stroke(curve(Rs, false, 3), lw * 1.3, { a: 0.8, b: 0.9, smoothIt: false })} className="ln" fill={ink} />
      {top !== 'sari' && <path d={stroke([Ls[Ls.length - 1], bend([(long ? stepX * 0.55 : 0), hem + 7]), Rs[Rs.length - 1]], lw * 1.2, { a: 0.9, b: 0.9 })} className="ln" fill={ink} />}
      {top === 'sari' && (isBack
        ? <g><path d={smooth([S(200, -176, 4), S(232, -186, 4), S(226, -60, 5), S(214, 60, 6), S(168, 70, 6), S(176, -60, 5)], true)} fill={mix(tc, '#FFE9BE', 0.1)} className="ls" stroke={ink} strokeWidth={lw * 1.1} /></g>
        : <g>{(() => { const q = curve(onS([[-62, -176, 4], [-30, -188, 5], [6, -120, 6], [40, -64, 6], [74, -8, 5], [80, 26, 5], [40, 30, 5], [6, -6, 6], [-26, -60, 6], [-58, -110, 5]]), true, 4); return <><path d={poly(q)} fill={mix(tc, '#FFE9BE', 0.1)} /><path d={contour(q, lw * 1.2, light)} className="ln" fill={ink} />{[0.25, 0.5, 0.75].map((u) => <path key={u} d={stroke(onS([[lerp(-58, -34, u), -178, 6], [lerp(-40, 4, u), -112, 6], [lerp(-4, 40, u), -50, 6], [lerp(40, 76, u), 4, 6]]), lw * 0.85, { seed: u * 9 })} className="ln" fill={ink} opacity={0.7} />)}{look.stripe && <path d={stroke(onS([[-60, -108, 6], [-28, -58, 7], [6, -6, 7], [40, 28, 6]]), 6, { a: 1, b: 1, vary: 0 })} fill={tone(look.stripe)} />}</>; })()}</g>)}
      {look.apron && !isBack && (() => { const c = tone(look.apron), q = curve([S(-34, -128, 3), S(0, -124, 4), S(34, -128, 3), S(48, -70, 4), S(72, -44, 3), S(70, 60, 4), [S(58, 128)[0] + stepX * 0.3, S(58, 128)[1]], [S(0, 134)[0] + stepX * 0.3, S(0, 134)[1]], [S(-58, 128)[0] + stepX * 0.3, S(-58, 128)[1]], S(-70, 60, 4), S(-72, -44, 3), S(-48, -70, 4)], true, 4); return <g>
        <path d={stroke(onS([[-32, -126, 3], [-40, -170, 3], [-60, -196, 4]]), 7, { a: 1, b: 1, vary: 0 })} fill={mix(c, '#3A1A20', 0.2)} className="ls" stroke={ink} strokeWidth={lw * 0.6} /><path d={stroke(onS([[32, -126, 3], [40, -170, 3], [60, -196, 4]]), 7, { a: 1, b: 1, vary: 0 })} fill={mix(c, '#3A1A20', 0.2)} className="ls" stroke={ink} strokeWidth={lw * 0.6} />
        <path d={poly(q)} fill={c} /><path className="sh" d={smooth([S(shX * 22, -126, 3), S(shX * 36, -70, 4), S(shX * 30, 60, 4), S(shX * 28, 128, 4), S(shX * 66, 126, 4), S(shX * 72, 40, 4), S(shX * 70, -44, 3), S(shX * 46, -74, 4)], true)} fill={mix(c, '#3A1A20', 0.42)} opacity={0.6} /><path d={contour(q, lw * 1.2, light)} className="ln" fill={ink} />
        {[-1, 1].map((sd) => facing(sd * 60) > 0 && <path key={sd} d={stroke([S(sd * 70, -44, 3), S(sd * 96, -46, 3)], 6, { a: 1, b: 1 })} fill={mix(c, '#3A1A20', 0.2)} />)}
        {patch([[-34, 18, 4], [34, 18, 4], [36, 66, 4], [0, 72, 4], [-36, 66, 4]], mix(c, '#3A1A20', 0.12), 0.8)}{lineOn([[-46, -30, 4], [-30, -10, 4], [-22, 8, 4]], 0.85, 0.7)}{lineOn([[40, 80, 4], [34, 104, 4], [38, 122, 4]], 0.85, 0.7)}</g>; })()}
      {collar()}
      <g transform={`translate(${hc[0].toFixed(2)},${hc[1].toFixed(2)}) rotate(${tiltAll.toFixed(2)} 0 30) scale(${HS})`}><Head look={look} pose={{ ...p, yaw: yawN }} frame={frame} lw={lw / HS} light={light} tone={tone} detail={detail} /></g>
      {shawl}
      {look.bag && !isBack && <path d={stroke(onS([[-50, -190, 7], [-10, -120, 7], [30, -50, 7], [72, 6, 6]]), 9, { a: 1, b: 1, vary: 0 })} fill={tone(look.bag)} className="ls" stroke={ink} strokeWidth={lw * 0.8} />}
      {/* a carried thing: over the shawl, under the arms */}
      {children}
      {[aL, aR].filter((a) => !behind(a)).sort((a, b) => a.z - b.z).map((a) => <Arm key={a.sd} a={a} part={raised(a) ? 'up' : 'all'} />)}
      {look.shawl && !isBack && !children && <><clipPath id={`${id}s`}><path d={poly(shawlClip())} /></clipPath><g clipPath={`url(#${id}s)`}>{shawl}</g></>}
      {[aL, aR].filter((a) => !behind(a) && raised(a)).sort((a, b) => a.z - b.z).map((a) => <Arm key={'f' + a.sd} a={a} part="fore" />)}
    </g>
  );
};
