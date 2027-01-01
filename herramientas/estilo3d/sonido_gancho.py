"""Música y efectos del gancho de Garnacho, todavía sin voz. Uso: python3 sonido_gancho.py salida.wav musica.wav"""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=10.8;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');B.INS=[];B.INI=0
from sonido_futbol import *
sal=sys.argv[1];MUS=sys.argv[2];w=wave.open(sal+'.mudo.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.zeros(SR,'<i2').tobytes());w.close();sys.argv=[sys.argv[0],sal+'.mudo.wav',sal]
Am,F,C,G=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62)
# música de tribuna (musica_futbol.py): tema grande con las fotos, parte tensa cuando se apaga
def musica(f,desde,a,b,v):
    w=wave.open(f);r=w.getframerate();w.setpos(int(desde*r));d=np.frombuffer(w.readframes(int((b-a)*r)),'<i2').reshape(-1,2)/32768;k=int((b-a)*SR);x=np.linspace(0,len(d)-1,k);e=np.minimum(np.arange(k)/(.02*SR),1)*np.minimum((k-np.arange(k))/(.12*SR),1);i=int(a*SR)
    for c in(0,1):y=np.interp(x,np.arange(len(d)),d[:,c])*e*v;B.mus[i:i+k,c]+=y[:len(B.mus)-i]
CO=4*60/124;musica(MUS,40*CO,0,6.1,.8);musica(MUS,24*CO,6.15,10.8,1.25)
tribuna(0,6.1,.10)
def marcador(a,b,v=.13):
    t=a
    while t<b:d=R.uniform(.06,.12);add(noise(d,1400,5200)*np.sin(np.pi*T(d)/d),t,v,.2);t+=d+R.uniform(.01,.03)
for c in(.12,2.75):   # cada foto entra con el clic de una cámara y se escribe el nombre
    click(c,.9);add(noise(.25,2500,9000)*np.exp(-16*T(.25)),c+.02,.25);add(bell(103,.7,6),c+.03,.04);whoosh(c+.1,.35,.35);golpe(c+.2,.5);marcador(c+.32,c+.85)
boom(.3,.45);pop(3.1,.2)
subida(4.6,.8,.25);acorde((72,76,79,84),4.62,.08,1.8);boom(4.62,.5);grito(4.65,.22,1.5);golpe(4.77,.4)
whoosh(6.25,.5,.5);boom(6.15,.7,40);uuh(6.25,.25);golpe(6.12,.4);golpe(6.47,.55)
x=T(.64);add(noise(.64,1500,9000)*(.5+.5*np.sign(np.sin(2*np.pi*23*x)))*np.sin(np.pi*x/.64),7.58,.15);add(np.sin(2*np.pi*np.cumsum(500+2600*(x/.64)**2)/SR)*np.sin(np.pi*x/.64),7.58,.06)
boom(7.95,.7,38);add(noise(2.8,90,420)*env(2.8,.4,.7),7.95,.07);golpe(8.62,.45);golpe(8.87,.7);boom(8.87,.55,44)
import sonido_base;sonido_base.mezclar();os.remove(sal+'.mudo.wav')
