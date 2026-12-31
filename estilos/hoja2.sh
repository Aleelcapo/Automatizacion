# hojas en 3 procesos: bash hoja2.sh "t1 t2 ..." cols salida
a=($1); n=${#a[@]}; k=$(( (n+2)/3 )); rm -rf out/hh; mkdir -p out/hh
for i in 0 1 2; do s="${a[@]:$((i*k)):$k}"; [ -n "$s" ] && sed "s#out/h'+e#out/hh/$i'#g;s#out/h\${e}#out/hh/$i#g" cuadros.js > c_$i.js && node c_$i.js ${4:-2} hoja $s & done; wait
for i in 0 1 2; do for f in out/hh/$i/*.jpg; do [ -f $f ] && cp $f out/hh/$i$(basename $f); done; done; rm -f c_[012].js
ffmpeg -v error -y -pattern_type glob -i 'out/hh/*.jpg' -vf "tile=$2x$(( (n+$2-1)/$2 ))" -frames:v 1 $3
