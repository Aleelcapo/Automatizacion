"""Música y efectos del gancho de Garnacho, todavía sin voz. Uso: python3 sonido_gancho.py salida.wav"""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=12.6;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');B.INS=[];B.INI=0
from sonido_futbol import *
sal=sys.argv[1];w=wave.open(sal+'.mudo.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.zeros(SR,'<i2').tobytes());w.close();sys.argv=[sys.argv[0],sal+'.mudo.wav',sal]
Am,F,C,G=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62)
sec(0,4.6,[C,G],.040,'pulso',.12);sec(4.6,7.9,[F,G],.036,'latido');sec(8.0,9.3,[Am],.022);sec(9.3,12.6,[Am,F],.034,'lenta',.11)
tribuna(0,7.9,.12);grito(.05,.26,2.4);boom(.05,.6)
for t in(.15,.4):golpe(t+.05,.35)
for c in(2.6,4.6,7.0):whoosh(c+.08,.45,.45)
pop(3.0,.2);pop(5.0,.2);uuh(5.1,.22);acorde((72,76,79),3.5,.05,1.6)
subida(7.9,.9,.3);click(7.9,.8);boom(7.9,.8,40);golpe(8.1,1.0);boom(8.1,.7,46)
x=T(.64);add(noise(.64,1500,9000)*(.5+.5*np.sign(np.sin(2*np.pi*23*x)))*np.sin(np.pi*x/.64),8.98,.16);add(np.sin(2*np.pi*np.cumsum(500+2600*(x/.64)**2)/SR)*np.sin(np.pi*x/.64),8.98,.07)
boom(9.35,.7,38);add(noise(3.2,90,420)*env(3.2,.4,.7),9.35,.07)
golpe(10.15,.5);golpe(10.5,.75);boom(10.5,.55,44)
import sonido_base;sonido_base.mezclar();os.remove(sal+'.mudo.wav')
