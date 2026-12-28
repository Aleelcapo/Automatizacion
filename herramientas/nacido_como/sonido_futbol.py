"""Efectos de fútbol sintetizados (tribuna, silbato, patada, red) sobre el motor común."""
from sonido_base import *
def env(d,a=.4,b=.5):x=T(d);return np.minimum(x/a,1)*np.minimum((x[-1]-x)/b,1)
def tribuna(a,b,v=.10):
    d=b-a;x=T(d);m=1+.25*np.sin(2*np.pi*.7*x)+.15*np.sin(2*np.pi*1.9*x+1)
    for p in(-.7,.7):add(noise(d,250,1500)*env(d)*m,a,v,p);add(noise(d,900,3200)*env(d)*m,a,v*.35,-p)
def grito(at,v=.45,d=2.2):
    x=T(d);e=np.minimum(x/.10,1)*np.exp(-1.25*np.maximum(x-.35,0))
    for p in(-.6,.6):add(noise(d,350,2300)*e,at,v,p)
    for f in(196,233,262,311,349,392):
        q=f*R.uniform(.97,1.03);add(sum(np.sin(2*np.pi*q*h*x+R.uniform(0,6)+.5*np.sin(2*np.pi*5*x+f))/h for h in range(1,7))*e,at,v*.055,R.uniform(-.8,.8))
def uuh(at,v=.3):
    x=T(1.4);e=np.minimum(x/.15,1)*np.exp(-1.6*x)
    for f in(150,178,205,240):add(sum(np.sin(2*np.pi*h*np.cumsum(f*(1-.18*x/1.4))/SR)/h**1.2 for h in range(1,6))*e,at,v*.2,R.uniform(-.7,.7))
    add(noise(1.4,200,1100)*e,at,v*.6)
def silbato(at,d=.35,v=.10):x=T(d);add((np.sin(2*np.pi*2350*x+3*np.sin(2*np.pi*38*x))+.6*np.sin(2*np.pi*2610*x+3*np.sin(2*np.pi*38*x)))*env(d,.01,.05),at,v,.2)
def patada(at,v=.7):x=T(.2);add(np.sin(2*np.pi*(120*x-160*x*x))*np.exp(-20*x),at,v);add(noise(.06,500,4500)*np.exp(-60*T(.06)),at,v*.5)
def red(at,v=.3):x=T(.45);add(noise(.45,1800,8000)*np.exp(-9*x)*np.minimum(x/.02,1),at,v)
def pasos(a,b,n=6.6,v=.12):
    t=a
    while t<b:add(noise(.07,150,1500)*np.exp(-45*T(.07)),t,v*R.uniform(.7,1),R.uniform(-.2,.2));t+=1/n
def acorde(ms,at,v=.10,d=2.6):[add(bell(m,d,1.9),at,v,.4*(-1)**i) for i,m in enumerate(ms)]
def lapiz(a,b,v=.07):
    t=a
    while t<b:d=R.uniform(.08,.2);add(noise(d,2500,8000)*np.sin(np.pi*T(d)/d),t,v,.2);t+=d+R.uniform(.02,.07)

def transiciones(nombre):
    """Barridos, pelotazos y cierres de iris en los cambios de escena (los exporta director.js)."""
    import json,os
    for i,(t,e) in enumerate(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'transiciones_{nombre}.json')))):
        if e in 'bv':whoosh(t+.02,.34,.4)
        elif e=='p':whoosh(t+.05,.5,.6);boom(t,.28,46)
        elif e=='i':whoosh(t-.05,.16,.5);pop(t+.18,.16)
        elif e=='z':subida(t,.45,.16);boom(t,.35,44)
        elif e=='f':add(noise(.4,1500,8000)*np.exp(-9*T(.4)),t,.12)
