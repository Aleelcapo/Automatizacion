#!/bin/bash
# Video completo con control final. Congela el código al lanzarse y espera turno para el render. uso: ./entregar.sh Andes andes
C=$1; n=$2; B=$(find /opt/pw-browsers/chromium_headless_shell-*/ -name chrome-headless-shell -type f | head -1); F=entregas/${n}_subtitulado.mp4; V=/tmp/claude-0/s/956125020928/scratchpad
npx remotion bundle src/index.ts --out-dir=out/b_$n --log=error > /dev/null 2>&1; [ -f pistas/$n.py ] && python3 sonar.py $n > out/s_$n.txt
python3 - $n <<'P'
import json,re,sys
n=sys.argv[1]; fix=json.load(open('correcciones.json')).get(n,{}); o=[]
for a,b,t in json.load(open(f'voces/{n}.json'))['palabras']:
    if o and re.match(r'^[.,]\d{3}',t): o[-1][1]=b; o[-1][2]+='.'+t[1:]; continue
    if o and t.strip()=='%': o[-1][1]=b; o[-1][2]+='%'; continue
    t=fix.get(t,t)
    if t: o.append([a,b,t])
for k,v in fix.items():
    K,V=k.split(),v.split(); i=0
    while len(K)>1 and i+len(K)<=len(o):
        if [w[2] for w in o[i:i+len(K)]]==K:
            seg=o[i:i+len(K)]; o[i:i+len(K)]=[[seg[min(j,len(seg)-1)][0],seg[min(j,len(seg)-1)][1] if j<len(V)-1 else seg[-1][1],x] for j,x in enumerate(V)]
        i+=1
json.dump(o,open(f'voces/{n}_sub.json','w'),ensure_ascii=False)
P
exec 9>out/render.lock; flock 9
N=$(python3 -c "
import re;s=open('src/$C.tsx').read();print(round(float(re.search(r'_CUTS = \[([^\]]+)\]',s)[1].split(',')[-1])*30))"); D=out/r_$n; mkdir -p $D; q=$((N/2))
r(){ npx remotion render out/b_$n $C $D/$1.mp4 --frames=$2 --codec=h264 --crf=17 --muted --concurrency=2 --browser-executable=$B --log=error 2>&1 | grep -v react-dom | head -5; }
r 1 0-$((q-1)) & r 2 $q-$((N-1)); wait
printf "file 1.mp4\nfile 2.mp4\n" > $D/l.txt; ffmpeg -v error -y -f concat -i $D/l.txt -c copy $D/m.mp4
ffmpeg -v error -y -i $D/m.mp4 -i out/$n.wav -filter:a "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad" -c:v copy -c:a aac -b:a 192k -t $(awk "BEGIN{print $N/30}") -movflags +faststart $D/hq.mp4
python3 subtitulos.py voces/${n}_sub.json $D/hq.mp4 $F | cut -c1-90
echo "esperados $N"; ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $F
(ffmpeg -hide_banner -i $F -vf "scale=270:-1,freezedetect=n=0.0005:d=0.4,blackdetect=d=0.2" -af ebur128=peak=true -f null - 2>&1 | grep -aE 'freeze_|black_start|^ +I:|^ +Peak:') &
ffmpeg -v error -y -i $F -vf "select='not(mod(n-20\,60))',scale=216:-1,tile=11x4" -frames:v 1 out/k_$n.png; wait %+ 2>/dev/null
ffmpeg -v error -y -i $F -ac 1 -ar 16000 $V/$n.wav; python3 -c "
import wave,numpy as np;w=wave.open('$V/$n.wav');np.save('$V/$n.npy',np.frombuffer(w.readframes(w.getnframes()),np.int16).astype('f4')/32768)"; timeout 150 $V/v/bin/python $V/tr.py $V/$n.npy > out/t_$n.txt
python3 - $n <<'P'
import json,sys,difflib,re
n=sys.argv[1]; f=lambda s:re.findall(r'\w+',s.lower()); a=f(' '.join(w[2] for w in json.load(open(f'voces/{n}_sub.json')))); b=f(open(f'out/t_{n}.txt').read())
print('voz que se entiende sobre la mezcla:',round(difflib.SequenceMatcher(None,a,b).ratio(),3))
P
rm -rf $D out/b_$n; ls -la $F | cut -d' ' -f5-
