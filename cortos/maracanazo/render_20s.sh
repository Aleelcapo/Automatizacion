#!/bin/bash
# render the first 20 s (618 frames, 1080x1920) as a JPEG sequence in chunks, resumable, then encode + mux
cd /home/user/Automatizacion/remotion
OUT=out/mar/frames; mkdir -p $OUT
CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
[ -f out/mar/bundle/index.html ] || npx remotion bundle src/index.ts --out-dir=out/mar/bundle > out/mar/bundle.log 2>&1
for a in $(seq 0 100 617); do
  b=$((a + 99)); [ $b -gt 617 ] && b=617
  [ -f $OUT/done_$a ] && continue
  C=3; [ $a -eq 400 ] && C=2; [ $a -eq 500 ] && C=1
  tmp=out/mar/chunk_$a; rm -rf $tmp
  npx remotion render out/mar/bundle MaracanaShort $tmp --sequence --image-format=jpeg --jpeg-quality=95 --frames=$a-$b \
    --gl=swangle --browser-executable=$CHROME --concurrency=$C --timeout=600000 --log=info >> out/mar/render.log 2>&1 || { echo "chunk $a failed" >> out/mar/render.log; continue; }
  for f in $tmp/element-*.jpeg; do n=$(basename $f .jpeg); n=$((10#${n#element-})); mv $f $(printf "$OUT/f%04d.jpg" $n); done
  rmdir $tmp; touch $OUT/done_$a; echo "$(date +%T) chunk $a-$b ok" >> out/mar/progress.log
done
n=$(ls $OUT/*.jpg | wc -l); echo "$(date +%T) frames $n" >> out/mar/progress.log
[ $n -eq 618 ] && ffmpeg -v error -y -framerate 30 -i $OUT/f%04d.jpg -i /home/user/Automatizacion/cortos/maracanazo/mix_20s.wav -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart out/mar/maracanazo_20s.mp4 && echo "$(date +%T) ALL DONE" >> out/mar/progress.log
