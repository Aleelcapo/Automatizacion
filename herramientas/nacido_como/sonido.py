"""Efectos y música sintetizados desde cero (sin samples de terceros). Uso: python3 sonido.py salida.wav"""
import sys,wave,numpy as np
SR=48000;D=16;n=SR*D;t=np.arange(n)/SR;out=np.zeros((n,2));R=np.random.default_rng(7)
def add(x,at,vol=1,pan=0):
    i=int(at*SR);x=x[:max(0,n-i)];out[i:i+len(x),0]+=x*vol*np.sqrt((1-pan)/2);out[i:i+len(x),1]+=x*vol*np.sqrt((1+pan)/2)
def noise(d,lo,hi):
    m=int(d*SR);F=np.fft.rfft(R.normal(size=m));f=np.fft.rfftfreq(m,1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(F,m);return x/np.abs(x).max()
def bell(f,d=1.6,k=3):
    x=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*3.01*x)*np.exp(-6*x)+.15*np.sin(2*np.pi*f*5.4*x)*np.exp(-12*x))*np.exp(-k*x)*np.minimum(x/.003,1)
def env(p):return np.interp(t,*zip(*p))
def pad(fs,a,b,vol):
    x=np.arange(int((b-a)*SR))/SR;e=np.minimum(x/.7,1)*np.minimum((x[-1]-x)/.6,1)
    for i,f in enumerate(fs):
        for c in(-.004,.004):add(sum(np.sin(2*np.pi*f*(1+c)*h*x+i)/h**1.7 for h in range(1,7))*e,a,vol,np.sign(c)*.5)
hz=lambda m:440*2**((m-69)/12)
# cajita de música en re menor; se frena al apagarse la lámpara
for i,m in enumerate([74,77,81,77,76,79,82,79,74,77,81]):add(bell(hz(m)),.3+i*.34+max(0,i-8)*.07,.42,.3*np.sin(i))
add(noise(.05,1500,7000)*np.exp(-np.arange(2400)/300),4.05,.6);add(noise(.05,900,5000)*np.exp(-np.arange(2400)/400),4.30,.8)
# cuarto: acorde cálido, grillos y viento tras la ventana
pad([hz(m) for m in(50,57,62,65)],0,4.7,.05)
add(noise(4.8,120,700)*(.6+.4*np.sin(2*np.pi*.35*np.arange(int(4.8*SR))/SR)),0,.10)
for i in range(6):
    x=np.arange(int(.32*SR))/SR;add(np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*28*x)>0)*np.sin(np.pi*x/.32),.5+i*.68,.035,.6)
# el bebé frunce el ceño: golpe cómico grave
for a,m in((1.5,50),(1.68,45)):add(bell(hz(m),.6,7),a,.5)
# etiquetas
for a in(1.5,7.4):
    x=np.arange(int(.12*SR))/SR;add(np.sin(2*np.pi*(380*x+1900*x*x))*np.exp(-30*x),a,.28)
# lluvia
for ch in(0,1):out[:,ch]+=noise(D,500,7500)*env([(0,.02),(4.7,.03),(5,.2),(11.9,.24),(15.6,.2),(16,0)])
# perlas y goteo
for i in range(16):add(bell(R.uniform(2300,4300),.35,16),5.35+i*.17+R.uniform(0,.09),.07*(1-i/24),R.uniform(-.8,.8))
# sirena lejana
m=(t>7.3)&(t<9.7);f=700+230*np.sin(2*np.pi*1.1*t);s=np.sin(2*np.pi*np.cumsum(f)/SR)*env([(0,0),(7.3,0),(8.2,.035),(9.2,.035),(9.7,0),(16,0)])*m;out+=s[:,None]
# colchón armónico
pad([hz(m) for m in(38,45,50,53)],4.6,9.7,.028);pad([hz(m) for m in(34,41,46,50)],9.2,12.2,.036);pad([hz(m) for m in(38,45,50,57,62)],11.8,15.9,.04)
# truenos, golpes graves y subida
for a,v in((10.75,.55),(12.0,.7),(13.75,.6)):
    x=np.arange(int(2.6*SR))/SR;add(noise(2.6,30,420)*np.exp(-1.7*x)*np.minimum(x/.02,1),a,v);add(noise(.5,300,5000)*np.exp(-14*x[:SR//2]),a,v*.35)
for a in(4.8,9.4,12.0,13.72):
    x=np.arange(int(1.4*SR))/SR;add(np.sin(2*np.pi*(42*x+9*(1-np.exp(-9*x))))*np.exp(-3.2*x),a,.55)
x=np.arange(int(1.2*SR))/SR;add(noise(1.2,400,6000)*(x/1.2)**3,10.8,.22)
# equilibrio de volumen entre escenas
out*=env([(0,.62),(4.6,.62),(5,1.3),(9.1,1.3),(9.5,1),(16,1)])[:,None]
# reverberación sencilla
ir=R.normal(size=(int(1.5*SR),2))*np.exp(-4.5*np.arange(int(1.5*SR))/SR)[:,None];N=2**21
wet=np.stack([np.fft.irfft(np.fft.rfft(out[:,c],N)*np.fft.rfft(ir[:,c],N),N)[:n] for c in(0,1)],1);out+=wet*.012
out*=env([(0,0),(.2,1),(15.5,1),(16,0)])[:,None];out=np.tanh(out*1.1);out*=.84/np.abs(out).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes());w.close()
