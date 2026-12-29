// Soldado esculpido + esqueleto con cinematica inversa (manos y pies van adonde les digo)
import * as T from 'three';
import {clamp,lerp,ss,noise,ell,cap,box,tor,field,nets} from './sdf.js';
const V=(a)=>new T.Vector3(...a), add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const mixHex=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),clamp(k)).getHexString();
export const FORM={real:{head:1.06,leg:1.04,arm:1,bulk:1.04,hand:1.08,boot:1.05},largo:{head:.98,leg:1.12,arm:1.05,bulk:.98,hand:1.05,boot:1},mini:{head:1.62,leg:.74,arm:.84,bulk:1.16,hand:1.42,boot:1.3}};
function joints(f){const L=f.leg,hip=.92*L,A=.7,ua=.285*f.arm,fa=.25*f.arm,sh=.185*f.bulk,sy=hip+.51;const J={hips:[0,hip+.03,0],spine:[0,hip+.16,-.005],chest:[0,hip+.33,-.01],neck:[0,hip+.56,-.012],head:[0,hip+.635,0]};
 for(const[s,k]of[['L',1],['R',-1]]){const d=[Math.sin(A)*k,-Math.cos(A),0];J['ua'+s]=[sh*k,sy,-.01];J['fa'+s]=add(J['ua'+s],d,ua);J['ha'+s]=add(J['fa'+s],d,fa);J['th'+s]=[.092*k*f.bulk,hip-.01,0];J['sh'+s]=[.1*k*f.bulk,hip*.535,.008];J['ft'+s]=[.103*k*f.bulk,.085*f.boot,-.012]}return J}
const PARENT={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',uaL:'chest',faL:'uaL',haL:'faL',uaR:'chest',faR:'uaR',haR:'faR',thL:'hips',shL:'thL',ftL:'shL',thR:'hips',shR:'thR',ftR:'shR'};
const cache={};const memo=(k,f)=>cache[k]||(cache[k]=f());
function bodyGeo(f,c,J){
 const fold=(a,sx,sy,sz)=>(x,y,z)=>{const n=noise(x*sx+3,y*sy+7,z*sz+5);return a*(1-Math.abs(2*n-1))}, cl=(g,a=.012,sx=9,sy=24,sz=9)=>{const w=fold(a,sx,sy,sz);return(x,y,z)=>{const d=g(x,y,z);return d>.06?d:d-w(x,y,z)+a*.5}};
 const B=f.bulk,hy=J.hips[1],P=[],p=(f,m,k=.03,o={})=>P.push({f,m,k,...o}),b=f.boot;
 p(cl(ell([0,hy+.33,-.008],[.178*B,.215,.122*B])),0,0);p(cl(ell([0,hy+.12,0],[.158*B,.17,.118*B])),0,.07);p(cl(ell([0,hy-.035,0],[.168*B,.12,.124*B])),0,.05);
 p(cap([-.13*B,hy+.475,-.012],[.13*B,hy+.475,-.012],.062),0,.07);p(cap([0,hy+.5,-.01],[0,hy+.6,-.004],.062,.056),3,.012);p(tor([0,hy+.545,-.004],.075,.07,.021),1,.012);
 for(const[s,k]of[['L',1],['R',-1]]){const a=J['ua'+s],e=J['fa'+s],w=J['ha'+s],t=J['th'+s],n=J['sh'+s],o=J['ft'+s];
  p(cl(cap(a,e,.068*B,.054*B),.013,20,20,20),0,.05);p(cl(cap(e,w,.055*B,.044*B),.012,22,22,22),0,.02);const u=add(w,[e[0]-w[0],e[1]-w[1],0],.09);p(cap(w,u,.047*B),1,.006);
  p(cl(cap(t,n,.098*B,.07*B),.014,12,20,12),2,.04);p(cl(cap(n,add(o,[0,.13,0]),.069*B,.062*B),.013,14,24,14),2,.03);p(ell(add(o,[0,.15,0]),[.071*B,.045,.071*B]),2,.02);
  p(cap(add(o,[0,.1,0]),add(o,[0,.0,.0]),.05*b,.047*b),4,.01);p(cap([o[0],.05*b,o[2]-.02],[o[0]*1.06,.045*b,o[2]+.125*b],.045*b,.043*b),4,.03);p(box([o[0]*1.03,.012*b,o[2]+.05*b],[.043*b,.012*b,.112*b],.01),5,.004)}
 p(tor([0,hy+.06,0],.168*B,.13*B,.019),6,.004);for(const k of[-1,1]){p(box([.095*k*B,hy+.055,.128*B],[.04,.045,.027],.012),6,.004);p(box([.165*k*B,hy+.05,.04],[.022,.045,.045],.012),6,.004);p(cap([.085*k*B,hy+.1,.118*B],[.095*k*B,hy+.36,.114*B],.013),6,.004);p(cap([.095*k*B,hy+.36,.114*B],[.1*k*B,hy+.53,.02],.013),6,.004);p(box([.082*k*B,hy+.3,.118*B],[.046,.05,.016],.01),1,.004)}
 p(box([0,hy+.05,.148*B],[.02,.016,.008],.004),7,.002);if(c.pack){p(cl(box([0,hy+.33,-.19],[.14,.17,.075],.05),.012),6,.01);p(cap([-.15,hy+.53,-.19],[.15,hy+.53,-.19],.055),1,.01)}
 const F=field(P),pal=[c.coat,c.coat2,c.pants||c.coat,c.skin,c.boot||'#241d18','#14110f',c.web,'#a08a4a'],mud=c.mud??.5;
 const g=nets(F,[-.62,-.005,-.34],[.62,hy+.62,.3],.0125,(m,x,y,z)=>{let q=pal[m];const n=noise(x*14,y*14,z*14);if(c.flat)return q;if(m<3)q=mixHex(q,c.coat2,n*.5);return mixHex(q,'#4a3a28',mud*ss(.75,.05,y)*(.4+n))});
 // pesos
 const seg=[];for(const k in PARENT){const a=J[k];let e;const s=k.slice(-1);if(k.startsWith('ua'))e=J['fa'+s];else if(k.startsWith('fa'))e=J['ha'+s];else if(k.startsWith('ha'))e=add(a,[a[0]-J['fa'+s][0],a[1]-J['fa'+s][1],0],.3);else if(k.startsWith('th'))e=J['sh'+s];else if(k.startsWith('sh'))e=J['ft'+s];else if(k.startsWith('ft'))e=add(a,[0,-.03,.15]);else e={hips:J.spine,spine:J.chest,chest:J.neck,neck:J.head,head:add(J.head,[0,.15,0])}[k];if(k=='hips')seg.push([k,add(a,[-.06,-.03,0]),add(a,[.06,-.03,0])]);if(k=='chest')seg.push([k,add(J.uaR,[.05,0,0]),add(J.uaL,[-.05,0,0])]);seg.push([k,a,e])}
 const names=Object.keys(PARENT),P0=g.attributes.position,si=[],sw=[];
 for(let i=0;i<P0.count;i++){const x=P0.getX(i),y=P0.getY(i),z=P0.getZ(i),d={};for(const[k,a,e]of seg){const s=k.slice(-1);if('LR'.includes(s)&&k.length==3&&((s=='L')!=(x>0))&&Math.abs(x)>.004)continue;const v=cap(a,e,0)(x,y,z)-({t:.03,s:.012,u:.012}[k[0]]||0)-(k=='hips'||k=='spine'||k=='chest'?.075:0);d[k]=Math.min(d[k]??9,v)}
  const m=Math.min(...Object.values(d)),w=Object.entries(d).map(([k,v])=>[names.indexOf(k),Math.exp(-(v-m)/.022)]).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){si.push(w[j]?.[0]??0);sw.push((w[j]?.[1]??0)/t)}}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));return g}
function headGeo(c){const F=c.face||{},w=F.w||1,jw=F.jaw||1,nl=F.nose||1,P=[],p=(f,m,k=.02,o={})=>P.push({f,m,k,...o});
 p(ell([0,.128,-.016],[.079*w,.098,.096]),0,0);p(ell([0,.075,.022],[.061*w,.078,.066]),0,.03);p(ell([0,.03,.05],[.036*w*jw,.027,.036]),0,.03);p(cap([.05*w*jw,.045,.0],[.02*jw,.016,.06],.017),0,.025);p(cap([-.05*w*jw,.045,.0],[-.02*jw,.016,.06],.017),0,.025);
 for(const k of[-1,1]){p(ell([.044*k*w,.083,.052],[.022,.018,.022]),0,.022);p(cap([.012*k,.131,.082],[.046*k*w,.13,.064],.0105,.009),0,.014);p(ell([.031*k*w,.108,.092],[.021,.0135,.02]),8,.012,{sub:1});p(ell([.0125*k,.075,.0985*Math.sqrt(nl)],[.0095,.0085,.0115]),1,.008);p(ell([.083*k*w,.095,-.008],[.011,.031,.02]),1,.01);p(ell([.088*k*w,.096,-.002],[.007,.018,.011]),1,.006,{sub:1})}
 p(cap([0,.125,.082],[0,.081,.088+.021*nl],.0085,.0135),1,.012);
 p(ell([0,.054,.079],[.03,.02,.017]),0,.016);p(cap([-.019,.0545,.087],[.019,.0545,.087],.0062),2,.006);p(cap([-.016,.0425,.0865],[.016,.0425,.0865],.0074),2,.006);p(ell([0,.0485,.08],[.0195,.0018,.022]),3,.002,{sub:1,e:.0012});
 p(cap([0,.03,-.022],[0,-.06,-.02],.055,.057),0,.03);
 p(ell([0,.139,-.024],[.0835*w,.1,.099]),4,.004,{w:-.0005});p(ell([0,.09,.085],[.06*w,.062,.06]),undefined,.006,{sub:1});
 // vuelve la cara tallada debajo del pelo
 const Q=P.slice(0,-2),face=field(Q),hair=(x,y,z)=>{const h=ell([0,.137,-.026],[.0835*w,.1,.1])(x,y,z),cut=(z-.03)*.7+(.125-y)*.55;return Math.max(h,cut,-(y-.045))+.0035*noise(x*90,y*40,z*90)},hl=(x,y,z)=>y>.155&&z>.02?hair(x,y,z):hair(x,y,z);
 const f=(x,y,z)=>Math.min(face(x,y,z),c.bald?9:hl(x,y,z));f.mat=(x,y,z)=>!c.bald&&hl(x,y,z)<face(x,y,z)?4:face.mat(x,y,z);
 const sk=c.skin,red=mixHex(sk,'#b8483a',.38),dk=mixHex(sk,'#5a2a20',.55),pal=[sk,red,mixHex(sk,'#9a4a3c',.38),'#3a1512',c.hair,'','','',mixHex(sk,'#7a3f34',.32)];
 const g=nets(f,[-.115,-.08,-.14],[.115,.25,.14],.0042,(m,x,y,z)=>{let q=pal[m]||sk;if(m==0){const ck=Math.exp(-(((Math.abs(x)-.042)/.02)**2+((y-.076)/.018)**2))*(z>.03?1:0);q=mixHex(q,'#c0503f',ck*.42);const st=ss(.066,.04,y)*ss(-.03,.02,z)*(F.stub??.35);q=mixHex(q,c.hair,st*(.55+.45*noise(x*320,y*320,z*320)));q=mixHex(q,'#4a3426',(c.mudf??.25)*ss(.62,.8,noise(x*26+9,y*26,z*26)))}return q});
 // mandibula: dos huesos
 const a=g.attributes.position,si=[],sw=[];for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),lim=.0485+ss(.085,.0,z)*.012,k=(z>.055&&Math.abs(x)<.024?(y<.0485?1:0):ss(lim+.006,lim-.022,y))*ss(-.02,.045,z)*ss(-.035,-.005,y+.02*0);si.push(0,1,0,0);sw.push(1-k,k,0,0)}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));return g}
function handGeo(c,grip,side){const P=[],p=(f,m,k=.01)=>P.push({f,m,k}),s=side;p(ell([0,-.045,0],[.021,.045,.04]),0,0);p(cap([0,.01,0],[0,-.02,0],.026),0,.02);
 for(let i=0;i<4;i++){const z=.028-i*.0185,l=[.03,.034,.032,.025][i],a=grip?1.15:.22,x=-s;let q=[0,-.082+(i==3?.007:0),z],d=.12+a*.35;for(let j=0;j<3;j++){const e=[q[0]+x*Math.sin(d)*l*(1-j*.18),q[1]-Math.cos(d)*l*(1-j*.18),q[2]];p(cap(q,e,.0098-j*.0008,.0092-j*.0008),0,.003);q=e;d+=a}}
 const a=[-s*.008,-.03,.034],b=grip?[-s*.036,-.058,.047]:[-s*.022,-.058,.062],e=grip?[-s*.052,-.078,.022]:[-s*.026,-.088,.07];p(cap(a,b,.0125,.0112),0,.01);p(cap(b,e,.011,.0092),0,.003);
 return nets(field(P),[-.09,-.21,-.06],[.09,.05,.1],.0052,(m,x,y,z)=>c.glove||mixHex(c.skin,'#b8483a',.25*ss(-.09,-.16,y)))}
const helm=(f,c)=>{const o=ell([0,.125,-.008],[.122,.118,.146]),i=ell([0,.115,-.008],[.108,.112,.132]);const rim=tor([0,.118,-.004],.128,.155,.006);
 const F=(x,y,z)=>{const n=.0022*noise(x*60,y*60,z*60)+.004*(1-Math.abs(2*noise(x*16,y*16,z*16)-1)),yy=y-.02*ss(.0,.15,z)+.012*ss(0,-.15,z);let d=Math.max(o(x,yy,z)-n,-i(x,yy,z),.112-yy);return Math.min(d,rim(x,yy,z))};F.mat=()=>0;return nets(F,[-.15,.08,-.18],[.15,.27,.18],.0062,(m,x,y,z)=>c.flat?c.helm||'#4e5a38':mixHex(c.helm||'#4e5a38','#39422a',noise(x*18,y*18,z*18)))},
 boina=(c)=>{const F=(x,y,z)=>{const a=ell([.022,.196,-.026],[.112,.044,.114])(x,y+.42*(x-.0),z),b=tor([0,.163,-.012],.084,.1,.0125)(x,y,z),h=clamp(.5+.5*(a-b)/.03);return lerp(a,b,h)-.03*h*(1-h)-.004*noise(x*22,y*22,z*22)};F.mat=(x,y,z)=>tor([0,.163,-.012],.084,.1,.0135)(x,y,z)<.001?1:0;return nets(F,[-.17,.13,-.17],[.17,.3,.16],.006,(m,x,y,z)=>m?'#1c1416':c.flat?c.helm||'#8a2636':mixHex(c.helm||'#6d2130','#4a1420',noise(x*20,y*20,z*20)))},
 gorro=(c)=>{const F=(x,y,z)=>ell([0,.142,-.02],[.093,.112,.108])(x,y,z)*1-.003*Math.abs(Math.sin(Math.atan2(x,z)*26))+(y<.13?1:0);F.mat=()=>0;const G=(x,y,z)=>Math.min(Math.max(ell([0,.142,-.02],[.093,.112,.108])(x,y,z)-.003*Math.abs(Math.sin(Math.atan2(x,z)*26)),.135-y),tor([0,.146,-.018],.092,.106,.013)(x,y+.12*z,z));G.mat=()=>0;return nets(G,[-.13,.09,-.16],[.13,.28,.13],.006,()=>c.helm||'#3a4034')};
const venda=()=>{const G=(x,y,z)=>{const o=ell([0,.137,-.018],[.088,.104,.106])(x,y,z)-.0035*Math.abs(Math.sin((y+x*.25)*160));return Math.max(o,Math.abs(y-.163-.1*x)-.03)};G.mat=()=>0;return nets(G,[-.12,.1,-.15],[.12,.24,.12],.0055,()=>'#dcd6c4')};
const basis=(d,p)=>{const x=d.clone().normalize(),y=p.clone().addScaledVector(x,-p.dot(x)).normalize(),z=x.clone().cross(y);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const EXP={calma:{b:0,a:0,lid:.18,j:.02},tenso:{b:-.004,a:-.32,lid:.3,j:.02},miedo:{b:.008,a:.42,lid:.0,j:.18},dolor:{b:-.004,a:.4,lid:.72,j:.3},grito:{b:-.002,a:-.3,lid:.12,j:.62},frio:{b:.002,a:.35,lid:.5,j:.1},alivio:{b:.005,a:.22,lid:.3,j:.08},triste:{b:.004,a:.45,lid:.38,j:.04}};
export class Soldado{
 constructor(c,form,mat){const f=FORM[form],J=joints(f),key=JSON.stringify([c,form]);this.J=J;this.f=f;this.g=new T.Group();this.b={};const names=Object.keys(PARENT);
  for(const n of names){const B=new T.Bone();this.b[n]=B;const q=PARENT[n];B.position.set(...(q?add(J[n],J[q],-1):J[n]));if(q)this.b[q].add(B)}this.g.add(this.b.hips);this.g.updateMatrixWorld(true);
  const m=mat({vc:1,cloth:1});const body=new T.SkinnedMesh(memo('b'+key,()=>bodyGeo(f,c,J)),m);body.bind(new T.Skeleton(names.map(n=>this.b[n])),new T.Matrix4());body.frustumCulled=false;this.g.add(body);this.body=body;
  const H=new T.Group();H.scale.setScalar(f.head);this.b.head.add(H);this.H=H;const hb=new T.Bone(),jb=new T.Bone();jb.position.set(0,.075,-.01);hb.add(jb);H.add(hb);H.updateMatrixWorld(true);this.jaw=jb;
  const hm=new T.SkinnedMesh(memo('h'+key,()=>headGeo(c)),mat({vc:1,skin:1}));H.add(hm);hm.updateMatrixWorld(true);hm.bind(new T.Skeleton([hb,jb]));hm.frustumCulled=false;
  const w=c.face?.w||1,mk=(geo,o)=>new T.Mesh(geo,mat(o));this.eyes=[];this.lids=[];this.brows=[];
  const teeth=mk(new T.SphereGeometry(1,16,8),{c:'#d8cdb4'});teeth.scale.set(.018,.006,.012);teeth.position.set(0,.0555,.068);H.add(teeth);const inn=mk(new T.SphereGeometry(1,16,10),{c:'#240a0a',flat:1});inn.scale.set(.021,.013,.02);inn.position.set(0,.045,.058);H.add(inn);
  for(const k of[1,-1]){const e=new T.Group();e.position.set(.031*k*w,.108,.0715);const ba=mk(new T.SphereGeometry(.0152,24,16),{c:'#e8e2d6',gloss:1});e.add(ba);const ir=mk(new T.SphereGeometry(.0156,24,12,0,6.3,0,.47),{c:c.iris||'#5a3a22',gloss:1});ir.rotation.x=Math.PI/2;e.add(ir);const pu=mk(new T.SphereGeometry(.0159,16,8,0,6.3,0,.22),{c:'#050505',gloss:1});pu.rotation.x=Math.PI/2;e.add(pu);H.add(e);this.eyes.push(e);
   const L=[];for(const u of[1,-1]){const l=mk(new T.SphereGeometry(.0172,24,12,0,6.3,0,Math.PI/2),{c:mixHex(c.skin,'#7a3f34',.3),skin:1});l.position.copy(e.position);H.add(l);L.push(l)}this.lids.push(L);
   const br=mk(new T.CapsuleGeometry(.0048,.026,4,10),{c:c.hair});br.scale.set(1,1,.8);H.add(br);this.brows.push([br,k,w])}
  const hat={casco:()=>helm(f,c),boina:()=>boina(c),gorro:()=>gorro(c),venda}[c.hat];if(hat){const h=new T.Mesh(memo('g'+c.hat+c.helm,hat),mat({vc:1,cloth:1,metal:c.hat=='casco'}));H.add(h);this.hat=h}
  if(c.hat=='casco')for(const k of[1,-1]){const s=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V([.095*k,.115,.012]),V([.083*k,.06,.012]),V([.05*k*w,.008,.045]),V([0,-.006,.062])]),16,.0042,5),mat({c:'#2f3020'}));H.add(s)}
  this.hm={};for(const[s,k]of[['L',1],['R',-1]]){const G=new T.Group();const r=V(J['ha'+s]).sub(V(J['fa'+s])).normalize();G.quaternion.copy(basis(r,new T.Vector3(0,0,1)).multiply(basis(new T.Vector3(0,-1,0),new T.Vector3(0,0,1)).invert()));G.scale.setScalar(f.hand);this.b['ha'+s].add(G);const M=['a','g'].map(q=>{const h=new T.Mesh(memo('m'+(c.glove||c.skin)+q+s,()=>handGeo(c,q=='g',k)),mat({vc:1,skin:1}));G.add(h);return h});this.hm[s]=M}
  this.g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});this.pose({})}
 cara(e='calma',o={}){const p=typeof e=='string'?EXP[e]:e,bl=o.blink||0,lid=clamp(Math.max(p.lid,bl)),lk=o.look||[0,0];this.jaw.rotation.x=(p.j+(o.j||0))*.3;
  this.eyes.forEach(q=>q.rotation.set(-lk[1]*.5,lk[0]*.6,0));this.lids.forEach(([u,d])=>{u.rotation.x=lerp(-.5,.36,lid);d.rotation.x=Math.PI+lerp(.5,.3,lid)});
  this.brows.forEach(([b,k,w])=>{b.position.set(.031*k*w,.1335+p.b+(o.brow||0),.0905);b.rotation.set(0,k*.42,Math.PI/2+k*(p.a*-1)*.62)})}
 /** o: pos,yaw,hips[x,y,z],hr,sp,ch,nk,hd (euler), hL/hR (mano), fL/fR (tobillo), eL/eR kL/kR (polo), tL/tR (inclinacion pie), grip */
 pose(o){const{b,J}=this,g=this.g;if(o.pos)g.position.set(...o.pos);if(o.yaw!==undefined)g.rotation.y=o.yaw;const E=(n,r)=>b[n].rotation.set(...(r||[0,0,0]));
  b.hips.position.set(...add(J.hips,o.hips||[0,0,0]));E('hips',o.hr);E('spine',o.sp);E('chest',o.ch);E('neck',o.nk);E('head',o.hd);for(const n of['uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'])b[n].quaternion.identity();
  g.updateMatrixWorld(true);const gq=new T.Quaternion().setFromEuler(g.rotation);
  for(const[s,k]of[['L',1],['R',-1]]){this.ik(['ua'+s,'fa'+s,'ha'+s],V(o['h'+s]||[.27*k,J.hips[1]-.12,.06]),V(o['e'+s]||[.35*k,-.3,-1]),new T.Vector3(0,0,-1),gq,o['q'+s]);
   this.ik(['th'+s,'sh'+s,'ft'+s],V(o['f'+s]||J['ft'+s]),V(o['k'+s]||[.12*k,0,1]),new T.Vector3(0,0,1),gq,null,o['t'+s]||0,o['y'+s]||0);const G=o['g'+s]??o.grip??0;this.hm[s][0].visible=!G;this.hm[s][1].visible=!!G}
  g.updateMatrixWorld(true);return this}
 ik([u,l,e],tg,pole,rp,gq,qe,pitch,fy){const{b,J}=this,g=this.g,A=new T.Vector3().setFromMatrixPosition(b[u].matrixWorld),B=tg.applyMatrix4(g.matrixWorld);pole.applyQuaternion(gq);const r1=V(J[l]).sub(V(J[u])),r2=V(J[e]).sub(V(J[l])),a=r1.length(),c=r2.length(),D=B.clone().sub(A),d=clamp(D.length(),Math.abs(a-c)+.01,a+c-.002),n=D.normalize(),x=(a*a-c*c+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),P=pole.addScaledVector(n,-pole.dot(n)).normalize(),M=n.clone().multiplyScalar(x).addScaledVector(P,h),d2=n.clone().multiplyScalar(d).sub(M);
  const set=(k,q)=>{const pq=new T.Quaternion();b[k].parent.getWorldQuaternion(pq);b[k].quaternion.copy(pq.invert().multiply(q));b[k].updateMatrixWorld(true)};
  set(u,basis(M,P).multiply(basis(r1,rp).invert()));set(l,basis(d2,P).multiply(basis(r2,rp).invert()));
  if(e[0]=='f')set(e,gq.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(pitch,fy,0,'YXZ'))));else if(qe)b[e].quaternion.setFromEuler(new T.Euler(...qe))}
 /** paso de caminata: fase en ciclos */
 paso(ph,{largo=.36,alto=.13,abre=.1,y=0}={}){const f=k=>{let u=((ph+k)%1+1)%1;const L=this.f.leg,a=this.J.ftL[1];if(u<.6){const v=u/.6;return[lerp(largo,-largo,v)*L,a+(v>.75?(v-.75)*.22:0),v>.7?(v-.7)*1.6:v<.12?-(.12-v)*2.5:0]}const v=(u-.6)/.4;return[lerp(-largo,largo,v*v*(3-2*v))*L,a+.055+Math.sin(v*3.14)*alto*L-(v>.5?(v-.5)*.11:0),lerp(.5,-.3,v)]};const A=f(0),B=f(.5),ab=abre*this.f.bulk;return{fL:[ab,A[1]+y,A[0]],tL:A[2],fR:[-ab,B[1]+y,B[0]],tR:B[2],bob:-.035-.022*Math.cos(ph*12.566),tw:Math.cos(ph*6.283)}}
}
