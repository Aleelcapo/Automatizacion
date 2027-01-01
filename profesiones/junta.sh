#!/bin/bash
# uso: ./junta.sh <video sin letras> <carpeta con a.mov b.mov l.txt> <mezcla.wav> <salida.mp4>  — solo el armado final de letras.sh, con las letras ya exportadas
set -e; N=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 -select_streams v $1 | tr -d ,)
F=$(sed 's/,format=yuv420p\[v\]$/[base]/' acabado.txt); D=$(awk "BEGIN{print $N/60}")
ffmpeg -v error -y -i $1 -f concat -i $2/l.txt -i $3 -filter_complex "$F;[base][1:v]overlay=format=gbrp,format=yuv420p[v];[2:a]loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.8:level=0,apad[a]" -map "[v]" -map "[a]" -t $D -r 60 -c:v libx264 -crf 16 -maxrate 9M -bufsize 18M -preset slow -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart $4; echo LISTO $4
