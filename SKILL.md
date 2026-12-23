---
name: lawcast
description: Make animated story Shorts that teach one law, life lesson or psychology idea ("Law 3 - conceal your intentions", "the spotlight effect", "why quiet people win") in a warm painted comic style. Natural-looking people with real faces and hands talk, walk, gesture and react in dense street, shop and room sets, with a new shot every 2 seconds on the spoken word, a serif title above the picture and karaoke words under it. Everything is drawn and animated by Claude Code in code (SVG + Remotion); no picture or video generator is used. The voice is the user's own recording or ElevenLabs. Renders 9:16 (1080x1920) and 16:9 (1920x1080). Guides the user step by step and waits for their OK at each gate - setup, topic and titles, script, voice, look, film, sound, render. Use it whenever the user asks for a lawcast video, a 48 Laws of Power Short, an animated psychology, stoic, self-help or life lesson story, or a comic style story Short.
---

# lawcast: one idea, told as a short animated story

You (Claude) run the whole pipeline; the user decides. At each gate show the result, ask one clear question and wait.
If the user says "do it all", merge the gates, but still stop before anything that costs money (voice credits) unless
they already agreed to the cost. Use plain, friendly words, and say what you are about to install or run first.

```
0. Setup     tools, once per computer                          gate: user OKs the install
1. Topic     one idea, 3 titles, the story in 4 lines          gate: user picks
2. Script    our own story, written to be spoken               gate: user approves
3. Voice     the user's own recording, or ElevenLabs           gate: route and cost
4. Look      the cast and the first 10 to 15 s as stills       gate: user OKs the look
5. Film      a shot every 1.5 to 3 s, every action on a word   (stills read at full size, two passes)
6. Sound     street, steam, effects, a quiet tune              gate: user listens
7. Render    video, checks, captions, upload copy              gate: user watches and uploads
```

Paths: `SKILL` = the folder of this file. Video folders live in `$LAWCAST_HOME` (default `~/lawcast-videos`), one per
video. Commands run inside the video folder unless they say `remotion/`. `./py` is the skill's own Python.

## 0. Setup (first time on a computer)
1. `bash SKILL/scripts/setup.sh check` and show the list. When something is missing it also prints how big each part is on
   the disk (about 1 GB for everything, plus a 480 MB speech model the first time a voice is timed).
2. Say what and why: Node.js 20+ and Remotion (the video engine, with its own browser), ffmpeg (audio and video),
   Python 3.9 to 3.13 with numpy and faster-whisper (finds the time of every spoken word on this computer). Show the sizes,
   ask "Shall I install these?", wait for the yes, then `bash SKILL/scripts/setup.sh install --yes`. It takes a few
   minutes: run it in the background and tell the user which of the 3 steps it is on. On a Mac without Homebrew the
   script prints the official command; it needs the user's password, so they run it themselves. Windows: use WSL.
3. Ask for the channel handle **before** the demo, so the demo already carries it, and save `$LAWCAST_HOME/channel.json`:
   `{"handle": "@name", "yellow": "#F5C542", "wpm": 160, "voice": {"voice_id": ""}}`. New videos start with it.
4. `bash SKILL/scripts/setup.sh demo` makes contact sheets of the demo film ("Conceal your intentions", 44 shots,
   estimated timing). Show them: this is the style.

## 1. Topic and titles (gate)
Read `references/research.md` and `references/script.md`. `bash SKILL/scripts/setup.sh new 001-short-name` makes the
folder. Fill `brief.md`, then show: the idea in one sentence of our own, the story in 4 lines, 3 titles, and the 2 to 4
words on the screen with one yellow word (`"title": "Conceal your *intentions*"` in project.json).

## 2. Script (gate)
Write `script.md` (`### NN Title` + one fenced block per part) by the rules in `references/script.md`. Our own story and
people; the law or study is named once with its source; never quote a book beyond the law's title. Show it with the
word count and wait for changes.

## 3. Voice (gate)
Ask which route, and give the cost of B first.
- **A. Own voice (or any audio they have).** One file of the whole script, or one per part, into `voice/orig/`.
- **B1. ElevenLabs connector** (its tools are in your tool list):
  1. `./py script2tts.py` writes `voice/prompt.txt`: all parts in one text, a blank line between them, the [warm] tags kept.
     One take of the whole script keeps one energy; separate parts do not.
  2. Pick a voice with the list voices tool (a warm storyteller, or the `voice_id` in project.json), and tell the user its name.
  3. Call the speech tool with that text as `prompt`, the `voice_id`, model `eleven_v4` and `estimate_only: true`. Show the
     credits, wait for the yes. About 3 credits a word: the demo's 202 words cost 566.
  4. The same call without `estimate_only`, in the same flow, **once**. A repeated call is charged again, so never repeat
     one as a retry: ask the status tool for that run until it says completed. If the call seemed to fail, look there first.
  5. Save the file from its download link: `curl -sSfL -o voice/orig/full.mp3 '<link>'` (the link stops working after a while).
     Only this take may be in `voice/orig/`: `voice.py` joins everything it finds there.
  6. Write the `voice_id` into project.json `"voice"` and into channel.json, so the next video sounds the same.
- **B2. ElevenLabs by API key**, without the connector: `./py script2tts.py && ./py tts.py --estimate`, show it, then the
  user runs `export ELEVENLABS_API_KEY=...` in their own terminal (never in chat, never in a file) and `./py tts.py`.

Then `./py voice.py` (`--fit 68` shortens long pauses and speeds up, 15% at most) and `./py checkcues.py`. Read all of what
it prints. "heard" lines: spellings and numbers are fine, a real misread needs a new take, so ask before spending again.
"WARNING: Whisper did not hear": those times are worked out from the sound, so look at the shot on each of these words; to
set one by hand add `"times": {"8:tick:1": 35.19}` to project.json (part:word:which, seconds in the video) and run it again.
Step 4 can start before the voice exists with `./py est-timeline.py`.

## 4 and 5. Look, then film
Read `references/look.md`, `references/shots.md`, `references/kit.md` and `references/lessons.md` before drawing.
- The film is `remotion/src/film/Video.tsx`: a list of `[Shot, start]`. A shot runs until the next one starts. Starts come
  from the voice: `ps(n)` (part n begins) or `cue(n, 'word')`. A new folder has one placeholder shot.
- The worked example is `SKILL/templates/remotion/src/film/Video.tsx`. Learn from it, then make this story's own people,
  places and acting. Do not ship the demo's scenes in a new video.
- **Cast first:** `cd remotion && node stills.mjs CastTest 1 out/cast 1`, and look at every face at full size.
- **Look gate:** build the first 10 to 15 s, `./py stills.py first 15`, show the sheet, ask "Is this the look?"
- **Places:** `engine/shop.tsx` is a plain shop, counter, money and clocks for any story. For another place read
  `references/sets.md` (build your own set) and put it in `remotion/src/film/`.
- Check every shot at its start, middle and end: `./py stills.py review`. It also checks the code for mistakes, and prints
  which second each picture is. Then open the weak ones alone at full size. Fix, and do the whole pass a second time.
- Motion cannot be judged from single stills: render a draft (`cd remotion && node render.mjs 0.5 Short`) and cut a sheet
  with a frame every 0.4 s. Look for frozen poses, elbows that jump, sliding feet.

## 6. Sound (gate)
Read `references/sound.md`. `./py mix.py` makes the beds, effects and a quiet plucked tune on this computer (no
downloads), adds the user's music if `"music"` names a file they have the rights to, and masters to -14 LUFS. Send
`out/mix.wav` and ask what is too loud or missing: you cannot hear it, the user can.

## 7. Render
```
cd remotion && nohup node render.mjs 1 Short > render.log 2>&1 &     # 1 = 1080p, 2 = 4K; Short or Long
cd .. && bash finish.sh Short                                         # out/<slug>-short.mp4 + flash check
./py srt.py                                                           # out/captions.srt
```
On a Mac put `caffeinate -d` before `node`: a sleeping display can stall the browser. It renders 3 frames at a time in
segments of 15 s (450 frames). `CONC=2` if the computer is busy; `RESUME=1` goes on after a stop. **One shot changed:**
`ONLY=1410 node render.mjs 1 Short` renders only the segment with frame 1410 in it (second x 30), then
`RESUME=1 node render.mjs 1 Short` joins, about a minute in all. If it says "Look at this frame", open those stills: a flash that
returns on the same frames is something shaking in the drawing, not a broken render.
The file is about 1.5 MB a second, right for uploading; `SHARE=1 bash finish.sh Short` adds a small copy to send. Take stills from the final file, read them once more, fill `upload.md`
and show it. The user watches and uploads. Never sign in or upload for them.

## Files
| File | Does |
|---|---|
| `scripts/setup.sh` | check, install, new, demo |
| `scripts/ytsearch.py` | YouTube search results with views, age, length (no API key) |
| `scripts/script2tts.py`, `tts.py` | script to speech parts; ElevenLabs by API (key from the environment) |
| `scripts/voice.py`, `est-timeline.py` | word timings from the real voice, or an estimate |
| `scripts/checkcues.py`, `stills.py`, `sheet.sh` | cue and shot order check; stills and contact sheets (`first`, `shots`, `review`) |
| `scripts/sfx.py`, `mix.py`, `voiceband.py` | synthesised sounds; the -14 LUFS mix; music check |
| `scripts/finish.sh`, `flicker.py`, `srt.py`, `paint.py` | final file; flash check; captions; paint and paper textures |
| `templates/remotion/src/engine/` | people, hands, faces, acting, sets, a neutral shop, props, light, title and words |
| `templates/remotion/src/film/`, `templates/demo/` | the demo film, its script and sound list |
| `templates/starter/`, `templates/project/` | what a new video starts with |
