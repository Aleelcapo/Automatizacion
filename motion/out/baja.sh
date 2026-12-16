#!/bin/bash
# Render de prueba en baja calidad (540x960), por partes reanudables.
# Uso: out/baja.sh <composicion> <nombre_salida>   -> ../entregas/borradores/<nombre>.mp4
cd /home/user/Automatizacion/motion
export REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
c=$1; n=$2; TR=300
TOT=$(npx remotion compositions src/index.ts 2>/dev/null | awk -v c="$c" '$1==c {print $4}')
[ -z "$TOT" ] && { echo "FALLO sin duracion"; exit 1; }
L=out/b_${n}_lista.txt; : > $L; k=0
for ((a=0; a<TOT; a+=TR)); do
  b=$((a+TR-1)); [ $b -ge $TOT ] && b=$((TOT-1)); k=$((k+1))
  f=out/b_${n}_$k.mp4
  if [ ! -f $f ]; then
    npx remotion render src/index.ts $c out/b_tmp.mp4 --frames=$a-$b --gl=swangle --scale=0.5 --crf=20 --timeout=300000 --log=error > out/b_log.txt 2>&1 && mv out/b_tmp.mp4 $f && echo "parte $k $(date +%T)" || { echo FALLO $k; exit 1; }
  fi
  echo "file '$PWD/$f'" >> $L
done
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -c:v libx264 -crf 22 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -movflags +faststart ../entregas/borradores/$n.mp4 && echo "LISTO $n"
