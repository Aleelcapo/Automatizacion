"""Efectos y música propia del gancho de Sala. Uso: python3 sonido_sala_gancho.py efectos.wav musica.wav (tiempos del video: grabación + 0,20)."""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=13.867;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');SR,R,T,noise,add=B.SR,B.R,B.T,B.noise,B.add
def motor(a,b,v,f=78,corte=None):
    x=T(b-a);w=1+.012*np.sin(2*np.pi*.5*x);e=np.minimum(x/.15,1)*np.minimum((x[-1]-x)/.12,1)
    if corte:e=e*np.clip(1-(x+a-corte)/.45,0,1)
    p=2*np.pi*np.cumsum(f*w)/SR;s=sum(np.sin(p*h+h)/h**1.1 for h in(1,2,3,4,6))*(1+.25*np.sin(p/2))+.5*noise(b-a,60,500)
    for q in(-.3,.3):add(s*e,a,v*.35,q)
def lluvia(a,b,v):
    x=T(b-a);e=np.minimum(x/.3,1)*np.minimum((x[-1]-x)/.3,1)
    for q in(-.7,.7):add(noise(b-a,1200,8000)*e,a,v,q)
motor(0,4.48,.16,72);lluvia(0,4.5,.035);motor(4.48,8.05,.30,80);lluvia(4.48,8.05,.07);motor(10.28,12.4,.34,78,corte=11.86);lluvia(10.28,12.9,.07)
for a in(.9,2.3,3.2):add(noise(.12,200,900)*np.sin(np.pi*T(.12)/.12),a,.10)   # crujidos de la cabina
B.bell;add(B.bell(88,.35,14),.05,.06);B.whoosh(4.48,.35,.6);B.whoosh(8.06,.30,.4);B.golpe(8.25,.35)
t=8.72
while t<9.70:d=R.uniform(.10,.2);add(noise(d,2500,8000)*np.sin(np.pi*T(d)/d),t,.09,.2);t+=d+.03
B.whoosh(10.30,.45,.6);B.boom(11.86,.95,36);B.golpe(11.86,.35);x=T(1.6);add(np.sin(2*np.pi*np.cumsum(520*np.exp(-2.2*x)+40)/SR)*np.exp(-2.2*x),11.88,.16)
# música: piano solo en re menor con colchón grave; se corta cuando desaparece
def piano(m,d=3.4):f=B.hz(m);x=T(d);return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x)/h**1.6*np.exp(-(1.0+.5*h)*x) for h in range(1,9))*np.minimum(x/.004,1)+.03*noise(d,200,2500)*np.exp(-40*x)
for a,b,c in((0,4.4,(50,57,62,65)),(4.4,8.0,(46,53,58,62)),(8.0,10.2,(43,55,58,62)),(10.2,11.8,(45,52,57,61))):B.pad(c,a,b,.035,1.9)
for a,m in((.1,74),(.95,69),(1.8,77),(2.65,74),(3.5,72),(4.4,70),(5.25,74),(6.1,77),(6.95,74),(8.0,70),(8.85,67),(9.7,74),(10.3,73),(10.85,76),(11.4,81)):add(piano(m),a,.30,.2*np.sin(a*3),B.mus)
k=np.arange(B.n)/SR;B.mus*=np.clip((11.95-k)/.15,0,1)[:,None]
N=2**int(np.ceil(np.log2(B.n+2*SR)));ir=R.normal(size=(int(1.9*SR),2))*np.exp(-3.2*T(1.9))[:,None];H=np.fft.rfft(ir,N,axis=0)
for z,g,sal in((B.fx,.006,sys.argv[1]),(B.mus,.016,sys.argv[2])):
    y=z+g*np.fft.irfft(np.fft.rfft(z,N,axis=0)*H,N,axis=0)[:B.n];y=np.tanh(y/np.abs(y).max()*1.5);y[-int(.1*SR):]*=np.linspace(1,0,int(.1*SR))[:,None];w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y/np.abs(y).max()*.9*32767).astype('<i2').tobytes());w.close()
