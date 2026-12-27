// Láminas de caras: t<1 Messi, t>=1 Neymar
DUR=2;
draw=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=lin(0,0,0,H,[0,'#2c3a66'],[1,'#121830']);g.fillRect(0,0,W,H);
 const F=(n,x,y,s,f,o,dy)=>{glow(x,y,s*190,'120,150,230',.35);luz(()=>at(x,y,s,0,()=>rostro(f(o),.1)),{borde:[[-5,3,'#9cc0ff',.75],[5,2,'#ffc890',.45]]});txt(n,x,y+dy,42,'#e6eaf6')},M=t<1;
 txt(M?'MESSI · CARICATURA':'NEYMAR · CARICATURA',540,100,70,'#ffd873','center','LoreSerif');
 const[A,B,C]=M?[messiNi,messiJo,messiAd]:[neyNi,neyJo,neyAd];
 F('Niño',200,350,1.4,A,{yaw:.15,sonr:.5},230);F('Joven',540,350,1.4,B,{yaw:-.12,sonr:.25},230);F('Adulto',880,350,1.4,C,{yaw:.12,sonr:.2},230);
 F('Primer plano',540,985,2.6,C,{yaw:.2,sonr:.3,boca:0},415);
 F('Festejo',200,1640,1.25,M?C:neyRu,{yaw:.2,sonr:.95,boca:.9,alza:.6},205);F('Tensión',540,1640,1.25,C,{yaw:-.25,ceja:.9,sonr:-.3},205);F('Tristeza',880,1640,1.25,C,{yaw:.15,ceja:-1,sonr:-.8,my:.6,ojo:.8},205);
 acabado(t,{bloom:.14,grano:.02})};
