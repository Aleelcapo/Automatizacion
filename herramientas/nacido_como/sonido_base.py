"""Motor de sonido común: sintetizadores, efectos y mezcla con la voz (sin samples de terceros).
La variable NARRACION elige el archivo de tiempos (por defecto narracion.js)."""
import os,sys,re,json,wave,unicodedata,numpy as np
SR=48000;js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),os.environ.get('NARRACION','narracion.js'))).read()
PAL=json.loads(re.search(r'PAL=(.*?);\n',js).group(1));INS=json.loads(re.search(r'INS=(.*?);\n',js).group(1));INI=float(re.search(r'INI=([\d.]+)',js).group(1))
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
A=lambda o:INI+o+sum(d for a,d in INS if o>a+.05)
P=lambda w,d:A(next(p[0] for p in PAL if p[0]>=d-.02 and nz(p[2])==w))
FIN=A(PAL[-1][1]);D=FIN+8.6;n=int(D*SR);mus=np.zeros((n,2),'f4');fx=np.zeros((n,2),'f4');R=np.random.default_rng(5)
def add(x,at,v=1,pan=0,b=None):
    b=fx if b is None else b;i=int(at*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,n-i)];b[i:i+len(x),0]+=x*v*np.sqrt((1-pan)/2);b[i:i+len(x),1]+=x*v*np.sqrt((1+pan)/2)
T=lambda d:np.arange(int(d*SR))/SR
def noise(d,lo,hi):
    m=int(d*SR);F=np.fft.rfft(R.normal(size=m));f=np.fft.rfftfreq(m,1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(F,m);return x/np.abs(x).max()
hz=lambda m:440*2**((m-69)/12)
def bell(m,d=1.8,k=3):f=hz(m);x=T(d);return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3.01*x)*np.exp(-6*x)+.14*np.sin(2*np.pi*f*5.4*x)*np.exp(-12*x))*np.exp(-k*x)*np.minimum(x/.003,1)
def pluck(m,d=.7,k=7):f=hz(m);x=T(d);return sum(np.sin(2*np.pi*f*h*x)/h**1.4*np.exp(-k*h**.6*x) for h in range(1,7))*np.minimum(x/.003,1)
def pad(ms,a,b,v,br=1.7):
    x=T(b-a+.8);e=np.minimum(x/.8,1)*np.minimum((x[-1]-x)/.8,1)
    for i,m in enumerate(ms):
        for c in(-.0035,.0035):add(sum(np.sin(2*np.pi*hz(m)*(1+c)*h*x+i*h)/h**br for h in range(1,6))*e,a,v,np.sign(c)*.5,mus)
def boom(at,v=.6,f=42):x=T(1.5);add(np.sin(2*np.pi*(f*x+9*(1-np.exp(-9*x))))*np.exp(-3*x),at,v)
def trueno(at,v=.6):x=T(2.8);add(noise(2.8,30,420)*np.exp(-1.6*x)*np.minimum(x/.02,1),at,v);add(noise(.5,300,5000)*np.exp(-14*T(.5)),at,v*.35)
def pop(at,v=.22):x=T(.12);add(np.sin(2*np.pi*(380*x+1900*x*x))*np.exp(-30*x),at,v)
def golpe(at,v=.5):x=T(.25);add(noise(.25,120,2600)*np.exp(-22*x),at,v);add(np.sin(2*np.pi*90*x)*np.exp(-16*x),at,v)
def whoosh(at,v=.3,d=.5):x=T(d);add(noise(d,400,5000)*np.sin(np.pi*x/d)**2,at-d*.6,v)
def click(at,v=.5):x=T(.05);add(noise(.05,1200,7000)*np.exp(-x*160),at,v);add(np.sin(2*np.pi*180*x)*np.exp(-x*70),at,v*.6)
def subida(at,d=1.2,v=.25):x=T(d);add(noise(d,300,6000)*(x/d)**3,at-d,v)
def lluvia(a,b,v=.09):
    x=T(b-a);e=np.minimum(x/.5,1)*np.minimum((x[-1]-x)/.5,1)
    for p in(-.7,.7):add(noise(b-a,500,7000)*e,a,v,p)
def sirena(a,b,v=.03):x=T(b-a);add(np.sin(2*np.pi*np.cumsum(700+230*np.sin(2*np.pi*1.1*x))/SR)*np.sin(np.pi*x/x[-1]),a,v,.4)
def aleteo(at,k=12,v=.16):
    for i in range(k):add(noise(.09,250,2200)*np.sin(np.pi*T(.09)/.09),at+i*.075+R.uniform(0,.02),v*R.uniform(.5,1),R.uniform(-.8,.8))
def perla(at,v=.13):[add(bell(m,.6,9),at+i*.0,v) for i,m in enumerate((98,105))]
def sec(a,b,ch,v,est=None,vm=.1,paso=None):
    L=(b-a)/max(1,round((b-a)/4.6));t=a;i=0
    while t<b-.1:
        c=ch[i%len(ch)];pad(c,t,min(t+L,b),v)
        if est=='caja':[add(bell(m+24),t+j*L/8,vm*(1 if j%4==0 else .7),.4*np.sin(j),mus) for j,m in enumerate((c[3],c[2],c[1]+12,c[2],c[3],c[2],c[1]+12,c[3]))]
        if est=='lenta':[add(bell(m+24,2.6,1.8),t+j*L/4,vm,.3*np.sin(j),mus) for j,m in enumerate((c[3],c[2],c[1]+12,c[2]))]
        if est=='pulso':[add(pluck(c[1+j%3]+(12 if j%4==3 else 0)),t+j*L/16,vm*(1 if j%4==0 else .55),.3*(-1)**j,mus) for j in range(16)];[boom(t+j*L/4,.16,50) for j in range(4)]
        if est=='comico':[add(pluck(c[j%2*2]+12,.3,14),t+j*L/8,vm,.2*(-1)**j,mus) for j in range(8)]
        if est=='latido':[boom(t+j*L/4+q,.22*(1-.4*(q>0)),46) for j in range(4) for q in(0,.24)]
        if est=='arpa':[add(bell(c[1+j%3]+12+12*(j%6>2),1.6,3),t+j*L/12,vm,.5*np.sin(j*1.3),mus) for j in range(12)]
        t+=L;i+=1
# ---------- mezcla ----------
def mezclar():
    global mus,fx
    w=wave.open(sys.argv[1]);raw=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f4')/32768;voz=np.zeros(n,'f4');cortes=[0]+[a for a,_ in INS]+[len(raw)/SR]
    for i in range(len(cortes)-1):
        s=raw[int(cortes[i]*SR):int(cortes[i+1]*SR)].copy();f=int(.012*SR);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);k=int((INI+cortes[i]+sum(d for _,d in INS[:i]))*SR);s=s[:n-k];voz[k:k+len(s)]+=s
    h=480;e=np.sqrt((voz[:n//h*h].reshape(-1,h)**2).mean(1));act=(e>.02).astype('f4');sm=np.convolve(act,np.ones(45)/45,'same');sm=np.clip(sm*1.6,0,1);duck=np.interp(np.arange(n),np.arange(len(sm))*h,sm)[:,None]
    N=2**24;ir=R.normal(size=(int(1.6*SR),2))*np.exp(-4.2*T(1.6))[:,None]
    def rev(x,g):return x+g*np.stack([np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir[:,c],N),N)[:n] for c in(0,1)],1)
    rms=lambda x:np.sqrt((x**2).mean());mus=rev(mus,.012);fx=rev(fx,.006)
    mus*=.085/max(rms(mus),1e-9);mus=np.tanh(mus*1.2)/1.2
    out=mus*(1-.52*duck)+fx*.62*(1-.25*duck)+voz[:,None]*.95
    en=np.minimum(np.arange(n)/(.15*SR),1)*np.minimum((n-np.arange(n))/(.8*SR),1);out*=en[:,None];out=np.tanh(out*.95)
    W=wave.open(sys.argv[2],'wb');W.setnchannels(2);W.setsampwidth(2);W.setframerate(SR);W.writeframes((out/np.abs(out).max()*.9*32767).astype('<i2').tobytes());W.close()
    db=lambda x:round(20*np.log10(rms(x)+1e-9),1);v=duck[:,0]>.9;print('duración',round(D,2),'| con voz: voz',db(voz[v]),'música',db((mus*(1-.52*duck))[v]),'efectos',db((fx*.62*.75)[v]),'| sin voz: música',db(mus[~v]))
