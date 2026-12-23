# The kit (remotion/src/engine)

**World.** A grown-up is 650 units tall. Origin on the ground, x right, y down (so up is negative), z away from us.
Heads are near y -590, shoulders -480, belt -335. The camera is `{x, y, z, f}`: z -1100 wide, -500 medium, -250 close.

```tsx
const S05 = take(({ f, t, u, at, len }) =>          // f frame in the shot, t film seconds, u 0..1, at(sec) film time -> frame
  <Shot cam={mv({ x: 0, y: -540, z: -520 }, { z: -440 }, u)} light="stall">
    <Stall frame={f} inside={<Who look={boss} x={-120} z={150} frame={f} pose={{ ...EMO.stern, yaw: 30, ...G.fold }} />}>
      <Who look={arman} x={160} z={60} frame={f} pose={{ ...EMO.happy, ...say(t), ...beats(f, G.open) }} handR="open" />
    </Stall>
  </Shot>);
```

- **Who** = a `Person` standing at x, z. Props: `look pose handL handR holdL holdR detail tone blur`. Hands: relax open point
  fist grip flat spread pen thumb present pinch. `tone` washes far people into the air colour.
- **Pose numbers:** `yaw` head and `body` in degrees (0 front, 90 side, 180 back), `pitch` 0..1 (looking down), `tilt lean`
  degrees, `lhx lhy rhx rhy` hands and `lfx lfy rfx rfy` feet measured from the ground between the feet,
  `hipX hipY shrug headX headY`, face: `smile open round lids wide browUp browIn eyeX eyeY blush tear`.
  Finer face numbers: `lip` pushes the lower lip up, `skew` pulls the mouth to one side, `browSk` lifts one brow.
- **acting.ts:** `EMO` faces (happy warm sly neutral curious thinking doubtful worried sad shocked stern bored proud),
  `G` arm positions (`G.hips`, `G.fold`, `G.clasp`, `G.open`, `G.rest`), `kfPose(f, [[0, pose], [14, pose, E.back]])`, `say`, `chat`, `beats`, `nod`,
  `shake`, `blend`, `walk`, `walkZ`, `sit`. Order matters: spread `nod` and `beats` last.
- **sets.tsx:** `Street` (tea stall left, shop with a shutter right: `stall sign shutter poster shopLit mood`; `stall` and `sign` are the words on the two boards), `Alley`, `Stall`
  (behind the counter), `Room` (a desk at night). `mood`: day dawn dusk night.
  `Stall` has four corners so a place can come back without repeating: `corner="shelves"`, `"window"`, `"door"`, `"menu"`;
  `things={false}` clears the counter. `soft={2..6}` on Stall, Street, Alley and Room blurs the set behind a close-up.
  `<Fore kind="jars|kettle|cups|glasses|plant|cloth" x y z s blur frame={f} />` is a blurred thing in front of the lens; in a
  close shot raise `y` until its top shows in the frame.
  `inside` and `inShop` of Street take a plain `<Person>`; `inside` of Stall and Room takes a `<Who z={150}>`.
- **props.tsx:** Jar Box Glass Steam Kettle Pot Stove Lamp Tin Stool Bench Plant Crate Can Paper Shutter Window Balcony
  Awning Pipe Pole Tree Ladder Scooter Birds Leaves Dust.
- **closeups.tsx:** `Table` with things on it, `Reach` (a big arm and hand), `Pen` + `penWrist`, `Written` handwriting,
  `Roster`, `Notebook`, `Coin`, `Book`, `Cross`.
- **stage.tsx:** `At` puts anything at x y z (with blur), `Big` a prop at close-up size, `Glow` a pool of light.
- **draw.tsx:** `Sh` a filled shape with an ink line, `Ln` a line, `R` a rough rectangle: build new props and sets from these.
- **cast.ts:** `CAST` and `crowd(n)`, a different passer-by for every number.
- **timing:** `ps(n)`, `pe(n)`, `cue(n, 'word', k)` (k = 1 is the second time it is said).

**Test sheets.** `FaceTest`, `PoseTest` and `PenTest` (PoseTest.tsx) are compositions for judging the engine on its own:
`node stills.mjs PoseTest 1 out/test 0.5`.

**Layers.** `LAYERS=0 PNG=1 node stills.mjs Short 2 out/look 8.6` draws a frame with only part of the look:
0 flat colours, 1 plus ink lines, 2 plus shadow and light on people and objects, 3 everything (lamp glow, warm-to-cool light,
wall stains, brush and paper texture, grain, dark edges). Handy for a making-of, and to see which layer is at fault.

A new story needs its own place: copy `Room` or `Stall`, change what is on the walls, and draw 4 to 6 props that belong there.
