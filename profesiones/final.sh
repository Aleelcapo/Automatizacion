#!/bin/bash
# uso: ./final.sh <Comp> <video>  — versión de entrega: 60 cuadros/s, acabado de luz y audio de audio/<video>_mezcla.wav → entregas/<video>_final.mp4 y <video>_audio.mp3
# El video se arma en out/ y pasa a entregas/ recién cuando está completo.
main() {
set -e; export GL=${GL-} BUND=out/bundle_$2; npx remotion bundle src/index.ts --out-dir=$BUND --log=error >/dev/null; exec 9>/tmp/final.lock; flock 9  # de a uno por vez
V=$2; N=$(awk -F'[= ;]+' '/FIN/{printf "%d",int($4*30+.5)*2; exit}' src/$V/datos.ts); D=$(awk "BEGIN{print $N/60}"); O=out/${V}_final.mp4
./render.sh "${1}60" out/${V}_60.mp4 $N
A="loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.8:level=0"
ffmpeg -v error -y -i audio/${V}_mezcla.wav -af "$A" -b:a 192k entregas/${V}_audio.mp3
ffmpeg -v error -y -i out/${V}_60.mp4 -i audio/${V}_mezcla.wav -filter_complex "$(cat acabado.txt);[1:a]$A,apad[a]" -map "[v]" -map "[a]" -t $D -r 60 -c:v libx264 -crf 16 -maxrate 9M -bufsize 18M -preset slow -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart $O
ls -la $O; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $O
ffmpeg -hide_banner -i $O -vf scale=270:-1,blackdetect=d=0.1:pix_th=0.05,freezedetect=n=-60dB:d=0.4 -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_|I:  |Peak:" | tail -6
ffmpeg -v error -y -i $O -vf "fps=2/3,scale=180:-1,tile=15x3" -frames:v 1 out/hc_$V.png
mv $O entregas/${V}_final.mp4; rm -rf out/${V}_60.mp4 $BUND; echo LISTO $V
}
main "$@"; exit
