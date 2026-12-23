# Build your own set

A set is one function that draws a place from far to near, so any camera in it shows depth. Put it in
`remotion/src/film/place.tsx`. First look if `Shop` / `ShopFront` (engine/shop.tsx) with other words, stock and wall colour is
enough: most stories need one inside and one outside.

**Three depths, always:** the back wall (z 300 to 450), the people and their furniture (z -50 to 150), something near the
lens (z -250 or less, or `Fore`). A flat wall with people in front of it looks like a stage.

```tsx
// a barber's: back wall, floor, a mirror shelf, one chair, a slot for people behind and in front of the chair
import React from 'react';
import { L3, Ln, Q3, R, Sh, Stains, dark, lite } from '../engine/draw';
import { C } from '../engine/palette';
import { Lamp, Paper } from '../engine/props';
import { Stock, WallClock } from '../engine/shop';
import { At, Glow } from '../engine/stage';

const WALL = '#B9826A';
export const Barber: React.FC<{ frame: number; back?: React.ReactNode; children?: React.ReactNode }> = ({ frame, back, children }) => <g>
  {/* 1. the back wall, much bigger than the picture, or its edge shows when the camera pulls back */}
  <At z={420}><R x={-1500} y={-2200} w={3000} h={2200} c={WALL} /><Stains x={-900} y={-1100} w={1900} h={700} c={WALL} seed={4} n={14} />
    <R x={-1500} y={-300} w={3000} h={300} c={C.tealD} /><R x={-1500} y={-314} w={3000} h={16} c={lite(C.wood, 0.2)} />
    {/* 2. what tells us where we are: big, simple, at head height (y -450 to -800) */}
    {[-330, 60].map((x) => <g key={x}><R x={x} y={-800} w={270} h={330} c={C.woodD} /><R x={x + 16} y={-784} w={238} h={298} c="#BFD0C4" /><Sh w={0} p={[[x + 40, -500], [x + 130, -784], [x + 180, -784], [x + 90, -500]]} c="#FFFFFF" o={0.35} /></g>)}
    <Stock kind="jars" x={-350} y={-400} w={700} seed={3} /><WallClock x={430} y={-740} k={0} frame={frame} h={4.3} /><Paper x={-520} y={-760} w={96} h={130} r={-2} /></At>
  {/* 3. the floor runs towards us: Q3 and L3 take [x, y, z] */}
  <Q3 p={[[-1300, 0, 420], [1300, 0, 420], [1300, 0, -700], [-1300, 0, -700]]} c="#8E6242" />
  <L3 l={[-600, -300, 0, 300, 600].map((x) => [[x, 0, 420], [x, 0, -600]] as any)} o={0.35} />
  <Glow x={0} y={-780} z={200} r={520} o={0.35} />
  {back}
  {/* 4. furniture between the people */}
  <At z={60}><R x={-70} y={-190} w={140} h={36} c={C.red} /><Sh round p={[[-56, -186], [-66, -300], [-58, -404], [0, -420], [58, -404], [66, -300], [56, -186], [0, -182]]} c={dark(C.red, 0.1)} w={1.1} /><Sh round p={[[-30, -424], [-32, -462], [0, -472], [32, -462], [30, -424], [0, -420]]} c={C.red} /><R x={-12} y={-154} w={24} h={140} c="#8E8A7C" /><R x={-60} y={-16} w={120} h={16} c="#6E6A5E" /><Ln p={[[-86, -250], [-70, -262], [70, -262], [86, -250]]} w={3} o={1} a={1} b={1} /></At>
  {children}
  <At z={150}><Lamp x={0} y={-1060} len={170} swing={Math.sin(frame / 22) * 3} c={C.mustard} /></At>
</g>;
```

Then `<Shot cam={{ x: 0, y: -480, z: -620 }} light="stall"><Barber frame={f} back={...}><Who ... z={-40} /></Barber></Shot>`.

**Rules that save a second pass**
- Sizes: a door 580 high, a table 200, a counter 246, a shelf board every 150, a window sill 330, a head at 590.
- Draw order is z order: far first. `back` before the furniture, `children` after it.
- Keep the wall behind the heads quiet and lighter or darker than the hair; nothing vertical straight behind a head.
- Shop names and posters go above y -700, or heads cover them. Words on a sign are real words of the story.
- 6 to 10 kinds of things in the room, 2 or 3 of them only possible in this place. More of the same thing reads as rich
  (a shelf of twenty jars), one lonely thing reads as empty.
- Wall colour against the clothes: teal or green walls for warm clothes, ochre or clay walls for blue and white ones.
- Vary it with props (`mood`, `door`, `wall`), not with copies, and give it a second corner for medium shots.
- A thing people touch (money, a clock, a cup) must look the same in every shot: one component, used everywhere, and
  bigger in a close-up through `<Big s={3.4}>` on a `Table`.
- Small moving parts bring it to life: a lamp that swings, a pendulum, a curtain (`noise(frame / 26, seed) * 3`). Slow.
- Look at the empty set wide, medium and close before anybody stands in it: `./py stills.py shots`.
