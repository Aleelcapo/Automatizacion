"""Sonido de la prueba 3D (17 s). Uso: python3 sonido_messi3d.py voz48.wav salida.wav"""
import os,sys,wave;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','nacido_como'));os.environ['NARRACION']='narracion_messi.js'
import numpy as np,sonido_base as B
B.D=19.6;B.n=int(B.D*B.SR);B.mus=np.zeros((B.n,2),'f4');B.fx=np.zeros((B.n,2),'f4');B.INS=[]
from sonido_futbol import *
w=wave.open(sys.argv[1]);x=w.readframes(int(17.62*SR));w=wave.open(sys.argv[2]+'.voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(x);w.close();sys.argv[1]=sys.argv[2]+'.voz.wav'
Am,F,C,G=(33,45,52,60),(41,48,57,60),(36,48,55,64),(43,50,59,62)
sec(0,A(7.66),[Am,F,C,G],.034,'pulso',.18);sec(A(7.66),A(9.45),[F],.034,'latido');sec(A(9.45),A(11.8),[C,G],.046,'pulso',.17);sec(A(11.8),A(15.1),[Am],.026,'lenta',.07);sec(A(15.15),P('messi',16.9),[F,G],.034,'latido');sec(P('messi',16.9),D,[C,G],.056,'arpa',.13)
boom(.05,.6);tribuna(0,A(11.8),.09);silbato(.1);whoosh(A(.5),.3);pop(A(.55),.25);boom(P('todos',1),.5,44)
for c in(1.80,4.55,6.30,14.10):whoosh(A(c)+.05,.42,.4)
for c in(7.66,11.82,15.15):whoosh(A(c)+.12,.55,.6)
pasos(A(1.9),A(7.6),7,.13);[patada(A(1.9)+i*.465,.22) for i in range(12)]
for t in(P('nadie',2.8),P('nadie',2.8)+.75):add(noise(.7,250,2600)*env(.7,.08,.45),t-.15,.24);uuh(t+.25,.14)
golpe(P('tres',5.2),.6);boom(P('tres',5.2),.4,46);golpe(P('cinco',6.9),.8);boom(P('cinco',6.9),.65,42)
c=P('mas',8.8)-.10;subida(c,1.1,.26);patada(c,1.0);boom(c,.7,40);golpe(c,.5);whoosh(c+.2,.5,.4)
grito(A(9.45),.42,2.4);[boom(A(9.5)+i*.75,.32) for i in range(3)]
add(noise(3.2,90,600)*env(3.2,.6,.8),A(11.8),.09);pop(A(12.1),.2);acorde((57,60,64),P('dos',12.9),.07)
golpe(P('muy',14.2),.8);boom(P('muy',14.2),.5);golpe(P('chico',14.4),.95);boom(P('chico',14.4),.65)
pasos(A(15.3),A(16.8),2.1,.16);tribuna(A(15.2),D,.08);m=P('messi',16.9);subida(m,1.4,.26);boom(m,.9);golpe(m,.7);grito(m,.42,2.2);acorde((72,76,79,84),m,.09,2.4)
import sonido_base;sonido_base.mezclar()
