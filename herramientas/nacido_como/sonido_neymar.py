"""Banda sonora del video de Neymar. Uso: python3 sonido_neymar.py voz.wav(48k mono) salida.wav"""
import os;os.environ['NARRACION']='narracion_neymar.js'
from sonido_futbol import *
Am,F,C,G,Dm,Em,E7=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62),(38,50,57,65),(40,47,55,59),(40,47,56,59)
# percusión de samba: surdo, tamborim y shaker
def samba(a,b,v=1,bpm=126):
    s=60/bpm/4;t=a;i=0;tam=(1,0,1,0,1,1,0,1,0,1,0,1,0,1,1,0)
    while t<b-.05:
        k=i%16
        if k%8==4:x=T(.3);add(np.sin(2*np.pi*(74*x-40*x*x))*np.exp(-11*x),t,.34*v)
        if k%8==0:x=T(.18);add(np.sin(2*np.pi*98*x)*np.exp(-20*x),t,.15*v)
        if tam[k]:x=T(.06);add((np.sin(2*np.pi*760*x)+.6*noise(.06,1500,6000))*np.exp(-70*x),t,.075*v,.45)
        add(noise(.05,5000,11000)*np.exp(-60*T(.05)),t,(.05 if k%4==0 else .028)*v,-.4);t+=s;i+=1
def ola(a,b,v=.07):
    t=a
    while t<b:d=min(2.4,b-t);x=T(d);add(noise(d,200,1600)*np.sin(np.pi*x/d)**2,t,v,R.uniform(-.4,.4));t+=1.7
# ---------- música ----------
sec(0,A(3.2),[Am,F],.028,'pulso',.15);sec(P('les',4.7),A(5.9),[C,F],.030,'arpa',.12);samba(P('les',4.7),A(5.9),1.1);sec(A(5.9),A(7.6),[Am],.014,'comico',.2);sec(A(7.7),A(10.7),[F,G,C],.034,'pulso',.15);sec(A(10.8),A(15.4),[Am,Dm],.028,'latido');sec(A(15.4),P('neymar',17.2),[F,G],.03,'latido');sec(P('neymar',17.2),A(18.3),[C],.05,'arpa',.12);samba(P('neymar',17.2),A(18.3),1)
sec(A(18.3),A(23.7),[C,F,G],.022,'arpa',.09);samba(A(18.4),A(23.7),.55);sec(A(23.8),A(26.2),[F,G],.026,'caja',.12);sec(A(26.3),A(27.1),[Dm],.014,'comico',.18);sec(A(27.2),A(29.8),[C,F],.020,'lenta',.09);sec(A(29.9),A(32.2),[Am,Dm],.032,'latido')
sec(A(33),A(36.9),[Dm,Am],.028,'lenta',.07);sec(A(36.9),A(38.7),[E7],.030,'latido');sec(A(38.8),A(42.2),[F,C],.034,'arpa',.10);sec(A(42.3),A(46.6),[Am,F,Dm],.022,'lenta',.07);sec(A(46.7),A(49.8),[F,G],.028,'lenta',.10);sec(A(49.9),A(53.5),[C,F],.034,'arpa',.11)
sec(A(53.6),A(62.3),[C,F,G,C],.022,'comico',.10);samba(A(53.6),A(62.3),.8);sec(A(62.4),A(70),[F,G,Am,C],.036,'pulso',.16);sec(A(70.1),A(74.5),[C,G,F],.036,'pulso',.15);sec(A(74.6),A(78.5),[F,G],.034,'pulso',.14);samba(A(74.7),A(78.5),.9)
sec(A(78.6),P('espalda',80.5),[Am,Dm],.032,'latido');sec(A(81.9),A(88.5),[Dm,Am,F],.024,'lenta',.06);sec(A(88.6),A(92.5),[F,G,C],.034,'pulso',.13);sec(A(92.6),A(94.4),[Am,E7],.032,'latido')
sec(P('gol',95.6),A(98.6),[C,F,G],.056,'pulso',.17);samba(P('gol',95.6),A(98.6),1.1);sec(A(98.7),A(104.2),[F,Am,G],.028,'caja',.13);sec(A(104.3),A(107.2),[C,G],.016,'comico',.22);sec(A(107.3),A(109.5),[Am],.026,'lenta',.06)
sec(A(109.6),A(114.3),[F,G,C],.038,'pulso',.16);sec(A(114.4),A(118.9),[Dm,Am],.030,'latido');sec(A(119),A(123.3),[F,C,G],.030,'arpa',.10);sec(A(123.4),A(127.5),[Am,F,G],.032,'pulso',.14);sec(A(127.6),A(131.4),[Dm,E7],.030,'latido');sec(A(131.5),A(136.4),[Am,F,Dm],.026,'lenta',.07)
sec(A(136.5),A(137.6),[C],.024,'arpa',.10);samba(A(136.6),A(137.6),.5);sec(A(137.7),A(144.6),[F,G,Am],.030,'pulso',.12);sec(A(144.7),A(147.5),[Dm],.026,'latido');sec(A(147.6),A(150.2),[C,F],.032,'arpa',.11);sec(A(150.3),P('tu',152.2),[Am,G],.034,'latido');sec(P('tu',152.2),D,[C,G,F],.044,'pulso',.12);samba(FIN+.3,D-1.6,.7)
# ---------- efectos ----------
boom(.05,.6);tribuna(0,A(10.6),.08);silbato(.12);[golpe(P('tres',1.6)+i*.1,.35) for i in range(3)];patada(A(2.5),.4)
[patada(P('les',4.7)+.05+i*.57,.35) for i in range(3)];grito(P('bailas',5),.26,1.3)
for i in range(3):add(noise(.7,1500,7000)*env(.7,.1,.3),A(6.2)+i*.35,.05,(-1)**i*.6)
golpe(P('no',6),.5);tribuna(A(7.7),A(10.6),.10);subida(P('pele',9.9),.8,.2);acorde((72,76,79,84,88),P('pele',9.9),.09,3);grito(P('pele',9.9)+.1,.24,1.2)
x=T(4.6);add(noise(4.6,700,5000)*env(4.6,.8,.5),A(10.8),.045);boom(P('termina',13.6)+.1,.8,36);add(noise(1.8,60,500)*np.exp(-1.6*T(1.8)),P('termina',13.6)+.1,.35);acorde((63,66),P('cuatro',14.4),.05,1.6)
subida(P('neymar',17.2),1.3,.22);boom(P('neymar',17.2),.8);grito(P('neymar',17.2),.32,1.6)
[patada(A(18.6)+i*.68,.15) for i in range(7)];pop(P('1992',20.1));pop(P('mogi',21.9));pasos(A(23.9),A(26.2),6.4,.12);[patada(A(24.1)+i*.48,.3) for i in range(4)]
for i in range(3):add(bell(98+i,.35,14),A(26.3)+.42+i*.17,.09,.3)
pop(P('cuatro',28));lluvia(P('llueve',29.2)-.3,A(38.7),.16)
x=T(P('chocan',32.2)-A(29.9));add((np.sin(2*np.pi*(62*x+3*x*x))+.5*np.sin(2*np.pi*(124*x+6*x*x)))*env(x[-1]+1/SR,.5,.06)[:len(x)],A(29.9),.07);add(noise(3,60,400)*env(3,.5,.2),A(29.9),.12)
c=P('chocan',32.2);x=T(.7);add(np.sign(np.sin(2*np.pi*415*x))*.4*env(.7,.03,.05)+np.sin(2*np.pi*520*x)*.4*env(.7,.03,.05),c-.75,.07);boom(c,.8,40);golpe(c,.8);add(noise(.9,900,8000)*np.exp(-6*T(.9)),c+.02,.18)
# después del choque: zumbido y lluvia, sin música
x=T(1.5);add(np.sin(2*np.pi*3100*x)*np.exp(-1.6*x),c+.1,.03)
for i in range(6):boom(A(33.2)+i*.62,.28,46)
add(noise(1.6,120,700)*env(1.6,.4,.6),P('creen',35.4),.10);boom(P('perdieron',36),.45,38);pasos(A(37),A(38.3),3,.10)
acorde((72,76,79,84),P('encuentra',38.4),.09,3);acorde((76,79,84),P('debajo',38.8)+.35,.08,3);add(bell(91,2.4,3),P('con',40.4),.07)
for i in range(4):add(bell(93,.12,25),A(42.5)+i*.62,.05,.3)
golpe(P('peor',43.3),.35);click(P('acortando',45.2),.3);x=T(1.4);add(noise(1.4,300,900)*np.sin(2*np.pi*.8*x)**2,P('su',45.8),.05)
[patada(A(46.9)+i*.67,.28) for i in range(5)];acorde((72,76,79),P('ensenarte',48.9),.09)
acorde((76,79,83,88),P('recuerda',49.9),.09,3);acorde((79,84,88),P('levantaron',52.7),.08,3)
pasos(A(53.7),A(57.3),7,.12);[patada(A(53.9)+i*.45,.28) for i in range(8)]
for i in range(6):add(noise(.09,1800,6000)*np.exp(-28*T(.09))*np.sin(2*np.pi*1500*T(.09)),A(57.5)+i*.27,.16,(-1)**i*.4)
[patada(A(57.6)+i*.5,.35) for i in range(4)];pasos(A(59.2),A(62.3),6,.09);[golpe(P('tambien',61.1)+.05+i*.175,.28) for i in range(7)];pop(P('tambien',61.1),.3)
ola(A(62.4),A(65.6));pop(P('11',62.6));pop(P('santos',63.9),.3);subida(P('debutas',66.4),.6,.18);grito(P('debutas',66.4),.32,1.0);pop(P('17',65.9));tribuna(A(65.8),A(70),.09)
def trofeo(c):grito(c,.42,2.0);boom(c,.5);[add(bell(m,1.4,4),c+.05+i*.08,.10,(-1)**i*.4) for i,m in enumerate((76,79,84,88,91))]
pop(P('19',67.6));trofeo(P('ganas',68))
x=T(1.2);add(noise(1.2,150,1400)*env(1.2,.3,.4),P('te',70.1),.20);pop(P('barcelona',70.5));pop(P('messi',71.7),.3);pop(P('suarez',72.4),.3);tribuna(A(71.2),A(74.5),.09);trofeo(P('ganan',73.2))
tribuna(A(74.6),A(78.5),.12);pop(P('2014',75.5));grito(P('en',77.6)+.1,.36,1.6)
tribuna(A(78.6),P('espalda',80.5),.09);pasos(A(78.7),P('espalda',80.5),7,.14);c=P('espalda',80.5);boom(c,.9,42);golpe(c,.9);add(noise(.15,1200,7000)*np.exp(-26*T(.15)),c,.35);uuh(c+.1,.45);boom(P('caes',81.5),.6);silbato(P('caes',81.5)-.1,.45,.07)
x=T(.8);add(np.sin(2*np.pi*880*x)*env(.8,.02,.1)*(np.sin(2*np.pi*3*x)>0),A(82),.03);golpe(P('rota',83.1),.7);add(noise(.2,1500,8000)*np.exp(-24*T(.2)),P('rota',83.1),.3)
c=P('pierde',85.3);[golpe(c+i*.085,.35) for i in range(7)];uuh(P('7',85.7),.4);click(P('1',86),.3);add(noise(1.7,90,500)*env(1.7,.5,.7),A(86.9),.08)
subida(P('levantas',88.7),.7,.18);boom(P('levantas',88.7),.5);tribuna(A(89.6),A(94.3),.12);grito(P('maracana',90.6),.3,2.0);pop(P('dos',89.6)+.2);pop(P('maracana',90.6));silbato(P('penal',93),.4,.08)
# "Respiras...": latido y silencio
t=P('respiras',94.4);g_=.52
while t<P('gol',95.6)-.4:boom(t,.45,48);boom(t+.16,.28,46);t+=g_;g_=min(.85,g_*1.15)
x=T(.9);add(noise(.9,500,2600)*np.sin(np.pi*x/.9)**2,P('respiras',94.4)+.15,.07);x=T(1.0);add(noise(1.0,350,1700)*np.sin(np.pi*x)**2,P('respiras',94.4)+1.15,.06)
c=P('gol',95.6);patada(c-.32,.9);red(c,.45);grito(c+.02,.75,3.2);grito(c+.6,.45,2.6);boom(c,.9);tribuna(c,A(98.6),.17);acorde((76,79,84,88),P('oro',97.5),.10,3)
for i in range(12):add(noise(.10,3000,9000)*np.exp(-32*T(.10)),A(98.9)+i*.27,.05,R.uniform(-.8,.8))
c=P('222',99.7);[add(bell(84+i*.7,.16,20),c-.1+i*.072,.05) for i in range(14)];acorde((79,84,88,91),c+.95,.10);golpe(P('mas',102.7),.7);boom(P('mas',102.7),.5);add(bell(100,.9,6),P('caro',103.1),.09)
for i in range(6):x=T(.4);add(np.sin(2*np.pi*np.cumsum(300+260*np.sin(np.pi*x/.4))/SR)*np.sin(np.pi*x/.4),A(104.5)+i*.45,.05,(-1)**i*.4);add(noise(.2,150,900)*np.exp(-14*T(.2)),A(104.5)+i*.45,.14)
for i in range(7):[add(sum(np.sin(2*np.pi*h*f*T(.11))/h for h in range(1,5))*env(.11,.01,.06),A(104.6)+i*.4+j*.13,.022,(-1)**i*.7) for j,f in enumerate((330,300,275))]
golpe(P('pero',107.3),.5);click(P('chiste',109.2),.3)
tribuna(A(109.6),A(114.3),.10);pop(P('2023',110));c=P('goles',111.6);[click(A(110.7)+i*.09,.18) for i in range(18)];grito(P('pele',112),.36,1.8);acorde((79,84,88,91),P('pele',112),.09)
uuh(A(114.7),.25);c=P('rompe',115.8);boom(c,.9,38);golpe(c,.9);add(noise(.22,1500,8500)*np.exp(-22*T(.22)),c,.4);x=T(1.6);add(np.sin(2*np.pi*2800*x)*np.exp(-2*x),c+.05,.025)
for o in(117.1,117.4,117.7,118.1):add(noise(.25,1200,6000)*np.exp(-12*T(.25)),A(o),.16);golpe(A(o)+.06,.4)
ola(A(119),A(123.3));pasos(A(119.1),A(121.6),2,.08);pop(P('santos',120.9),.25);acorde((76,79,84,88),P('donde',121.6)+.2,.09,3)
boom(P('2026',123.4),.6);tribuna(A(123.4),A(127.5),.12);[pop(P('tu',124.3)+i*.12,.25) for i in range(4)];silbato(P('entras',125.6)-.05,.25,.06);pasos(A(125.7),A(127.4),6,.12);grito(P('entras',125.6)+.2,.2,1.1);uuh(P('pierde',128),.35);boom(P('pierde',128),.4,38)
tribuna(A(128.8),A(131.4),.07);c=P('gol',130.6);patada(c-.45,.8);red(c-.03,.35);grito(c,.24,.8);silbato(P('alcanza',132.1),.22,.07);silbato(P('alcanza',132.1)+.3,.6,.07)
acorde((69,72,76),P('despides',133.1),.08,3);click(P('seleccion',133.8)+.3,.25);acorde((68,71,76),P('copa',135.2),.06,3)
ola(A(136.5),A(137.6),.08);lapiz(P('firmas',138.3),P('santos',139.6)+.25,.08);golpe(P('mas',139)+.2,.2);acorde((72,76,79,84),P('para',140.4)+.2,.08,3);pop(P('15',142)-.05,.3);whoosh(P('15',142)+.25,.45,.25);pop(P('15',142)+.5,.3)
[golpe(A(o),.5) or boom(A(o),.3,40) for o in(144.9,145.5,146.1,146.6)];acorde((76,79,83,88),P('la',147.6),.09,3)
for i in range(3):boom(P('todas',150.3)+i*.5,.35,46)
c=P('tu',152.2);subida(c,1.0,.24);boom(c,.9);golpe(c,.6);grito(c+.05,.5,3.0);tribuna(P('todas',150.3),D-.6,.10);acorde((76,79,84,88,91),c,.09,3)
pop(FIN+.75,.3);pop(FIN+4.1,.3);[add(bell(m,1,5),FIN+4.2+i*.1,.08) for i,m in enumerate((79,84,88))]
if os.environ.get('PRO'):
    # sonidos de la apertura nueva
    whoosh(A(.98),.45,.35)
    for i,o in enumerate((1.62,1.80,1.98)):boom(A(o)+.16,.55+.1*i,44);golpe(A(o)+.16,.5);whoosh(A(o)-.05,.2,.25)
    for a in(P('y',3.3),P('no',6)-.05,P('espera',8.7),P('seas',9.2)):whoosh(a-.18,.4,.4)
    pop(P('y',3.3)+.1,.35);click(P('pasarla',3.7)+.1,.3)
    for o in(.02,.5):whoosh(P('les',4.7)+o,.6,.35)
    for i,a in enumerate((P('no',6)-.12,P('hace',6.3)-.22,P('ninguna',6.4))):golpe(a+.07,.6+.1*i);boom(a+.07,.35+.1*i,50)
    c=P('pele',9.9)+.33;golpe(c,.4);[add(bell(m,1.2,5),c+i*.04,.12) for i,m in enumerate((88,95,100))]
    for i in range(9):add(bell((84,88,91,95)[i%4],.5,7),P('es',12.2)+.2+i*.33,.035,(-1)**i*.5)
    c=A(16.35)+.1;patada(c,.8);whoosh(c,.85,.55);boom(P('neymar',17.2)-.06,.6,40)
    transiciones('neymar')
    # columna de goles que sube, papeles y suelas
    c=A(110.2)
    for i in range(19):x=T(.09);add(np.sin(2*np.pi*(300+i*26)*x)*np.exp(-30*x),c+2.1*(i/19)**1.6*.62,.06)
    golpe(P('goles',111.6)+.1,.5)
mezclar()
