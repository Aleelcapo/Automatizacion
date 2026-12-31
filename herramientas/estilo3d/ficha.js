// Ficha del modelo, para revisar cuerpo, cara y poses.
import * as M from './motor.js';const{T}=M;import{MESSI,rival}from'./gente.js';
const s=new T.Scene;s.background=new T.Color('#39517c');const k=new T.DirectionalLight('#fff',2.6);k.position.set(3,6,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-4,right:4,top:4,bottom:-4});k.shadow.bias=-.0012;k.shadow.normalBias=.012;s.add(k,new T.HemisphereLight('#cfe0ff','#6a5a70',1.5));
const pi=new T.Mesh(new T.PlaneGeometry(30,30),M.pintura(`col=vec3(.13,.36,.16);`));pi.rotation.x=-1.5708;pi.receiveShadow=true;s.add(pi);
const c=new T.PerspectiveCamera(30,1080/1920,.1,100),J=[M.jugador(MESSI),M.jugador(rival(1)),M.jugador(rival(2)),M.jugador(rival(3))];J.forEach(j=>s.add(j.g));
const g=document.getElementById('c').getContext('2d');window.DUR=8;
const V=[()=>{J.forEach((j,i)=>{j.g.position.set([-.0,-1.1,1.1,0][i],0,i==3?-1:0);j.g.rotation.y=0;j.posar({})});c.position.set(0,1.5,7.5);c.lookAt(0,.95,0)},()=>{J.forEach((j,i)=>{j.g.position.set([-.42,.42,-.42,.42][i],i<2?.0:-.62,0);j.g.rotation.y=i%2?-.5:.35});J.forEach(j=>j.posar({}));c.position.set(0,1.45,3.1);c.lookAt(0,1.38,0)},
 ...[0,1,2,3].map(n=>()=>{J.forEach((j,i)=>{j.g.position.set(i%2?.75:-.75,0,i<2?0:-1.6);j.g.rotation.y=1.2;j.posar([M.carrera(n*.785+i*.78),M.patada([0,.35,.6,1][n]),M.barrida(n/3),n<2?M.festejo(n):M.cruzados(0)][i])});c.position.set(0,1.7,7);c.lookAt(0,.85,-.4)})];
window.draw=t=>{V[Math.floor(t)]();M.gl.render(s,c);g.drawImage(M.gl.domElement,0,0)};window.cv=document.getElementById('c');
