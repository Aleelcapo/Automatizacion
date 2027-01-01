"""Esculpe un futbolista propio (sin modelos de terceros) con campos de distancia y lo exporta con huesos.
Uso: python esculpir.py modelo/   -> un .bin por pieza + indice.json"""
import numpy as np,json,sys,os
from skimage.measure import marching_cubes
from concurrent.futures import ProcessPoolExecutor
V=lambda *a:np.array(a,float)
def ell(p,c,r):
    r=np.array(r,float);q=(p-np.array(c))/r;k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/r,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
def cono(p,a,b,ra,rb,e=(1,1,1)):
    e=np.array(e,float);a,b=np.array(a,float),np.array(b,float);ab=b-a;h=np.clip(((p-a)@ab)/(ab@ab),0,1);d=(p-a-h[...,None]*ab)/e;return np.linalg.norm(d,axis=-1)*e.min()**0-(ra+(rb-ra)*h)
def u(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def resta(a,b,k):return -u(-a,b,k)
def inter(a,b,k=.004):return -u(-a,-b,k)
def junta(L,k):
    d=L[0]
    for x in L[1:]:d=u(d,x[0],x[1]) if isinstance(x,tuple) else u(d,x,k)
    return d
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
AN=np.radians(40);DIR=V(np.sin(AN),-np.cos(AN),0)
H=V(.182,1.405,-.012);C=H+DIR*.285;M=C+DIR*.255+V(0,0,.012)
esp=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
from scipy.interpolate import PchipInterpolator as PI
def baja(p,o,d):   # corre nariz y boca hacia abajo: alturas del molde (o) -> alturas medidas en la foto (d)
    y=p[...,1];q=p.copy();q[...,1]=np.where((y>o[0])&(y<o[-1]),PI(d,o)(np.clip(y,o[0],o[-1])),y);return q
MOLDE=[1.540,1.556,1.620,1.642,1.652,1.664,1.684,1.700]
# ---------- anatomía ----------
def torso(p):
    q=esp(p)
    return junta([ell(q,(0,.97,0),(.150,.11,.105)),(ell(q,(0,1.10,.002),(.128,.14,.088)),.07),(ell(q,(0,1.285,-.008),(.158,.17,.112)),.07),
      (ell(q,(.078,1.335,.072),(.080,.058,.036)),.03),(ell(q,(.118,1.25,-.045),(.055,.14,.055)),.05),(cono(q,(0,1.50,-.03),(.155,1.43,-.02),.050,.040),.05),
      (cono(q,(0,1.42,-.022),(0,1.60,.006),.060,.056),.05),(ell(q,(.075,.93,-.072),(.085,.09,.068)),.05)],.05)
def brazo(p):
    q=esp(p);m=H+DIR*.13;f=C+DIR*.07;d=junta([ell(q,H,(.066,.072,.064)),(cono(q,H,C,.048,.037),.04),(ell(q,m+V(0,0,.022),(.040,.062,.034)),.03),(ell(q,m+V(0,0,-.024),(.040,.075,.034)),.03),
      (cono(q,C,M,.041,.0265),.03),(ell(q,f+V(.004,0,.0),(.040,.075,.038)),.03)],.04)
    n=V(np.cos(AN),np.sin(AN),0) # hacia afuera de la mano
    w=M+DIR*.045;d=u(d,ell(q,w,(.034,.048,.030)),.03)
    for i in range(4):
        z=.031-i*.0205;a=M+DIR*.082+V(0,0,z);l=[.034,.038,.036,.029][i];b=a+DIR*l-n*.012;c=b+DIR*l*.45-n*.028;d=u(d,cono(q,a,b,.0108,.0100),.010);d=u(d,cono(q,b,c,.0100,.0088),.005)
    a=M+DIR*.025+V(0,0,.028);b=a+DIR*.040+V(0,0,.022)-n*.008;c=b+DIR*.032-n*.010;return u(u(d,cono(q,a,b,.0145,.0120),.018),cono(q,b,c,.0120,.0098),.006)
def pierna(p):
    q=esp(p);return junta([cono(q,(.092,.92,-.002),(.102,.51,.006),.090,.054),(ell(q,(.108,.73,.030),(.070,.15,.060)),.05),(ell(q,(.095,.70,-.035),(.060,.15,.050)),.05),
      (ell(q,(.102,.515,.022),(.046,.052,.042)),.03),(cono(q,(.102,.49,.0),(.100,.09,-.018),.050,.034),.04),(ell(q,(.103,.365,-.032),(.052,.115,.048)),.05)],.05)
def cabeza(p):
    q=esp(p);d=junta([ell(q,(0,1.718,-.012),(.0775,.088,.100)),(ell(q,(0,1.650,.028),(.060,.086,.066)),.05),(ell(q,(.044,1.622,.012),(.022,.030,.034)),.03),(ell(q,(0,1.583,.070),(.026,.018,.020)),.028),
      (ell(q,(.046,1.671,.062),(.024,.016,.022)),.025),(cono(q,(.046,1.7085,.074),(.012,1.703,.089),.0095,.0100),.018)],.04)
    d=resta(d,ell(q,(.0325,1.688,.108),(.022,.0155,.026)),.018)
    d=u(d,cono(q,(0,1.700,.086),(0,1.6625,.1115),.0080,.0118),.016);d=u(d,ell(q,(.0125,1.6595,.098),(.0082,.0078,.0100)),.010);d=resta(d,ell(q,(.0065,1.6525,.104),(.0038,.003,.006)),.004)
    d=u(d,ell(q,(0,1.6355,.089),(.0255,.0058,.0105)),.007);d=u(d,ell(q,(0,1.6255,.087),(.0205,.0066,.0115)),.007);d=resta(d,cono(q,(0,1.6305,.1015),(.022,1.6315,.090),.0011,.0010),.004)
    d=u(d,ell(q,(.0320,1.6885,.0705),(.0178,.0172,.0168)),.002)
    o=ell(q,(.0790,1.682,-.012),(.0095,.031,.019));o=resta(o,ell(q,(.0880,1.686,-.008),(.0070,.019,.010)),.006);d=u(d,o,.008)
    return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.004),.058,.053),.03)
def cabeza_messi(p):   # cara angosta, pómulo marcado, nariz larga de punta ancha, mentón en punta suave
    q=esp(p);d=junta([ell(q,(0,1.720,-.014),(.0750,.086,.099)),(ell(q,(0,1.652,.028),(.0508,.086,.066)),.05),(ell(q,(.049,1.666,.045),(.021,.018,.026)),.035),(ell(q,(.0345,1.619,.016),(.017,.028,.034)),.035),(ell(q,(0,1.583,.072),(.0205,.0185,.020)),.035),
      (cono(q,(.046,1.7060,.0745),(.010,1.7025,.0895),.0100,.0105),.016)],.04)
    d=resta(d,ell(q,(.0310,1.688,.109),(.0215,.0140,.027)),.018)
    d=u(d,cono(q,(0,1.703,.086),(0,1.6610,.1180),.0072,.0098),.013);d=u(d,ell(q,(0,1.6605,.1145),(.0104,.0088,.0100)),.010);d=u(d,ell(q,(.0124,1.6600,.0985),(.0072,.0072,.0105)),.009);d=resta(d,ell(q,(.0078,1.6500,.106),(.0044,.003,.006)),.004)
    d=u(d,ell(q,(0,1.6345,.0895),(.0225,.0046,.0100)),.007);d=u(d,ell(q,(0,1.6258,.0880),(.0185,.0058,.0112)),.007);d=resta(d,cono(q,(0,1.6302,.1015),(.020,1.6310,.091),.0011,.0010),.004)
    d=u(d,ell(q,(.0308,1.6880,.0705),(.0172,.0165,.0165)),.002)
    o=ell(q,(.0785,1.681,-.014),(.0090,.028,.0165));o=resta(o,ell(q,(.0870,1.685,-.010),(.0065,.017,.009)),.006);d=u(d,o,.008)
    return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.006),.052,.045),.03)
def cabeza_cris(p):
    e=esp(p);p=baja(p,MOLDE,[1.540,1.556,1.604,1.626,1.641,1.653,1.683,1.700])
    #   # mandíbula cuadrada, mentón fuerte, pómulo alto y nariz recta
    q=esp(p);d=junta([ell(q,(0,1.720,-.014),(.0750,.086,.099)),(ell(q,(0,1.654,.026),(.0500,.086,.066)),.05),(ell(q,(.049,1.669,.046),(.021,.016,.026)),.036),(ell(q,(.0420,1.611,.020),(.0165,.026,.034)),.042),(ell(q,(.0360,1.644,-.006),(.0200,.036,.044)),.030),(ell(q,(0,1.581,.074),(.0255,.0190,.020)),.034),
      (cono(q,(.046,1.7070,.0745),(.010,1.7030,.0890),.0095,.0100),.016)],.04)
    d=resta(d,ell(q,(.0315,1.688,.109),(.0215,.0142,.027)),.018)
    d=u(d,cono(q,(0,1.702,.086),(0,1.6640,.1155),.0070,.0086),.012);d=u(d,ell(q,(0,1.6630,.1120),(.0092,.0080,.0095)),.008);d=u(d,ell(q,(.0118,1.6610,.0980),(.0070,.0068,.0100)),.008);d=resta(d,ell(q,(.0068,1.6545,.105),(.0038,.003,.006)),.004)
    d=u(d,ell(q,(0,1.6355,.0890),(.0245,.0054,.0102)),.007);d=u(d,ell(q,(0,1.6258,.0875),(.0200,.0064,.0112)),.007);d=resta(d,cono(q,(0,1.6305,.1015),(.022,1.6315,.090),.0011,.0010),.004)
    d=u(d,ell(q,(.0312,1.6880,.0705),(.0174,.0168,.0166)),.002);o=ell(e,(.0800,1.6745,-.014),(.0098,.0255,.0160));o=resta(o,ell(e,(.0885,1.679,-.010),(.0068,.0155,.0088)),.005);d=u(d,o,.007)
    return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.008),.060,.054),.03)
def cabeza_garna(p):
    e=esp(p);p=baja(p,MOLDE,[1.540,1.556,1.609,1.632,1.646,1.658,1.683,1.700])
    #   # joven: cara larga y fina, nariz redondeada, labios gruesos, orejas algo salidas
    q=esp(p);d=junta([ell(q,(0,1.720,-.014),(.0735,.086,.098)),(ell(q,(0,1.650,.026),(.0500,.088,.065)),.05),(ell(q,(.046,1.664,.046),(.020,.020,.026)),.035),(ell(q,(.0375,1.612,.018),(.0140,.024,.032)),.036),(ell(q,(.0320,1.650,-.008),(.0190,.032,.042)),.028),(ell(q,(0,1.580,.073),(.0200,.0180,.019)),.030),
      (cono(q,(.046,1.7070,.0735),(.010,1.7030,.0870),.0085,.0090),.018)],.04)
    d=resta(d,ell(q,(.0310,1.688,.109),(.0215,.0150,.027)),.018)
    d=u(d,cono(q,(0,1.700,.084),(0,1.6655,.1060),.0058,.0078),.014);d=u(d,ell(q,(0,1.6650,.1045),(.0098,.0082,.0092)),.010);d=u(d,ell(q,(.0118,1.6615,.0945),(.0072,.0066,.0095)),.009);d=resta(d,ell(q,(.0068,1.6550,.101),(.0038,.003,.006)),.004)
    d=u(d,ell(q,(0,1.6358,.0880),(.0225,.0070,.0095)),.007);d=u(d,ell(q,(0,1.6240,.0865),(.0195,.0080,.0098)),.007);pass
    d=u(d,ell(q,(.0310,1.6880,.0705),(.0174,.0170,.0166)),.002);o=ell(e,(.0805,1.6780,-.012),(.0108,.0240,.0165));o=resta(o,ell(e,(.0895,1.682,-.008),(.0074,.0148,.0092)),.005);d=u(d,o,.007)
    return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.008),.050,.044),.03)
def mechon(d,p,P,R,k):   # cadena de conos calculada solo cerca de cada tramo (permite cientos de mechones finos)
    ax=[p[:,0,0,0],p[0,:,0,1],p[0,0,:,2]]
    for a,b,ra,rb in zip(P,P[1:],R,R[1:]):
        m=max(ra,rb)+k+.007;S=tuple(slice(np.searchsorted(x,min(a[i],b[i])-m),np.searchsorted(x,max(a[i],b[i])+m)) for i,x in enumerate(ax))
        if all(q.stop>q.start for q in S):d[S]=u(d[S],cono(p[S],a,b,ra,rb),k)
    return d
def pt(an,y,k):r=np.sqrt(max(.01,1-((y-1.722)/.093)**2))*k;return V(np.cos(an)*.0785*r,y,np.sin(an)*.1015*r-.014)
def pelo_garna(p):   # 2022: castaño oscuro, ondulado y revuelto, con flequillo hacia un costado; abajo, corto
    b=pelo_base(p,.0032,1.646,1.772,1.692);d=u(b,inter(ell(p,(0,1.738,-.014),(.0800,.0765,.1005)),1.757-.011*ss(p[...,2],.02,.06)-p[...,1],.006),.006)
    def rizo(an,y0,fin,g,k,am,fr,r,n=8):   # mechón ondulado: se aparta del cráneo y vuelve, con onda propia
        nonlocal d;fa=rng.random()*6;P=[]
        for t in np.linspace(0,1,n):P.append(pt(an+g*(t-.75)+am*np.sin(fa+t*fr),y0+(fin-y0)*t**1.15+.004*np.sin(fa*2+t*fr),k*(.96+.10*np.sin(np.pi*min(1,t*1.05)))+.030*np.sin(fa+1+t*fr*.9)*t-.01*t))
        d=mechon(d,p,P,[r*.8]+[r]*(n-4)+[r*.85,r*.60,.0013],.0010)
    for i in range(150):   # capa de abajo
        an=rng.random()*2*np.pi;f=np.sin(an);gr=.5+.5*np.sin(an*6+.6)
        fin=(1.712+.020*gr+.012*rng.random() if f>.45 else 1.717+.022*rng.random() if f>-.2 else 1.704+.03*rng.random())
        rizo(an,1.772+.040*rng.random()**.7,fin,(.16+.30*rng.random())*(1 if f>.3 else rng.choice([-1,1])),1.0+.07*rng.random(),.05+.05*rng.random(),7,.0058+.0024*rng.random())
    for i in range(75):   # capa de arriba: más suelta, ondas grandes y puntas que se escapan
        an=rng.random()*2*np.pi;f=np.sin(an);fin=(1.706+.040*rng.random() if f>.45 else 1.716+.040*rng.random())
        rizo(an,1.785+.030*rng.random(),fin,rng.normal(.20 if f>.3 else 0,.34),1.05+.10*rng.random(),.10+.10*rng.random(),9+3*rng.random(),.0042+.0024*rng.random())
    for i in range(60):   # pelos sueltos repartidos por toda la copa
        an=rng.random()*2*np.pi;a=pt(an,1.755+.061*rng.random()**.6,1.07);s=rng.choice([-1,1]);l=.7+.7*rng.random();c=lambda q,r,h:a+V(np.cos(an+s*q)*r*l,h*l,np.sin(an+s*q)*r*l);d=mechon(d,p,[a,c(.6,.006,.004),c(1.1,.014,.004),c(1.6,.021,-.002),c(2.0,.026,-.010)],[.0040,.0038,.0032,.0024,.0012],.0010)
    return d
def cabeza_nino(p):
    q=esp(p);d=junta([ell(q,(0,1.716,-.010),(.080,.088,.100)),(ell(q,(0,1.655,.026),(.064,.068,.064)),.05),(ell(q,(.036,1.646,.052),(.030,.026,.028)),.03),(ell(q,(0,1.604,.062),(.020,.015,.018)),.03),(cono(q,(.046,1.7085,.072),(.012,1.703,.084),.0080,.0085),.02)],.04)
    d=resta(d,ell(q,(.0325,1.688,.108),(.024,.018,.026)),.018);d=u(d,cono(q,(0,1.690,.084),(0,1.6640,.1025),.0060,.0095),.018);d=u(d,ell(q,(.0105,1.6615,.093),(.0066,.0062,.0085)),.010)
    d=u(d,ell(q,(0,1.6355,.086),(.0225,.0056,.0100)),.007);d=u(d,ell(q,(0,1.6262,.084),(.0175,.0062,.0105)),.007);d=resta(d,cono(q,(0,1.6305,.0975),(.020,1.6315,.087),.0011,.0010),.004);d=u(d,ell(q,(.0320,1.6885,.0705),(.0178,.0182,.0168)),.002)
    o=ell(q,(.0800,1.682,-.012),(.0095,.029,.018));d=u(d,resta(o,ell(q,(.0890,1.686,-.008),(.0070,.018,.010)),.006),.008);return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.004),.046,.042),.03)
# ---------- pelo ----------
rng=np.random.default_rng(4)
def pelo_base(p,g,cuello=1.650,frente=1.752,sien=1.705):
    q=esp(p);d=ell(q,(0,1.720,-.014),(.0785+g,.0885+g,.1015+g))
    # línea del pelo: alta en la frente, baja en la nuca, con patilla
    m=ss(q[...,2],.018,.046);linea=m*(frente-(q[...,0]/.075)**2*.026)+(1-m)*(sien+(cuello-sien)*ss(-q[...,2],-.022,.045));return inter(d,(linea-q[...,1])*.85,.008)
def pelo_messi(p):   # costados cortos y copete con volumen; las hebras van hacia atrás y al costado
    x,y,z=p[...,0],p[...,1],p[...,2];b=pelo_base(p,.0030,1.646,1.772,1.692)
    t=junta([ell(p,(.010,1.773,.037),(.064,.056,.052)),(ell(p,(.003,1.762,-.018),(.0745,.058,.072)),.02),(ell(p,(.0,1.750,-.066),(.062,.054,.043)),.02)],.02)
    w=x+.42*z+.010*np.sin(z*46+x*20)+.35*np.maximum(0,y-1.79)*(z>.04);a=np.abs(np.sin(w*96+.6*np.sin(z*31)));c=np.abs(np.sin(w*255+1.3*np.sin(z*60+x*25)))
    gr=.25+.75*np.maximum(ss(y,1.752,1.785),ss(-z,-.05,-.03));t=t+gr*(.0110*(1-a)**1.5+.0036*(1-c))+.012*ss(-x,.030,.062)*ss(y,1.765,1.79)-.004*np.sin(z*58+w*40)*ss(y,1.78,1.81);ax=np.abs(x);fr=1.7475+.0115*np.exp(-((ax-.045)/.013)**2)*(1+.35*(x<0))-.020*ss(ax,.052,.078)+.0016*np.sin(x*330)
    return u(b,inter(t,np.where(z>.0,fr-y,1.744-.22*np.maximum(0,-z)-y),.008),.006)
def pelo_cris(p):   # costados muy cortos; arriba corto, negro, en puntas húmedas desparejas
    x,y,z=p[...,0],p[...,1],p[...,2];b=pelo_base(p,.0036,1.646,1.772,1.692);ax=np.abs(x)
    t=junta([ell(p,(.0,1.757,.036),(.064,.050,.050)),(ell(p,(0,1.752,-.018),(.0755,.053,.073)),.02),(ell(p,(0,1.744,-.066),(.062,.051,.043)),.02)],.02);fr=1.7590-.016*ss(ax,.056,.080)
    d=u(b,inter(t,np.where(z>.0,fr-y,1.744-.22*np.maximum(0,-z)-y),.006),.006)
    for i in range(430):   # puntas húmedas: siguen un remolino suave, no al azar
        an=rng.random()*2*np.pi;r=np.sqrt(rng.random())*.95;X=.0690*r*np.cos(an);Z=-.014+.098*r*np.sin(an);h=np.sqrt(max(0,1-(X/.0765)**2-((Z+.014)/.103)**2));Y=1.752+.0535*h;n=V(X/.0765,.45+h,(Z+.014)/.103);n/=np.linalg.norm(n)
        q=V(.50*np.sin(Z*55+X*30+.6)*(1-min(1,abs(X)/.055)**2),0,.75+.35*np.cos(X*60))+rng.normal(0,.22,3);n=n*V(1-.6*min(1,abs(X)/.06)**2,1,1);a=V(X,Y-.004,Z);L=.0070+.0075*rng.random();m=a+(n*.85+q*.45)*L;e=m+(n*.30+q*.95+V(0,-.15,0))*L;e[0]=np.clip(e[0],-.079,.079)
        if Z>.055 and e[1]<1.750:e[1]=1.750+.005*rng.random()
        d=mechon(d,p,[a,m,e],[.0054,.0042,.0012],.0012)
    for i in range(58):   # pelitos cortos que rompen la línea de la frente
        X=-.058+.116*(i+rng.random())/58;Z=-.014+.1015*np.sqrt(max(0,1-(X/.0785)**2-((1.759-1.72)/.0885)**2));l=.0040+.0055*rng.random();s=rng.normal(.0015,.0022);d=mechon(d,p,[V(X,1.765,Z+.0015),V(X+s*.4,1.7600,Z+.0035),V(X+s,1.7600-l,Z+.0036+l*.20)],[.0034,.0026,.0011],.0008)
    return d
def pelo_nino(p):   # flequillo largo que cae sobre la frente y las orejas
    d=pelo_base(p,.0085,1.632,1.748,1.690)
    for i in range(44):
        an=-2.5+5.0*i/43+rng.normal(0,.03);c,s=np.sin(an),np.cos(an);fr=max(0,s);a=V(c*.070,1.768,s*.092-.012);b=V(c*(.0865+.004*rng.random())+.008,1.722+.010*rng.random()-.050*(1-fr)**1.0+(.0 if fr>.3 else .004),s*.1085-.010);d=u(d,cono(p,a,b,.0165,.0060),.009)
    for i in range(26):
        a_=i*2.4;r=.066*np.sqrt((i+.5)/26);x,z=r*np.cos(a_),r*1.2*np.sin(a_)-.012;y=1.722+.088*np.sqrt(max(0,1-(x/.088)**2-((z+.012)/.110)**2));d=u(d,cono(p,V(x,y-.004,z),V(x*1.35+.008,y-.004,z*1.3+.012),.0160,.0070),.010)
    return d
def pelo_corto(p):return pelo_base(p,.0055,1.652,1.756,1.704)
def pelo_rulos(p):
    d=pelo_base(p,.010,1.655,1.754,1.712);return d-.0035*np.sin(p[...,0]*330)*np.sin(p[...,1]*330+1)*np.sin(p[...,2]*330)
def pelo_punta(p):
    d=pelo_base(p,.0065,1.650,1.755,1.702)
    for i in range(40):
        a_=i*2.4;r=.078*np.sqrt((i+.5)/40);x,z=r*np.cos(a_),r*1.2*np.sin(a_)-.012;y=1.722+.088*np.sqrt(max(0,1-(x/.088)**2-((z+.012)/.110)**2));a=V(x,y-.006,z);b=a+V(x*.30,.032,z*.22+.008);d=u(d,cono(p,a,b,.0150,.0045),.008)
    return d
# ---------- Dybala, Nico Paz y Messi: cabezas medidas sobre las fotos ----------
def cara_med(p,D,mand,ment,pom,nar,punta,ala,lab,ore,cue,ojo=.0325):
    e=esp(p);p=baja(p,MOLDE,D);q=esp(p);(mx,my,mr),(cx,cz),(px,py,pr)=mand,ment,pom
    d=junta([ell(q,(0,1.720,-.014),(.0750,.086,.099)),(ell(q,(0,1.652,.026),(.0515,.086,.066)),.05),(ell(q,(px-.006,py-.001,.043),(pr-.001,.023,.026)),.040),(ell(q,(mx,my,.018),(mr,.026,.034)),.038),(ell(q,(mx*.90,1.650,-.008),(.0175,.034,.042)),.030),(ell(q,(0,1.581,cz),(cx,.0188,.020)),.034),
      (cono(q,(.046,1.7070,.0745),(.010,1.7030,.0885),.0080,.0085),.024)],.045)
    d=resta(d,ell(q,(ojo-.001,1.688,.109),(.0215,.0142,.027)),.018);nz,nr=nar
    d=u(d,cono(q,(0,1.702,.086),(0,1.6640,nz),nr,nr+.0018),.012);d=u(d,ell(q,(0,1.6630,nz-.003),(punta,.0082,.0095)),.008);d=u(d,ell(q,(ala,1.6610,.0975),(.0070,.0070,.0100)),.008);d=resta(d,ell(q,(ala*.58,1.6545,.104),(.0038,.003,.006)),.004)
    d=u(d,ell(q,(0,1.6356,.0888),(.0240,.0052*lab,.0100)),.007);d=u(d,ell(q,(0,1.6250,.0873),(.0200,.0062*lab,.0108)),.007)
    if lab<1.15:d=resta(d,cono(q,(0,1.6305,.1012),(.022,1.6315,.090),.0011,.0010),.004)
    d=u(d,ell(q,(ojo,1.6880,.0705),(.0176,.0170,.0166)),.002);ox,oy,oa,oh=ore
    o=ell(e,(ox,oy,-.013),(oa,oh,.0170));o=resta(o,ell(e,(ox+.0090,oy+.004,-.009),(oa*.69,oh*.61,.0092)),.005);d=u(d,o,.007);return u(d,cono(q,(0,1.44,-.022),(0,1.60,-.008),cue,cue-.006),.03)
def cabeza_dybala(p):return cara_med(p,[1.540,1.556,1.600,1.623,1.638,1.652,1.683,1.700],(.0335,1.617,.0150),(.0165,.0745),(.049,1.670,.021),(.1150,.0066),.0092,.0120,1.0,(.0815,1.6770,.0105,.0290),.053)
def cabeza_nico(p):return cara_med(p,[1.540,1.556,1.602,1.626,1.641,1.655,1.683,1.700],(.0385,1.613,.0165),(.0235,.0735),(.049,1.666,.021),(.1130,.0064),.0100,.0122,1.2,(.0850,1.6720,.0125,.0290),.060)
def cabeza_leo(p):return cara_med(p,[1.540,1.556,1.611,1.632,1.643,1.656,1.683,1.700],(.0325,1.618,.0155),(.0165,.0730),(.050,1.667,.021),(.1180,.0074),.0108,.0130,.9,(.0825,1.6690,.0115,.0285),.054)
def sup(x,z,k=1.):   # altura del cráneo para (x,z), agrandado k
    return 1.720+.0885*k*np.sqrt(np.maximum(.0,1-(x/(.0785*k))**2-((z+.014)/(.1015*k))**2))
def pelo_dybala(p):   # largo, raya al medio, peinado hacia los costados y atrás; tapa el borde de arriba de las orejas
    d=pelo_base(p,.0042,1.632,1.778,1.700)
    def tira(z0,s,fin,dz,k,r):
        nonlocal d;P=[];x0=.005+s*.0015;a1=np.arccos(np.clip((fin-1.722)/.0935,-1,1))
        for t in np.linspace(0,1,9):
            a=.05+(a1-.05)*t**.92;z=z0+dz*t;w=np.sqrt(max(.03,1-((z+.014)/.112)**2));Y=1.722+.0935*np.cos(a);ap=np.exp(-((Y-(1.715+.60*z))/.011)**2)*(z>-.012);ex=1+(k*np.sin(np.pi*min(1,t*1.02))**.8+.050*t)*(1-.80*ap);P.append(V(x0*(1-t)+s*.0800*w*ex*np.sin(a)**.92,1.722+.0935*(w**.55)*ex*np.cos(a),z+.0015*np.sin(t*9+z0*90)))
        d=mechon(d,p,P,[r*.75]+[r]*5+[r*.9,r*.7,.0016],.0012)
    for i in range(430):
        s=1 if i%2 else -1;z0=-.098+.168*rng.random();f=(z0+.098)/.168
        tira(z0,s,(1.706+.014*rng.random() if f>.35 else 1.668+.030*rng.random()),-.012-.050*f*rng.random()**.7-.012*f,.100+.060*rng.random(),.0030+.0020*rng.random())
    for i in range(70):   # frente: nace en la línea del pelo y se va hacia la sien por debajo de la vincha
        s=1 if i%2 else -1;t0=rng.random();P=[]
        for t in np.linspace(0,1,7):x=s*(.004+.030*t0*(1-t)+.0790*t);x=np.clip(x,-.0800,.0800);y=1.784-.014*t0-.072*t**1.9;r=np.sqrt(max(.02,1-((y-1.72)/.0935)**2));z=-.014+.1060*np.sqrt(max(.02,r*r-(x/.0850)**2));P.append(V(x+s*.004*t,y,z-.004*t))
        d=mechon(d,p,P,[.0032,.0040,.0042,.0042,.0038,.0030,.0013],.0012)
    for i in range(16):   # pelitos parados en la coronilla
        a=rng.normal(0,.5);x,z=.012*rng.normal(),-.02+.02*rng.normal();y=sup(x,z,1.05);d=mechon(d,p,[V(x,y,z),V(x+.010*a,y+.010,z-.002),V(x+.026*a,y+.014+.006*rng.random(),z-.006)],[.0026,.0019,.0010],.0008)
    return d
def vincha(p):
    x,y,z=p[...,0],p[...,1],p[...,2];c=ell(p,(0,1.720,-.014),(.0925,.1015,.1115));a=np.maximum(c,-(c+.0075));m=1.7150+.60*z-.0*x;d=inter(a,np.abs(y-m)*.86-.0062,.002);return np.maximum(d,-.006-z)
def pelo_nico(p):   # castaño, mojado y ondulado, hacia atrás con raya apenas marcada; rulos sueltos en la frente y puntas detrás de las orejas
    d=pelo_base(p,.0040,1.640,1.770,1.698)
    def onda(P,r,k=.0011):
        nonlocal d;n=len(P);d=mechon(d,p,P,[r*.8]+[r]*(n-3)+[r*.65,.0012],k)
    def hebra(an,y0,y1,g,k,am,fr,r,n=9):
        fa=rng.random()*6;P=[]
        for t in np.linspace(0,1,n):P.append(pt(an+g*t+am*np.sin(fa+t*fr)*t,y0+(y1-y0)*t**1.1+.003*np.sin(fa*2+t*fr),k*(1+.05*np.sin(np.pi*t))+.022*np.sin(fa+t*fr)*t))
        onda(P,r)
    def borde(x):return 1.766-.006*np.exp(-((x-.004)/.014)**2)-.008*ss(abs(x),.030,.058)-.040*ss(abs(x),.056,.080)+.003*np.sin(x*260)
    for i in range(420):   # cortina ondulada: sale de la raya, sube un poco y cae al costado y atrás
        s=1 if rng.random()>.48 else -1;z0=-.095+.178*rng.random();f=ss(z0,-.03,.06);k=.055+.060*rng.random();fa=rng.random()*6;w0=7+6*rng.random();A=.005+.006*rng.random();y1=(1.722+.030*rng.random() if f>.6 else 1.700+.028*rng.random() if f>.1 else 1.655+.040*rng.random());y1=max(y1,1.700);a1=np.arccos((y1-1.722)/.0935) if rng.random()>.35 else rng.uniform(.5,1.1);dz=-.010-.040*f*rng.random();P=[]
        for t in np.linspace(0,1,10):
            a=.04+(a1-.04)*t;z=z0+dz*t+A*np.sin(fa+w0*t);w=np.sqrt(max(.03,1-((z+.014)/.110)**2));ex=1+k*np.sin(np.pi*min(1,.10+t*.92))**.7;x=.004+s*.0800*w*ex*np.sin(a)+A*.5*np.cos(fa+w0*t);y=1.722+.0935*(w**.55)*ex*np.cos(a)+A*.5*np.sin(fa*2+w0*t)
            if z>.030:y=max(y,borde(x))
            P.append(V(x,y,z))
        onda(P,.0024+.0018*rng.random())
    for i in range(150):
        an=rng.uniform(.15,2.99) if rng.random()<.6 else rng.random()*2*np.pi;y0=1.772+.030*rng.random();fa=rng.random()*6;s=1 if np.cos(an)>0 else -1;R_=.006+.007*rng.random();v=5+4*rng.random();P=[]
        for t in np.linspace(0,1,9):a=an-s*.55*t*max(0,np.sin(an));y=y0-.030*t*(1-.6*max(0,np.sin(an)))+R_*.5*np.sin(fa+v*t);q=pt(a+R_*9*np.cos(fa+v*t)*.5,y,1.085+.035*np.sin(np.pi*t));P.append(V(q[0],max(q[1],borde(q[0])+.002) if q[2]>.03 else q[1],q[2]))
        onda(P,.0024+.0014*rng.random())
    def fr(x,y,k=1.045):r=max(.02,1-((y-1.72)/.0885)**2-(x/.0785)**2);return V(x,y,-.014+.1015*k*np.sqrt(r)+.0006)
    for pts in ([(-.050,1.772),(-.058,1.756),(-.060,1.738),(-.054,1.722),(-.043,1.713),(-.036,1.712)],[(-.038,1.776),(-.050,1.762),(-.055,1.745),(-.050,1.728),(-.041,1.718)],[(-.008,1.776),(-.021,1.765),(-.026,1.750),(-.020,1.736),(-.006,1.730),(.006,1.735),(.011,1.742)],[(.012,1.778),(.004,1.768),(-.010,1.763),(-.019,1.757)],[(.034,1.776),(.047,1.765),(.050,1.750),(.046,1.738)],[(.046,1.772),(.058,1.757),(.064,1.738),(.0655,1.716),(.060,1.700)],[(.030,1.776),(.022,1.765),(.025,1.752),(.034,1.747)],[(-.060,1.764),(-.067,1.745),(-.070,1.725),(-.068,1.708)],[(.056,1.766),(.068,1.745),(.0715,1.722),(.070,1.702)],[(-.030,1.776),(-.041,1.768),(-.047,1.755),(-.046,1.742),(-.040,1.734)],[(.020,1.778),(.033,1.771),(.041,1.758),(.041,1.744),(.035,1.736)],[(.052,1.770),(.061,1.752),(.060,1.733),(.053,1.722),(.046,1.720)],[(-.016,1.778),(-.030,1.772),(-.037,1.760)]):
        q=np.array(pts,float);u_=np.linspace(0,1,len(q));tt=np.linspace(0,1,16);X,Y=(PI(u_,q[:,j])(tt) for j in(0,1));d=mechon(d,p,[fr(x,y) for x,y in zip(X,Y)],list(np.linspace(.0034,.0011,16)),.0008)
    for s in(-1,1):   # puntas que asoman por la nuca
        for i in range(12):
            z=-.050+.022*rng.random();y=1.672-.010*rng.random();l=.022+.024*rng.random();d=mechon(d,p,[V(s*.064,y,z),V(s*.071,y-l*.5,z+.002),V(s*(.072+.004*rng.random()),y-l*.9,z+.004),V(s*(.080+.008*rng.random()),y-l,z+.006)],[.0052,.0044,.0030,.0011],.0012)
    return d
def pelo_leo(p):   # corto: costados parejos, arriba parado en puntas finas, frente alta
    x,y,z=p[...,0],p[...,1],p[...,2];b=pelo_base(p,.0048,1.640,1.776,1.694);ax=np.abs(x)
    t=junta([ell(p,(.0,1.757,.034),(.0610,.048,.050)),(ell(p,(0,1.754,-.018),(.0770,.054,.073)),.02),(ell(p,(0,1.744,-.066),(.063,.051,.043)),.02)],.02);d=u(b,inter(t,np.where(z>.0,1.7660-.014*ss(ax,.046,.074)-y,1.740-.22*np.maximum(0,-z)-y),.005),.006)
    for i in range(900):
        an=rng.random()*2*np.pi;r=np.sqrt(rng.random())*.97;X=.0700*r*np.cos(an);Z=-.014+.097*r*np.sin(an);h=np.sqrt(max(0,1-(X/.0775)**2-((Z+.014)/.103)**2));Y=1.755+.0530*h;n=V(.55*X/.0775,.75+h,.45*(Z+.014)/.103);n/=np.linalg.norm(n)
        a=V(X,Y-.004,Z);L=.0065+.0065*rng.random()*(.6+.6*(Z>.0));dv=n+rng.normal(0,.20,3)+V(0,0,.12);m=a+dv*L*.6;e=a+(dv+rng.normal(0,.16,3))*L*1.15;d=mechon(d,p,[a,m,e],[.0036,.0026,.0009],.0008)
    for i in range(70):   # borde de la frente, dentado
        X=-.060+.120*(i+rng.random())/70;yb=1.7665-.013*ss(abs(X),.046,.074);Z=-.014+.1020*np.sqrt(max(0,1-(X/.0795)**2-((yb-1.72)/.0890)**2));l=.0025+.0035*rng.random();d=mechon(d,p,[V(X,yb+.006,Z-.001),V(X,yb,Z+.0022),V(X+rng.normal(0,.0012),yb-l,Z+.0022)],[.0030,.0024,.0010],.0008)
    return d
# ---------- ropa ----------
def solapa(p):   # cuello polo con dos puntas
    q=esp(p);x,y,z=q[...,0],q[...,1],q[...,2]
    d=junta([ell(q,(0,1.295,-.006),(.178,.185,.130)),(ell(q,(.080,1.335,.074),(.086,.064,.040)),.05),(cono(q,(0,1.495,-.03),(.165,1.435,-.018),.054,.052),.05),(cono(q,(0,1.44,-.004),(0,1.535,.004),.092,.068),.03)],.06)-.0075
    L=[(.004,1.404),(.074,1.372),(.106,1.452),(.112,1.60)];f=np.full(x.shape,-1.)
    for (a,b),(c,e) in zip(L,L[1:]):
        n=V(e-b,-(c-a));n/=np.linalg.norm(n);f=np.maximum(f,(x-a)*n[0]+(y-b)*n[1])
    f=np.where(z>-.01,f,np.maximum(f,1.462-y));d=inter(d,f,.004);d=inter(d,y-1.530,.004);d=resta(d,np.where(z>.0,(1.418+2.0*x-y)*.447,.05),.004)
    d=resta(d,cono(q,(0,1.44,.0),(0,1.62,.010),.066,.076),.005);return resta(d,ell(q,(0,1.462,.085),(.034,.046,.06)),.005)
def arruga(p,s=1):
    x,y,z=p[...,0],p[...,1],p[...,2];w=np.sin(72*(y+.42*np.abs(x))+9*z+1.7*np.sin(21*x+5*z))+.6*np.sin(47*(y-.55*np.abs(x))-14*z+2*np.sin(17*y));return .0026*s*w
def camiseta(p):
    q=esp(p);d=junta([ell(q,(0,1.295,-.006),(.178,.185,.130)),(ell(q,(0,1.08,.002),(.156,.20,.114)),.09),(ell(q,(0,.92,-.002),(.182,.13,.146)),.08),(ell(q,(.080,1.335,.074),(.086,.064,.040)),.05),(cono(q,(0,1.495,-.03),(.165,1.435,-.018),.054,.052),.05)],.06)
    s=(q-H)@DIR;m=u(ell(q,H,(.078,.082,.076)),cono(q,H,H+DIR*.24,.066,.076),.05);m=inter(m,s-.205,.006);d=u(d,m,.045)
    d=d+arruga(p)*(.35+.9*ss(1.22-p[...,1],-.05,.2)+.7*ss(s,.04,.12)*(q[...,0]>.17));d=inter(d,.875-p[...,1]+.008*np.sin(q[...,0]*30),.006)
    c=resta(d,cono(q,(0,1.46,.0),(0,1.62,.012),.070,.090),.006);return resta(c,ell(q,(0,1.462,.085),(.036,.040,.05)),.006)
def pantalon(p):
    q=esp(p);d=ell(q,(0,.93,-.006),(.166,.13,.126));t=cono(q,(.092,.90,-.004),(.112,.60,.002),.105,.103,(1,1,1.06));d=u(d,t,.05)+arruga(p[...,[0,1,2]]*V(1,1,1.2),.95)
    d=d+.030*ss(p[...,1],.87,.92);d=inter(d,.625-p[...,1]+.006*np.sin(q[...,0]*40),.006);return inter(d,p[...,1]-1.0,.006)
def media(p):
    q=esp(p);d=pierna(p)-.0055;d=inter(inter(d,p[...,1]-.452,.006),.085-p[...,1],.004);b=pierna(p)-.0105;b=inter(inter(b,p[...,1]-.456,.006),.425-p[...,1],.006);return u(d,b,.004)-.0007*np.sin(np.arctan2(q[...,2]+.01,q[...,0]-.102)*26)
def botin(p):
    q=esp(p);d=junta([ell(q,(.100,.050,-.052),(.036,.050,.042)),(cono(q,(.101,.052,-.03),(.110,.034,.105),.041,.030,(1,1,1)),.03),(ell(q,(.112,.030,.128),(.041,.026,.046)),.03),(cono(q,(.100,.07,-.02),(.100,.118,-.020),.041,.040),.02)],.03);d=inter(d,.014-p[...,1],.006)
    for x,z in((.080,.13),(.140,.12),(.075,.075),(.142,.068),(.083,-.075),(.120,-.075)):d=u(d,inter(cono(q,(x,.02,z),(x,.0,z),.0095,.0065),-p[...,1],.002),.003)
    return d
def cuerpo(p):
    d=junta([torso(p),(brazo(p),.035),(pierna(p),.045)],.04);return d
# ---------- pesos ----------
B=['pelvis','cintura','pecho','cuello','cabeza','brazoL','anteL','manoL','brazoR','anteR','manoR','musloL','piernaL','pieL','musloR','piernaR','pieR']
def pesos(p,pieza):
    n=len(p);W=np.zeros((n,17));q=esp(p);y=p[:,1];izq=p[:,0]>0
    if pieza.startswith(('cabeza','pelo','vincha')):
        k=ss(y,1.50,1.585) if pieza.startswith('cabeza') else np.ones(n);W[:,4]=k;W[:,3]=1-k;return W
    a=1/(1+np.exp(-(torso(p)-brazo(p))/.010)) if pieza in('cuerpo','camiseta','solapa') else np.zeros(n);s=(q-H)@DIR;a=np.where(q[:,0]>.10,a,0)*ss(s,-.055,.045);a=np.maximum(a,ss(s,.09,.13)*(q[:,0]>.20)*(y>.75)) if pieza in('cuerpo','camiseta','solapa') else a
    l=ss(-y,-.99,-.86) if pieza!='camiseta' else ss(-y,-.98,-.80)*.55
    t=1-a;e1,e2=ss(s,.285-.045,.285+.045),ss(s,.54-.022,.54+.022);r1,r2=ss(-y,-.565,-.455),ss(-y,-.125,-.075);x=ss(p[:,0],-.025,.025)
    if pieza=='botin':r1=np.ones(n);r2=np.ones(n);l=np.ones(n)
    c1,c2,c3=ss(y,1.00,1.11),ss(y,1.13,1.25),ss(y,1.465,1.53);T=t*(1-l)
    W[:,0]=T*(1-c1);W[:,1]=T*c1*(1-c2);W[:,2]=T*c2*(1-c3);W[:,3]=T*c3
    for lado,o,m in((5,11,1),(8,14,0)):
        f=(izq==bool(m));W[:,lado]=a*(1-e1)*f;W[:,lado+1]=a*e1*(1-e2)*f;W[:,lado+2]=a*e1*e2*f;g=t*l*(x if m else 1-x);W[:,o]=g*(1-r1);W[:,o+1]=g*r1*(1-r2);W[:,o+2]=g*r1*r2
    return W
PIEZAS={'cabeza_dybala':(cabeza_dybala,(-.105,.105,1.47,1.825,-.135,.135),.0024),'cabeza_nico':(cabeza_nico,(-.105,.105,1.47,1.825,-.135,.135),.0024),'cabeza_leo':(cabeza_leo,(-.105,.105,1.47,1.825,-.135,.135),.0024),'pelo_dybala':(pelo_dybala,(-.122,.122,1.60,1.870,-.165,.132),.0017),'pelo_nico':(pelo_nico,(-.122,.122,1.60,1.870,-.165,.132),.0017),'pelo_leo':(pelo_leo,(-.115,.115,1.61,1.870,-.16,.130),.0017),'vincha':(vincha,(-.105,.105,1.69,1.82,-.01,.115),.0017),'solapa':(solapa,(-.13,.13,1.35,1.55,-.13,.16),.0030),'cabeza_garna':(cabeza_garna,(-.105,.105,1.47,1.825,-.135,.135),.0024),'pelo_garna':(pelo_garna,(-.122,.122,1.62,1.865,-.165,.132),.0017),'cabeza_cris':(cabeza_cris,(-.105,.105,1.47,1.825,-.135,.135),.0024),'pelo_cris':(pelo_cris,(-.115,.115,1.62,1.86,-.16,.130),.0017),'cuerpo':(cuerpo,(-.70,.70,.05,1.60,-.17,.17),.0072),'cabeza':(cabeza,(-.105,.105,1.47,1.825,-.135,.135),.0024),'cabeza_messi':(cabeza_messi,(-.105,.105,1.47,1.825,-.135,.135),.0024),'cabeza_nino':(cabeza_nino,(-.105,.105,1.47,1.825,-.135,.135),.0026),'pelo_nino':(pelo_nino,(-.12,.125,1.60,1.86,-.15,.125),.0032),'camiseta':(camiseta,(-.46,.46,.85,1.58,-.19,.19),.0070),'pantalon':(pantalon,(-.26,.26,.59,1.05,-.17,.17),.0070),
 'media':(media,(-.18,.18,.07,.48,-.11,.10),.0056),'botin':(botin,(-.18,.18,-.01,.17,-.115,.19),.0048),'pelo_messi':(pelo_messi,(-.115,.125,1.62,1.87,-.16,.125),.0023),'pelo_corto':(pelo_corto,(-.10,.10,1.62,1.835,-.13,.10),.0036),'pelo_rulos':(pelo_rulos,(-.11,.11,1.62,1.845,-.14,.11),.0032),'pelo_punta':(pelo_punta,(-.12,.12,1.62,1.88,-.15,.13),.0034)}
def hacer(a):
    n,out=a;f,(x0,x1,y0,y1,z0,z1),h=PIEZAS[n];ax=[np.arange(l,r+h,h) for l,r in((x0,x1),(y0,y1),(z0,z1))];p=np.stack(np.meshgrid(*ax,indexing='ij'),-1);global rng;rng=np.random.default_rng(4);d=f(p)
    v,t,_,_=marching_cubes(d,0,spacing=(h,)*3);v=v+V(x0,y0,z0);e=.0022
    def grad(v):
        global rng;o=[]
        for i in range(3):
            q=v.copy();q[:,i]+=e;rng=np.random.default_rng(4);A=f(q);q[:,i]-=2*e;rng=np.random.default_rng(4);o.append(A-f(q))
        g=np.stack(o,-1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    if n.startswith('pelo'):
        from scipy.ndimage import map_coordinates
        N=np.stack([map_coordinates(g,((v-V(x0,y0,z0))/h).T,order=1) for g in np.gradient(d,h)],-1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    else:N=grad(v)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];fn=np.cross(b-a,c-a)
    if (fn*N[t[:,0]]).sum()<0:t=t[:,::-1]
    if n=='cuerpo': # lo que tapa la ropa no se dibuja
        y=v[:,1];q=esp(v);s=(q-H)@DIR;ta=((y>.68)&(y<1.40)&(q[:,0]<.21))|((v[:,2]<-.045)&(y>1.2)&(y<1.488)&(q[:,0]<.21))|((q[:,0]>.12)&(s<.15)&(y>1.2)&(y<1.46))|((y<.40)&(q[:,0]<.3));t=t[~ta[t].all(1)]
        us,inv=np.unique(t,return_inverse=True);v,N,t=v[us],N[us],inv.reshape(-1,3)
    W=pesos(v,n);i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True)
    with open(f'{out}/{n}.bin','wb') as o:
        for z in(v.astype('<f4'),N.astype('<f4'),w.astype('<f4'),t.astype('<u4'),i.astype('u1')):o.write(z.tobytes())
    return n,len(v),len(t)
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True)
    sel=sys.argv[2:] or list(PIEZAS);viejo=json.load(open(out+'/indice.json'))['piezas'] if sys.argv[2:] else {}   # se pueden rehacer solo algunas piezas
    with ProcessPoolExecutor(4) as ex:r=list(ex.map(hacer,[(n,out) for n in sel]))
    r=[(n,*ab) for n,ab in viejo.items() if n not in sel]+r
    J=dict(pelvis=[0,.97,0],cintura=[0,1.07,0],pecho=[0,1.20,0],cuello=[0,1.485,-.015],cabeza=[0,1.565,0])
    for l,k in(('L',1),('R',-1)):
        for n,q in(('brazo',H),('ante',C),('mano',M),('muslo',(.092,.92,0)),('pierna',(.102,.51,.004)),('pie',(.100,.095,-.018))):J[n+l]=[k*q[0],q[1],q[2]]
    json.dump(dict(piezas={n:[a,b] for n,a,b in r},huesos=B,pos=J),open(out+'/indice.json','w'));print(r)
