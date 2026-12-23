# Shots and acting

- A new shot every 1.5 to 3 s. Under 1.2 s only for a deliberate run of three ("too risky, too small, too late").
  Over 3.5 s needs a second action inside it, or split it.
- Change size every cut: wide, medium, close, thing. Never two shots of the same size and side in a row.
- Hard cuts, or `wipe` on `Shot`. Never fade one person into another.
- The camera always moves a little (`mv(a, b, u)`), and the front layer moves more than the back one.
- The action lands on its word: shot starts with `cue(n, 'word')`, moves inside it with `at(cue(...))`.

## People act
- **The speaker:** mouth on the narrator's words (`say(t)`) when the line is his, `chat(f)` when he only talks.
  Hands through `beats(f, base)`, and one bigger gesture on the key word.
- **The listener does something too:** a look to the side, a nod, folded arms, a brow. A listener who stands still kills a shot.
- **Three poses per shot:** start, action, settle. Anticipation first: a small move the other way, then the move (`E.back`).
- Eyes move before the head, the head before the body.
- Walks: `walk(f)` returns the pose and `dx`; move the person by `dx` or the feet slide.
- Hands always hold, touch, point or rest on something. A hand floating at the hip looks like a puppet.
- Keep a hand 90 or more from the middle when the arm hangs; closer than that, the elbow sticks out.
- Backgrounds live: steam, a swinging lamp, birds, washing, one passer-by. One or two, not all.
- Close-ups of things (a list, a notebook, a coin, the book) give the eye a rest from faces: about one shot in six.
