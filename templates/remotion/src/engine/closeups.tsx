// Close shots of things: a table seen from above, a hand that comes in with its sleeve, papers, a notebook, a book, coins.
import React from 'react';
import { E, clamp, lerp, mix, ramp, rnd } from './core';
import { Hatch, Lines, Ln, R, Sh, Stains, dark, lite } from './draw';
import { HAND, TITLE } from './fonts';
import { Hand, HandKind } from './Hand';
import { V, contour, poly, stroke, tube } from './ink';
import { Look } from './look';
import { C, INK } from './palette';
import { At, useInk } from './stage';

/** wooden table top filling the picture; children are placed in table units, (0,0) is the middle, about 1000 wide */
export const Table: React.FC<{ c?: string; children: React.ReactNode; seed?: number }> = ({ c = '#A56A3E', children, seed = 1 }) => <At>
  <R x={-1400} y={-900} w={2800} h={1800} c={c} lw={0} />{[-900, -610, -330, -40, 250, 540].map((y, i) => <g key={y}><R x={-1400} y={y} w={2800} h={284} c={mix(c, i % 2 ? '#5E3620' : '#E0A763', 0.1 + 0.1 * rnd(seed + i))} lw={0.8} />
    {[0, 1, 2, 3, 4, 5].map((k) => <Ln key={k} w={0.7} o={0.28} p={[[-1300 + rnd(k + i) * 500, y + 40 + k * 40], [-300 + rnd(k) * 500, y + 34 + k * 41 + rnd(i) * 14], [700 + rnd(k * 2 + i) * 600, y + 44 + k * 39]]} />)}</g>)}<Stains x={-900} y={-600} w={1800} h={1200} c={c} seed={seed} n={9} />{children}</At>;

/** a forearm that enters the picture: the wrist sits on (x, y), ang is where the hand points */
export const Reach: React.FC<{ x: number; y: number; ang: number; look: Look; kind: HandKind; s?: number; flip?: boolean; hold?: React.ReactNode; back?: boolean; bent?: number }> = ({ x, y, ang, look, kind, s = 4, flip, hold, back = true, bent = 0 }) => {
  const lw = useInk(), skin = look.skin || '#B97A4E', c = look.topColor || C.teal, a = ((ang + bent) * Math.PI) / 180, L = (d: number): V => [-Math.cos(a) * d * s, -Math.sin(a) * d * s];
  const T = tube([L(-2), L(60), L(170)], (t) => lerp(9.6, 16, Math.min(1, t * 1.8)) * s, { capA: false, capB: false }), S = tube([L(88), L(150), L(320)], (t) => lerp(20, 26, t) * s, { capA: 0.12, capB: false }), sh = mix(skin, '#552A44', 0.32);
  return <g transform={`translate(${x},${y})`}><path d={poly(T.all)} fill={skin} /><path d={poly([...T.C, ...T.R.slice().reverse()])} fill={sh} opacity={0.45} />{[T.L, T.R].map((q, i) => <path key={i} d={stroke(q, lw * 1.25, { a: 0.6, b: 1, smoothIt: false })} className="ln" fill={INK} />)}
    {look.bangle && [22, 32].map((d) => { const w = tube([L(d), L(d + 6)], () => 11.6 * s, { k: 3, capA: false, capB: false }); return <path key={d} d={poly(w.all)} fill={look.bangle} className="ls" stroke={INK} strokeWidth={lw * 0.8} />; })}
    {look.watch && (() => { const w = tube([L(20), L(34)], () => 11.8 * s, { k: 3, capA: false, capB: false }); return <path d={poly(w.all)} fill="#4A2C1E" className="ls" stroke={INK} strokeWidth={lw} />; })()}
    <path d={poly(S.all)} fill={c} /><path d={poly([...S.C, ...S.R.slice().reverse()])} fill={dark(c, 0.36)} opacity={0.6} /><path d={contour(S.all, lw * 1.3)} className="ln" fill={INK} />
    <Hand kind={kind} skin={skin} ink={INK} lw={lw} ang={ang} s={s} flip={flip} hold={hold} back={back} /></g>;
};
/** a pen for the pen hand (hand units) */
export const Pen: React.FC<{ c?: string }> = ({ c = '#2F5552' }) => <g><path className="ls" d="M71.7,9.9L-3.6,-31.6L.4,-39L75.7,2.5Z" fill={c} stroke={INK} strokeWidth={1} strokeLinejoin="round" /><path className="sh" d="M71.7,9.9L-3.6,-31.6L-2.2,-34.2L73.1,7.3Z" fill="#1A1020" opacity={0.3} /><path className="ls" d="M-3.6,-31.6L.4,-39L-4.6,-41.8L-8.6,-34.4Z" fill="#C9675A" stroke={INK} strokeWidth={0.8} /><path className="ls" d="M71.7,9.9L86,13L75.7,2.5Z" fill="#EAD6AC" stroke={INK} strokeWidth={0.8} strokeLinejoin="round" /><path d="M81.4,12L86,13L82.7,9.6Z" fill="#2A1A20" /></g>;
/** where the wrist must be so that the pen tip touches (x, y) */
export const penWrist = (x: number, y: number, ang: number, s: number, flip = false): V => { const a = (ang * Math.PI) / 180, px = 86 * s, py = (flip ? -13 : 13) * s; return [x - (px * Math.cos(a) - py * Math.sin(a)), y - (px * Math.sin(a) + py * Math.cos(a))]; };

/** handwriting that appears from left to right; k = 0..1 */
export const Written: React.FC<{ x: number; y: number; text: string; size?: number; k?: number; c?: string; w?: number }> = ({ x, y, text, size = 64, k = 1, c = '#4A2A24', w }) => { const W = w ?? text.length * size * 0.42, id = `wr${Math.round(x * 3 + y * 7 + text.length * 13 + 9999)}`; return <g><clipPath id={id}><rect x={x - 10} y={y - size} width={(W + 20) * k} height={size * 1.5} /></clipPath><text x={x} y={y} fontFamily={HAND} fontWeight={600} fontSize={size} fill={c} clipPath={`url(#${id})`}>{text}</text></g>; };
/** a red pen cross that draws itself */
export const Cross: React.FC<{ x: number; y: number; r?: number; k: number; c?: string }> = ({ x, y, r = 34, k, c = '#A93A28' }) => { const u = clamp(k * 2), v = clamp(k * 2 - 1); return <g>{u > 0 && <Ln w={3.4} c={c} o={1} a={0.8} b={0.5} p={[[x - r, y - r], [x - r + 2 * r * u, y - r + 2 * r * u]]} />}{v > 0 && <Ln w={3.4} c={c} o={1} a={0.8} b={0.5} p={[[x + r, y - r], [x + r - 2 * r * v, y - r + 2 * r * v]]} />}</g>; };
export const Roster: React.FC<{ names: string[]; crossRow?: number; k: (i: number) => number }> = ({ names, crossRow = 0, k }) => <g transform="rotate(-3)"><Sh w={0} p={[[-420, -330], [452, -330], [452, 372], [-420, 372]]} c={INK} o={0.28} /><R x={-440} y={-350} w={870} h={700} c="#EFDDB4" /><Stains x={-420} y={-330} w={820} h={640} c="#EFDDB4" n={6} />
  <text x={-400} y={-262} fontFamily={TITLE} fontSize={82} className="ln" fill={INK}>This week</text>{['M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <text key={i} x={-104 + i * 92} y={-180} textAnchor="middle" fontFamily={TITLE} fontSize={54} fill="#8A4A2E">{d}</text>)}
  <Lines w={0.8} o={0.6} l={[...Array.from({ length: names.length + 1 }, (_, i) => [[-410, -155 + i * 116], [404, -155 + i * 116]] as [V, V]), ...Array.from({ length: 7 }, (_, i) => [[-150 + i * 92, -155], [-150 + i * 92, -155 + names.length * 116]] as [V, V])]} />
  {names.map((n, r) => <g key={n}><text x={-396} y={-78 + r * 116} fontFamily={HAND} fontWeight={600} fontSize={76} className="ln" fill={INK}>{n}</text>{[0, 1, 2, 3, 4, 5].map((i) => <Ln key={i} w={2.2} o={0.85} c="#2F5552" p={[[-128 + i * 92, -98 + r * 116], [-112 + i * 92, -80 + r * 116], [-82 + i * 92, -124 + r * 116]]} />)}</g>)}
  {[0, 1, 2, 3, 4, 5].map((i) => <Cross key={i} x={-104 + i * 92} y={-98 + crossRow * 116} k={k(i)} />)}</g>;
export const Notebook: React.FC<{ lines: { text: string; k: number }[]; head?: string }> = ({ lines, head = 'Notes' }) => <g transform="rotate(-4)"><Sh w={0} p={[[-560, -350], [580, -350], [580, 390], [-560, 390]]} c={INK} o={0.3} /><R x={-590} y={-380} w={1150} h={750} c={C.rust} /><R x={-570} y={-362} w={548} h={714} c="#EBD8AE" /><R x={-18} y={-362} w={560} h={714} c="#F3E3BC" /><Sh w={0} p={[[-90, -362], [-18, -362], [-18, 352], [-90, 352]]} c={INK} o={0.16} /><Sh w={0} p={[[-18, -362], [40, -362], [40, 352], [-18, 352]]} c={INK} o={0.1} />
  <Lines w={0.5} o={0.28} c="#4F8078" l={Array.from({ length: 16 }, (_, i) => [[i > 7 ? 14 : -545, -240 + (i % 8) * 76], [i > 7 ? 520 : -50, -240 + (i % 8) * 76]] as [V, V])} />
  <text x={-530} y={-270} fontFamily={HAND} fontWeight={600} fontSize={74} fill="#8A4A2E">{head}</text>{['one shop', 'small rent', 'good tea', 'say nothing'].map((q, i) => <Written key={q} x={-520} y={-176 + i * 76} text={q} size={62} />)}<Ln p={[[-520, 150], [-440, 100], [-360, 140], [-270, 60], [-170, 20]]} w={1.6} /><Ln p={[[-530, 190], [-120, 186]]} w={1.2} />
  {lines.map((l, i) => <Written key={i} x={26} y={-176 + i * 76} text={l.text} k={l.k} size={62} />)}</g>;
export const Coin: React.FC<{ x: number; y: number; r?: number; turn?: number; c?: string }> = ({ x, y, r = 44, turn = 1, c = '#D9A136' }) => { const lw = useInk(); return <g transform={`translate(${x},${y})`}><ellipse rx={r} ry={Math.max(6, r * Math.abs(turn))} cy={7} fill={dark(c, 0.45)} className="ls" stroke={INK} strokeWidth={lw} /><ellipse rx={r} ry={Math.max(5, r * Math.abs(turn))} fill={c} className="ls" stroke={INK} strokeWidth={lw} /><ellipse rx={r * 0.72} ry={Math.max(3, r * 0.72 * Math.abs(turn))} fill="none" stroke={dark(c, 0.4)} strokeWidth={lw * 0.8} /><ellipse cx={-r * 0.25} cy={-r * 0.3 * Math.abs(turn)} rx={r * 0.3} ry={r * 0.14 * Math.abs(turn)} fill={lite(c, 0.7)} /></g>; };
/** a plain cloth-bound book with the title set in type (no copy of any real cover) */
export const Book: React.FC<{ title: string[]; author: string; c?: string }> = ({ title, author, c = '#8E2F24' }) => <g><Sh w={0} p={[[-250, -330], [290, -330], [290, 380], [-250, 380]]} c={INK} o={0.32} /><Sh p={[[-262, -350], [262, -350], [276, -334], [276, 362], [-248, 362], [-262, 346]]} c="#E8D6AC" /><R x={-262} y={-350} w={524} h={696} c={c} lw={1.2} /><R x={-262} y={-350} w={46} h={696} c={dark(c, 0.3)} /><Hatch x={-210} y={-340} w={450} h={34} gap={14} o={0.25} /><Sh w={1} ink="#E6B95A" p={[[-186, -312], [236, -312], [236, 308], [-186, 308]]} c={c} />
  {title.map((q, i) => <text key={i} x={25} y={-180 + i * 108} textAnchor="middle" fontFamily={TITLE} fontSize={i === 1 ? 128 : 92} fill="#F2CF7E">{q}</text>)}<text x={25} y={262} textAnchor="middle" fontFamily={TITLE} fontSize={50} fill="#F0DDB0">{author}</text></g>;
export const drop = (f: number, a: number, h = 520) => { const u = ramp(f, a, a + 9, (t) => t * t); return { y: -h * (1 - u), done: f >= a + 9, on: f >= a }; };
void E;
