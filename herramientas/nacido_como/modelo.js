// Láminas de modelo base (personaje neutro original) para diseñar héroes nuevos. t<1: cabezas; t>=1: poses.
DUR=2;
const PI_={piel:'#d9a27c',claro:'#f6cba6',som:'#a8645a',osc:'#5c3450',hc:'#3a2a3e',iris:'#6a7a4a',iris0:'#2a3220',pelo:PEINADO.corto};
const BASE={torso:'#8a93a8',pant:'#6b748a',zapato:'#4a5266',mano:'#4a5266',piel:'#c08a6c',dib(d,w){shape(`M${d}-190V40M-90-60Q0-46 90-60`,0,2.5,'rgba(30,34,60,.35)')}};
const fondo=()=>{g.fillStyle=lin(0,0,0,H,[0,'#27304f'],[1,'#141a30']);g.fillRect(0,0,W,H);for(let i=0;i<20;i++)shape(`M0 ${i*100}H1080M${i*100} 0V1920`,0,1.5,'rgba(255,255,255,.05)')};
const pie=(s,x,y)=>txt(s,x,y,40,'#e6eaf6');
draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;fondo();
  if(t<1){txt('MODELO BASE · CABEZA',540,100,70,'#ffd873','center','LoreSerif');
    [['Izquierda',-.42,0],['Frente',0,0],['Derecha',.42,0],['Hacia abajo',.2,-.35]].forEach(([n,yaw,pitch],i)=>{const x=150+i*260;luz(()=>at(x,330,1.12,0,()=>rostro({...PI_,yaw,pitch},.1)),{borde:[[-4,3,'#8fb4ff',.6]]});pie(n,x,520)});
    [['Feliz',{sonr:.95,boca:.3,alza:.3}],['Decidido',{ceja:1,sonr:-.2}],['Triste',{ceja:-1,sonr:-.8,my:.5}],['Susto',{ojo:1.35,boca:.9,alza:1,ceja:-.6}],['Pícaro',{sonr:.75,ceja:.5,mx:.9,ojo:.75}],['Cansado',{ojo:.45,sonr:-.3,ceja:-.5}]].forEach(([n,o],i)=>{const x=200+(i%3)*340,y=790+Math.floor(i/3)*430;luz(()=>at(x,y,1.42,0,()=>rostro({...PI_,yaw:i%2?-.22:.22,...o},.1)),{borde:[[-4,3,'#8fb4ff',.6]]});pie(n,x,y+215)});
    [['Joven',{pelo:PEINADO.joven,hc:'#8a5a2a',piel:'#f0bd98',claro:'#ffe2c8'}],['Rizos',{pelo:PEINADO.rizado,hc:'#20161c',piel:'#8f5a3c',claro:'#b97a54',som:'#6a3a32',osc:'#36203a'}],['Gorro',{pelo:PEINADO.gorro,hc:'#3a7a78'}],['Mayor',{edad:1,hc:'#d8d4da',cj:'#9a949e'}]].forEach(([n,o],i)=>{const x=150+i*260;luz(()=>at(x,1660,1.12,0,()=>rostro({...PI_,yaw:.25,sonr:.4,...o},.1)),{borde:[[-4,3,'#8fb4ff',.6]]});pie(n,x,1850)})}
  else{txt('MODELO BASE · POSES',540,100,70,'#ffd873','center','LoreSerif');const c={cabeza:()=>rostro({...PI_,yaw:.2,ceja:.4},.1),ropa:BASE},cp={cabeza:()=>rostro({...PI_,yaw:.45,ceja:.6},.1),ropa:BASE};
    const F=(n,x,y,s,r,o,yt)=>{luz(()=>at(x,y,s,r,()=>cuerpo({...c,...o},.1)),{borde:[[-5,3,'#8fb4ff',.7],[6,3,'#ffcf9a',.5]]});pie(n,x,yt)};
    F('Firme',190,470,.86,0,{},745);F('Correr',540,470,.86,0,{...cp,giro:.75,tor:.24,mi:[-72,-90],md:[112,-120],ci:1,cd:1,ri:-1,rd:-1,pi:[108,190],pd:[-112,150],api:.1,apd:1.2,detras:['mi','pi']},745);F('Saltar',885,470,.86,0,{mi:[-150,-240],md:[140,-260],tmi:'abierta',tmd:'abierta',pi:[-110,110],pd:[80,180]},745);
    F('Volar',290,1060,.9,1.12,{tor:.05,mi:[-70,-20],md:[62,-335],tmd:'puno',pi:[-22,238],pd:[30,236],api:1.6,apd:1.6,cabeza:()=>at(0,0,1,-.55,()=>rostro({...PI_,yaw:.4,pitch:.25,ceja:.6},.1))},1310);F('Colgarse',800,1080,.86,.08,{mi:[-55,-325],md:[122,-120],tmd:'abierta',ci:-1,pi:[-46,214],pd:[70,158]},1310);
    F('Aterrizar',290,1640,.86,0,{tor:.12,mi:[-70,122],tmi:'abierta',ami:1.6,md:[165,-190],tmd:'abierta',pi:[-130,130],pd:[118,130]},1850);F('Pensar',800,1610,.86,0,{mi:[34,-92],md:[34,-190],cd:-1,ci:1,cabeza:()=>rostro({...PI_,yaw:-.2,my:-.8,ceja:-.3},.1)},1850)}
  acabado(t,{bloom:.15,grano:.02})};
