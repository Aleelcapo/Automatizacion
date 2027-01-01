"""Une personajes de Blender y estadio desenfocado, con resplandor y color. Uso: python blender_junta.py carpeta render.png salida.jpg"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.signal import fftconvolve as fc
from scipy.ndimage import gaussian_filter as gf
import os
D,a,o=sys.argv[1:];W,H=1080,1920;im=np.asarray(Image.open(a).convert('RGBA').resize((W,H),Image.LANCZOS),'f4')/255;F=np.asarray(Image.open(D+'/fondo.png').convert('RGB').resize((W,H)),'f4')/255
L=F**2.2;R=np.random.default_rng(4);y,x=np.mgrid[:H,:W]
for _ in range(34):   # luces chicas en la tribuna: al desenfocar quedan como círculos
    X,Y=R.integers(0,W),int(R.choice([R.integers(60,400),R.integers(480,900)]));L[Y:Y+3,X:X+3]+=np.array([[1,.85,.6],[.7,.85,1],[1,1,1]][R.integers(3)])*R.uniform(8,26)
for i in range(7):X=70+i*157;L[22:34,X-14:X+14]+=np.array([14,17,22.])
q=17;Y,X=np.mgrid[-q:q+1,-q:q+1];k=(np.hypot(X,Y)<=q).astype('f4');k/=k.sum();P=np.pad(L,((40,40),(40,40),(0,0)),'edge');B=np.stack([fc(P[...,c],k,'same') for c in range(3)],-1)[40:-40,40:-40];B=np.clip(B*.95,0,1.6);B[940:]*=np.array([.75,.62,.60])
g=B.mean(-1,keepdims=True);B=np.clip(g+(B-g)*1.2,0,None)*np.array([.92,.97,1.15]);C=im[...,:3]**2.2;A=im[...,3:];A2=np.clip(A,0,1)
env=np.stack([gf(B[...,c],14) for c in range(3)],-1);bor=np.clip(1-gf(A2[...,0],7),0,1)[...,None];C=C+env*bor*.35;T=C*A2+B*(1-A2)
br=np.clip(T-.72,0,None);T+=sum(np.stack([gf(br[...,c],s) for c in range(3)],-1)*w for s,w in((10,.45),(45,.55)))
v=1-.42*np.clip(np.hypot((x-W/2)/W,(y-H*.46)/H*1.1)-.38,0,1)[...,None]**1.1*1.7;T=np.clip(T*v,0,1)**(1/2.2);T=T*(1+.10*(T-.5)*2*(1-np.abs(T-.5)*2));T+=R.normal(size=(H,W,1))*.007
I=Image.fromarray((np.clip(T,0,1)*255).astype('u1'));d=ImageDraw.Draw(I);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',23);d.text((W/2,1868),'Recreación en caricatura. Escena imaginaria.',font=f,anchor='mm',fill='#fff',stroke_width=3,stroke_fill='#0a0a18');I.save(o,quality=95)
