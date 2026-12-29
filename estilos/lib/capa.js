// Convierte la figura calcada en: sombra, tinta o papel. Sale una imagen plana con transparencia.
import * as T from 'three';import {uM} from './actores.js';import {GLSLN} from './estilo.js';
const W=1080,H=1920;export const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.setClearColor(0,0);
const rt=()=>new T.WebGLRenderTarget(W,H,{samples:4,type:T.UnsignedByteType}),A=rt(),B=rt();
export const sc=new T.Scene(),sol=new T.DirectionalLight('#fff',2.9),amb=new T.AmbientLight('#fff',.55);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:14});sol.shadow.bias=-.0006;sol.shadow.normalBias=.012;sc.add(sol,sol.target,amb);
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,30);const mat=new T.ShaderMaterial({transparent:false,depthTest:false,uniforms:{a:{value:A.texture},b:{value:B.texture},md:{value:0},se:{value:0},px:{value:1},luz:{value:new T.Color('#ffd9a0')},frio:{value:0},alt:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:GLSLN+`
varying vec2 v;uniform sampler2D a,b;uniform float md,se,px,frio,alt;uniform vec3 luz;const vec2 S=vec2(1080.,1920.);
float ed(vec2 u,float w,out float si){vec4 c=texture2D(a,u),n=texture2D(b,u);float e=0.;si=0.;for(int i=0;i<8;i++){float g=float(i)*.7854;vec2 d=vec2(cos(g),sin(g))*w/S;vec4 c2=texture2D(a,u+d),n2=texture2D(b,u+d);si=max(si,abs(c.a-c2.a));float k=min(c.a,c2.a);e=max(e,k*smoothstep(.10,.2,distance(c.rgb,c2.rgb)));e=max(e,k*smoothstep(.012,.03,abs(n.a-n2.a)));e=max(e,k*.9*smoothstep(.62,.95,distance(n.gb,n2.gb)));}return e;}
float raya(vec2 p,float an,float pa,float an2,float ds){float c=cos(an),s=sin(an);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);float w=(n3(vec3(q*vec2(.012,.05),se+ds))-.5)*5.;float d=abs(fract((q.y+w)/pa)-.5)*pa;float g=an2*(.7+.6*n3(vec3(q.x*.03,floor((q.y+w)/pa)*3.1,ds)));return 1.-smoothstep(g-.7,g+.7,d);}
void main(){vec2 P=v*S;
 vec2 wb=vec2(n3(vec3(P*.018,se)),n3(vec3(P*.018,se+9.)))-.5;vec2 u=v;
 if(md>.5&&md<1.5)u+=wb*4.5/S+(vec2(n3(vec3(P*.09,se)),n3(vec3(P*.09,se+4.)))-.5)*2.4/S;if(md>1.5)u+=(vec2(n3(vec3(floor(P/34.),1.)),n3(vec3(floor(P/34.),5.)))-.5)*2.6/S;
 vec4 c=texture2D(a,u),n=texture2D(b,u);float al=c.a;if(al>.01)c.rgb/=al;float li=al>.01?n.r/al*2.:0.,si;
 if(md<.5){ // SOMBRA CHINESCA: cuerpo opaco con calados por donde pasa la luz
  float e=ed(u,2.6,si);vec3 k=vec3(.020,.022,.030);float rim=smoothstep(.2,.9,si)*al;k+=luz*.10*smoothstep(.75,1.6,li);k=mix(k,luz*1.05,e*.92*(1.-rim));k+=luz*rim*.22;gl_FragColor=vec4(k,al);
 }else if(md<1.5){ // TINTA: masa negra, rayado de grabado y un solo color
  float e=ed(u,1.7+1.5*n3(vec3(P*.013,se)),si);float dk=dot(c.rgb,vec3(.33));float L=li*(.55+.75*dk);float rojo=smoothstep(.12,.2,c.r-max(c.g,c.b)*1.05-.08)*step(c.g,.35);
  float k=0.;k=max(k,1.-smoothstep(.27,.34,L+.05*(n3(vec3(P*.05,2.))-.5)));k=max(k,raya(P,.75,9.5,lerp_(.0,4.0,smoothstep(.78,.30,L)),1.));k=max(k,step(L,.50)*raya(P,-.6,9.,lerp_(0.,2.6,smoothstep(.5,.3,L)),7.));k=max(k,e);k=max(k,smoothstep(.35,.7,si));
  vec3 pa=mix(vec3(.945,.918,.86),vec3(.80,.87,.90),frio);vec3 o=mix(pa,mix(vec3(.80,.13,.10),pa*.8,frio*.0),rojo);float gr=n3(vec3(P*.7,3.));k*=smoothstep(-.1,.16,gr+.05);o=mix(o,vec3(.055,.05,.065),k);gl_FragColor=vec4(o,smoothstep(.35,.6,max(al,si*.9)));
 }else{ // PAPEL: recortes de color liso, dos hojas (luz y sombra), canto claro
  float e=ed(u,2.2,si);float fib=fb(vec3(P*vec2(.35,.09),1.))*.5+fb(vec3(P*vec2(.05,.4),6.))*.5;float g=n3(vec3(P*.9,2.));vec3 k=c.rgb*(.80+.28*fib+.09*g);float som=smoothstep(.66,.70,li+.10*(fb(vec3(P*.03,4.))-.5));vec3 os=k*vec3(.60,.62,.74);k=mix(os,k,som);float bo=smoothstep(.62,.66,li)*(1.-smoothstep(.70,.74,li));k*=1.-.10*bo;
  k*=1.-.42*e;float canto=smoothstep(.15,.8,si)*al;k=mix(k,vec3(.96,.93,.86),canto*.62);k=mix(k,k*vec3(.72,.88,1.12),frio);gl_FragColor=vec4(k,smoothstep(.4,.6,al));}
}`.replace(/lerp_/g,'mix')}),fs=new T.Mesh(new T.PlaneGeometry(2,2),mat),fsc=new T.Scene();fs.frustumCulled=false;fsc.add(fs);const c2=new T.Camera();
/** dibuja grupos con el origen del mundo en (x,y), s pixeles por metro */
export function capa(ctx,gs,{x=540,y=1500,s=400,ry=0,el=0,md=0,se=0,luz,frio=0,sol:L=[-3,4,3.4],mira=[0,1,0],op=1,comp,sombra,solo}={}){const m=ctx.getTransform(),K=m.a,X=m.a*x+m.e,Y=m.d*y+m.f,S=s*K;for(const g of gs)sc.add(g);
 const w=W/S/2,h=H/S/2;cam.left=-w;cam.right=w;cam.top=h;cam.bottom=-h;const cx=-(X-540)/S,cy=(Y-960)/S;cam.updateProjectionMatrix();const e=new T.Euler(-el,ry,0,'YXZ'),q=new T.Quaternion().setFromEuler(e),o=new T.Vector3(cx,cy,12).applyQuaternion(q);cam.position.copy(o);cam.quaternion.copy(q);
 const lq=new T.Vector3(...L).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)));sol.target.position.set(...mira);sol.position.set(...mira).add(lq.normalize().multiplyScalar(6));
 uM.value=0;R.setRenderTarget(A);R.clear();R.render(sc,cam);uM.value=1;R.setRenderTarget(B);R.clear();R.render(sc,cam);R.setRenderTarget(null);const U=mat.uniforms;U.md.value=md;U.se.value=se;U.frio.value=frio;if(luz)U.luz.value.set(luz);R.render(fsc,c2);for(const g of gs)sc.remove(g);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=op;if(comp)ctx.globalCompositeOperation=comp;if(sombra){ctx.shadowColor=sombra[0];ctx.shadowOffsetX=sombra[1];ctx.shadowOffsetY=sombra[2];ctx.shadowBlur=sombra[3]}ctx.drawImage(R.domElement,0,0);ctx.restore()}

/** donde cae en pantalla un punto de un hueso */
export function punta(ctx,b,v,{x=540,y=1500,s=400,ry=0,el=0}){b.updateWorldMatrix(true,false);const m=ctx.getTransform(),p=new T.Vector3(...v).applyMatrix4(b.matrixWorld).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(-el,ry,0,'YXZ')).invert());return[x+p.x*s,y-p.y*s]}
