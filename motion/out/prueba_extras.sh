#!/bin/bash
cd /home/user/Automatizacion/motion
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
F=$(python3 -c "import json,math;print(math.floor(json.load(open('src/data/armadillo.json'))['duration']*30))")
[ -f out/pr_proximo.mp4 ] || npx remotion render src/index.ts armadilloProximo out/pr_proximo.mp4 --gl=swangle --scale=0.5 --crf=23 --log=error > out/pr_proximo.txt 2>&1 || { echo FALLO proximo; exit 1; }
echo "PROXIMO listo $(date +%T)"
[ -f out/pr_ficha_cola.mp4 ] || npx remotion render src/index.ts armadilloFicha out/pr_ficha_cola.mp4 --frames=$F-1933 --gl=swangle --scale=0.5 --crf=23 --log=error > out/pr_ficha.txt 2>&1 || { echo FALLO ficha; exit 1; }
T=$(python3 -c "print($F/30)")
ffmpeg -y -loglevel error -i out/pr_proximo.mp4 -i out/pr_ficha_cola.mp4 -filter_complex "[0:v]trim=end_frame=$F,setpts=PTS-STARTPTS[v0];[0:a]atrim=end=$T,asetpts=PTS-STARTPTS[a0];[1:v]setpts=PTS-STARTPTS[v1];[1:a]asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart out/pr_ficha.mp4 && echo "FICHA lista $(date +%T)"
