// Futbolistas en caricatura detallada: barba, peinados por época y camisetas sin escudos ni marcas.
const pelos=(L,w,c)=>L.forEach(P=>shape(curva(P,false),0,w,c));
/* Barba con volumen. o: col, luz, alto (0..1 cuánto sube por la mejilla), fina */
const barbaF=(o={})=>(vol,q)=>{const a=o.alto??.5,m=o.bigote??1,top=.62-a*.3;
  const p=curva([q(-1,.02),q(-.93,.06),q(-.86,top-.02),q(-.66,top+.10),q(-.42,top+.13),q(-.30,.50),q(-.18,.455),q(-.05,.445),q(0,.46),q(.05,.445),q(.18,.455),q(.30,.50),q(.42,top+.13),q(.66,top+.10),q(.86,top-.02),q(.93,.06),q(1,.02),[130,70],[60,160],[-60,160],[-130,70]]);
  g.save();g.globalAlpha=o.a??.92;g.fillStyle=lin(-80,20,70,110,[0,o.luz||'#a8643a'],[.45,o.col||'#7a4226'],[1,o.osc||'#3e1f1c']);g.fill(p);g.restore();
  inside(p,()=>{for(let i=0;i<120;i++){const u=-1+rnd(i*3.1+2)*2,v=.1+rnd(i*7.7+5)*.88,k=q(u,v),d=u*7+(rnd(i)-.5)*5;shape(`M${k[0]} ${k[1]} q${d*.3} 6 ${d} ${10+rnd(i+9)*6}`,0,1.7,i%3?'rgba(35,12,12,.42)':(o.brillo||'rgba(230,160,105,.5)'))}});
  // borde de pelitos
  for(let i=0;i<60;i++){const s=i%2?1:-1,f=(i>>1)/29,u=s*mix(.34,.84,f),v=top+.13-.15*f*f+(rnd(i*3)-.5)*.03,k=q(u,v);shape(`M${k[0]} ${k[1]+5} l${s*(1+rnd(i)*3)} ${-5-rnd(i+4)*4}`,0,1.7,o.col||'#7a4226')}
  // labio y hueco bajo la boca
  const l=q(0,.655);shape(circ(l[0],l[1],19,6.5),'rgba(214,128,112,.85)')};
const lucesPelo=(p,c1,c2)=>inside(p,()=>{g.fillStyle=lin(-80,-140,90,-20,[0,c1],[.45,'rgba(255,190,120,.04)'],[.6,'rgba(0,0,0,0)'],[1,c2||'rgba(10,0,30,.5)']);g.fillRect(-190,-200,380,420)});
const PF={
 // Messi adulto: costados cortos, arriba peinado hacia un lado
 messi(vol,q,c){const lado=curva([q(-1,.12,1.02),q(-1,-.3,1.04),q(-.86,-.72,1.07),q(0,-1,1.05),q(.86,-.72,1.07),q(1,-.3,1.04),q(1,.12,1.02),q(.92,-.04),q(.88,-.36),q(.6,-.6),q(0,-.66),q(-.6,-.6),q(-.88,-.36),q(-.92,-.04)]);shape(lado,c);inside(lado,()=>{g.fillStyle='rgba(20,8,14,.34)';g.fillRect(-190,-200,380,400)});shape(lado,0,4.6);
  const p=curva([q(-.94,-.40,1.04),q(-.98,-.62,1.10),q(-.86,-.84,1.13),q(-.62,-1,1.13),q(-.44,-1,1.19),q(-.22,-1,1.17),q(0,-1,1.23),q(.22,-1,1.18),q(.44,-1,1.21),q(.66,-.95,1.15),q(.90,-.74,1.13),q(.97,-.52,1.07),q(.90,-.40,1.03),q(.84,-.56,1.03),q(.70,-.66,1.03),q(.52,-.56,1.04),q(.44,-.70,1.03),q(.26,-.58,1.04),q(.14,-.73,1.03),q(-.06,-.60,1.04),q(-.20,-.74,1.03),q(-.40,-.63,1.04),q(-.56,-.72,1.03),q(-.74,-.56,1.03),q(-.86,-.52,1.03)]);shape(p,c);lucesPelo(p,'rgba(255,190,125,.42)');
  inside(p,()=>{for(let i=0;i<34;i++){const u=-.92+i*.056,b=i%7==2;pelos([[q(u,-.56-rnd(i)*.12,1.02),q(u*.94+.05,-.80,1.10),q(u*.7+.2,-1,1.17)]],b?4:1.9,b?'rgba(255,205,150,.30)':'rgba(25,8,10,.38)')}});shape(p,0,4.4)},
 // Joven de pelo largo (atrás se dibuja con atrasPelo)
 largo(vol,q,c){const p=curva([q(-1,.62,1.10),q(-1,.2,1.16),q(-1,-.3,1.18),q(-.86,-.76,1.20),q(-.45,-1,1.22),q(0,-1,1.23),q(.45,-1,1.22),q(.86,-.76,1.20),q(1,-.3,1.18),q(1,.2,1.16),q(1,.62,1.10),q(.93,.5,1.02),q(.90,.1,1.02),q(.80,-.26,1.02),q(.52,-.52,1.02),q(.16,-.70,1.02),q(.02,-.72,1.02),q(-.16,-.58,1.02),q(-.46,-.34,1.02),q(-.72,-.12,1.02),q(-.88,.14,1.02),q(-.93,.5,1.02)]);shape(p,c);lucesPelo(p,'rgba(255,190,125,.4)');
  inside(p,()=>{for(let i=0;i<13;i++){const k=i-6,s=k<0?-1:1,f=Math.abs(k)/6;pelos([[q(.02,-.86,1.16),q(s*(.3+f*.5),-.72+f*.1,1.12),q(s*(.62+f*.3),-.1+f*.1,1.08),q(s*(.92+f*.06),.56,1.06)]],i%3==1?5:2.4,i%3==1?'rgba(255,205,150,.3)':'rgba(25,8,10,.42)')}});shape(p,0,4.8)},
 // Nene: flequillo recto
 taza(vol,q,c){const p=curva([q(-1,.24,1.05),q(-1,-.2,1.14),q(-.9,-.7,1.19),q(-.45,-1,1.21),q(0,-1,1.22),q(.45,-1,1.21),q(.9,-.7,1.19),q(1,-.2,1.14),q(1,.24,1.05),q(.90,.10,1.02),q(.84,-.22,1.02),q(.60,-.24,1.03),q(.40,-.32,1.03),q(.20,-.22,1.03),q(0,-.31,1.03),q(-.22,-.21,1.03),q(-.42,-.31,1.03),q(-.62,-.22,1.03),q(-.84,-.22,1.02),q(-.90,.10,1.02)]);shape(p,c);lucesPelo(p,'rgba(255,195,130,.42)');
  inside(p,()=>{for(let i=0;i<15;i++){const u=-.9+i*.128;pelos([[q(u*.3,-1,1.2),q(u*.75,-.7,1.14),q(u,-.2,1.03)]],i%4==1?5:2.4,i%4==1?'rgba(255,205,150,.32)':'rgba(25,8,10,.4)')}});shape(p,0,4.8)},
 // Neymar: costados rapados
 rapado(vol,q,c){const p=curva([q(-1,.10,1.01),q(-1,-.3,1.02),q(-.86,-.72,1.03),q(-.4,-1,1.04),q(.4,-1,1.04),q(.86,-.72,1.03),q(1,-.3,1.02),q(1,.10,1.01),q(.91,-.02),q(.88,-.34),q(.80,-.55),q(.4,-.60),q(0,-.61),q(-.4,-.60),q(-.80,-.55),q(-.88,-.34),q(-.91,-.02)]);g.save();g.globalAlpha=.86;shape(p,c);g.restore();inside(p,()=>{for(let i=0;i<150;i++){const k=q(-1+rnd(i*1.7)*2,-1+rnd(i*4.1)*1.1,1.01);shape(circ(k[0],k[1],1.5),'rgba(255,220,190,.16)')}});shape(p,0,4.2)},
 cresta(vol,q,c,o){PF.rapado(vol,q,'#3a2422');const T=[];for(let i=0;i<=8;i++){const u=-.46+i*.115;T.push(q(u,-.98,i%2?1.62-Math.abs(i-4)*.035:1.36))}const p=curva([q(-.50,-.62,1.03),q(-.60,-.88,1.16),...T,q(.60,-.88,1.16),q(.50,-.62,1.03),q(.25,-.52,1.04),q(0,-.60,1.04),q(-.25,-.52,1.04)]);shape(p,c);inside(p,()=>{g.fillStyle=lin(0,-190,0,-60,[0,o.punta||'#e6b45a'],[.55,'rgba(230,180,90,.25)'],[1,'rgba(0,0,0,0)']);g.fillRect(-120,-220,240,260);for(let i=0;i<11;i++){const u=-.45+i*.09;pelos([[q(u*.9,-.58,1.03),q(u,-.9,1.2),q(u*1.05,-1,1.55)]],2.6,i%3==1?'rgba(255,235,180,.5)':'rgba(40,15,10,.42)')}});shape(p,0,4.8)},
 corto2(vol,q,c){PF.rapado(vol,q,c);const p=curva([q(-.84,-.54,1.02),q(-.93,-.72,1.05),q(-.66,-.98,1.07),q(-.3,-1,1.09),q(0,-1,1.10),q(.3,-1,1.09),q(.66,-.98,1.07),q(.93,-.72,1.05),q(.84,-.54,1.02),q(.5,-.63,1.02),q(0,-.65,1.02),q(-.5,-.63,1.02)]);shape(p,c);lucesPelo(p,'rgba(255,200,150,.26)');inside(p,()=>{for(let i=0;i<120;i++){const k=q(-.9+rnd(i*2.3)*1.8,-.58-rnd(i*5.9)*.42,1.04);shape(`M${k[0]-4} ${k[1]} q1-6 6-5`,0,1.8,i%3?'rgba(10,0,8,.42)':'rgba(255,205,160,.26)')}})}};
/* ---- Rostros ---- */
const MESSI_=(o={})=>({piel:'#eebb98',claro:'#ffdcc0',som:'#bd7a70',osc:'#74405a',hc:'#5a3222',cj:'#5a3424',iris:'#7a4a28',iris0:'#33180e',gran:.76,iris2:.94,nariz:1.12,...o});
const messiAd=(o={})=>MESSI_({a:75,b:105,ment:.13,pelo:PF.messi,rubor:.12,antesBoca:barbaF({col:'#8a4a2a',luz:'#bd7443',osc:'#4a2420',alto:.52}),tinta:'#4a1a1c',...o});
const messiJo=(o={})=>MESSI_({a:73,b:102,ment:.27,gran:.82,ment:.2,pelo:PF.largo,hc:'#4a2a1e',rubor:.28,...o});
const messiNi=(o={})=>MESSI_({a:78,b:94,ment:.20,gran:1.02,nariz:.85,ment:.16,pelo:PF.taza,hc:'#6a3f26',cj:'#6a3f26',rubor:.36,...o});
const NEY_=(o={})=>({piel:'#c98d63',claro:'#e8b48a',som:'#965a4c',osc:'#5a3048',hc:'#2a1a1c',cj:'#22141a',iris:'#7d6a38',iris0:'#33260f',gran:.8,nariz:1.2,iris2:.94,...o});
const neyAd=(o={})=>NEY_({a:71,b:106,ment:.17,rubor:.12,pelo:PF.corto2,antesBoca:barbaF({col:'#3a2220',luz:'#6a4030',osc:'#1e1016',alto:.12,a:.72,brillo:'rgba(200,140,100,.3)'}),tinta:'#4a1a1c',...o});
const neyJo=(o={})=>NEY_({a:70,b:103,ment:.24,gran:.86,pelo:PF.cresta,hc:'#6a4024',cj:'#22141a',...o});
const neyRu=(o={})=>neyAd({hc:'#e2c078',cj:'#2a1a1a',...o});
const neyNi=(o={})=>NEY_({a:76,b:94,ment:.22,gran:1.02,nariz:.95,pelo:PEINADO.corto,rubor:.3,...o});
