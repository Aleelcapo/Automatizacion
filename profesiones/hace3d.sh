#!/bin/bash
# uso: ./hace3d.sh <Comp sin 60> <nombre> <cuadros a 60>  — todo de una: fondo por tramos, sonido, letras y controles. Si se corta, se vuelve a correr y saltea lo hecho.
set -e; C=$1; X=$2; N=$3; O=out/t3_$X; mkdir -p $O entregas
[ -d $O/bundle ] || npx remotion bundle src/index.ts --out-dir=$O/bundle --log=error >/dev/null
S=""; for ((a=0;a<N;a+=200)); do b=$((a+199)); [ $b -ge $N ] && b=$((N-1)); S="$S $a-$b"; done
GL=swangle BUND=$O/bundle PROPS=out/letras/sin.json ./tramos.sh ${C}60 $O 3 $S
for s in $S; do echo "file $s.mp4"; done > $O/l.txt; ffmpeg -v error -y -f concat -i $O/l.txt -c copy $O/base.mp4
[ audio/${X}_3d_mezcla.wav -nt audio/mezcla_${X}_3d.py ] || (cd audio && python3 mezcla_${X}_3d.py)
F=entregas/${X}_3d_final.mp4; BUND=$O/bundle ./letras.sh ${C}60 $O/base.mp4 audio/${X}_3d_mezcla.wav 3 $F
ffprobe -v error -count_packets -select_streams v -show_entries stream=width,height,r_frame_rate,nb_read_packets:format=duration -of csv=p=0 $F | tr '\n' ' '; echo "esperados $N"
ffmpeg -hide_banner -i $F -vn -af ebur128=peak=true,silencedetect=n=-45dB:d=0.4 -f null - 2>&1 | grep -E "I:|Peak:|silence_" &
ffmpeg -hide_banner -i $F -an -vf blackdetect=d=0.05:pix_th=0.06,freezedetect=n=-60dB:d=0.15 -f null - 2>&1 | grep -E "black_|freeze_" & wait
ffmpeg -v error -y -i $F -vf "fps=1,scale=180:-1,tile=11x6" -frames:v 1 $O/hoja.png; echo TERMINADO $X
