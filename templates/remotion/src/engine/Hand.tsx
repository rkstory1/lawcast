// Hands with real fingers. Local units: the wrist is the origin, the hand points along +x, the thumb is on the -y side.
// About 62 units from wrist to fingertip, the length of a face on the same body.
import React from 'react';
import { mix } from './core';
import { V, curve, poly, stroke, tube } from './ink';

export type HandKind = 'relax' | 'open' | 'point' | 'fist' | 'grip' | 'flat' | 'spread' | 'pen' | 'thumb' | 'present' | 'pinch' | 'cash';
type F = { a: number; c: number[]; k?: number };             // a = angle at the knuckle, c = bend at the next joints
type Def = { f: F[]; t: F; fold?: boolean };
const H: Record<HandKind, Def> = {
  relax: { f: [{ a: 14, c: [16, 20] }, { a: 20, c: [20, 24] }, { a: 27, c: [22, 26] }, { a: 34, c: [22, 24] }], t: { a: 6, c: [10] } },
  open: { f: [{ a: -15, c: [4, 5] }, { a: -4, c: [4, 6] }, { a: 7, c: [6, 7] }, { a: 20, c: [6, 8] }], t: { a: -56, c: [16] } },
  spread: { f: [{ a: -24, c: [2, 2] }, { a: -7, c: [1, 2] }, { a: 9, c: [2, 3] }, { a: 28, c: [2, 4] }], t: { a: -66, c: [10] } },
  present: { f: [{ a: -8, c: [-5, -6] }, { a: -2, c: [-3, -5] }, { a: 5, c: [0, -3] }, { a: 14, c: [2, 2] }], t: { a: -74, c: [30] } },
  flat: { f: [{ a: -3, c: [1, 1] }, { a: 1, c: [1, 1] }, { a: 4, c: [1, 1] }, { a: 9, c: [1, 1] }], t: { a: -28, c: [14] } },
  point: { f: [{ a: -4, c: [2, 3], k: 1.06 }, { a: 38, c: [88, 74], k: 0.86 }, { a: 42, c: [88, 74], k: 0.82 }, { a: 46, c: [86, 70], k: 0.8 }], t: { a: 18, c: [28] } },
  thumb: { f: [{ a: 34, c: [90, 76], k: 0.86 }, { a: 38, c: [90, 76], k: 0.86 }, { a: 42, c: [90, 74], k: 0.82 }, { a: 46, c: [88, 70], k: 0.8 }], t: { a: -76, c: [-8] } },
  fist: { f: [{ a: 32, c: [92, 78], k: 0.86 }, { a: 36, c: [92, 78], k: 0.86 }, { a: 40, c: [92, 76], k: 0.82 }, { a: 44, c: [90, 72], k: 0.8 }], t: { a: 24, c: [34] } },
  grip: { f: [{ a: 4, c: [44, 48] }, { a: 9, c: [46, 50] }, { a: 14, c: [48, 50] }, { a: 20, c: [50, 48] }], t: { a: -34, c: [44] } },
  // paper money: the notes lie on the fingers, the thumb presses on them from the front
  cash: { f: [{ a: -16, c: [10, 14], k: 0.98 }, { a: -4, c: [22, 26], k: 0.96 }, { a: 12, c: [48, 52], k: 0.92 }, { a: 24, c: [58, 56], k: 0.88 }], t: { a: -13, c: [15], k: 1.12 } },
  pinch: { f: [{ a: -26, c: [26, 22] }, { a: 38, c: [84, 70], k: 0.86 }, { a: 42, c: [86, 72], k: 0.82 }, { a: 46, c: [86, 70], k: 0.8 }], t: { a: -44, c: [-4] } },
  pen: { f: [{ a: 20, c: [12, 8], k: 1.2 }, { a: 30, c: [26, 18], k: 1.04 }, { a: 44, c: [86, 74], k: 0.86 }, { a: 50, c: [84, 70], k: 0.8 }], t: { a: -15, c: [20], k: 1.22 } },
};
const BASE: V[] = [[34, -10.5], [36.5, -3.6], [35.5, 3.8], [31.5, 10.6]], LEN = [28, 31, 29, 22.5], RAD = [5, 5.2, 5, 4.4];
const chain = (b: V, a0: number, c: number[], len: number, split: number[]): V[] => { let a = (a0 * Math.PI) / 180; const out: V[] = [b]; split.forEach((k, i) => { if (i) a += ((c[i - 1] ?? 0) * Math.PI) / 180; const p = out[out.length - 1]; out.push([p[0] + Math.cos(a) * len * k, p[1] + Math.sin(a) * len * k]); }); return out; };

/** paper money leans out of the hand between the fingers and the thumb, as close to upright as the wrist allows. Returns the turn in the picture */
const fanTurn = (ang: number, flip?: boolean) => { const k = flip ? -1 : 1, n = (v: number) => ((((v + 180) % 360) + 360) % 360) - 180, d = Math.max(-78, Math.min(-22, n(k * (-90 - ang)))); return n(ang + k * d + 90); };
/** what the hand holds: upright whatever the arm does (a cup stays level), except a pen, which follows the fingers */
export const Hand: React.FC<{ kind: HandKind; skin: string; ink: string; lw: number; ang: number; flip?: boolean; s?: number; hold?: React.ReactNode; shade?: string; wiggle?: number; back?: boolean; nails?: string }> = ({ kind, skin, ink, lw, ang, flip, s = 1, hold, shade, wiggle = 0, back, nails }) => {
  if (hold && kind === 'cash') hold = <g transform={`translate(35,-9) scale(${1 / s},${(flip ? -1 : 1) / s}) rotate(${fanTurn(ang, flip) - ang})`}>{hold}</g>;
  else if (hold && kind !== 'pen') hold = <g transform={`translate(33,2) scale(${1 / s},${(flip ? -1 : 1) / s}) rotate(${-ang})`}>{hold}</g>;
  if (kind === 'pen') wiggle = 0;   // a gripped pencil does not slip
  const d = H[kind], sh = shade || mix(skin, '#552A44', 0.32), w = lw / s;
  const fing = d.f.map((f, i) => tube(chain(BASE[i], f.a + wiggle * (i - 1.5) * 1.6, f.c.map((v) => v + wiggle * 3), LEN[i] * (f.k ?? 1), [0.44, 0.3, 0.26]), (t) => RAD[i] * (t < 0.12 ? 1.02 : 1.04 - 0.2 * t), { k: 4, round: 0.3 }));
  const th = tube(chain([9, -9], d.t.a - wiggle * 2, d.t.c, 36 * (d.t.k ?? 1), [0.52, 0.48]), (t) => 6.6 - 1.6 * t + (t < 0.3 ? 0.8 : 0), { k: 5, round: 0.3 });
  const palm = curve([[-9, -7], [4, -10.5], [18, -14.5], [33, -15.5], [38, -6], [38, 5], [33, 14.5], [20, 15], [6, 11], [-9, 7]], true, 4);
  const palmInk = (pts: V[], a = 0.4, b = 0.1) => <path d={stroke(pts, w * 1.1, { a, b })} className="ln" fill={ink} />;
  const finger = (T: any, i: number, folded: boolean) => (
    <g key={i}>
      <path d={poly(T.all)} fill={i % 2 ? mix(skin, sh, 0.16) : skin} />
      <path d={poly([...T.C.slice(folded ? 2 : 1), ...T.L.slice(-Math.max(3, T.L.length - 2)).reverse()])} className="sh" fill={sh} opacity={0.42} />
      <path d={stroke([...T.L.slice(folded ? 0 : 1), ...T.all.slice(T.L.length, T.L.length + 9), ...T.R.slice(folded ? 0 : 1).reverse()], w * 1.05, { a: 0.1, b: 0.1, smoothIt: false, seed: i })} className="ln" fill={ink} />
      {nails && !folded && !back && (() => { const n = T.C.length - 2, p = T.C[n], q = T.C[n - 1], a = (Math.atan2(p[1] - q[1], p[0] - q[0]) * 180) / Math.PI; return <ellipse cx={p[0]} cy={p[1]} rx={3} ry={2.2} transform={`rotate(${a} ${p[0]} ${p[1]})`} fill={nails} opacity={0.7} />; })()}
    </g>);
  const folded = (i: number) => (d.f[i].c[0] ?? 0) > 60;
  const order = [3, 2, 1, 0];
  return (
    <g transform={`rotate(${ang}) scale(${s},${flip ? -s : s})`}>
      {kind === 'grip' && hold && <><path d={poly(palm)} fill={skin} />{palmInk([[-4, 8.6], [7, 11.4], [20, 15], [32, 14.5]])}{palmInk([[-4, -8.8], [6, -11], [18, -14.5], [32, -15.5]])}{hold}</>}
      {kind !== 'grip' && kind !== 'cash' && kind !== 'pen' && hold && <g>{hold}</g>}
      {order.filter((i) => !folded(i) && !(kind === 'pen' && i === 0)).map((i) => finger(fing[i], i, false))}
      {!(kind === 'grip' && hold) && <><path d={poly(palm)} fill={skin} />
        <path d={poly(curve([[-4, 3], [12, 5], [30, 7], [36, 8], [33, 14.5], [20, 15], [6, 11], [-9, 7]], true, 3))} className="sh" fill={sh} opacity={0.45} />
        {palmInk([[-4, 8.6], [7, 11.4], [20, 15], [33, 14.5]])}{palmInk([[14, -13.5], [24, -15.5], [33, -15.8]], 0.1, 0.1)}{palmInk([[-4, -8.8], [2, -10], [7, -11.6]], 0.4, 0.1)}</>}
      {!back && (kind === 'open' || kind === 'spread' || kind === 'present') && <><path d={stroke([[9, 1], [19, 5], [30, 3]], w * 0.7, { a: 0, b: 0 })} className="ln" fill={ink} opacity={0.6} /><path d={stroke([[12, -7], [18, -1], [17, 7]], w * 0.7, { a: 0, b: 0 })} className="ln" fill={ink} opacity={0.6} /></>}
      {back && !folded(1) && [0, 1, 2].map((i) => <path key={i} d={stroke([[31, -7 + i * 7], [35, -6 + i * 7]], w * 0.8)} className="ln" fill={ink} opacity={0.6} />)}
      {order.filter(folded).map((i) => finger(fing[i], i, true))}
      {/* a pencil lies over the middle finger; the index finger and the thumb close on it from above */}
      {kind === 'pen' && <>{hold}{finger(fing[0], 0, false)}</>}
      {kind === 'cash' && hold && <>{hold}<path d={poly(th.all)} transform="translate(1.5,4)" fill="#3A2418" opacity={0.28} /></>}
      <path d={poly(th.all)} fill={skin} />
      <path d={poly([...th.C, ...th.L.slice().reverse()])} className="sh" fill={sh} opacity={0.4} />
      <path d={stroke([...th.L, ...th.all.slice(th.L.length, th.L.length + 9), ...th.R.slice(2).reverse()], w * 1.05, { a: 0.1, b: 0.15, smoothIt: false })} className="ln" fill={ink} />
    </g>
  );
};
