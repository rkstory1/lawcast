# Lessons: mistakes already made with this pipeline

## People
- A person inside a person's place vanishes: `Who` inside Street's `inside` is an `At` in an `At`. Use `Person` there.
- A hand at the chin: the forearm must be drawn over the shawl and the sleeve must end at the elbow. The engine does it
  for raised arms; check a new clothes type with this pose first.
- Small eyes and cheek lines made a young woman look sixty. Bigger eyes, no folds, age under 0.1.
- Arms hanging "naturally" at x 50 push the elbows out like a wrestler. Use 86 or more.
- Hands behind a walking man look like a prisoner. Let `walk` swing them.
- After the first gesture people froze. The engine now shifts weight and glances by itself, but the story still needs a
  second action in any shot over 2 s.
- An open hand in front of a sign hides the word the shot is about. Move the person, not the sign.

## Colour and light
- Multiply light over ochre walls goes muddy brown fast: keep the middle of the light close to white.
- Teal shade has to be in the paint too, not only in the light.

## Shots
- A close-up of the book for 6 s was the slowest place in the film: cut in closer on the author's name.
- Drawing six crosses one after another needs about 1.5 s in all; slower and the cut comes first.
- Check each shot at 6% and 95%: a pose that is right in the middle is often broken at the ends.

## Making it
- `render.mjs` is run from `remotion/`, scale first: `node render.mjs 1 Short`.
- A stalled "Waiting for root component" is a sleeping display or a busy computer: `caffeinate -d`, then `CONC=2`.
- Never use the browser the user has installed for renders; Remotion brings its own.
- One wrong import stops every frame: after editing the engine, render one still before a long render.
- Whisper writes names its own way; voice.py keeps the script's spelling, so cues still work.

## From the last pass
- Beside the reference, our first crowd was six people and a flat street. What fixed it: three rows of people, two blurred
  heads in front, someone pointing, leaves drawn as leaves, and small shops, papers, pipes and bricks along the lane.
- `shake` over 2 makes the flash check report a false hit, and looks nervous.

## From the polish pass
- Hand on hip: the elbow may not go higher than the ribs, or the shoulder turns into a wing. `ik` holds it down now.
- `beats` and `nod` used to slide a planted hand off the hip. A hand with its wrist set (`lw`, `rw`) stays put now.
- Folded arms need both hands seen: the far arm is drawn in front of the chest when its hand works there.
- Sadness is in the lids and the lower lip more than the mouth corners: `EMO.sad` lowers the outer lid and lifts `lip`.
- Ink round dark hair must be darker than the hair, or a close-up shows a red edge round every lock.
- A pencil lies between thumb and first finger: the thumb is drawn over it, close behind the fingertip. The hand called `pen` is only right with a
  `Pen` in it; use `grip` for a hand that drops something.
- Something in front of the lens at counter height is out of frame in a close shot. Look at the still, then raise it.
