#!/bin/bash
# uso: BUND=.. PROPS=.. GL=swangle ./tramos.sh <comp> <carpeta> <en paralelo> a-b a-b ...  — exporta tramos sueltos; si se corta, saltea los ya hechos
B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f | head -1); C=$1; O=$2; J=$3; shift 3; mkdir -p $O; export B C O BUND PROPS GL
uno(){ f=$O/$1.mp4; [ -s $f ] && exit 0; for i in 1 2; do npx remotion render $BUND $C $O/tmp_$1.mp4 --frames=$1 --codec=h264 --crf=17 --timeout=240000 --muted --concurrency=1 ${PROPS:+--props=$PROPS} ${GL:+--gl=$GL} --browser-executable=$B --log=error && mv $O/tmp_$1.mp4 $f && echo "ok $1 $(date +%T)" && exit 0; done; echo "FALLO $1"; exit 1; }
export -f uno; printf '%s\n' "$@" | xargs -P $J -I{} bash -c 'uno {}'
