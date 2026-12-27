"""Banda sonora del video vertical de Spider-Man.
Uso: python3 sonido_spiderman.py voz.wav(48k mono) salida.wav"""
import os;os.environ['NARRACION']='narracion_spiderman.js'
from sonido_base import *
Em,C,G,De,Am,B=(40,47,55,59),(36,48,55,64),(43,50,59,62),(38,50,57,66),(33,45,52,60),(35,47,54,63)
def thwip(at,v=.3,pan=0):x=T(.22);add(noise(.22,1800,9000)*np.exp(-16*x)*np.minimum(x/.004,1),at,v,pan);add(np.sin(2*np.pi*np.cumsum(2600-1900*x/.22)/SR)*np.exp(-18*x),at,v*.4,pan)
def viento(a,b,v=.1):x=T(b-a);add(noise(b-a,120,1400)*np.minimum(x/.3,1)*np.minimum((x[-1]-x)/.2,1),a,v)
def fuego(a,b,v=.12):
    x=T(b-a);add(noise(b-a,60,700)*np.minimum(x/.4,1)*np.minimum((x[-1]-x)/.4,1),a,v)
    for _ in range(int((b-a)*9)):add(noise(.03,1500,8000)*np.exp(-150*T(.03)),R.uniform(a,b),R.uniform(.05,.16),R.uniform(-.8,.8))
def acorde(ms,at,v=.12,d=2.4):[add(bell(m,d,2),at,v,.4*(-1)**i) for i,m in enumerate(ms)]
# ---------- música por capítulos ----------
sec(0,A(5.8),[Em,C,G,De],.024,'pulso',.16);sec(A(5.8),A(12.2),[Am,De],.014,'comico',.19);sec(A(12.3),A(17.2),[Em],.030,'latido');sec(A(17.3),A(20.9),[C,De],.044,'pulso',.15)
sec(A(21),A(28.4),[G,C,De],.020,'caja',.10);sec(A(28.5),A(33),[Em,Am],.026,'lenta',.09);sec(A(33.1),A(42),[G,C,Em,De],.026,'caja',.09);sec(A(42.1),A(50.7),[C,G],.024,'lenta',.10)
sec(A(50.9),A(60.4),[Am,De,G],.014,'comico',.18);sec(A(60.4),P('pica',64),[Em,B],.036,'latido');sec(A(64.8),P('perfecto',69.5)-.1,[Em],.02,'lenta',.08);sec(P('perfecto',69.5),A(78),[G,C,De],.022,'pulso',.15)
sec(A(78.1),A(84.5),[C,De],.018,'comico',.2);sec(A(84.6),A(92.6),[Em,B],.026,'latido');sec(A(93.3),A(101.2),[Em,C,Am],.030);sec(A(101.6),A(109.5),[Em,C,B],.030,'pulso',.13)
sec(A(109.8),A(116.5),[C,G,Em],.026,'lenta',.10);sec(A(116.6),A(121),[Am,De],.014,'comico',.18);sec(A(121),A(129),[G,De,Em,C],.030,'pulso',.17);sec(A(129),A(145.7),[Am,De,G,C],.016,'comico',.18)
sec(A(145.8),A(152),[Em,C],.024,'lenta',.08);sec(A(152.1),A(160.6),[G,C,G,De],.030,'arpa',.10);sec(A(160.8),A(167.5),[(40,46,55,59),(39,46,54,58)],.034,'latido');sec(A(167.6),P('alcanzas',171),[Em],.04,'pulso',.12)
sec(A(172.2),A(180.4),[Am,Em],.022,'lenta',.05);sec(A(180.7),A(190.6),[C,Em,Am],.022,'lenta',.08);sec(A(190.7),A(200.9),[Em,Am,B],.028,'latido');sec(A(201),A(202.8),[B],.04)
sec(A(202.9),A(211.2),[Em,C,De,B],.034,'pulso',.17);sec(A(211.6),A(217.5),[C,G],.026,'lenta',.10);sec(A(217.7),A(224.2),[Em,Am],.022,'lenta',.08);sec(A(224.3),A(227.6),[G],.034,'arpa',.10)
sec(A(227.8),A(232.4),[Am,De],.016,'comico',.16);sec(A(232.5),A(235),[C],.030,'lenta',.1);sec(A(235),FINV:=FIN+.8,[G,De],.046,'pulso',.17);sec(FINV,D,[C,G],.038,'caja',.10)
# ---------- efectos ----------
boom(.05,.6);viento(A(2.3),A(5.6),.10);thwip(.35);x=T(.5);add(noise(.5,80,600)*np.exp(-6*x),P('autos',1.6),.4);click(P('autos',1.6),.5);whoosh(P('saltas',2.3),.35)
for i in range(3):golpe(A(5.8)+i*.22+.12,.4)
golpe(P('tres',6.2)+.1,.6);[add(noise(.05,900,5000)*np.exp(-60*T(.05)),A(8.2)+R.uniform(0,2),.07,R.uniform(-.9,.9)) for _ in range(90)]
sirena(P('otra',10)-.1,A(12.1),.03);golpe(P('otra',10)-.1,.4);[add(bell(m,1,6),P('cinco',14.4)+i*.24,.09) for i,m in enumerate((79,79,79,79,75))]
thwip(P('spiderman',18.5),.35);boom(P('spiderman',18.5),.8);whoosh(A(21),.25,.7);pop(P('cero',22.8));pop(P('peter',25));x=T(.7);add(np.sin(2*np.pi*np.cumsum(500+260*np.sin(2*np.pi*3*x))/SR)*np.exp(-4*x),P('babear',27.5)+.2,.12)
viento(A(28.7),A(31.6),.09);boom(P('vuelven',32),.35);click(A(33.3),.6);pop(P('ben',35));pop(P('may',36));add(bell(83,2,2.5),P('luz',38.8),.12);add(bell(83,2,2.5),P('luz',49),.12);add(bell(79,1.6,3),P('recuerda',47)+.1,.1)
pop(P('regala',43));whoosh(P('bordes',46),.25,.4);acorde((79,83,86),P('bordes',46)-.05,.07,1.4)
golpe(P('inteligente',52)+.1,.4);[add(bell(91+j%3*3,.4,14),A(52.8)+j*.12,.04,np.sin(j)) for j in range(6)];golpe(P('absolutamente',55.5)+.31,.7);add(np.sin(2*np.pi*(150*T(.4)))*np.exp(-9*T(.4)),P('absolutamente',55.5)+.31,.4)
[add(noise(.03,2500,9000)*np.exp(-120*T(.03)),A(60.7)+i*.13+R.uniform(0,.04),.07,R.uniform(-.6,.6)) for i in range(24)]
c=P('pica',64)-.12;add(bell(98,.4,16),c,.3);golpe(c,.8);boom(c,.7)
whoosh(P('pones',66),.12,.3);whoosh(P('quitas',68.6),.18,.3);acorde((79,83,86,91),P('perfecto',69.5)-.05,.1);[add(bell(96+j%4*3,.6,9),P('perfecto',69.5)+j*.13,.05,np.sin(j*2)) for j in range(7)]
c=P('despertador',71)-.0;[add(bell(93+(i%2)*3,.1,30),c-.55+i*.06,.1) for i in range(9)];golpe(c+.05,1);add(noise(.5,900,8000)*np.exp(-9*T(.5)),c+.05,.5)
c=P('puerta',72.3)-.02;golpe(c,1);add(noise(.6,150,2500)*np.exp(-8*T(.6)),c,.6);thwip(P('quedas',73.2)-.15,.2);pop(P('quedas',73.2));[pop(A(75.3)+i*.16,.1) for i in range(5)];golpe(P('tarde',75.5)+.08,.5)
pop(P('salvar',80)-.2);golpe(P('no',81.2),.7);boom(P('no',81.2),.4);[add(noise(.05,900,5000)*np.exp(-60*T(.05)),P('te',81.8)+R.uniform(0,2.6),.07,R.uniform(-.9,.9)) for _ in range(120)];[add(bell(98+j%2*5,.4,12),P('dinero',84)-.1+j*.09,.09) for j in range(4)]
for i in range(13):golpe(P('ladron',85)+i*.16,.25*(1-abs(i-6)/9))
whoosh(P('pasa',86),.25,.6);pop(P('ese',91));boom(P('problema',91)+.6,.6)
sirena(A(93.4),A(100),.035);boom(P('ben',100.4),.7);acorde((64,67,71),P('ben',100.4)+.5,.06,2.6)
lluvia(A(101.6),A(106.1));viento(A(101.6),A(104),.1);thwip(A(101.7),.25);thwip(A(102.9),.25,.4);trueno(P('lo',104),.5);boom(P('cara',105.2),.5);whoosh(P('ya',106.2),.25,.4);trueno(P('era',107.5),.7);boom(P('era',107.5),.8);lluvia(P('era',107.5),A(109.5))
acorde((67,71,74),P('poder',111.4),.09);acorde((64,71,76),P('responsabilidad',113),.1);lluvia(P('lo',114),A(116.4),.07)
[add(noise(.02,1500,7000)*np.exp(-200*T(.02)),A(116.7)+i*.07,.1) for i in range(28)];[add(noise(.02,1500,7000)*np.exp(-200*T(.02)),A(120.1)+i*.055,.1) for i in range(16)]
x=T(.7);add(sum(np.sin(2*np.pi*h*np.cumsum(230-110*x/.7)/SR)/h for h in range(1,6))*np.exp(-2*x),P('horrible',119.2)+.05,.13);golpe(P('horrible',119.2)+.1,.4)
thwip(P('sales',121.1),.4);whoosh(P('sales',121.1),.35);thwip(A(122.3),.35,-.3);thwip(A(122.55),.35,.3);golpe(A(122.6),.4)
x=T(.45);[add(sum(np.sin(2*np.pi*h*np.cumsum(620+260*np.sin(np.pi*x/.45))/SR)/h for h in range(1,5))*np.sin(np.pi*x/.45),P('arboles',124.2),.07)]
c=P('sostienes',124.9)-.1;thwip(c,.35);x=T(1.8);add((np.sin(2*np.pi*np.cumsum(1900-500*x)/SR)+.5*np.sin(2*np.pi*np.cumsum(2530-600*x)/SR))*np.minimum(x/.1,1)*np.exp(-.9*x),c,.05);add(noise(1.8,40,500)*np.exp(-1.2*x),c,.45)
for i in range(2):x=T(.8);add(noise(.8,90,500)*np.sin(np.pi*x/.8)**2*(1+.6*np.sin(2*np.pi*28*x)),A(127.2)+i*.95,.16)
click(P('fotos',131),.7);whoosh(P('fotos',131)+.2,.14,.3);pop(P('fotos',131)+.1);golpe(P('tu',132.4),.35);whoosh(P('hombre',134.9)+.1,.35,.6);golpe(P('amenaza',136)-.05,.9);boom(P('amenaza',136)-.05,.6)
for i in range(4):add(noise(.18,300,4000)*np.exp(-14*T(.18)),P('cuatro',137.7)-.2+i*.12,.3,(-1)**i*.5);add(bell(60+i*3,.4,12),P('cuatro',137.7)-.05+i*.12,.08)
add(noise(1.3,1200,6000)*np.sin(np.pi*T(1.3)/1.3),A(139.6),.2);aleteo(A(141.1),14,.2);pop(P('jubilado',141.7));c=P('mal',144.3)-.1;golpe(c,.8);boom(c,.6);[pop(c+.1+j*.13,.14) for j in range(8)]
pop(P('caiste',149.7)-.1);pop(P('otra',150.6)+.05);acorde((79,83,86),P('gwen',154.5),.09)
def risa(at,k,f0,v,vel,cae=9):
    for j in range(k):x=T(.15);f=f0-j*cae;add(sum(np.sin(2*np.pi*f*h*x*(1+.12*np.exp(-20*x)))/h**1.3 for h in range(1,7))*np.sin(np.pi*x/.15)**.7,at+j*vel,v,.3*(-1)**j)
risa(P('se',155.3)+.15,5,560,.028,.17,14);golpe(P('temprano',159.4),.4);[add(bell(m,.8,6),P('temprano',159.4)+i*.09,.08) for i,m in enumerate((79,83,86))]
boom(P('descubre',161.3),.5);click(P('quien',161.9),.6);risa(P('se',162.9)+.2,11,300,.05,.19,8);viento(A(163),A(167.4),.12);add(noise(4.4,60,420)*.8,A(163),.16)
c=P('ella',167.6)-.1;whoosh(c+.2,.4,.8);viento(c,P('y',170.8)-.1,.17);boom(P('tu',168.5),.4);thwip(P('lanzas',169.5),.5);boom(P('y',170.8)-.05,.35)
# tras "la alcanzas" queda casi en silencio: dos latidos y una nota
for h in(.55,.8,1.6,1.85):boom(A(INS[2][0])+h-(0),.28*(1 if h<1 else .6),44)
acorde((64,),A(INS[2][0])+.5,.05,3);add(bell(76,2.6,1.6),P('tarde',174.9),.07)
lluvia(A(180.7),A(183.6));add(noise(.4,200,2500)*np.exp(-9*T(.4)),P('bote',182.5),.25);click(P('lentes',184.2),.4);x=T(1);[add(noise(1,90,400)*np.sin(np.pi*x)**2,A(186)+i*1.0,.09) for i in range(2)];click(P('comes',187.8)+.4,.35);golpe(P('apruebas',189.1)+.2,.3)
sirena(P('sirena',192.7)-.2,A(196),.03);sirena(P('otra',193.7),A(197.5),.025);sirena(P('otra',194.7),A(199),.03);pop(P('ese',199.1));boom(P('problema',200),.5)
click(P('lentes',202),.6);subida(P('saltas',203),1.2,.22);c=P('y',202.8);add(noise(.7,2500,11000)*np.exp(-6*T(.7)),c,.45);thwip(c+.1,.45);boom(c,.6);[add(bell(R.uniform(94,110),.5,12),c+R.uniform(0,.5),.06,R.uniform(-.8,.8)) for _ in range(16)]
fuego(A(205),P('y',209.8),.2);fuego(P('y',209.8),A(217.5),.06);golpe(P('lo',208.2),.3);pop(P('tu',211.8));whoosh(P('levantas',213.4)+.1,.14,.4);pop(P('todo',216.3))
for i in range(8):golpe(A(217.8)+i*.66,.13)
add(bell(83,2.4,2),P('luz',224.4),.16);click(P('la',225.8)-.1,.5);acorde((67,71,74,79),P('la',225.8)+.3,.07)
golpe(P('heroe',228.4)+.08,.6);[pop(P('a',230)+.25+i*.22,.28) for i in range(5)];[click(P('dia',233.9)-1.2+i*.5,.3) for i in range(2)]
thwip(P('y',235),.45);viento(P('y',235),FIN+.6,.13);thwip(A(236.5),.35,.4);boom(P('correr',237.4),.6);whoosh(FIN+1,.25,.7);[add(bell(m_,1,5),FIN+x_,.12) for x_,m_ in((2.2,79),(3.6,83))]
mezclar()
