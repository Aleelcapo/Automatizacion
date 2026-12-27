// Base común de los videos verticales 1080x1920: tiempos, fondos, luz, subtítulos y montaje
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const A=o=>INI+o+INS.reduce((s,[a,d])=>s+(o>a+.05?d:0),0);              // segundo de la narración -> segundo del video
const P=(w,desde,fin)=>{const q=PAL.find(p=>p[0]>=desde-.02&&nz(p[2])==w);if(!q)throw Error('palabra '+w+' '+desde);return A(q[fin?1:0])};
const FINVOZ=A(PAL.at(-1)[1]);var DUR=FINVOZ+8.6;
AL={L:2.75,f:1500,G:1.9,HY:830,sx:0};
const S1=1.18,cache=new Map; // fondos fijos: se dibujan una vez y se reutilizan
function still(n,fn,blur=0){let c=cache.get(n);if(!c){c=document.createElement('canvas');c.width=W*S1;c.height=H*S1;const o=g;g=c.getContext('2d');g.scale(S1,S1);fn();g=o;
  if(blur){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.filter=`blur(${blur}px)`;x.drawImage(c,-40,-40,c.width+80,c.height+80);c=d}
  cache.set(n,c);if(cache.size>7)cache.delete(cache.keys().next().value)}g.drawImage(c,0,0,W,H)}
const zoom=(a,b,u,d,x=540,y=860)=>cam(mix(a,b,ease(cl(u/d))),mix(540,x,ease(cl(u/d))),mix(960,y,ease(cl(u/d))));
const esc=fn=>{g.save();fn();g.restore()};
const mul=(x,y,r,...c)=>esc(()=>{g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.fillStyle=rad(x,y,r,...c.map((k,i)=>[i/(c.length-1),k]));g.fillRect(0,0,W,H)});
const vig=(a=.7)=>esc(()=>{g.setTransform(1,0,0,1,0,0);g.translate(W/2,H/2);g.scale(.62,1);g.fillStyle=rad(0,0,1150,[0,'rgba(0,0,0,0)'],[.55,'rgba(0,0,0,0)'],[1,`rgba(4,2,10,${a})`]);g.fillRect(-W,-H,2*W,2*H)});
const lluvia=(t,n,l,a,sl=1)=>esc(()=>{g.scale(1,1.45);rain(t,n,l,a,3,sl)});
const txt=(s,x,y,sz,c='#fff',al='center',f='LoreSans',lw=0)=>{g.font=`${sz}px ${f}`;g.textAlign=al;if(lw){g.lineJoin='round';g.lineWidth=lw;g.strokeStyle=INK;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const sello=(s,x,y,k,r=-.12,sz=70,c='#c3202f')=>{if(k<=0)return;at(x,y,mix(2.2,1,ease(cl(k))),r,()=>{g.globalAlpha=cl(k*2);g.font=`${sz}px LoreSans`;const w=g.measureText(s).width+44;shape(box(-w/2,-sz*.72,w,sz*1.12,10),0,8,c);txt(s,0,sz*.2,sz,c)})};
const tag=(x,y,a,b,t,t0,r=-.05,s=1.35)=>label(x,y,a,b,seg(t,t0,t0+.3),r,s);
const flashB=(k,c='235,242,255')=>{if(k>.01){g.fillStyle=`rgba(${c},${k})`;g.fillRect(0,0,W,H)}};
const negro=k=>flashB(k,'0,0,0');
const llama=(x,y,s,t,id=0)=>at(x,y,s,0,()=>{for(const[c,k]of[['#e8542b',1],['#f9a23a',.68],['#ffe28a',.36]]){const w=Math.sin(t*11+id)*9*k,h=(150+18*Math.sin(t*8+id*2))*k;shape(`M${-46*k} 0 Q${-60*k} ${-h*.5} ${w} ${-h} Q${62*k} ${-h*.45} ${46*k} 0 Q0 ${22*k} ${-46*k} 0Z`,c,k==1?6:0)}});

/* ---- Fondos ---- */
function pared(a='#26485a',b='#326172',m='#6fa3a4'){g.fillStyle=lin(0,0,0,1200,[0,a],[1,b]);g.fillRect(0,0,W,H);for(let r=0;r<8;r++)for(let c=0;c<7;c++)at(c*190+(r%2)*95-40,r*165+30,1,0,()=>{g.globalAlpha=.36;shape('M0-62 Q34-28 14 0 Q34 28 0 62 Q-34 28-14 0 Q-34-28 0-62Z',0,5,m);shape('M0-34 Q14-14 0 4 Q-14-14 0-34Z M0 14 Q9 26 0 40 Q-9 26 0 14Z',m)});
  shape(box(-20,1080,1120,190),'#5b2c22',6);shape('M0 1102H1080',0,4,'#99583a');for(let i=0;i<7;i++)shape(box(i*170-20,1126,132,118,4),'#4b231d',4,'#2a1214');g.fillStyle=lin(0,1270,0,1920,[0,'#5a2f20'],[1,'#22100f']);g.fillRect(0,1270,W,700);shape('M0 1270H1080',0,6);for(let i=0;i<8;i++)shape(`M0 ${1310+i*44+i*i*7}H1080`,0,3,'rgba(20,8,10,.45)')}
function skyV(t,fl=0,mx=740,my=380,luna=1){g.fillStyle=lin(0,0,0,1500,[0,'#080c26'],[.5,'#263369'],[.85,'#6a4f83'],[1,'#a86a78']);g.fillRect(-100,-100,W+200,H+200);for(let i=0;i<60;i++){g.fillStyle=`rgba(230,235,255,${.25+.5*rnd(i+3)})`;g.fillRect(rnd(i)*W,rnd(i+60)*900,3,3)}
  if(luna){glow(mx,my,620,'150,180,255',.55);shape(circ(mx,my,165),'#eceadb');for(const[x,y,r]of[[-60,-40,26],[40,30,36],[-20,75,17],[72,-62,14]])shape(circ(mx+x,my+y,r),'#d2d0c8')}
  for(let i=0;i<9;i++){const y=150+i*105,x=((rnd(i+3)*1700+t*(12+i*3))%1900)-400,w=300+rnd(i)*380;g.fillStyle=i%2?'rgba(18,22,58,.75)':'rgba(42,50,100,.55)';g.beginPath();for(let k=0;k<7;k++){g.ellipse(x+k*w/6,y,w/9,16+13*Math.sin(k/6*Math.PI)*(1+rnd(i+k)),0,0,TAU)}g.roundRect(x-40,y,w+80,20,10);g.fill()}flashB(fl*.5,'190,210,255')}
const ciudadV=(b1=1250,h1=620)=>{city(1,b1,'#2b3468','#c99a68',60,h1);city(2,b1+130,'#171d44','#f0bd60',30,h1*.8)};
function callejonV(n,t,cz,o={}){const f=()=>alley(t,cz,o.pol||0,o.ph||0);if(o.vivo)f();else still(n,f,o.blur)}
function lampara(x,y,s,on){at(x,y,s,0,()=>{shape('M-32 0 Q-52-75-2-95 Q48-75 28 0Z','#d9a441',7);shape('M-82-95 L-42-215 H38 L78-95Z',on?'#ffe9a8':'#5e6470',7)});if(on)glow(x,y-150*s,560*s,'255,190,95',.7)}
function mesaTela(y=1130){shape(poly([[-40,y],[1120,y],[1200,1960],[-120,1960]]),'#6b2430',9);shape(poly([[-40,y],[1120,y],[1130,y+70],[-50,y+70]]),'#efe6da',8);for(let i=0;i<13;i++)shape(`M${-30+i*92} ${y+70} q46 46 92 0Z`,'#efe6da',6)}
const plato=(x,y)=>{shape(circ(x,y,76,20),'#fff',7);shape(circ(x,y-2,48,11),0,5,'#c9bcc4')};
const vela=(x,y,t)=>{shape(box(x-9,y-110,18,110,5),'#fff4dc',6);shape(circ(x,y,38,11),'#d9a441',6);llama(x,y-110,.3,t,x);glow(x,y-140,230,'255,190,100',.5)};
function salon(){pared('#33263f','#4b3450','#8d6b8f');for(const x of[215,865])at(x,470,1.05,0,ventana);at(540,240,1,0,()=>{shape('M0-300V-40',0,9);shape('M-190 0 Q0 90 190 0',0,20);shape('M-190 0 Q0 90 190 0',0,10,'#d9a441');for(let i=0;i<5;i++){const x=-190+i*95,y=[0,34,45,34,0][i];shape(box(x-8,y-62,16,56,4),'#fff4dc',5);shape(circ(x,y-76,9,16),'#ffd36b',4)}})}
const POL=t=>Math.floor(t*4.4)%2;
function luzPol(t,a=.5){const p=POL(t);glow(p?60:1020,900,900,p?'255,30,50':'40,90,255',a)}
function pozoFondo(){g.fillStyle='#0c0b1c';g.fillRect(0,0,W,H);for(let r=0;r<26;r++)for(let c=0;c<9;c++){const y=r*78,x=c*140+(r%2)*70-60,k=rnd(r*9+c);shape(box(x,y,132,70,20),['#262444','#2e2b4f','#221f3b'][k*3|0],5,'#0b0a18')}
  const o=new Path2D;o.rect(0,0,W,H);o.ellipse(540,960,430,1150,0,0,TAU);g.fillStyle='rgba(5,4,16,.62)';g.fill(o,'evenodd');shape(circ(540,-10,330,120),'#a9c4ee',16,'#14122a');shape(poly([[0,1390],[1080,1360],[1080,1920],[0,1920]]),'#1a1730',8);for(let i=0;i<14;i++)shape(circ(rnd(i)*1080,1400+rnd(i+7)*60,40+rnd(i)*50,22),'#292645',6)}
const haz=(a=.3,x=540)=>esc(()=>{g.globalCompositeOperation='screen';g.filter='blur(14px)';g.fillStyle=lin(0,0,0,1450,[0,`rgba(180,205,255,${a*1.5})`],[1,`rgba(180,205,255,${a*.25})`]);g.fill(poly([[x-200,0],[x+200,0],[x+330,1420],[x-330,1420]]))});
const ojos=(x,y,s,k,c='#ffd75e')=>{if(k<=0)return;for(const q of[-1,1])shape(circ(x+q*17*s,y,10*s,13*s*k),c);for(const q of[-1,1])shape(circ(x+q*17*s,y,4*s,6*s*k),INK)};
const vuela=(x,y,s,t,id=0,c='#14122a')=>at(x,y,[s,s*(.55+.45*Math.sin(t*15+id*2))],.1*Math.sin(t*3+id),()=>shape(BAT,c,5));

function dosCallejon(t,n,fn){still(n,()=>alley(3,1.2,0,0),13);fn()}
function contenedor(x,y,tapa){at(x,y,1,0,()=>{shape(poly([[-250,-270],[250,-270],[225,0],[-225,0]]),'#2c6b62',12);for(let i=0;i<4;i++)shape(`M${-160+i*105}-240V-30`,0,12,'#1f4f4a');shape(box(-275,-300,550,48,8),'#357f74',10);if(tapa)at(-265,-290,1,tapa,()=>shape(box(0,-30,540,30,8),'#1f4f4a',9))})}

/* ---- Montaje: add(segundo de la narración, función(t global, u local, d duración), "sinSub") ---- */
const Z=[];const add=(o,fn,x=0)=>Z.push([typeof o=='number'?A(o):o[0],fn,x]);
function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';let i=Z.length-1;while(i&&Z[i][0]>t)i--;const f=Z[i],e=Z[i+1]?.[0]??DUR;esc(()=>f[1](t,t-f[0],e-f[0]));g.setTransform(1,0,0,1,0,0);if(f[2]!='sinSub')subs(t);if(t<.35)negro(1-t/.35)}
// Subtítulos: grupos cortos, la palabra dicha en dorado. Se cortan en la puntuación.
const SUB=[];{let c=[];const cierra=()=>{if(c.length)SUB.push(c);c=[]};for(const p of PAL){if(c.length&&(c.map(q=>q[2]).join(' ')+' '+p[2]).length>21)cierra();c.push(p);if(/[.,?!:…]$/.test(p[2]))cierra()}cierra()}
function subs(t){const i=SUB.findLastIndex(c=>A(c[0][0])<=t+.03);if(i<0)return;const c=SUB[i],fin=A(c.at(-1)[1]),nx=SUB[i+1]?A(SUB[i+1][0][0]):fin+.5;if(t>Math.min(fin+.45,nx))return;const k=back(cl((t-A(c[0][0])+.03)*8));esc(()=>{g.translate(540,1610);g.scale(mix(.85,1,k),mix(.85,1,k));g.font='84px LoreSans';const s=c.map(p=>p[2]),sp=20,w=s.map(x=>g.measureText(x).width),W0=w.reduce((a,b)=>a+b)+sp*(s.length-1);let q=Math.min(1,960/W0);g.scale(q,q);let x=-W0/2;s.forEach((v,j)=>{const on=t>=A(c[j][0])-.03&&(j==c.length-1||t<A(c[j+1][0])-.03);txt(v,x,0,84,on?'#ffd23f':'#fff','left','LoreSans',20);x+=w[j]+sp})})}
