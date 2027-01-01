// Gancho de Dybala: retrato de familia. Messi atrás, Nico Paz y Dybala adelante; la cara de Dybala va difuminada hasta que se lo nombra.
import*as M from'./motor.js';M.ESTILO.cine=1;const R=await import('./rotulos.js'),{estadio,uT}=await import('./estadio.js'),{MESSI,GARNA,CRIS,ARG}=await import('./gente.js');
const{T,W,H,cl,mix,seg,ease,sm,rnd,TAU}=M,g=R.g;window.cv=document.getElementById('c');window.DUR=8;
const CINE={poros:0,luz:0,pomulo:0,sombra:.08,pliegue:.22,cab:[1.10,1.07,1.09],cuello:.010};
const led=M.lienzo(2048,64,(c,w,h)=>{c.fillStyle='#071038';c.fillRect(0,0,w,h);for(let i=0;i<30;i++){c.fillStyle=['#ffd23a','#fff','#6cb8ea'][i%3];c.fillRect(i*70,18,44,28)}});
const F=new T.Scene;F.background=new T.Color('#050a20');F.fog=new T.Fog('#0b1a48',30,190);F.add(new T.HemisphereLight('#b8c8ff','#303a66',2.2));F.add(estadio(led));
const E=new T.Scene,k=new T.DirectionalLight('#ffe9c8',3.3);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-2.4,right:2.4,top:2.6,bottom:-2.4,near:1,far:40});k.shadow.bias=-.001;k.shadow.normalBias=.016;k.position.set(3.2,5.4,6);k.target.position.set(0,1.1,0);E.add(k,k.target,new T.HemisphereLight('#8fa6ff','#5a3a52',1.35));
export const NICO={...GARNA,...CINE,kit:ARG,num:'',nombre:'',piel:'#efc3a2',pelo:'#5a3d28',hebras:'#a9805a',forma:'pelo_garna',bozo:.05,afeitado:.02,cejas:'#4a3122',iris:'#5a3c24',irisL:'#8a6440',caida:.6,cab:[1.09,1.09,1.09]};
export const DYBALA={...GARNA,...CINE,kit:ARG,num:'',nombre:'',piel:'#e6b48f',pelo:'#2a1c15',hebras:'#6a4c38',forma:'pelo_cris',bozo:.30,afeitado:.20,sombra:.14,cejas:'#23160f',iris:'#5f6b45',irisL:'#93a06c',caida:.5};
const m=M.jugador({...MESSI,...CINE,num:'',cinta:0,cab:[1.14,1.10,1.13],escala:1.14}),n=M.jugador({...NICO,escala:.90}),d=M.jugador({...DYBALA,escala:.90});E.add(m.g,n.g,d.g);for(const j of[n,d])j.g.traverse(o=>o.castShadow=false);
const cam=new T.PerspectiveCamera(33,W/H,.12,260),v=new T.Vector3,mira=(p,q,f)=>{cam.position.set(...p);cam.lookAt(...q);cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld()},pr=(o,x,y,z)=>{v.set(x,y,z);o.localToWorld(v);v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
const chico=M.lienzo(W/3,H/3,()=>{}),q3=chico.getContext('2d');
const fondo=(b,osc)=>{M.gl.render(F,cam);q3.filter='none';q3.drawImage(M.gl.domElement,0,0,W/3,H/3);g.filter=`blur(${b}px) saturate(1.15)`;g.imageSmoothingQuality='high';g.drawImage(chico,-40,-60,W+80,H+120);g.filter='none';g.fillStyle=`rgba(4,8,30,${osc})`;g.fillRect(0,0,W,H)};
const color=(a,b,al,br=.28)=>{q3.filter='blur(9px) brightness(.9) contrast(1.5)';q3.drawImage(window.cv,0,0,W/3,H/3);q3.filter='none';g.globalCompositeOperation='screen';g.globalAlpha=br;g.drawImage(chico,0,0,W,H);g.globalAlpha=al;g.globalCompositeOperation='soft-light';const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';R.acabado(.75)};
const papel=t=>{for(let i=0;i<60;i++){const p=(rnd(i)*2+t*(.16+.14*rnd(i+1)))%1.2,x=rnd(i+2)*W+Math.sin(t*2+i)*40,s=5+rnd(i+4)*8;g.save();g.globalAlpha=.9;g.translate(x,p*H-60);g.rotate(i+t*2*(rnd(i+7)-.3));g.scale(1,Math.cos(i*2+t*5));g.fillStyle=['#6cb8ea','#fff','#e8b93c'][i%3];g.fillRect(-s,-s*.5,s*2,s);g.restore()}};
// difuminado suave de la cara, con borde que se funde
const tapa=k=>{if(k<=0)return;const[x,y]=pr(d.hu.cabeza,0,.125,.05),[x2,y2]=pr(d.hu.cabeza,0,.26,.05),e=Math.hypot(x2-x,y2-y)/.135,rx=.125*e,ry=.155*e,w=Math.ceil(rx*2),h=Math.ceil(ry*2);const c=M.lienzo(w,h,c=>{c.filter=`blur(${mix(2,.030*e,k)}px)`;c.drawImage(window.cv,x-rx,y-ry,w,h,0,0,w,h);c.filter='none';c.globalCompositeOperation='destination-in';c.translate(w/2,h/2);c.scale(1,h/w);const l=c.createRadialGradient(0,0,0,0,0,w/2);l.addColorStop(.72,'#000');l.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=l;c.fillRect(-w/2,-w/2,w,w)});g.globalAlpha=cl(k*4);g.drawImage(c,x-rx,y-ry);g.globalAlpha=1;return[x,y,rx,ry]};
const pest=(t,f)=>{const q=(t+f)%2.9;return q<.07?.35:q<.14?.05:q<.20?.5:1};
window.REV=5;// momento (provisorio) en que se dice "Paulo Dybala"
window.draw=t=>{uT.value=t;const br=Math.sin(t*2.1)*.004,z=ease(cl(t/7)),rv=seg(t,REV,REV+.45);
 m.g.position.set(0,.02,-.30);n.g.position.set(-.295,0,.16);d.g.position.set(.295,0,.16);n.g.rotation.y=.10;d.g.rotation.y=-.10;
 m.posar({...M.PARADO,p:[0,-.01+br,0],mL:[.385,1.235,.36],eL:[1,-.35,-.1],mR:[-.385,1.235,.36],eR:[-1,-.35,-.1],cab:[.05,Math.sin(t*.9)*.05,0]});
 n.posar({...M.PARADO,p:[0,-.012-br,0],mL:[.10,.99,-.20],eL:[.9,-.1,-.5],mR:[-.10,.99,-.20],eR:[-.9,-.1,-.5],cab:[-.03,.03,-.03]});d.posar({...M.PARADO,p:[0,-.012+br,0],mL:[.10,.99,-.20],eL:[.9,-.1,-.5],mR:[-.10,.99,-.20],eR:[-.9,-.1,-.5],cab:[-.03,-.03,.03]});
 m.cara({risa:.55,pest:pest(t,.9)});n.cara({risa:.5,pest:pest(t,2.2)});d.cara({sonr:.7,pest:pest(t,1.4)});
 mira([0,1.58,mix(3.28,3.14,z)],[0,1.53,0],33);fondo(12,.28);papel(t);M.gl.render(E,cam);g.drawImage(M.gl.domElement,0,0,W,H);color('#2450c8','#e08a3a',.55);
 const c=tapa(1-rv);if(c&&rv<=0)R.palabra('?',c[0]+4,c[1]+c[3]*.30,170,'#ffd76a');
 R.aviso('Recreación animada en caricatura. Escena imaginaria.')};
