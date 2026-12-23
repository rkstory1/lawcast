import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Frame, Shot } from './engine/frame';
import { Alley, Room, Stall, Street } from './engine/sets';
import { At } from './engine/stage';
import { Person } from './engine/Person';
import { CAST, crowd } from './engine/cast';
import { EMO, G, chat, sit, walk } from './engine/acting';
export const SetTest: React.FC = () => { const f = useCurrentFrame(), n = Math.floor(f / 30); const A = CAST;
 const s = [
  <Shot cam={{ x: -60, y: -520, z: -900 }} light="day"><Street frame={f} inside={<Person look={A.boss} frame={f} legs={false} pose={{ ...EMO.stern, lhx: -40, lhy: -260 }} />}><At x={-150} z={150}><Person look={A.arman} frame={f} pose={{ ...EMO.happy, body: 20, yaw: 35, ...G.pointR }} handR="point" /></At><At x={170} z={120}><Person look={A.nila} frame={f} pose={{ ...EMO.neutral, body: -20, yaw: -30, ...G.clasp }} /></At></Street></Shot>,
  <Shot cam={{ x: 400, y: -420, z: -420 }} light="dawn"><Street frame={f} mood="dawn" shutter={1} shopLit={1} sign="Nila's Tea" inShop={<Person look={{ ...A.nila, apron: '#E3C98F', shawl: undefined }} frame={f} legs={false} pose={{ ...EMO.warm, lhx: -60, lhy: -250, rhx: 60, rhy: -250 }} />}><At x={120} z={120}><Person look={A.arman} frame={f} pose={{ ...EMO.shocked, body: 140, yaw: 95 }} /></At></Street></Shot>,
  <Shot cam={{ x: -20, y: -500, z: -560 }} light="stall"><Stall frame={f} inside={<><At x={-90} z={150}><Person look={A.boss} frame={f} legs={false} pose={{ ...EMO.stern, yaw: 30, body: 20, lhx: -150, lhy: -290 }} /></At><At x={210} z={150}><Person look={A.nila} frame={f} legs={false} pose={{ ...EMO.curious, yaw: -40, body: -25, ...G.chin }} /></At></>} /></Shot>,
  <Shot cam={{ x: 0, y: -520, z: -720 }} light="day"><Alley frame={f}>{[0,1,2,3,4,5,6,7].map((i) => <At key={i} x={-420 + i * 120} z={560 - (i % 3) * 80}><Person look={crowd(i + 3)} detail={0.3} frame={f} pose={{ ...EMO.worried, yaw: i < 4 ? 25 : -25, ...chat(f, i) }} /></At>)}<At x={-10} z={120}><Person look={A.arman} frame={f} pose={{ ...EMO.worried }} /></At><At x={-230} z={-120}><Person look={A.uncle} frame={f} pose={{ ...EMO.stern, body: 30, yaw: 42, open: .5, rhx: 130, rhy: -430 }} handR="point" /></At><At x={270} z={-140}><Person look={A.owner} frame={f} pose={{ ...EMO.worried, body: -30, yaw: -40, lhx: -60, lhy: -640 }} /></At></Alley></Shot>,
  <Shot cam={{ x: -20, y: -470, z: -640 }} light="night"><Room frame={f} inside={<At x={40} z={120}><Person look={A.nila} frame={f} legs={false} pose={{ ...EMO.neutral, pitch: 0.5, yaw: -20, body: -10, rhx: 40, rhy: -290, lhx: -70, lhy: -285 }} handR="pen" /></At>} /></Shot>,
  <Shot cam={{ x: -100, y: -420, z: -760 }} light="dusk"><Street frame={f} mood="dusk"><At x={-560} z={260}><Person look={A.owner} frame={f} pose={{ ...sit(1), ...EMO.warm }} /></At><At x={100} z={0}><Person look={A.arman} frame={f} pose={{ ...EMO.sad, ...walk(f).pose }} /></At></Street></Shot>,
 ]; return <Frame conf={{ title: 'Conceal your *intentions*', handle: '@yourchannel' }}>{s[n % s.length]}</Frame>; };
