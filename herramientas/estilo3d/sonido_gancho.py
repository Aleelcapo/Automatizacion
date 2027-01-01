"""Música y efectos del gancho de Garnacho, todavía sin voz. Uso: python3 sonido_gancho.py salida.wav"""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=11.4;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');B.INS=[];B.INI=0
from sonido_futbol import *
sal=sys.argv[1];w=wave.open(sal+'.mudo.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.zeros(SR,'<i2').tobytes());w.close();sys.argv=[sys.argv[0],sal+'.mudo.wav',sal]
Am,F,C,G=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62)
sec(.6,6.6,[C,G],.038,'pulso',.11);sec(6.7,8.5,[Am],.024);sec(8.5,11.4,[Am,F],.034,'lenta',.11)
tribuna(0,6.6,.07)
click(.02,1.0);golpe(.03,.6);x=T(.9);add(bell(103,.9,5),.04,.05);add(noise(.25,2500,9000)*np.exp(-16*T(.25)),.03,.30)                       # obturador y flash
x=T(.58);add((np.sign(np.sin(2*np.pi*118*x))*.35+np.sin(2*np.pi*236*x)*.3+noise(.58,700,3200)*.5)*env(.58,.04,.06)*(1+.25*np.sin(2*np.pi*27*x)),.06,.16)   # motorcito que expulsa la foto
whoosh(1.0,.35,.5);golpe(1.12,.35)
def marcador(a,b,v=.13):
    t=a
    while t<b:d=R.uniform(.06,.12);add(noise(d,1400,5200)*np.sin(np.pi*T(d)/d),t,v,.2);t+=d+R.uniform(.01,.03)
marcador(1.15,1.95);marcador(3.2,3.8);marcador(3.35,3.95,.10);pop(3.9,.15)
subida(5.1,.8,.25);acorde((72,76,79,84),5.12,.08,1.8);boom(5.12,.5);grito(5.15,.22,1.5)
x=T(.55);add(noise(.55,900,8500)*(.45+.55*(R.random(len(x))>.5))*np.minimum(x/.03,1)*np.exp(-3.2*x),6.60,.50);add(noise(.5,200,1400)*np.exp(-7*T(.5)),6.62,.35);boom(6.65,.8,40);uuh(6.8,.22)   # papel que se rompe
golpe(6.72,.4);golpe(7.07,.55)
x=T(.64);add(noise(.64,1500,9000)*(.5+.5*np.sign(np.sin(2*np.pi*23*x)))*np.sin(np.pi*x/.64),8.18,.15);add(np.sin(2*np.pi*np.cumsum(500+2600*(x/.64)**2)/SR)*np.sin(np.pi*x/.64),8.18,.06)
boom(8.55,.7,38);add(noise(2.8,90,420)*env(2.8,.4,.7),8.55,.07);golpe(9.22,.45);golpe(9.47,.7);boom(9.47,.55,44)
import sonido_base;sonido_base.mezclar();os.remove(sal+'.mudo.wav')
