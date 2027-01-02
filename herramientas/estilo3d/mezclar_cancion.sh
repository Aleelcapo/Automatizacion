# Mezcla voz + efectos (efc.wav, hecho con CANCION=1) + canción (tema.wav). Uso: bash mezclar_cancion.sh voz.mp3 inicio_en_la_cancion -27
V=$1; INI=$2; NIV=$3
L(){ ffmpeg -hide_banner -nostats -i $1 -af ebur128 -f null - 2>&1 | awk '/I: /{x=$2}END{print x}'; }
ffmpeg -y -v error -ss $INI -t 134.8 -i tema.wav -af "afade=t=in:d=0.04,afade=t=out:st=134.7:d=0.1" st.wav
GM=$(python3 -c "print($NIV-($(L st.wav)))")
ffmpeg -y -v error -i $V -i efc.wav -i st.wav -filter_complex "[0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=134.8,asplit=3[v][s1][s2];[1]aresample=48000,volume=-11dB[e];[2]volume=${GM}dB,equalizer=f=2200:t=q:w=0.8:g=-3[m];[e][s1]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=250[e1];[m][s2]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=350,asplit[m1][m2];[v][e1][m1]amix=3:normalize=0,acompressor=threshold=-16dB:ratio=2:attack=8:release=120[o]" -map "[o]" -t 134.8 can.pre.wav -map "[m2]" -t 134.8 msolo.wav
G=$(python3 -c "print(-14-($(L can.pre.wav)))"); ffmpeg -y -v error -i can.pre.wav -af "volume=${G}dB,alimiter=limit=0.74:level=0:attack=3:release=60" -ar 48000 can.wav
echo "final $(L can.wav) | música bajo la voz $(L msolo.wav) | voz $(L $V)"
