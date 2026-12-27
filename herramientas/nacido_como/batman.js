var DUR=16;
// murciélago propio (genérico), ancho ~200
const BAT=new Path2D('M0-14 L9-34 L17-14 Q34-20 40-40 Q82-40 104-8 Q82-14 70 10 Q50 0 36 20 Q18 14 0 42 Q-18 14-36 20 Q-50 0-70 10 Q-82-14-104-8 Q-82-40-40-40 Q-34-20-17-14 L-9-34Z');

/* ---------- 1. La cuna ---------- */
function cuna(t){
  const off=t>4.05?(t<4.13||t>4.24&&t<4.3?.25:t>4.3?0:.8):1; // la lámpara titila y se apaga
  const room=layer('room',()=>{cam(mix(1,1.13,ease(t/5)),960,mix(545,515,ease(t/5)));
    g.fillStyle=lin(0,0,0,850,[0,'#26485a'],[1,'#326172']);g.fillRect(-200,-200,2400,1100);
    for(let r=0;r<6;r++)for(let c=0;c<12;c++)at(c*190-60+(r%2)*95,r*165-20,1,0,()=>{g.globalAlpha=.4;
      shape('M0-62 Q34-28 14 0 Q34 28 0 62 Q-34 28-14 0 Q-34-28 0-62Z',0,5,'#6fa3a4');shape('M0-34 Q14-14 0 4 Q-14-14 0-34Z M0 14 Q9 26 0 40 Q-9 26 0 14Z','#6fa3a4');
      shape('M22 0 Q52-22 62 4 Q52 18 44 4 M-22 0 Q-52-22-62 4 Q-52 18-44 4',0,4,'#6fa3a4')});
    // zócalo y piso
    shape(box(-200,770,2400,150),'#5b2c22',6);shape('M-200 790H2200',0,4,'#99583a');for(let i=0;i<13;i++)shape(box(i*180-120,812,140,82,4),'#4b231d',4,'#2a1214');
    g.fillStyle=lin(0,920,0,1200,[0,'#5a2f20'],[1,'#2b1512']);g.fillRect(-200,920,2400,400);shape('M-200 920H2200',0,6);for(let i=0;i<5;i++)shape(`M-200 ${955+i*38+i*i*4}H2200`,0,3,'rgba(20,8,10,.45)');
    shape(circ(960,1045,820,120),'#7c2029',7);shape(circ(960,1045,760,104),0,6,'#d9a441');shape(circ(960,1045,640,82),0,4,'#a8433c');
    // ventana
    at(1610,330,1,0,ventana);
    // retrato familiar
    at(335,300,1,-.015,retrato);
    // mesa y lámpara
    shape(box(110,735,300,34,6),'#7d4129',6);shape('M140 769 V985 M380 769 V985',0,26,INK);shape('M140 769 V985 M380 769 V985',0,14,'#6b3524');
    shape('M225 735 Q205 660 255 640 Q305 660 285 735Z','#d9a441',6);shape('M175 640 L215 520 H295 L335 640Z',off>.5?'#ffe9a8':'#5e6470',6);
    at(355,715,.55,0,()=>{shape(circ(0,0,34),'#2b2b3d',7);shape(BAT,'#2b2b3d',6);});
    crib(t);
  });
  put(room);
  // luz: oscurecer con multiply y sumar focos
  g.save();g.globalCompositeOperation='multiply';g.fillStyle=off>.5?rad(560,560,1500,[0,'#fff3d8'],[.45,'#d8a27c'],[1,'#41293f']):'#27376f';g.fillRect(0,0,W,H);g.restore();
  if(off>.1)glow(235,565,620,'255,190,95',.62*off);
  if(off<.5){glow(1660,230,900,'110,150,255',.35);babyEyes(t)}
  g.save();g.globalCompositeOperation='screen';g.filter='blur(22px)';g.fillStyle=lin(1600,200,900,1000,[0,'rgba(130,170,255,.16)'],[1,'rgba(130,170,255,0)']);g.fill(poly([[1500,90],[1760,130],[1290,1080],[560,1080]]));g.restore();
  dust(t,38,'255,220,160',.55*off);label(1345,600,'TÚ','0 años',seg(t,1.5,1.85),.06,1.25);vignette(.8);
}
let CARA=null; // gesto forzado del bebé
function face(t){if(CARA)return CARA;const look=sm(t,1.1,1.5),blink=(t>2.75&&t<2.87)||t>3.55&&t<3.65;return{open:blink?.06:look,dx:mix(0,-7,sm(t,2.9,3.1)),frown:sm(t,1.5,1.9)}}
var EMBLEMA=BAT; // figura de la cuna y del móvil
function crib(t){
  const wood='#6b3022',lite='#8e4630',gold='#e0ae48';
  shape('M430 640 Q960 340 1490 640 V690 Q960 420 430 690Z',lite,7);
  for(let i=0;i<13;i++)shape(box(495+i*74,560-Math.sin((i+.5)/13*Math.PI)*105,24,320),wood,5);
  at(960,470,.62,0,()=>shape(EMBLEMA,gold,8));
  shape('M455 790 H1465 V905 H455Z','#ece5dc',6);shape(box(520,752,270,92,38),'#fffaf0',6);shape('M1130 785 H1465 V905 H1090Z','#3f4d7d',6);for(let i=0;i<4;i++)shape(`M${1190+i*70} 788 L${1165+i*78} 900`,0,4,'#5f70a6');
  baby(t);
  shape(box(415,865,1090,44,10),lite,7);for(let i=0;i<14;i++)shape(box(465+i*73.5,909,26,150),wood,5);shape(box(415,1040,1090,36,8),lite,7);shape('M430 876H1490',0,5,'rgba(255,200,140,.4)');
  for(const x of[405,1515]){shape(box(x-24,585,48,520,8),lite,7);shape(box(x+6,592,14,500,6),'rgba(40,10,15,.35)');shape(circ(x,560,37),gold,7);shape(circ(x-12,548,9),'#fff0b8')}
  // móvil: giro en perspectiva falsa (escala con el seno)
  shape('M1515 530 Q1530 90 960 96',0,21);shape('M1515 530 Q1530 90 960 96',0,11,gold);shape('M960 96V150',0,5);
  [0,1,2,3].map(i=>{const a=t*.95+i*TAU/4;return{i,x:960+Math.cos(a)*265,z:Math.sin(a)}}).sort((a,b)=>a.z-b.z).forEach(({i,x,z})=>{const y=258+z*16+Math.sin(t*2+i)*6,s=1+z*.18;
    shape(`M960 150 L${x} ${168+z*12}`,0,8,INK);shape(`M960 150 L${x} ${168+z*12}`,0,4,gold);shape(`M${x} ${168+z*12}V${y-20}`,0,3);
    at(x,y,[s*(.72+.28*Math.cos(t*1.4+i)),s],.08*Math.sin(t*2.2+i),()=>{if(i%2==0){shape(EMBLEMA,'#34344d',8);shape('M-60-22 Q-30-30-24-10',0,5,'#62628a');shape(circ(-5,-8,3),'#fff');shape(circ(5,-8,3),'#fff')}
      else if(i==1)shape('M15-46 A46 46 0 1 0 38 26 A38 38 0 0 1 15-46Z','#f5cf5e',7);else shape(poly([...Array(10)].map((_,k)=>{const r=k%2?22:50,q=k*TAU/10-Math.PI/2;return[Math.cos(q)*r,Math.sin(q)*r]})),'#f5cf5e',7)})});
}
function baby(t){const f=face(t),br=Math.sin(t*2.3)*4;at(960,655+br,1,.012*Math.sin(t*1.3),()=>{
  const body=circ(0,215,205,165);shape(body,'#4a5488',13);inside(body,()=>{shape(circ(-60,185,205,185),'#5f6ba6');shape('M-190 175 Q0 285 190 175',0,9,'#e0ae48')});shape(body,0,13);
  for(const s of[-1,1]){shape(circ(s*186,18,33,42),'#eeb08a',12);shape(`M${s*192} 2 Q${s*174} 18 ${s*190} 36`,0,6,'#a85f52')}
  const head=circ(0,0,186,178);shape(head,'#f8c9a2');inside(head,()=>{g.fillStyle='rgba(130,55,85,.40)';const sh=new Path2D;sh.rect(-300,-300,700,700);sh.ellipse(-46,-34,192,184,0,0,TAU);g.fill(sh,'evenodd');
    shape(circ(-108,66,40,24),'rgba(240,100,95,.42)');shape(circ(108,66,40,24),'rgba(240,100,95,.42)');
    shape('M-200-60 Q-150-88-122-122 Q-96-98-62-124 Q-34-96 0-128 Q34-96 62-124 Q96-98 122-122 Q150-88 200-60 V-220 H-200Z','#241b28',9);shape('M-105-142 Q-60-170 0-168',0,10,'#54445c')});shape(head,0,13);
  shape('M-4-172 Q-40-250 22-268 Q84-272 74-222 Q60-188 28-206 Q14-224 34-232',0,27);shape('M-4-172 Q-40-250 22-268 Q84-272 74-222 Q60-188 28-206 Q14-224 34-232',0,13,'#3a2c40');
  for(const s of[-1,1]){const x=s*70;if(f.open<.12)shape(`M${x-31} 22 Q${x} 46 ${x+31} 22`,0,9);else{const eye=circ(x,18,34,38*f.open);shape(eye,'#fffaf2');inside(eye,()=>{shape(circ(x+f.dx,18,26),'#4b83bd');shape(circ(x+f.dx,18,15),INK);shape(circ(x+f.dx-9,7,9),'#fff');shape(circ(x+f.dx+10,29,4),'#fff')});shape(eye,0,8);
      if(f.frown>.05){inside(circ(x,18,38,42),()=>shape(poly([[x-s*50,mix(-60,-6,f.frown)],[x+s*50,mix(-60,-26,f.frown)],[x+s*50,-70],[x-s*50,-70]]),'#eab38e'));shape(`M${x-s*34} ${mix(-20,6,f.frown)} L${x+s*36} ${mix(-20,-13,f.frown)}`,0,9)}}
    shape(`M${x-s*38} ${mix(-44,-18,f.frown)} Q${x} ${mix(-62,-46,f.frown)} ${x+s*42} ${mix(-44,-50,f.frown)}`,0,14,'#241b28')}
  shape('M-9 57 Q0 66 9 57',0,7,'#9c5147');shape(`M-26 ${102+3*f.frown} Q0 ${mix(116,88,f.frown)} 26 ${102+3*f.frown}`,0,9);
})}
function babyEyes(t){ // chiste: a oscuras solo brillan los ojos
  const z=mix(1,1.13,ease(t/5)),cy=mix(545,515,ease(t/5));g.save();cam(z,960,cy);for(const s of[-1,1]){const x=960+s*70,y=674;glow(x,y,100,'200,225,255',.5);shape(`M${x-s*32} ${y-6} L${x+s*34} ${y-24} Q${x+s*36} ${y+34} ${x} ${y+35} Q${x-s*30} ${y+30} ${x-s*32} ${y-6}Z`,'#f4f8ff')}g.restore()}

/* ---------- 2. El callejón (perspectiva real proyectada a 2D) ---------- */
// geometría del callejón: ancho, focal, suelo y horizonte
var AL={L:4.2,f:1050,G:1.9,HY:500,sx:-.9};
function alley(t,cz,pol,ph,lampara=1){const {L,f,G,HY}=AL,P=(x,y,z)=>{const d=Math.max(.35,z-cz);return[W/2+f*x/d,HY+f*y/d]},q=(...a)=>poly(a.map(p=>P(...p))),fog=z=>cl((z-cz-2)/20);
    g.fillStyle=lin(0,0,0,620,[0,'#0a0f27'],[.6,'#2b3565'],[1,'#7a5a78']);g.fillRect(0,0,W,H);
    for(let i=0;i<13;i++){const h=2.5+rnd(i+4)*6;shape(q([-9+i*1.5,G,30],[-7.5+i*1.5,G,30],[-7.5+i*1.5,-h,30],[-9+i*1.5,-h,30]),'#1b2147');for(let j=0;j<h*1.4;j++)if(rnd(i*13+j)>.55){const x=-8.7+i*1.5+(j%3)*.42;shape(q([x,-h+.4+j*.6,30],[x+.2,-h+.4+j*.6,30],[x+.2,-h+.7+j*.6,30],[x,-h+.7+j*.6,30]),'#e9b75c')}}
    glow(W/2,HY+20,420,'255,170,120',.35);
    g.fillStyle=lin(0,HY,0,H,[0,'#4d4663'],[.3,'#2c2f4d'],[1,'#15172b']);g.fillRect(0,HY,W,H);
    for(let z=3;z<30;z+=1.1)shape(q([-L,G,z],[L,G,z],[L,G,z+.03],[-L,G,z+.03]),'rgba(8,8,25,.5)');for(let i=-5;i<=5;i++)shape(q([i*.8,G,.5],[i*.8+.03,G,.5],[i*.8+.03,G,30],[i*.8,G,30]),'rgba(8,8,25,.45)');
    for(const s of[-1,1]){const x=s*L;shape(q([x,G,.4],[x,-13,.4],[x,-13,26],[x,G,26]),lin(s<0?0:W,0,W/2,0,[0,s<0?'#3d2435':'#352238'],[1,'#7b4a55']),0);
      for(let r=0;r<27;r++)for(let c=0;c<24;c++){const z=1+c*1.05+(r%2)*.52,y=G-r*.5,k=rnd(r*31+c+s*5);if(z<cz+.4||k<.3)continue;g.globalAlpha=(1-fog(z))*.9;shape(q([x,y-.06,z],[x,y-.46,z],[x,y-.46,z+.97],[x,y-.06,z+.97]),k>.8?'#8c5052':k>.55?'#5e3444':'#2f1c30')}g.globalAlpha=1;
      for(let c=0;c<5;c++)for(let r=0;r<3;r++){const z=5+c*4+(s>0?1.6:0),y=-1.6-r*3.1,on=rnd(c*5+r+s*3)>.6;const w=q([x,y,z],[x,y-1.8,z],[x,y-1.8,z+1.3],[x,y,z+1.3]);shape(w,on?'#efb552':'#141a36',5);const m=P(x,y,z+.65),n=P(x,y-1.8,z+.65),a=P(x,y-.9,z),b=P(x,y-.9,z+1.3);shape(`M${m}L${n}M${a}L${b}`,0,3);shape(q([x,y+.15,z-.1],[x,y,z-.1],[x,y,z+1.4],[x,y+.15,z+1.4]),'#8d7280',3);if(on)glow(...P(x,y-.9,z+.65),f*2/(z-cz),'255,180,80',.35)}}
    // escalera de incendios
    for(let k=0;k<3;k++){const y=-1.3-k*3.1,x0=-L,x1=-L+1.1;shape(q([x0,y,8.6],[x1,y,8.6],[x1,y,11.4],[x0,y,11.4]),'#17142a',4);g.beginPath();for(let i=0;i<=8;i++){const z=8.6+i*.35;g.moveTo(...P(x1,y,z));g.lineTo(...P(x1,y-.9,z))}g.moveTo(...P(x1,y-.9,8.6));g.lineTo(...P(x1,y-.9,11.4));g.moveTo(...P(x0,y-.9,8.6));g.lineTo(...P(x1,y-.9,8.6));g.moveTo(...P(x1,y,8.8));g.lineTo(...P(x1,y+3,11.2));g.strokeStyle='#17142a';g.lineWidth=5;g.stroke()}
    // farol y cono de luz
    const lp=P(L*.62,-3.2,9.4),lb=P(L,-3.5,9.4);shape(`M${lb} Q${lp[0]+60} ${lp[1]-60} ${lp}`,0,11);const c0=P(AL.sx,G,9.4),r=f*2.5/(9.4-cz);
    // contenedor
    const dz=8,dx=L*.595;shape(q([dx,G,dz],[dx,G-1.35,dz],[L-.1,G-1.35,dz],[L-.1,G,dz]),'#24544f',7);shape(q([dx,G,dz],[dx,G-1.35,dz],[dx,G-1.35,dz+1.9],[dx,G,dz+1.9]),'#357069',7);shape(q([dx-.08,G-1.35,dz-.1],[L,G-1.35,dz-.1],[L,G-1.65,dz+1.9],[dx-.08,G-1.65,dz+1.9]),'#1b3f40',7);
    // charcos
    for(const[x,z,w]of[[-2.1,7.4,1.1],[1.5,6.2,.9],[.2,12,1.6],[-1.5,16,1.3]]){const[a,b]=P(x*L/4.2,G,z),s=f/(z-cz);const pd=circ(a,b,w*s,w*s*.17);shape(pd,'#55618f',3,'rgba(10,12,35,.7)');inside(pd,()=>{glow(a+w*s*.2,b,w*s,pol>.1?(ph?'255,50,60':'70,110,255'):'255,200,120',.6);const k=(t*1.6+x+9)%1;g.globalAlpha=1-k;shape(circ(a,b,w*s*.7*k,w*s*.12*k),0,3,'#c8d8ff')})}
    g.save();g.globalCompositeOperation='multiply';g.fillStyle=rad(c0[0],c0[1]-220,1150,[0,'#fff0d8'],[.35,'#a08aa8'],[1,'#2a2c5a']);g.fillRect(0,0,W,H);g.restore();
    g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(lp[0],lp[1],c0[0],c0[1],[0,'rgba(255,215,140,.62)'],[1,'rgba(255,200,120,.10)']);g.fill(poly([[lp[0]-18,lp[1]],[lp[0]+18,lp[1]],[c0[0]+r,c0[1]],[c0[0]-r,c0[1]]]));g.fillStyle='rgba(255,205,130,.30)';g.fill(circ(c0[0],c0[1],r,r*.2));g.restore();
    shape(`M${lp[0]-34} ${lp[1]+10} Q${lp[0]} ${lp[1]-44} ${lp[0]+34} ${lp[1]+10}Z`,'#2a2438',6);shape(circ(lp[0],lp[1]+12,20,10),'#fff3c0');glow(lp[0],lp[1]+8,190,'255,215,140',.9);
    if(pol){const a=pol*.6;glow(ph?W*.2:W*.8,HY+70,1000,ph?'255,30,50':'40,90,255',a);glow(ph?W*.43:W*.57,HY+20,520,ph?'255,60,70':'80,130,255',a)}
    return{P,s:f/(9.3-cz)}}
function callejon(t){
  const cz=mix(0,2.6,ease(t/4.9)),focus=sm(t,1.9,2.6),pol=sm(t,2.7,3.2),ph=Math.floor(t*4.4)%2;
  const bg=layer('alley',()=>{const A=alley(t,cz,pol,ph),b=A.P(AL.sx,AL.G,9.3);nino(b[0],b[1],A.s/195,t,pol,ph);
    rain(t,170,70,.42,40,.55);
  });
  put(bg,{blur:mix(13,0,focus)});
  // perlas en primer plano, cámara lenta
  const pearls=layer('pearls',()=>{for(let i=0;i<19;i++){const R=20+34*rnd(i+70),x=960+(i-9)*98+60*Math.sin(i*4),dt=t+.55-rnd(i+20)*1.0,y=-260+R*3+dt*(330+R*5)+42*dt*dt+Math.sin(i*2.3)*90;pearl(x+dt*22*Math.sin(i*5),y,R,ph&&pol?1:0,t+i)}});
  put(pearls,{blur:mix(0,11,focus),a:1-sm(t,3.2,3.9)});
  rain(t,55,170,.32,9,.6);label(560,420,'TÚ','8 años',seg(t,2.6,2.95),-.05,1.25);vignette(.88);
}
function pearl(x,y,R,red,s){if(y<-90||y>H+90)return;at(x,y,1,0,()=>{shape(circ(0,0,R),rad(-R*.3,-R*.35,R*1.5,[0,'#fffdf5'],[.4,'#eadfd8'],[.75,'#a797b4'],[1,'#594c78']),R*.13);shape(circ(-R*.36,-R*.4,R*.24,R*.16,-.7),'#fff');shape(`M${-R*.55} ${R*.45} Q0 ${R*.98} ${R*.62} ${R*.34}`,0,R*.1,'rgba(255,205,150,.75)')})}
function nino(x,y,s,t,pol,ph){g.save();g.translate(x,y);g.scale(s,s);
  g.fillStyle='rgba(5,5,20,.6)';g.fill(circ(-30,2,150,22));
  for(const k of[-1,1]){shape(box(k*32-22,-82,44,72,8),'#1d2036',9);shape(`M${k*32-26} -4 q0-28 30-26 q${k>0?36:22} 2 ${k>0?32:24} 26Z`,'#14101a',8)}
  for(const k of[-1,1]){shape(`M${k*62}-212 Q${k*108}-170 ${k*98}-104`,0,48);shape(`M${k*62}-212 Q${k*108}-170 ${k*98}-104`,0,31,'#39406b');shape(circ(k*98,-92,17),'#f2bd96',8)}
  const co=new Path2D('M-66-232 Q0-256 66-232 L88-70 Q0-50-88-70Z');shape(co,'#414a7a');inside(co,()=>shape(box(12,-260,100,210),'rgba(12,10,40,.38)'));shape(co,0,10);shape('M-26-240 L0-192 L26-240Z','#f4efe6',7);shape('M0-218 L-8-190 L0-160 L8-190Z','#a02936',4);shape('M0-160V-66',0,5);for(const v of[-140,-105])shape(circ(14,v,5),'#e0ae48',3);
  const br=Math.sin(t*2)*2;g.translate(0,br);const h=circ(0,-338,112,106);for(const k of[-1,1])shape(circ(k*112,-326,20,26),'#eeb08a',9);shape(h,'#f6c49c');inside(h,()=>{const sh=new Path2D;sh.rect(-200,-500,400,400);sh.ellipse(-30,-352,116,110,0,0,TAU);g.fillStyle='rgba(75,40,95,.48)';g.fill(sh,'evenodd')});shape(h,0,10);
  shape('M-118-330 Q-138-460-14-462 Q132-468 118-326 Q104-352 96-384 Q50-372 22-402 Q-20-366-84-384 Q-104-360-118-330Z','#1e1824',10);shape('M-80-420 Q-44-446 2-442',0,8,'#51435e');
  for(const k of[-1,1]){shape(circ(k*42,-322,17,20),INK);shape(circ(k*42-5,-330,6),'#fff');shape(circ(k*42+5,-314,3.5),'#fff');shape(`M${k*22}-366 L${k*62}-354`,0,8)}
  shape('M-18-272 Q0-286 18-272',0,7);const d=(t*.7)%1;g.globalAlpha=1-d;shape(circ(-46,-296+d*46,6,9),'#bfe2ff',3);g.globalAlpha=1;
  if(pol)shape(ph?'M-112-340 A112 106 0 0 0-70-256 M-70-226 L-88-76':'M112-340 A112 106 0 0 1 70-256 M70-226 L88-76',0,9,ph?'#ff5468':'#6d9bff');g.restore()}

/* ---------- 3. La azotea ---------- */
const flash=(t,...ts)=>ts.reduce((m,a)=>Math.max(m,t<a?0:Math.exp(-(t-a)*7)),0);
function sky(t,fl,shift=0){
  g.fillStyle=lin(0,0,0,H,[0,'#080c26'],[.5,'#263369'],[.85,'#6a4f83'],[1,'#a86a78']);g.fillRect(0,0,W,H);
  glow(1330-shift,330,620,'150,180,255',.55);shape(circ(1330-shift,330,152),'#eceadb');for(const[x,y,r]of[[-60,-40,26],[40,30,36],[-20,75,17],[72,-62,14]])shape(circ(1330-shift+x,330+y,r),'#d2d0c8');
  for(let i=0;i<11;i++){const y=90+i*62,x=((rnd(i+3)*2500+t*(12+i*3))%2700)-400,w=300+rnd(i)*420;g.fillStyle=i%2?'rgba(18,22,58,.78)':'rgba(42,50,100,.62)';const p=new Path2D;for(let k=0;k<7;k++)p.ellipse(x+k*w/6,y,w/9,16+13*Math.sin(k/6*Math.PI)*(1+rnd(i+k)),0,0,TAU);p.roundRect(x-40,y,w+80,20,10);g.fill(p)}
  if(fl>.02){g.fillStyle=`rgba(190,210,255,${fl*.6})`;g.fillRect(0,0,W,H)}}
function city(layerN,base,col,win,sh,hh){for(let i=-1;i<24;i++){const w=78+rnd(i+layerN*40)*70,x=i*98-sh,h=hh*(.45+rnd(i*3+layerN)*.75),y=base-h;shape(box(x,y,w,h+500),col);if(rnd(i+layerN*7)>.55)shape(poly([[x+w*.2,y],[x+w*.5,y-60-60*rnd(i)],[x+w*.8,y]]),col);if(rnd(i+layerN*9)>.7)shape(`M${x+w/2} ${y}V${y-110}`,0,4,col);
    for(let r=0;r<h/30;r++)for(let c=0;c<w/24-1;c++)if(rnd(i*97+r*13+c*5+layerN)>.72)shape(box(x+12+c*23,y+18+r*30,9,14),win)}}
function bolt(x,y,seed,a){g.save();g.globalAlpha=a;g.globalCompositeOperation='screen';for(const[w,c]of[[26,'rgba(120,150,255,.35)'],[8,'#cfe0ff'],[3,'#fff']]){g.beginPath();g.moveTo(x,y);let X=x,Y=y;for(let i=0;i<12;i++){X+=(rnd(seed+i)-.52)*95;Y+=46;g.lineTo(X,Y);if(i%4==2){const s=rnd(seed+i)>.5?1:-1;g.lineTo(X+s*70,Y+50);g.lineTo(X+s*88,Y+105);g.moveTo(X,Y)}}g.lineWidth=w;g.strokeStyle=c;g.stroke()}g.restore()}
function azotea(t){const fl=flash(t,1.35,1.6),k=ease(t/2.9);sky(t,fl,k*30);if(fl>.05)bolt(560,-10,3,cl(fl*1.6));
  city(1,900,'#2b3468','#c99a68',k*40+40,420);city(2,990,'#171d44','#f0bd60',k*90+20,390);
  g.fillStyle=lin(0,650,0,H,[0,'rgba(120,110,180,0)'],[1,'rgba(120,110,180,.35)']);g.fillRect(0,600,W,480);
  // haz con murciélago
  g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(300,1000,560,240,[0,'rgba(255,235,170,.05)'],[1,'rgba(255,235,170,.26)']);g.fill(poly([[275,1000],[305,1000],[700,250],[430,215]]));g.restore();shape(circ(565,232,142,84,.1),'rgba(255,238,180,.72)');at(565,232,1.02,.1,()=>shape(BAT,'#1d2148'));
  g.save();cam(mix(1,1.14,k),960,mix(540,520,k));
  hero(1200,896,t,fl);
  shape('M560 1300 V925 H640 V890 H1700 V925 H1780 V1300Z','#0d0f26');shape('M560 925 H640 V890 H1700 V925 H1780',0,6,'#5d6fae');for(let i=0;i<9;i++)shape(box(670+i*115,945,70,240,6),'#080a1b');
  g.restore();
  rain(t,190,95,.42,2);dust(t,14,'160,190,255',.25);vignette(.75)}
function hero(x,y,t,fl){g.save();g.translate(x,y);const w=(k,a=1)=>Math.sin(t*3.6+k)*20*a;
  const cape=new Path2D(`M-62-428 Q-128-396-150-250 Q${-190+w(0)}-120 ${-300+w(1,1.6)} ${-46+w(2)} Q${-236+w(2)} -62 ${-214+w(3)} ${-6} Q${-166+w(1,.5)} -44 -128 -2 Q-88-40-54 0 H54 Q82-40 118-2 Q140-60 150-250 Q128-396 62-428Z`);
  const head=new Path2D('M-66-415 Q-34-428-36-446 Q-56-470-53-515 L-57-606 L-31-556 Q0-570 31-556 L57-606 L53-515 Q56-470 36-446 Q34-428 66-415 Q0-385-66-415Z');
  for(const p of[cape,head]){g.save();g.translate(7,-4);shape(p,fl>.12?'#f2f6ff':'#7f9ce8',5,fl>.12?'#f2f6ff':'#7f9ce8');g.restore()}
  shape(cape,lin(-200,0,150,0,[0,'#0a0c1f'],[1,'#1a2046']));shape(head,'#0c0e22');
  for(const[a,b,c]of[[-40,-95,-128],[-8,-22,-54],[30,42,54],[52,100,118]])shape(`M${a}-400 Q${b}-220 ${c+w(a,.25)}-20`,0,5,fl>.12?'#5067ad':'#263061');shape('M-62-428 Q0-398 62-428',0,6,'#39488a');g.restore()}

/* ---------- 4. Primer plano ---------- */
function primerPlano(t){const fl=flash(t,0,1.75),k=ease(t/4);
  const bg=layer('bg4',()=>{cam(mix(1.25,1.32,k),1040,520);sky(t+4,fl*.7,0);city(1,930,'#2b3468','#ffbd70',130,520);city(2,1080,'#171d44','#ffd080',60,420)});put(bg,{blur:15});
  g.fillStyle='rgba(8,8,34,.42)';g.fillRect(0,0,W,H);if(fl>.03){g.fillStyle=`rgba(200,215,255,${fl*.35})`;g.fillRect(0,0,W,H)}
  g.save();cam(mix(1,1.07,k),1200,500);busto(1440,540+Math.sin(t*2)*4,t,fl);g.restore();
  rain(t,120,120,.4,5);
  const T=(s,x,y,sz,col,k,f='LoreSerif')=>{if(k<=0)return;g.save();g.globalAlpha=cl(k*1.5);g.translate(x,y+(1-ease(k))*46);g.font=`${sz}px ${f}`;g.textAlign='left';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=26;g.lineWidth=sz*.12;g.strokeStyle=INK;g.strokeText(s,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(s,0,0);g.restore()};
  T('¿Y si hubieras',110,420,92,'#f6efdc',seg(t,.55,.85));T('nacido como',110,520,92,'#f6efdc',seg(t,.7,1));
  const b=seg(t,1.72,1.94);if(b>0){g.save();g.translate(110,680);g.scale(mix(1.5,1,ease(b)),mix(1.5,1,ease(b)));T('BATMAN?',0,0,178,'#ffc93f',1);g.restore()}
  vignette(.82);if(t<.35){g.fillStyle=`rgba(235,242,255,${1-t/.35})`;g.fillRect(0,0,W,H)}
  const o=seg(t,3.65,3.95);if(o){g.fillStyle=`rgba(0,0,0,${o})`;g.fillRect(0,0,W,H)}}
function busto(x,y,t,fl){g.save();g.translate(x,y);const lit=fl>.15,rim=lit?'#eaf1ff':'#7d9cf0';
  // capa y torso
  const cape=new Path2D('M-150 215 Q-420 262-500 700 H500 Q420 262 150 215 Q0 330-150 215Z');g.save();g.translate(9,-8);shape(cape,rim,4,rim);g.restore();shape(cape,'#141833',11);
  const chest=new Path2D('M-205 330 Q-120 268 0 345 Q120 268 205 330 L255 720 H-255Z');shape(chest,'#59607a',10);inside(chest,()=>{shape('M20 330 Q220 280 300 330 V720 H60 Q10 560 20 330Z','rgba(18,16,50,.48)');shape('M0 350V720 M-190 560 Q-90 610 0 565 Q90 610 190 560',0,7,'#2b2e47')});at(0,452,1.25,0,()=>shape(BAT,'#12142a',7));
  shape('M-150 215 Q-330 240-400 420 Q-250 300-165 342 Q-60 300 0 372 Q60 300 165 342 Q250 300 400 420 Q330 240 150 215 Q0 300-150 215Z','#1c2146',10);for(const s of[-1,1])shape(`M${s*120} 250 Q${s*230} 262 ${s*300} 332 M${s*70} 278 Q${s*120} 292 ${s*150} 326`,0,7,'#0b0d22');
  // capucha
  const cowl=new Path2D('M-190 60 Q-206-70-184-150 L-196-390 Q-138-300-112-236 Q0-286 112-236 Q138-300 196-390 L184-150 Q206-70 190 60 Q190 180 150 250 Q0 325-150 250 Q-190 180-190 60Z');
  g.save();g.translate(9,-5);shape(cowl,rim,4,rim);g.restore();shape(cowl,lin(-190,-200,200,150,[0,'#343e70'],[.55,'#222849'],[1,'#11142d']));
  inside(cowl,()=>{shape('M30-300 Q80-120 60 0 Q120 40 130 260 H300 V-400 H190Z','rgba(6,6,26,.48)');shape('M-168-330 Q-140-240-146-150 M168-330 Q140-240 146-150',0,13,'#12152f');shape('M-130-190 Q-70-240 0-242',0,10,lit?'#a9bcff':'#4c5a99')});
  // mandíbula
  const jaw=new Path2D('M-128 84 Q-66 60-34 76 L0 40 L34 76 Q66 60 128 84 Q130 170 96 214 Q52 258 0 260 Q-52 258-96 214 Q-130 170-128 84Z');shape(jaw,'#e0a37f');inside(jaw,()=>{shape('M34 40 L22 130 Q30 200 6 270 H200 V40Z','rgba(60,25,75,.52)');shape('M-140 60 H140 V94 Q60 78 34 98 L0 62 L-34 98 Q-60 78-140 94Z','rgba(50,20,60,.5)')
    for(let i=0;i<46;i++){const a=rnd(i)*200-100,b=178+rnd(i+80)*76;shape(`M${a} ${b}l3 7`,0,2.5,'rgba(60,35,45,.4)')}});shape(jaw,0,9);
  shape('M-50 157 Q-20 146 0 153 Q20 146 52 160',0,9);shape('M-24 184 Q0 190 24 184',0,6,'#8f5349');shape('M-7 224 Q0 232 7 224',0,6,'#8f5349');shape(cowl,0,11);
  // ceño, nariz y ojos
  shape('M-150-62 Q-80-70-24-6 L0-34 L24-6 Q80-70 150-62',0,15,'#0a0c20');shape('M-24-6 L-36 72 M24-6 L36 72 M-16-60 L-8-24 M16-60 L8-24',0,8,'#0a0c20');shape('M-140-80 Q-76-88-22-30',0,6,lit?'#a9bcff':'#4c5a99');
  const o=back(seg(t,.25,.5))*(t>1.5&&t<1.6?.15:1);if(o>.02)for(const s of[-1,1]){glow(s*84,2,150,'190,215,255',.38*o);const h=mix(10,0,o);shape(`M${s*34} ${14+h*.3} Q${s*88} ${-34*o-6} ${s*140} ${-36*o} Q${s*126} ${26*o} ${s*78} ${27*o} Q${s*50} ${26*o} ${s*34} ${14}Z`,'#f7faff',8)}
  g.restore()}

/* ---------- Montaje ---------- */
const CUTS=[[0,cuna,0],[4.8,callejon,.25],[9.4,azotea,.3],[12,primerPlano,0]];
function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';let i=CUTS.length-1;while(CUTS[i][0]>t)i--;const[s,fn,d]=CUTS[i],u=t-s;
  if(d&&u<d){const p=CUTS[i-1],A=layer('A',()=>p[1](t-p[0])),B=layer('B',()=>fn(u));put(A);put(B,{a:ease(u/d)})}else fn(u);
  if(t<.4){g.fillStyle=`rgba(0,0,0,${1-t/.4})`;g.fillRect(0,0,W,H)}}

function ventana(){const win=new Path2D('M-150 330 V-90 Q-150-240 0-240 Q150-240 150-90 V330Z');shape(win,lin(0,-240,0,330,[0,'#0b1438'],[1,'#35518e']),0);
      inside(win,()=>{glow(45,-95,240,'190,210,255',.55);shape(circ(45,-95,47),'#f3f0da');shape(circ(30,-105,9),'#d8d6c2');shape(circ(60,-82,12),'#d8d6c2');
        for(let i=0;i<9;i++){const h=70+rnd(i)*170;shape(box(-160+i*37,330-h,38,h),'#0a1026');for(let j=0;j<h/24-1;j++)if(rnd(i*9+j)>.6)shape(box(-152+i*37+(j%2)*14,342-h+j*24,7,10),'#f2c65a')}});
      shape(win,0,20,'#6b3524');shape(win,0,5);shape('M0-240V330 M-150-60H150 M-150 130H150',0,12,'#6b3524');shape(box(-185,325,370,30,5),'#7d4129',6);
      for(const s of[-1,1])at(0,0,[s,1],0,()=>{const c=new Path2D('M95-300 H245 Q262 60 236 520 Q205 540 178 512 Q200 330 160 170 Q200 40 95-300Z');shape(c,lin(100,0,250,0,[0,'#6d1727'],[.5,'#a02936'],[1,'#5a1020']),6);
        shape('M150-280 Q222 40 205 490 M200-290 Q242 60 226 480',0,4,'rgba(35,5,18,.5)');shape('M160 170 Q205 190 250 165',0,14,'#d9a441')});
      shape(box(-275,-318,550,24,12),'#d9a441',6)}

function retrato(){shape(box(-150,-185,300,370,8),'#d39a35',7);shape(box(-122,-157,244,314),'#4a2f33',5);inside(box(-120,-155,240,310),()=>{g.fillStyle=rad(0,-40,220,[0,'#8f6a55'],[1,'#3a2229']);g.fillRect(-130,-160,260,320);
        shape('M-125 160 Q-120 30-52 26 Q10 30 14 160Z','#22222f',5);shape('M-8 160 Q0 50 52 48 Q110 54 118 160Z','#7d2f4a',5);
        shape(circ(-52,-22,43),'#f0b98e',5);shape('M-96-24 Q-98-72-50-70 Q-4-70-8-22 Q-28-50-52-46 Q-84-46-96-24Z','#241a1e',5);shape('M-66-2 Q-52-10-38-2',0,6,'#241a1e');
        shape('M12 52 Q-2-52 52-48 Q108-50 94 54Z','#5a2c22',5);shape(circ(52,8,38),'#f4c49d',5);shape('M14 0 Q30-40 56-30 Q82-36 92 2 Q70-14 56-18 Q30-14 14 0Z','#5a2c22',4);
        for(const x of[-66,-38,39,65])shape(circ(x,x<0?-22:8,4),INK);shape('M44 22 Q52 29 60 22',0,4);for(let i=0;i<7;i++)shape(circ(26+i*8.6,54+Math.sin(i/6*Math.PI)*17,5.5),'#fff8ea',2)});shape(box(-122,-157,244,314),0,5)}
