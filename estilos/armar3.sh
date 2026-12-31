n=$1; d=$2; cd /home/user/Automatizacion/trincheras; O=../estilos/out; F=../estilos/entregas/${n}_papel.mp4
ffmpeg -v error -y -framerate 15 -i $O/p_$n/%05d.jpg -i $O/mezcla_$n.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad" -c:v libx264 -preset veryfast -crf 14 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -t $d $O/full_$n.mp4
BORDE=9 python3 subtitulos.py voces/${n}_sub.json $O/full_$n.mp4 $F | cut -c1-120
