// The places. Each set is drawn in depth, so any camera inside it shows overlap and parallax.
// Slots: inside / mid = people behind the counter, children = people in front of it. The order of drawing is far to near.
import React from 'react';
import { clamp, lerp, mix, noise, rnd } from './core';
import { V } from './ink';
import { Crack, Hatch, L3, Lines, Ln, Q3, R, Sh, Stains, Wire, Worn, dark, lite, setInk } from './draw';
import { Awning, Balcony, Bench, Birds, Box, Can, Crate, Glass, Jar, Kettle, Lamp, Leaves, Paper, Pipe, Plant, Pole, Pot, Shutter, Stove, Tree, Window } from './props';
import { TITLE } from './fonts';
import { C, INK } from './palette';
import { Air, At, Glow, useStage } from './stage';

/** a thin sheet of light air behind the people lifts them off the set */
const AIR = { day: '#F3EEDF', dawn: '#FCEEDD', dusk: '#8F86A6', night: '#2E4766' } as const;
export type SetProps = { frame: number; children?: React.ReactNode; inside?: React.ReactNode; mood?: 'day' | 'dawn' | 'dusk' | 'night' };
const SKY = { day: ['#9CC0BC', '#F6E7C4'], dawn: ['#E8A987', '#FCE9C6'], dusk: ['#5F5876', '#E7A56A'], night: ['#16303C', '#35565C'] } as const;
export const Sky: React.FC<{ mood?: keyof typeof SKY; y?: number }> = ({ mood = 'day', y = 0.6 }) => { const { W, H } = useStage(), c = SKY[mood], id = 'sk' + mood; return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset={y} stopColor={c[1]} /></linearGradient></defs><rect width={W} height={H} fill={`url(#${id})`} /></>; };

/** a board with things on it; the same seed is always the same shelf */
export const Shelf: React.FC<{ x: number; y: number; w: number; seed?: number; c?: string; tone?: (c: string) => string }> = ({ x, y, w, seed = 1, c = C.wood, tone = (q) => q }) => {
  const out: React.ReactNode[] = []; let q = x + 22, i = 0;
  while (q < x + w - 24 && i < 60) { const r = rnd(seed * 3.1 + i * 1.7), col = tone(['#B5682E', '#7C4A2A', '#C98F45', '#8C8248', '#A93A28', '#D8B27C'][Math.floor(rnd(seed + i * 5.3) * 6)]);
    if (r < 0.56) { out.push(<Jar key={i} x={q} y={y} c={col} h={50 + rnd(seed + i) * 26} seed={seed + i} lid={tone(i % 3 ? '#A93A28' : '#4F8078')} />); q += 50; }
    else if (r < 0.82) { const bw = 32 + rnd(i + seed) * 16; out.push(<Box key={i} x={q + 2} y={y} w={bw} h={44 + rnd(seed + i * 2) * 30} c={tone(i % 2 ? C.mustard : C.teal)} c2={tone(i % 2 ? C.rust : C.cream)} seed={i} />); q += bw + 10; }
    else if (r < 0.92) { out.push(<g key={i}>{[0, 1, 2].map((k) => <Glass key={k} x={q + 4} y={y - k * 13} fill={0.02} s={0.9} />)}</g>); q += 44; } else q += 34;
    i++; }
  return <g><Sh w={0} p={[[x, y + 10], [x + w, y + 10], [x + w - 12, y + 34], [x + 12, y + 34]]} c={INK} o={0.25} />{out}<R x={x} y={y} w={w} h={13} c={c} />{[x + 26, x + w - 26].map((k) => <Ln key={k} p={[[k, y + 13], [k + (k < x + w / 2 ? 0 : 0), y + 46]]} w={2} o={0.8} />)}</g>;
};
export const Sign: React.FC<{ x: number; y: number; w: number; h: number; c?: string; ink?: string; text: string; sub?: string; size?: number; on?: number }> = ({ x, y, w, h, c = C.rust, ink = '#F6E3B4', text, sub, size = 74, on = 0 }) => <g>
  <Sh w={0} p={[[x + 6, y + h], [x + w + 8, y + h], [x + w + 8, y + h + 14], [x + 10, y + h + 14]]} c={INK} o={0.35} /><R x={x} y={y} w={w} h={h} c={dark(C.wood, 0.2)} /><R x={x + 9} y={y + 9} w={w - 18} h={h - 18} c={mix(c, '#FFC25A', on * 0.12)} lw={0.6} />
  <Hatch x={x + 14} y={y + 12} w={w - 40} h={13} o={0.18} gap={16} />
  <text className="sh" x={x + w / 2 + 3} y={y + h / 2 + size * (sub ? 0.2 : 0.35) + 3} textAnchor="middle" fontFamily={TITLE} fontSize={size} fill={dark(c, 0.6)}>{text}</text>
  <text x={x + w / 2} y={y + h / 2 + size * (sub ? 0.2 : 0.35)} textAnchor="middle" fontFamily={TITLE} fontSize={size} fill={ink}>{text}</text>
  {sub && <text x={x + w / 2} y={y + h - 20} textAnchor="middle" fontFamily={TITLE} fontSize={size * 0.36} fill={mix(ink, c, 0.15)} letterSpacing={3}>{sub}</text>}</g>;

/** road: paving that runs to the horizon, puddles of shade, straw and leaves */
export const Ground: React.FC<{ c?: string; x0?: number; x1?: number; z1?: number; seed?: number }> = ({ c = '#C08E55', x0 = -2600, x1 = 2600, z1 = 3400, seed = 1 }) => {
  const s = useStage(), z0 = s.cam.z + 90; const rows: number[] = []; for (let z = Math.ceil(z0 / 150) * 150; z < Math.min(z1, 2400); z += 150) rows.push(z);
  const l: [[number, number, number], [number, number, number]][] = [];
  rows.forEach((z, r) => { l.push([[x0 * 0.6, 0, z], [x1 * 0.6, 0, z]]); for (let i = -9; i < 10; i++) { const x = i * 190 + (r % 2) * 95; l.push([[x, 0, z], [x, 0, z + 150]]); } });
  return <g><Q3 p={[[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]]} c={c} w={0} /><L3 l={l} o={0.3} w={0.45} c={dark(c, 0.75)} />
    {Array.from({ length: 26 }, (_, i) => { const x = (rnd(seed + i) - 0.5) * 2600, z = -500 + rnd(seed + i * 2.2) * 1700; return <Q3 key={i} w={0} o={0.17} seed={i} p={[[x, 0, z], [x + 90 + rnd(i) * 150, 0, z + 16], [x + 70 + rnd(i) * 130, 0, z + 90], [x - 40, 0, z + 74]]} c={i % 2 ? dark(c, 0.6) : lite(c, 0.7)} />; })}
    {Array.from({ length: 22 }, (_, i) => { const x = (rnd(seed + i * 3) - 0.5) * 2400, z = -450 + rnd(seed + i * 5.2) * 900; return z - s.cam.z < 80 ? null : <At key={i} x={x} z={z}><Sh w={0.5} p={[[-9, 0], [0, -5], [10, 0], [0, 4]]} c={i % 3 ? '#8E7A35' : '#A9502F'} amp={0} /></At>; })}</g>;
};

/** the front of a house: plaster, worn patches, windows, a balcony. Stands on y = 0, x is the left edge. */
export const House: React.FC<{ x: number; w: number; h?: number; c: string; frame: number; seed?: number; y0?: number; lit?: boolean; roof?: boolean; balcony?: number; wins?: number[]; cloth?: boolean }> = ({ x, w, h = 1560, c, frame, seed = 1, y0 = 0, lit, roof = true, balcony, wins = [], cloth }) => <g>
  <R x={x} y={-h} w={w} h={h + y0} c={c} seed={seed} /><Stains x={x + 30} y={-h + 40} w={w - 60} h={h - 60} c={c} seed={seed} n={12} />
  <Worn x={x + w * 0.16} y={-h * 0.56} rx={w * 0.1} ry={62} seed={seed} wall={c} /><Worn x={x + w * 0.86} y={-h * 0.82} rx={w * 0.08} ry={78} seed={seed + 4} wall={c} />
  <Crack x={x + w * 0.42} y={-h + 60} h={190} seed={seed} /><Crack x={x + w * 0.72} y={-h * 0.62} h={150} seed={seed + 2} />
  {roof && <><R x={x - 26} y={-h - 26} w={w + 52} h={34} c={dark(c, 0.3)} /><Hatch x={x} y={-h + 10} w={w} h={34} gap={15} o={0.35} /></>}
  <Hatch x={x + w - 60} y={-h + 60} w={56} h={260} gap={9} o={0.22} />
  {wins.map((q, i) => <Window key={i} x={x + w * q} y={-930} w={124} h={176} frame={i % 2 ? C.wood : C.tealD} open={(i + seed) % 2 === 0} lit={lit || (i + seed) % 3 === 0} bars={(i + seed) % 3 === 1} curtain={(i + seed) % 2 ? C.rust : C.cream} shutterC={seed % 2 ? C.teal : '#8A4A2E'} />)}
  {balcony !== undefined && <Balcony x={x + w * balcony} y={-890} w={Math.min(380, w * 0.55)} frame={frame} cloth={cloth} plants={!cloth} />}</g>;

/** far roofs and the tree at the end of the lane, already lost in the haze */
const Far: React.FC<{ frame: number; mood: string; x?: number }> = ({ frame, mood, x = 0 }) => { const hz = mood === 'night' ? '#2C4A52' : mood === 'dusk' ? '#B98A7C' : '#DCCDAA', t = (c: string, k: number) => mix(c, hz, k); return <g>
  {[[5200, 0.8, 300, 9], [3600, 0.6, 340, 8]].map(([z, k, w, n], r) => <At key={r} x={x} z={z}>{Array.from({ length: n }, (_, i) => { const ww = w * 1.5 + rnd(i + r * 9) * 260, q = (i - n / 2) * w * 1.72, h = 1150 + rnd(i * 3 + r) * 900, c = t(['#4F8078', '#C46A3C', '#C98F45', '#8A6A4A'][Math.floor(rnd(i * 2 + r * 5) * 4)], k); return <g key={i}><R x={q} y={-h} w={ww} h={h} c={c} lw={0.6} /><R x={q - 20} y={-h - 26} w={ww + 40} h={34} c={dark(c, 0.14)} lw={0.6} />{i % 2 ? <R x={q + ww * 0.5} y={-h - 150} w={130} h={126} c={dark(c, 0.1)} lw={0.6} /> : <Ln p={[[q + ww * 0.3, -h - 20], [q + ww * 0.3, -h - 210]]} w={0.8} o={0.4} />}
    {Array.from({ length: 8 }, (_, m) => <R key={m} x={q + 60 + (m % 2) * ww * 0.45} y={-h + 110 + Math.floor(m / 2) * 270} w={120} h={160} c={m % 3 ? dark(c, 0.26) : lite(c, 0.5)} lw={0.5} />)}</g>; })}</At>)}</g>; };

/** STREET: tea stall on the left (x -860..-100), the corner shop on the right (x 40..760), a lane beyond it. Walls at z = 420. */
export const Street: React.FC<SetProps & { soft?: number; stall?: string; shutter?: number; sign?: string; poster?: boolean; stallOpen?: boolean; shopLit?: number; inShop?: React.ReactNode; front?: boolean }> = ({ stall = 'Banyan Tea Stall', frame, mood = 'day', children, inside, inShop, shutter = 0, sign, soft = 0, poster = true, stallOpen = true, shopLit = 0, front = true }) => {
  const lit = mood === 'night' || mood === 'dusk', Z = 420, swing = Math.sin(frame / 24) * 2.2;
  return <g>
    <g style={soft ? { filter: `blur(${soft}px)` } : undefined}><Sky mood={mood} /><Far frame={frame} mood={mood} x={1400} />
    <At x={1750} z={1500} s={1.15}><Tree frame={frame} c={mood === 'dawn' ? '#8A8038' : '#77783A'} /></At>
    <Birds frame={frame} x={620} y={170} s={0.7} sp={1.4} n={4} />
    <Ground c={mood === 'dusk' ? '#94766A' : '#C2A680'} />
    {/* the lane on the right */}
    <Q3 p={[[860, 0, Z], [860, -1560, Z], [860, -1560, 1900], [860, 0, 1900]]} c={dark('#C98F45', 0.38)} /><L3 l={[[[860, -430, Z], [860, -430, 1900]], [[860, -700, Z], [860, -700, 1900]]]} o={0.5} />
    {[640, 1050, 1450].map((z) => <Q3 key={z} p={[[859, -520, z], [859, -760, z], [859, -760, z + 170], [859, -520, z + 170]]} c={'#4A3430'} />)}
    <At z={1100}><House x={1500} w={900} c={mix('#4F8078', '#DCCDAA', 0.25)} frame={frame} seed={3} wins={[0.2, 0.7]} balcony={0.2} cloth /></At>
    <At z={Z}><House x={-1980} w={940} c="#4F8078" frame={frame} seed={7} wins={[0.3, 0.72]} balcony={0.72} cloth lit={lit} />
      <House x={-1040} w={1000} c="#C2683C" frame={frame} seed={4} wins={[0.24, 0.62]} balcony={0.24} lit={lit} /><House x={-40} w={900} c="#CB9348" frame={frame} seed={9} wins={[0.28, 0.72]} balcony={0.72} cloth lit={lit} />
      <Pipe x={-52} y={0} h={1540} />
      {/* tea stall */}
      <R x={-860} y={-650} w={760} h={650} c="#5B3A2C" /><Sh w={0} p={[[-860, -650], [-100, -650], [-100, -520], [-860, -480]]} c={INK} o={0.4} /><Shelf x={-840} y={-470} w={420} seed={5} c={dark(C.wood, 0.2)} tone={(c) => dark(c, 0.25)} /><Shelf x={-840} y={-340} w={420} seed={3} c={dark(C.wood, 0.2)} tone={(c) => dark(c, 0.25)} /><Shelf x={-400} y={-400} w={280} seed={8} c={dark(C.wood, 0.2)} tone={(c) => dark(c, 0.25)} /></At>
    <Glow x={-480} y={-380} z={Z} r={420} o={stallOpen ? 0.42 : 0.1} color="#FFB95A" />
    <At z={Z - 6}><g transform="translate(-480,0)">{inside}</g>
      <g><R x={-880} y={-216} w={800} h={216} c={C.wood} />{Array.from({ length: 9 }, (_, i) => <R key={i} x={-876 + i * 88} y={-204} w={84} h={200} c={i % 2 ? '#8F5A33' : '#9A633A'} lw={0.55} />)}<R x={-900} y={-232} w={840} h={22} c={lite(C.wood, 0.18)} />
        <Pot x={-760} y={-232} w={100} h={62} frame={frame} steam /><Kettle x={-610} y={-232} s={0.78} frame={frame} steam />{[-500, -466, -432].map((q) => <Glass key={q} x={q} y={-232} s={0.82} />)}{[0, 1, 2, 3].map((i) => <Jar key={i} x={-350 + i * 52} y={-232} h={64} c={['#C98F45', '#8C4A2A', '#D8B27C', '#B5682E'][i]} seed={i + 4} />)}</g></At>
    <At z={Z - 40}><Lamp x={-480} y={-780} len={110} swing={swing} /></At><Glow x={-480} y={-620} z={Z - 40} r={150} o={0.55} />
    <At z={Z - 30}><Sign x={-790} y={-868} w={620} h={118} c={C.tealD} text={stall} size={70} /></At>
    <At z={Z - 90}><Awning x={-480} y={-744} w={830} d={98} c1={C.mustard} c2={C.cream} frame={frame} n={12} /></At>
    {/* the corner shop */}
    <At z={Z}><R x={26} y={-656} w={748} h={656} c={dark(C.wood, 0.25)} />{shutter > 0 || shopLit > 0 ? <g><R x={46} y={-638} w={708} h={638} c={mix('#4A2E26', '#D99A4E', 0.35 + shopLit * 0.45)} /><Stains x={60} y={-620} w={680} h={400} c="#D99A4E" seed={5} o={0.2} />
      <Shelf x={62} y={-500} w={250} seed={14} tone={(c) => mix(c, '#F2B45C', 0.15)} /><Shelf x={500} y={-500} w={240} seed={19} tone={(c) => mix(c, '#F2B45C', 0.15)} /><Shelf x={62} y={-370} w={330} seed={12} tone={(c) => mix(c, '#F2B45C', 0.15)} /><Shelf x={420} y={-370} w={320} seed={17} tone={(c) => mix(c, '#F2B45C', 0.15)} /></g> : null}</At>
    {(shutter > 0 || shopLit > 0) && <><Glow x={400} y={-330} z={Z} r={430} o={0.55 * Math.max(shopLit, shutter)} color="#FFC266" /><At z={Z - 2}><g transform="translate(400,0)">{inShop}</g><g><R x={70} y={-222} w={660} h={222} c="#4F8078" /><Lines l={[0, 1, 2, 3, 4].map((i) => [[190 + i * 110, -206], [190 + i * 110, -8]] as [V, V])} o={0.5} /><R x={54} y={-238} w={692} h={22} c={lite(C.wood, 0.25)} /><Kettle x={150} y={-238} s={0.76} c="#C98F45" frame={frame} steam />{[250, 284, 318].map((q) => <Glass key={q} x={q} y={-238} s={0.82} />)}<Plant x={690} y={-238} s={0.62} frame={frame} seed={3} />{[560, 612].map((q, i) => <Jar key={q} x={q} y={-238} c={i ? '#C98F45' : '#8C4A2A'} seed={i} />)}</g></At></>}
    <At z={Z - 4}><Shutter x={46} y={0} w={708} h={638} open={shutter} />{poster && shutter < 0.05 && <Paper x={318} y={-500} w={150} h={176} lines={0} r={-2}><text x={75} y={78} textAnchor="middle" fontFamily={TITLE} fontSize={62} fill="#A93A28">TO</text><text x={75} y={138} textAnchor="middle" fontFamily={TITLE} fontSize={62} fill="#A93A28">LET</text></Paper>}
      {sign ? <Sign x={70} y={-836} w={660} h={156} c="#A93A28" text={sign} size={96} on={shopLit} /> : <g><R x={80} y={-806} w={640} h={112} c={dark('#B89A66', 0.2)} /><Stains x={90} y={-796} w={600} h={90} c="#B89A66" seed={2} n={6} /><Hatch x={100} y={-796} w={560} h={20} o={0.2} /></g>}</At>
    {shopLit > 0 && <At z={Z - 70}>{Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = 60 + u * 680, y = -688 + Math.sin(u * Math.PI * 3) ** 2 * 12; return <Sh key={i} p={[[x - 17, y], [x + 17, y], [x + noise(frame / 20 + i, 1) * 5, y + 32]]} c={[C.mustard, C.teal, C.cream, C.rust][i % 4]} />; })}</At>}
    {/* clutter along the wall */}
    <At z={Z - 60}><Plant x={-20} y={0} s={1.15} frame={frame} seed={5} /><Crate x={842} y={0} bottles /><Paper x={-88} y={-420} w={64} h={84} r={3} /><Paper x={-1010} y={-470} w={92} h={120} r={-3} head="NOTICE" /></At>
    <At z={Z - 130}><Bench x={-560} w={330} /></At>
    </g>
    <Air color={AIR[mood]} o={inShop ? 0.05 : 0.13} />
    {children}
    <Leaves frame={frame} />
    {front && <><At x={1080} z={60}><Pole /></At><At z={60}><Wire a={[1090, -1100]} b={[-300, -1010]} sag={90} swing={noise(frame / 50, 2) * 8} /><Wire a={[1090, -1180]} b={[-1500, -1120]} sag={130} swing={noise(frame / 44, 5) * 8} /><Wire a={[1090, -1060]} b={[300, -860]} sag={60} /></At></>}
  </g>;
};

type Item = { t: 'win' | 'door' | 'balc' | 'awn' | 'worn' | 'paper' | 'pipe' | 'box'; z: number; y?: number; w?: number; h?: number; c?: string };
const Side: React.FC<{ x: number; z0: number; z1: number; h: number; c: string; items: Item[]; frame: number; seed?: number }> = ({ x, z0, z1, h, c, items, frame, seed = 1 }) => {
  const d = x < 0 ? 1 : -1, base = x < 0 ? dark(c, 0.06) : dark(c, 0.24);
  return <g><Q3 p={[[x, 0, z0], [x, -h, z0], [x, -h, z1], [x, 0, z1]]} c={base} /><Q3 w={0} p={[[x, 0, z0], [x, -170, z0], [x, -170, z1], [x, 0, z1]]} c={dark(base, 0.25)} o={0.7} /><L3 l={[[[x, -170, z0], [x, -170, z1]], [[x, -h + 40, z0], [x, -h + 40, z1]], [[x, -620, z0], [x, -620, z1]]]} o={0.5} />
    <Q3 p={[[x, -h, z0], [x + d * 60, -h - 10, z0], [x + d * 60, -h - 10, z1], [x, -h, z1]]} c={dark(base, 0.4)} />
    {Array.from({ length: 7 }, (_, i) => { const z = lerp(z0 + 60, z1 - 200, rnd(seed + i)), y = -200 - rnd(seed + i * 3) * (h - 420); return <Q3 key={'s' + i} w={0} seed={i} o={0.2} p={[[x, y, z], [x, y - 90, z + 40], [x, y - 60, z + 170], [x, y + 40, z + 130]]} c={i % 2 ? dark(base, 0.7) : lite(base, 0.8)} />; })}
    {items.slice().sort((a, b) => b.z - a.z).map((it, i) => { const w = it.w ?? 170, y = it.y ?? -700, ih = it.h ?? 220, X = x + d * 1; const q = (z: number, yy: number, o = 0): [number, number, number] => [X + d * o, yy, z];
      if (it.t === 'win') return <g key={i}><Q3 p={[q(it.z - 14, y + 12), q(it.z - 14, y - ih - 12), q(it.z + w + 14, y - ih - 12), q(it.z + w + 14, y + 12)]} c={it.c || C.wood} /><Q3 p={[q(it.z, y), q(it.z, y - ih), q(it.z + w, y - ih), q(it.z + w, y)]} c={i % 3 ? '#4E332C' : '#E8B056'} /><L3 w={1.2} o={0.9} l={[[q(it.z + w / 2, y), q(it.z + w / 2, y - ih)], [q(it.z, y - ih * 0.5), q(it.z + w, y - ih * 0.5)]]} /><Q3 p={[q(it.z - 8, y + 4), q(it.z - 8, y - ih), q(it.z - 60, y - ih, 66), q(it.z - 60, y + 4, 66)]} c={C.teal} /><Q3 p={[q(it.z - 20, y + 14), q(it.z - 20, y + 14, 34), q(it.z + w + 20, y + 14, 34), q(it.z + w + 20, y + 14)]} c={lite(C.wood, 0.2)} /></g>;
      if (it.t === 'door') return <g key={i}><Q3 p={[q(it.z - 14, 0), q(it.z - 14, -ih - 14), q(it.z + w + 14, -ih - 14), q(it.z + w + 14, 0)]} c={C.woodD} /><Q3 p={[q(it.z, 0), q(it.z, -ih), q(it.z + w, -ih), q(it.z + w, 0)]} c={it.c || C.tealD} /><L3 o={0.7} w={0.8} l={[[q(it.z + w / 2, 0), q(it.z + w / 2, -ih)], [q(it.z + 10, -ih * 0.5), q(it.z + w - 10, -ih * 0.5)]]} /></g>;
      if (it.t === 'awn') return <g key={i}>{Array.from({ length: 6 }, (_, k) => <Q3 key={k} p={[q(it.z + (k * w) / 6, y), q(it.z + ((k + 1) * w) / 6, y), q(it.z + ((k + 1) * w) / 6, y + 86, 150), q(it.z + (k * w) / 6, y + 86, 150)]} c={k % 2 ? it.c || C.mustard : C.cream} />)}</g>;
      if (it.t === 'paper') return <g key={i}>{[0, 1, 2].map((k) => { const a = it.z + k * 74, yy = y - (k % 2) * 26, hh = 96 + (k % 2) * 24; return <g key={k}><Q3 seed={k} w={0.5} p={[q(a, yy), q(a, yy - hh), q(a + 62, yy - hh + 4), q(a + 62, yy + 3)]} c={[C.cream, '#D9B25A', '#E0C79A'][k]} /><L3 w={0.5} o={0.5} l={[0.3, 0.45, 0.6, 0.75].map((u) => [q(a + 10, yy - hh * (1 - u)), q(a + 50, yy - hh * (1 - u))] as any)} /></g>; })}</g>;
      if (it.t === 'pipe') return <g key={i}><Q3 p={[q(it.z, 0, 14), q(it.z, -h + 20, 14), q(it.z + 22, -h + 20, 14), q(it.z + 22, 0, 14)]} c="#8A7F6C" /><L3 w={1} o={0.7} l={[0.3, 0.6, 0.85].map((u) => [q(it.z - 4, -h * u, 16), q(it.z + 26, -h * u, 16)] as any)} /></g>;
      if (it.t === 'box') return <g key={i}><Q3 p={[q(it.z, y, 70), q(it.z, y - 90, 70), q(it.z + 130, y - 90, 70), q(it.z + 130, y, 70)]} c="#C9B48A" /><Q3 p={[q(it.z, y), q(it.z, y - 90), q(it.z, y - 90, 70), q(it.z, y, 70)]} c="#9A8660" /><L3 w={0.7} o={0.7} l={[0.2, 0.4, 0.6, 0.8].map((u) => [q(it.z + 10, y - 90 * u, 71), q(it.z + 120, y - 90 * u, 71)] as any)} /></g>;
      if (it.t === 'worn') return <g key={i}>{Array.from({ length: 12 }, (_, k) => { const r = Math.floor(k / 3), zz = it.z + (k % 3) * 56 + (r % 2) * 26, yy = y - r * 27; return <Q3 key={k} seed={k} p={[q(zz, yy), q(zz, yy - 22), q(zz + 50, yy - 22), q(zz + 50, yy)]} c={mix(C.brick, base, 0.15 + rnd(k) * 0.3)} w={0.5} />; })}</g>;
      return <g key={i}><Q3 p={[q(it.z, y), q(it.z, y, 110), q(it.z + w, y, 110), q(it.z + w, y)]} c={dark(C.wood, 0.2)} /><Q3 p={[q(it.z, y + 16, 110), q(it.z, y, 110), q(it.z + w, y, 110), q(it.z + w, y + 16, 110)]} c={C.wood} /><Q3 p={[q(it.z, y), q(it.z, y + 16), q(it.z, y + 16, 110), q(it.z, y, 110)]} c={dark(C.wood, 0.1)} />
        {[C.rust, C.cream, C.teal].map((k, j) => { const a = it.z + 24 + (j * w) / 3.2, s = noise(frame / 28 + j, i) * 8; return <Q3 key={j} p={[q(a, y - 96, 112), q(a + 56, y - 96, 112), q(a + 56 + s, y - 6, 116 + s), q(a + s, y - 14, 116 + s)]} c={k} />; })}
        <L3 w={1.3} o={0.9} l={[...Array.from({ length: 9 }, (_, k) => [q(it.z + (k * w) / 8, y, 110), q(it.z + (k * w) / 8, y - 98, 110)] as any), [q(it.z, y - 98, 110), q(it.z + w, y - 98, 110)], [q(it.z, y - 98), q(it.z, y - 98, 110)], ...[0.3, 0.65].map((u) => [q(it.z, y, 110 * u), q(it.z, y - 98, 110 * u)] as any)]} /></g>; })}</g>;
};
/** ALLEY: a lane that runs away from us between two rows of houses, a banyan at its end */
export const Alley: React.FC<SetProps & { soft?: number; front?: boolean }> = ({ frame, mood = 'day', children, soft = 0, front = true }) => <g>
  <g style={soft ? { filter: `blur(${soft}px)` } : undefined}><Sky mood={mood} /><Far frame={frame} mood={mood} /><Birds frame={frame} x={300} y={150} s={0.6} sp={1.2} n={4} />
  <Ground seed={4} c={mood === 'dusk' ? '#94766A' : '#BEA27E'} />
  <At x={-560} z={2500} s={1}><House x={-380} w={900} c={mix('#C46A3C', '#DCCDAA', 0.35)} frame={frame} seed={6} wins={[0.3, 0.7]} balcony={0.5} cloth />
    {/* the end of the lane is lived in: small shops, doors, papers, a brick patch */}
    <Worn x={-250} y={-560} rx={96} ry={120} seed={12} wall="#CB7C48" /><Worn x={440} y={-640} rx={70} ry={110} seed={15} wall="#CB7C48" />
    {[[-330, 230, C.tealD, C.mustard], [-50, 250, '#6E3E2A', C.teal], [250, 240, C.greenD ?? '#4E5A34', C.rust]].map(([x, w, c, aw], i) => <g key={i}><R x={x as number} y={-330} w={w as number} h={330} c={dark(c as string, 0.35)} /><Shelf x={(x as number) + 14} y={-190} w={(w as number) - 28} seed={i + 3} /><R x={x as number} y={-96} w={w as number} h={96} c={mix(c as string, '#C48A50', 0.4)} /><Awning x={(x as number) + (w as number) / 2} y={-350} w={(w as number) + 40} d={80} c1={aw as string} n={7} frame={frame} /></g>)}
    <Sign x={-60} y={-520} w={270} h={92} c={C.tealD} text="Tailor" size={62} />
    {[0, 1, 2, 3].map((i) => <Ln key={i} p={[[-380, -1080 + i * 46], [60, -960 + i * 40], [520, -1100 + i * 52]]} w={0.8} o={0.6} />)}</At>
  <At x={-300} z={1950}><Pole h={1300} /><Wire a={[0, -1240]} b={[900, -1100]} sag={120} /><Wire a={[0, -1200]} b={[900, -1180]} sag={150} /><Wire a={[0, -1240]} b={[-420, -900]} sag={60} /><R x={-26} y={-1010} w={70} h={96} c="#8A7F6C" /></At>
  <At x={330} z={1420} s={1.3}><Tree frame={frame} seed={5} /></At>
  <Side x={760} z0={1150} z1={2600} h={1050} c="#C98F45" frame={frame} seed={8} items={[{ t: 'win', z: 1500, y: -640 }, { t: 'door', z: 1850, h: 380 }, { t: 'awn', z: 1300, y: -400, w: 420, c: C.teal }, { t: 'worn', z: 1180, y: -640 }, { t: 'pipe', z: 1720 }]} />
  <Side x={-640} z0={760} z1={2300} h={1250} c="#4F8078" frame={frame} seed={3} items={[{ t: 'balc', z: 900, y: -690, w: 460 }, { t: 'win', z: 1500, y: -700 }, { t: 'win', z: 960, y: -760, w: 150 }, { t: 'worn', z: 1120, y: -480 }, { t: 'paper', z: 800, y: -330 }, { t: 'box', z: 1220, y: -760 }, { t: 'pipe', z: 1240 }, { t: 'worn', z: 1700, y: -250 }, { t: 'win', z: 820, y: -1010, w: 150, h: 130 }, { t: 'win', z: 1250, y: -1010, w: 150, h: 130 }, { t: 'door', z: 1000, h: 400, c: '#8A4A2E' }, { t: 'awn', z: 1300, y: -420, w: 380 }]} />
  <Side x={690} z0={-500} z1={1000} h={1180} c="#C98F45" frame={frame} seed={11} items={[{ t: 'awn', z: 330, y: -470, w: 520, c: C.teal }, { t: 'win', z: 640, y: -760 }, { t: 'win', z: 120, y: -740, w: 190 }, { t: 'door', z: 480, h: 420 }, { t: 'worn', z: 60, y: -260 }, { t: 'paper', z: 200, y: -300 }, { t: 'pipe', z: 860 }, { t: 'box', z: 720, y: -560 }]} />
  <Side x={-680} z0={-500} z1={700} h={1420} c="#C46239" frame={frame} seed={5} items={[{ t: 'win', z: 180, y: -690, w: 210, h: 250 }, { t: 'worn', z: 60, y: -190 }, { t: 'door', z: 430, h: 430, c: C.tealD }]} />
  <At x={-590} z={620}><Pipe h={1380} /></At><At x={610} z={420}><Crate bottles /><Plant x={-110} frame={frame} seed={4} /></At><At x={-590} z={330}><Plant s={1.2} frame={frame} seed={8} pot={C.teal} /><Crate x={100} y={0} w={110} h={80} /></At>
  <At z={900}><Wire a={[-640, -960]} b={[700, -900]} sag={70} swing={noise(frame / 40, 3) * 8} /><Wire a={[-640, -1040]} b={[700, -820]} sag={90} />{[C.rust, C.cream, C.mustard, C.teal, C.cream].map((c, i) => { const x = -420 + i * 180, u = (x + 640) / 1340, y = lerp(-960, -900, u) + 70 * 4 * u * (1 - u), s = noise(frame / 26 + i, 2) * 8; return <Sh key={i} p={[[x - 44, y], [x + 44, y], [x + 40 + s, y + 116], [x - 40 + s, y + 112]]} c={c} />; })}</At>
  </g>
  <Air color={AIR[mood]} o={0.13} />
  {children}
  <Leaves frame={frame} seed={3} />
  {front && <At z={-60}><Wire a={[-760, -940]} b={[760, -1000]} sag={80} swing={noise(frame / 46, 7) * 8} /><Wire a={[-760, -900]} b={[760, -1060]} sag={100} /></At>}
</g>;

/** STALL: inside the tea stall. Counter at z = 0; inside = people behind it (stand them at z 150), children = in front (z -190).
    corner = which part of the stall we look at, so a stall seen many times never looks like one room with one camera:
      shelves (wide wall of jars), window (street light, water filter), door (bead curtain, gas bottle), menu (the board, cups on hooks)
    soft = blur of the wall for close-ups. The four corners share one wall colour and one counter: it is still the same stall. */
export type Corner = 'shelves' | 'window' | 'door' | 'menu';
const WALL = '#A3B3A2', DADO = '#A9604A';
export const Stall: React.FC<SetProps & { counter?: boolean; lid?: number; corner?: Corner; soft?: number; things?: boolean }> = ({ frame, inside, children, counter = true, lid, corner = 'shelves', soft = 0, things = true }) => { const sw = Math.sin(frame / 22) * 3; return <g>
  <g style={soft ? { filter: `blur(${soft}px)` } : undefined}><At z={430}><R x={-1300} y={-1300} w={2600} h={1300} c={WALL} seed={3} /><Stains x={-1000} y={-1100} w={2000} h={800} c={WALL} seed={6} n={18} /><R x={-1300} y={-330} w={2600} h={330} c={DADO} seed={5} /><Hatch x={-1000} y={-326} w={2000} h={20} o={0.25} gap={14} />
    {corner === 'shelves' && <g><Worn x={-660} y={-420} rx={90} ry={60} seed={2} wall={WALL} /><Shelf x={-520} y={-560} w={560} seed={21} /><Shelf x={-520} y={-712} w={560} seed={29} /><Shelf x={330} y={-600} w={470} seed={35} /><Menu x={84} y={-800} w={212} h={270} /><Window x={600} y={-710} w={190} h={210} lit glass="#F6E8C6" open curtain={C.rust} /><Paper x={-640} y={-860} w={84} h={110} head="DEC" r={-2} /></g>}
    {corner === 'window' && <g><Window x={-170} y={-520} w={300} h={330} lit glass="#F6E8C6" open curtain={C.rust} /><Worn x={330} y={-880} rx={110} ry={70} seed={7} wall={WALL} /><Shelf x={210} y={-590} w={420} seed={44} /><Paper x={-420} y={-690} w={92} h={120} head="DEC" r={-2} /><Paper x={-306} y={-650} w={62} h={80} r={4} />
      <g transform="translate(-560,-330)"><Sh round p={[[-60, 0], [-64, -150], [-40, -190], [40, -190], [64, -150], [60, 0]]} c="#8FB3B8" /><R x={-66} y={-96} w={132} h={12} c={C.steel} /><Ln p={[[0, -40], [0, -16]]} w={5} c={C.steel} o={1} a={1} b={1} /></g></g>}
    {corner === 'door' && <g><R x={-190} y={-800} w={330} h={800} c={C.woodD} /><R x={-164} y={-774} w={278} h={774} c="#3B3A4A" />{Array.from({ length: 13 }, (_, i) => { const x = -152 + i * 21, s = noise(frame / 30 + i * 0.4, 3) * 9; return <g key={i}><Ln p={[[x, -772], [x + s * 0.4, -480], [x + s, -210]]} w={0.7} />{Array.from({ length: 13 }, (_, k) => <circle key={k} cx={x + s * (k / 13)} cy={-752 + k * 42} r={7} fill={[C.mustard, C.rust, C.tealL][(i + k) % 3]} />)}</g>; })}
      <Shelf x={210} y={-640} w={430} seed={52} /><Paper x={-360} y={-760} w={110} h={140} head="RATES" r={-2} /><Worn x={-480} y={-470} rx={100} ry={66} seed={4} wall={WALL} /><Ln p={[[-700, -700], [-390, -696]]} w={2} o={0.9} a={1} b={1} />{[0, 1, 2].map((i) => <Sh key={i} p={[[-690 + i * 84, -698], [-630 + i * 84, -698], [-634 + i * 84 + noise(frame / 24 + i, 5) * 6, -590], [-688 + i * 84 + noise(frame / 24 + i, 5) * 6, -596]]} c={[C.cream, C.tealL, '#D9A9A0'][i]} />)}</g>}
    {corner === 'menu' && <g><Menu x={-250} y={-860} w={400} h={330} wide /><Shelf x={240} y={-560} w={430} seed={61} /><Shelf x={-760} y={-600} w={420} seed={67} /><Ln p={[[230, -740], [690, -736]]} w={2.6} o={0.9} a={1} b={1} />{Array.from({ length: 7 }, (_, i) => { const x = 262 + i * 62, s = noise(frame / 26 + i, 8) * 3; return <g key={i} transform={`translate(${x},-738) rotate(${s})`}><Ln p={[[0, 0], [6, 10], [0, 18]]} w={1.4} /><Sh p={[[-18, 18], [18, 18], [13, 58], [-13, 58]]} c={[C.cream, C.rust, C.tealL][i % 3]} /></g>; })}<Crack x={-330} y={-1050} h={220} seed={3} /></g>}
    <Wire a={[-900, -960]} b={[900, -930]} sag={34} /></At>
  <Q3 p={[[-900, 0, 430], [-900, -1300, 430], [-900, -1300, -400], [-900, 0, -400]]} c={dark(WALL, 0.14)} /><Q3 p={[[900, 0, 430], [900, -1300, 430], [900, -1300, -400], [900, 0, -400]]} c={dark(WALL, 0.32)} />
  <Q3 p={[[-1200, 0, 430], [1200, 0, 430], [1200, 0, -700], [-1200, 0, -700]]} c="#8E6E5A" />
  <At z={390}><Can x={420} y={0} /><Can x={500} y={0} s={0.85} /><Crate x={-420} y={0} w={170} /></At></g>
  <Glow x={0} y={-800} z={200} r={520} o={0.2} />
  {inside}
  {counter && <><Q3 p={[[-1000, -238, 90], [1000, -238, 90], [1000, -238, -30], [-1000, -238, -30]]} c="#B98358" /><At z={-30}><R x={-1000} y={-238} w={2000} h={26} c="#9A633A" /><R x={-1000} y={-212} w={2000} h={212} c="#7A4A2E" />{Array.from({ length: 14 }, (_, i) => <R key={i} x={-980 + i * 142} y={-196} w={126} h={186} c={i % 2 ? '#8F5A33' : '#86522E'} lw={0.6} />)}</At>
    {things && <At z={30}><g transform="translate(-300,-238)"><Stove frame={frame} /><Pot y={-34} w={130} h={74} frame={frame} steam lid={lid} /></g><Kettle x={-500} y={-238} frame={frame} steam c="#A7A9AC" />{[330, 372, 414].map((q, i) => <Jar key={q} x={q + i * 14} y={-238} h={76} w={52} c={['#D8B27C', '#B5682E', '#C98F45'][i]} seed={i + 2} />)}{[210, 246, 228].map((q, i) => <Glass key={i} x={q} y={-238 + (i > 1 ? 12 : 0)} />)}</At>}</>}
  <At z={60}><Lamp x={-60} y={-1010} len={190} swing={sw} /><Lamp x={520} y={-1010} len={160} swing={-sw} c={C.rust} /></At><Glow x={-60 - sw * 4} y={-770} z={60} r={260} o={0.5} /><Glow x={520 + sw * 3} y={-800} z={60} r={200} o={0.32} />
  {children}
</g>; };
const Menu: React.FC<{ x: number; y: number; w: number; h: number; wide?: boolean }> = ({ x, y, w, h, wide }) => <g><R x={x - 8} y={y - 8} w={w + 16} h={h + 16} c={C.woodD} /><R x={x} y={y} w={w} h={h} c="#33474E" /><text x={x + w / 2} y={y + 54} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill="#F2E7CF">{wide ? 'Today' : 'Tea'}</text><Lines c="#F2E7CF" o={0.7} w={0.9} l={Array.from({ length: 5 }, (_, i) => { const yy = y + h * 0.33 + (i * h) / 8; return [[x + 24, yy], [x + w * (0.42 + rnd(i) * 0.18), yy]] as [V, V]; })} /><Lines c="#F2C25A" o={0.85} w={0.9} l={Array.from({ length: 5 }, (_, i) => { const yy = y + h * 0.33 + (i * h) / 8; return [[x + w * 0.76, yy], [x + w * 0.91, yy]] as [V, V]; })} /></g>;

/** something big and out of focus between us and the people: it gives a repeated place a new frame.
    x, z place it (z about -120 to -200, nearer to the camera than the people); it stands on the counter unless it hangs */
export const Fore: React.FC<{ kind: 'jars' | 'kettle' | 'cups' | 'glasses' | 'plant' | 'cloth'; x: number; z?: number; y?: number; s?: number; blur?: number; frame: number }> = ({ kind, x, z = -140, y = -238, s = 1, blur = 5, frame }) => <At x={x} y={y} z={z} s={s} blur={blur}>
  {kind === 'jars' && [0, 1, 2].map((i) => <Jar key={i} x={i * 62 - 60} y={0} h={92 + (i % 2) * 22} w={56} c={['#B5682E', '#D8B27C', '#8C8248'][i]} seed={i + 6} lid={i % 2 ? '#A93A28' : '#4F8078'} />)}
  {kind === 'kettle' && <Kettle x={0} y={0} s={1.3} frame={frame} steam c="#9FA6AE" />}
  {kind === 'glasses' && [0, 1, 2, 3].map((i) => <Glass key={i} x={i * 40 - 60} y={(i % 2) * 8} s={1.1} fill={i % 2 ? 0.7 : 0.02} />)}
  {kind === 'plant' && <Plant x={0} y={0} s={1.2} frame={frame} seed={6} />}
  {kind === 'cups' && <g><Ln p={[[-260, 0], [260, 4]]} w={2.4} o={1} a={1} b={1} />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${-190 + i * 92},2) rotate(${noise(frame / 26 + i, 8) * 4})`}><Ln p={[[0, 0], [7, 12], [0, 22]]} w={1.6} o={1} /><Sh p={[[-24, 22], [24, 22], [18, 76], [-18, 76]]} c={[C.cream, C.rust, C.tealL][i % 3]} /></g>)}</g>}
  {kind === 'cloth' && <Sh round p={[[-90, 0], [90, -6], [80 + noise(frame / 26, 2) * 8, 210], [0, 236], [-84 + noise(frame / 26, 4) * 8, 204]]} c={C.rust} />}
</At>;

/** ROOM: Nila's room at night. Desk at z = 0; inside = the person behind the desk (z 110) */
export const Room: React.FC<SetProps & { soft?: number; onDesk?: React.ReactNode }> = ({ frame, inside, children, onDesk, soft = 0 }) => <g>
  <g style={soft ? { filter: `blur(${soft}px)` } : undefined}><At z={420}><R x={-1300} y={-1300} w={2600} h={1300} c="#8A93A0" /><Stains x={-900} y={-1100} w={1800} h={900} c="#8A93A0" seed={4} n={16} /><Worn x={-330} y={-880} rx={90} ry={56} seed={5} wall="#8A93A0" /><Crack x={330} y={-1000} h={200} seed={6} />
    <Window x={-330} y={-520} w={230} h={270} glass="#1F4450" frame={C.wood} curtain="#A9583A" /><circle cx={-280} cy={-730} r={26} fill="#F6E4B0" />{[[-420, -620], [-250, -640], [-390, -750]].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={2.6} fill="#F6E4B0" opacity={0.5 + 0.5 * Math.sin(frame / 12 + i * 2)} />)}<R x={-430} y={-590} w={86} h={68} c="#17323C" lw={0.4} /><R x={-300} y={-570} w={70} h={48} c="#17323C" lw={0.4} /><R x={-412} y={-572} w={16} h={20} c="#F0BE62" lw={0.3} />
    <Shelf x={120} y={-620} w={430} seed={44} /><Paper x={170} y={-850} w={100} h={120} head="PLAN" r={-2} /><Paper x={300} y={-840} w={84} h={96} r={3} /><Paper x={410} y={-860} w={76} h={104} r={-4} />
    <Ln p={[[590, -900], [640, -902], [700, -900]]} w={3} /><Sh round p={[[600, -896], [690, -896], [704, -640], [680, -560], [610, -566], [592, -640]]} c="#BC5930" /><Lines l={[[[626, -880], [620, -600]], [[660, -880], [668, -590]]]} /></At>
  <Q3 p={[[-1200, 0, 420], [1200, 0, 420], [1200, 0, -700], [-1200, 0, -700]]} c="#6A4A3A" />
  <At z={330}><R x={-900} y={-190} w={420} h={190} c="#7A4A2E" /><Sh round p={[[-920, -190], [-900, -240], [-520, -236], [-470, -190]]} c="#A9583A" /><Plant x={620} y={0} s={1.5} frame={frame} seed={7} /></At>
  </g>{inside}
  <Q3 p={[[-560, -262, 90], [560, -262, 90], [640, -262, -120], [-640, -262, -120]]} c="#A56A3E" /><L3 l={[[[-560, -262, 30], [560, -262, 30]], [[-600, -262, -40], [600, -262, -40]]]} o={0.35} />
  <At z={-120}><R x={-640} y={-262} w={1280} h={26} c="#8F5A33" /><R x={-600} y={-236} w={1200} h={236} c="#5E3620" /></At>
  <At z={10} y={-262}><g transform="translate(-330,0)"><R x={-34} y={-10} w={68} h={10} c={C.tealD} /><Ln p={[[0, -8], [-14, -110], [46, -176]]} w={3.2} o={1} a={1} b={1} /><Sh round p={[[20, -196], [62, -206], [112, -140], [60, -118], [26, -150]]} c={C.tealD} w={1.1} /></g></At><Glow x={-250} y={-420} z={10} r={330} o={0.75} color="#FFC45E" />
  {onDesk}{children}
</g>;
void clamp; void setInk;
