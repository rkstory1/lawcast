#!/bin/bash
# finish.sh [Short|Long] : put out/mix.wav on the render -> out/<slug>-<format>.mp4, then check it for one-frame flashes.
# SHARE=1 also writes out/<slug>-<format>-share.mp4, a small copy to send for review (upload the big one).
set -e
cd "$(dirname "$0")"
SLUG=$(./py -c "import json;print(json.load(open('project.json'))['slug'])")
ID=${1:-$(./py -c "import json;print('Long' if json.load(open('project.json')).get('format')=='long' else 'Short')")}
LOW=$(echo "$ID" | tr 'A-Z' 'a-z')
for s in 2 1; do
  M="remotion/out/master-$ID-${s}x.mp4"
  [ -f "$M" ] || continue
  O="out/$SLUG-$LOW.mp4"; if [ $s = 2 ]; then O="out/$SLUG-$LOW-4k.mp4"; fi
  ffmpeg -v error -y -i "$M" -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$O"
  echo "$O: $(./py flicker.py "$O" | head -6)"
  if [ -n "$SHARE" ] && [ $s = 1 ]; then ffmpeg -v error -y -i "$O" -c:v libx264 -crf 25 -preset medium -c:a aac -b:a 128k -movflags +faststart "${O%.mp4}-share.mp4"; fi
done
ls -la out/*.mp4
