// Dirección: a cada escena le da planos propios (cortes, acercamientos, seguimientos), temblor en los golpes y una transición de entrada.
const DIR={on:0};window.TRANS=[];
const PRIM=(x,y,s,z,f=1)=>[x,y-250*s+110/z,z,0,f];               // primer plano de la cara de un personaje dibujado con J(x,y,s)
const G_=[540,960,1.02];
{const zm0=zm,bg0=bg,tag0=tag,gol0=golT,J0=J;
 zm=(a,b,u,d,x,y)=>{if(DIR.on)DIR.zm=()=>zm0(a,b,u,d,x,y);zm0(a,b,u,d,x,y)};
 // el fondo se mueve menos que los personajes, y se desenfoca en los primeros planos
 bg=(n,fn,b=0)=>{if(!DIR.on)return bg0(n,fn,b);const C=DIR.C,f=C.f>.5&&b<7;esc(()=>{g.setTransform(1,0,0,1,0,0);camD(C,DIR.k);DIR.zm&&DIR.zm();bg0(f?n+'~':n,fn,f?7:b);if(f)bg0(n+'~',fn,7)});ambiente(DIR.amb)};
 tag=(...a)=>DIR.on?esc(()=>{g.setTransform(1,0,0,1,0,0);tag0(...a)}):tag0(...a);
 golT=(...a)=>DIR.on?esc(()=>{const s=DIR.S;g.setTransform(1,0,0,1,s.sx,s.sy);gol0(...a)}):gol0(...a);
 // vida: rebote al entrar en escena, respiración y peso que cambia de lado
 J=(x,y,s,ropa,cara,o={},pose={},q={})=>{if(!DIR.on||q.fijo)return J0(x,y,s,ropa,cara,o,pose,q);const v=DIR.u,e=.085*Math.exp(-6.5*v)*Math.cos(v*20)+.007*Math.sin(tt*2.7+x*.02),A=Array.isArray(s)?s:[s,s],w=Math.sin(tt*1.55+x*.013);
  J0(x,y+e*Math.abs(A[1])*236,[A[0]*(1+e*.55),A[1]*(1-e)],ropa,cara,{...o,yaw:(o.yaw||0)+w*.035},{...pose,tor:(pose.tor||0)+w*.014,rol:(pose.rol||0)+Math.sin(tt*1.55+x*.013-.7)*.03},q)};}
const camD=(C,k=1)=>{const s=1+(C.z-1)*k;g.translate(540+(C.sx||0)*(.5+k*.5),960+(C.sy||0)*(.5+k*.5));g.rotate((C.r||0)*k);g.scale(s,s);const hx=Math.max(0,540-540/s-10),hy=Math.max(0,960-960/s-10);g.translate(-(540+cl2((C.x-540)*k,hx)),-(960+cl2((C.y-960)*k,hy)))};
const cl2=(v,m)=>Math.max(-m,Math.min(m,v));
function ambiente(a){if(!a)return;const T={oro:[[0,'#ffb070'],[.6,'#ffd8a8'],[1,'#ffe8c8']],azul:[[0,'#6a80d0'],[1,'#a8b8f0']],rosa:[[0,'#d880b8'],[.6,'#ffb898'],[1,'#ffe0d0']],lluvia:[[0,'#7088b0'],[1,'#a0b4c8']],rojo:[[0,'#d06060'],[1,'#ffb0a0']]}[a];if(!T)return;esc(()=>{g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.fillStyle=lin(0,0,0,H,...T);g.fillRect(0,0,W,H)})}
function frenteD(fr,t,C){if(!fr)return;esc(()=>{g.setTransform(1,0,0,1,0,0);if(fr=='pasto')pastoF({...C,z:1.05+(C.z-1)*.6});
 else if(fr=='gente'){g.filter='blur(7px)';for(let i=0;i<5;i++){const x=-40+i*290,y=1850-Math.abs(Math.sin(t*6+i*1.9))*60;shape(`M${x-60} ${y+80} L${x-96} ${y-120}M${x+60} ${y+80} L${x+96} ${y-120}`,0,44,'#0b1026');shape(circ(x,y,62),'#0b1026');shape(box(x-110,y+56,220,400,60),'#0b1026')}}
 else if(fr=='bokeh'){g.globalCompositeOperation='screen';for(let i=0;i<9;i++){const x=(rnd(i)*1300+t*(14+rnd(i+2)*22))%1300-110,y=rnd(i+5)*H+Math.sin(t*.7+i)*50;g.fillStyle=`rgba(255,${200+rnd(i)*50|0},${140+rnd(i+1)*90|0},${.10+.07*Math.sin(t*1.4+i)})`;g.fill(circ(x,y,40+rnd(i+7)*70))}}
 else if(fr=='papel'){g.filter='blur(5px)';for(let i=0;i<8;i++){const y=((rnd(i)*2300+t*(620+rnd(i+4)*400))%2300)-150;at(rnd(i+9)*W+Math.sin(t*2+i)*80,y,1,t*4+i,()=>{g.scale(1,.35+.65*Math.abs(Math.sin(t*5+i)));shape(box(-34,-50,68,100,6),(DIR.pap||['#ffd35a','#fff','#74bdea'])[i%3])})}}})}
/* Transiciones. q: 0 = lejos del corte, 1 = justo en el corte. lado: -1 sale, 1 entra */
const barV=(k,dir=1)=>{if(k<=.02)return;const c=layer('bar',()=>g.drawImage(cv,0,0)),n=30,w=900*k;esc(()=>{g.setTransform(1,0,0,1,0,0);for(let i=0;i<n;i++){g.globalAlpha=1/(i+1);const y=dir*(i/n-.5)*w;g.drawImage(c,0,y);g.drawImage(c,0,y+(y>0?-H:H))}})};
const TR={b:.16,v:.16,p:.24,i:.26,z:.15,f:.12,c:0};
function transicion(tp,q,lado,i,t){if(q<=0||!tp||tp=='c')return;g.setTransform(1,0,0,1,0,0);
 if(tp=='b')barrido(ease(q),i%2?1:-1);else if(tp=='v')barV(ease(q),i%2?1:-1);
 else if(tp=='p'){const k=lado<0?q/2:1-q/2,d=i%2?1:-1;balon(540+d*mix(-1900,1900,k),960-Math.sin(k*3.14)*40,1260,0,d*k*5)}
 else if(tp=='i'){const r=1180*(1-ease(q)),p=new Path2D;p.rect(-50,-50,W+100,H+100);p.addPath(circ(540,900,Math.max(1,r)));g.fillStyle='#0b0d22';g.fill(p,'evenodd');if(r>3)shape(circ(540,900,r),0,16,DIR.oro||'#ffd23f')}
 else if(tp=='z'){const c=layer('bar',()=>g.drawImage(cv,0,0)),e=ease(q);for(let j=0;j<9;j++){const s=1+e*(lado<0?1:.5)*(.35+j*.07);g.globalAlpha=1/(j+1);g.drawImage(c,540-540*s,960-960*s,W*s,H*s)}g.globalAlpha=1;flashB(e*.35)}
 else if(tp=='f')flashB(q*(lado>0?.85:.35),'255,248,225')}
/* L[i] corresponde a la escena desde+i: {e:transición, c:[[segundo, x,y,z,r,f, duración], ...], s:[[segundo, fuerza]...], amb, fr, k} */
// los cortes caen justo en el comienzo de la palabra
const justo=o=>{const p=PAL.find(p=>p[0]>=o-.02);return A(p&&p[0]-o<=.25?p[0]:o)};
function DIRIGE(desde,L){L.forEach((q,j)=>{const z=Z[desde+j],n=Z[desde+j+1];if(!z||!q)return;const f=z[1],K=(q.c||[[0,G_]]).map(([o,c,d=.01])=>[justo(o),{x:c[0],y:c[1],z:Math.max(1.02,c[2]),r:c[3]||0,f:c[4]||0},d,0]);if(q.e&&q.e!='c')TRANS.push([z[0],q.e]);const sig=L[j+1];
 z[1]=(t,u,d)=>{const C=clave(t,K),u0=K.findLast(k=>k[0]<=t)?.[0]??z[0],S=golpeC(t,...(q.s||[]).map(([o,m])=>[A(o),m]));C.z*=1+Math.min(.07,.02*(t-u0));C.x+=5*Math.sin(t*1.3);C.y+=6*Math.sin(t*1.7+1);C.r+=.0035*Math.sin(t*.9);if(Math.abs(C.r)>.006)C.z=Math.max(C.z,1.02+Math.abs(C.r)*1.75);C.sx=S.sx;C.sy=S.sy;if(Math.hypot(S.sx,S.sy)>2)C.z=Math.max(C.z,1.05);
  Object.assign(DIR,{on:1,C,S,u,zm:0,k:q.k??.72,amb:q.amb});esc(()=>{camD(C);f(t,u,d)});frenteD(q.fr,t,C);DIR.on=0;
  const h=TR[q.e]||0,h2=sig?TR[sig.e]||0:0;if(h)transicion(q.e,1-(t-z[0])/h,1,desde+j,t);if(h2&&n)transicion(sig.e,1-(n[0]-t)/h2,-1,desde+j+1,t)}})}
/* Estatua dorada para comparar */
const estatua=(x,y,s,id=2)=>{const M=g.getTransform(),q=layer('est',()=>{g.setTransform(M);J(x,y,s,kBAR(),extra(id),{},{fi:[-.8,.7],fd:[2.6,2.9],tmd:'puno',tmi:'puno',pi:[-66,232],pd:[66,232]},{fijo:1});g.globalCompositeOperation='source-in';g.fillStyle=lin(x-130*s,0,x+130*s,0,[0,'#9a6218'],[.35,'#ffe58c'],[.6,'#eeb038'],[1,'#8a5312']);g.fillRect(x-400,y-900,800,1500)});esc(()=>{g.setTransform(1,0,0,1,0,0);g.drawImage(q,0,0)})};
