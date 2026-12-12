#!/bin/bash
# Prueba en baja calidad del formato nuevo (armadillo). Reanudable por partes.
cd /home/user/Automatizacion/motion
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
F=$(python3 -c "import json,math;print(math.floor(json.load(open('src/data/armadillo.json'))['duration']*30))")
TOT=1934; TR=360
parte() { # comp nombre a b
  [ -f out/$2.mp4 ] && return 0
  npx remotion render src/index.ts $1 out/pr_tmp.mp4 --frames=$3-$4 --gl=swangle --scale=0.5 --crf=20 --log=error > out/pr_log.txt 2>&1 && mv out/pr_tmp.mp4 out/$2.mp4 && echo "parte $2 $(date +%T)"
}
L=out/pr_lista.txt; : > $L; k=0
for ((a=0; a<TOT; a+=TR)); do b=$((a+TR-1)); [ $b -ge $TOT ] && b=$((TOT-1)); k=$((k+1)); parte armadilloProximo pr_p$k $a $b || { echo FALLO; exit 1; }; echo "file '$PWD/out/pr_p$k.mp4'" >> $L; done
parte armadilloFicha pr_fcola $F $((TOT-1)) || { echo FALLO; exit 1; }
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart out/pr_proximo.mp4 && echo "PROXIMO listo"
T=$(python3 -c "print($F/30)")
ffmpeg -y -loglevel error -i out/pr_proximo.mp4 -i out/pr_fcola.mp4 -filter_complex "[0:v]trim=end_frame=$F,setpts=PTS-STARTPTS[v0];[0:a]atrim=end=$T,asetpts=PTS-STARTPTS[a0];[1:v]setpts=PTS-STARTPTS[v1];[1:a]asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart out/pr_ficha.mp4 && echo "FICHA lista"
