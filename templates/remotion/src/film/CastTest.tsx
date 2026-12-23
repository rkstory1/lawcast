// The cast sheet: look at it before writing the film. Every character, full size, in the light of the film.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EMO } from '../engine/acting';
import { CAST } from '../engine/cast';
import { Person } from '../engine/Person';
import { At, Stage } from '../engine/stage';
export const CastTest: React.FC = () => { const f = useCurrentFrame(), n = Object.keys(CAST), m = Object.values(EMO); return <AbsoluteFill><Stage W={1920} H={1080} cam={{ x: 0, y: -330, z: -1250 }} bg="#CFA468">{n.map((k, i) => <At key={k} x={(i - (n.length - 1) / 2) * 205}><Person look={CAST[k]} frame={f + i * 20} pose={{ ...m[i % m.length], yaw: i % 2 ? -28 : 28, body: i % 2 ? -18 : 18 }} /></At>)}</Stage></AbsoluteFill>; };
