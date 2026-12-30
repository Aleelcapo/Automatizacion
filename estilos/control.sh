cd /home/user/Automatizacion/estilos; F=entregas/malvinas_completo_papel.mp4; ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $F; ls -la $F
ffmpeg -hide_banner -i $F -vn -af ebur128=peak=true -f null - 2>&1 | grep -aE '^ +I:|^ +Peak:' &
ffmpeg -v error -y -i $F -vf "select='not(mod(n-20\,57))',scale=216:-1,tile=14x3" -frames:v 1 out/kf.jpg & wait
