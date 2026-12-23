// The acting sheet: every face of EMO, large, and the arm poses that are easy to get wrong. Look at it after any change
// to Person, Head or Hand:  node stills.mjs FaceTest 1 out/faces 0.5   and   node stills.mjs PoseTest 1 out/poses 0.5
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EMO, G } from './acting';
import { CAST } from './cast';
import { Pen, Reach } from './closeups';
import { HandKind } from './Hand';
import { Person } from './Person';
import { At, Stage } from './stage';
const BG = '#9DB0A6';
export const FaceTest: React.FC = () => { const f = useCurrentFrame(), n = Object.keys(EMO), who = [CAST.arman, CAST.nila, CAST.boss, CAST.owner]; return <AbsoluteFill style={{ background: BG }}>{n.map((k, i) => <div key={k} style={{ position: 'absolute', left: (i % 5) * 384, top: Math.floor(i / 5) * 360, width: 384, height: 360, overflow: 'hidden' }}><Stage W={384} H={360} cam={{ x: 0, y: -585, z: -190 }} bg={BG}><At><Person look={who[(i + Math.floor(i / 5)) % 4]} frame={f + i * 20} detail={1.6} pose={{ ...EMO[k], yaw: i % 2 ? -26 : 26, body: i % 2 ? -14 : 14, blink: 0 }} /></At></Stage><div style={{ position: 'absolute', left: 10, top: 6, font: '600 22px sans-serif', color: '#2A1A20' }}>{k}</div></div>)}</AbsoluteFill>; };
const ROW: [keyof typeof CAST, any, HandKind?, HandKind?][] = [['boss', { ...EMO.stern, ...G.fold, yaw: 30, body: 24 }], ['boss', { ...EMO.stern, lhx: -72, lhy: -344, lw: -38, rhx: 130, rhy: -430, yaw: 30, body: 20 }, 'relax', 'open'], ['arman', { ...EMO.doubtful, ...G.hips }], ['nila', { ...EMO.thinking, ...G.fold, yaw: -20, body: -16 }], ['spark', { ...EMO.curious, ...G.hips, rhx: 96, rhy: -600, rw: 0, yaw: -30, body: 20 }, 'relax', 'grip'], ['rival', { ...EMO.bored, ...G.shrug }, 'open', 'open'], ['auntie', { ...EMO.worried, ...G.hips, yaw: 30, body: 24 }]];
export const PoseTest: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><Stage W={1920} H={1080} cam={{ x: 0, y: -330, z: -1250 }} bg={BG}>{ROW.map(([k, p, l, r], i) => <At key={i} x={(i - 3) * 245}><Person look={CAST[k]} frame={f + i * 20} pose={p} handL={l} handR={r} /></At>)}</Stage></AbsoluteFill>; };
/** the pencil hand, large: the fingers must close on the pencil */
export const PenTest: React.FC = () => <AbsoluteFill><Stage W={1920} H={1080} cam={{ x: 0, y: 0, z: -1000 }} bg="#EADFC8"><Reach x={560} y={620} ang={-148} look={CAST.nila} kind="pen" s={4.4} hold={<Pen />} /><Reach x={1420} y={620} ang={-142} look={CAST.boss} kind="pen" s={4.4} hold={<Pen c="#A93A28" />} /></Stage></AbsoluteFill>;
