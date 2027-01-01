// Saca la foto de Cristiano y Garnacho para Blender: mallas ya posadas, color sin luz visto desde la cámara y fondo.
import*as M from'./motor.js';M.ESTILO.cine=1;const{estadio}=await import('./estadio.js'),{CRIS,GARNA}=await import('./gente.js');
const{T,W,H}=M;window.cv=document.getElementById('c');window.DUR=1;
const cam=new T.PerspectiveCamera(31,W/H,.12,260);cam.position.set(.03,1.58,3.08);cam.lookAt(0,1.50,0);cam.updateMatrixWorld();
const E=new T.Scene,Fo=new T.Scene;E.add(new T.HemisphereLight('#fff','#888',3));
const a=M.jugador({...CRIS,cab:[1.15,1.10,1.12],cuello:.008,escala:1.05}),b=M.jugador({...GARNA,cab:[1.11,1.08,1.10],cuello:.008,escala:1.02});E.add(a.g,b.g);
a.g.position.set(-.315,0,0);a.g.rotation.y=.12;b.g.position.set(.325,0,0);b.g.rotation.y=-.12;
a.posar({...M.PARADO,p:[0,-.012,0],mR:[-.02,1.20,.335],eR:[-.9,-.5,.2],mL:[.58,1.43,-.15],eL:[.2,-1,-.6],cab:[-.03,-.06,-.05]});
b.posar({...M.PARADO,p:[0,-.012,0],mL:[.02,1.215,.335],eL:[.9,-.5,.2],mR:[-.60,1.46,-.15],eR:[-.2,-1,-.6],cab:[-.03,.05,.05]});
a.cara({risa:.8});b.cara({sonr:.55});
const led=M.lienzo(2048,64,(c,w,h)=>{c.fillStyle='#071038';c.fillRect(0,0,w,h);for(let i=0;i<30;i++){c.fillStyle=['#ffd23a','#fff','#ff5a5a'][i%3];c.fillRect(i*70,18,44,28)}});
Fo.background=new T.Color('#050a20');Fo.fog=new T.Fog('#0b1a48',30,190);Fo.add(new T.HemisphereLight('#b8c8ff','#303a66',2.2),estadio(led));
const b64=x=>{const u=new Uint8Array(x.buffer,x.byteOffset,x.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
window.LISTA=[];for(const[n,j]of[['cris',a],['garna',b]]){j.g.updateMatrixWorld(true);const L=j.g.children.filter(k=>k.isSkinnedMesh&&k.material.isMeshToonMaterial);L.forEach((m,i)=>LISTA.push([n+i,m]))}
window.saca=i=>{const[n,m]=LISTA[i],P=m.geometry.attributes.position,N=m.geometry.attributes.normal,v=new T.Vector3,w=new T.Vector3,o=new Float32Array(P.count*3),q=new Float32Array(P.count*3);m.skeleton.update();
 for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);m.applyBoneTransform(k,v);v.applyMatrix4(m.matrixWorld);v.toArray(o,k*3);w.fromBufferAttribute(P,k).addScaledVector(new T.Vector3().fromBufferAttribute(N,k),.001);m.applyBoneTransform(k,w);w.applyMatrix4(m.matrixWorld).sub(v).normalize();w.toArray(q,k*3)}
 LISTA.forEach(([,x],k)=>x.visible=k==i);for(const j of[a,b])j.g.children.forEach(x=>{if(x.isSkinnedMesh&&!x.material.isMeshToonMaterial)x.visible=false});
 M.LUZ.uPlano.value=1;M.gl.setSize(W*2,H*2,false);M.gl.setClearColor(0,0);M.gl.render(E,cam);return{n,pos:b64(o),nor:b64(q),rep:b64(P.array),ix:b64(new Uint32Array(m.geometry.index.array)),png:M.gl.domElement.toDataURL('image/png')}};
window.fondo=()=>{M.LUZ.uPlano.value=0;M.gl.setSize(W,H,false);M.gl.render(Fo,cam);return M.gl.domElement.toDataURL('image/png')};window.draw=()=>{};
