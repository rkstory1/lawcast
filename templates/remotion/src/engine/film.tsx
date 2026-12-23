// Small helpers that keep the shots of a film short to write.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { E, Ease, P, clamp, lerp } from './core';
import { Look } from './look';
import { Person, PersonProps } from './Person';
import { At, Cam } from './stage';
import { END, Shot, useShot } from './time';

export type Take = { f: number; t: number; len: number; u: number; at: (sec: number) => number };
/** one shot: f = frame since it started, t = time in the film (s), u = 0..1 through the shot, at(cue(...)) = frame of a spoken word */
export const take = (fn: (k: Take) => React.ReactNode): Shot => ({ start, end }) => { const s = useShot(start, end); return <>{fn({ ...s, u: clamp(s.f / Math.max(1, s.len)) })}</>; };
/** camera move from a to b over the shot */
export const mv = (a: Cam, b: Partial<Cam>, u: number, e: Ease = E.soft): Cam => { const o: any = { ...a }; for (const k of Object.keys(b)) o[k] = lerp((a as any)[k] ?? (k === 'f' ? 1 : 0), (b as any)[k], e(clamp(u))); return o; };
/** a person standing at (x, z) in the set. far = 0..1 fades them toward the haze and draws less detail */
export const Who: React.FC<Omit<PersonProps, 'x' | 'y'> & { look: Look; x?: number; y?: number; z?: number; pose?: P; blur?: number }> = ({ x = 0, y = 0, z = 0, blur, ...p }) => <At x={x} y={y} z={z} blur={blur}><Person {...p} /></At>;
/** the film: [Shot, start time] in order; each shot lasts until the next one starts, always a hard cut */
export const Film: React.FC<{ list: [Shot, number][] }> = ({ list }) => <AbsoluteFill>{list.map(([S, a], i) => { const b = i + 1 < list.length ? list[i + 1][1] : END, A = i ? Math.round(a * 30) : 0, B = i + 1 < list.length ? Math.round(b * 30) : Math.ceil(END * 30) + 1; return <Sequence key={i} from={A} durationInFrames={Math.max(1, B - A)}><S start={A / 30} end={B / 30} /></Sequence>; })}</AbsoluteFill>;
