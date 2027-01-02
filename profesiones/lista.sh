#!/bin/bash
# uso: ./lista.sh <Comp> <nombre> <cuadros a 60> — arma el paquete de ese video tal como está ahora y lo pone en la cola de exportación
[ -n "$3" ] || exit 1; mkdir -p out/t3_$2 && npx remotion bundle src/index.ts --out-dir=out/t3_$2/bundle --log=error >/dev/null && echo "$1 $2 $3" >> out/cola.txt && echo "en cola: $2"
