// Apertura de Messi rehecha (hasta el título) y dirección del resto.
const ESC5=Z.find(z=>Math.abs(z[0]-P('medio',9.5))<.02);
const RESTOM=Z.filter(z=>z[0]>=P('empecemos',17.8)-.02);Z.length=0;DIR.pap=['#74bdea','#fff','#ffd35a'];DIR.oro='#8fd0f5';
const kRm=i=>kRIV(pielDe(i)),SONM={sonr:.6,ceja:.15,alza1:1};
const bajoM=()=>{estadio({h:1190});for(const[x,s]of[[120,1],[960,-1]]){shape(`M${x} 700L${x+s*20} 150`,0,34);shape(`M${x} 700L${x+s*20} 150`,0,20,'#39437e');shape(box(x-130,40,260,190,16),'#232b58',9);for(let i=0;i<8;i++)shape(circ(x-88+(i%4)*58,92+Math.floor(i/4)*84,24),'#fffbe0',5);glow(x,130,620,'215,230,255',.85)}};
const estr=(x,y,r,a)=>at(x,y,r,a,()=>shape('M0-1.3 L.35-.4 1.3-.3 .55.3 .8 1.2 0 .7-.8 1.2-.55.3-1.3-.3-.35-.4Z','#ffd23f',.25));
/* 1. Un gigante mira hacia abajo... y abajo estás tú */
add2(0,(t,u,d)=>{const m=P('menos',.4),td=P('todos',1.1),C={...clave(t,[[0,{x:540,y:430,z:1.35,r:.03}],[m-.05,{x:540,y:1420,z:1.75,r:-.02},.34,0],[td+.15,{x:540,y:960,z:1.03,r:0},.3,0]]),...golpeC(t,[td+.2,16])};
 fondo(C,.4,'o1',bajoM,3);capa(C,1,()=>{for(const[x,i,s,y]of[[95,1,2.3,1040],[985,2,2.3,1040],[540,0,2.75,1010]])luzC(()=>actor(x,y,s,kRm(i),extra(i),{yaw:(540-x)/800,pitch:-.25,my:1,ceja:.8,sonr:-.45,ojo:.85},{...BASE,...POSES.cruzados,rol:i?0:Math.sin(t*2)*.03}));
  const s=t>td;luzC(()=>actor(540,1475,.92,kA,messiAd,s?{...SONM,mx:0}:{my:-1,pitch:.15,ceja:-.3,ojo:1.15,sonr:.1},{...BASE,...(s?POSES.cadera:{}),pd:[74,172],apd:.25,e:s?.1*Math.exp(-(t-td)*7)*Math.cos((t-td)*20):0}));balon(540+82*.92,1475+226*.92,32,0,Math.sin(t*4)*.3,{sombra:1475+226*.92+32})});
 const k=back(seg(t,m,m+.25))*(1-seg(t,td+.15,td+.35));if(k>0)capa(C,1,()=>{for(const y of[1160,1716])shape(`M390 ${y}h${300*k}`,0,8,'#ffd23f');shape('M410 1175V1700',0,8,'#ffd23f')});vig(.5);barrido(sm(t,P('y',1.9)-.16,P('y',1.9)),1)});
/* 2. Pasa entre las piernas de los gigantes */
add2(P('y',1.9),(t,u,d)=>{const ph=u*15,C={x:540,y:1000,z:1.08+.03*Math.sin(u*3),r:.02*Math.sin(u*2.4),...golpeC(t,[A(2.75),18],[A(3.65),18],[A(4.35),18])};capa(C,.5,()=>desliza('o2',()=>estadio({lat:1,h:900}),u*1250));
 for(let i=0;i<12;i++)shape(`M${W-((rnd(i)*W+u*3800)%(W+600))} ${240+rnd(i+3)*1400}h320`,0,5,'rgba(255,255,255,.28)');
 capa(C,1,()=>{const L=[[1,2.75],[2,3.65],[0,4.35]].map(([i,o])=>{const v=t-A(o);return[i,v,480-v*1150]});const gig=([i,v,x])=>{if(x<-500||x>1600)return;const c=cl((v+.05)/.35);luzC(()=>actor(x,900+c*70,2.15,kRm(i),extra(i),{yaw:-.35,ojo:v>0?1.35:1,boca:v>0?.8:.3,ceja:v>0?-.7:.8,my:1,mx:v>0?.8:-.8},{...BASE,tor:mix(-.12,.34,c),fi:[mix(-1.7,-.2,c),mix(-2.2,.3,c)],fd:[mix(1.7,.3,c),mix(2.2,-.4,c)],tmi:'abierta',tmd:'abierta',pi:[-150,218],pd:[150,218],e:c*.06}))};
  L.forEach(gig);luzC(()=>actor(440,1340-Math.abs(Math.sin(ph))*20,1.12,kA,messiAd,{yaw:.42,ceja:.45,sonr:.5,mx:.5},{...BASE,...corr(ph),tor:.12}));balon(610+Math.sin(ph)*34,1572-Math.abs(Math.cos(ph))*14,34,0,u*12,{sombra:1608});for(let i=0;i<7;i++){const q=(u*3+i/7)%1;shape(circ(390-q*330,1590-Math.sin(q*3)*70,20*(1-q)+5),`rgba(170,215,130,${.7*(1-q)})`)}
  // pierna delantera del gigante por encima: se ve que pasa entre las dos
  L.forEach(([i,v,x])=>{if(x>-500&&x<1600)for(let j=0;j<3;j++)if(v>.1&&v<.8)estr(x+Math.cos(t*7+j*2.1)*150,420+Math.sin(t*7+j*2.1)*40,20,t*4)})});vig(.45);barrido(1-seg(u,0,.16),1)});
/* 3. Tres... no, cinco */
add2(P('te',4.6),(t,u,d)=>{const c=P('cinco',6.9),n=t>c-.05,C={...clave(t,[[0,{x:540,y:1500,z:1.7,r:.02}],[P('persiguen',4.8)+.1,{x:540,y:960,z:1.03,r:0},.35,0],[P('despues',6.2),{x:540,y:830,z:1.7,r:-.02},.25,0],[c-.05,{x:540,y:960,z:1.03,r:0},.14,0]]),...golpeC(t,[c,34])},bob=Math.abs(Math.sin(t*13))*14;fondo(C,.45,'o3',()=>estadio({h:860}),C.z>1.4?6:2);flashes(t,860);
 capa(C,.9,()=>{const L=[[540,0],[210,1],[870,2],[20,3],[1060,5]];L.forEach(([x,i],j)=>{if(j>2&&!n)return;const e=j>2?1-back(cl((t-c)/.22)):0;luzC(()=>actor(x+(x<540?-1:1)*e*420+Math.sin(t*5+i)*12,j>2?1010:930,j>2?1.45:1.3,kRm(i),extra(i),{boca:.8,ceja:.95,ojo:1.1,yaw:(540-x)/900,my:.6},{...BASE,...frente(t*14+i*2)}))})});
 capa(C,1,()=>{const susto=t>P('despues',6.2)&&t<c+.7;luzC(()=>actor(540+Math.sin(t*3)*40,1140,1.62,kA,messiAd,susto?{ojo:1.4,ceja:-.7,mx:Math.sin(t*8)*.9,boca:.35,sonr:-.2}:{...SONM,yaw:Math.sin(t*3)*.2},{...BASE,...frente(t*13)}));balon(560+Math.sin(t*3+.5)*80,1540,52,t*8,.3,{sombra:1592});polvo(540,1590,(t*2)%0.7,6)});
 esc(()=>{g.translate(C.sx,C.sy);golT(n?cl((t-c)*7):cl((t-P('tres',5.2))*7),330,n?'¡5!':'3',n?'#ff6b57':'#ffd23f',n?300:220)});vig(.5)});
/* 4. La montaña de defensas: uno pide refuerzos */
add2(P('deberian',7.7),(t,u,d)=>{const m=P('llamado',8.3),C=clave(t,[[0,{x:540,y:1450,z:1.6,r:-.02}],[P('deberian',7.7)+.12,{x:540,y:960,z:1.03,r:0},.5,0],[m,{x:330,y:1330,z:1.7,r:.02},.22,0],[P('mas',8.8)-.05,{x:540,y:960,z:1.03,r:0},.3,0]]);fondo(C,.45,'o4',bajoM,2);flashes(t,1190,8);
 capa(C,1,()=>{shape(circ(540,1690,520,60),'rgba(4,14,20,.4)');const KO=i=>({boca:.35,ceja:-.8,sonr:-.6,ojo:.5,mx:Math.cos(t*6+i),my:Math.sin(t*6+i)}),X={...BASE,tmi:'abierta',tmd:'abierta'};
  luzC(()=>{actor(560,1500,1.25,kRm(3),extra(3),KO(3),{...X,...SENTADO});J(800,1590,1.25,kRm(2),extra(2),KO(2),{...TIRADO,tor:.1},{r:1.35});J(480,1400,1.2,kRm(5),extra(5),KO(5),{...TIRADO},{r:-1.4});
   actor(230,1500,1.3,kRm(1),extra(1),t>m-.2?{ojo:1.3,ceja:-.9,boca:.35+.4*Math.abs(Math.sin(t*14)),yaw:.2}:KO(1),{...X,...SENTADO,...(t>m-.2?{md:[64,-236],cd:1,tmd:'puno'}:{})});if(t>m-.2)at(230+66*1.3,1500-262*1.3,1.3,.15,()=>shape(box(-13,-44,26,84,8),'#23233a',6))});
  const y=1075-Math.abs(Math.sin(t*6))*8;luzC(()=>actor(620,y,1.1,kA,messiAd,{...SONM,sonr:.9,ojo:.65},{...BASE,fi:[-1.0,-2.0],fd:[1.0,2.0],tmi:'abierta',tmd:'abierta',pd:[74,172],apd:.25}));balon(620+82*1.1,y+226*1.1,38,0,Math.sin(t*3)*.3);
  for(const[x,yy]of[[800,1370],[500,1240],[560,1190]])for(let j=0;j<3;j++)estr(x+Math.cos(t*4+j*2.1)*100,yy+Math.sin(t*4+j*2.1)*26,16,t*3);
  const k=back(seg(t,m,m+.22))*(1-seg(t,P('mas',8.8),P('mas',8.8)+.14));if(k>0)at(335,960,k*.95,-.04,()=>{shape('M-290-90 Q-290-130-250-130 H250 Q290-130 290-90 V60 Q290 100 250 100 H-60 L-130 176 L-120 100 H-250 Q-290 100-290 60Z','#fff',9);txt('¡MANDEN',0,-22,96,'#c3303c','center','LoreSerif');txt('MÁS!',0,72,96,'#c3303c','center','LoreSerif')})});vig(.45)});
/* 5. Medio planeta */
Z.push(ESC5);
/* 6. Muy chico */
add2(P('pero',11.9),(t,u,d)=>{const a=P('muy',14.2),b=P('chico',14.4),C={...clave(t,[[0,{x:540,y:1240,z:1.9,r:.02}],[P('pero',11.9)+.1,{x:540,y:1060,z:1.12,r:0},1.9,0],[a,{x:540,y:960,z:1.03,r:0},.12,0]]),...golpeC(t,[a+.08,40],[b+.1,54])};oscuro('#141230','#3a2e5a');capa(C,.7,()=>foco(540,90,340,1560,.5,'255,230,180'));
 capa(C,1,()=>{shape(circ(540,1560,330,56),'rgba(255,225,170,.35)');const h=t>a+.05,q=h?Math.exp(-(t-a-.05)*3)*Math.sin((t-a)*26)*.12+.12:0;luzC(()=>actor(540,1370,.92,kBAR(),messiNi,h?{ceja:-1,sonr:-.8,ojo:1.1,my:-1,boca:.2}:{ceja:-.4,sonr:-.1,my:u>1.2?-.6:.4,ojo:1},{...BASE,fi:h?[-.9,-2.3]:[-.2,-.1],fd:h?[.9,2.3]:[.2,.1],tmi:h?'abierta':'relax',tmd:h?'abierta':'relax',e:q},{nino:1}));balon(690,1555,38,.2,h?(t-a)*3:.4,{sombra:1595});polvo(540,1590,t-b-.1,10,'255,225,170')});
 for(const[s,o,y,r]of[['MUY',a,470,-.05],['CHICO',b,740,.03]]){const k=cl((t-o)/.1);if(k>0)at(540+C.sx,mix(-300,y,k*k)+C.sy,[1+.12*Math.exp(-(t-o)*9),1-.12*Math.exp(-(t-o)*9)],r,()=>{txt(s,0,14,s=='MUY'?270:300,'#5a1020','center','LoreSerif',40);txt(s,0,0,s=='MUY'?270:300,'#ff6b57','center','LoreSerif',22)})}vig(.7)});
/* 7. Título */
add2(P('y',15.2),(t,u,d)=>{const m=P('messi',16.9),pt=A(16.05),imp=m-.06,C={...clave(u,[[0,{x:540,y:960,z:1.03,r:-.03}],[.02,{x:540,y:980,z:1.14,r:.01},1.4,0]]),...golpeC(t,[pt+.12,16],[m,46])};
 if(t<imp){const k=cl((t-pt)/.28);fondo(C,.4,'o7',bajoM,2);flashes(t,1190,14);capa(C,1,()=>{const z0={...BASE,fi:[-.62,.5],fd:[.62,-.5],tmi:'puno',tmd:'puno'},o=t<pt-.38?z0:mezclaP(z0,chute(ease(k)),ease(cl((t-pt+.38)/.3)));luzC(()=>actor(470,1190,1.65,kA,messiAd,{yaw:.12,ceja:.6,sonr:.25,ojo:.9,my:.2},o))});const q=cl((t-pt-.10)/(imp-pt-.10));if(q<=0)capa(C,1,()=>balon(700,1590,50,.2,.4,{sombra:1640}));else{const e=q*q*q,X=Math.sin(q*3.14)*300;balon(mix(700,540,ease(q))+X,mix(1590,930,ease(q))-Math.sin(q*3.14)*260,mix(56,1250,e),t*7,t*5);}
  vig(.5);esc(()=>{g.globalAlpha=seg(u,.05,.35)*(1-seg(t,imp-.25,imp-.1));txt('¿Y si hubieras nacido como',540,250,82,'#fff4dc','center','LoreSerif',18)})}
 else{const v=t-m,k=back(cl(v/.24+.1));g.fillStyle=lin(0,0,0,H,[0,'#3f9ad8'],[1,'#1d3f8a']);g.fillRect(0,0,W,H);lineas(540,900,'rgba(255,255,255,.5)',t,40,380);const Q={x:540,y:960,z:1.03+v*.05,r:0,...golpeC(t,[m,46])};capa(Q,1,()=>{luzC(()=>actor(540,1700,2.7*mix(.7,1,cl(k)),kA,messiAd,{sonr:.7,ojo:.9,alza1:1,ceja:.2,yaw:Math.sin(t*3)*.08},{...BASE,...POSES.cruzados}));for(let i=0;i<12;i++){const a=i/12*TAU,r=ease(cl(v*2.4))*900;if(v>0&&v<.5)at(540+Math.cos(a)*r,900+Math.sin(a)*r,1,a+v*9,()=>shape(poly([[-46,-30],[34,-44],[50,20],[-10,48]]),i%2?'#fff':'#23233a',8))}});papel(t,60,['#fff','#ffd35a','#8fd0f5'],1.4);esc(()=>{g.translate(Q.sx,Q.sy);txt('¿Y si hubieras nacido como',540,250,82,'#fff4dc','center','LoreSerif',18);at(540,490,k,-.04,()=>{txt('MESSI?',0,12,250,INK,'center','LoreSerif',46);txt('MESSI?',0,0,250,'#fff','center','LoreSerif',28)})});vig(.3);flashB(.9-v*5,'240,250,255')}},'sinSub');
Z.push(...RESTOM);
DIRIGE(4,[{e:'v',c:[[9.5,[540,760,1.5]],[9.8,G_,.5],[10.9,[540,860,1.12],.2]],s:[[9.7,20],[10.4,14],[11,20]],fr:'papel'}]);
DIRIGE(Z.findIndex(z=>z[0]>=P('empecemos',17.8)-.02),[
/* 8*/{e:'i',c:[[17.8,[540,640,1.5]],[18,G_,.9],[20.4,[540,1370,1.5,.02]],[21.4,G_,.4]],fr:'bokeh'},
/* 9*/{e:'i',c:[[23.1,[540,560,1.45]],[23.4,G_,.9],[25.7,[540,1060,1.12],.4]]},
/*10*/{e:'b',c:[[27.6,[340,1250,1.9]],[28.4,G_,.5],[29.2,PRIM(640,1430,2.15,1.3,0),.2]],s:[[27.9,8],[28.4,8],[28.9,8],[29.4,8]]},
/*11*/{e:'b',c:[[29.9,[716,1270,1.7]],[30.6,G_,.5]],fr:'bokeh'},
/*12*/{e:'v',c:[[32.2,[300,1200,1.5]],[32.6,[745,1200,1.5],.3],[33.1,G_,.3]]},
/*13*/{e:'c',c:[[33.7,G_],[35.1,[580,1000,1.15],.25]]},
/*14*/{e:'b',c:[[35.8,[540,560,1.3]],[36,[540,1180,1.3],.35]]},
/*15*/{e:'c',c:[[37.1,[540,960,1.03,-.03]],[37.7,[610,980,1.15,.02],.12]],s:[[37.75,20],[37.95,20],[38.12,22]]},
/*16*/{e:'p',c:[[38.5,[560,1450,1.75]],[39.2,G_,.35]],fr:'bokeh'},
/*17*/{e:'i',c:[[40.8,G_],[41.2,[540,980,1.18],1]],fr:'bokeh'},
/*18*/{e:'c',c:[[42.2,[540,1150,1.4]],[43.4,G_,.9]]},
/*19*/{e:'b',c:[[44.6,[440,1480,1.7]],[45.3,G_,.4],[46.95,G_],[47.4,[540,820,1.18],.8]],s:[[46.42,36]]},
/*20*/{e:'b',c:[[48.2,PRIM(320,1160,1.55,1.5)],[49.2,G_,.4],[50.7,[740,1080,1.6],.3],[51.9,G_,.4]]},
/*21*/{e:'v',c:[[52.7,G_],[54.9,[540,1100,1.25],.3]]},
/*22*/{e:'c',c:[[55.5,[600,1180,1.9]],[56.2,G_,.5]]},
/*23*/{e:'b',c:[[57,PRIM(540,1330,2,1.35)],[57.6,G_,.4]],s:[[58.5,30]]},
/*24*/{e:'p',c:[[59.4,[330,1250,1.8]],[60.3,G_,.6],[62.6,[740,640,1.45],.4]]},
/*25*/{e:'v',c:[[63.5,[540,740,1.5]],[63.8,[540,1250,1.5],.3],[64.5,G_,.12]],s:[[64.58,34]]},
/*26*/{e:'b',c:[[65.7,[540,1380,1.45]],[66.2,G_,.3]]},
/*27*/{e:'b',c:[[67.4,[450,850,1.5]],[68.4,G_,.6],[69.4,[620,1230,1.4],.4],[70.2,[540,760,1.6]],[71.1,G_,.9]]},
/*28*/{e:'z',c:[[73.2,G_],[74,[540,920,1.2],.18]],s:[[74.05,28]],fr:'gente'},
/*29*/{e:'f',s:[[75.32,40],[76.32,40]]},
/*30*/{e:'b',c:[[78,[540,560,1.45]],[78.8,[540,900,1.4],.22],[79.35,[540,1270,1.4],.22],[80,G_,.3]]},
/*31*/{e:'i',c:[[80.6,[540,1250,1.45]],[81,G_,.7]]},
/*32*/{e:'c',s:[[82.95,20],[84.15,22],[85.05,24],[85.95,30]]},
/*33*/{e:'b',c:[[86.6,PRIM(360,1330,1.5,1.4)],[87.3,G_,.5],[88.45,[620,780,1.2],.3]]},
/*34*/{e:'c',c:[[89.6,G_],[90.2,PRIM(540,1330,1.72,1.35),.7]],amb:'lluvia'},
/*35*/{e:'i',c:[[91.1,[540,540,1.5]],[92.1,G_,.9],[93.4,PRIM(540,1215,1.72,1.4),.4]]},
/*36*/{e:'c',c:[[94.4,[540,1450,1.6]],[94.85,G_,.4]]},
/*37*/{e:'f',c:[[95.4,[540,1200,1.35]],[96.1,G_,.8],[97.55,[540,1020,1.3]],[98,G_,.18],[98.7,PRIM(540,1300,1.75,1.3,0),.3]],s:[[98.05,40]],fr:'papel'},
/*38*/{e:'v',c:[[99.5,[540,1000,1.35]],[100,G_,.25]],s:[[100.05,34]],fr:'papel'},
/*39*/{e:'z',c:[[103.1,[540,640,1.35]],[103.5,G_,1],[105,[540,1000,1.25],.8]]},
/*40*/{e:'b',s:[[106.52,40],[107.45,26],[108.32,40],[109.45,26]]},
/*41*/{e:'i',c:[[110.7,[540,1150,1.9]],[111.2,G_,.5]]},
/*42*/{e:'c',c:[[112.4,G_],[113.1,PRIM(540,1340,1.12,1.75)],[113.75,PRIM(330,1270,1.5,1.45)]]},
/*43*/{e:'f',s:[[114.7,46],[115.2,24],[115.5,36]],fr:'papel'},
/*44*/{e:'p',c:[[116.3,[540,1050,1.3]],[116.6,G_,.22],[117.15,PRIM(540,1310,1.8,1.3,0),.3]],s:[[116.75,28]],fr:'papel'},
/*45*/{e:'i',c:[[117.7,[540,1150,1.35]],[118.1,G_,.6]]},
/*46*/{e:'b',c:[[119,[560,1480,1.6]],[119.6,G_,.5],[122.3,PRIM(450,1220,1.75,1.35),.5]]},
/*47*/{e:'i',c:[[123.3,[450,800,1.5]],[124.1,G_,.6],[125.1,G_]]},
/*48*/{e:'b',c:[[126.8,G_],[129.1,[540,1000,1.18],.5],[129.9,G_],[131.5,G_],[133.1,[660,1480,1.6]],[133.7,G_,.4]],s:[[130.68,30],[131.55,14],[131.7,14],[131.83,14],[131.96,16]]},
/*49*/{e:'f'}]);
