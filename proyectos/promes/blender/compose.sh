#!/bin/bash
# Compone los fotogramas de Blender (576x1024) + capa de gráficos (1080x1920) + audio.
# uso: compose.sh <frames_dir> <overlay_dir> <salida_hq.mp4> <salida_baja.mp4>
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd)
FR=$1; OV=$2; HQ=$3; LQ=$4
ffmpeg -v error -y -framerate 30 -i "$FR/f%05d.jpg" -framerate 30 -i "$OV/o%05d.png" -i "$HERE/audio/mix.wav" \
  -filter_complex "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.6[b];[b][1:v]overlay=0:0:format=auto,format=yuv420p[v];[2:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$HQ"
ffmpeg -v error -y -i "$HQ" -vf scale=540:960:flags=lanczos -c:v libx264 -preset medium -crf 30 -c:a aac -b:a 96k -movflags +faststart "$LQ"
ls -la "$HQ" "$LQ"
