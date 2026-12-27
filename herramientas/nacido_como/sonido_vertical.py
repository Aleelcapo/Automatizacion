"""Mezcla completa del video vertical: voz + música y efectos sintetizados (sin samples de terceros).
Uso: python3 sonido_vertical.py voz.wav(48k mono) salida.wav"""
import sys,re,json,wave,unicodedata,numpy as np
SR=48000;js=open(__file__.rsplit('/',1)[0]+'/narracion.js' if '/' in __file__ else 'narracion.js').read()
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
# ---------- música por capítulos ----------
Dm,Bb,Gm,Am,F,C,Asus=(38,45,53,57),(34,46,50,53),(31,43,50,58),(33,45,52,57),(41,48,53,57),(36,48,52,55),(33,45,50,52)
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
sec(0,A(23.4),[Dm,Bb,Gm,Asus],.030,'latido');sec(A(23.4),A(26.5),[Dm],.05)
sec(A(26.6),P('primera',37.6),[F,C,Dm,Bb],.022,'caja',.10);sec(P('primera',37.6),P('encender',43),[Dm,Gm],.024);sec(P('encender',43),A(57.5),[F,C,Bb,F],.026,'caja',.09)
sec(A(57.7),P('suelo',59),[F],.02,'comico',.16);sec(A(60.4),A(65),[Gm,Asus],.034,'latido');sec(A(65.1),A(72),[Bb,F],.028,'lenta',.09)
sec(A(72.1),A(81.2),[Bb,F,C,F],.024,'caja',.11);sec(P('tardo',83),A(95),[Dm,Bb,Gm],.030);sec(A(95),A(99.3),[Dm],.02,'lenta',.1)
sec(A(99.4),A(118),[Dm,Bb,F,C],.026,'lenta',.08);sec(A(118.05),A(133),[Dm,Bb,F,C],.022,'pulso',.13);sec(A(133.2),A(137.6),[Bb,F],.026,'lenta',.09)
sec(A(137.65),P('gana',141.8),[Gm,Dm],.014,'comico',.2);sec(A(144.6),A(157.9),[Dm,Gm,Asus],.030,'latido');sec(A(158),A(160.7),[Dm],.012,'comico',.2);sec(A(160.8),A(166.6),[Dm,Asus],.030,'latido')
sec(A(166.7),A(174.5),[Dm,Bb],.022,'pulso',.11);sec(A(174.6),A(181.7),[Gm,Dm],.030,'lenta',.09);sec(A(181.8),A(196.6),[F,Dm,Bb,C],.018,'comico',.17)
sec(A(196.9),A(205.4),[(38,44,50,57),(37,44,49,56)],.030);sec(A(205.6),A(213.4),[Gm,Dm],.028);sec(P('pero',213.6),A(219.4),[Dm],.022,'lenta',.09);sec(A(219.5),P('rompe',223),[Dm],.046,'latido')
sec(A(224.6),A(226.6),[Dm],.02);sec(P('pero',226.5)-.2,A(229.7),[Bb],.04,'pulso',.13)
sec(A(229.9),P('por',239.3),[Dm,Bb,Gm],.022,'lenta',.11);sec(P('por',239.3),A(244.7),[F,C],.03,'caja',.1);sec(A(244.9),A(254.8),[Dm,Bb,F],.026,'lenta',.07)
sec(A(254.9),A(265.7),[Bb,F,C,Dm],.036,'arpa',.10);sec(A(265.7),A(268.9),[Dm],.022,'lenta',.08);sec(A(268.9),FIN+.6,[Bb,C],.044,'arpa',.12);sec(FIN+.6,D,[F,F],.040,'caja',.10)
# ---------- efectos ----------
for a,b in((0,A(4.5)),(A(10.9),A(17.4)),(A(23.5),A(26.4)),(A(81.2),A(94.9)),(A(137.6),A(144.4)),(A(210),A(219.4)),(A(244.8),A(254.8)),(A(264),A(265.7))):lluvia(a,b)
for a in(3.2,A(23.55),P('batman',24),A(210.6)):trueno(a,.5)
boom(.05,.6);boom(P('batman',24),.8)
for x in(P('vuelas',4),P('vuelas',4)+.45,P('poderes',5),P('poderes',5)+.55,P('ideas',158)+.25,P('ideas',158)+.5,P('enemigos',189),P('joyas',194)+.1):golpe(x,.42)
k=P('piden',8)-.75
for j in range(2):[add(bell(m,.5,8),k+j*.75+i*.09,.2) for i,m in enumerate((86,93))]
boom(P('gigante',13),.55);[add(pluck(m,.4,9),P('payaso',10)+i*.09,.2) for i,m in enumerate((74,80,73,79))]
q=P('pero',17.5)-.15
for j,h in enumerate((.55,1.0,1.42,1.8,2.1)):perla(q+h,.17*.72**j)
whoosh(A(26.85),.3,.8);pop(P('cero',28));pop(P('cuna',32)+.25)
for z in(0,.28):click(P('foto',36)+z,.6);whoosh(P('foto',36)+z+.15,.12,.3)
click(A(37.55),.7);click(P('encender',43),.8);pop(P('recuerda',44.8))
# llanto cómico del bebé
a,b=P('lloras',39),P('encender',43)-.2;x=T(b-a);w=np.maximum(0,np.sin(2*np.pi*1.25*x))**.6;f0=430+130*w+14*np.sin(2*np.pi*7*x);add(sum(np.sin(2*np.pi*h*np.cumsum(f0)/SR)/h**1.1 for h in range(1,6))*w*np.minimum(x/.1,1)*np.minimum((x[-1]-x)/.15,1),a,.05)
pop(P('thomas',48));pop(P('martha',52));perla(P('recuerda',55.3)+.2,.12)
c=P('suelo',59)+.15;add(noise(1,60,900)*np.exp(-3*T(1)),c,.6);x=T(.9);add(np.sin(2*np.pi*np.cumsum(900-620*x/.9)/SR)*np.exp(-1.5*x),c+.25,.12);golpe(P('caes',60)+.4,.7)
for j in range(5):add(bell(100+j%3,.2,20),P('algo',61)+j*.28,.05,R.uniform(-.8,.8))
aleteo(P('cientos',63),34,.2);boom(P('cientos',63),.4)
for i in range(16):add(np.sin(2*np.pi*(2600+500*np.sin(2*np.pi*30*T(.07)))*T(.07))*np.sin(np.pi*T(.07)/.07),P('cientos',63)+R.uniform(0,1.2),.035,R.uniform(-.9,.9))
z=P('zorro',77)
for j in range(4):add(noise(.16,2500,9000)*np.sin(np.pi*T(.16)/.16),z+.2+j*.55,.12,.3)
tp=A(INS[0][0])+.15
for h in(.18,.52):x=T(1.6);add(noise(1.6,40,1500)*np.exp(-6*x),tp+h,.75);boom(tp+h,.5)
for i in range(26):add(bell(R.uniform(96,106),.5,12),tp+1.1+i*.1+R.uniform(0,.08),.09*(1-i/40),R.uniform(-.8,.8))
sirena(P('tardo',83)+.2,A(90.5),.035);whoosh(P('cubre',88)+.3,.2);perla(P('abres',96)+.6,.2)
whoosh(P('sienta',107)-.5,.14);[add(noise(.07,2500,8000)*np.sin(np.pi*T(.07)/.07),P('nadie',110.5)+j*.13,.05) for j in range(20)]
for j in range(7):golpe(A(118.05)+j*5/6,.28)
for j in range(5):golpe(P('golpeen',122.5)+.05+j*.32,.42);pop(P('golpeen',122.5)+.05+j*.32,.12)
for w,h in(('aprendes',124.8),('investigar',125),('desaparecer',126)):whoosh(P(w,h),.35,.35);golpe(P(w,h),.3)
for x in(P('aprendes',128.6)+.15,P('detectives',129.5),P('algun',130.5)):whoosh(x,.25,.3)
pop(P('profesional',131.5)-.2);pop(P('pregunta',135));pop(P('nadie',140.5)-.7)
c=P('gana',141.8);x=T(.45);add(np.sin(2*np.pi*np.cumsum(300+900*x)/SR)*np.sin(np.pi*x/.45),c,.1);golpe(c+.45,.9);add(bell(50,1.5,3),c+.45,.35)
for j in range(8):add(bell(94+j%3,.3,14),c+.7+j*.17,.05,np.sin(j))
v=P('ventana',150)+.1;subida(v,1.2,.2);add(noise(.7,2500,11000)*np.exp(-6*T(.7)),v,.6);[add(bell(R.uniform(94,110),.5,12),v+R.uniform(0,.6),.07,R.uniform(-.8,.8)) for _ in range(20)];aleteo(v+.1,30,.22);boom(v,.6)
for w,h in(('quiza',155),):boom(P(w,h),.6)
x=T(1.6);add(noise(1.6,200,3500)*np.sin(np.pi*x/1.6),P('quemo',159.8),.22)
for x in(P('noche',161),P('gotica',162.3),P('luz',163.5)):click(x,.9);boom(x,.35)
boom(P('eres',165),.8);whoosh(P('mitad',172.8)-.1,.35);pop(P('mitad',172.8)+.5)
click(A(174.65),.7);boom(P('conoces',178.6),.4);boom(P('viste',180),.4);pop(P('solo',181.9))
for x in(P('nino',184.3),P('alfred',184.8),*(P('robins',186)+z for z in(-.5,-.2,.1,.4))):pop(x,.26)
for x in(P('uno',190),P('otro',191),P('una',193)):whoosh(x,.22,.3);golpe(x+.05,.25)
add(bell(88,.8,5),P('corazon',195),.12);whoosh(A(197.4),.3,.9);boom(P('el',197.5),.5)
# risa del Guasón (sintética)
m=P('mal',203.2)
for j in range(9):x=T(.15);f=330-j*9;add(sum(np.sin(2*np.pi*f*h*x*(1+.12*np.exp(-20*x)))/h for h in range(1,8))*np.sin(np.pi*x/.15)**.7,m+.1+j*.2,.055,.3*(-1)**j)
boom(P('mesa',207)-.1,.4);perla(P('promesa',214.4)+.5,.2)
subida(P('rompe',223),2,.3);r=P('rompe',223);golpe(r,1);trueno(r,.8);boom(r,1);add(noise(.12,900,7000)*np.exp(-30*T(.12)),r,.9)
whoosh(P('pero',226.5)+.2,.35,.7);[golpe(P('sabes',227.6)+j*.32,.12) for j in range(6)]
[pop(P('criaste',241)-.2+j*.42,.24) for j in range(5)];click(P('hay',247.9)-.1,.3);whoosh(P('sabes',252.3)+.6,.22)
[add(bell(m_,1.2,4),A(255.4)+j*.36,.045,.7*np.sin(j)) for j,m_ in enumerate([82,86,89,94,91,86,89,98,94,89,86,91,94,98,101,98,94,91,94,98])]
boom(A(268.95),.4);whoosh(FIN+1,.25,.7);[add(bell(m_,1,5),FIN+x_,.12) for x_,m_ in((1.2,81),(3.2,86))]
# ---------- mezcla ----------
w=wave.open(sys.argv[1]);raw=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f4')/32768;voz=np.zeros(n,'f4');cortes=[0]+[a for a,_ in INS]+[len(raw)/SR]
for i in range(len(cortes)-1):
    s=raw[int(cortes[i]*SR):int(cortes[i+1]*SR)].copy();f=int(.012*SR);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);k=int((INI+cortes[i]+sum(d for _,d in INS[:i]))*SR);s=s[:n-k];voz[k:k+len(s)]+=s
h=480;e=np.sqrt((voz[:n//h*h].reshape(-1,h)**2).mean(1));act=(e>.02).astype('f4');sm=np.convolve(act,np.ones(45)/45,'same');sm=np.clip(sm*1.6,0,1);duck=np.interp(np.arange(n),np.arange(len(sm))*h,sm)[:,None]
N=2**24;ir=R.normal(size=(int(1.6*SR),2))*np.exp(-4.2*T(1.6))[:,None]
def rev(x,g):return x+g*np.stack([np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir[:,c],N),N)[:n] for c in(0,1)],1)
rms=lambda x:np.sqrt((x**2).mean());mus=rev(mus,.012);fx=rev(fx,.006)
mus*=.085/rms(mus);mus=np.tanh(mus*1.2)/1.2
out=mus*(1-.52*duck)+fx*.62*(1-.25*duck)+voz[:,None]*.95
en=np.minimum(np.arange(n)/(.15*SR),1)*np.minimum((n-np.arange(n))/(.8*SR),1);out*=en[:,None];out=np.tanh(out*.95)
W=wave.open(sys.argv[2],'wb');W.setnchannels(2);W.setsampwidth(2);W.setframerate(SR);W.writeframes((out/np.abs(out).max()*.9*32767).astype('<i2').tobytes());W.close()
db=lambda x:round(20*np.log10(rms(x)+1e-9),1);v=duck[:,0]>.9;print('duración',round(D,2),'| con voz: voz',db(voz[v]),'música',db((mus*(1-.52*duck))[v]),'efectos',db((fx*.62*.75)[v]),'| sin voz: música',db(mus[~v]))
