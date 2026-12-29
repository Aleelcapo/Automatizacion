// Escultura por campos de distancia -> malla suave (surface nets)
import * as T from 'three';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const hash=(i,j=0,k=0)=>{let h=Math.imul(i|0,374761393)^Math.imul(j|0,668265263)^Math.imul(k|0,2147483647-1234567);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
export const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const L=lerp,h=hash;
 return L(L(L(h(i,j,k),h(i+1,j,k),a),L(h(i,j+1,k),h(i+1,j+1,k),a),b),L(L(h(i,j,k+1),h(i+1,j,k+1),a),L(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)};
export const ell=(c,r)=>(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];const a=x/r[0],b=y/r[1],d=z/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=a/r[0],f=b/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
export const cap=(a,b,r1,r2=r1)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1;return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*u[0]+py*u[1]+pz*u[2])/l);return Math.hypot(px-u[0]*h,py-u[1]*h,pz-u[2]*h)-lerp(r1,r2,h)}};
export const box=(c,s,r=.01)=>(x,y,z)=>{const a=Math.abs(x-c[0])-s[0]+r,b=Math.abs(y-c[1])-s[1]+r,d=Math.abs(z-c[2])-s[2]+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r};
export const tor=(c,rx,rz,r)=>(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];const k=Math.hypot(x/rx,z/rz)||1e-6,q=Math.hypot(x,z)*(1-1/k);return Math.hypot(q,y)-r};
/** prims: {f,m,k,sub} */
export const field=(P)=>{const F=(x,y,z)=>{let d=1e3;for(const p of P){const e=p.f(x,y,z),k=p.k||0;if(p.sub){if(k){const h=clamp(.5-.5*(d+e)/k);d=lerp(d,-e,h)+k*h*(1-h)}else d=Math.max(d,-e)}else if(k&&d<900){const h=clamp(.5+.5*(d-e)/k);d=lerp(d,e,h)-k*h*(1-h)}else d=Math.min(d,e)}return d};
 F.mat=(x,y,z)=>{let b=1e3,m=0;for(const p of P){const e=p.f(x,y,z)-(p.w||0);if(p.sub){if(p.m!==undefined&&Math.abs(e)<(p.e||.004)){m=p.m;b=-1e3}}else if(e<b){b=e;m=p.m}}return m};return F};
export function nets(f,a,b,h,col){
 const n=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/h)+1),[X,Y,Z]=n,V=new Float32Array(X*Y*Z),I=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)V[I(i,j,k)]=f(a[0]+i*h,a[1]+j*h,a[2]+k*h);
 const id=new Int32Array(X*Y*Z).fill(-1),p=[],q=[];
 const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const c=[];let s=0;for(let w=0;w<8;w++){const v=V[I(i+(w&1),j+(w>>1&1),k+(w>>2))];c.push(v);if(v<0)s++}if(!s||s==8)continue;
  let x=0,y=0,z=0,m=0;for(const[e,g]of E)if(c[e]<0!=c[g]<0){const t=c[e]/(c[e]-c[g]);x+=lerp(e&1,g&1,t);y+=lerp(e>>1&1,g>>1&1,t);z+=lerp(e>>2,g>>2,t);m++}
  id[I(i,j,k)]=p.length/3;p.push(a[0]+(i+x/m)*h,a[1]+(j+y/m)*h,a[2]+(k+z/m)*h)}
 const Q=(A,B,C,D,s)=>{if(A<0||B<0||C<0||D<0)return;s?q.push(A,B,C,A,C,D):q.push(A,C,B,A,D,C)};
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const v=V[I(i,j,k)]<0;
  if(v!=V[I(i+1,j,k)]<0)Q(id[I(i,j-1,k-1)],id[I(i,j,k-1)],id[I(i,j,k)],id[I(i,j-1,k)],v);
  if(v!=V[I(i,j+1,k)]<0)Q(id[I(i-1,j,k-1)],id[I(i-1,j,k)],id[I(i,j,k)],id[I(i,j,k-1)],v);
  if(v!=V[I(i,j,k+1)]<0)Q(id[I(i-1,j-1,k)],id[I(i,j-1,k)],id[I(i,j,k)],id[I(i-1,j,k)],v)}
 const N=p.length/3,nr=new Float32Array(N*3),co=new Float32Array(N*3),e=h*.6,C=new T.Color();
 for(let i=0;i<N;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];let u=f(x+e,y,z)-f(x-e,y,z),v=f(x,y+e,z)-f(x,y-e,z),w=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(u,v,w)||1;nr.set([u/l,v/l,w/l],i*3);
  if(col){C.set(col(f.mat?f.mat(x,y,z):0,x,y,z));co.set([C.r,C.g,C.b],i*3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));if(col)g.setAttribute('color',new T.BufferAttribute(co,3));g.setIndex(q);return g}
