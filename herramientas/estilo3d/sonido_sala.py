"""Efectos y música propia de la historia de Sala (el gancho va aparte). Uso: python3 sonido_sala.py efectos.wav musica.wav
Los tiempos son los de la grabación; el video va 0,20 s después."""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
T0=.2;B.D=142.0;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4')
import sonido_futbol as F
SR,R,T,noise,bell,pluck=B.SR,B.R,B.T,B.noise,B.bell,B.pluck;tr=lambda f:lambda at,*a,**q:f(at+T0,*a,**q)
boom,golpe,whoosh,click,subida=map(tr,(B.boom,B.golpe,B.whoosh,B.click,B.subida));grito,uuh,silbato,patada,red=map(tr,(F.grito,F.uuh,F.silbato,F.patada,F.red))
trib=lambda a,b,v=.08:F.tribuna(a+T0,b+T0,v);pas=lambda a,b,n=8,v=.10:F.pasos(a+T0,b+T0,n,v);ad=lambda x,at,v=1,p=0,b=None:B.add(x,at+T0,v,p,b)
def dato(at,v=.30):whoosh(at,v*.6,.3);golpe(at+.03,v*.7);ad(bell(91,.8,6),at+.03,.025)
def cama(a,b,lo,hi,v,f=.3):
    for q in(-.6,.6):ad(noise(b-a,lo,hi)*F.env(b-a,f,f),a,v,q)
def motor(a,b,v,f=78,sube=0):
    x=T(b-a);e=F.env(b-a,.15,.15);fr=(f+sube*x/x[-1])*(1+.012*np.sin(np.pi*x));p=2*np.pi*np.cumsum(fr)/SR;s=sum(np.sin(p*h+h)/h**1.1 for h in(1,2,3,4,6))*(1+.25*np.sin(p/2))+.5*noise(b-a,60,500)
    for q in(-.3,.3):ad(s*e,a,v*.35,q)
lluvia=lambda a,b,v:cama(a,b,1200,8000,v);mar=lambda a,b,v:ad(noise(b-a,120,900)*F.env(b-a,.3,.3)*(.6+.4*np.sin(2*np.pi*.35*T(b-a))),a,v)
papel=lambda at:(ad(noise(.3,1200,7000)*np.exp(-9*T(.3)),at,.26),golpe(at+.22,.35))
def camion(a,b,v):x=T(b-a);ad((sum(np.sin(2*np.pi*38*h*x+h)/h for h in(1,2,3,5))*(1+.4*np.sin(2*np.pi*19*x))+.4*noise(b-a,40,300))*F.env(b-a,.3,.3),a,v)
for c in(17.2,18.84,22.68,26.88,30.5,31.58,32.58,33.86,37.25,41.5,44.32,46.1,49.78,51.34,57.22,60.72,64.16,67.2,71.52,82.4,84.4,87.22,89.44,98.22,100.52,103.32,107.88,110.74,115.22,120.46,122.82,127.86,131.76,134.36,137.26):whoosh(c+.03,.18,.4)
# pueblo
cama(13.6,18.8,90,420,.035)
for a in(13.9,14.6,15.8,16.6,23.2,24.6):x=T(.12);ad(np.sin(2*np.pi*(3100*x+2600*x*x+30*np.sin(60*x)))*np.sin(np.pi*x/.12),a,.02,R.uniform(-.7,.7))
for k in range(5):patada(13.68+(k*np.pi)/4.4,.22)
dato(14.9);camion(17.2,18.8,.10);trib(20.2,22.6,.07);subida(21.9,1.3,.14);dato(21.3);cama(22.7,26,90,420,.035);pas(22.8,25.9,2.1,.10);dato(22.84)
grito(26.05,.30,1.5);trib(26,28.3,.07);dato(27.3);cama(28.4,30.5,90,420,.05)
trib(30.5,46,.07);pas(30.5,33.8);[dato(a,.26) for a in(30.5,31.55,32.55)];dato(35.58,.4);pas(37.25,38.9);subida(37.9,.9,.16);boom(37.86,.4)
for a,v in((39.24,.30),(40.02,.36),(40.76,.44)):patada(a,.9);red(a+.38,.32);grito(a+.25,v,1.5)
for i in range(11):click(42.1+i*.078,.16)
dato(42.95,.45);grito(43,.28,2);grito(44.4,.32,2.2)
for r in(46.15,46.85):[ad((np.sin(2*np.pi*880*T(.32))+np.sin(2*np.pi*1108*T(.32)))*F.env(.32,.01,.05)*(.5+.5*np.sign(np.sin(2*np.pi*22*T(.32)))),r+d,.035) for d in(0,)]
click(47.55,.4);dato(46.7,.2);trib(49.8,57.2,.07);grito(49.9,.30,1.8);boom(49.9,.45);dato(52.3,.4);dato(54.42,.35)
t=57.75
while t<58.25:ad(noise(.12,2500,8000)*np.sin(np.pi*T(.12)/.12),t,.07);t+=.14
click(59.75,.8);ad(noise(.35,1500,8000)*np.exp(-11*T(.35)),59.75,.3);subida(59.72,.5,.10);dato(62.8,.25)
trib(64.2,67.1,.05);ad(noise(.25,150,900)*np.exp(-16*T(.25)),65.35,.3)
for i in range(16):ad(noise(.05,900,4500)*np.exp(-70*T(.05)),65.3+i*.11+R.uniform(0,.05),.10,R.uniform(-.7,.7))
# la noche
cama(67.2,71.5,80,500,.07);lluvia(67.2,71.5,.03);pas(67.3,71.4,1.9,.14);motor(71.5,75.2,.10,58);lluvia(71.5,75.2,.03);click(73.2,.3);ad(bell(88,.35,14),73.62,.06)
motor(75.2,76.6,.34,70,26);whoosh(75.9,.4,1);motor(76.55,79.2,.28,84);lluvia(76.55,79.2,.06)
cama(79.2,82.4,60,250,.04)
for a in(79.45,80.15):ad(bell(86,.9,5),a,.11)
x=T(.5);ad(noise(.5,800,6000)*F.env(.5,.02,.1),80.5,.16);ad(np.sin(2*np.pi*190*x)*np.exp(-5*x),80.5,.20);boom(81.0,.8,34)
mar(82.4,89.4,.16);lluvia(82.4,84.4,.05)
for k in range(28):ad(noise(.06,60,700)*np.sin(np.pi*T(.06)/.06),82.4+k*.072,.20,.4*np.sin(k))
dato(84.8,.25);boom(86.2,.55,36);cama(87.2,89.4,90,420,.05)
for i in range(46):ad(bell(84+int(R.integers(0,4))*3,.5,9),89.6+3.0*(i/46)**.8,.014,R.uniform(-.8,.8))
x=T(3);ad(noise(3,50,320)*F.env(3,.4,.4),93,.22);[ad(bell(70,1.4,3),a,.05) for a in(93.6,94.7)];boom(95.95,.45,36)
papel(98.24);[ad(noise(.3,2500,7000)*F.env(.3,.03,.05),a,.07) for a in(99.2,99.72)];papel(100.54);[golpe(a,.35) for a in(101.5,102.1)];boom(102.5,.6,40);golpe(102.5,.6)
x=T(4.3);ad(noise(4.3,2200,7500)*F.env(4.3,1.2,.4),103.5,.055);dato(103.82,.25);cama(107.9,110.7,80,500,.06);lluvia(107.9,110.7,.03);boom(108.5,.5,38);click(109.45,.5)
x=T(1.4);boom(112.95,.7,40);ad((np.sin(2*np.pi*410*x)+.6*np.sin(2*np.pi*977*x)+.4*np.sin(2*np.pi*1630*x))*np.exp(-4*x),112.95,.10);dato(112.6,.25)
camion(115.2,118.6,.11);click(118.2,.5);cama(118.3,120.4,90,420,.04);[ad(noise(.18,1800,7000)*F.env(.18,.02,.05),a,.12) for a in(120.9,121.5,122.1)]
dato(125.2,.2);subida(127.0,1.6,.12);trib(127.9,131.7,.11);grito(128.3,.16,2.8)
# la tribuna canta: coro sintético sobre una melodía propia
def coro(a,n,d,v):
    for k in range(9):
        x=T(d);f=B.hz(n)*R.uniform(.985,1.015)*(1+.006*np.sin(2*np.pi*5*x+k));p=2*np.pi*np.cumsum(f)/SR;ad(sum(np.sin(p*h+k)*g for h,g in((1,1),(2,.7),(3,.45),(4,.2),(5,.12)))*F.env(d,.07,.12),a+R.uniform(0,.05),v,R.uniform(-.9,.9))
for a,n,d in((129.3,57,.42),(129.75,57,.42),(130.2,60,.8),(131.05,57,.65)):coro(a,n,d,.016)
cama(131.8,134.3,90,420,.05);dato(132.3,.2);trib(134.4,140.6,.09);grito(135.3,.14,2.4)
for a,n,d in((137.5,57,.42),(137.95,57,.42),(138.4,60,.8),(139.3,62,.42),(139.75,60,.42),(140.2,57,.6)):coro(a,n,d,.015)
motor(140.2,141.8,.11,72);lluvia(140.2,141.8,.03);ad(bell(88,.35,14),141.0,.05)
# ---------- música propia: pueblo (guitarra), subida (pulso), noche (piano), homenaje (piano y cuerdas) ----------
mus=B.mus
def piano(m,d=3.4):f=B.hz(m);x=T(d);return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x)/h**1.6*np.exp(-(1.0+.5*h)*x) for h in range(1,9))*np.minimum(x/.004,1)+.03*noise(d,200,2500)*np.exp(-40*x)
pad=lambda c,a,b,v,br=1.8:B.pad(c,a+T0,b+T0,v,br)
def tramo(a,b,ch,L,f):
    n=max(1,round((b-a)/L));L=(b-a)/n
    for i in range(n):f(a+i*L,L,ch[i%len(ch)],i)
def pueblo(t,L,c,i):
    pad(c,t,t+L,.022);[ad(pluck(c[j%4]+12*(j>3),1.3,3.5),t+j*L/8,.20,.3*(-1)**j,mus) for j in(0,1,2,3,5,6)];ad(piano(c[3]+12),t,.14,0,mus)
def sube(t,L,c,i):
    pad(c,t,t+L,.028);b=L/8
    for j in range(16):ad(pluck(c[1+j%3]+12*(j%4==3)+12,.4,9),t+j*b/2,.13*(1 if j%4==0 else .6),.35*(-1)**j,mus)
    for j in range(4):x=T(.6);ad(np.sin(2*np.pi*(46*x+6*(1-np.exp(-16*x))))*np.exp(-7*x),t+j*2*b,.42,0,mus);ad(noise(.14,900,6000)*np.exp(-26*T(.14)),t+(j*2+1)*b,.10,0,mus)
    ad(piano(c[2]+12,2),t,.18,0,mus);ad(piano(c[3]+12,2),t+3*b,.15,0,mus)
def noche(t,L,c,i):
    pad(c,t,t+L,.030,1.9);pad((c[0]-12,),t,t+L,.05,2.2)
    for q,m in(((0,c[3]+12),(.42,c[2]+12)) if i%2 else ((0,c[1]+12),(.25,c[3]+12),(.62,c[2]+12))):ad(piano(m),t+q*L,.24,.2*np.sin(t),mus)
def homen(t,L,c,i):
    pad(c,t,t+L,.045,1.6);pad((c[0]+12,c[2]+12),t,t+L,.022,1.5)
    for j,m in enumerate((c[0],c[1]+12,c[2]+12,c[3]+12,c[2]+12,c[1]+12)):ad(piano(m,2.6),t+j*L/6,.20 if j%3==0 else .13,.3*np.sin(j),mus)
Dm,Bb,Fa,Do,Gm,La=(50,57,62,65),(46,53,58,62),(53,57,60,65),(48,55,60,64),(43,55,58,62),(45,52,57,61)
tramo(13.7,26.0,(Fa,Do,Dm,Bb),3.07,pueblo);tramo(26.0,37.2,(Dm,Bb,Fa,Do),2.8,sube);tramo(37.66,46.0,(Bb,Do,Dm,Fa),2.08,sube);tramo(46.1,49.9,(Bb,Do),1.9,pueblo);tramo(49.9,60.7,(Fa,Do,Dm,Bb),2.7,sube)
tramo(60.7,67.2,(Bb,Fa,Gm),2.2,pueblo);tramo(67.2,80.5,(Dm,Gm,Bb,La),3.32,noche);tramo(82.4,98.2,(Dm,Bb,Gm,La),3.16,noche)
tramo(98.2,120.4,(Dm,La,Bb,Gm),3.17,noche);tramo(122.6,140.9,(Bb,Fa,Do,Dm),3.05,homen)
k=np.arange(B.n)/SR-T0;g=np.ones(B.n)
for a,b in((80.5,82.3),(37.3,37.62)):g*=1-np.clip((k-a)/.12,0,1)*np.clip((b-k)/.15,0,1)
mus*=(g*np.clip((141.3-k)/1.0,0,1))[:,None]
N=2**int(np.ceil(np.log2(B.n+2*SR)));ir=R.normal(size=(int(1.9*SR),2))*np.exp(-3.4*T(1.9))[:,None];H=np.fft.rfft(ir,N,axis=0)
for z,q,sal in((B.fx,.006,sys.argv[1]),(mus,.013,sys.argv[2])):
    y=z+q*np.fft.irfft(np.fft.rfft(z,N,axis=0)*H,N,axis=0)[:B.n];y=np.tanh(y/np.percentile(np.abs(y),99.97)*.95);w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y/np.abs(y).max()*.9*32767).astype('<i2').tobytes());w.close()
