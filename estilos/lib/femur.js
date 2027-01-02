// Femur 1917: la ferula de Thomas, en papel recortado
import {kit,mk,civil,X,T,clamp,lerp,ss,noise,hash,R,mez,W,H,TAU,PI,back,rec,circ,cnt,capa,punta} from './kit.js';import {piezas} from './piezas.js';import {EUROPA} from './paises.js';
export const CORTES=[0,2.3,4.35,5.8,8.4,10.95,12.6,14.3,17.0,19.1,20.55,22.55,24.2,26.85,29.4,32.0,35.05,36.5,39.65,41.2,43.45,45.95,47.6,49.4,50.9,52.45,54.0,55.95,57.3,60.6,62.3,64.1,66.3,69.1,71.2,73.5,75.05,77.95,79.5,85];
export function crear(ctx){const K=kit(ctx),Z=piezas(K),{Q,g,fig,cielo,pie,anda,en,cartel,linea}=K,{silu,persona,halo,noche,gota,tic,tacha,mini,alambre,camion,camita,inst,sala,papel,ondas}=Z,p=(a,o)=>Q.pieza(a,o),tx=(...a)=>Q.texto(...a),AZ='#1f4a5c',VE='#4f7a4a',ro='#b8322c',OR='#b07a1c';
 const bri={...X.ARG,coat:'#8a7a4a',coat2:'#76683e',pants:'#76683e',web:'#a8986a',boot:'#33271d',hat:'brodie',helm:'#6a6a42',pack:0},B1=mk({...bri,skin:'#e6b392',hair:'#8a5a2c',iris:'#3f7a98',face:{jaw:1.05,nose:1.1,stub:.4}}),B2=mk({...bri,hat:'gorra',helm:'#7a6e44',skin:'#dba583',hair:'#3a2418',face:{jaw:1.1,nose:1.2,stub:.6}}),HE=mk({...bri,hat:'venda',web:'#8a7a4a',skin:'#e6b392',hair:'#8a5a2c',iris:'#3f7a98',face:{jaw:1.03,nose:1.1,stub:.5}}),TH=mk(civil({coat:'#3a3a3e',coat2:'#2f2f33',pants:'#3a3a3e',hat:'gorra',helm:'#2b2b2f',skin:'#dfae90',hair:'#4a3a30',falda:.4,face:{jaw:1.08,nose:1.25,stub:1.3}})),MED=mk(civil({coat:'#ece6d4',coat2:'#d8d0ba',pants:'#5a5a5a',skin:'#dba583',hair:'#3a2a20',lentes:1,face:{jaw:1.05,nose:1.15,stub:.3}}));
 const ab={c:'#8a7a4a',pa:'#76683e',hel:'#6a6a42'},HU='#f1ead6';
 const cab=[[-46,-330],[-96,-372],[-90,-440],[-34,-462],[14,-436],[30,-396],[70,-420],[92,-380],[66,-330],[44,-290]];
 /** femur entero: eje vertical, cabeza arriba */
 const femur=(x,y,s,r=0,c=HU)=>en(x,y,r,s,()=>p([[-34,-250],...cab,[38,-120],[34,200],[62,300],[96,350],[88,420],[40,440],[4,410],[-36,440],[-86,418],[-94,350],[-58,300],[-32,200],[-38,-120]],{c,sm:1,sh:1.8}));
 const DI=[[-260,20],[-44,30],[-28,58],[-12,10],[6,52],[20,4],[44,36],[260,26]],roto=(x,y,s,o={})=>en(x,y,0,s,()=>{const d=o.d||0,a=o.a||0;for(const k of[-1,1])en(-k*(o.dx||0)*.5,k*d/2,k*a,1,()=>{const P=[...DI,[260,k*700],[-260,k*700]];g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.clip();femur(0,0,1,0,o.c||HU);linea(DI.slice(1,7),7,'#a98d68',{sh:0})})});
 /** musculo como haz; k contraccion 0..1 */
 const musc=(x,y,s,k,o={})=>{for(const q of[-1,1])en(x+q*(118+k*34)*s,y,0,s,()=>{const h=lerp(390,300,k),w=lerp(58,92,k);p([[0,-h],[w*.7,-h*.55],[w,0],[w*.7,h*.55],[0,h],[-w*.7,h*.55],[-w,0],[-w*.7,-h*.55]],{c:o.c||'#b8543c',sm:1,sh:1.6});for(const j of[-.45,0,.45])linea([[w*j*.3,-h*.8],[w*j,0],[w*j*.3,h*.8]],6,'#8f3a2a',{sh:0});for(const e of[-1,1])p([[-20,e*h*.72],[20,e*h*.72],[9,e*(h+70)],[-9,e*(h+70)]],{c:'#ead9c0',sh:.5})})};
 /** muslo de frente */
 const muslo=(c='#dba583')=>p([[210,330],[870,330],[850,900],[760,1500],[740,2000],[340,2000],[320,1500],[230,900]],{c,sm:0,sh:2});
 /** ferula de Thomas horizontal, aro a la izquierda */
 const ferula=(x,y,s,o={})=>en(x,y,o.r||0,s,()=>{const h='#7d8c94';for(const k of[-1,1])linea([[-330,k*96],[300,k*58],[510,k*36]],16,h);linea([[510,-40],[545,0],[510,40]],16,h);const A=[...Array(41)].map((_,i)=>[-340+Math.cos(i/40*TAU)*46,Math.sin(i/40*TAU)*138]);if(o.aro!==0){linea(A,40,'#6a4426');linea(A,8,'#9a6a3e',{sh:0})}});
 /** pierna acostada, pie a la derecha; f dibuja entre pierna y barras */
 const pierna=(x,y,s,o={})=>en(x,y,0,s,()=>{const c=o.c||'#76683e';p([[-560,-130],[-330,-110],[-60,-74],[250,-46],[330,-44],[330,50],[250,54],[-60,82],[-330,122],[-560,150]],{c,sm:0,sh:1.6});p([[316,-58],[390,-62],[420,-150],[470,-146],[478,56],[316,60]],{c:'#33271d',sm:0,sh:1.2});for(let i=0;i<(o.v||0);i++)p([[-250+i*110,-104+i*13],[-206+i*110,-100+i*13],[-206+i*110,112-i*13],[-250+i*110,116-i*13]],{c:'#f1ead6',sh:.8})});
 const atada=(x,y,s,u)=>{if(u>0)en(x,y,0,s,()=>{linea([[330,-30],[lerp(330,535,u),-4]],11,'#f1ead6');linea([[330,30],[lerp(330,535,u),4]],11,'#f1ead6')})};
 const frente=(t,o={})=>{cielo(o.c||'#a99a84',{luz:'#ffdcb0'});Q.nubes(430,4,{c:'#c9bda8',s:1.5,v:40});Q.colina(1080,50,4,.6,{c:'#7f7656'})};
 const acost=(S,t,x,y,s,o={})=>{};
 const camilla=(x,y,s,t,o={})=>en(x,y+Math.sin(t*9)*(o.v??6),Math.sin(t*9+1)*.012,s,()=>{const w=t*9;for(const[a,d,f]of[[-360,1,0],[350,1,1.6]])mini(a,160,1.75,t,{...ab,f:a+f});linea([[-420,0],[420,0]],16,'#6a4426');p([[-270,-16],[270,-16],[262,26],[-262,26]],{c:'#b9a878',sh:1});p([[-60,-16],[-40,-62],[70,-58],[250,-34],[256,-16]],{c:'#76683e',sm:0,sh:.8});p([[-180,-16],[-170,-74],[-50,-78],[-40,-16]],{c:'#8a7a4a',sm:0,sh:.8});p(circ(-212,-52,36,16),{c:'#e0ae8c',sh:.7});p([[-246,-64],[-214,-92],[-180,-74],[-184,-54],[-242,-48]],{c:'#f1ece0',sh:.3});o.f&&o.f()});
 const mapF=(t,e,ca,cb,f)=>{Q.luz='#fff';Q.fondo('#6f979e','',{tex:'mapa'});const P=(a,b)=>[560+(a-ca)*e*.65,980-(b-cb)*e];const m={'United Kingdom':'#8d9a86',France:'#c9a86a',Belgium:'#a3946e',Luxembourg:'#a3946e',Germany:'#8f8468',Netherlands:'#a3946e'};for(const n in m)K.geo(EUROPA[n],P,m[n],{tex:'mapa',sh:.7});linea([[2.75,51.15],[2.9,50.7],[2.82,50.3],[2.95,49.9],[3.3,49.6],[3.5,49.4],[4.3,49.25],[5.3,49.2],[5.9,48.9]].map(v=>P(...v)),15,ro,{dash:[24,16]});f(P)};
 const E=[
 // primera guerra mundial
 (t)=>{frente(t);[[220,.1],[860,.5],[540,1.0]].forEach(([x,d],i)=>K.estalla(x,1150,.6,t-d,{se:i+3}));Q.colina(1180,26,8,1,{c:'#6b6048'});alambre(1290,t);for(let i=0;i<5;i++)mini(-60+i*220+t*60,1560+(i%2)*70,1.35,t*1.3,{...ab,f:i});tx('PRIMERA GUERRA',285,155,.9,t,{c:AZ})},
 // quebrarte el femur casi siempre
 (t)=>{cielo('#5f7a78',{tex:'mapa'});const k=.55;const u=t-k,s=u>0?18*Math.exp(-u*7):0;Q.cam((hash(Q.se,1)-.5)*s,(hash(Q.se,2)-.5)*s,1+.04*t,1,()=>{if(u<0)femur(540,1080,1.35);else roto(540,1080,1.35,{d:26+10*Math.exp(-u*5),a:.08,dx:14});if(u>0&&u<.5)for(let i=0;i<10;i++){const a=i*.63;linea([[540+Math.cos(a)*(90+u*200),1150+Math.sin(a)*(70+u*200)],[540+Math.cos(a)*(150+u*300),1150+Math.sin(a)*(120+u*300)]],12,'#f4d27a')}});tx('EL FÉMUR',285,215,.65,t)},
 // era una condena a muerte
 (t)=>{cielo('#2f3438',{tex:'mapa',luz:'#dfe6ea'});Q.cam(0,0,1+.08*t,1,()=>{en(540,lerp(300,1110,clamp(t/.22)),-.06,1,()=>{p(rec(-380,-250,760,500),{c:'#e9dcb8',sh:2.4,tex:'carta'});K.craneo(0,-90,1.6);K.let('CONDENA',0,110,130,ro)})});tx('A MUERTE',285,215,.6,t)},
 // el hueso mas largo del cuerpo
 (t)=>{cielo('#8fa39a',{tex:'mapa'});silu(360,1160,1.05,.45,'#dfc4a4');const u=back((t-.3)/.3);if(u>0){femur(312,1320,.47*u,.04,ro);femur(780,1120,1.1*u);linea([[950,640],[950,1600]],8,'#f4eddc');for(const y of[640,1600])linea([[920,y],[980,y]],8,'#f4eddc')}tx('EL MÁS LARGO',285,175,.9,t,{c:AZ})},
 // rodeado por los musculos mas fuertes
 (t)=>{cielo('#8a5a4a',{tex:'mapa'});Q.cam(0,0,1+.03*t,1,()=>{femur(540,1100,1.3);musc(540,1100,1.35*back((t-.2)/.4),.15+.1*Math.sin(t*3))});tx('LOS MÁS FUERTES',285,145,1.0,t,{c:OR})},
 // cuando una bala lo parte
 (t)=>{cielo('#5f7a78',{tex:'mapa'});const k=.62,u=t-k,s=u>0?20*Math.exp(-u*7):0;Q.cam((hash(Q.se,1)-.5)*s,(hash(Q.se,2)-.5)*s,1,1,()=>{u<0?femur(560,1080,1.35):roto(560,1080,1.35,{d:30,a:.1,dx:20});const x=lerp(-300,1500,clamp(t/1.15));linea([[x-260,1140],[x-40,1140]],12,'#f4eddc',{sh:0});p([[x-50,1112],[x+20,1112],[x+66,1126],[x+84,1140],[x+66,1154],[x+20,1168],[x-50,1168]],{c:'#b98a3a',sh:1.4});if(u>0)for(let i=0;i<9;i++){const a=-1+i*.25,d=u*500;p(circ(600+Math.cos(a)*d,1140+Math.sin(a)*d+u*u*300,14,5,.5),{c:HU,sh:.5})}});tx('LO PARTE',285,215,.7,t)},
 // los musculos se contraen
 (t)=>{cielo('#8a5a4a',{tex:'mapa'});const k=ss(.4,1.1,t);roto(540,1100,1.25,{d:lerp(40,0,k),a:.08,dx:14});musc(540,1100,1.35,k+.05*Math.sin(t*22)*k);tx('SE CONTRAEN',285,175,.85,t)},
 // tiran y las puntas se cruzan
 (t)=>{cielo('#8a5a4a',{tex:'mapa'});const k=ss(.1,1.7,t);roto(540,1080,1.35,{d:lerp(0,-170,k),a:lerp(.08,.13,k),dx:lerp(20,120,k)});for(const s of[-1,1]){const y=1080+s*lerp(700,620,k);en(s<0?250:830,1080+s*-1*-1*430,0,1,()=>{const d=-s;p([[-40,-90*d],[40,-90*d],[40,30*d],[90,30*d],[0,140*d],[-90,30*d],[-40,30*d]].map(q=>[q[0],q[1]]),{c:OR,sh:1.5})})}tx(t<.85?'TIRAN':'SE CRUZAN',285,t<.85?235:190,t<.85?.05:.95,t)},
 // con cada sacudida de la camilla
 (t)=>{frente(t);p(rec(-60,1420,1200,700),{c:'#7a6a48',sh:1.3});for(let i=0;i<8;i++)p(circ(((i*190-t*260)%1500+1500)%1500-200,1560+(i%3)*120,40,9,.3,20),{c:'#5f5236',sh:.3});camilla(540,1240,1.1,t,{v:20});tx('CADA SACUDIDA',285,165,.35,t)},
 // el hueso roto se mueve
 (t)=>{cielo('#8a4a3c',{tex:'mapa'});const w=Math.sin(t*9);Q.cam(0,w*8,1,1,()=>{muslo('#c9705a');roto(540,1080,1.3,{d:-120,a:.12+w*.05,dx:90+w*40})});tx('SE MUEVE',285,210,.3,t)},
 // y lastima musculos y vasos
 (t)=>{cielo('#8a4a3c',{tex:'mapa'});const w=Math.sin(t*9);Q.cam(0,w*6,1.15,1,()=>{for(const x of[250,830]){linea([[x,300],[x+30,800],[x-20,1200],[x+10,2000]],44,x<500?'#b8322c':'#4f6a8a');}muslo;roto(540,1080,1.35,{d:-120,a:.14+w*.06,dx:110+w*50});for(const[x,y]of[[300,1000],[790,1200]]){const u=.7+.3*Math.abs(w);for(let i=0;i<8;i++){const a=i*.785;linea([[x+Math.cos(a)*40,y+Math.sin(a)*40],[x+Math.cos(a)*90*u,y+Math.sin(a)*90*u]],12,'#f4d27a')}}});tx('LASTIMA MÁS',285,185,.3,t)},
 // la sangre no siempre se ve
 (t)=>{cielo('#a9a48c',{tex:'mapa'});pierna(480,1120,1.25);const u=back((t-.5)/.3);if(u>0){K.let('?',330,760,260*u,ro,{sh:1})}tx('NO SE VE',285,220,.6,t)},
 // mas de un litro adentro del muslo
 (t)=>{cielo('#7a5a52',{tex:'mapa'});const f=ss(.2,1.9,t);en(540,1120,0,1.15,()=>{p([[-110,-420],[110,-420],[110,-340],[190,-260],[190,420],[-190,420],[-190,-260],[-110,-340]],{c:'#dfe6e0',sm:0,sh:2});const y=lerp(400,-200,f);p([[-172,400],[172,400],[172,y],[80,y-7+Math.sin(t*5)*6],[-80,y+6],[-172,y]],{c:'#a83a34',sh:0});for(let i=0;i<5;i++)linea([[190,380-i*145],[130,380-i*145]],9,'#2b2620',{sh:0});K.let('1 LITRO',0,-380,60,'#2b2620')});tx(t<1.4?'MÁS DE 1 LITRO':'ADENTRO',285,t<1.4?150:220,t<1.4?.3:1.5,t)},
 // entra en shock antes de llegar al cirujano
 (t)=>{inst(t,{c:'#7f8a8c',luz:'#c9d8e6'});Q.cam(0,0,1+.04*t,1,()=>{camita(540,1380,2.6,t,{pi:mez('#e0ae8c','#b9c0c4',ss(.2,1.5,t)),m:'#8a7a4a'});const L=[];for(let i=0;i<46;i++){const x=90+i*20,q=(i+Math.floor(t*14))%15,a=lerp(1,.15,ss(.2,2,t));L.push([x,900+(q==5?-140*a:q==6?90*a:0)])}linea(L,11,ro)});tx('SHOCK',285,240,.6,t)},
 // en 1914 y 1915
 (t)=>{cielo('#a9844a',{tex:'mapa'});for(let i=0;i<2;i++){const u=back((t-.25-i*1.3)/.3);if(u>0)K.almanaque(300+i*480,1020,1.15*u,'AÑO',1914+i,{z:170,r:(i-.5)*.09})}tx('1914 Y 1915',285,190,1.75,t,{c:AZ})},
 // morian 8 de cada 10
 (t)=>{cielo('#3f4a50',{tex:'mapa',luz:'#dfe8ee'});for(let i=0;i<10;i++){const x=150+(i%5)*195,y=880+Math.floor(i/5)*470,u=i<8?ss(1.0+i*.11,1.2+i*.11,t):0;g.save();g.globalAlpha=1-.72*u;persona(x,y,1.25,i*3+1);g.restore();if(u>0)tacha(x,y+20,62,u)}tx('8 DE CADA 10',285,175,1.6,t)},
 // la solucion ya existia
 (t)=>{cielo('#c9b48a',{tex:'mapa'});halo(540,1050,620,.5);ferula(540,1060,1.1*back((t-.1)/.35),{r:-.35});tx('YA EXISTÍA',285,195,.65,t,{c:VE})},
 // inventada decadas antes por un medico britanico
 (t)=>{const e=lerp(170,200,ss(0,3,t));mapF(t,e,-1,53,P=>{const c=P(-2.98,53.4),u=back((t-1.6)/.3);if(u>0){p(circ(c[0],c[1],26*u,18),{rojo:1});cartel('LIVERPOOL',c[1]+90,66,t-1.7,ro,c[0]+50)}});if(t<1.5)tx('DÉCADAS ANTES',285,160,.9,t,{c:AZ});else tx('BRITÁNICO',285,195,2.3,t,{c:AZ})},
 // Hugh Owen Thomas
 (t)=>{inst(t,{c:'#a99a7a'});pie(TH,t,{yaw:.12,ex:'firme',hL:[.16,-.42,.26],hR:[-.16,-.42,.26],look:[0,0]});Q.cam(0,0,1+.06*t,1,()=>fig([TH.g],{x:540,y:2400,s:1040}));tx('HUGH OWEN THOMAS',285,130,.1,t,{c:AZ})},
 // casi nadie le habia prestado atencion
 (t)=>{inst(t,{c:'#8f8a78',luz:'#d8dce0'});pie(TH,t,{pos:[0,0,0],ex:'triste',look:[0,-.3],hL:[.14,-.36,.4],hR:[-.14,-.36,.4],hd:[.08,0,0]});const o={x:540,y:1980,s:800};fig([TH.g],o);const q=punta(g,TH.b.haL,[0,-.05,.05],o);ferula(540,q[1]-10,.62);for(let i=0;i<4;i++){const s=i%2?1:-1,x=540+s*(300+t*70+(i>1?110:0));mini(x,1880,2.2,t,{d:s,c:['#4a5a6a','#6a5a4a'][i>>1],pa:'#3a3a40',f:i})}tx('NADIE LE HIZO CASO',285,125,.4,t)},
 // un aro de cuero y dos varillas de hierro
 (t)=>{cielo('#c9b48a',{tex:'carta'});const u=back((t-.35)/.3),v=clamp((t-1.2)/.5);if(u>0)en(300,1000,0,u,()=>{const A=[...Array(41)].map((_,i)=>[Math.cos(i/40*TAU)*92,Math.sin(i/40*TAU)*250]);linea(A,62,'#6a4426');linea(A,10,'#9a6a3e',{sh:0})});if(v>0){for(const k of[-1,1])linea([[330,1000+k*200],[lerp(330,980,v),1000+k*lerp(200,70,v)]],26,'#7d8c94');if(v>=1)linea([[980,930],[1020,1000],[980,1070]],26,'#7d8c94')}if(t>.5)K.let('CUERO',300,1380,88,'#4a2f1a');if(t>1.5)K.let('HIERRO',740,1380,88,'#3f4c54');tx('ARO Y VARILLAS',285,160,.6,t,{c:AZ})},
 // el aro se apoya en la cadera
 (t)=>{cielo('#8fa39a',{tex:'mapa'});Q.cam(0,0,1+.03*t,1,()=>{const x=lerp(900,440,ss(.1,.8,t));pierna(440,1060,.98);ferula(x,1060,.98);if(t>.9){const u=back((t-.9)/.25);en(107,800,0,u,()=>p([[-40,-130],[40,-130],[40,10],[90,10],[0,130],[-90,10],[-40,10]],{rojo:1,sh:1.4}))}});tx('EN LA CADERA',285,175,.9,t,{c:AZ})},
 // el pie se ata a la punta
 (t)=>{cielo('#8fa39a',{tex:'mapa'});Q.cam(200,80,1.3,1,()=>{pierna(440,1060,.98);ferula(440,1060,.98);atada(440,1060,.98,ss(.3,1.1,t))});tx('SE ATA EL PIE',285,170,.35,t,{c:AZ})},
 // y se tira
 (t)=>{cielo('#8fa39a',{tex:'mapa'});const k=ss(.1,1.1,t)*22+Math.sin(t*16)*2;pierna(440+k,1060,.98,{v:0});ferula(440,1060,.98);atada(440,1060,.98,1);for(let i=0;i<3;i++){const u=(t*1.6+i/3)%1;g.save();g.globalAlpha=Math.sin(u*PI);linea([[560+u*300,760],[690+u*300,760]],16,ro);linea([[650+u*300,724],[694+u*300,760],[650+u*300,796]],16,ro);g.restore()}tx('SE TIRA',285,230,.05,t)},
 // la pierna queda estirada y quieta
 (t)=>{cielo('#8fa39a',{tex:'mapa'});Q.cam(0,0,1+.03*t,1,()=>{pierna(440,1060,.98,{v:Math.floor(ss(.05,.9,t)*5)});ferula(440,1060,.98);atada(440,1060,.98,1)});tic(540,1420,1.7,clamp((t-.95)/.3));tx('QUIETA',285,235,.75,t,{c:VE})},
 // el hueso deja de moverse
 (t)=>{cielo('#5f7a78',{tex:'mapa'});const k=ss(.1,.9,t);roto(540,1100,1.3,{d:lerp(-120,6,k),a:lerp(.13,0,k),dx:lerp(90,0,k)});for(const q of[-1,1])linea([[540+q*260,520],[540+q*220,1720]],22,'#7d8c94');tx('NO SE MUEVE',285,180,.6,t,{c:VE})},
 // el sangrado y el dolor bajan
 (t)=>{cielo('#7a8f84',{tex:'mapa'});const k=ss(.5,1.5,t);[['SANGRADO',310,ro],['DOLOR',770,OR]].forEach(([n,x,c],i)=>{const u=back((t-.05-i*.7)/.25);if(u<=0)return;p(rec(x-100,680,200,780),{c:'#e9e2ce',sh:1.6});const y=lerp(720,1290,ss(.6+i*.25,1.6,t));p(rec(x-80,y,160,1440-y),{c,sh:0});K.let(n,x,1540,82,'#f4eddc',{sh:1})});tx('BAJAN',285,235,1.1,t,{c:VE})},
 // el herido puede viajar
 (t)=>{frente(t,{c:'#b9b49a'});p(rec(-60,1400,1200,700),{c:'#8a7654',sh:1.3});camion(lerp(-100,560,ss(0,1.35,t)),1450,1.25,t,{v:1,c:'#7f7a5a'});tx('PUEDE VIAJAR',285,175,.5,t,{c:VE})},
 // 1917, Arras
 (t)=>{const e=lerp(170,300,ss(.2,2.4,t));mapF(t,e,2.9,50,P=>{const c=P(2.78,50.29),u=back((t-1.9)/.3);if(u>0){p(circ(c[0],c[1],28*u,18),{rojo:1});cartel('ARRAS',c[1]+96,88,t-2.0,ro,c[0]-30)}});if(t<1.7)tx('1917',285,250,.3,t,{c:AZ});else tx('BATALLA DE ARRAS',285,135,2.0,t,{c:AZ})},
 // se usa en forma masiva
 (t)=>{cielo('#b9a47a',{tex:'mapa'});for(let i=0;i<18;i++){const u=back((t-.15-i*.05)/.25);if(u>0){const x=205+(i%3)*335,y=640+Math.floor(i/3)*195;en(x-6,y,0,.3*u,()=>{pierna(0,0,1,{v:3});ferula(0,0,1)})}}tx('EN MASA',285,220,.75,t,{c:VE})},
 // desde los puestos del frente
 (t)=>{frente(t);p(rec(-60,1380,1200,800),{c:'#7a6a48',sh:1.3});K.estalla(930,1120,.4,(t-.2)%1.4,{se:4});p([[90,1400],[170,960],[700,960],[780,1400]],{c:'#a99a6a',sm:0,sh:2});p([[330,1400],[400,1040],[500,1040],[560,1400]],{c:'#4a4232',sh:.4});p(circ(245,1130,62,24),{c:'#f4eddc',sh:.5});p(rec(230,1086,30,88),{rojo:1,sh:0,e:0});p(rec(201,1115,88,30),{rojo:1,sh:0,e:0});camilla(lerp(1050,720,t/1.8),1600,.8,t,{v:5,f:()=>ferula(90,-40,.36)});tx('DESDE EL FRENTE',285,145,.35,t,{c:AZ})},
 // sobre unas mil fracturas
 (t)=>{cielo('#5f7a78',{tex:'mapa'});for(let i=0;i<60;i++){const u=back((t-.05-i*.02)/.2);if(u>0)roto(100+(i%10)*98,820+Math.floor(i/10)*165,.15*u,{d:20,a:.1,dx:10})}K.let(cnt(0,1000,t,.2,.7).toLocaleString('es-AR'),540,590,190,'#f4eddc',{sh:1});tx('FRACTURAS',285,190,.75,t,{c:AZ})},
 // la mortalidad baja al 16
 (t)=>{cielo('#8fa39a',{tex:'carta'});const k=ss(.55,1.7,t),h=[780,lerp(780,156,k)];linea([[120,1560],[960,1560]],12,'#4a4238');[['ANTES',330,ro,'80%'],['DESPUÉS',750,VE,cnt(80,16,t,.55,1)+'%']].forEach(([n,x,c,v],i)=>{p(rec(x-120,1554-h[i],240,h[i]),{c,sh:1.6});K.let(v,x,1554-h[i]-80,130,c);K.let(n,x,1630,72,'#3a342c')});tx('BAJA AL 16%',285,180,1.45,t,{c:VE})},
 // tambien ayudaron mejores cirugias
 (t)=>{inst(t);pie(MED,t,{ex:'firme',sp:[.12,0,0],hL:[.16,-.4,.36],hR:[-.14,-.4,.38],look:[0,-.5],hd:[.14,0,0]});Q.cam(0,0,1+.05*t,1,()=>{fig([MED.g],{x:540,y:2130,s:920});p(rec(-60,1560,1200,60),{c:'#e9e4d4',sh:1.8});p(rec(-60,1620,1200,500),{c:'#c9c4b4',sh:.4});for(let i=0;i<4;i++)en(230+i*200,1590,1.57+(i-1.5)*.1,.7,()=>{p(rec(-12,-20,24,200),{c:'#8f9ca0'});p([[-12,-20],[12,-20],[6,-110],[-12,-60]],{c:'#dfe6e6',sh:.6})})});tx('MEJORES CIRUGÍAS',285,135,.5,t,{c:AZ})},
 // pero primero habia que llegar vivo a la mesa
 (t)=>{inst(t,{c:'#b9b898'});for(let i=0;i<3;i++)camita(820,1540,0,t);const x=lerp(-300,420,ss(0,1.8,t));camilla(x,1400,.85,t,{v:4,f:()=>ferula(90,-40,.36)});p(rec(800,1330,300,34),{c:'#e9e4d4',sh:1.4});for(const q of[830,1060])p(rec(q,1364,16,250),{c:'#7d8c94',sh:.6});halo(940,1150,360,.5);tx('LLEGAR VIVO',285,190,.65,t,{c:VE})},
 // mas de un siglo despues
 (t)=>{cielo('#b9a47a',{tex:'mapa'});const y=Math.round(lerp(1917,2026,ss(.2,1.2,t)));K.almanaque(540,1010,1.95,'AÑO',y,{z:165,r:Math.sin(t*26)*.01*(t<1.2?1:0)});tx('+100 AÑOS',285,210,.5,t,{c:OR})},
 // todavia se usan ferulas basadas en la misma idea
 (t)=>{const a=ss(0,2.5,t);cielo('#a9c4c0',{tex:'mapa',luz:'#f4fbff'});p(rec(-60,850,1200,150),{c:'#7d8c8a',sh:1});camion(540,860,.85,t,{c:'#f1ece0',v:0});p(rec(300,586,70,26),{c:Math.sin(t*12)>0?'#4f8aca':ro,sh:.6});en(420,1360,0,.95,()=>{pierna(0,0,1,{c:'#4f6a8a'});for(const k of[-1,1])linea([[-320,k*92],[510,k*38]],15,'#dfe6e6');linea([[510,-42],[545,0],[510,42]],15,'#dfe6e6');for(let i=0;i<4;i++)p(rec(-270+i*150,-112+i*14,56,224-i*28),{c:'#d9632c',sh:.9});p(rec(-350,-126,54,252),{c:'#2b3238',sh:1});atada(0,0,1,1)});tx(t<1.2?'TODAVÍA SE USAN':'LA MISMA IDEA',285,t<1.2?145:165,t<1.2?.1:1.3,t,{c:VE})},
 // salvar una vida
 (t)=>{cielo('#c98a4c',{tex:'mapa',luz:'#ffdca8'});halo(540,1000,600,.5);K.corazon(540,1040,1.7,t,1);tx('SALVAR UNA VIDA',285,145,.5,t)},
 // es lograr que algo no se mueva
 (t)=>{const e=ss(.2,3.2,t);cielo('#e0c088',{luz:'#ffd89a',tex:'mapa'});K.sol(540,900,330,'#e8a24c');Q.cam(0,-40*e,1+.1*e,1,()=>{Q.colina(1300,30,33,.7,{c:'#a8925e'});pie(HE,t,{pos:[0,0,0],yaw:.1,ex:t>1.5?{b:.004,a:.25,lid:.08,j:0,w:.022,c:.7}:'calma',look:[0,lerp(-.5,0,ss(.8,1.5,t))],hd:[lerp(.14,0,ss(.8,1.5,t)),0,0],hL:[.2,-.38,.3],hR:[-.2,-.38,.3]});fig([HE.g],{x:540,y:2120,s:880});p(rec(-60,1470,1200,800),{c:'#b9a878',sh:2});p(rec(-60,1470,1200,40),{c:'#6a4426',sh:.6});pierna(440,1640,.96,{v:5});ferula(440,1640,.96);atada(440,1640,.96,1)});tx('QUE NO SE MUEVA',285,145,.75,t,{c:VE});K.fin(ss(4.5,5.3,t))}];
 return K.corre(CORTES,E,[[4.35,'sube'],[10.95,'lado'],[17.0,'sube'],[22.55,'puerta'],[29.4,'iris'],[35.05,'sube'],[43.45,'lado'],[52.45,'sube'],[57.3,'puerta'],[64.1,'lado'],[69.1,'sube'],[73.5,'iris'],[77.95,'puerta']])}
