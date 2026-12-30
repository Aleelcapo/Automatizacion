# video completo en papel, 15 dibujos por segundo, 4 tandas de $1 a $2 (cuadros a 30)
rm -rf out/p; a=$1; b=$2; for i in 0 1 2 3; do node cuadros.js 2 video $((a+(b-a)/8*i*2)) $((i==3?b:a+(b-a)/8*(i+1)*2)) 2 out/p & done; wait
