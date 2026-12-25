#!/bin/bash
# Un solo bundle y todos los cuadros en paralelo. uso: ./stills.sh comp:frame ...
B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f 2>/dev/null | head -1)
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null || exit 1; SC=${SCALE:-1}
for a in "$@"; do npx remotion still out/bundle "${a%%:*}" "out/${a%%:*}${MANY:+_${a##*:}}.png" --frame="${a##*:}" --scale=$SC ${B:+--browser-executable=$B} --log=error & done; wait
