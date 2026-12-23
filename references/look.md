# The look: warm painted comic

Judge colour first, then faces, then hands, then the set. Put a full-size frame beside pictures you admire, and be honest.

- **Colour.** Ochre, rust, mustard and cream in the light; teal and dark brown in the shade (`palette.ts`). One warm light
  source per shot (`LIGHTS` in frame.tsx: day, shade, stall, dusk, dawn, night). One strong accent per frame.
  If everything is orange, nothing is warm: keep a teal wall, shawl or door in the picture.
- **Cool shade, clean skin.** Shadows go to plum and blue grey, never brown. A thin sheet of pale air lies behind the main
  people, so they stand out from the wall. Outdoor walls are warm, so give indoor walls sage, teal or grey blue.
- **Real close-ups.** Two or three times in a film let one face fill the picture: camera about 145 units from the face,
  `detail={1.6}`, `soft={6}` on the set, and a slow change of feeling (worried to sad, thinking to sly).
- **Line.** Fine dark brown ink, never black, width that swells and thins. `Sh`, `Ln` and `R` in draw.tsx do it. Lines get
  thinner with distance by themselves. A prop made big for a close-up goes in `Big`, or its lines turn fat.
- **Texture.** `paint.py` makes the brush and paper pictures in `remotion/public/`. Walls get stains, cracks, bare brick.
- **Dense sets.** Every wall has something on it: shelves, wires, washing, a balcony, papers, plants, a pipe. An empty
  third of the frame looks cheap. In close-ups, a blurred shoulder or awning in front gives depth.
- **People.** About 6.4 heads tall, everyday clothes, ages from young to old. Give each one a `Look` in cast.ts: one strong
  clothes colour nobody else wears, one thing only they have (glasses, cap, braid, apron). Young faces need few lines:
  keep `age` under 0.15 or they look tired.
- **Title.** 2 to 4 words, one yellow. Words under the panel, never over people. In 16:9 the words sit low on the picture,
  so keep hands and faces out of the bottom fifth.
