cd /home/user/Automatizacion/trincheras; O=../estilos/out; F=../estilos/entregas/malvinas_completo_papel.mp4
ffmpeg -v error -y -framerate 15 -i $O/p/%05d.jpg -i $O/mezcla_full.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad" -c:v libx264 -preset veryfast -crf 14 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -t 79.6 $O/full.mp4
BORDE=9 python3 subtitulos.py voces/malvinas_sub.json $O/full.mp4 $F | cut -c1-120
