#!/bin/bash
# Re-arma koala y ornitorrinco con el último segundo que se cortaba (voz más corta que la composición).
cd /home/user/Automatizacion/motion
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
for item in koala:2160:59_Mascotas_Koala ornitorrinco:2100:60_Mascotas_Ornitorrinco; do
  IFS=: read c a n <<< "$item"
  dur=$(python3 -c "import json,math;print(math.ceil(json.load(open('src/data/$c.json'))['duration']*30))")
  [ -f out/${c}_cola.mp4 ] || npx remotion render src/index.ts $c out/${c}_cola.mp4 --frames=$a-$((dur-1)) --gl=swangle --scale=2 --crf=14 --timeout=240000 --log=error || { echo "FALLO $c"; continue; }
  ff=$(python3 -c "print($a/30)"); td=$(python3 -c "print($dur/30)")
  ffmpeg -y -loglevel error -i ../entregas/videos/$n.mp4 -i out/${c}_cola.mp4 -i public/$c/voz.wav -i public/$c/musica.wav -i public/$c/efectos.wav \
    -filter_complex "[0:v]trim=end=$ff,setpts=PTS-STARTPTS[v0];[1:v]scale=1080:1920:flags=lanczos,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[v];[4:a]volume=0.55[e];[2:a]apad=whole_dur=$td[vz];[vz][3:a][e]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
    -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -ar 48000 -c:a aac -b:a 192k -movflags +faststart -t $td \
    out/${c}_final.mp4 && echo "ARMADO $c"
done
echo FIN_FINAL
