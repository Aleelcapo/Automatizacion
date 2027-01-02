# uso: python3 cose.py <video base> <carpeta de tramos> <salida>  — reemplaza en la base los cuadros rehechos (cada tramo se llama <cuadro inicial>.mp4)
import glob,os,subprocess,sys
W,H=1080,1920; Z=W*H*3//2; base,dir,sal=sys.argv[1:4]
lee=lambda p: subprocess.Popen(['ffmpeg','-v','error','-i',p,'-pix_fmt','yuvj420p','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=Z)
T={int(os.path.basename(p)[:-4]):p for p in glob.glob(dir+'/*.mp4')}
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuvj420p','-s',f'{W}x{H}','-r','60','-color_range','pc','-colorspace','bt470bg','-i','-','-c:v','libx264','-crf','13','-preset','veryfast','-pix_fmt','yuvj420p','-color_range','pc','-colorspace','bt470bg',sal],stdin=subprocess.PIPE)
b=lee(base); i=n=0; t=None
while len(f:=b.stdout.read(Z))==Z:
    if i in T: t=lee(T[i])
    if t:
        g=t.stdout.read(Z)
        if len(g)==Z: f=g; n+=1
        else: t=None
    out.stdin.write(f); i+=1
out.stdin.close(); out.wait(); print(i,'cuadros,',n,'reemplazados')
