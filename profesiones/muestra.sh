#!/bin/bash
# Hoja de cuadros. uso: COMP=Buzo [NOBUNDLE=1] ./muestra.sh salida.png columnas seg1 seg2 ...
export CHROME=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f 2>/dev/null | head -1); O=$1; N=$2; shift 2
[ -n "$NOBUNDLE" ] || npx remotion bundle src/index.ts --out-dir=out/bundle_m --log=error >/dev/null || exit 1
M=$(mktemp -d); node muestra.mjs out/bundle_m "${COMP:-Piloto}" $M "$@" && ffmpeg -v error -y -i $M/%03d.jpg -vf "tile=${N}x$(( ($# + N - 1) / N ))" -frames:v 1 $O; rm -rf $M
