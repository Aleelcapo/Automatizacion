#!/bin/bash
# uso: ./calidad.sh <Comp> <video.mp4 ya terminado>  — lo rehace a 60 cuadros por segundo, con el acabado de luz y color y más bitrate; conserva el audio
set -e
F=$2; N=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$F" | tr -d ,); T=$(basename "$F" .mp4)
./render.sh "${1}60" out/${T}_60.mp4 $((N*2))
ffmpeg -v error -y -i out/${T}_60.mp4 -i "$F" -filter_complex_script acabado.txt -map "[v]" -map 1:a -r 60 -c:v libx264 -crf 16 -maxrate 9M -bufsize 18M -preset slow -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/${T}_hq.mp4
ls -la out/${T}_hq.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,bit_rate -of csv=p=0 out/${T}_hq.mp4
