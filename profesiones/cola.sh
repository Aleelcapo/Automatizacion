#!/bin/bash
# va haciendo en orden los videos anotados en out/cola.txt ("Comp nombre cuadros" por renglón); cada uno ya tiene su paquete armado
touch out/cola.txt; n=1
while true; do l=$(sed -n ${n}p out/cola.txt); [ -z "$l" ] && { sleep 10; continue; }; [ "$l" = fin ] && exit; set -- $l; ./hace3d.sh $1 $2 $3 > out/$2.log 2>&1 || echo "FALLO GENERAL" >> out/$2.log; n=$((n+1)); done
