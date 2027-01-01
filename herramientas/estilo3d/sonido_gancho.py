"""Música y efectos del gancho de Garnacho, sin voz. Uso: python3 sonido_gancho.py salida.wav musica.wav (o - para solo efectos)"""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=10.2;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');B.INS=[];B.INI=0
from sonido_futbol import *
sal=sys.argv[1];MUS=sys.argv[2];w=wave.open(sal+'.mudo.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.zeros(SR,'<i2').tobytes());w.close();sys.argv=[sys.argv[0],sal+'.mudo.wav',sal]
Am,F,C,G=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62)
# música (musica_menu.py): estribillo con las fotos, parte tensa cuando se apaga
def musica(f,desde,a,b,v):
    w=wave.open(f);r=w.getframerate();w.setpos(int(desde*r));d=np.frombuffer(w.readframes(int((b-a)*r)),'<i2').reshape(-1,2)/32768;k=int((b-a)*SR);x=np.linspace(0,len(d)-1,k);e=np.minimum(np.arange(k)/(.02*SR),1)*np.minimum((k-np.arange(k))/(.12*SR),1);i=int(a*SR)
    for c in(0,1):y=np.interp(x,np.arange(len(d)),d[:,c])*e*v;B.mus[i:i+k,c]+=y[:len(B.mus)-i]
CRIS,CRISN,SUC,SUCN,VE,GAR,DUDA,DEC,HOY,QUE,PASO=.12,.80,2.42,3.48,4.78,5.34,6.50,6.98,8.18,8.38,8.58   # mismos tiempos que TN en gancho_cine.js
if MUS!='-':musica(MUS,0,0,B.D,1)
tribuna(0,DUDA,.10)
def marcador(a,b,v=.13):
    t=a
    while t<b:d=R.uniform(.06,.12);add(noise(d,1400,5200)*np.sin(np.pi*T(d)/d),t,v,.2);t+=d+R.uniform(.01,.03)
for c,e,f in((CRIS,CRISN,.95),(SUC,SUCN,.70)):   # cada foto entra con el clic de una cámara; el nombre se escribe cuando la voz lo dice
    click(c,.9);add(noise(.25,2500,9000)*np.exp(-16*T(.25)),c+.02,.25);add(bell(103,.7,6),c+.03,.04);whoosh(c+.1,.35,.35);golpe(c+.2,.5);marcador(e,e+f)
boom(.3,.45);pop(SUC+.38,.2)
subida(VE,.8,.25);acorde((72,76,79,84),VE+.02,.08,1.6);boom(VE+.02,.45);grito(GAR,.20,1.3);golpe(VE+.06,.3);golpe(GAR+.02,.5);boom(GAR,.5)
whoosh(DUDA+.15,.5,.5);boom(DUDA+.03,.7,40);uuh(DUDA+.15,.22);golpe(DUDA+.02,.4);golpe(DEC+.02,.5)
x=T(.52);add(noise(.52,1500,9000)*(.5+.5*np.sign(np.sin(2*np.pi*23*x)))*np.sin(np.pi*x/.52),HOY-.26,.13);add(np.sin(2*np.pi*np.cumsum(500+2600*(x/.52)**2)/SR)*np.sin(np.pi*x/.52),HOY-.26,.05)
boom(HOY+.05,.6,38);add(noise(1.9,90,420)*env(1.9,.4,.5),HOY+.05,.07);golpe(QUE+.02,.4);golpe(PASO+.02,.65);boom(PASO+.02,.55,44)
import sonido_base;sonido_base.mezclar();os.remove(sal+'.mudo.wav')
