// Estilo 2D plano: brazos y piernas de un solo trazo curvo, sombra recortada (sin degradados) y mangas unidas al torso.
// Se carga después de heroe.js y reemplaza cuerpo, manoC y luz.
window.PLANO=1;
const SOMB='rgba(44,10,62,.24)';
// sombra dura de dibujo animado: lo que queda fuera de la figura corrida hacia la luz
const cel=(p,dx=-7,dy=-6,c=SOMB)=>inside(p,()=>{const q=new Path2D;q.rect(-900,-900,1800,1800);q.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));g.fillStyle=c;g.fill(q,'evenodd')});
/* Miembro continuo: hombro-codo-muñeca con la articulación redondeada. w: [[u,ancho]...] */
function miembro(S0,C,T,red=.5){const a=mas(C,[S0[0]-C[0],S0[1]-C[1]],red),b=mas(C,[T[0]-C[0],T[1]-C[1]],red),L=[],n=9;for(let i=0;i<n;i++)L.push([mix(S0[0],a[0],i/n),mix(S0[1],a[1],i/n)]);for(let i=0;i<=n+3;i++){const k=i/(n+3),m=1-k;L.push([m*m*a[0]+2*m*k*C[0]+k*k*b[0],m*m*a[1]+2*m*k*C[1]+k*k*b[1]])}for(let i=1;i<=n;i++)L.push([mix(b[0],T[0],i/n),mix(b[1],T[1],i/n)]);
  let d=[0];for(let i=1;i<L.length;i++)d.push(d[i-1]+dist(L[i],L[i-1]));const D=d.at(-1)||1;return{L,u:d.map(x=>x/D),an:Math.atan2(T[1]-b[1],T[0]-b[0])}}
const ancho=(W_,u)=>{for(let i=1;i<W_.length;i++)if(u<=W_[i][0]){const[a,x]=W_[i-1],[b,y]=W_[i];return mix(x,y,ease((u-a)/(b-a)))}return W_.at(-1)[1]};
function trazo(m,W_,u0=0,u1=1,ex=0,o={}){const A=[],B=[],I=[];m.L.forEach((p,i)=>{if(m.u[i]>=u0-1e-6&&m.u[i]<=u1+1e-6)I.push([p,m.u[i],i])});const pt=u=>{let i=m.u.findIndex(x=>x>=u);if(i<1)i=1;const k=(u-m.u[i-1])/((m.u[i]-m.u[i-1])||1);return[[mix(m.L[i-1][0],m.L[i][0],k),mix(m.L[i-1][1],m.L[i][1],k)],u,i]};if(u1<1)I.push(pt(u1));if(u0>0)I.unshift(pt(u0));
  I.forEach(([p,u,i])=>{const q=m.L[Math.min(m.L.length-1,i+1)],r=m.L[Math.max(0,i-1)],h=Math.hypot(q[0]-r[0],q[1]-r[1])||1,n=[-(q[1]-r[1])/h,(q[0]-r[0])/h],w=ancho(W_,u)+ex+(o.vuelo||0)*((u-u0)/(u1-u0));A.push(mas(p,n,w));B.push(mas(p,n,-w))});
  const p=new Path2D,cap=(c,x,y,f)=>{if(!f){p.lineTo(...y);return}const r=dist(x,y)/2,a=Math.atan2(x[1]-c[1],x[0]-c[0]);p.arc(c[0],c[1],r,a,a-Math.PI,true)};
  A.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));cap(I.at(-1)[0],A.at(-1),B.at(-1),o.fin??1);for(let i=B.length-2;i>=0;i--)p.lineTo(...B[i]);cap(I[0][0],B[0],A[0],o.ini??1);p.closePath();return{p,borde:[A.at(-1),B.at(-1)]}}
/* Manos planas: una sola silueta con contorno parejo */
function manoC(p,an,tipo,col,_r,s=1,fl=1){at(p[0],p[1],[s*1.06,s*1.06*fl],an,()=>{const D=[],d=(x,y,a,l,r=6.6,c=0)=>{const e=[x+Math.cos(a)*l,y+Math.sin(a)*l],m=[(x+e[0])/2-Math.sin(a)*c,(y+e[1])/2+Math.cos(a)*c];D.push([`M${x} ${y} Q${m[0]} ${m[1]} ${e[0]} ${e[1]}`,r])};let palma,lin_=[];
  if(tipo=='abierta'){palma=curva([[-10,-10],[8,-15],[26,-15],[31,0],[25,15],[8,14],[-10,10]]);d(22,-11,-.40,25,6.3,-2);d(27,-4,-.12,29,6.5,-1);d(27,4,.14,27,6.4,1);d(22,11,.44,21,5.9,2);d(6,-9,-1.05,24,7,3)}
  else if(tipo=='dedo'){palma=curva([[-10,-10],[8,-15],[27,-14],[33,0],[27,14],[8,14],[-10,10]]);d(22,-9,-.03,37,6.6);d(8,-9,-.45,21,6.8,3);lin_=['M22 1 Q31 1 32 5','M20 8 Q28 9 29 12']}
  else if(tipo=='puno'){palma=curva([[-10,-10],[4,-16],[25,-17],[37,-8],[37,8],[26,17],[4,15],[-10,10]]);lin_=['M25 -8 Q33 -8 36 -5','M25 0 H37','M25 8 Q33 8 35 6'];D.push(['M4 9 Q16 15 25 4',6.4])}
  else{palma=curva([[-10,-10],[8,-14],[24,-14],[29,0],[23,13],[8,13],[-10,10]]);d(20,-8,.10,25,6.2,-3);d(22,-1,.20,26,6.4,-3);d(20,6,.32,22,6.1,-3);d(6,-9,-.35,21,6.4,4)} // relajada: dedos juntos, apenas curvados
  g.lineCap='round';shape(palma,0,8.5);for(const[q,r]of D)shape(q,0,r*2+8.5);shape(palma,col);for(const[q,r]of D)shape(q,0,r*2,col);if(tipo=='puno'){shape(D[0][0],0,17);shape(D[0][0],0,11.5,col)}
  if(tipo=='abierta'||!['dedo','puno'].includes(tipo)){inside(palma,()=>{g.fillStyle=SOMB;g.fillRect(-14,7,60,20)})}for(const q of lin_)shape(q,0,2.8,'rgba(40,10,24,.75)')})}
/* Mismos parámetros que el cuerpo anterior, más fi/fd = [ángulo del brazo, ángulo del antebrazo, largo del antebrazo] (0 = colgando, + hacia la derecha) */
function cuerpo(o={},t=0){const r=o.ropa||TRAJE,gi=o.giro||0,aw=1-Math.abs(gi)*.30,res=Math.sin(t*2.1)*1.6,tor=o.tor||0,R=p=>rot(p,tor),hs=o.hs||.64,e=o.anch||1,ds=o.perfil&&gi<0?-1:1;
  const hI=R([-55*aw,-156+res]),hD=R([55*aw,-156+res]),cI=R([-25*aw,4]),cD=R([25*aw,4]),L1=88,L2=84,P1=122,P2=120,piel=r.piel||'#f1bd98',man=r.mangas||r.torso;
  const TR=()=>{const w=aw;return curva([[-20*w,-186+res],[-50*w,-180+res],[-73*w,-164+res],[-70*w,-120],[-60*w,-60],[-59*w,2],[-52*w,16],[0,22],[52*w,16],[59*w,2],[60*w,-60],[70*w,-120],[73*w,-164+res],[50*w,-180+res],[20*w,-186+res]])};
  const WB=[[0,22*e],[.2,21*e],[.5,16.5*e],[.66,17.5*e],[1,11.5*e]],WP=[[0,31*e],[.22,31*e],[.5,20.5*e],[.68,22*e],[1,12.5*e]];
  const brazo=(k)=>()=>{const S0=k<0?hI:hD,T0=k<0?o.mi:o.md,F=k<0?o.fi:o.fd,dt=(k<0?o.ci:o.cd)??-k;let C,T;
    if(!T0){const[a,b,l=1]=F||[k*(.17+res*.008),k*(.05+res*.014)],x=F?ds:1;C=mas(S0,[Math.sin(a)*x,Math.cos(a)],L1);T=mas(C,[Math.sin(b)*x,Math.cos(b)],L2*l)}
    else{const D=dist(S0,T0),z=cl(D/1.2/86,.66,1);[C,T]=ik(S0,T0,L1*z,L2*z,dt)} // si la mano queda cerca, el brazo se acorta en vez de quebrar el codo
    const m=miembro(S0,C,T),B=trazo(m,WB),an=(k<0?o.ami:o.amd)??m.an,tm=(k<0?o.tmi:o.tmd)||(T0||F?'puno':'relax'),largo=!r.ante;
    manoC(T,an,tm,r.mano||piel,0,(k<0?o.smi:o.smd)||1,k*ds);shape(B.p,0,8.5);shape(B.p,largo?man:r.ante);cel(B.p);if(!largo)at(T[0],T[1],1,an,()=>shape(circ(1,0,17,9.5*e),r.mano||piel));if(largo){const c=trazo(m,WB,.93,1,1.5,{ini:0,fin:0});shape(c.p,man,5)}
    if(!largo){const q=trazo(m,WB,0,.36,3,{fin:0,vuelo:4.5});shape(q.p,0,8.5);shape(q.p,man);cel(q.p);const z=trazo(m,WB,.315,.36,6.6,{ini:0,fin:0});inside(q.p,()=>shape(z.p,r.puno||'rgba(30,20,60,.16)'))}
    if(!(o.detras||[]).includes(k<0?'mi':'md')){const c=mas(S0,R([-k*13,3]),1),z=circ(c[0],c[1],25*e);g.save();g.rotate(tor);const tp=TR();g.clip(tp);g.rotate(-tor);shape(z,man);g.restore()}};
  const pierna=(k)=>()=>{const S0=k<0?cI:cD,T0=(k<0?o.pi:o.pd)||[k*40,236];let C,T;if(o.arrod){C=[k*48,112];T=[k*56,140]}else{const D=dist(S0,T0),z=cl(D/1.12/121,.62,1);[C,T]=ik(S0,T0,P1*z,P2*z,(k<0?o.ri:o.rd)??-k)}const m=miembro(S0,C,T,.42),B=trazo(m,WP),fa=(k<0?o.api:o.apd)??(k<0?2.6:.55);
    if(!o.arrod){const c=Math.cos(fa),f=c<0?-1:1;at(T[0],T[1],[f,1],f<0?fa-Math.PI:fa,()=>{const z=curva([[-19,-13],[2,-15],[20,-9],[46,2],[50,14],[30,20],[-14,20],[-22,8]]);shape(z,0,8.5);shape(z,r.zapato||'#2a2230');inside(z,()=>shape(box(-40,13,110,14),'rgba(255,255,255,.55)'));for(const x of[8,17])shape(`M${x} -8 l-6 9`,0,3,'rgba(255,255,255,.8)')})}
    shape(B.p,0,8.5);shape(B.p,r.media?piel:r.pant);cel(B.p);
    if(r.media){if(!o.arrod){const q=trazo(m,WP,.60,1,1.4,{ini:0});shape(q.p,0,8.5);shape(q.p,r.media);cel(q.p);const z=trazo(m,WP,.60,.66,4,{ini:0,fin:0});inside(q.p,()=>shape(z.p,'rgba(30,20,60,.18)'))}const s=trazo(m,WP,0,.40,3,{fin:0,vuelo:6});shape(s.p,0,8.5);shape(s.p,r.pant);cel(s.p)}};
  const cadera=()=>{const c=curva([[-54*aw,-14],[54*aw,-14],[58*aw,20],[40*aw,44],[0,40],[-40*aw,44],[-58*aw,20]]);g.save();g.rotate(tor);shape(c,r.pant);g.restore()};
  const torso=()=>{g.save();g.rotate(tor);const w=aw,d=gi*20,p=TR();shape(p,0,8.5);shape(p,r.torso);inside(p,()=>{r.dib&&r.dib(d,w)});cel(p,-13,-5);g.restore()};
  const cuello=()=>{const a=R([0,-168]),b=R([gi*8,-206]),n=tubo(a,b,18,16.5,16);shape(n.p,0,8.5);shape(n.p,piel);inside(n.p,()=>{g.fillStyle=SOMB;g.fillRect(-300,-400,600,600)})};
  const cabeza=()=>{const b=R([gi*12,-246+res*.8]);at(b[0],b[1],hs,tor*.35+(o.rol||0),()=>(o.cabeza||(()=>rostro(o.cab||{},t)))())};
  const M={mi:brazo(-1),md:brazo(1),pi:pierna(-1),pd:pierna(1)},det=o.detras||['pi','pd'],pD=['pi','pd'].filter(k=>!det.includes(k));det.forEach(k=>M[k]());cuello();
  pD.forEach(k=>M[k]());cadera();torso();if(r.capucha)r.capucha(R);const br=['mi','md'].filter(k=>!det.includes(k));if(o.cabDelante){br.forEach(k=>M[k]());cabeza()}else{cabeza();br.forEach(k=>M[k]())}}
// Sin brillo de volumen: solo un filo de luz fino
const luzVol=luz;luz=(fn,o={})=>luzVol(fn,{...o,borde:(o.borde||[]).slice(0,1).map(([x,y,c,a=.9])=>[x*.5,y*.5,c,a*.45,.6])});
/* ---- Poses con arcos y arrastre: el antebrazo llega siempre un poco después que el brazo ---- */
const POSES={
 reposo:{},cadera:{fi:[-.74,.72],fd:[.74,-.72]},
 corr(ph,a=1){const s=Math.cos(ph),l=Math.cos(ph-.45);return{perfil:1,fi:[-s*.95*a,-l*.95*a+1.35],fd:[s*.95*a,l*.95*a+1.35],rol:Math.sin(ph*2-.7)*.035}},
 frente(ph){const f=(s,k)=>{const q=(s+1)/2;return[k*mix(.52,.30,q),k*mix(.30,-2.45,ease(q)),mix(.62,.80,Math.abs(q-.5)*2)]};return{fi:f(Math.sin(ph-.2),-1),fd:f(-Math.sin(ph-.2),1),rol:Math.sin(ph-.6)*.045}},
 chute(k){const e=ease(k);return{perfil:1,fi:[mix(-1.05,1.05,e),mix(-1.5,1.75,ease(cl(k*1.15-.15)))],fd:[mix(1.0,-1.15,e),mix(1.8,-1.5,ease(cl(k*1.15-.15)))]}},
 arriba(b){const p=tt*9+b*.06,k=Math.sin(p),l=Math.sin(p-.8);return{fi:[-(2.52+k*.10),-(2.86+l*.24)],fd:[2.52+Math.sin(p+.5)*.10,2.86+Math.sin(p-.3)*.24]}},
 baile(ph){const s=Math.sin(ph),l=Math.sin(ph-.7);return{fi:[-(1.45+s*.45),-(2.35+l*.75)],fd:[1.45-s*.45,2.35-l*.75],rol:Math.sin(ph-.5)*.10}},
 cruzados:{fi:[-.42,1.72,.92],fd:[.42,-1.80,.92],tmi:'relax',tmd:'relax'},
 saludo(t){return{fd:[2.05+Math.sin(t*7)*.08,2.85+Math.sin(t*7-.9)*.42],tmd:'abierta'}}};
