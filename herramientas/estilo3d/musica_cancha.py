"""Dos músicas originales de fútbol sobre los instrumentos de musica_futbol.py. Uso: python3 musica_cancha.py hinchada|batucada salida.wav [vueltas]"""
import sys,os
TIPO,SAL=sys.argv[1:3];VU=int(sys.argv[3]) if len(sys.argv)>3 else 1;H=TIPO=='hinchada'
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'musica_futbol.py')).read().split('# Re menor')[0].replace('BPM=124',f'BPM={102 if H else 128}').replace('NC=64',f'NC={4+16*VU}').replace("'bajo','guit','pub'","'bajo','guit','pub','trom'")
exec(src)
VOC={'a':((720,110,1.),(1180,130,.7),(2600,220,.25)),'e':((470,90,1.),(1750,150,.5),(2500,220,.25)),'o':((500,90,1.),(900,110,.6),(2500,200,.15))}
def tribuna_canta(m,t,d,v,n,voc):
    global FORM
    FORM=VOC[voc]
    for i in range(n):
        q=12*(i%4!=0);y=np.tanh(voz(hz(m-q)*2**(R.normal(0,17)/1200),d,R.uniform(0,6))*.9);add('coro',y,t+abs(R.normal(0,.022)),v*R.uniform(.6,1.1),R.uniform(-.95,.95))
    add('coro',banda(R.normal(size=int(d*SR)),500,2600)*adsr(d,.05,.12)*.25,t,v*1.6)
def trompeta(m,t,d,v=.10):
    for k,de in enumerate((-.0025,.003,.0055)):
        x=T(d);e=adsr(d,.022,.06,.72);br=1.25-.55*np.minimum(x/.05,1)*e;f=hz(m)*(1+de)*(1-.02*np.exp(-45*x));ph=2*np.pi*np.cumsum(f*(1+.004*np.sin(2*np.pi*5.4*x)*np.minimum(x/.35,1)))/SR
        y=sum(np.sin(h*ph)*h**-.35*np.exp(-((h-3.2)/4.2)**2)*np.exp(-(br-.7)*h*.16) for h in range(1,15) if hz(m)*h<9000);add('trom',y*e,t+k*.006,v,(-.4,.1,.45)[k])
x=T(.55);PLAT=ru(.55,2600,13000)*np.exp(-7*x);x=T(.5);SUR=np.sin(2*np.pi*(66*x+4*(1-np.exp(-24*x))))*np.exp(-6.5*x)+.35*np.sin(2*np.pi*(134*x+2*(1-np.exp(-30*x))))*np.exp(-12*x);SUR2=np.sin(2*np.pi*(88*x+4*(1-np.exp(-24*x))))*np.exp(-9*x)+.3*np.sin(2*np.pi*176*x)*np.exp(-14*x)
x=T(.06);TAMB=np.sin(2*np.pi*698.5*x)*np.exp(-70*x)+.6*ru(.06,1800,8000)*np.exp(-90*x);AGO=[(np.sin(2*np.pi*f*T(.22))+.5*np.sin(2*np.pi*f*2.71*T(.22)))*np.exp(-16*T(.22)) for f in(1046.5,1396.9)];GAN=[ru(.07,5000,14000)*np.sin(np.pi*T(.07)/.07) for _ in range(4)]
def pito(t,d,v=.16):x=T(d);f=2350+110*np.sign(np.sin(2*np.pi*34*x));add('agu',np.sin(2*np.pi*np.cumsum(f)/SR)*adsr(d,.01,.03,1)*(1+.3*np.sin(2*np.pi*34*x)),t,v,.3)
TOT=NC*C
if H:   # Sol mayor; melodía propia, ocho compases
    AC=[(43,(59,62,67)),(43,(59,62,67)),(48,(60,64,67)),(50,(62,66,69)),(43,(59,62,67)),(40,(59,64,67)),(48,(60,64,67)),(50,(62,66,69))]
    ME=[(0,74,.5,'a'),(.5,74,.5,'e'),(1,71,.5,'a'),(1.5,74,.5,'e'),(2,76,1,'o'),(3,74,1,'o'),(4,71,.5,'a'),(4.5,67,.5,'e'),(5,69,.5,'a'),(5.5,71,.5,'e'),(6,69,1.7,'o'),(8,76,.5,'a'),(8.5,76,.5,'e'),(9,72,.5,'a'),(9.5,76,.5,'e'),(10,78,1,'o'),(11,76,1,'o'),(12,74,.5,'a'),(12.5,72,.5,'e'),(13,71,.5,'a'),(13.5,69,.5,'e'),(14,74,1.7,'o'),
        (16,74,1,'o'),(17,71,.5,'e'),(17.5,74,1.5,'o'),(19,67,.8,'a'),(20,71,1,'o'),(21,67,.5,'e'),(21.5,71,1.5,'o'),(23,64,.8,'a'),(24,72,.5,'a'),(24.5,71,.5,'e'),(25,69,.5,'a'),(25.5,71,.5,'e'),(26,72,1,'o'),(27,71,.9,'o'),(28,69,.75,'a'),(28.75,69,.75,'e'),(29.5,69,.5,'a'),(30,74,1.7,'o')]
    for c in range(NC-1):
        t=c*C;full=c>=4
        for q,v in((0,1),(1,.75),(1.5,.55),(2,1),(2.75,.6),(3.5,.75)):add('bat',MURGA,t+q*b,.75*v,-.1);add('agu',PLAT,t+q*b,.26*v,.25)      # bombo con platillo
        if c%4==3:
            for q in(3,3.25,3.5,3.75):add('bat',MURGA,t+q*b,.6)
        for i in range(16):add('agu',RED[i%5],t+i*b/4,(.34 if i in(0,3,6,8,11,14) else .10)*(1 if full else .6),-.25)
        for q in((1,3) if full else (0,1,1.5,2,3)):add('agu',PAL[int(c+q*2)%6],t+q*b,.55,.1)
        if full:
            r,ac=AC[(c-4)%8]
            for q,n,d in((0,r,.9),(1,r,.45),(1.5,r+7,.45),(2,r+12 if r<46 else r,.9),(3,r+7,.9)):bajo(n-(12 if n>47 else 0),t+q*b,d*b)
    for s in range(4,NC-1,8):
        g=(s-4)//8
        for q,m,d,v in ME:
            tribuna_canta(m-5+5,s*C+q*b,d*b*.97,.055,13,v)
            if g%2:trompeta(m,s*C+q*b,d*b*.92,.10)
        if not g%2:
            for c in range(8):
                ac=AC[c][1]
                for q in(1.5,2.5,3):[trompeta(n+12,(s+c)*C+q*b,b*.3,.045) for n in ac]
    for k in range(3):trompeta((67,71,74)[k],(4*C)-(1.5-.5*k)*b,b*.45,.1)
    t=(NC-1)*C;[trompeta(n,t,C*.8,.07) for n in(67,71,74,79)];tribuna_canta(67,t,C*.8,.06,16,'o');add('bat',MURGA,t,1);add('agu',PLATO,t,.5);bajo(31,t,C*.7)
    pito(.05,.35);pito(.5,.5)
    NIV=dict(bat=.072,agu=.050,coro=.105,trom=.058,bajo=.032,pub=.022)
else:   # Fa mayor, batucada
    AC=[(41,(65,69,72)),(38,(65,69,74)),(46,(65,70,74)),(48,(64,67,72))]*2
    ME=[(0,72,.75,'o'),(.75,69,.75,'e'),(1.5,72,1.3,'o'),(3,74,.9,'o'),(4,72,.75,'a'),(4.75,69,.75,'e'),(5.5,65,2,'o'),(8,70,.75,'o'),(8.75,74,.75,'e'),(9.5,77,1.3,'o'),(11,74,.9,'o'),(12,72,.75,'a'),(12.75,70,.75,'e'),(13.5,67,2,'o'),(16,72,.75,'o'),(16.75,69,.75,'e'),(17.5,72,1.3,'o'),(19,77,.9,'o'),(20,76,.75,'a'),(20.75,74,.75,'e'),(21.5,69,2,'o'),(24,70,.5,'a'),(24.5,72,.5,'e'),(25,74,1,'o'),(26,77,1.5,'o'),(28,76,.75,'a'),(28.75,74,.75,'e'),(29.5,72,2,'o')]
    TE=(0,2,4,5,7,9,11,12,14)
    for c in range(NC-1):
        t=c*C;full=c>=4
        for q,Z,v in((0,SUR2,.55),(1,SUR,.95),(2,SUR2,.6),(3,SUR,1),(3.75,SUR2,.4)):add('bat',Z,t+q*b,v)
        for i in range(16):
            add('agu',RED[i%5],t+i*b/4+(.006 if i%2 else 0),.30 if i in(0,3,6,10,12,15) else .09,-.3);add('agu',GAN[i%4],t+i*b/4,.20 if i%4==0 else .11,.45)
            if i in TE and(full or c>=2):add('agu',TAMB,t+i*b/4,.40,.3)
        if c>=2:
            for i,k in((0,1),(3,1),(4,0),(7,1),(8,0),(10,0),(12,1),(14,0)):add('agu',AGO[k],t+i*b/4,.16,-.5)
        for q in(1,3):add('agu',PAL[(c+q)%6],t+q*b,.38,.1)
        if c%4==3:
            for q in(2,2.5,3,3.25,3.5):add('bat',SUR2,t+q*b,.7);add('agu',RED[0],t+q*b,.5)
            pito(t+2*b,b*.4,.12);pito(t+2.5*b,b*.4,.12);pito(t+3*b,b*.8,.12)
        if full:
            r,ac=AC[(c-4)%8];r-=12 if r>43 else 0
            for q,n,d in((0,r,.7),(.75,r,.2),(1,r+7,.9),(2,r,.7),(2.75,r,.2),(3,r+7,.9)):bajo(n,t+q*b,d*b)
            for q in(.75,1.5,3.25) if c%2 else (0,.75,2.5):[trompeta(n,t+q*b,b*.28,.05) for n in ac]
    for s in range(4,NC-1,8):
        for q,m,d,v in ME:
            tribuna_canta(m,s*C+q*b,d*b*.97,.05,11,v)
            if (s-4)//8%2:trompeta(m,s*C+q*b,d*b*.92,.10)
    t=(NC-1)*C;[trompeta(n,t,b*1.2,.07) for n in(65,69,72,77)];tribuna_canta(65,t,C*.7,.06,16,'o');add('bat',SUR,t,1);add('agu',PLATO,t,.5);bajo(29,t,b*1.5);pito(t,.7)
    pito(.05,.18);pito(.3,.18);pito(.55,.55)
    NIV=dict(bat=.082,agu=.056,coro=.078,trom=.058,bajo=.040,pub=.014)
for p in(-.6,.6):y=ru(N/SR-.01,350,2300);k=np.arange(len(y))/SR;add('pub',y*(1+.3*np.sin(2*np.pi*.17*k+p)+.2*np.sin(2*np.pi*.8*k)),0,.1,p)
def rev(x,s,g):
    L=int(s*SR);ir=R.normal(size=(L,2))*np.exp(-5*np.arange(L)/L)[:,None];M=2**int(np.ceil(np.log2(N+L)));w=np.stack([np.fft.irfft(np.fft.rfft(x[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N] for c in(0,1)],1);return x+w*g*np.sqrt((x**2).mean()/max((w**2).mean(),1e-12))
rms=lambda x:np.sqrt((x**2).mean());BUS['coro']=rev(BUS['coro'],2.4,.50);BUS['trom']=rev(BUS['trom'],1.5,.28);BUS['bat']=rev(BUS['bat'],1.0,.14);BUS['agu']=rev(BUS['agu'],1.1,.22)
m=sum(BUS[k]/rms(BUS[k])*v for k,v in NIV.items());F=np.fft.rfftfreq(N,1/SR);EQ=(1/np.sqrt(1+(40/np.maximum(F,1))**6))*10**((-2/(1+(F/110)**2)+3.5/(1+(2600/np.maximum(F,1))**2))/20);m=np.stack([np.fft.irfft(np.fft.rfft(m[:,c])*EQ,N) for c in(0,1)],1);m=np.tanh(m*1.9);f=int(1.5*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open(SAL,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m/np.abs(m).max()*.95*32767).astype('<i2').tobytes());w.close();print(TIPO,round(N/SR,1),'s')
