#!/bin/bash
# uso: ./render.sh <comp> <salida.mp4> <cuadros totales> [escala] [voz.mp3]  — un bundle, dos procesos en paralelo, une sin recodificar
set -e
B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f 2>/dev/null | head -1)
D=${BUND:-out/bundle}; [ -n "$BUND" ] || npx remotion bundle src/index.ts --out-dir=$D --log=error >/dev/null
N=$3; M=$((N/2)); rm -f out/p1.mp4 out/p2.mp4
r(){ npx remotion render $D "$1" "$2" --frames="$3" --scale="$4" --codec=h264 --crf=17 --timeout=240000 --muted --concurrency=2 ${PROPS:+--props=$PROPS} ${GL:+--gl=$GL} ${B:+--browser-executable=$B} --log=error; }
r $1 out/p1.mp4 0-$((M-1)) ${4:-1} & P=$!; r $1 out/p2.mp4 $M-$((N-1)) ${4:-1}; wait $P
printf "file p1.mp4\nfile p2.mp4\n" > out/l.txt; ffmpeg -v error -y -f concat -i out/l.txt -c copy -movflags +faststart out/mudo.mp4
if [ -n "$5" ]; then ffmpeg -v error -y -i out/mudo.mp4 -i "$5" -filter:a "loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.8:level=0,apad" -c:v copy -c:a aac -b:a 192k -t $(awk "BEGIN{print $N/30}") -movflags +faststart "$2"; else cp out/mudo.mp4 "$2"; fi
