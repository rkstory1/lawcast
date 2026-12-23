// A plain shop to start a story in: clocks, money, a counter, the room and the street front. Nothing here belongs to one film.
// Set the words, the wall colour and the stock with props; put this story's own things in the slots. See references/sets.md.
import React from 'react';
import { clamp, lerp, mix, rnd } from './core';
import { Crack, L3, Lines, Ln, Hatch, Q3, R, Sh, Stains, Worn, dark, lite } from './draw';
import { TITLE } from './fonts';
import { V } from './ink';
import { C, INK } from './palette';
import { Awning, Birds, Box, Crate, Jar, Lamp, Leaves, Paper, Plant, Pole, Tree } from './props';
import { Ground, House, Sign, Sky } from './sets';
import { At, Glow, useInk } from './stage';

// ---------- clocks. h = the time in hours (10.15 = nine minutes past ten). Give every clock of a story its time: a clock that stands still is noticed
const pt = (r: number, a: number): V => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
/** a dial. h = hours (10.2 = ten past ten and a bit), sec = angle of the thin red hand in steps of 6 degrees */
export const Dial: React.FC<{ x?: number; y?: number; r: number; h?: number; sec?: number; rim?: string; c?: string }> = ({ x = 0, y = 0, r, h = 10.15, sec, rim = '#C98F2E', c = '#F1E2BC' }) => { const lw = useInk(); return <g transform={`translate(${x},${y})`}>
  <circle r={r * 1.16} fill={rim} stroke={INK} strokeWidth={lw} /><circle r={r} fill={c} stroke={INK} strokeWidth={lw * 0.8} /><path d={`M${-r * 0.97},0A${r * 0.97},${r * 0.97} 0 0 1 ${r * 0.5},${-r * 0.83}A${r * 1.2},${r * 1.2} 0 0 0 ${-r * 0.97},0Z`} fill={dark(c, 0.35)} opacity={0.35} />
  {Array.from({ length: 12 }, (_, i) => { const a = i * 30, q = i % 3 === 0; return <path key={i} d={`M${pt(r * 0.92, a)}L${pt(r * (q ? 0.7 : 0.8), a)}`} stroke={INK} strokeWidth={lw * (q ? 1.5 : 0.8)} />; })}
  <path d={`M${pt(-r * 0.12, h * 30)}L${pt(r * 0.5, h * 30)}`} stroke={INK} strokeWidth={Math.max(lw * 1.7, r * 0.09)} strokeLinecap="round" /><path d={`M${pt(-r * 0.14, (h % 1) * 360)}L${pt(r * 0.76, (h % 1) * 360)}`} stroke={INK} strokeWidth={Math.max(lw * 1.2, r * 0.055)} strokeLinecap="round" />
  {sec !== undefined && <path d={`M${pt(-r * 0.2, sec)}L${pt(r * 0.84, sec)}`} stroke="#A93A28" strokeWidth={Math.max(lw * 0.7, r * 0.025)} strokeLinecap="round" />}<circle r={r * 0.07} fill={rim} stroke={INK} strokeWidth={lw * 0.6} /></g>; };
const swing = (f: number, k = 1, p = 0) => Math.sin((f / 30) * Math.PI * 1.15 * k + p) * 11;
/** a table clock with an arched top, about 150 high, standing on (0, 0) */
export const TableClock: React.FC<{ x?: number; y?: number; s?: number; frame?: number; sec?: number; h?: number; c?: string; r?: number }> = ({ x = 0, y = 0, s = 1, frame = 0, sec, h, c = '#8A4B28', r = 0 }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  {[-46, 46].map((q) => <circle key={q} cx={q} cy={-4} r={6} fill="#C98F2E" stroke={INK} strokeWidth={1.4} />)}
  <R x={-64} y={-24} w={128} h={17} c={dark(c, 0.12)} lw={1} /><Sh round p={[[-52, -24], [-52, -60], [-52, -96], [-42, -128], [-20, -145], [0, -149], [20, -145], [42, -128], [52, -96], [52, -60], [52, -24], [0, -23]]} c={c} w={1.2} />
  <Sh round w={0} p={[[36, -26], [38, -94], [30, -122], [12, -140], [22, -141], [41, -126], [50, -96], [50, -26]]} c="#3A1622" o={0.38} /><Ln p={[[-46, -34], [-46, -94], [-36, -122]]} w={1.6} c="#F2C98A" o={0.6} />
  <Sh round p={[[-12, -148], [0, -168], [12, -148], [0, -144]]} c="#C98F2E" w={1} />
  <R x={-24} y={-54} w={48} h={26} c="#3E241C" lw={0.8} /><g transform={`translate(0,-56) rotate(${swing(frame, 1.6)})`}><Ln p={[[0, 0], [0, 12], [0, 18]]} w={1} c="#E0B24A" o={1} a={1} b={1} /><circle cy={18} r={6} fill="#E0B24A" stroke={INK} strokeWidth={1} /></g>
  <Dial y={-93} r={32} sec={sec} h={h} /></g>;
/** a tall case clock, about 600 high */
export const TallClock: React.FC<{ x?: number; s?: number; frame: number; c?: string; h?: number }> = ({ x = 0, s = 1, frame, c = '#7A4326', h = 10.15 }) => <g transform={`translate(${x},0) scale(${s})`}>
  <R x={-74} y={-96} w={148} h={96} c={dark(c, 0.12)} /><R x={-60} y={-82} w={120} h={66} c={c} lw={0.6} /><R x={-52} y={-420} w={104} h={326} c={c} /><R x={-34} y={-400} w={68} h={270} c="#2E1C18" />
  <g transform={`translate(0,-404) rotate(${swing(frame, 0.8) * 0.5})`}><Ln p={[[0, 0], [0, 110], [0, 206]]} w={1.6} c="#E0B24A" o={1} a={1} b={1} /><circle cy={208} r={24} fill="#E0B24A" stroke={INK} strokeWidth={1.8} /><circle cx={-7} cy={200} r={8} fill="#F8E2A2" /></g>
  <Ln p={[[-26, -392], [-14, -300], [-26, -250]]} w={2} c="#FFF3D2" o={0.25} /><R x={-70} y={-596} w={140} h={180} c={lite(c, 0.06)} /><Sh round p={[[-80, -594], [-60, -622], [-26, -630], [0, -664], [26, -630], [60, -622], [80, -594], [0, -590]]} c={dark(c, 0.1)} w={1.1} /><Dial y={-506} r={46} h={h} /><Hatch x={36} y={-590} w={30} h={150} gap={8} o={0.3} /></g>;
/** wall clocks: k 0 round, 1 school clock with a pendulum, 2 cuckoo house */
export const WallClock: React.FC<{ x: number; y: number; k: number; frame: number; s?: number; seed?: number; h?: number }> = ({ x, y, k, frame, s = 1, seed = 1, h: h0 }) => { const h = h0 ?? 1 + rnd(seed) * 11, c = ['#A9502F', '#6E3E2A', '#C98F45', '#2F5552'][Math.floor(rnd(seed * 3) * 4)]; return <g transform={`translate(${x},${y}) scale(${s})`}>
  {k === 0 && <Dial r={44} h={h} rim={c} />}
  {k === 1 && <><R x={-32} y={20} w={64} h={96} c={c} /><R x={-20} y={48} w={40} h={56} c="#2E1C18" lw={0.7} /><g transform={`translate(0,40) rotate(${swing(frame, 1.2, seed)})`}><Ln p={[[0, 0], [0, 24], [0, 44]]} w={1.2} c="#E0B24A" o={1} a={1} b={1} /><circle cy={46} r={9} fill="#E0B24A" stroke={INK} strokeWidth={1.3} /></g><Dial r={42} h={h} rim={c} /></>}
  {k === 2 && <><Sh p={[[-46, 50], [-46, -24], [0, -70], [46, -24], [46, 50]]} c={c} w={1} /><Sh p={[[-64, -14], [0, -84], [64, -14], [54, -4], [0, -62], [-54, -4]]} c={dark(c, 0.3)} w={1} /><R x={-12} y={-46} w={24} h={24} c="#2E1C18" lw={0.7} /><Dial y={12} r={25} h={h} rim={lite(c, 0.4)} />{[-20, 20].map((q, i) => <g key={q}><Ln p={[[q, 50], [q, 80 + i * 26], [q, 104 + i * 26]]} w={0.9} o={0.9} /><Sh round p={[[q - 7, 104 + i * 26], [q, 98 + i * 26], [q + 7, 104 + i * 26], [q + 4, 132 + i * 26], [q - 4, 132 + i * 26]]} c="#6E4A2A" /></g>)}</>}</g>; };
/** alarm clock with two bells; ring = shakes and shows noise lines. The shake is slow on purpose: a faster one trips the flash check */
export const Alarm: React.FC<{ x?: number; y?: number; s?: number; frame?: number; ring?: boolean; c?: string; seed?: number }> = ({ x = 0, y = 0, s = 1, frame = 0, ring, c = '#4F8078', seed = 1 }) => { const j = ring ? Math.sin(frame * 1.05) : 0; return <g transform={`translate(${x + j * 2},${y - Math.abs(j) * 3}) rotate(${j * 5}) scale(${s})`}>
  {[-1, 1].map((q) => <g key={q}><Ln p={[[q * 18, -14], [q * 26, -4], [q * 30, 0]]} w={3} o={1} a={1} b={1} /><g transform={`translate(${q * 24},-78) rotate(${q * 32})`}><Sh round p={[[-17, 4], [-13, -10], [0, -16], [13, -10], [17, 4], [0, 6]]} c="#D9A136" w={1} /></g></g>)}
  <Ln p={[[0, -72], [j * 5, -88], [j * 12, -98]]} w={2.4} o={1} a={1} b={1} /><circle cx={j * 12} cy={-98} r={5} fill="#8E8A7C" stroke={INK} strokeWidth={1.2} /><Dial y={-42} r={29} rim={c} h={6 + rnd(seed) * 5} />
  {ring && [-1, 1].map((q) => [0, 1, 2].map((i) => <Ln key={q + '' + i} p={[[q * (50 + i * 3), -96 + i * 24], [q * (62 + (1.5 + 1.5 * Math.sin(frame * 0.9)) * 3), -104 + i * 26], [q * (76 + (1.5 + 1.5 * Math.sin(frame * 0.9)) * 5), -110 + i * 30]]} w={2} c="#A93A28" o={0.9} />))}</g>; };

// ---------- money. No country: a number and a plain oval
const NOTE = ['#A9BA88', '#B9C89A', '#C9A27A', '#DDB98F', '#93A9B4', '#AEC1C6'];
/** n notes in a fan, held: they fan out from under the thumb of a `cash` hand: handL="cash" holdL={<Notes held n={3} v={20} />}. Without held they lie flat. kind 0 green, 1 brown, 2 blue */
export const Notes: React.FC<{ n: number; v?: number | string; s?: number; spread?: number; r?: number; held?: boolean; kind?: number }> = ({ n, v = 10, s = 1, spread = 13, r = 0, held, kind = 0 }) => <g transform={`scale(${s}) rotate(${r})`}>{Array.from({ length: n }, (_, i) => <g key={i} transform={held ? `rotate(${(i - (n - 1) / 2) * Math.min(spread, 84 / n)}) translate(0,-4)` : `rotate(${(i - (n - 1) / 2) * spread} 0 26)`}><Sh p={[[-15, -52], [15, -52], [15, 14], [-15, 14]]} c={dark(NOTE[kind * 2], i % 2 ? 0.14 : 0)} amp={0.3} w={0.9} /><Sh p={[[-11, -48], [11, -48], [11, 10], [-11, 10]]} c={dark(NOTE[kind * 2 + 1], i % 2 ? 0.1 : 0)} amp={0.2} w={0.4} /><circle cy={-18} r={7.5} fill="#D8D5A4" stroke={INK} strokeWidth={0.7} /><text x={-9.5} y={-36} fontFamily={TITLE} fontSize={13} fill={INK}>{v}</text></g>)}</g>;
/** a stack of n coins standing on (x, y) */
export const Coins: React.FC<{ x?: number; y?: number; n?: number; s?: number; c?: string }> = ({ x = 0, y = 0, n = 5, s = 1, c = '#D9A136' }) => <g transform={`translate(${x},${y}) scale(${s})`}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(rnd(i * 3.1) - 0.5) * 4},${-i * 6})`}><path d="M-15,-6v5a15,5.5 0 0 0 30,0v-5z" fill={dark(c, 0.2)} className="ls" stroke={INK} strokeWidth={1.1} /><ellipse cy={-6} rx={15} ry={5.5} fill={c} className="ls" stroke={INK} strokeWidth={1.1} /></g>)}</g>;
/** a cash box on the counter; open = 0..1 lifts the lid */
export const CashBox: React.FC<{ x?: number; y?: number; s?: number; open?: number; c?: string }> = ({ x = 0, y = 0, s = 1, open = 0, c = C.tealD }) => <g transform={`translate(${x},${y}) scale(${s})`}>{open > 0.02 && <><Sh p={[[-46, -44], [46, -44], [46, -44 - 40 * open], [-46, -44 - 40 * open]]} c={dark(c, 0.35)} /><g transform="translate(-16,-36) scale(.8)"><Notes n={2} spread={9} /></g><g transform="translate(18,-36) scale(.8)"><Notes n={2} spread={7} kind={1} v={20} /></g></>}<R x={-46} y={-46} w={92} h={46} c={c} lw={1.1} />{open <= 0.02 && <><R x={-50} y={-58} w={100} h={14} c={lite(c, 0.12)} lw={1.1} /><Ln p={[[-14, -58], [0, -70], [14, -58]]} w={2.2} o={1} a={1} b={1} /></>}<circle cy={-24} r={6} fill="#D9A136" className="ls" stroke={INK} strokeWidth={1.4} /></g>;

// ---------- what the shop sells
export type StockKind = 'jars' | 'books' | 'boxes' | 'cloth' | 'clocks';
/** a wall board with things on it, w wide, its top at y */
export const Stock: React.FC<{ kind?: StockKind; x: number; y: number; w: number; frame?: number; seed?: number }> = ({ kind = 'boxes', x, y, w, frame = 0, seed = 1 }) => { const step = kind === 'books' ? 19 : kind === 'cloth' ? 84 : kind === 'clocks' ? 92 : 62, n = Math.floor((w - 24) / step), P = [C.rust, C.mustard, C.tealD, C.cream, C.terra, C.teal, '#6E3E2A']; return <g>
  <Sh w={0} p={[[x, y + 10], [x + w, y + 10], [x + w - 12, y + 34], [x + 12, y + 34]]} c={INK} o={0.28} />
  {Array.from({ length: n }, (_, i) => { const q = x + 12 + step * (i + 0.5) + (w - 24 - n * step) / 2, a = rnd(seed * 7.7 + i * 2.7), b = rnd(seed * 3.1 + i * 5.3), c = P[Math.floor(a * 7)]; if (kind !== 'books' && b > 0.93) return null;
    return kind === 'jars' ? <Jar key={i} x={q} y={y} c={c} h={52 + b * 18} seed={i} /> : kind === 'boxes' ? <Box key={i} x={q} y={y} w={40 + b * 14} h={44 + a * 34} c={c} c2={P[(Math.floor(a * 7) + 2) % 7]} seed={i + 1} />
      : kind === 'books' ? (b > 0.9 ? null : <g key={i} transform={`translate(${q},${y}) rotate(${b > 0.8 ? 9 : 0})`}><R x={-9} y={-62 - a * 26} w={17} h={62 + a * 26} c={c} seed={i + 1} /><Lines l={[[[-5, -52 - a * 20], [5, -52 - a * 20]], [[-5, -14], [5, -14]]]} c="#F2D9A0" o={0.8} w={1} /></g>)
      : kind === 'cloth' ? <g key={i}>{[0, 1, 2].slice(0, 2 + Math.floor(b * 2)).map((k) => <R key={k} x={q - 38 + k * 2} y={y - 22 * (k + 1)} w={76 - k * 3} h={22} c={P[(Math.floor(a * 7) + k * 2) % 7]} seed={i + k} lw={0.7} />)}</g>
      : a < 0.36 ? <TableClock key={i} x={q} y={y} s={0.6} frame={frame + i * 13} h={1 + b * 11} c={['#6E3E2A', '#A9603A', '#4F6A5C'][i % 3]} /> : a < 0.7 ? <Alarm key={i} x={q} y={y} s={0.82} seed={seed + i} c={[C.teal, C.rust, C.mustard][i % 3]} /> : <g key={i}><R x={q - 30} y={y - 66} w={60} h={66} c={c === C.cream ? C.rust : c} /><Dial x={q} y={y - 34} r={21} h={2 + b * 9} /></g>; })}
  <R x={x} y={y} w={w} h={13} c={C.wood} />{[x + 26, x + w - 26].map((k) => <Ln key={k} p={[[k, y + 13], [k, y + 46]]} w={2} o={0.8} />)}</g>; };

/** SHOP, inside. Back wall z = 430 with the street door in it at x -640 (`door` 0..1 opens it, `bell` 0..1 rings the bell over it).
 *  The counter runs away from us in the middle (x -105..105, z -48..336, top y -246): people stand left and right of it at x -215 / 215, z 40.
 *  top = things on the counter (drawn at z 40, foot at y -246) · onWall = this story's own things on the wall · back = people behind · children = people in front.
 *  `wall` is the wall colour, `stock` what the shelves hold. Look at y -330 to -600; lower than z -900 the top edge of the wall shows. */
export const Shop: React.FC<{ frame: number; children?: React.ReactNode; top?: React.ReactNode; onWall?: React.ReactNode; back?: React.ReactNode; counter?: boolean; onCounter?: boolean; door?: number; bell?: number; wall?: string; stock?: StockKind; rug?: string }> = ({ frame, children, top, onWall, back, counter = true, onCounter = true, door = 0, bell = 0, wall = '#5E8F84', stock = 'boxes', rug = '#A8543A' }) => <g>
  <At z={430}><R x={-1500} y={-2300} w={3000} h={2300} c={wall} seed={3} /><Stains x={-1000} y={-1150} w={2100} h={800} c={wall} seed={6} n={18} /><Worn x={860} y={-1130} rx={100} ry={60} seed={7} wall={wall} /><Crack x={260} y={-1160} h={200} seed={3} />
    <R x={-1500} y={-330} w={3000} h={330} c="#8A5530" seed={5} />{Array.from({ length: 24 }, (_, i) => <R key={i} x={-1440 + i * 122} y={-306} w={104} h={280} c={i % 2 ? '#94603A' : '#7E4C2A'} lw={0.6} />)}<R x={-1500} y={-344} w={3000} h={18} c={lite(C.wood, 0.2)} />
    {[[-1250, -460, 420], [-1250, -620, 420], [-460, -460, 480], [-460, -610, 480], [-460, -760, 480], [120, -460, 480], [120, -610, 480], [700, -460, 480], [700, -610, 480], [700, -760, 480]].map(([x, y, w], i) => <Stock key={i} kind={stock} x={x} y={y} w={w} frame={frame} seed={i + 2} />)}
    {onWall ?? <><WallClock x={250} y={-830} k={0} frame={frame} s={1.2} h={10.15} /><Paper x={390} y={-890} w={92} h={120} r={-2} /><Paper x={500} y={-870} w={62} h={80} r={3} /></>}</At>
  {/* the door to the street */}
  <At z={428}><R x={-776} y={-600} w={272} h={600} c={C.woodD} /><R x={-756} y={-580} w={232} h={580} c="#F0CB82" /><R x={-756} y={-470} w={90} h={360} c="#C2683C" lw={0.5} o={0.75} /><R x={-650} y={-420} w={126} h={310} c="#D9A35A" lw={0.5} o={0.8} /><Sh w={0} p={[[-756, -110], [-524, -110], [-524, 0], [-756, 0]]} c="#C49358" />
    {(() => { const w = lerp(232, 54, clamp(door)), x = -756, k = clamp(door) * 26; return <g><Sh p={[[x, -580], [x + w, -580 - k], [x + w, k], [x, 0]]} c={C.rust} w={1.1} /><Sh p={[[x + w * 0.16, -540], [x + w * 0.84, -540 - k * 0.7], [x + w * 0.84, -250 + k * 0.2], [x + w * 0.16, -250]]} c="#F4D898" w={0.8} /><Ln p={[[x + w * 0.5, -540], [x + w * 0.5, -250]]} w={2} o={0.8} a={1} b={1} /><Sh p={[[x + w * 0.16, -190], [x + w * 0.84, -190], [x + w * 0.84, -50], [x + w * 0.16, -50]]} c={dark(C.rust, 0.18)} w={0.7} /><circle cx={x + w * 0.9} cy={-270} r={8} fill="#D9A136" stroke={INK} strokeWidth={2} /></g>; })()}
    <g transform={`translate(-560,-618) rotate(${Math.sin(frame * 1.1) * 26 * bell})`}><Ln p={[[0, -22], [8, -8], [0, 2]]} w={2} o={1} a={1} b={1} /><Sh round p={[[-20, 32], [-13, 8], [0, 0], [13, 8], [20, 32], [0, 35]]} c="#D9A136" w={1.1} /><circle cy={38} r={5} fill="#6E4A2A" /></g></At>
  {door > 0.05 && <Glow x={-640} y={-300} z={420} r={420} o={0.5 * door} color="#FFD890" />}
  <Q3 p={[[-1200, 0, 430], [1200, 0, 430], [1200, 0, -700], [-1200, 0, -700]]} c="#8E6242" /><L3 l={[-700, -500, -300, -100, 100, 300, 500, 700].map((x) => [[x, 0, 430], [x, 0, -600]] as any)} o={0.35} /><Q3 w={0.6} p={[[-420, 0, 320], [420, 0, 320], [470, 0, -120], [-470, 0, -120]]} c={dark(rug, 0.25)} /><Q3 w={0.5} p={[[-380, 0, 296], [380, 0, 296], [425, 0, -92], [-425, 0, -92]]} c={rug} />
  <Glow x={0} y={-800} z={200} r={560} o={0.3} />
  {back}
  {counter && <><Q3 p={[[-105, -240, 330], [105, -240, 330], [105, 0, 330], [-105, 0, 330]]} c="#6A3E26" /><Q3 p={[[-112, -246, -48], [112, -246, -48], [112, -246, 336], [-112, -246, 336]]} c="#B77A48" /><L3 l={[[[-40, -246, -44], [-40, -246, 330]], [[36, -246, -44], [36, -246, 330]]]} o={0.3} />
    {onCounter && <At z={250}><CashBox x={-50} y={-246} s={0.95} /><Paper x={26} y={-318} w={52} h={70} lines={4} /></At>}
    <At z={40}>{top}</At>
    <At z={-48}><R x={-112} y={-246} w={224} h={24} c="#9A633A" /><R x={-104} y={-222} w={208} h={222} c="#7A4A2E" />{[-92, 6].map((q) => <g key={q}><R x={q} y={-200} w={86} h={78} c="#8F5A33" lw={0.7} /><circle cx={q + 43} cy={-160} r={6} fill="#D9A136" className="ls" stroke={INK} strokeWidth={1.6} /><R x={q} y={-108} w={86} h={84} c="#8F5A33" lw={0.7} /></g>)}</At></>}
  {children}
  <At z={150}><Lamp x={-20} y={-1060} len={170} swing={Math.sin(frame / 22) * 3} c={C.mustard} /></At><Glow x={-20} y={-840} z={150} r={260} o={0.5} />
</g>;

/** SHOP FRONT, the street outside. Window x -430..70, door x 130..330 (`door` 0..1), house wall at z 420; people walk at z 0..250.
 *  sign = the words on the board, stock = what is in the window, hang = a small thing on the bracket at the left (a clock, a boot, a key) */
export const ShopFront: React.FC<{ frame: number; children?: React.ReactNode; door?: number; sign?: string; stock?: StockKind; wall?: string; board?: string; hang?: React.ReactNode; pole?: boolean; mood?: 'day' | 'dawn' | 'dusk' | 'night' }> = ({ frame, children, door = 0, sign = 'General Store', stock = 'boxes', wall = '#4F8078', board = '#8C2F24', hang, pole = true, mood = 'day' }) => <g><Sky mood={mood} />
  <At x={1500} z={1500} s={1.15}><Tree frame={frame} /></At>{mood !== 'night' && <Birds frame={frame} x={700} y={150} s={0.7} sp={1.3} n={4} />}<Ground c={mood === 'day' || mood === 'dawn' ? '#C49A62' : '#B07E50'} />
  <At z={1100}><House x={1000} w={900} c={mix('#C46A3C', '#E2B56E', 0.3)} frame={frame} seed={3} wins={[0.25, 0.7]} balcony={0.3} cloth /></At>
  <At z={420}><House x={-1600} w={960} c="#C46239" frame={frame} seed={7} wins={[0.3, 0.72]} balcony={0.6} cloth /><House x={-640} w={1080} c={wall} frame={frame} seed={12} wins={[0.2, 0.55, 0.88]} balcony={0.55} /><House x={440} w={520} c="#CB9348" frame={frame} seed={9} wins={[0.5]} balcony={0.5} cloth />
    <R x={-470} y={-690} w={850} h={690} c="#6E3E2A" /><R x={-430} y={-640} w={500} h={510} c="#E2A853" lw={1.1} /><Stains x={-420} y={-510} w={480} h={200} c="#D99A4E" seed={5} o={0.25} />
    {[-485, -318, -150].map((y, i) => <Stock key={y} kind={stock} x={-424} y={y} w={484} frame={frame} seed={22 + i * 9} />)}
    <Sh w={0} p={[[-420, -240], [-300, -520], [-230, -520], [-350, -132], [-420, -132]]} c="#FFF6DC" o={0.2} /><R x={-444} y={-132} w={528} h={22} c={lite(C.wood, 0.2)} /><R x={-430} y={-104} w={500} h={104} c="#7E4C2A" /><Lines l={[0, 1, 2, 3].map((i) => [[-330 + i * 100, -100], [-330 + i * 100, -6]] as [V, V])} o={0.5} />
    <R x={128} y={-640} w={204} h={118} c="#E2A853" /><Ln p={[[230, -640], [230, -522]]} w={2} o={0.8} a={1} b={1} /><R x={120} y={-500} w={220} h={500} c="#2E1C18" />{(() => { const w = lerp(204, 60, door); return <g><R x={128} y={-492} w={204} h={492} c="#E2A853" lw={0.6} /><R x={128} y={-492} w={w} h={492} c={C.rust} lw={1.1} /><R x={128 + w * 0.15} y={-456} w={w * 0.7} h={240} c="#F2CF8C" /><Ln p={[[128 + w * 0.5, -456], [128 + w * 0.5, -216]]} w={2} o={0.8} a={1} b={1} /><R x={128 + w * 0.15} y={-180} w={w * 0.7} h={140} c={dark(C.rust, 0.18)} lw={0.7} /><circle cx={128 + w * 0.92} cy={-236} r={8} fill="#D9A136" stroke={INK} strokeWidth={2} /></g>; })()}</At>
  <At z={414}><Sign x={-440} y={-862} w={780} h={134} c={board} text={sign} size={sign.length > 14 ? 1330 / sign.length : 100} /></At><At z={340}><Awning x={-180} y={-712} w={540} d={74} c1={C.tealD} c2={C.cream} frame={frame} n={11} /></At>
  {hang && <At x={-560} z={400} y={-600}><Ln p={[[0, 0], [40, -4], [80, 0]]} w={3} o={1} a={1} b={1} />{hang}</At>}
  <At z={370}><Plant x={-520} y={0} s={1.25} frame={frame} seed={5} /><Crate x={440} y={0} /><Plant x={560} y={0} s={1.1} frame={frame} seed={8} pot={C.teal} /></At>
  {children}<Leaves frame={frame} />{pole && <At x={900} z={60}><Pole /></At>}</g>;
