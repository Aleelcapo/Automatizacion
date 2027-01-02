# bash hacer.sh <nombre> <segundos> [salto]: dibuja, pone sonido, arma y controla un video en papel. Con flock va de a uno.
cd /home/user/Automatizacion/estilos; n=$1; d=$2; exec 9>out/cola.lock; flock 9
[ "$3" = armado ] || bash render3.sh $n $(python3 -c "print(round($d*30)//2*2)") || exit 1
python3 sonar_papel.py $n > out/s_$n.txt || exit 1
bash armar3.sh $n $d || exit 1
bash control3.sh $n
