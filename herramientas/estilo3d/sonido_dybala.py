"""Efectos y música propia (piano, sin derechos de terceros) de la historia de Dybala. Uso: python3 sonido_dybala.py efectos.wav musica.wav
Tiempos en segundos del video."""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
T0=0;B.D=134.8;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4')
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
for c in(9.05,10.95,13.0,24.5,27.1,36.82,41.42,46.45,48.15,62.45,67.8,75.95,82.33,85.0,89.85,91.65,103.72,109.4,114.85,124.84):whoosh(c+.02,.20,.4)
if os.environ.get('CANCION'):aco=lambda *a,**k:None  # con una canción encima, sin acordes propios
# comienzo y final
trib(0,5.95,.05);dato(.2,.28);dato(3.46,.4);subida(5.0,1.4,.16);boom(5.03,.55);aco((60,64,67,72),5.05,.07,2.2);trib(130.5,134.7,.05);subida(134.2,1.4,.10)
# infancia
aire(6,13,.035);dato(6.47);dato(6.78)
for a in(7.3,7.9,13.4,14.1):x=T(.12);ad(np.sin(2*np.pi*(3100*x+2600*x*x+30*np.sin(60*x)))*np.sin(np.pi*x/.12),a,.02,R.uniform(-.7,.7))
x=T(4.0);ad(sum(np.sin(2*np.pi*f*x+.6*np.sin(2*np.pi*7*x))/h for h,f in((1,62),(2,124),(3,187)))*F.env(4.0,.3,.4),9.05,.045);ad(noise(4.0,80,700)*F.env(4.0,.3,.4),9.05,.07);dato(11.32,.4)
for i in range(3):patada(13.35+i/1.35*.98,.18)
aire(15.3,20,.05);boom(17.08,.5,38);ad(bell(64,3,1.5),17.1,.05);boom(18.2,.3,40);aire(20,22.4,.02);dato(21.02,.22)
# Instituto
trib(22.5,31.6,.07);pas(22.5,24.4,6);dato(22.7,.45);patada(25.45,.7);red(25.97,.3);grito(25.95,.28,1.8);dato(25.88,.35);grito(27.15,.30,2.2);dato(27.33);dato(28.03,.4);subida(30.1,1,.12);aco((72,76,79,84,88),30.2,.07,2.4);ad(bell(96,2,3),30.3,.04);ad(bell(100,2,3),30.7,.03)
# Juventus y Barcelona
trib(31.7,50,.045);pas(31.7,36.7,1.6,.06);dato(31.75);dato(33.93,.5)
for i in range(7):ad(bell(100+i%3,.3,16),33.95+i*.06,.028,R.uniform(-.5,.5))
dato(37.33,.4);boom(39.5,.5,42);dato(39.72,.45);boom(44.2,.5,42);dato(44.25,.35);whoosh(45.05,.25,.25)
silbato(46.5,.25,.05);patada(47.55,.8);red(48.03,.3);grito(47.95,.28,1.1);dato(47.6,.3);patada(48.75,.9);red(49.1,.35);grito(48.95,.42,2.2);dato(48.35,.4);boom(48.8,.4)
subida(51.15,1,.16);aco((60,67,72,76,79),51.25,.08,2.4);dato(51.25,.35);ad(bell(91,2,2),51.2,.05)
x=T(.7);ad(np.sin(2*np.pi*np.cumsum(420*np.exp(-4*x))/SR)*np.exp(-2*x),52.4,.14);dato(53.13,.3);boom(54.3,.7,36);dato(55.33,.45)
trib(56.45,62.3,.05);pas(56.5,62.3,8,.09);dato(58.13,.3);dato(60.73,.35);dato(61.08,.35)
# Rusia, contrato
aire(62.5,67.7,.05);dato(62.93,.3);boom(65.7,.35,40)
for i in range(18):click(64.5+i*.034,.11)
for i in range(5):golpe(68.34+i*.12,.28);ad(bell(84+i*2,1.2,4),68.34+i*.12,.03)
dato(68.73,.35);papel(70.3);boom(71.22,.7,40);golpe(71.22,.6);aire(72.9,74.6,.05);boom(73.02,.35,42)
# Roma
trib(74.65,79.4,.07);dato(75.08,.4);dato(76.03,.3);pas(77.4,78.1,6);patada(78.55,.9);whoosh(78.62,.5,.35);grito(78.9,.26,.8);boom(79.5,.9,36);golpe(79.5,.6);uuh(79.6,.22);aire(79.9,82.3,.06)
for i in range(3):[boom(80.3+i*.75+q,.24*(1-.4*(q>0)),48) for q in(0,.22)]
dato(81.13,.3)
# Qatar
trib(82.4,91.6,.06);dato(82.73,.4);dato(83.75,.3);dato(85.78,.4);dato(88.38,.4);pas(89.9,91.5,2.2,.10);dato(90.58,.4);uuh(91.7,.24);dato(92.33,.35);trib(93.5,95.4,.02)
for i in range(4):[boom(93.55+i*.62+q,.34*(1-.4*(q>0)),48) for q in(0,.2)]
ad(noise(.8,500,2500)*F.env(.8,.3,.4),94.55,.07);patada(95.95,1);subida(96.5,.5,.16);red(96.5,.45);boom(96.52,.9,40);grito(96.5,.55,3.0);grito(97.1,.42,3.0);dato(97.28,.45);aco((60,64,67,72,76,79),97.28,.09,3.0);trib(96.5,99,.13)
# la 10
trib(99.1,105,.04);dato(100.38,.3);subida(102.3,1,.10);boom(102.38,.5);dato(102.38,.4);patada(104.15,.8);red(104.58,.3);grito(104.5,.32,1.0);dato(104.13,.3);boom(105.82,.5,38);dato(105.82,.3)
aire(107,109.3,.05);uuh(107.05,.14);dato(107.73,.3);papel(109.45);ad(noise(.28,1500,6000)*F.env(.28,.02,.05),111.56,.32);boom(111.85,.5,42);click(113.33,.3);ad(bell(76,1.5,3),113.35,.04)
grito(115.0,.28,1.3);dato(114.98,.4);aco((60,64,67,72),115.0,.06,1.6)
aire(116.3,124.8,.045);pas(116.4,119.3,1.8,.07);dato(117.58,.28);boom(119.45,.45,38);dato(121.03,.35);boom(123.08,.5,40);dato(123.08,.3)
for i in range(2):patada(125.15+i*.74,.20)
for a in(126.38,126.83,127.33,127.83):golpe(a,.3)
dato(126.63,.25);boom(129.13,.7,36);dato(129.13,.35)
# música propia: piano, colchón y pulso
mus=B.mus
def piano(m,d=3.4):f=B.hz(m);x=T(d);return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x)/h**1.7*np.exp(-(1.0+.55*h)*x) for h in range(1,9))*np.minimum(x/.004,1)+.03*noise(d,200,2500)*np.exp(-40*x)
AL=[(36,55,60,64),(43,55,59,62),(33,57,60,64),(29,57,60,65)];TR=[(33,57,60,64),(29,57,60,65),(36,55,60,64),(31,55,59,62)]
# tramo: inicio, fin, acordes, pulsaciones por minuto, fuerza del pulso
for a0,f0,CH,bpm,pu in((0,15.1,AL,84,.4),(15.5,22.3,TR,62,0),(22.5,52.3,AL,104,1),(52.5,67.6,TR,76,.5),(67.8,70.2,AL,84,.5),(70.3,74.5,TR,62,0),(74.65,79.4,AL,104,.8),(80.2,91.5,TR,84,.8),(97.0,105.0,AL,104,1),(105.1,114.8,TR,72,.3),(114.9,116.2,AL,84,.3),(116.3,130.3,TR,66,.25),(130.4,134.8,AL,84,.4)):
    b=60/bpm;t=a0;i=0;z=np.zeros_like(mus)
    while t<f0-.3:
        c=CH[i%4];e=min(t+4*b,f0);B.pad((c[0]+12,c[1],c[2],c[3]),t,e,.034,1.9)if 0 else None
        for n in(c[0]+12,c[1],c[2],c[3]):x=T(e-t+.5);ad(sum(np.sin(2*np.pi*B.hz(n)*(1+d)*x+p)for d,p in((-.0016,0),(.0016,2)))*F.env(e-t+.5,.5,.5),t,.030,0,z)
        ad(piano(c[0]+12),t,.24,0,z)
        for q,n in([(0,c[3]+12),(1.5,c[2]+12),(2,c[1]+12),(3,c[2]+12)]if i%2==0 else[(0,c[1]+12),(1,c[3]+12),(2.5,c[2]+12),(3,c[3])]):
            if t+q*b<f0:ad(piano(n),t+q*b,.24,.25*(-1)**int(q),z)
        if pu:
            for q in range(8):
                if t+q*b/2<f0:ad(pluck(c[0]+24,.35,12),t+q*b/2,.13*pu,0,z)
            for q in range(4)if pu>.7 else(0,2):
                if t+q*b<f0:x=T(.6);ad(np.sin(2*np.pi*(44*x+5*(1-np.exp(-14*x))))*np.exp(-6*x),t+q*b,.34*pu,0,z)
        t+=4*b;i+=1
    k=np.arange(B.n)/SR;mus+=z*(np.clip((k-a0+.05)/.15,0,1)*np.clip((f0+.35-k)/.5,0,1))[:,None]
N=2**int(np.ceil(np.log2(B.n+2*SR)));ir=R.normal(size=(int(1.8*SR),2))*np.exp(-3.8*T(1.8))[:,None];H=np.fft.rfft(ir,N,axis=0)
for x,g,sal in((B.fx,.006,sys.argv[1]),(mus,.012,sys.argv[2])):
    y=x+g*np.fft.irfft(np.fft.rfft(x,N,axis=0)*H,N,axis=0)[:B.n];y=np.tanh(y/np.abs(y).max()*1.6);w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y/np.abs(y).max()*.9*32767).astype('<i2').tobytes());w.close()
