# Sound

Everything except the voice and the user's own music is made by `sfx.py` from noise and tones.
- Beds (looped): street boil night tune rain wind sea surf water room. `tune` is a slow plucked melody.
- Effects: clink coin pencil shutter steps bird paper pour lid whoosh thunder hit wood creak splash stamp pop tick chime
  bell hammer gull rise.
- project.json: `"beds": [{"name": "street", "from": 0, "to": "8:at", "db": -34}]`,
  `"sfx": [{"name": "shutter", "at": "9:shutter", "off": 0.1, "db": -15}]`. Times are seconds or `part:word[:n]`.
  `db` for a bed is its loudness (LUFS, about -27 to -40), for an effect its peak.
- `"file": "sfx/mine.wav"` plays the user's own sound.
- Music: a file the user has the rights to, in `music/`, named in `"music"`; `music_lufs` -23 sits under the voice and
  ducks while someone speaks. Then take the `tune` bed out. Check it with `./py voiceband.py music/x.mp3`.
- Give the turn of the story the loudest effect, and let it be quieter just before it.
