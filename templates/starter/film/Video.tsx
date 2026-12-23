// Your film: one list of [shot, start]. A shot runs until the next one starts. Read SKILL/references/kit.md and shots.md.
import React from 'react';
import conf from '../conf.json';
import { EMO, G, beats, say } from '../engine/acting';
import { CAST } from '../engine/cast';
import { Film, Who, mv, take } from '../engine/film';
import { Frame, Shot } from '../engine/frame';
import { Street } from '../engine/sets';
import { ps } from '../engine/time';

const S01 = take(({ f, t, u }) => <Shot cam={mv({ x: 0, y: -520, z: -900 }, { z: -760 }, u)} light="day"><Street frame={f}>
  <Who look={CAST.nila} x={0} z={60} frame={f} pose={{ ...EMO.warm, ...say(t), ...beats(f, { ...G.clasp }, 2) }} />
</Street></Shot>);

export const LIST: any[] = [
  [S01, 0],
  // [S02, cue(1, 'word')],   the second shot starts when part 1 says "word"
  // [S03, ps(2)],            the third starts with part 2
];
void ps;
export const Video: React.FC<{ layers?: number; clean?: boolean }> = (p) => <Frame conf={conf as any} {...p}><Film list={LIST} /></Frame>;
