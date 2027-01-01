"""Música original de tribuna: bombo, redoblante, palmas, coro, metales y guitarra. Uso: python3 musica_futbol.py salida.wav"""
import sys,wave,numpy as np
SR=44100;BPM=124;b=60/BPM;C=4*b;R=np.random.default_rng(8);NC=64;N=int((NC*C+2.5)*SR);BUS={k:np.zeros((N,2),'f4') for k in('bat','agu','coro','metal','bajo','guit','pub')}
T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
def add(bus,x,t,v=1,p=0):
    i=int(t*SR);x=x[:max(0,N-i)];B=BUS[bus];B[i:i+len(x),0]+=x*v*np.sqrt((1-p)/2);B[i:i+len(x),1]+=x*v*np.sqrt((1+p)/2)
def banda(x,lo,hi):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
ru=lambda d,lo,hi:(lambda y:y/np.abs(y).max())(banda(R.normal(size=int(d*SR)),lo,hi))
x=T(.5);BOM=np.sin(2*np.pi*(52*x+7*(1-np.exp(-28*x))))*np.exp(-7*x)+.25*ru(.5,60,900)*np.exp(-45*x)
x=T(.7);MURGA=np.sin(2*np.pi*(74*x+5*(1-np.exp(-22*x))))*np.exp(-5*x)+.42*np.sin(2*np.pi*(152*x+3*(1-np.exp(-30*x))))*np.exp(-11*x)+.5*ru(.7,150,1400)*np.exp(-16*x)          # bombo de hinchada
x=T(.22);RED=[.55*ru(.22,900,9000)*np.exp(-19*x)+.5*np.sin(2*np.pi*190*x)*np.exp(-26*x) for _ in range(5)]
x=T(.05);HAT=[ru(.05,6000,15000)*np.exp(-75*x) for _ in range(4)];x=T(1.9);PLATO=ru(1.9,3000,14000)*np.exp(-2.4*x)
def palmas():
    d=.28;y=np.zeros(int(d*SR));
    for _ in range(14):i=int(abs(R.normal(0,.010))*SR);z=ru(.06,700+R.random()*500,3800)*np.exp(-T(.06)*70);y[i:i+len(z)]+=z*R.uniform(.4,1)
    return y/np.abs(y).max()
PAL=[palmas() for _ in range(6)]
def sierra(f,d,h=14,br=1.,vib=0,fase=0):x=T(d);ph=2*np.pi*f*x+vib*np.sin(2*np.pi*5.2*x+fase)+fase;return sum(np.sin(k*ph)/k**br for k in range(1,h+1) if f*k<9000)
def adsr(d,a=.02,r=.08,s=.8):x=T(d);return np.minimum(x/a,1)*np.minimum((x[-1]-x)/r,1)*(s+(1-s)*np.exp(-6*x))
def metales(ms,t,d,v=.10):
    for m in ms:
        for k,de in enumerate((-.004,.0035)):
            y=sierra(hz(m)*(1+de),d,16,.75,.05,k*2.);y=y*adsr(d,.025,.07,.7);z=banda(y,120,1500+1400*min(1,d));add('metal',z,t,v,(-.45,.45)[k])
FORM=((500,90,1.),(900,110,.55),(2500,200,.16))      # vocal "o"
def voz(f,d,fase):
    x=T(d);dr=.03*np.exp(-9*x);ph=2*np.pi*np.cumsum(f*(1-dr)*(1+.005*np.sin(2*np.pi*R.uniform(4.3,5.8)*x+fase)))/SR;y=np.zeros_like(x)
    for k in range(1,22):
        fk=f*k
        if fk>3600:break
        y+=np.sin(k*ph+fase*k)*(sum(g*np.exp(-.5*((fk-c)/w)**2) for c,w,g in FORM)+.05)/k**.35
    return y*adsr(d,.05,.10,.85)
def coro(m,t,d,v=.05,n=9):
    for i in range(n):add('coro',voz(hz(m-12*(i%3!=0))*2**(R.normal(0,11)/1200),d,R.uniform(0,6)),t+abs(R.normal(0,.016)),v*R.uniform(.7,1.1),R.uniform(-.85,.85))
    add('coro',ru(d,400,2200)*adsr(d,.08,.15),t,v*.35,0)
def guitarra(m,t,d,v=.10,mu=0):
    for p in(-.8,.8):
        y=sum(sierra(hz(q)*(1+R.normal(0,.0012)),d,10,1.) for q in(m,m+7,m+12));y=np.tanh(y*2.6)*np.exp(-T(d)*(13 if mu else .8))*adsr(d,.004,.03,1);add('guit',banda(y,110,3300),t,v,p)
def bajo(m,t,d,v=.24):x=T(d);f=hz(m);y=np.tanh(1.5*(np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x)))*adsr(d,.006,.03,.75);add('bajo',y,t,v)
# Re menor: melodía propia de ocho compases; (tiempo, nota, duración) en negras
AC=[(50,(62,65,69)),(46,(62,65,70)),(53,(60,65,69)),(48,(60,64,67))]*2
MEL=[(0,69,1),(1,69,.5),(1.5,72,1),(2.5,69,1.5),(4,70,1),(5,69,.5),(5.5,67,1),(6.5,65,1.5),(8,65,1),(9,67,.5),(9.5,69,1),(10.5,72,1.5),(12,67,1.5),(13.5,64,2.3),(16,69,1),(17,69,.5),(17.5,72,1),(18.5,74,1.5),(20,74,1),(21,72,.5),(21.5,70,1),(22.5,69,1.5),(24,72,1.5),(25.5,69,1),(26.5,67,1.3),(28,67,1),(29,69,1),(30,67,.9),(31,64,.9)]
def bateria(c,modo):
    t=c*C
    if modo in('marcha','full'):
        for q in(0,1.5,2)+((3.5,) if c%2 else ()):add('bat',BOM,t+q*b,.95)
        for q in(1,3):add('agu',RED[c%5],t+q*b,.62);add('agu',PAL[(c+q)%6],t+q*b,.42,.15)
        for i in range(8):add('agu',HAT[i%4],t+i*b/2,.15 if i%2 else .09,.3)
    if modo in('murga','full'):
        for q in(0,.75,1.5,2.5,3.25):add('bat',MURGA,t+q*b,.52 if modo=='murga' else .30,-.2)
    if modo=='palmas':
        for q in(0,1,1.75,2.5,3):add('agu',PAL[int(q*4)%6],t+q*b,.55,R.uniform(-.3,.3))       # palmas de tribuna
        add('bat',MURGA,t,.6);add('bat',MURGA,t+2.5*b,.45)
def redoble(c,n=2):
    k=n*8
    for i in range(k):add('agu',RED[i%5],c*C+(4-n)*b+i*b/8*1,.12+.5*(i/k)**1.6,R.uniform(-.2,.2))
#        compás: 0 intro  8 tema  16 tema+coro  24 respiro tenso  32 sube  40 tema grande  56 final
for c in range(NC):
    t=c*C;r,ac=AC[c%8]
    if c<4:bateria(c,'palmas')
    elif c<8:bateria(c,'murga');bateria(c,'palmas')
    elif c<24 or 40<=c<62:bateria(c,'full' if c>=16 else 'marcha')
    elif c<32:add('bat',MURGA,t,.7);add('bat',MURGA,t+.5*b,.35)
    elif c<40:bateria(c,'murga')
    if 8<=c<24 or 40<=c<62:
        for i in range(8):bajo(r-12+(12 if i==7 else 0),t+i*b/2,b*.46);guitarra(r-12 if r>48 else r,t+i*b/2,b*.42,.075,i%4!=0)
    elif c<8 and c>=4 or 24<=c<40:bajo(r-12,t,C*.95,.20)
    if 8<=c<24 or 32<=c<62:
        for q,d in((0,.45),(1.5,.45)) if c%2==0 else ((0,.45),(1.5,.3),(3,.7)):metales(ac if c>=40 or c<24 else ac[:2],t+q*b,d*b*1.6,.065 if c<40 else .08)
    if 24<=c<32:
        for m in ac:add('metal',banda(sierra(hz(m-12),C,8,1.4,.04)*adsr(C,.5,.5,1),80,700),t,.05,(m%5-2)*.2)
for c0,v,ex in((16,.055,0),(32,.045,0),(40,.065,0),(48,.07,1)):
    for q,m,d in MEL:
        coro(m,c0*C+q*b,d*b*.96,v,9 if c0>32 else 7)
        if ex:metales((m+12,),c0*C+q*b,d*b*.9,.055)
for q,m,d in MEL:metales((m,),8*C+q*b,d*b*.9,.10)
for q,m,d in MEL[:14]:metales((m,),56*C+q*b,d*b*.9,.08);coro(m,56*C+q*b,d*b*.96,.065)
for q,d in((0,.5),(1,.5),(1.5,.5),(2.5,1.5)):[metales((62,65,69,74),60*C+q*b+k*C,d*b,.07) for k in(0,1)]
for c in(7,15,23,39,47,55):redoble(c)
for c in(8,16,24,40,48,56,62):add('agu',PLATO,c*C,.34);add('bat',BOM,c*C,.5)
metales((50,57,62,65,69,74),62*C,C*1.2,.07);coro(69,62*C,C*1.2,.07,12);guitarra(38,62*C,C*1.3,.12);bajo(38,62*C,C*1.2,.3);add('bat',MURGA,62*C,1)
x=T(N/SR-.01);y=ru(len(x)/SR,300,1900)[:len(x)];add('pub',y*(1+.3*np.sin(2*np.pi*.13*x)+.15*np.sin(2*np.pi*.9*x)),0,.045,-.5);y=ru(len(x)/SR,300,1900)[:len(x)];add('pub',y,0,.045,.5)
def rev(x,s,g):
    L=int(s*SR);ir=R.normal(size=(L,2))*np.exp(-5*np.arange(L)/L)[:,None];M=2**int(np.ceil(np.log2(N+L)));w=np.stack([np.fft.irfft(np.fft.rfft(x[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N] for c in(0,1)],1);return x+w*g*np.sqrt((x**2).mean()/max((w**2).mean(),1e-12))
NIV=dict(bat=.072,agu=.050,coro=.078,metal=.062,bajo=.040,guit=.034,pub=.012);rms=lambda x:np.sqrt((x**2).mean())
BUS['coro']=rev(BUS['coro'],2.2,.55);BUS['metal']=rev(BUS['metal'],1.4,.35);BUS['bat']=rev(BUS['bat'],.9,.12);BUS['agu']=rev(BUS['agu'],1.1,.30)
m=sum(BUS[k]/rms(BUS[k])*v for k,v in NIV.items());
F=np.fft.rfftfreq(N,1/SR);EQ=(1/np.sqrt(1+(38/np.maximum(F,1))**6))*10**((-3*1/(1+(F/110)**2)+4.5/(1+(2600/np.maximum(F,1))**2))/20);m=np.stack([np.fft.irfft(np.fft.rfft(m[:,c])*EQ,N) for c in(0,1)],1);m=np.tanh(m*1.9)/1.1;f=int(1.6*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m/np.abs(m).max()*.95*32767).astype('<i2').tobytes());w.close();print('duración',round(N/SR,1),'compás',round(C,3))
