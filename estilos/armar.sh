# une cuadros + sonido + subtitulos y controla
E=$1; n=$2; r=$3; cd /home/user/Automatizacion/trincheras; O=../estilos/out
ffmpeg -v error -y -framerate $r -i $O/f$E/%05d.jpg -i $O/mezcla.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad" -c:v libx264 -preset medium -crf 15 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -t 27.2 $O/m$E.mp4
[ $E = 1 ] && export BORDE=11; flock $O/subs.lock python3 subtitulos.py $O/subs.json $O/m$E.mp4 ../estilos/entregas/malvinas_$n.mp4 | cut -c1-120
F=../estilos/entregas/malvinas_$n.mp4; ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $F; ffmpeg -hide_banner -i $F -vf "scale=270:-1,freezedetect=n=0.0004:d=0.4,blackdetect=d=0.2" -af ebur128=peak=true -f null - 2>&1 | grep -aE 'freeze_|black_start|^ +I:|^ +Peak:'
ffmpeg -v error -y -i $F -vf "select='not(mod(n-7\,27))',scale=216:-1,tile=15x2" -frames:v 1 $O/k$E.png; ls -la $F | cut -d' ' -f5-
