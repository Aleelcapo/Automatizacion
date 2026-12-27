"""Banda sonora del video de muestra de Farol (sin voz). Uso: python3 sonido_farol.py silencio.wav salida.wav"""
import os;os.environ['NARRACION']='narracion_farol.js'
from sonido_base import *
Dm,Bb,F,C,Gm=(38,50,57,65),(34,46,53,62),(41,48,57,65),(36,48,55,64),(43,50,58,62)
def viento(a,b,v):x=T(b-a);add(noise(b-a,120,1500)*np.minimum(x/.3,1)*np.minimum((x[-1]-x)/.3,1),a,v)
def encender(at,v=.2):subida(at,.5,v);boom(at,v*2.2,55);[add(bell(m,1.6,3),at+i*.05,v*.5,.4*(-1)**i) for i,m in enumerate((74,81,86,89))]
sec(0,3.2,[Dm,Bb],.034,'latido');sec(3.2,6.1,[Bb,C],.032,'lenta',.09);sec(6.1,12.2,[Dm,Bb,F,C],.036,'pulso',.18);sec(12.2,15,[Dm],.022,'lenta',.07);sec(15,19,[Bb,F],.030,'arpa',.09);sec(19,22.6,[Gm,Dm],.026,'lenta',.10);sec(22.7,27,[F,C],.048,'arpa',.13)
viento(0,3.4,.16);[encender(.7+i*.6,.07) for i in range(4)];whoosh(3.2,.3,.7)
[add(noise(.05,1500,8000)*np.exp(-80*T(.05)),3.8+R.uniform(0,.8),.14) for _ in range(8)];encender(4.5,.26);whoosh(6.1,.3,.4)
for i in range(7):golpe(6.18+i*.2513,.34)
viento(6.1,9.3,.12);whoosh(7.8,.5,.6);viento(7.8,9.4,.2);golpe(9.35,.6);x=T(2.7);add(noise(2.7,900,5200)*(.6+.4*np.sin(2*np.pi*17*x))*np.minimum(x/.1,1)*np.minimum((x[-1]-x)/.3,1),9.35,.12);viento(9.3,12.2,.1);[encender(9.7+i*.55,.06) for i in range(5)]
lluvia(12.1,19,.075);encender(12.7,.13);pop(13.1,.12);click(15.3,.6);whoosh(15.7,.25,.6);add(bell(81,2,2.4),16.3,.08)
for t0 in(19.05,19.8,21.2):add(bell(74 if t0>21 else 77,2.4,2),t0,.10)
x=T(1.6);add(np.sin(2*np.pi*np.cumsum(520-300*x/1.6)/SR)*np.exp(-1.6*x),21.0,.06);encender(22.95,.34);golpe(22.95,.5)
mezclar()
