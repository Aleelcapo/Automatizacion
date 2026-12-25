#!/bin/bash
# Video completo de una composición: imagen + sonido + subtítulos. uso: ./hacer.sh Sangre sangre 79.5
set -e
bash render.sh $1 out/$2_hq.mp4 $(awk "BEGIN{print int($3*30+.5)}") 1 out/$2.wav 2>&1 | grep -v react-dom || true
python3 subtitulos.py voces/$2_sub.json out/$2_hq.mp4 entregas/$2_subtitulado.mp4
