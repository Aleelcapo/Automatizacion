"""Música original electrónica/indie dance, estilo menú de videojuego de fútbol. Uso: python3 musica_menu.py salida.wav"""
import sys,wave,numpy as np
from functools import lru_cache
SR=44100;BPM=122;b=60/BPM;C=4*b;S16=b/4;NC=64;N=int((NC*C+3)*SR);R=np.random.default_rng(21)
BUS={k:np.zeros((N,2),'f4') for k in('kick','perc','bajo','pad','pluck','lead','voz','fx')};T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
def add(k,x,t,v=1,p=0):
    i=int(t*SR);x=x[:max(0,N-i)];B=BUS[k]
    if x.ndim==1:B[i:i+len(x),0]+=x*v*np.cos((p+1)*np.pi/4)*1.2;B[i:i+len(x),1]+=x*v*np.sin((p+1)*np.pi/4)*1.2
    else:B[i:i+len(x)]+=x*v
def fil(x,lo=0,hi=20000,o=4):
    F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR);g=1/np.sqrt(1+(f/hi)**(2*o));g=g/np.sqrt(1+(lo/np.maximum(f,1))**(2*o)) if lo else g;return np.fft.irfft(F*(g[:,None] if x.ndim>1 else g),len(x),axis=0)
ru=lambda d,lo,hi:(lambda y:y/np.abs(y).max())(fil(R.normal(size=int(d*SR)),lo,hi))
def env(d,a,dec,s,r):x=T(d+r);e=np.where(x<a,x/a,s+(1-s)*np.exp(-(x-a)/dec));return e*np.where(x>d,np.exp(-(x-d)/(r/4)),1)
def saw(f,x,fase=0):   # diente de sierra sin aliasing
    h=max(1,int(min(40,15000/f)));p=2*np.pi*f*x+fase;return sum(np.sin(k*p)/k for k in range(1,h+1))*.6
# batería
x=T(.42);KICK=np.tanh(1.8*np.sin(2*np.pi*(47*x+11*(1-np.exp(-34*x))))*np.exp(-6.2*x))+.22*ru(.42,1500,9000)*np.exp(-170*x)
x=T(.36);CLAP=sum(ru(.36,900,8500)*np.exp(-26*np.maximum(x-d,0))*(x>=d)*v for d,v in((0,.5),(.011,.6),(.023,1)))+.35*np.sin(2*np.pi*205*x)*np.exp(-30*x)
x=T(.05);HC=[ru(.05,7500,16000)*np.exp(-85*x) for _ in range(5)];x=T(.24);HO=[ru(.24,6500,15500)*np.exp(-15*x) for _ in range(3)];x=T(2.6);CR=ru(2.6,3500,15000)*np.exp(-1.9*x);x=T(.09);SHK=[ru(.09,5000,13000)*np.sin(np.pi*x/.09)**2 for _ in range(4)];x=T(.18);TOM=[np.sin(2*np.pi*(f*x+3*(1-np.exp(-25*x))))*np.exp(-15*x) for f in(120,160,210)]
@lru_cache(None)
def bajo(m,d):x=T(d+.06);f=hz(m);y=saw(f,x)*.6+np.sin(2*np.pi*f*x)+.45*np.sign(np.sin(2*np.pi*f*x))*.5;a=fil(y,0,260,2);z=fil(y,0,1500,2);k=np.exp(-11*x);return np.tanh(1.5*(a*(1-k)+z*k+.35*z))*env(d,.004,.18,.65,.06)[:len(x)]
@lru_cache(None)
def super_(m,d,br):
    x=T(d+.25);L=np.zeros((len(x),2));
    for i,c in enumerate((-.17,-.10,-.04,0,.05,.11,.18)):y=saw(hz(m)*2**(c/12),x,i*1.7);p=(i-3)/3*.85;L[:,0]+=y*np.sqrt((1-p)/2);L[:,1]+=y*np.sqrt((1+p)/2)
    return fil(L,160,br,2)*env(d,.012,.5,.75,.25)[:len(x),None]*.22
@lru_cache(None)
def pluck(m,br):x=T(.5);f=hz(m);y=saw(f*1.002,x)+saw(f*.998,x,1)+.5*np.sin(4*np.pi*f*x);k=np.exp(-16*x);return (fil(y,150,br,2)*k+fil(y,150,br*.35,2)*(1-k))*np.exp(-7.5*x)*np.minimum(x/.002,1)*.4
VOC={'a':((800,90,1),(1250,110,.7),(2700,180,.3)),'e':((480,80,1),(1900,130,.55),(2600,180,.3)),'o':((480,80,1),(880,100,.6),(2600,200,.12)),'u':((350,70,1),(750,90,.35),(2400,200,.08))}
@lru_cache(None)
def voz(m,d,v):   # sílaba cantada y cortada, con octava abajo
    x=T(d+.05);out=np.zeros((len(x),2))
    for i,(o,c) in enumerate(((0,-.06),(0,.07),(-12,.02))):
        f=hz(m+o)*2**(c/12)*(1+.045*np.exp(-38*x));ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(h*ph+i*h)*(sum(g*np.exp(-.5*((h*hz(m+o)-k)/w)**2) for k,w,g in VOC[v])+.04)/h**.25 for h in range(1,26) if h*hz(m+o)<7000);p=(-.7,.7,0)[i];out[:,0]+=y*np.sqrt((1-p)/2);out[:,1]+=y*np.sqrt((1+p)/2)
    out+=ru(d+.05,2500,9000)[:len(x),None]*np.exp(-45*x)[:,None]*.25;return out*env(d,.008,.2,.7,.05)[:len(x),None]
@lru_cache(None)
def lead(m,d):x=T(d+.12);f=hz(m)*(1+.006*np.sin(2*np.pi*5.5*x)*np.minimum(x/.2,1));ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(k*ph)/k for k in range(1,22,2))+.5*sum(np.sin(k*ph*1.004)/k for k in range(1,18));return fil(y,200,4200,2)*env(d,.006,.25,.6,.12)[:len(x)]*.5
# Fa - Sol - La menor - Do (dos compases cada vuelta de medio); gancho propio
AC=[(41,(60,65,69,72)),(43,(62,67,71,74)),(45,(60,64,69,76)),(48,(60,64,67,72))]
GAN=[(0,76,'e',1.5),(2,76,'a',1),(3,74,'e',2),(6,72,'o',2),(8,69,'a',1.5),(10,72,'e',2),(13,74,'o',2.5),(16,74,'e',1.5),(18,74,'a',1),(19,72,'e',2),(22,71,'o',2),(24,67,'a',1.5),(26,71,'e',2),(29,72,'o',2.5),(32,76,'e',1.5),(34,76,'a',1),(35,79,'e',2),(38,76,'o',2),(40,72,'a',1.5),(42,76,'e',2),(45,74,'o',2.5),(48,72,'e',1.5),(50,72,'a',1),(51,74,'e',2),(54,72,'o',2),(56,67,'a',1.5),(58,69,'e',2),(61,72,'u',2.5)]
ARP=(0,2,3,1,2,0,3,2,1,3,0,2,3,1,2,3);KI=[]
def kick(t,v=1):add('kick',KICK,t,v);KI.append(t)
# compases: 0 intro · 8 entra el ritmo · 16 estribillo · 32 pausa · 40 sube · 48 estribillo final
def zona(c):return 'intro' if c<8 else 'estrofa' if c<15 else 'corte' if c==15 else 'drop' if c<32 else 'pausa' if c<40 else 'sube' if c<47 else 'corte' if c==47 else 'drop'
for c in range(NC):
    t=c*C;z=zona(c);r,ac=AC[c%4];D=z=='drop';fuerte=c>=48
    if z in('estrofa','drop'):
        for q in range(4):kick(t+q*b)
    if z=='sube':
        for q in range(4 if c<44 else 8):kick(t+q*b*(1 if c<44 else .5),.7)
    if z in('estrofa','drop') or(z=='intro' and c>=4):
        for q in(1,3):add('perc',CLAP,t+q*b,.55 if z!='intro' else .28)
    if z in('estrofa','drop','sube'):
        for i in range(16):add('perc',SHK[i%4],t+i*S16,.16 if i%4==2 else .07,.35)
    if z in('estrofa','drop'):
        for q in range(4):add('perc',HO[q%3],t+(q+.5)*b,.26 if D else .18,-.15)
        for i in(3,7,10,15):add('perc',HC[i%5],t+i*S16,.20,-.4)
    if c%8==7 and z!='corte':
        for i,k in((10,2),(11,2),(12,1),(13,1),(14,0),(15,0)):add('perc',TOM[k],t+i*S16,.45,(k-1)*.4)
    if z in('estrofa','drop'):
        for i,o,d in((0,0,1.6),(3,0,1),(6,12,1),(7,0,1.4),(10,0,1.5),(12,7,1),(14,12,1),(15,10 if r in(41,43,48) else 12,.8)) if D else ((0,0,2.5),(3,0,1),(7,0,2),(10,0,1.5),(14,12,1)):add('bajo',bajo(r-12+(o if o!=10 else 7),round(d*S16,4)),t+i*S16,.9)
    elif z=='sube':
        for i in range(0,16,2):add('bajo',bajo(r-12,round(1.3*S16,4)),t+i*S16,.5+.05*(c-40))
    if D:
        for i,d in((0,2.4),(3,2.4),(6,3.4),(10,2.4),(13,2.6)):
            for m in ac:add('pad',super_(m,round(d*S16,4),6500 if fuerte else 5200),t+i*S16,.50)
    elif z!='corte':
        br={'intro':900+c*130,'estrofa':1700,'pausa':1200+(c-32)*110,'sube':1800+(c-40)*520}[z]
        for m in ac:add('pad',super_(m,round(C*.98,4),br),t,.34 if z!='pausa' else .48)
    if z!='corte':
        br={'intro':900+c*380,'estrofa':3800,'drop':5200,'pausa':1600+(c-32)*300,'sube':2600+(c-40)*700}[z]
        for i in range(16):
            if z=='drop' and i in(1,5,9,12):continue
            add('pluck',pluck(ac[ARP[i]]+12,br),t+i*S16,(.34 if D else .55)*(1 if i%4==0 else .7),.6*np.sin(i*1.9+c))
for s,v,ld in((16,.50,0),(24,.55,0),(48,.55,1),(56,.58,1)):
    for blq in(0,64):
        for i,m,vo,d in GAN:
            t=s*C+(i+blq)*S16;add('voz',voz(m,round(d*S16*.88,4),vo),t,v)
            if ld:add('lead',lead(m+12,round(d*S16*.9,4)),t,.42)
for s in(8,36):   # adelantos del gancho
    for i,m,vo,d in GAN:
        if s==8 and i%32>14:continue
        add('voz',voz(m,round(d*S16*.88,4),vo),s*C+i*S16,.26 if s==8 else .40)
# subidas, golpes y silencio antes del estribillo
def sube(fin,n):
    d=n*C;x=T(d);k=x/d;y=R.normal(size=len(x));P=np.zeros(len(x));L=len(x)//24+1
    for i in range(24):s=slice(i*L,(i+1)*L);P[s]=fil(y,500+i*170,2500+i*480)[s]
    add('fx',P/np.abs(P).max()*k**2,fin-d,.42);f=220*2**(k*2);add('fx',fil(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),300,3500)*k**2.5,fin-d,.07)
for f in(16*C-C*.5,48*C-C*.5):sube(f,6 if f<20*C else 7)
for c in(15,47):
    for i in range(8):add('perc',CLAP,c*C+i*S16,.18+.05*i)
    add('voz',voz(76,round(b*.8,4),'e'),c*C+2.5*b,.6);add('voz',voz(79,round(b*.5,4),'a'),c*C+3.25*b,.6)
for c in(8,16,24,32,48,56):add('fx',CR,c*C,.30);x=T(1.8);add('fx',np.sin(2*np.pi*(38*x+10*(1-np.exp(-6*x))))*np.exp(-2.6*x),c*C,.55)
t=NC*C;kick(t);add('fx',CR,t,.35);add('bajo',bajo(29,1.2),t,.8);[add('pad',super_(m,1.6,4500),t,.5) for m in AC[0][1]];add('voz',voz(72,1.0,'o'),t,.5)
# mezcla: el bombo hace "respirar" a todo lo demás
pu=np.ones(N);x=T(.34);cu=1-.80*np.exp(-x/.10)*np.minimum(1,1)
for k in KI:i=int(k*SR);n=min(len(cu),N-i);pu[i:i+n]=np.minimum(pu[i:i+n],cu[:n])
for k,a in(('pad',1),('bajo',.75),('pluck',.6),('voz',.30),('lead',.35),('fx',.3)):BUS[k]*=(1-a*(1-pu))[:,None].astype('f4')
def eco(x,t,g,n=4):
    y=x.copy();d=int(t*SR);z=x[:,::-1]
    for i in range(1,n+1):y[d*i:]+=(z if i%2 else x)[:-d*i]*g**i
    return y
def rev(x,s,g):L=int(s*SR);ir=fil(R.normal(size=(L,2))*np.exp(-6*np.arange(L)/L)[:,None],250,7000,1);M=2**int(np.ceil(np.log2(N+L)));w=np.fft.irfft(np.fft.rfft(x,M,axis=0)*np.fft.rfft(ir,M,axis=0),M,axis=0)[:N];return x+w*g*np.sqrt((x**2).mean()/(w**2).mean())
BUS['pluck']=rev(eco(BUS['pluck'],3*S16,.42),1.6,.35);BUS['voz']=rev(eco(BUS['voz'],3*S16,.30,3),1.8,.32);BUS['lead']=rev(eco(BUS['lead'],3*S16,.33,3),1.5,.3);BUS['pad']=rev(BUS['pad'],1.8,.25);BUS['perc']=rev(BUS['perc'],.6,.10);BUS['fx']=rev(BUS['fx'],2.5,.35)
rms=lambda x:np.sqrt((x**2).mean());NIV=dict(kick=.074,perc=.046,bajo=.068,pad=.056,pluck=.032,lead=.026,voz=.058,fx=.030)
m=sum(BUS[k]/rms(BUS[k])*v for k,v in NIV.items());m=fil(m,32,18000,2);F=np.fft.rfftfreq(N,1/SR);m=np.fft.irfft(np.fft.rfft(m,axis=0)*(10**(3.0/(1+(4000/np.maximum(F,1))**2)/20))[:,None],N,axis=0)
m=np.tanh(m*1.7);f=int(2*SR);m[-f:]*=np.linspace(1,0,f)[:,None];w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m/np.abs(m).max()*.95*32767).astype('<i2').tobytes());w.close();print('duración',round(N/SR,1))
