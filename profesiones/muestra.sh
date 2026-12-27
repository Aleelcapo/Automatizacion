#!/bin/bash
# Hoja de cuadros. uso: ./muestra.sh salida.png columnas seg1 seg2 ...   (COMP=Buzo elige el video; NOBUNDLE=1 reutiliza el bundle)
B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f 2>/dev/null | head -1); O=$1; N=$2; shift 2
[ -n "$NOBUNDLE" ] || npx remotion bundle src/index.ts --out-dir=out/bundle_m --log=error >/dev/null || exit 1
rm -rf out/m; mkdir -p out/m; i=0; for s in "$@"; do printf "%03d %d\n" $i $(awk "BEGIN{printf \"%d\",$s*30}"); i=$((i+1)); done | xargs -P 4 -L 1 sh -c 'npx remotion still out/bundle_m '"${COMP:-Piloto}"' out/m/$0.png --frame=$1 --scale=0.34 '"${B:+--browser-executable=$B}"' --log=error'
for f in out/m/*.png; do ffmpeg -v error -y -i $f -pix_fmt rgb24 ${f%.png}.ppm; done
ffmpeg -v error -y -i out/m/%03d.ppm -vf "tile=${N}x$(( ($# + N - 1) / N ))" -frames:v 1 $O
