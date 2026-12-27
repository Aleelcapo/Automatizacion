// Personajes cabezones paramétricos. Origen en los pies; ~450 de alto con s=1.
const PELO={
 nino(c){shape('M-118-330 Q-138-460-14-462 Q132-468 118-326 Q104-352 96-384 Q50-372 22-402 Q-20-366-84-384 Q-104-360-118-330Z',c,10);shape('M-80-420 Q-44-446 2-442',0,8,'rgba(255,255,255,.22)')},
 adulto(c){shape('M-118-322 Q-142-458-30-470 Q60-492 112-424 Q136-384 118-322 Q108-346 104-378 Q40-384-20-412 Q-60-380-98-372 Q-108-350-118-322Z',c,10);shape('M-70-428 Q-20-458 50-446',0,8,'rgba(255,255,255,.22)')},
 canas(c){for(const k of[-1,1])shape(`M${k*118}-296 Q${k*138}-392 ${k*86}-410 Q${k*98}-366 ${k*102}-330Z`,c,9);shape('M-50-424 Q-16-438 20-434',0,9,'rgba(255,255,255,.5)')},
 dama(c){shape('M-120-300 Q-140-462 0-466 Q140-462 120-300 Q112-352 84-384 Q30-376-10-410 Q-50-372-88-374 Q-112-346-120-300Z',c,10);shape('M-70-428 Q-30-448 20-444',0,8,'rgba(255,255,255,.22)')},
 coletas(c){for(const k of[-1,1]){shape(`M${k*104}-390 Q${k*200}-400 ${k*176}-282 Q${k*150}-262 ${k*138}-300 Q${k*134}-350 ${k*104}-370Z`,c,9);shape(circ(k*110,-382,13),'#d9485a',6)}PELO.dama(c)},
 pincho(c){shape('M-118-326 L-140-392 L-112-396 L-118-458 L-70-436 L-46-494 L-6-450 L42-500 L56-444 L110-464 L102-404 L138-392 L118-326 Q106-350 98-380 L58-368 L30-392 L-8-366 L-44-390 L-84-368 Q-106-350-118-326Z',c,10)},
 guason(c){shape('M-116-330 Q-156-430-96-452 Q-90-512-30-484 Q10-536 56-486 Q118-500 112-438 Q152-414 116-330 Q112-372 78-396 L0-372 L-78-396 Q-112-372-116-330Z',c,10);shape('M-70-440 Q-30-470 20-462',0,8,'rgba(255,255,255,.3)')},
 calvo(){shape('M-60-420 Q-30-436 6-436',0,10,'rgba(255,255,255,.45)')},
 pasamontanas(c){const p=new Path2D('M-116-338 A116 110 0 1 1 116-338 Q116-232 0-226 Q-116-232-116-338Z M-78-324 Q-78-290 0-290 Q78-290 78-324 Q78-356 0-356 Q-78-356-78-324Z');g.fillStyle=c;g.fill(p,'evenodd');g.lineWidth=9;g.strokeStyle=INK;g.stroke(p)}};
function gesto(m,t,o){const bl=(t*.37+(o.id||0)*.31)%1>.965,k2=[-1,1];const E=(x,y=-322,rx=17,ry=20)=>{if(bl)return shape(`M${x-18} ${y} Q${x} ${y+12} ${x+18} ${y}`,0,8);shape(circ(x,y,rx,ry),INK);shape(circ(x-5,y-8,6),'#fff');shape(circ(x+5,y+8,3.5),'#fff')};
  const br=(a,b)=>{for(const k of k2)shape(`M${k*22}-${a} L${k*64}-${b}`,0,9,o.ceja||INK)},mouth=(d,f)=>shape(d,f,8);
  const closed=(up)=>{for(const k of k2)shape(`M${k*42-20}-318 Q${k*42} ${up?-340:-300} ${k*42+20}-318`,0,8)};
  switch(m){
   case'triste':E(-42);E(42);br(368,352);mouth('M-20-270 Q0-286 20-270');break;
   case'llora':closed(false);br(366,350);mouth('M-24-268 Q0-296 24-268 Q0-256-24-268Z','#7a2435');for(const k of k2){const d=(t*1.1+(k>0?.5:0))%1;g.save();g.globalAlpha=1-d;shape(circ(k*50,-300+d*62,7,11),'#bfe2ff',3);g.restore()}break;
   case'feliz':E(-42);E(42);br(362,362);mouth('M-30-288 Q0-248 30-288Z','#7a2435');break;
   case'risa':closed(true);br(372,366);mouth('M-36-292 Q0-232 36-292Z','#7a2435');break;
   case'tierno':closed(true);br(362,358);mouth('M-22-280 Q0-262 22-280');break;
   case'serio':E(-42);E(42);br(350,364);mouth('M-20-272 H20');break;
   case'enojo':E(-42);E(42);br(344,372);mouth('M-24-264 Q0-284 24-264');break;
   case'susto':for(const k of k2){shape(circ(k*42,-322,24,28),'#fff',7);shape(circ(k*42,-320,8),INK)}br(384,374);mouth(circ(0,-268,13,17),'#7a2435');break;
   case'pillo':E(-42,-322,17,13);E(42,-322,17,13);shape('M-64-352L-22-344M22-362Q44-376 64-360',0,9,o.ceja||INK);mouth('M-16-274 Q14-262 32-286');break;
   case'dolor':for(const k of k2)shape(`M${k*58}-338 L${k*30}-322 L${k*58}-306`,0,9);mouth('M-26-268 L-13-278 L0-268 L13-278 L26-268');break;
   default:E(-42);E(42);br(360,360);mouth('M-18-274 Q0-268 18-274')}}
function per(x,y,s,o={},t=0){const{b=1,w=1,coat='#414a7a',pants='#1d2036',shirt='#f4efe6',tie='#a02936',skin='#f6c49c',pelo='nino',hc='#1e1824',m='neutral',falda,man}=o,a=o.a||[[-98,-92],[98,-92]];
  g.save();g.translate(x,y);g.scale(...(Array.isArray(s)?s:[s,s]));
  if(!o.sinSombra){g.fillStyle='rgba(5,5,20,.45)';g.fill(circ(0,2,120*w,18))}
  o.atras&&o.atras();g.save();g.scale(w,b);
  if(falda)shape('M-62-150 L-108-6 Q0 14 108-6 L62-150Z',falda,10);else for(const k of[-1,1]){shape(box(k*32-22,-82,44,76,8),pants,9);shape(`M${k*32-26} -4 q0-26 30-24 q${k>0?36:22} 2 ${k>0?32:24} 24Z`,o.zap||'#14101a',8)}
  const co=new Path2D('M-66-232 Q0-256 66-232 L88-70 Q0-50-88-70Z');shape(co,coat);inside(co,()=>{o.torso&&o.torso();shape(box(14,-260,110,210),'rgba(12,8,40,.30)')});shape(co,0,10);
  if(shirt)shape('M-26-240 L0-190 L26-240Z',shirt,7);if(tie)shape('M0-218 L-9-190 L0-154 L9-190Z',tie,4);o.pecho&&o.pecho();g.restore();
  const Y=-212*b;a.forEach((h,i)=>{if(!h)return;const k=i?1:-1,sx=k*62*w,mx=(sx+h[0])/2+k*26,my=(Y+h[1])/2+8;shape(`M${sx} ${Y}Q${mx} ${my} ${h[0]} ${h[1]}`,0,48);shape(`M${sx} ${Y}Q${mx} ${my} ${h[0]} ${h[1]}`,0,31,man||coat);shape(circ(h[0],h[1]+8,18),o.guante||skin,8)});
  g.translate(0,-232*(b-1)+Math.sin(t*2+(o.id||0))*2.5);if(o.gira)g.rotate(o.gira);
  o.trasPelo&&o.trasPelo();const h=circ(0,-338,112,106);if(!o.sinOreja)for(const k of[-1,1])shape(circ(k*112,-326,20,26),skin,9);
  shape(h,skin);inside(h,()=>{const sh=new Path2D;sh.rect(-200,-500,400,400);sh.ellipse(-30,-352,116,110,0,0,TAU);g.fillStyle='rgba(75,30,85,.32)';g.fill(sh,'evenodd');if(o.rubor)for(const k of[-1,1])shape(circ(k*72,-288,22,13),'rgba(240,90,90,.4)')});shape(h,0,10);
  if(o.antifaz)shape('M-92-338 Q-50-366 0-340 Q50-366 92-338 Q80-292 36-298 Q0-318-36-298 Q-80-292-92-338Z',o.antifaz,7);
  if(o.antifaz){for(const k of[-1,1])shape(`M${k*22}-318 Q${k*46}-342 ${k*68}-332 Q${k*56}-308 ${k*22}-318Z`,'#fff',3);shape({feliz:'M-28-280 Q0-248 28-280Z',serio:'M-20-268 H20'}[m]||'M-16-272 Q14-260 30-280',m=='feliz'?'#7a2435':0,8)}else gesto(m,t,o);
  if(o.bigote)shape('M0-296 Q-22-308-52-282 Q-26-272 0-284 Q26-272 52-282 Q22-308 0-296Z',o.bigote,6);
  if(o.lentes){for(const k of[-1,1])shape(circ(k*43,-322,31),'rgba(210,235,255,.22)',7);shape('M-12-326Q0-334 12-326',0,7)}
  PELO[pelo]?.(hc);o.cara&&o.cara();g.restore()}
// Elenco
const EL={
 bruceNino:{},
 bruce:{b:1.3,w:1.06,pelo:'adulto',coat:'#262b45',m:'serio'},
 alfred:{id:1,b:1.32,pelo:'canas',hc:'#c9c5cf',ceja:'#77717f',coat:'#1f2130',tie:0,skin:'#f3c6a4',bigote:'#8a8490',m:'tierno',pecho(){shape('M-24-222 L0-210 L-24-196Z M24-222 L0-210 L24-196Z',INK,4)}},
 thomas:{id:2,b:1.32,w:1.06,pelo:'adulto',hc:'#2b2228',coat:'#3d4457',tie:'#2f6f8f',bigote:'#2b2228',m:'feliz'},
 martha:{id:3,b:1.22,w:.94,pelo:'dama',hc:'#6b2f24',coat:'#7d2f4a',falda:'#7d2f4a',shirt:0,tie:0,skin:'#f8cfae',m:'tierno',rubor:1,atras(){g.save();g.translate(0,-51);shape('M-118-340 Q-150-220-104-206 H104 Q150-220 118-340Z','#5a2620',9);g.restore()},pecho(){for(let i=0;i<9;i++)shape(circ(-40+i*10,-228+Math.sin(i/8*Math.PI)*34,8),'#fffaf0',3)}},
 gordon:{id:4,b:1.3,w:1.1,pelo:'adulto',hc:'#8a4a2a',coat:'#2d4170',tie:'#1a2340',bigote:'#8a4a2a',m:'triste',lentes:1,pecho(){shape(poly([...Array(10)].map((_,k)=>{const r=k%2?8:17,q=k*TAU/10-Math.PI/2;return[-42+Math.cos(q)*r,-176+Math.sin(q)*r]})),'#e0ae48',4)}},
 gordonViejo:{id:4,b:1.3,w:1.12,pelo:'adulto',hc:'#b9b2b4',coat:'#8a6844',tie:'#5a2a30',bigote:'#b9b2b4',m:'serio',lentes:1},
 guason:{id:5,b:1.34,w:.95,pelo:'guason',hc:'#3f9a4a',skin:'#f1efe9',coat:'#5b2a7a',pants:'#43205c',shirt:'#e08a2c',tie:'#2f7a44',ceja:'#2b6a34',m:'risa',cara(){shape('M-62-292 Q0-214 62-292 Q0-262-62-292Z','#c4202f',7);shape('M-44-276 Q0-244 44-276',0,5,'#fff')}},
 bane:{id:6,b:1.5,w:1.75,pelo:'calvo',coat:'#4a3a34',pants:'#2b2a30',shirt:0,tie:0,skin:'#d9a27c',m:'enojo',guante:'#3a2f2c',a:[[-190,-150],[190,-150]],cara(){shape('M-112-330 Q-108-448 0-446 Q108-448 112-330 L70-352 L0-338 L-70-352Z','#26242c',9);shape('M-58-300 H58 L46-236 H-46Z','#3a3942',8);for(let i=0;i<4;i++)shape(`M${-33+i*22}-290V-246`,0,6,'#b9bcc8')}},
 dick:{id:7,pelo:'pincho',hc:'#17141f',coat:'#c4313c',shirt:'#f0c24a',tie:0,pants:'#2d6a48',m:'triste'},
 robin(id,o={}){return{id,pelo:'nino',hc:'#1a1620',coat:'#c4313c',shirt:0,tie:0,pants:'#2d6a48',man:'#2d8a52',guante:'#2d6a48',antifaz:'#1c3b2c',m:'feliz',atras(){shape('M-60-232 Q-150-120-120-14 Q0 14 120-14 Q150-120 60-232Z','#e0b030',9)},pecho(){shape(circ(-40,-186,17),'#17141f',4);g.fillStyle='#f0c24a';g.font='26px LoreSerif';g.textAlign='center';g.fillText('R',-40,-177)},...o}},
 nina:{id:9,b:.95,w:.92,pelo:'coletas',hc:'#4a2a1e',coat:'#b8893a',falda:'#b8893a',shirt:0,tie:0,skin:'#d99f76',m:'triste'},
 maton:{id:10,b:1.2,w:1.15,pelo:'pasamontanas',hc:'#3a3a48',coat:'#4b4a3a',shirt:'#8a8a90',tie:0,m:'pillo'}};
// Batman cabezón de frente
function bat(x,y,s,o={},t=0){const a=o.a||[[-104,-120],[104,-120]],w=k=>Math.sin(t*3+k)*9;g.save();g.translate(x,y);g.scale(...(Array.isArray(s)?s:[s,s]));const b=1.3,Y=-212*b;
  g.fillStyle='rgba(5,5,20,.5)';g.fill(circ(0,2,150,20));
  if(!o.sinCapa){const c=`M-70 ${Y-24} Q-190 ${Y+90} ${-176+w(0)} -10 Q${-140+w(1)}-34-112-4 Q-80-32-46 0 H46 Q80-32 112-4 Q${140+w(2)}-34 ${176+w(3)} -10 Q190 ${Y+90} 70 ${Y-24}Z`;shape(c,'#141833',10);}
  g.save();g.scale(1.08,b);for(const k of[-1,1]){shape(box(k*34-24,-86,48,60,8),'#59607a',8);shape(`M${k*34-28}-42 H${k*34+28} V-4 H${k*34-28+(k<0?-10:0)}Z`,'#1c2146',8)}
  const co=new Path2D('M-72-234 Q0-256 72-234 L84-70 Q0-54-84-70Z');shape(co,'#666d88');inside(co,()=>shape(box(12,-260,120,210),'rgba(12,8,40,.34)'));shape(co,0,10);shape('M-86-94 Q0-78 86-94 L88-70 Q0-52-88-70Z','#e0ae48',7);at(0,-168,.52,0,()=>shape(BAT,'#12142a',5));g.restore();
  a.forEach((h,i)=>{if(!h)return;const k=i?1:-1,mx=(k*70+h[0])/2+k*28,my=(Y+h[1])/2+8,p=`M${k*70} ${Y}Q${mx} ${my} ${h[0]} ${h[1]}`;shape(p,0,52);shape(p,0,34,'#59607a');shape(circ(h[0],h[1]+6,23),'#1c2146',8)});
  g.translate(0,-232*.3+Math.sin(t*2)*2.5);shape('M-84-214 Q0-262 84-214 Q60-176 0-190 Q-60-176-84-214Z','#1c2146',9);
  const h=new Path2D('M-116-330 Q-122-380-108-404 L-116-512 L-62-444 Q0-462 62-444 L116-512 L108-404 Q122-380 116-330 Q112-232 0-230 Q-112-232-116-330Z');shape(h,'#2a3260');inside(h,()=>{shape('M20-520 Q60-360 40-220 H200 V-520Z','rgba(6,6,26,.42)');shape('M-88-410 Q-50-436 0-436',0,8,'#5a69ab')});
  const j=new Path2D('M-80-296 Q-40-306-22-298 L0-318 L22-298 Q40-306 80-296 Q74-240 0-238 Q-74-240-80-296Z');shape(j,'#e9ae88');inside(j,()=>shape(box(18,-330,90,110),'rgba(60,20,70,.35)'));shape(j,0,7);shape(o.boca||'M-20-266 Q0-272 20-264',0,8);shape(h,0,10);
  for(const k of[-1,1])shape(o.triste?`M${k*20}-342 Q${k*46}-352 ${k*78}-328 Q${k*62}-314 ${k*30}-318Z`:`M${k*18}-324 Q${k*50}-358 ${k*80}-354 Q${k*72}-318 ${k*42}-318Z`,'#f7faff',6);shape(o.triste?'':'M-92-366 L-20-338 M92-366 L20-338',0,9,'#0a0c20');g.restore()}
// Silueta con borde de luz de cualquier dibujo
function sil(fn,col='#0b0d20',rim,dx=6,dy=-4,name='sil'){const m=g.getTransform();const c=layer(name,()=>{g.setTransform(m);fn();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,W,H)});
  if(rim){const r=layer(name+'r',()=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=rim;g.fillRect(0,0,W,H)});g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(r,dx,dy);g.restore()}put(c)}
function globo(x,y,txt,k,{px=0,s=1,dir=1}={}){if(k<=0)return;const L=txt.split('\n');at(x,y,s*back(k),0,()=>{g.font='44px LoreSans';g.textAlign='center';const w=Math.max(...L.map(l=>g.measureText(l).width))+70,h=L.length*50+40;const p=new Path2D;p.roundRect(-w/2,-h/2,w,h,34);const q=poly([[px-22,h/2-6],[px+22,h/2-6],[px+dir*40,h/2+58]]);shape(q,'#fff',7);shape(p,'#fff',7);shape(q,'#fff');g.fillStyle=INK;L.forEach((l,i)=>g.fillText(l,0,-h/2+58+i*50))})}
// Mano abierta/cerrada (k: 0 puño, 1 abierta)
function mano(x,y,s,k,skin='#f6c49c',manga='#414a7a',perla=true,t=0){at(x,y,s,0,()=>{const sh='rgba(80,30,80,.28)';shape('M-120 190 L-150 640 H150 L120 190Z',manga,13);
  for(let i=0;i<4;i++){const X=-105+i*70,len=[150,190,182,138][i]*k,a=(i-1.5)*.10*k;at(X,-70,1,a,()=>{shape(`M0 20 V${-len-18}`,0,84);shape(`M0 20 V${-len-18}`,0,60,skin);if(k>.6)shape(`M-20 ${-len*.45} Q0 ${-len*.45+8} 20 ${-len*.45}`,0,5,sh)})}
  const p=new Path2D('M-150-60 Q-150-110 0-108 Q150-110 150-60 L132 170 Q120 240 0 240 Q-120 240-132 170Z');shape(p,skin,13);inside(p,()=>{shape('M60-120 Q30 80 90 260 H200 V-120Z',sh)});
  if(k>.5)shape('M-110 10 Q-20 70 20 200 M-100-40 Q0-10 110-50',0,6,sh);if(perla&&k>.25){glow(0,40,240,'255,240,215',.7*k);pearl(0,40+Math.sin(t*3)*2,46,0,t)}
  shape(`M130 110 Q${mix(60,230,k)} ${mix(60,40,k)} ${mix(-70,232,k)} ${mix(20,-70,k)}`,0,88);shape(`M130 110 Q${mix(60,230,k)} ${mix(60,40,k)} ${mix(-70,232,k)} ${mix(20,-70,k)}`,0,64,skin);
  if(k<.5)for(let i=0;i<4;i++){shape(box(-140+i*70,-120,70,130,30),skin,11)}if(k<.5){shape(`M130 130 Q60 70-60 60`,0,88);shape(`M130 130 Q60 70-60 60`,0,64,skin)}})}
