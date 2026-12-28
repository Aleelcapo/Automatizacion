// Utilidades de dibujo 2D reutilizables. Todo depende solo de t: el render es determinista.
const [W,H]=window.TAM||[1920,1080];const INK='#140c12',TAU=Math.PI*2;
const cv=document.getElementById('c');cv.width=W;cv.height=H;let g=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>cl((t-a)/(b-a)),ease=k=>k*k*(3-2*k),sm=(t,a,b)=>ease(seg(t,a,b));
const back=k=>{k=cl(k);const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2};
const rnd=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const layers={};
function layer(name,fn){ // dibuja fn en un lienzo aparte y lo devuelve
  const c=layers[name]??=Object.assign(document.createElement('canvas'),{width:W,height:H});
  const old=g;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.save();fn();g.restore();g=old;return c}
function put(c,{blur=0,a=1,op='source-over'}={}){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.globalCompositeOperation=op;
  if(blur>.3){g.filter=`blur(${blur}px)`;const m=blur*2;g.drawImage(c,-m,-m*H/W,W+2*m,H+2*m*H/W)}else g.drawImage(c,0,0);g.restore()}
const at=(x,y,s,r,fn)=>{g.save();g.translate(x,y);g.rotate(r||0);Array.isArray(s)?g.scale(...s):g.scale(s,s);fn();g.restore()};
const cam=(s,x,y)=>{g.translate(W/2,H/2);g.scale(s,s);g.translate(-x,-y)};
function shape(d,fill,lw=0,ink=INK){const p=d instanceof Path2D?d:new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}
  if(lw){g.lineWidth=lw;g.strokeStyle=ink;g.lineJoin=g.lineCap='round';g.stroke(p)}return p}
const circ=(x,y,r,ry=r,rot=0)=>{const p=new Path2D;p.ellipse(x,y,r,ry,rot,0,TAU);return p};
const box=(x,y,w,h,r=0)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const poly=pts=>{const p=new Path2D;pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
const lin=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,c])=>q.addColorStop(o,c));return q};
const rad=(x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach(([o,c])=>q.addColorStop(o,c));return q};
const inside=(p,fn)=>{if(window._liso)return;g.save();g.clip(p);fn();g.restore()};
const glow=(x,y,r,rgb,a)=>{g.save();g.globalCompositeOperation='screen';g.fillStyle=rad(x,y,r,[0,`rgba(${rgb},${a})`],[.35,`rgba(${rgb},${a*.42})`],[1,`rgba(${rgb},0)`]);g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const vignette=(a=.75)=>{g.save();g.setTransform(1,0,0,1,0,0);g.translate(W/2,H/2);g.scale(1,.66);g.fillStyle=rad(0,0,1190,[0,'rgba(0,0,0,0)'],[.5,'rgba(0,0,0,0)'],[1,`rgba(4,2,10,${a})`]);g.fillRect(-W,-H*1.5,2*W,3*H);g.restore()};
function rain(t,n,len,a,seed=0,slow=1){g.save();g.lineCap='round';for(let i=0;i<n;i++){const z=.5+rnd(i+seed),v=(1700+900*z)*slow,y=((rnd(i*3+seed)*1400+t*v)%1400)-160,x=rnd(i*7+seed)*2200-60-y*.12;
  g.strokeStyle=`rgba(175,205,245,${a*z})`;g.lineWidth=1.1*z+.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-len*z*.12,y+len*z);g.stroke()}g.restore()}
function dust(t,n,rgb,a){g.save();g.globalCompositeOperation='screen';for(let i=0;i<n;i++){const x=(rnd(i)*W+t*(8+20*rnd(i+50))+30*Math.sin(t+i))%W,y=(rnd(i+9)*H-t*(10+14*rnd(i+3))+H*9)%H,r=3+8*rnd(i+30);
  g.fillStyle=rad(x,y,r,[0,`rgba(${rgb},${a*(.5+.5*Math.sin(t*1.7+i*2))})`],[1,`rgba(${rgb},0)`]);g.fillRect(x-r,y-r,2*r,2*r)}g.restore()}
function label(x,y,big,small,k,rot=-.05,s=1){if(k<=0)return;at(x,y,s*back(k),rot+(1-cl(k))*.25,()=>{g.textAlign='center';g.font='27px LoreSans';const ws=small?g.measureText(small).width:0;g.font='46px LoreSans';const w=Math.max(g.measureText(big).width,ws,150)+56,h=small?98:72;
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=18;g.shadowOffsetY=8;shape(box(-w/2,-h/2,w,h,12),'#fbf6e6');g.shadowColor='transparent';shape(box(-w/2,-h/2,w,h,12),0,5);
  g.fillStyle=INK;g.fillText(big,0,small?2:16);if(small){g.font='27px LoreSans';g.fillStyle='#5b4a4a';g.fillText(small,0,33)}})}
