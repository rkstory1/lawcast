# The look: warm painted comic

Judge colour first, then faces, then hands, then the set. Put a full-size frame beside pictures you admire, and be honest.

- **Colour.** Ochre, rust, mustard and cream in the light; teal and dark brown in the shade (`palette.ts`). One warm light
  source per shot (`LIGHTS` in frame.tsx: day, shade, stall, dusk, dawn, night). One strong accent per frame.
  If everything is orange, nothing is warm: keep a teal wall, shawl or door in the picture.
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
