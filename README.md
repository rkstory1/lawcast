# lawcast

A Claude Code skill that turns one law, life lesson or psychology idea into a short animated story: warm painted comic
panels, natural-looking people who talk, walk and react, a new shot every couple of seconds on the spoken word, a serif
title above the picture and karaoke words under it. It makes 9:16 Shorts and a 16:9 version from the same scenes. Every
picture is drawn and animated in code by Claude Code.

## Install
```
git clone https://github.com/rkstory1/lawcast.git ~/.claude/skills/lawcast
```
Then in Claude Code, say: **make a lawcast video about ...**

Claude checks your computer and installs what is missing (Node, ffmpeg, Python packages, Remotion), then asks for your
OK at each step: topic and titles, script, voice (record your own or use ElevenLabs), look, sound, render.

Needs macOS or Linux (Windows through WSL). ElevenLabs is optional and uses credits from your own account. Extra music
is yours to supply. Remotion has its own licence terms: check them at remotion.dev if you use it for a company.

## Licence
MIT. The fonts (Instrument Serif, Poppins, Caveat) are under the SIL Open Font Licence and load from Google Fonts.
