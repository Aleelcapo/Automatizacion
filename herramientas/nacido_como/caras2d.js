// Caras del mismo estilo plano que el cuerpo: ojos grandes, cejas gruesas, pelo y barba de un color con sombra recortada.
window.CARA2=1;
const rostroVol=rostro;
rostro=(o={},t=0)=>{const vol=volumen({yaw:o.yaw||0,pitch:o.pitch||0,ment:o.ment??.24,a:o.a||75,b:o.b||101,c:88}),H=camino(vol.hull),q=(u,v,e)=>{const p=vol.q(u,v,e);return[p[0],p[1]]},piel=o.piel||'#f3c09b',som=o.som||'#c07f78',id=o.id||0,L='#5a2226';
  const par=((t*.31+id*.37)%1)>.965?0:1,ab=(o.ojo??1)*par,ce=o.ceja||0,G=o.gran||.8;
  for(const k of[-1,1]){const e=vol.pr(k*(o.a||75)*.97,6,-6);if(e[2]>-62){shape(circ(e[0]+k*3,e[1]+4,14,21,k*.18),piel,5);shape(`M${e[0]+k*6} ${e[1]-6} q${k*6} 9 ${-k*3} 17`,0,3.4,som)}}
  o.atrasPelo&&o.atrasPelo(vol,q);shape(H,piel);cel(H,-15,-7,'rgba(90,24,64,.25)');if(window.PINTA)inside(H,()=>{g.fillStyle=rad(-34,-26,150,[0,'rgba(255,236,205,.34)'],[.55,'rgba(255,236,205,0)'],[1,'rgba(90,20,80,.22)']);g.fillRect(-160,-180,320,360);const n=q(.02,.22);shape(circ(n[0]-7,n[1]-4,5,13,.12),'rgba(255,250,235,.35)')});
  inside(H,()=>{
    for(const k of[-1,1]){const p=q(k*.60,.34);shape(circ(p[0],p[1],15,9),`rgba(235,80,80,${Math.min(.5,(o.rubor??.2)*.9)})`)}
    o.antesBoca&&o.antesBoca(vol,q);
    for(const k of[-1,1]){const cx=.37*k,cy=.03,w=.222*(.72+G*.36),h=.205*(.72+G*.36)*Math.min(1.35,ab),E=[];for(let i=0;i<18;i++){const a=i/18*TAU;E.push(q(cx+Math.cos(a)*w,cy+Math.sin(a)*h))}
      if(ab>.14){const p=camino(E),c=q(cx+(o.mx||0)*.095,cy+(o.my||0)*.075),R=(ab>1.15?10.5:13)*(.7+G*.36);shape(p,'#fff');inside(p,()=>{shape(circ(c[0],c[1],R,R*1.08),o.iris||'#6a3a20',3,'#1a0a0e');if(window.PINTA){g.fillStyle=lin(0,c[1]-R,0,c[1]+R,[0,'rgba(20,4,14,.60)'],[.55,'rgba(20,4,14,0)'],[1,'rgba(255,225,160,.55)']);g.fill(circ(c[0],c[1],R-1,R*1.08-1))}shape(circ(c[0],c[1],R*.56),'#0e070a');if(window.PINTA){shape(circ(c[0]+R*.4,c[1]+R*.45,R*.16),'rgba(255,255,255,.8)');const e=q(cx,cy-h);g.fillStyle=lin(0,e[1],0,e[1]+22,[0,'rgba(70,30,80,.42)'],[1,'rgba(70,30,80,0)']);g.fillRect(e[0]-60,e[1]-10,120,34)}shape(circ(c[0]-R*.36,c[1]-R*.42,R*.34),'#fff');
          // párpado: baja hacia adentro con enojo, hacia afuera con pena
          if(ab<=1.12){const s=k*ce,d=(window.PINTA&&ab<=1?.13:.04)+Math.abs(ce)*.22,A=q(cx-w*1.3,cy-h*(1-(ce*k>0?d*2.4:0)*1)),B=q(cx+w*1.3,cy-h*(1-(ce*k<0?d*2.4:0)));shape(poly([[A[0],A[1]-60],[B[0],B[1]-60],B,A]),som);shape(poly([A,B]),0,5,L)}});
        const T=[];for(let i=0;i<=10;i++){const a=Math.PI+i/10*Math.PI;T.push(q(cx+Math.cos(a)*w*1.04,cy+Math.sin(a)*h*1.03))}shape(curva(T,false),0,7,'#1e0c14');shape(p,0,2.6,'rgba(60,20,30,.75)')}
      else shape(curva([q(cx-w,cy+.01),q(cx,cy+(o.sonr>.5?-.10:.11)),q(cx+w,cy+.01)],false),0,7,'#1e0c14');
      const lv=-.27-(o.alza||0)*.12-(ab>1.12?.09:0)-(o.alza1&&k>0?o.alza1*.13:0);shape(curva([q(k*.13,lv+ce*.115),q(k*.34,lv-.055),q(k*.62,lv-ce*.075+.035)],false),0,12.5,o.cj||o.hc||'#3a2016');
      if(o.edad){const e=q(k*.66,.12);for(let i=-1;i<2;i+=2)shape(`M${e[0]} ${e[1]+i*5} l${k*10} ${i*5}`,0,3,som);shape(curva([q(k*.20,.27),q(k*.37,.32),q(k*.52,.26)],false),0,3,som)}}
    shape(curva([q(.04,.10),q(.115,.33),q(.06,.385),q(-.05,.365)],false),0,4.6,L);
    if(ce>.7)for(const k of[-1,1])shape(curva([q(k*.05,-.24),q(k*.035,-.15)],false),0,4,L);
    boca(vol,{vb:.60,...o,boca:cl((o.boca||0)*1.2),sonr:(o.sonr||0)*1.25,tinta:L})});
  shape(H,0,5.4);
  if(o.lentes){for(const k of[-1,1]){const E=[];for(let i=0;i<20;i++){const a=i/20*TAU;E.push(q(k*.385+Math.cos(a)*.29,.05+Math.sin(a)*.25,1.05))}shape(camino(E),0,7,'#17121c')}shape(curva([q(-.10,.03,1.06),q(0,.0,1.08),q(.10,.03,1.06)],false),0,6,'#17121c')}
  window._liso=window.PINTA?0:1;(o.pelo||PEINADO.joven)(vol,q,o.hc||'#4a2616',o);window._liso=0;
  if(o.pelo===PF.corto2)for(const[u,v,s]of[[-.55,-.82,1],[-.1,-.94,1],[.32,-.84,1],[-.3,-.74,.8],[.62,-.78,.8],[.08,-.76,.7]]){const k=q(u,v,1.05);shape(`M${k[0]-9*s} ${k[1]+3} q${2*s} ${-13*s} ${13*s} ${-9*s} q${7*s} ${6*s} ${-2*s} ${9*s}`,0,3.6,'rgba(255,205,165,.30)')}
  o.encima&&o.encima(vol,q)};
/* ---- Actuación por poses clave ---- */
const BASE={tor:0,giro:0,rol:0,fi:[-.17,-.05,1],fd:[.17,.05,1],pi:[-40,236],pd:[40,236],api:2.6,apd:.55,x:0,y:0,e:0};
const mezclaP=(a,b,k)=>{const r={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const p=a[n]??(typeof b[n]=='number'?0:b[n]),q=b[n]??(typeof a[n]=='number'?0:a[n]);r[n]=typeof q=='number'&&typeof p=='number'?mix(p,q,k):Array.isArray(q)&&typeof q[0]=='number'?q.map((v,i)=>mix(p[i]??v,v,k)):k<.5?p:q}return r};
// K: [[inicio, pose, duración, rebote?], ...]
const clave=(v,K,base={})=>{let c={...base,...K[0][1]};for(let i=1;i<K.length;i++){const[t0,p,d=.22,r=1]=K[i];if(v<t0)break;const k=cl((v-t0)/d);c=mezclaP(c,{...base,...p},r?back(k):ease(k))}return c};
const actor=(x,y,s,ropa,cara,gest,pose,q={})=>{const e=pose.e||0;J(x+(pose.x||0),y+(pose.y||0)+e*s*120,[s*(1+e*.5),s*(1-e*.5)],ropa,cara,gest,pose,q)};
/* ---- Cámara con capas: k=0 fijo, k=1 plano de los personajes, k>1 primer plano ---- */
const capa=(C,k,fn)=>esc(()=>{const s=1+(C.z-1)*k;g.translate(540+(C.sx||0)*(.4+k*.6),960+(C.sy||0)*(.4+k*.6));g.rotate((C.r||0));g.scale(s,s);g.translate(-(540+(C.x-540)*k),-(960+(C.y-960)*k));fn()});
const fondo=(C,k,n,fn,b=0)=>capa(C,k,()=>{g.translate(540,960);g.scale(1.22,1.22);g.translate(-540,-960);still(n,fn,b)});
const golpeC=(t,...L)=>{let x=0,y=0;for(const[a,m]of L){const d=t-a;if(d>0&&d<.7){const e=m*Math.exp(-6.5*d);x+=e*Math.sin(d*71);y+=e*Math.cos(d*58)}}return{sx:x,sy:y}};
/* ---- Transiciones ---- */
const barrido=(k,dir=1)=>{if(k<=.02)return;const c=layer('bar',()=>g.drawImage(cv,0,0)),n=30,w=640*k;esc(()=>{g.setTransform(1,0,0,1,0,0);for(let i=0;i<n;i++){g.globalAlpha=1/(i+1);const x=dir*(i/n-.5)*w;g.drawImage(c,x,0);g.drawImage(c,x+(x>0?-W:W),0)}})};
const lineas=(x,y,c,t,n=34,r0=560)=>{for(let i=0;i<n;i++){const a=i/n*TAU+rnd(i+Math.floor(t*14)*3)*.12,r=r0+rnd(i*3+Math.floor(t*14))*220,w=.012+rnd(i+5)*.026;shape(poly([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a-w)*1900,y+Math.sin(a-w)*1900],[x+Math.cos(a+w)*1900,y+Math.sin(a+w)*1900]]),c)}};
let polvo=(x,y,v,n=9,c='225,240,200')=>{if(v<0||v>.7)return;for(let i=0;i<n;i++){const a=-Math.PI*(i+.5)/n,r=ease(cl(v*2.2))*(150+rnd(i)*110);shape(circ(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*.45,(34+rnd(i+4)*26)*(1-v/.7)),`rgba(${c},${.8*(1-v/.7)})`,window.PINTA?0:5*(1-v/.7)+.01,`rgba(20,12,18,${1-v/.7})`)}};
const pastoF=(C)=>capa({x:540,y:960,z:1+(C.z-1)*.12,sx:C.sx,sy:C.sy},1,()=>{g.filter='blur(5px)';for(let i=0;i<46;i++){const x=-420+i*42+rnd(i)*20,h=120+rnd(i+3)*150;shape(`M${x-20} 2060 Q${x} ${1900-h*.4} ${x+18+rnd(i)*40} ${1900-h} Q${x+24} ${1900-h*.3} ${x+26} 2060Z`,i%3?'#1f6a3a':'#174f34')}g.filter='none'});
