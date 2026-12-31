#!/bin/bash
# Muestra corta en calidad final + comparación con la versión anterior. uso: ./vida.sh <Comp> <nombre> <segundos> <mezcla> <video anterior>
set -e; export GL=swangle BUND=out/bundle_vida; npx remotion bundle src/index.ts --out-dir=$BUND --log=error >/dev/null
./render.sh "${1}60" out/$2_60.mp4 $(($3*60)); F=$(awk "BEGIN{print $3-.5}")
ffmpeg -v error -y -i out/$2_60.mp4 -i audio/$4_mezcla.wav -filter_complex "$(cat acabado.txt);[1:a]atrim=0:$3,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.7:level=0,afade=t=out:st=$F:d=0.5,apad[a]" -map "[v]" -map "[a]" -t $3 -r 60 -c:v libx264 -crf 16 -maxrate 14M -bufsize 28M -preset medium -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart entregas/$2.mp4
ffmpeg -v error -y -t $3 -i $5 -i entregas/$2.mp4 -filter_complex "[0:v]scale=720:-2[a];[1:v]scale=720:-2[b];[a][b]hstack[v]" -map "[v]" -map 1:a -t $3 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart entregas/$2_antes_ahora.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 entregas/$2.mp4
ffmpeg -hide_banner -i entregas/$2.mp4 -vf scale=270:-1,blackdetect=d=0.1:pix_th=0.05,freezedetect=n=-60dB:d=0.3 -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_|I:  |Peak:" | tail -6
ffmpeg -v error -y -i entregas/$2.mp4 -vf "fps=3,scale=200:-1,tile=13x4" -frames:v 1 out/hc_$2.png; rm -rf $BUND out/$2_60.mp4; echo LISTO
