# bash render3.sh holanda <cuadros a 30> : 15 dibujos por segundo, 4 tandas
n=$1; b=$2; rm -rf out/p_$n; k=$((b/8)); for i in 0 1 2 3; do node cuadros.js $n video $((k*i*2)) $((i==3?b:k*(i+1)*2)) 2 out/p_$n & done; wait
