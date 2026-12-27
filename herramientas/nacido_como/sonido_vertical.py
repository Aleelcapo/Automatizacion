"""Banda sonora del video vertical de Batman.
Uso: python3 sonido_vertical.py voz.wav(48k mono) salida.wav"""
from sonido_base import *
# ---------- música por capítulos ----------
Dm,Bb,Gm,Am,F,C,Asus=(38,45,53,57),(34,46,50,53),(31,43,50,58),(33,45,52,57),(41,48,53,57),(36,48,52,55),(33,45,50,52)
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
mezclar()
