#!/bin/bash
# uso: ./arregla.sh <Comp60> <props.json> <a-b> ...  — rehace tramos sueltos en out/arreglo/<a>.mp4
set -e; export B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f | head -1) C=$1 PR=$2; shift 2
npx remotion bundle src/index.ts --out-dir=out/bundle_arr --log=error >/dev/null
printf '%s\n' "$@" | xargs -P2 -I{} sh -c 'R={}; npx remotion render out/bundle_arr $C out/arreglo/${R%-*}.mp4 --frames=$R --props=$PR --codec=h264 --crf=14 --muted --concurrency=2 --gl=swangle --browser-executable=$B --log=error'
echo LISTO
