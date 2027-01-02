#!/bin/bash
# uso: ./letras.sh <Comp60> <video sin letras> <mezcla.wav> <estilo> <salida.mp4> — pone las letras (1 papel, 2 pincel, 3 limpio) sobre el video ya exportado, sin volver a hacer el 3D
set -e; B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f | head -1); W=out/letras/w$4_$(basename $5 .mp4); mkdir -p $W
if [ -n "$BUND" ]; then K=$BUND; else K=$W/b; npx remotion bundle src/index.ts --out-dir=$K --log=error >/dev/null; fi; echo "{\"letras\":$4,\"solo\":1}" > $W/p.json
N=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 -select_streams v $2 | tr -d ,); H=$(((N+1)/2))
r(){ npx remotion render $K $1 $W/$2.mov --frames=$3 --props=$W/p.json --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --muted --concurrency=2 --browser-executable=$B --log=error; }
r $1 a 0-$((H-1)) & P=$!; r $1 b $H-$((N-1)); wait $P; printf "file a.mov\nfile b.mov\n" > $W/l.txt
F=$(sed 's/,format=yuv420p\[v\]$/[base]/' acabado.txt); D=$(awk "BEGIN{print $N/60}")
ffmpeg -v error -y -i $2 -f concat -i $W/l.txt -i $3 -filter_complex "$F;[base][1:v]overlay=format=gbrp,format=yuv420p[v];[2:a]loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.8:level=0,apad[a]" -map "[v]" -map "[a]" -t $D -r 60 -c:v libx264 -crf 16 -maxrate 9M -bufsize 18M -preset slow -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart $W/final.mp4; mkdir -p $(dirname $5); mv -f $W/final.mp4 $5
rm -rf $W; echo LISTO $5
