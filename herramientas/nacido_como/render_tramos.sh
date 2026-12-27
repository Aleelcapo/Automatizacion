#!/bin/bash
# Renderiza en 4 tramos simultáneos y los une. Uso: render_tramos.sh pagina.html carpeta_temporal total_cuadros
export PAGINA=$1 TRABAJADORES=1 CRF=${CRF:-20} PRESET=${PRESET:-medium}; mkdir -p "$2"; N=${TRAMOS:-4}; cd "$(dirname "$0")"
for i in $(seq 0 $((N-1))); do DESDE=$(($3*i/N)) HASTA=$(($3*(i+1)/N)) node render.js "$2/t$i.mp4" & p[$i]=$!; done
for q in "${p[@]}"; do wait $q || exit 1; done
for i in $(seq 0 $((N-1))); do echo "file 't$i.mp4'"; done > "$2/lista.txt"
