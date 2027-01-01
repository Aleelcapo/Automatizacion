"""Efectos y música tensa de la historia de Garnacho (el gancho va aparte). Uso: python3 sonido_historia.py efectos.wav tension.wav
Tiempos en segundos de la segunda grabación; en el video empiezan en 9.60."""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
T0=9.6;B.D=124.5;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4')
import sonido_futbol as F
for m in(B,F):
    for k in('boom','pop','golpe','whoosh','click','subida','trueno'):
        if m is B:globals()[k]=(lambda f:lambda at,*a,**q:f(at+T0,*a,**q))(getattr(B,k))
for k in('grito','uuh','silbato','patada','red'):globals()[k]=(lambda f:lambda at,*a,**q:f(at+T0,*a,**q))(getattr(F,k))
trib=lambda a,b,v=.10:F.tribuna(a+T0,b+T0,v);pas=lambda a,b,n=8,v=.10:F.pasos(a+T0,b+T0,n,v);aco=lambda m,at,v=.08,d=2:F.acorde(m,at+T0,v,d)
SR,R,T,noise,bell,pluck=B.SR,B.R,B.T,B.noise,B.bell,B.pluck;ad=lambda x,at,v=1,p=0,b=None:B.add(x,at+T0,v,p,b)
def dato(at,v=.35):whoosh(at,v*.6,.3);golpe(at+.03,v*.8);ad(bell(91,.8,6),at+.03,.03)
def aire(a,b,v=.05):ad(noise(b-a,90,420)*F.env(b-a,.3,.3),a,v)
def papel(at):ad(noise(.30,1200,7000)*np.exp(-9*T(.30)),at,.30);golpe(at+.22,.4)
def disparo(at):boom(at,.30,70);ad(noise(.5,300,3000)*np.exp(-9*T(.5)),at,.12)
# cambios de plano
for c in(2.45,5.55,10.72,16.95,23.5,25.8,27.55,34.32,38.68,43.95,50.8,55.4,60.05,62.95,73.05,79.2,84.34,86.9,93.05,97.0,101.35,106.55):whoosh(c+.03,.22,.4)
# barrio: viento y pájaros
aire(-.2,2.4,.04)
for a in(.3,.75,1.7,1.9):x=T(.12);ad(np.sin(2*np.pi*(3100*x+2600*x*x+30*np.sin(60*x)))*np.sin(np.pi*x/.12),a,.022,R.uniform(-.7,.7))
aco((72,76,79,84),4.25,.06,1.8);boom(4.3,.25)
trib(5.55,23.4,.07);pas(5.6,10.6,2,.10);dato(5.84);dato(8.76,.45)
pas(10.75,14.5,8);dato(11.08);silbato(10.8,.3,.06)
patada(15.44,.7);red(15.95,.30);grito(15.5,.28,1.6);dato(15.5,.3);dato(15.86,.45);grito(15.95,.30,1.8);pas(17,20.1,8);dato(18.38)
subida(22.3,1.5,.20);ad(bell(60,2,2),20.3,.06);boom(22.3,.55);aco((60,64,67,72),22.3,.08,2.2);grito(22.35,.20,1.4)
patada(23.95,.5);trib(23.5,38.6,.08);golpe(26.25,.45);grito(26.2,.25,1.5)
ad(noise(2.3,300,1800)*np.linspace(0,1,int(2.3*SR))**2,28.9,.14);uuh(30.3,.16);subida(33.5,2.1,.30);whoosh(32.2,.35,.9)
patada(33.55,1);boom(33.55,.75,40);golpe(33.56,.6);red(34.1,.4);grito(33.95,.50,2.6);grito(34.4,.35,2.4)
aco((72,76,79,84),35.6,.08,2.6);dato(36.0,.4);ad(bell(96,1.8,3),36.1,.04)
trib(38.7,45.4,.09);dato(38.9);patada(40.18,.8);red(40.7,.3);grito(40.35,.32,1.6);boom(42.15,.5);grito(42.1,.42,2.4);dato(42.16,.4);aco((60,67,72,76),42.2,.08,2.2);pas(44,45.3,8)
# la caída: se corta todo
x=T(.7);ad(np.sin(2*np.pi*np.cumsum(420*np.exp(-4*x))/SR)*np.exp(-2*x),45.40,.25);boom(45.5,.8,36);trueno(45.52,.35);aire(45.5,48.2,.14);whoosh(46.5,.4,.9);dato(46.46,.3);boom(47.24,.5,38)
aire(48.2,55.4,.045);pas(48.3,49.6,1.8,.10);boom(49.0,.35,44);papel(50.84);ad(noise(.16,1500,6000)*F.env(.16,.02,.05),51.28,.35);ad(noise(.16,1500,6000)*F.env(.16,.02,.05),51.45,.35);boom(51.5,.45,44);ad(bell(84,2.2,2),53.0,.045)
trib(55.4,62.0,.035);dato(56.5,.3);silbato(60.1,.3,.06);pas(60.2,61.8,8)
for i in range(8):click(60.2+i*.09,.16)
for a in(61.9,62.12,62.34):silbato(a,.16 if a<62.3 else .5,.07)
uuh(62.05,.22);boom(62.05,.45,40);aire(62.9,69,.05);papel(66.44);boom(66.56,.6,40)
for a in(67.0,67.5,68.0):golpe(a,.28)
aco((60,64,67),69.3,.05,1.6);trib(69.2,73,.05);dato(71.1,.45)
for i in range(7):ad(bell(100+i%3,.3,16),71.15+i*.06,.030,R.uniform(-.5,.5))
for i in range(36):click(73.3+i*.06,.10)
boom(75.5,.75,38);golpe(75.5,.5);boom(76.5,.35,38);aire(75.6,79.1,.06)
ad(noise(1.6,300,1400)*F.env(1.6,.1,.3)*(1+.5*np.sin(40*T(1.6))),77.5,.05);dato(77.7,.3);boom(78.3,.4,40);pas(79.3,81.1,2,.10);dato(79.66,.3);dato(81.3,.35)
for i in range(7):golpe(82.42+i*.16,.26)
aire(84.3,93,.06)
for m in range(2):
    golpe(85.34+m*.3,.35)
    for d in range(28):click(85.57+m*.3+d*.022,.07)
pas(87,88.4,1.7,.08);boom(90.94,.35,42);boom(91.86,.5,42)
for i in range(4):[boom(93.4+i*.85+q,.22*(1-.4*(q>0)),48) for q in(0,.24)]
subida(96.28,.9,.18);boom(96.28,.5,46);aco((60,67,72,76),96.3,.07,2.4);ad(bell(91,2,2.4),97.6,.05);dato(97.3,.28)
golpe(104.25,.35);golpe(104.41,.30);whoosh(105.5,.3,.4);whoosh(105.66,.22,.4);trib(106.5,108.2,.06);pas(106.6,108.2,8)
aire(108.3,111.4,.06);disparo(108.35);patada(110.4,.8);red(111.0,.3);trib(111.4,114.8,.08);aco((72,76,79,84),111.5,.06,2.4);subida(114.85,1.6,.14)
# música tensa propia: piano, colchón grave y pulso, entre la caída y "Copió el festejo"
mus=B.mus;b=60/56.5;CH=[(33,57,60,64),(29,57,60,65),(36,55,60,64),(31,55,59,62)];a0=45.9;fin=103.8;t=a0;i=0
def piano(m,d=3.2):f=B.hz(m);x=T(d);return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x)/h**1.6*np.exp(-(1.1+.55*h)*x) for h in range(1,9))*np.minimum(x/.004,1)+.04*noise(d,200,2500)*np.exp(-40*x)
while t<fin-1:
    c=CH[i%4];L=4*b;fase=(t-a0)/(fin-a0);e=min(t+L,fin);B.pad((c[0]+12,c[1],c[2],c[3]),t+T0,e+T0,.030+.012*fase,1.9);B.pad((c[0],),t+T0,e+T0,.07,2.2)
    M=[(0,c[3]+12),(1.5,c[2]+12),(2,c[1]+12),(3,c[2]+12)] if i%2==0 else [(0,c[1]+12),(1,c[3]+12),(2.5,c[2]+12),(3,c[3])]
    for q,m in M:
        if t+q*b<fin:ad(piano(m),t+q*b,.26,.25*(-1)**int(q),mus)
    if i>=3:
        for q in range(8):
            if t+q*b/2<fin:ad(pluck(c[0]+24,.35,12),t+q*b/2,.10+.08*fase,0,mus)
    if i>=1:
        for q in(0,2):x=T(1);ad(np.sin(2*np.pi*(44*x+5*(1-np.exp(-14*x))))*np.exp(-5*x),t+q*b,.34,0,mus)
    t+=L;i+=1
k=np.arange(B.n)/SR-T0;mus*=(np.clip((k-a0+.1)/.8,0,1)*np.clip((fin+.05-k)/.5,0,1))[:,None]
N=2**int(np.ceil(np.log2(B.n+2*SR)));ir=R.normal(size=(int(1.8*SR),2))*np.exp(-3.8*T(1.8))[:,None];H=np.fft.rfft(ir,N,axis=0)
for x,g,sal in((B.fx,.006,sys.argv[1]),(mus,.012,sys.argv[2])):
    y=x+g*np.fft.irfft(np.fft.rfft(x,N,axis=0)*H,N,axis=0)[:B.n];y=np.tanh(y/np.abs(y).max()*1.6);w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y/np.abs(y).max()*.9*32767).astype('<i2').tobytes());w.close()
