rm -rf out/f0 out/f1 out/f2
node cuadros.js 0 video 0 408 1 out/f0 & node cuadros.js 0 video 408 816 1 out/f0 & node cuadros.js 1 video 0 816 2 out/f1 & node cuadros.js 2 video 0 816 2 out/f2 & wait
