"""Banda sonora del video de Messi. Uso: python3 sonido_messi.py voz.wav(48k mono) salida.wav"""
import os;os.environ['NARRACION']='narracion_messi.js'
from sonido_futbol import *
Am,F,C,G,Dm,Em,E7=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62),(38,50,57,65),(40,47,55,59),(40,47,56,59)
# ---------- música ----------
sec(0,A(7.7),[Am,F,C,G],.030,'pulso',.17);sec(A(7.7),A(9.5),[C],.016,'comico',.2);sec(A(9.5),A(11.9),[F,G],.034,'pulso',.15);sec(A(11.9),A(15.2),[Am],.028,'latido');sec(A(15.2),P('messi',16.9),[F,G],.030,'latido');sec(P('messi',16.9),A(17.8),[C],.05,'arpa',.12)
sec(A(17.8),A(23.1),[C,F,G],.022,'caja',.10);sec(A(23.1),A(27.6),[C,F],.022,'lenta',.10);sec(A(27.6),A(32.2),[F,C],.024,'caja',.10);sec(A(32.2),A(38.5),[Am,Dm],.014,'comico',.18);sec(A(38.5),A(40.7),[C,G],.032,'pulso',.16)
sec(A(40.8),A(42.2),[F],.026,'lenta',.10);sec(A(42.2),A(46.9),[Am,F],.022,'lenta',.09);sec(A(47),A(48.2),[C],.034,'arpa',.10);sec(A(48.2),A(57),[Dm,Am,F],.024,'lenta',.08);sec(A(57),A(59.3),[Am],.028,'latido')
sec(A(59.4),A(63.4),[F,C,G],.026,'caja',.10);sec(A(63.5),A(65.6),[Dm],.016,'comico',.18);sec(A(65.7),A(67.3),[G],.036,'pulso',.17);sec(A(67.4),A(73.1),[C,Am,F],.018,'comico',.18);sec(A(73.2),A(80.5),[F,G,C,G],.038,'pulso',.17)
sec(A(80.6),A(82.8),[Am],.026,'lenta',.07);sec(A(82.9),A(88.9),[Am,F,Dm],.030,'latido');sec(A(89),A(94.3),[Am,F],.022,'lenta',.07);sec(A(94.4),A(97.6),[F,G],.034,'latido');sec(A(97.7),A(103),[C,G,F],.044,'arpa',.11)
sec(A(103.1),A(110.6),[Am,F,G],.036,'pulso',.17);sec(A(110.7),A(113.9),[Dm,E7],.032,'latido');sec(P('campeones',114.6),A(117.7),[C,F,G],.056,'pulso',.18);sec(A(117.7),A(119),[F],.04,'arpa',.11)
sec(A(119),A(121.5),[Am,F],.030,'pulso',.13);sec(A(121.5),A(126.8),[Am,Dm,F],.024,'lenta',.08);sec(A(126.8),A(133),[F,G,Am],.030,'lenta',.09);sec(A(133.1),FIN+.4,[F,G],.042,'pulso',.15);sec(FIN+.4,D,[C,G,F],.040,'arpa',.11)
# ---------- efectos ----------
boom(.05,.6);tribuna(0,A(9.4),.09);silbato(.12);patada(P('y',1.9)+.1,.5);pasos(A(2),A(7.6));whoosh(A(3.3),.25);whoosh(A(5.1),.25)
[golpe(P('tres',5.2)+i*.1,.35) for i in range(3)];[golpe(P('cinco',6.9)+i*.1,.45) for i in range(2)];[pop(A(7.9)+i*.18,.14) for i in range(4)]
grito(P('medio',9.5),.32,2.6);[boom(P('medio',9.5)+i*.9,.3) for i in range(3)]
golpe(P('muy',14.2),.8);boom(P('muy',14.2),.5);golpe(P('chico',14.4),.9);boom(P('chico',14.4),.6);subida(P('messi',16.9),1.3,.22);boom(P('messi',16.9),.8);grito(P('messi',16.9),.32,1.6)
[add(bell(100+R.uniform(-3,4),.25,16),A(18.2)+i*.8+R.uniform(0,.3),.035,R.uniform(-.8,.8)) for i in range(5)];[patada(A(18.3)+i*.79,.16) for i in range(6)];pop(P('1987',19.6));pop(P('rosario',21.5));pop(P('cero',23.4));pop(P('lionel',24.8))
for i in range(2):x=T(1.1);add(noise(1.1,120,600)*np.sin(np.pi*x/1.1)**2,A(25.9)+i*1.3,.08)
for i in range(4):golpe(A(27.9)+i*.5,.22);add(bell(88,.5,12),A(27.9)+i*.5,.07)
for i in range(30):add(noise(.03,2500,9000)*np.exp(-120*T(.03)),R.uniform(A(27.7),A(29.8)),.07,R.uniform(-.7,.5))
pasos(A(30),A(32.1),4,.09);pop(P('celia',30.4));pop(P('falta',32.6),.3);pop(P('duda',35.2),.25);acorde((60,63),P('duda',35.2)+.1,.06,1);golpe(A(37.2),.3);[click(P('insiste',37.7)+i*.17,.35) for i in range(3)]
silbato(P('entras',38.5)-.1,.3,.08);pasos(A(38.6),A(40.6),7,.12);[patada(A(38.7)+i*.45,.35) for i in range(4)];tribuna(A(38.8),A(40.7),.05);acorde((72,76,79),P('recuerda',40.8),.08);add(bell(83,2.5,2),P('recuerda',40.8)+.35,.10)
add(bell(83,2.5,2),P('ella',43.5),.07);add(noise(1.8,120,900)*env(1.8,.6,.8),P('ella',43.5),.07)
tribuna(A(44.6),A(47),.08);patada(P('haces',45.8),.7);red(P('gol',46.4),.35);grito(P('gol',46.4),.30,1.2);acorde((76,79,83,88),P('miras',47),.09)
for i in range(2):add(bell(96,.18,22),A(48.7)+i*.35,.05)
golpe(P('no',51.1),.25);lapiz(A(49.3),A(50.5));[click(P('todos',53.8)+i*.05,.16) for i in range(28)]
click(P('ponertelas',56.1),.4);add(noise(.7,100,500)*np.sin(np.pi*T(.7)/.7)**2,P('mismo',56.8),.10)
for i in range(13):add(noise(.09,700,5000)*np.exp(-40*T(.09)),A(57.2)+i*.123,.18,(-1)**i*.5)
golpe(P('carisimo',58.4)+.1,.8);boom(P('carisimo',58.4)+.1,.4);x=T(3.6);add(noise(3.6,90,700)*env(3.6,.8,.8),P('con',59.4),.17);add(np.sin(2*np.pi*(110*x+3*x*x))*env(3.6,.8,.8),P('con',59.4),.035);pop(P('con',59.4)+.1);pop(P('13',59.6));pop(P('barcelona',62.7),.3)
golpe(P('otra',64.5),.6);boom(P('otra',64.5),.4);whoosh(P('hasta',65.7)+.1,.4);tribuna(A(65.7),A(67.3),.09);pasos(A(65.8),A(67.3),8,.14);[patada(A(65.9)+i*.36,.4) for i in range(4)]
lapiz(A(67.6),A(70));acorde((72,76,79,84),P('probablemente',70.2),.08);[add(bell(m,1,5),P('servilleta',71)+i*.12,.06) for i,m in enumerate((88,91,96))]
subida(P('debutas',74),.7,.2);grito(P('debutas',74),.32,1.2);tribuna(A(73.2),A(78),.09)
for w,o in(('y',74.9),('y',75.9)):c=P(w,o);patada(c+.12,.8);red(c+.42,.4);grito(c+.44,.36,1.0)
c=P('y',76.7);[patada(c+.1+i*.06+R.uniform(0,.03),.28) for i in range(18)]
for w,o,k,m in(('ligas',78.2,4,79),('copas',78.9,4,84),('balones',79.4,5,86)):[add(bell(m+i*2,.9,7),P(w,o)+i*.085,.10,(-1)**i*.4) for i in range(k)]
add(noise(1.4,90,600)*env(1.4,.5,.6),P('pero',80.6)+.2,.09)
for w,o,v in(('pierdes',82.9,.5),('y',84.1,.55),('y',85,.6),('y',85.9,.75)):golpe(P(w,o)+.05,v);boom(P(w,o)+.05,v*.8,38);add(noise(.12,1500,7000)*np.exp(-30*T(.12)),P(w,o)+.05,.2)
tribuna(A(86.6),P('fallas',88.2),.06);pop(P('2016',87.1));silbato(A(87.8),.25,.07);patada(P('fallas',88.2),.9);uuh(P('fallas',88.2)+.45,.5)
add(noise(3.0,100,500)*env(3.0,.6,1),A(89.7),.08);acorde((57,60,64),P('termino',90.3),.08)
for i in range(4):click(A(91.4)+i*.8,.12)
pasos(A(94.5),A(95.5),3.4,.22);subida(P('en',95.4),1.2,.22);tribuna(A(95),A(103),.12);boom(P('en',95.4),.5);pop(P('2021',95.6));pop(P('maracana',96.9))
subida(P('ganas',98),.7,.22);grito(P('ganas',98),.45,2.6);boom(P('ganas',98),.6);[add(bell(m,1.4,4),P('ganas',98)+i*.09,.10) for i,m in enumerate((79,84,88,91))];golpe(P('rodillas',100)+.1,.4);pasos(P('y',100.8),A(102.6),13,.14);grito(P('corren',102),.3,1.3)
boom(P('un',103.1),.4);pop(P('despues',103.4));pop(P('catar',104.2));boom(P('final',105),.5);tribuna(A(104.8),A(112.3),.11)
for w,o in(('gol',106.5),('otro',108.3)):c=P(w,o);patada(c-.28,.8);red(c-.02,.35);grito(c,.42,1.0)
for o in(107.4,109.4):c=P('empata',o);golpe(c,.7);boom(c,.5);uuh(c+.05,.32)
silbato(P('penales',111.6),.3,.07)
# el país contiene la respiración: latidos y silencio
t=P('un',112.4)+.2;g_=.62
while t<P('campeones',114.5)-.35:boom(t,.42,48);boom(t+.17,.26,46);t+=g_;g_=min(.95,g_*1.12)
c=P('campeones',114.6);grito(c-.05,.75,3.2);grito(c+.6,.55,3.0);boom(c,1);golpe(c,.9);tribuna(c,A(117.8),.20)
for i in range(7):add(noise(.5,200,4000)*np.exp(-9*T(.5)),c+.2+i*.33+R.uniform(0,.12),.22,R.uniform(-.8,.8))
[add(bell(m,1.6,3),P('levantas',116.3)+.1+i*.08,.11,(-1)**i*.4) for i,m in enumerate((72,76,79,84,88,91))]
acorde((76,79,84,88),P('miras',117.7),.10,3);[add(bell(R.choice([84,88,91,96]),1.4,4),P('miras',117.7)+i*.13,.035,R.uniform(-.8,.8)) for i in range(9)]
tribuna(A(119),A(121.6),.09);pasos(A(119.1),A(121.5),6,.10);pop(P('2026',119));uuh(P('pierdes',122.5),.22);boom(P('pierdes',122.5),.4,38);add(noise(1.6,90,500)*env(1.6,.5,.7),A(121.7),.08)
lapiz(P('y',123.3),A(125));acorde((69,72,76),P('te',125.1),.09,3);click(P('seleccion',125.9)+.5,.25)
golpe(P('muy',130.6),.6);whoosh(P('chico',130.9)+.35,.4,.3);[golpe(P('perdiste',131.5)+i*.13,.4) for i in range(4)]
tribuna(P('y',133.1),D-.6,.09);pasos(P('y',133.1),P('y',133.1)+.4,6,.1);add(noise(.9,150,900)*env(.9,.2,.3),P('y',133.1)+.05,.10);patada(P('y',133.1)+1.0,.5);boom(P('pelota',134.5),.6);grito(P('pelota',134.5)+.35,.38,2.4)
pop(FIN+.75,.3);pop(FIN+4.1,.3);[add(bell(m,1,5),FIN+4.2+i*.1,.08) for i,m in enumerate((79,84,88))]
if os.environ.get('PRO'):
    # apertura nueva
    whoosh(P('menos',.4)+.1,.45,.45);pop(P('menos',.4)+.05,.3);boom(P('todos',1.1)+.15,.5,44)
    for a in(P('y',1.9),P('te',4.6),P('medio',9.5)):whoosh(a,.36,.4)
    for o in(2.75,3.65,4.35):whoosh(A(o)+.1,.4,.45);boom(A(o)+.15,.32,46);uuh(A(o)+.15,.10)
    golpe(P('cinco',6.9),.7);boom(P('cinco',6.9),.6,42)
    pop(P('llamado',8.3),.4);[add(bell(96+3*(i%2),.10,24),P('llamado',8.3)-.35+i*.06,.04) for i in range(5)]
    c=A(16.05)+.1;patada(c,.8);whoosh(c+.1,.75,.5);boom(P('messi',16.9)-.06,.6,40)
    transiciones('messi')
mezclar()
