# efectos de la muestra de 20 s, con las funciones de sonido_dybala.py
import sys
import os;D=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(D+'sonido_dybala.py').read();i=s.index("for c in(9.05,10.95");j=s.index('N=2**int')
a=s[:i].replace('B.D=134.8','B.D=20.2').replace("os.path.dirname(os.path.abspath(__file__))","'"+D+"'")
m='''
aco=lambda *a,**k:None
trib(0,5.95,.07)
for f in(.12,.46,.86):click(f,.5);ad(noise(.25,2500,9000)*np.exp(-14*T(.25)),f,.16)
whoosh(1.15,.18,.3);patada(1.36,.6);whoosh(1.45,.3,.25);pas(1.84,3.1,7.5,.10);whoosh(1.86,.25,.5)
for c in(2.12,2.56,3.40,3.76):ad(noise(.45,300,2600)*np.exp(-6*T(.45)),c,.20);whoosh(c,.25,.22)
dato(1.92,.3);dato(2.24,.45);uuh(2.5,.14);whoosh(3.2,.25,.5);pas(3.2,4.1,7.5,.10);dato(3.48,.45)
patada(4.42,1);red(4.77,.45);boom(4.76,.5);grito(4.78,.42,2.0);subida(5.02,.5,.2);boom(5.04,.85);golpe(5.04,.6);dato(5.12,.45);ad(bell(91,2,2),5.1,.05)
aire(5.98,9,.03)
for a in(6.15,6.5,7.1,8.9):ad(sum(np.sin(2*np.pi*(430-900*T(.13))*h*T(.13))/h for h in(1,2,3))*np.exp(-22*T(.13))*np.minimum(T(.13)/.008,1),a,.20,.3);ad(noise(.1,500,2200)*np.exp(-30*T(.1)),a,.14,.3)
pas(6.0,7.5,7,.09);dato(6.5,.4);dato(6.8,.3)
whoosh(7.55,.22,.5);patada(7.86,.8);golpe(8.10,.6);boom(8.10,.35);whoosh(8.35,.5,.3);dato(7.64,.3);uuh(8.15,.10)
whoosh(9.07,.25,.5)
x=T(4.0);ad(sum(np.sin(2*np.pi*f*x*(1+.10*x/4)+.6*np.sin(2*np.pi*7*x))/h for h,f in((1,70),(2,140),(3,211)))*F.env(4.0,.15,.3),9.06,.07);ad(noise(4.0,80,900)*F.env(4.0,.15,.3),9.06,.10)
for a in(9.35,9.55):x=T(.13);ad((np.sin(2*np.pi*420*x)+np.sin(2*np.pi*530*x))*np.minimum(x/.01,1)*np.minimum((.13-x)/.01,1),a,.10)
ad(noise(.9,100,1400)*F.env(.9,.45,.4),10.55,.30,-.5);whoosh(11.14,.3,.5)
for i in range(16):click(11.18+i*.05,.16)
golpe(11.96,.4);dato(11.97,.45);whoosh(12.16,.2,.35)
whoosh(13.06,.22,.45);pas(13.06,14.0,7,.10)
for i in range(11):ad(noise(.05,900,4200)*np.exp(-70*T(.05)),13.12+i*.131+R.uniform(-.02,.02),.20,R.uniform(-.5,.5))
trib(14.02,15.35,.13);patada(14.24,.95);boom(14.26,.5);grito(14.5,.42,1.0);dato(14.52,.45);golpe(14.52,.4)
aire(15.31,17.1,.05);boom(16.35,.45,38);ad(bell(64,3,1.5),16.3,.05)
ad(noise(3.1,1500,8000)*F.env(3.1,.3,.25),17.06,.085);ad(noise(3.1,200,1100)*F.env(3.1,.3,.25),17.06,.06);boom(17.1,.7,34);trueno(17.15,.35)if 'trueno' in globals() else None;boom(18.5,.6,36);whoosh(18.5,.3,.3)
mus=B.mus;mus+=1e-6
'''
sys.argv=['x','efv.wav','nada.wav'];exec(a+m+s[j:])
