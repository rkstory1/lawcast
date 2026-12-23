// The demo film. "Law 3: Conceal your intentions": two friends at one tea stall want the same empty shop.
import React from 'react';
import conf from '../conf.json';
import { EMO, G, beats, blend, chat, nod, say, shake, sit, walk, walkZ } from '../engine/acting';
import { CAST, crowd } from '../engine/cast';
import { Book, Coin, Cross, Notebook, Pen, Reach, Roster, Table, drop, penWrist } from '../engine/closeups';
import { E, clamp, kf, kfPose, lerp, mix, noise, pop, ramp, rnd } from '../engine/core';
import { Ln, Q3, R, Sh, dark, lite } from '../engine/draw';
import { Person } from '../engine/Person';
import { Film, Who, mv, take } from '../engine/film';
import { Frame, Shot } from '../engine/frame';
import { C, INK } from '../engine/palette';
import { Can, Glass, Ladder, Pole, Pot, Steam, Stool, Tin } from '../engine/props';
import { Alley, Fore, Room, Stall, Street } from '../engine/sets';
import { At, Big, Glow } from '../engine/stage';
import { Shot as TShot, cue, ps } from '../engine/time';

const { arman, nila, boss, rival, owner, auntie, youth, uncle, spark, milk } = CAST;
const nilaShop = { ...nila, shawl: undefined, apron: '#E3C98F' };
const haze = (k: number) => (c: string) => mix(c, '#D5C9AE', k);
const cup = <Glass y={14} s={0.62} fill={0.75} />;
const Folk: React.FC<{ f: number; list: [number, number, number, number?][]; mood?: any }> = ({ f, list, mood = {} }) => <>{list.map(([n, x, z, yaw = 0]) => <Who key={n} look={crowd(n)} x={x} z={z} frame={f + n * 40} detail={0.36} tone={haze(clamp((z - 200) / 2400, 0, 0.45))} pose={{ ...EMO.neutral, yaw, body: yaw * 0.7, ...chat(f, n, 0.8), ...mood }} />)}</>;
const Passer: React.FC<{ f: number; n: number; x: number; z: number; dir?: number; mood?: string }> = ({ f, n, x, z, dir = 1 }) => { const w = walk(f + n * 13, { dir }), w0 = walk(n * 13, { dir }); return <Who look={crowd(n)} x={x + w.dx - w0.dx} z={z} frame={f} detail={0.36} tone={haze(clamp((z - 200) / 2400, 0, 0.4))} pose={{ ...EMO.neutral, ...w.pose }} />; };

// ---- 1. two friends, one empty shop
const S01 = take(({ f, u }) => <Shot cam={mv({ x: -60, y: -560, z: -1130 }, { x: 20, z: -930, y: -545 }, u)} light="day"><Street frame={f} inside={<Person look={boss} frame={f} pose={{ ...EMO.neutral, yaw: -20, lhx: -50, lhy: -262, rhx: 40, rhy: -262 }} />}>
  <Passer f={f} n={12} x={-900} z={230} /><Passer f={f} n={7} x={1100} z={180} dir={-1} />
  <Who look={arman} x={-180} z={60} frame={f} pose={kfPose(f, [[0, { ...EMO.happy, open: 0.4, body: 15, yaw: 30, ...G.rest }], [14, { rhx: 200, rhy: -470, yaw: 48, body: 30 }, E.back], [34, { rhx: 180, rhy: -500, open: 0.1 }], [44, { rhx: 214, rhy: -478, open: 0.6 }], [58, { rhx: 206, rhy: -486, yaw: 60, open: 0.2 }], [72, { yaw: 20, open: 0.7 }]])} handR="point" />
  <Who look={nila} x={150} z={40} frame={f} pose={{ ...EMO.warm, body: 18, yaw: 34, ...G.clasp, ...nod(f, 26, 1) }} /></Street></Shot>);
const S02 = take(({ f, u }) => <Shot cam={mv({ x: 380, y: -560, z: -470 }, { z: -340, y: -590 }, u)} light="day"><Street frame={f} front={false}>
  <Who look={arman} x={262} z={-130} frame={f} blur={2} pose={{ body: 178, yaw: 172 + noise(f / 20, 1) * 6, ...G.rest }} /><Who look={nila} x={516} z={-130} frame={f} blur={2} pose={{ body: 182, yaw: 186, ...G.rest }} /></Street></Shot>);
const S03 = take(({ f, u, t }) => <Shot cam={mv({ x: -140, y: -575, z: -330 }, { z: -300, x: -120 }, u)} light="day"><Street frame={f} front={false}><Folk f={f} list={[[21, -420, 220, 40], [9, 230, 240, -40]]} />
  <Who look={arman} x={-120} z={0} frame={f} pose={beats(f, { ...EMO.happy, body: -10, yaw: -22 + noise(f / 12, 2) * 10, ...chat(f, 2), lhx: -120, lhy: -430, rhx: 118, rhy: -440 }, 1, 1.3)} handL="open" handR="spread" /></Street></Shot>);
const S04 = take(({ f, u }) => <Shot cam={mv({ x: 170, y: -590, z: -240 }, { z: -205 }, u)} light="shade"><Street frame={f} front={false}>
  <Who look={nila} x={170} z={0} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, body: -14, yaw: -26, eyeX: -0.6, ...G.clasp }], [16, { eyeX: 0.75, yaw: 10 }], [30, { ...EMO.sly, eyeX: 0.7, yaw: 16 }]])} /></Street></Shot>);

// ---- 2. he tells everyone
const S05 = take(({ f, u }) => <Shot cam={mv({ x: -30, y: -520, z: -480 }, { x: 20, z: -420 }, u)} light="stall"><Stall frame={f} inside={<>
  <Who look={boss} x={-150} z={150} frame={f} pose={{ ...EMO.curious, yaw: 34, body: 22, lhx: -60, lhy: -290, rhx: 40, rhy: -300, ...nod(f, 20) }} handR="grip" holdR={cup} />
  <Who look={arman} x={170} z={150} frame={f} pose={beats(f, { ...EMO.happy, yaw: -38, body: -26, ...chat(f, 4), lhx: -110, lhy: -440, rhx: 130, rhy: -430, lean: -4 }, 2, 1.4)} handL="open" handR="open" /></>} /></Shot>);
const S06 = take(({ f, u }) => <Shot cam={mv({ x: -500, y: -470, z: -470 }, { x: -470, z: -440 }, u)} light="day"><Street frame={f} front={false}>
  <Who look={youth} x={-800} z={180} frame={f} pose={{ ...EMO.happy, yaw: 46, body: 30, ...G.clasp }} />
  <Who look={uncle} x={-650} z={262} frame={f} pose={{ ...sit(1), ...EMO.warm, yaw: 50, rhx: 60, rhy: -330, ...nod(f, 24) }} handR="grip" holdR={cup} /><Who look={auntie} x={-490} z={262} frame={f} pose={{ ...sit(1), ...EMO.curious, yaw: 42, ...chat(f, 8, 0.7) }} />
  <Who look={arman} x={-230} z={190} frame={f} pose={beats(f, { ...EMO.happy, body: -48, yaw: -46, lean: -6, ...chat(f, 5), lhx: -96, lhy: -500, rhx: 84, rhy: -420 }, 3, 1.4)} handL="spread" handR="open" /></Street></Shot>);
const S07 = take(({ f, u }) => <Shot cam={mv({ x: 60, y: -700, z: -610 }, { y: -720, z: -560 }, u)} light="day"><Alley frame={f}><Folk f={f} list={[[31, -380, 700, 30], [16, 520, 760, -30]]} />
  <At x={300} z={130}><Pole /></At><At x={190} z={110}><Ladder h={760} r={2} /></At>
  <Who look={spark} x={176} y={-300} z={70} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, body: 48, yaw: 56, pitch: -0.4, lhx: -20, lhy: -400, rhx: 112, rhy: -590, lfy: -30, lfx: -16, rfx: 16 }], [14, { ...EMO.curious, yaw: -48, pitch: 0.5, body: 20 }, E.back], [26, { lhx: -72, lhy: -346, lw: -38 }], [36, { ...EMO.doubtful, yaw: -48, pitch: 0.5, tilt: 6 }, E.back], [52, { tilt: 2 }]])} handL="relax" handR="grip" />
  <Who look={arman} x={-170} z={20} frame={f} pose={beats(f, { ...EMO.happy, body: 26, yaw: 36, pitch: -0.7, ...chat(f, 7), lhx: -80, lhy: -300, rhx: 122 + Math.sin(f / 3.2) * 20, rhy: -560 }, 2)} handL="open" handR="open" /></Alley></Shot>);

// ---- 3. his shifts are cut
const S08 = take(({ f, u }) => { const k = (i: number) => ramp(f, 12 + i * 5.5, 17.5 + i * 5.5, E.lin), i = clamp(Math.floor((f - 12) / 5.5), 0, 5), q = clamp((f - 12) / 5.5 - i), px = -104 + i * 92, down = f > 11 ? 1 : 0, tx = px + (q < 0.5 ? lerp(-34, 34, q * 2) : lerp(34, -34, q * 2 - 1)) * down, ty = -100 - i * 5 + (q < 0.5 ? lerp(-34, 34, q * 2) : lerp(-34, 34, q * 2 - 1)) * down + (f < 12 ? (12 - f) * 14 : 0), w = penWrist(tx, ty, -142, 4.2);
  return <Shot cam={mv({ x: 30, y: 10, z: -1080 }, { z: -960, x: 0, y: -20 }, u)} light="stall"><Table><Roster names={['Arman', 'Nila']} k={k} /><At x={-500} y={260}><g /></At><Reach x={w[0]} y={w[1]} ang={-142} look={{ ...boss, topColor: '#D3C199' }} kind="pen" s={4.2} hold={<Pen c="#A93A28" />} /></Table></Shot>; });
const S09 = take(({ f, u }) => <Shot cam={mv({ x: 40, y: -520, z: -360 }, { x: 10, z: -325 }, u)} light={{ x: 50, y: 24, r: 112, warm: '#FFFDF4', mid: '#F2EADF', dark: '#7486A6', glow: 0.08 }}><Stall frame={f} corner="window" things={false} inside={<>
  <Who look={boss} x={-110} z={150} frame={f} pose={{ ...EMO.stern, yaw: 40 + shake(f, 10, 2, 14), body: 26, ...G.fold }} /><Who look={arman} x={190} z={170} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, yaw: -40, body: -30, ...G.rest }], [12, { ...EMO.worried, headY: 5, lean: 2 }]])} /></>}><Fore kind="jars" x={150} y={-352} z={-90} s={0.8} blur={3} frame={f} /></Stall></Shot>);
const S10 = take(({ f, u, t }) => <Shot cam={mv({ x: -60, y: -570, z: -270 }, { z: -235 }, u)} light="stall"><Stall frame={f} corner="door" soft={2} things={false} inside={<Who look={boss} x={-112} z={150} frame={f} pose={beats(f, { ...EMO.stern, yaw: 32 + shake(f, 4, 2, 9), body: 20, browUp: 3, ...say(t), rhx: 120, rhy: -430, lhx: -72, lhy: -344, lw: -38 }, 2)} handR="open" />}>
  <Who look={arman} x={52} z={-30} frame={f} blur={5} shadow={false} pose={{ ...EMO.worried, body: 196, yaw: 206, ...G.rest, ...nod(f, 18, 1, 0.3) }} /></Stall></Shot>);

// ---- 4. a neighbour offers more
const S11 = take(({ f, u }) => <Shot cam={mv({ x: 40, y: -540, z: -560 }, { x: 0, z: -470 }, u)} light="shade"><Alley frame={f}><Passer f={f} n={3} x={-500} z={620} /><Folk f={f} list={[[25, 420, 820, -30]]} />
  <Who look={owner} x={150} z={40} frame={f} pose={{ ...EMO.curious, yaw: -40, body: -28, ...G.clasp, ...nod(f, 26, 3) }} /><Who look={rival} x={-150} z={20} frame={f} pose={beats(f, { ...EMO.sly, yaw: 46, body: 34, lean: 7, ...chat(f, 9), lhx: -40, lhy: -430, rhx: 110, rhy: -440 }, 4)} handR="present" /></Alley></Shot>);
const Cash = <g transform="translate(6,-2) rotate(-8)">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 5},${-i * 5}) rotate(${i * 4})`}><Sh p={[[-34, -17], [34, -17], [34, 17], [-34, 17]]} c={i % 2 ? '#8FA070' : '#A3B07E'} amp={0.3} /><circle r={9} fill="#D8D5A4" stroke={INK} strokeWidth={0.9} /></g>)}</g>;
const S12 = take(({ f, u }) => <Shot cam={mv({ x: 60, y: -510, z: -420 }, { z: -370 }, u)} light="shade"><Alley frame={f}>
  <Who look={arman} x={-20} z={520} frame={f} tone={haze(0.12)} pose={{ ...EMO.shocked, yaw: 10, ...G.rest }} />
  <Who look={owner} x={210} z={40} frame={f} pose={kfPose(f, [[0, { ...EMO.curious, yaw: -44, body: -30, ...G.clasp, eyeY: 0.6 }], [18, { ...EMO.shocked, open: 0.25, browUp: 9 }], [30, { ...EMO.happy, open: 0.1 }]])} /><Who look={rival} x={-90} z={0} frame={f} pose={kfPose(f, [[0, { ...EMO.sly, yaw: 48, body: 40, lhx: -60, lhy: -300, rhx: 60, rhy: -380 }], [14, { rhx: 158, rhy: -452 }, E.back], [40, { rhy: -458 }]])} handR="grip" holdR={Cash} /></Alley></Shot>);

// ---- 5. everyone has advice
const back = (look: any, n: number, x: number, z: number, y: number, f: number) => <Who look={look} x={x} y={y} z={z} frame={f + n * 9} blur={2.5} shadow={false} tone={(c) => dark(c, 0.35)} pose={{ body: 180, yaw: 180 + Math.sin(f / 13 + n) * 14, headY: Math.sin(f / 7 + n) * 3 }} />;
const S13 = take(({ f, u }) => <Shot cam={mv({ x: 0, y: -500, z: -700 }, { z: -560, y: -485 }, u)} light="day"><Alley frame={f}>
  <Folk f={f} list={[[31, -470, 1000, 24], [12, -330, 980, 18], [26, -200, 1040, 8], [40, -70, 990, 0], [35, 70, 1030, -6], [9, 200, 980, -14], [17, 330, 1040, -20], [44, 450, 990, -26]]} mood={{ browIn: -2 }} />
  <Folk f={f} list={[[5, -330, 520, 34], [14, -190, 610, 18], [27, -90, 690, 8], [36, 95, 690, -8], [23, 200, 600, -20], [8, 330, 510, -34]]} mood={{ browIn: -3 }} />
  <Who look={arman} x={0} z={270} frame={f} pose={{ ...EMO.worried, yaw: Math.sin(f / 9) * 34, body: Math.sin(f / 9 - 0.6) * 10, shrug: 0.7, pitch: 0.12, lhx: -88, lhy: -266, rhx: 88, rhy: -266, eyeX: Math.sin(f / 9) * 0.5 }} />
  <Who look={auntie} x={-255} z={10} frame={f} pose={beats(f, { ...EMO.worried, yaw: 40, body: 30, lean: 6, ...chat(f, 1), rhx: 150, rhy: -430 }, 1, 1.1)} handR="open" />
  <Who look={uncle} x={270} z={0} frame={f} pose={beats(f, { ...EMO.stern, yaw: -46, body: -36, lean: -7, ...chat(f, 6), lhx: -180, lhy: -425 }, 5, 0.5)} handL="point" />
  {back({ ...youth, topColor: '#7A4A32' }, 2, -150, -215, 262, f)}{back({ ...nila, hair: 'bun', shawl: undefined, topColor: '#8A5A34' }, 7, 70, -225, 300, f)}</Alley></Shot>);
const S14 = take(({ f, u, t }) => <Shot cam={mv({ x: -20, y: -570, z: -270 }, { z: -235 }, u)} light="day"><Alley frame={f}><Folk f={f} list={[[14, 230, 420, -30]]} />
  <Who look={auntie} x={-20} z={0} frame={f} pose={beats(f, { ...EMO.worried, yaw: 22 + shake(f, 2, 2, 16), body: 16, ...say(t), lhx: -96, lhy: -400, rhx: 104, rhy: -440 }, 2)} handR="open" handL="open" /></Alley></Shot>);
const S15 = take(({ f, u, t }) => <Shot cam={mv({ x: 10, y: -560, z: -280 }, { z: -245 }, u)} light="shade"><Alley frame={f}><Folk f={f} list={[[23, -260, 440, 30]]} />
  <Who look={uncle} x={10} z={0} frame={f} pose={{ ...EMO.stern, browIn: -3, yaw: -20, body: -12, ...say(t), lhx: -50, lhy: -330, rhx: 96, rhy: kf(f, [[0, -400], [8, -500, E.back]]), tilt: -5, eyeX: 0.7 }} handL="relax" handR="pinch" /></Alley></Shot>);
const S16 = take(({ f, u, t }) => <Shot cam={mv({ x: 0, y: -565, z: -280 }, { z: -245 }, u)} light="day"><Alley frame={f}><Folk f={f} list={[[5, 250, 430, -30]]} />
  <Who look={{ ...youth, watch: true, sleeve: 'rolled' }} x={0} z={0} frame={f} pose={{ ...EMO.bored, browUp: 5, yaw: 20, body: 14, ...say(t), lhx: 6, lhy: -432, rhx: 30, rhy: -438 + Math.abs(Math.sin(f / 3)) * -12, eyeY: 0.3 }} handL="fist" handR="point" /></Alley></Shot>);

// ---- 6. he gives up
const S17 = take(({ f, u }) => { const w = walk(f, { dir: -1, cps: 0.7, stride: 96 }); return <Shot cam={mv({ x: 270, y: -440, z: -800 }, { x: 130, z: -760 }, u)} light="dusk"><Street frame={f} mood="dusk"><Passer f={f} n={18} x={900} z={250} dir={-1} />
  <Who look={arman} x={330 + w.dx} z={20} frame={f} pose={{ ...w.pose, ...EMO.sad, pitch: 0.75, lean: -7, shrug: -0.4 }} /></Street></Shot>; });
const S17b = take(({ f, u }) => <Shot cam={mv({ x: 14, y: -578, z: -158 }, { z: -142, y: -574 }, u)} light="dusk"><Street frame={f} mood="dusk" soft={7} front={false}><Who look={arman} x={0} z={0} frame={f} detail={1.6} pose={kfPose(f, [[0, { ...EMO.worried, yaw: -24, body: -16, pitch: 0.1, blink: 0, ...G.rest }], [12, { ...EMO.sad, eyeY: 0.7, pitch: 0.45, headY: 3 }], [24, { lids: 0.55, tilt: -3, shrug: -0.4 }]])} /></Street></Shot>);
const S18 = take(({ f, u }) => <Shot cam={mv({ x: 400, y: -540, z: -430 }, { x: 385, z: -400 }, u)} light="dusk"><Street frame={f} mood="dusk" front={false}>
  <Who look={owner} x={640} z={210} frame={f} pose={{ ...EMO.worried, yaw: -44, body: -30, ...G.clasp }} /><Who look={rival} x={178} z={150} frame={f} pose={kfPose(f, [[0, { ...EMO.bored, yaw: 30, body: 10, lhx: -86, lhy: -300, rhx: 84, rhy: -264 }], [14, { lhx: -128, lhy: -392, rhx: 84, rhy: -268, shrug: 1.4, tilt: 6, smile: -0.35, browUp: 7 }, E.back], [28, { shrug: 1.6, tilt: 9 }], [42, { ...G.rest, shrug: 0, tilt: 0 }]])} handL="open" /></Street></Shot>);
const S19b = take(({ f, u }) => <Shot cam={mv({ x: -8, y: -586, z: -152 }, { z: -138 }, u)} light="dusk"><Street frame={f} mood="dusk" soft={7} front={false}><Who look={owner} x={0} z={0} frame={f} detail={1.6} pose={kfPose(f, [[0, { ...EMO.doubtful, yaw: 30, body: 18, eyeX: 0.7, blink: 0, ...G.rest }], [14, { ...EMO.sad, yaw: 14, eyeX: 0.1, pitch: 0.25, tilt: 3 }]])} /></Street></Shot>);
const S19 = take(({ f, u }) => { const w = walk(f, { dir: -1 }); return <Shot cam={mv({ x: -26, y: -586, z: -172 }, { z: -156 }, u)} light="dusk"><Street frame={f} mood="dusk" soft={6} front={false}><Who look={rival} x={-70 + w.dx} z={300} frame={f} blur={3} pose={{ ...EMO.bored, ...w.pose }} />
  <Who look={owner} x={6} z={0} frame={f} detail={1.6} pose={kfPose(f, [[0, { ...EMO.doubtful, yaw: -34, body: -22, eyeX: -0.6, blink: 0, ...G.rest }], [18, { ...EMO.sad, yaw: -14, body: -16, eyeX: -0.1, pitch: 0.25, tilt: -3 }]])} /></Street></Shot>; });

// ---- 7. she only asks
const S20 = take(({ f, u }) => <Shot cam={mv({ x: 60, y: -580, z: -260 }, { z: -215 }, u)} light="stall"><Stall frame={f} corner="menu" soft={1.5} things={false} inside={<Who look={nila} x={70} z={150} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, yaw: 62, body: 40, eyeX: 0.4, ...G.clasp }], [16, { yaw: 8, body: 14, eyeX: 0 }], [28, { ...EMO.sly, lids: 0.22 }]])} />}><Fore kind="glasses" x={-16} y={-484} z={-40} s={0.8} blur={3} frame={f} /></Stall></Shot>);
const Cloth = <Sh round p={[[-20, -8], [4, -16], [24, -6], [30, 26], [12, 48], [-10, 44], [-26, 20]]} c={C.cream} />;
const S21 = take(({ f, u }) => <Shot cam={mv({ x: -30, y: -500, z: -520 }, { x: 40, z: -470 }, u)} light="stall"><Stall frame={f} inside={<>
  <Who look={nila} x={210} z={150} frame={f} pose={{ ...EMO.neutral, yaw: -24, body: -14, eyeX: -0.3, pitch: 0.4, lhx: 4 + Math.sin(f / 4) * 7, lhy: -356, rhx: 34 + Math.cos(f / 4) * 9, rhy: -372 }} handL="grip" holdL={<Glass y={14} s={0.7} fill={0.02} />} handR="grip" holdR={Cloth} /><Who look={boss} x={-170} z={170} frame={f} pose={{ ...EMO.warm, yaw: -30, body: -16, ...chat(f, 3), lhx: -120, lhy: -300 }} /></>}>
  <Who look={uncle} x={-330} z={-150} frame={f} blur={1.6} pose={{ body: 150, yaw: 130, ...G.rest }} /></Stall></Shot>);
const S22 = take(({ f, u }) => <Shot cam={mv({ x: 120, y: -575, z: -270 }, { z: -230, x: 135 }, u)} light="stall"><Stall frame={f} corner="window" soft={1.5} things={false} inside={<Who look={nila} x={160} z={150} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, yaw: -30, body: -20, ...G.rest }], [10, { ...EMO.curious, tilt: 7, rhx: 18, rhy: -508, lhx: 10, lhy: -390, eyeY: -0.5 }], [34, { tilt: 5 }]])} handR="relax" />}><Fore kind="kettle" x={50} y={-440} z={-60} s={0.62} blur={3} frame={f} /></Stall></Shot>);
const S23 = take(({ f, u, t }) => <Shot cam={mv({ x: -174, y: -480, z: -430 }, { x: -180, z: -370 }, u)} light="stall"><Stall frame={f} lid={0.8} corner="door" inside={<>
  <Who look={boss} x={-370} z={150} frame={f} pose={{ ...EMO.proud, yaw: 34, body: 24, pitch: 0.4, lhx: -70, lhy: -290, rhx: 70, rhy: -350 + Math.sin(f / 5) * 8, ...nod(f, 26) }} handR="grip" holdR={<Ln p={[[0, -24], [2, 30], [4, 74]]} w={3} o={1} a={1} b={1} />} /><Who look={nila} x={-60} z={150} frame={f} pose={{ ...EMO.curious, yaw: -34, body: -24, lean: -5, ...say(t), eyeY: 0.3, lhx: -30, lhy: -400, rhx: 60, rhy: -300 }} handL="open" /></>} /></Shot>);
const S24 = take(({ f, u, t }) => <Shot cam={mv({ x: 10, y: -520, z: -470 }, { z: -410 }, u)} light="dawn"><Alley frame={f} mood="dawn"><Passer f={f} n={27} x={-500} z={700} />
  <Who look={milk} x={-150} z={30} frame={f} pose={{ ...EMO.warm, yaw: 38, body: 26, lhx: -96, lhy: -262, rhx: 118, rhy: -420, ...nod(f, 26) }} handL="fist" handR="point" /><At x={-262} z={20}><Can /></At><Who look={nila} x={160} z={30} frame={f} pose={beats(f, { ...EMO.curious, yaw: -36, body: -26, ...say(t), lhx: -70, lhy: -420, rhx: 60, rhy: -330 }, 2)} handL="open" /></Alley></Shot>);
const S25 = take(({ f, u, t }) => <Shot cam={mv({ x: -440, y: -460, z: -360 }, { z: -320, x: -450 }, u)} light="day"><Street frame={f} front={false}>
  <Who look={owner} x={-590} z={262} frame={f} pose={{ ...sit(1), ...EMO.warm, yaw: 44, pitch: -0.4, lhx: -30, lhy: -200, rhx: kf(f, [[0, 70], [16, 104]]), rhy: -300, ...nod(f, 24, 1) }} handR="present" /><Who look={nila} x={-330} z={230} frame={f} pose={{ ...EMO.curious, yaw: -42, body: -34, lean: -5, pitch: 0.4, ...say(t), lhx: kf(f, [[0, -70], [14, -126, E.out]]), lhy: -372, rhx: 56, rhy: -290 }} handL="grip" holdL={cup} /></Street></Shot>);

// ---- 8. at night
const S26 = take(({ f, u }) => { const x = 26 + ((f * 2.2) % 46); return <Shot cam={mv({ x: -60, y: -440, z: -560 }, { x: -40, z: -470, y: -430 }, u)} light="night"><Room frame={f} />
  <Who look={nila} x={10} y={92} z={112} frame={f} pose={{ ...EMO.warm, pitch: 0.75, eyeY: 0.6, yaw: 10, body: 8, rhx: x, rhy: -392 + Math.sin(f * 1.3) * 2, lhx: -52, lhy: -380, lean: 2 }} handR="pen" handL="flat" holdR={<Pen />} />
  <Q3 p={[[-560, -262, 40], [560, -262, 40], [640, -262, -120], [-640, -262, -120]]} c="#A56A3E" /><At x={20} y={-262} z={30}><Sh p={[[-110, 4], [-88, -22], [6, -18], [100, -22], [128, 4], [10, 10]]} c="#F0E0B8" /><Ln p={[[6, -18], [10, 8]]} w={1} /></At>
  <At x={250} y={-262} z={-20}><Tin open={0} /></At><At x={-196} y={-262} z={-10}><Glass steam frame={f} /></At></Shot>; });
const LN = ['Ginger: boil 6 minutes', 'Milk: 5 am, by the well', 'Rent: due on the 1st'];
const S27 = take(({ f, u, len }) => { const L = len - 4, k = (i: number) => clamp((f / L) * 3 - i), i = clamp(Math.floor((f / L) * 3), 0, 2), q = k(i), w = penWrist(26 + LN[i].length * 25 * q, -186 + i * 76 + Math.sin(f * 1.9) * 9 - i * 2 - 2 * q * 14, -148, 4); return <Shot cam={mv({ x: 210, y: -40, z: -960 }, { x: 240, z: -850 }, u)} light="night"><Table seed={4}><Notebook lines={LN.map((text, n) => ({ text, k: k(n) }))} head="My plan" /><Reach x={w[0]} y={w[1]} ang={-148} look={nila} kind="pen" s={4} hold={<Pen />} /></Table></Shot>; });
const S28 = take(({ f, u }) => { const a = 20, b = 40, c = 58, y = (s: number) => drop(f, s, 400); return <Shot cam={mv({ x: 30, y: -230, z: -900 }, { z: -780, y: -200 }, u)} light="stall"><Table seed={7}><Big y={250} s={5.4}><g transform={`rotate(${f > a + 8 && f < a + 14 ? 0.8 : 0})`}><Tin open={1} /></g></Big>
  <g>{[a, b, c].map((s, i) => { const d = y(s); return d.on && !d.done ? <Coin key={i} x={-20 + i * 30} y={-100 + d.y} turn={Math.cos(f * 0.9 + i)} r={46} /> : null; })}</g><path d="M-262,-96A265,43 0 0 0 262,-96L262,-40L-262,-40Z" fill="#A5482A" opacity={0} /><Coin x={-150} y={-98} turn={0.22} r={42} /><Coin x={-60} y={-88} turn={0.2} r={42} c="#C9BFA0" />{f > b + 9 && <Coin x={50} y={-92} turn={0.24} r={42} />}
  <Reach x={kf(f, [[0, 330], [12, 170], [70, 176]])} y={kf(f, [[0, -720], [12, -640], [a, -640], [a + 4, -625], [b, -640], [b + 4, -622], [c, -640]])} ang={146} look={nila} kind="grip" s={4} flip /></Table></Shot>; });

// ---- 9. the shutter goes up
const S29 = take(({ f, u }) => <Shot cam={mv({ x: 200, y: -640, z: -1150 }, { x: 330, z: -900, y: -590 }, u)} light="dawn"><Street frame={f} mood="dawn" poster={false}><Who look={nilaShop} x={400} z={300} frame={f} pose={{ ...walkZ(f, -1), ...G.rest }} /><Passer f={f} n={11} x={-700} z={200} /></Street></Shot>);
const S30 = take(({ f, u, at }) => { const op = kf(f, [[2, 0.6], [at(cue(9, 'went')), 0.66], [at(cue(9, 'up')) + 12, 1, E.inOut]]), hy = Math.max(-690, -638 * op - 8); return <Shot cam={mv({ x: 400, y: -470, z: -560 }, { y: -540, z: -500 }, u)} light="dawn" shake={f > 6 && op < 0.98 ? 2 : 0}><Street frame={f} mood="dawn" poster={false} shutter={op} shopLit={op} front={false}>
  <Who look={nilaShop} x={400} z={330} frame={f} pose={{ body: 180, yaw: 180, lhx: -150 + op * 40, rhx: 150 - op * 40, lhy: hy, rhy: hy, lean: -1 }} handL="flat" handR="flat" /></Street></Shot>; });
const Shop: React.FC<{ f: number; pose: any; handL?: any; handR?: any; holdR?: any; holdL?: any; children?: React.ReactNode; front?: boolean }> = ({ f, pose, children, front = false, ...h }) => <Street frame={f} mood="dawn" shutter={1} shopLit={1} sign="Nila's Tea" front={front} inShop={<Person look={nilaShop} frame={f} pose={pose} {...h} />}>{children}</Street>;
const S31 = take(({ f, u }) => <Shot cam={mv({ x: 400, y: -560, z: -420 }, { y: -690, z: -300 }, u, E.inOut)} light="dawn"><Shop f={f} pose={{ ...EMO.happy, open: 0, lhx: -84, lhy: -262, rhx: 84, rhy: -262, blush: 0.6 }} /></Shot>);

// ---- 10. you never asked
const S32 = take(({ f, u }) => <Shot cam={mv({ x: 120, y: -590, z: -270 }, { z: -215 }, u)} light="dawn"><Street frame={f} mood="dawn" front={false} poster={false}><Who look={arman} x={120} z={0} frame={f} pose={kfPose(f, [[0, { ...EMO.neutral, yaw: 50, body: 40, ...G.rest }], [8, { ...EMO.shocked, yaw: 34, body: 26, headY: -5, rhx: 60, rhy: -420 }, E.back], [40, { open: 0.4 }]])} handR="spread" /></Street></Shot>);
const S33 = take(({ f, u, t }) => <Shot cam={mv({ x: 310, y: -560, z: -300 }, { x: 330, z: -260 }, u)} light="dawn"><Shop f={f} pose={{ ...EMO.warm, yaw: -30, body: -16, lhx: -84, lhy: -262, rhx: 84, rhy: -262 }}><Who look={arman} x={170} z={140} frame={f} pose={beats(f, { ...EMO.worried, browIn: 5, yaw: 44, body: 40, ...say(t), lhx: -40, lhy: -400, rhx: 110, rhy: -420 }, 1)} handR="open" handL="open" /></Shop></Shot>);
const S34 = take(({ f, u, t, at }) => <Shot cam={mv({ x: 400, y: -588, z: 60 }, { z: 110 }, u)} light="dawn"><Shop f={f} pose={kfPose(f, [[0, { ...EMO.neutral, yaw: -20, body: -10, ...G.rest }], [10, { ...EMO.warm, smile: 0.75, tilt: -4 }], [at(cue(10, 'never', 1)) - 3, { tilt: -4 }], [at(cue(10, 'never', 1)) + 4, { tilt: 5, browUp: 6 }]]) && { ...kfPose(f, [[0, { ...EMO.neutral, yaw: -20, body: -10, ...G.rest }], [10, { ...EMO.warm, smile: 0.75, tilt: -4 }], [38, { tilt: 5, browUp: 6 }]]), ...(t > cue(10, 'you', 1) - 0.05 ? say(t) : {}) }} /></Shot>);

// ---- 11. the apron
const Apron = <g transform="translate(2,-2)"><Ln p={[[-24, 30], [-16, 6], [0, -8], [16, 6], [24, 30]]} w={3.4} c="#8F4F24" o={1} a={1} b={1} /><Sh round p={[[-26, 28], [0, 32], [26, 28], [34, 74], [52, 92], [54, 170], [30, 182], [0, 176], [-32, 184], [-52, 168], [-50, 92], [-34, 74]]} c="#C9793A" w={1.1} /><Sh round w={0} p={[[10, 32], [25, 30], [33, 76], [50, 94], [52, 168], [30, 178], [18, 120]]} c="#7A3A20" o={0.5} /><Sh p={[[-26, 104], [24, 104], [22, 140], [-22, 142]]} c="#BE6E34" w={0.8} /><Ln p={[[-18, 40], [-24, 80], [-34, 100]]} /><Ln p={[[-50, 94], [-70, 116], [-66, 150]]} w={2} c="#8F4F24" o={1} /></g>;
const S35 = take(({ f, u, at }) => { const g = at(cue(11, 'apron')); return <Shot cam={mv({ x: 330, y: -500, z: -420 }, { x: 320, z: -360 }, u)} light="dawn"><Street frame={f} mood="dawn" shutter={1} shopLit={1} sign="Nila's Tea" front={false}>
  <Who look={arman} x={170} z={170} frame={f} pose={kfPose(f, [[0, { ...EMO.worried, yaw: 42, body: 34, ...G.rest }], [g - 10, { ...EMO.curious, rhx: 70, rhy: -340 }], [g, { rhx: 128, rhy: -392, lhx: 40, lhy: -360, eyeY: 0.5 }], [g + 12, { ...EMO.shocked, open: 0.2, browUp: 8 }]])} handR="present" handL="open" />
  <Who look={nilaShop} x={510} z={180} frame={f} pose={kfPose(f, [[0, { ...EMO.warm, yaw: -42, body: -34, ...G.rest }], [g - 6, { lhx: -150, lhy: -470 }, E.back], [g + 14, { lhx: -160, lhy: -462, smile: 0.8 }]])} handL="grip" holdL={Apron} /></Street></Shot>; });
const armanApron = { ...arman, apron: '#C9793A' };
const S36 = take(({ f, u, t }) => <Shot cam={mv({ x: 380, y: -540, z: -330 }, { x: 330, z: -300 }, u)} light="dawn"><Street frame={f} mood="dawn" shutter={1} shopLit={1} sign="Nila's Tea" front={false}>
  <Who look={nilaShop} x={510} z={170} frame={f} pose={{ ...EMO.happy, yaw: -36, body: -26, ...say(t), ...G.clasp }} /><Who look={armanApron} x={200} z={160} frame={f} pose={kfPose(f, [[0, { ...EMO.curious, yaw: 38, body: 24, lhx: -50, lhy: -350, rhx: 50, rhy: -350 }], [32, { ...EMO.happy, yaw: 34, open: 0.3 }], [44, { yaw: -24, body: -14, open: 0.8, rhx: 138, rhy: -548, lhx: -110, lhy: -420, headY: -6 }, E.back], [52, { rhx: 160, rhy: -520, open: 0.4 }], [60, { rhx: 134, rhy: -552, open: 0.8 }], [68, { rhx: 158, rhy: -524, open: 0.3 }]])} handL="open" handR="spread" /></Street></Shot>);

// ---- 12. the law
const S37 = take(({ f, u, at }) => <Shot cam={mv({ x: 20, y: 20, z: -1340 }, { x: 40, z: -1200 }, u)} light="stall"><Table seed={9} c="#9A633A"><g transform={`rotate(${kf(f, [[0, -11], [10, -5, E.out]])}) translate(${kf(f, [[0, 160], [10, 0, E.out]])},0) translate(-90,0)`}><Book title={['The', '48 Laws', 'of Power']} author="Robert Greene" /></g><Big x={430} y={430} s={4}><Glass steam frame={f} /></Big>
  <g transform="translate(265,-250) rotate(7)"><R x={-20} y={-100} w={330} h={210} c="#EFDDB4" /><text x={145} y={34} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={112} fill="#A93A28" opacity={f >= at(cue(12, 'law')) ? 1 : 0}>Law 3</text></g></Table></Shot>);
const S37b = take(({ f, u }) => <Shot cam={mv({ x: -60, y: 190, z: -640 }, { x: -40, y: 215, z: -580 }, u)} light="stall"><Table seed={9} c="#9A633A"><g transform="rotate(-5) translate(-90,0)"><Book title={['The', '48 Laws', 'of Power']} author="Robert Greene" /></g><Big x={430} y={430} s={4}><Glass steam frame={f + 90} /></Big></Table></Shot>);
const S38 = take(({ f, u }) => <Shot cam={mv({ x: 34, y: -586, z: -46 }, { z: -34 }, u)} light="night"><Room frame={f + 60} soft={6} inside={<Who look={nila} x={40} z={110} frame={f} detail={1.6} pose={kfPose(f, [[0, { ...EMO.thinking, yaw: -26, body: -14, pitch: 0.35, eyeY: 0.6, blink: 0 }], [16, { ...EMO.thinking, yaw: -8, pitch: 0, eyeY: 0, eyeX: 0.3 }], [32, { ...EMO.sly, lids: 0.3, eyeX: 0.45, smile: 0.42 }]])} />} /></Shot>);

// ---- 13. a plan is like tea
const Lidded: React.FC<{ f: number; lid: number; big: number }> = ({ f, lid, big }) => <Big y={-236} s={1.45}><Steam x={-74} y={-70} frame={f} s={0.4} o={0.35} /><Steam x={72} y={-70} frame={f + 30} s={0.36} o={0.3} />{big > 0 && <Steam x={-26} y={-70} frame={f * 1.4} s={1.35} w={1.8} o={0.95 * big} n={8} />}<Pot y={0} w={150} h={84} c="#A9743E" lid={lid} frame={f} /></Big>;
const S39 = take(({ f, u, at }) => { const h = at(cue(13, 'lid')), r = Math.sin(f * 1.5) * 0.012; return <Shot cam={mv({ x: 50, y: -430, z: -330 }, { z: -260, y: -420 }, u)} light="stall"><Stall frame={f} corner="menu" things={false} inside={<Who look={nilaShop} x={190} z={170} frame={f} pose={{ ...EMO.warm, yaw: -24, body: -14, pitch: 0.5, eyeY: 0.4, lhx: kf(f, [[h - 14, -80], [h, -158]]), lhy: kf(f, [[h - 14, -300], [h, -392]]), rhx: 70, rhy: -290 }} handL="flat" />}><At z={20}><Lidded f={f} lid={r} big={0} /></At></Stall></Shot>; });
const S39b = take(({ f, u }) => { const press = kf(f, [[0, -60], [9, 0, E.back]]), jit = Math.sin(f * 1.7) * 0.02 * ramp(f, 12, 30); return <Shot cam={mv({ x: 70, y: -440, z: -230 }, { z: -185 }, u)} light="stall"><Stall frame={f} corner="menu" things={false} inside={<Who look={nilaShop} x={175} z={170} frame={f} pose={{ ...EMO.sly, yaw: -26, body: -16, pitch: 0.3, lhx: -200, lhy: -370 + press, lean: -5, rhx: 70, rhy: -290 }} handL="flat" />}><At z={20}><Lidded f={f + 60} lid={jit} big={0} /></At></Stall></Shot>; });
const S40 = take(({ f, u }) => <Shot cam={mv({ x: 60, y: -480, z: -480 }, { y: -520, z: -430 }, u)} light="dawn"><Stall frame={f} corner="menu" things={false} inside={<Who look={nilaShop} x={210} z={170} frame={f} pose={{ ...EMO.happy, open: 0.15, yaw: -22, body: -14, lhx: kf(f, [[0, -150], [10, -134, E.out]]), lhy: kf(f, [[0, -440], [10, -470, E.out]]), rhx: 70, rhy: -290 }} handL="grip" />}><At z={20}><Lidded f={f + 20} lid={ramp(f, 0, 10, E.out) * 0.62} big={ramp(f, 2, 14)} /></At></Stall></Shot>);
const S41 = take(({ f, u }) => <Shot cam={mv({ x: 300, y: -590, z: -620 }, { x: 250, y: -640, z: -960 }, u, E.out)} light="dawn"><Shop f={f} front pose={{ ...EMO.happy, yaw: 20, lhx: -60, lhy: -270, rhx: 110, rhy: kf(f, [[0, -330], [20, -430, E.back], [70, -420], [90, -330]]), ...nod(f, 10) }} handR="grip" holdR={cup}>
  <At x={250} y={-250} z={400}><Steam frame={f} s={1.7} w={1.6} o={0.7} n={8} /></At><Folk f={f} list={[[6, 640, 220, -20], [13, 760, 180, -30], [22, 880, 210, -40], [29, 1000, 170, -40]]} mood={{ smile: 0.6 }} /><Who look={uncle} x={520} z={190} frame={f} pose={{ ...EMO.warm, yaw: -24, body: -150, ...G.rest }} />
  <Who look={armanApron} x={60} z={90} frame={f} pose={{ ...EMO.happy, yaw: -26, body: -14, ...chat(f, 3, 1.2), lhx: -140, lhy: -400, rhx: 150, rhy: -560 + Math.sin(f / 4) * 16, lean: -2 }} handL="open" handR="spread" /><Who look={auntie} x={-240} z={130} frame={f} pose={{ ...EMO.curious, ...walk(f, { dir: 1, cps: 0.6, stride: 70 }).pose }} /><Passer f={f} n={17} x={-900} z={230} /></Shop></Shot>);

export const LIST: [TShot, number][] = [
  [S01, 0], [S02, cue(1, 'wanted')], [S03, cue(1, 'only')], [S04, cue(1, 'kept')],
  [S05, ps(2)], [S06, cue(2, 'the')], [S07, cue(2, 'even')],
  [S08, ps(3)], [S09, cue(3, 'cut')], [S10, cue(3, 'why')],
  [S11, ps(4)], [S12, cue(4, 'offered')],
  [S13, ps(5)], [S14, cue(5, 'too')], [S15, cue(5, 'too', 1)], [S16, cue(5, 'too', 2)],
  [S17, ps(6)], [S17b, ps(6) + 0.95], [S18, cue(6, 'with')], [S19, cue(6, 'neighbour')],
  [S20, ps(7)], [S21, cue(7, 'she')], [S22, cue(7, 'she', 1)], [S23, cue(7, 'how')], [S24, cue(7, 'who')], [S25, cue(7, 'when')],
  [S26, ps(8)], [S27, cue(8, 'wrote')], [S28, cue(8, 'saved')],
  [S29, ps(9)], [S30, cue(9, 'shutter')], [S31, cue(9, 'the', 2)],
  [S32, ps(10)], [S33, cue(10, 'you')], [S34, cue(10, 'she')],
  [S35, ps(11)], [S36, cue(11, 'now')],
  [S37, ps(12)], [S37b, cue(12, 'by')], [S38, cue(12, 'conceal')],
  [S39, ps(13)], [S39b, cue(13, 'keep')], [S40, cue(13, 'then')], [S41, cue(13, 'whole')],
];
export const Video: React.FC<{ layers?: number; clean?: boolean }> = (p) => <Frame conf={conf} {...p}><Film list={LIST} /></Frame>;
void [Cross, Glow, R, Room, blend, dark, lite, pop, rnd];
