import React, {useLayoutEffect, useRef} from 'react';
import {H, W, clamp} from './kit';
/** Mar y cielo de tormenta en 3D (WebGL, sin librerías). Metros; y arriba; la cámara mira hacia -z. */
export type Vista = {x?: number; y: number; z?: number; yaw?: number; pitch?: number; roll?: number; fov?: number};
export type Mundo = {t: number; v: Vista; mar?: number; luna?: [number, number]; r?: number; rx?: number; muro?: [number, number, number]; foco?: [number, number, number, number]; cerca?: number; hondo?: number; noche?: number; q?: number};
const rad = Math.PI / 180;
/** largo de onda, alto, dirección (grados) */
const ONDAS = [[74, 1.5, 78], [43, 1.05, 112], [27, .74, 60], [17, .47, 128], [10.5, .27, 84], [6.7, .165, 38], [4.1, .1, 141], [2.6, .055, 97]].map(([l, a, d]) => { const kk = 6.2832 / l; return {k: kk, a, dx: Math.cos(d * rad), dz: Math.sin(d * rad), w: Math.sqrt(9.8 * kk)}; });
/** Altura del agua en un punto del mundo: para que barcos y personas floten de verdad. */
export const agua = (x: number, z: number, t: number, mar = 1) => ONDAS.reduce((s, o) => s + o.a * mar * Math.sin(o.k * (o.dx * x + o.dz * z) - o.w * t), 0);
/** Igual que `agua`, pero contando que la ola también corre al agua de costado: es la altura exacta que se dibuja. */
export const aguaReal = (x: number, z: number, t: number, mar = 1) => { let a = x, b = z; for (let i = 0; i < 6; i++) { let u = 0, v = 0; for (const o of ONDAS) { const c = Math.cos(o.k * (o.dx * a + o.dz * b) - o.w * t) * o.a * mar * .82; u += o.dx * c; v += o.dz * c; } a = x - u; b = z - v; } return agua(a, b, t, mar); };
/** Punto del mundo → [px, py, píxeles por metro, distancia]. */
export const proy = (v: Vista, x: number, y: number, z: number): [number, number, number, number] => { const a = (v.yaw ?? 0) * rad, p = (v.pitch ?? 0) * rad, r = (v.roll ?? 0) * rad, X = x - (v.x ?? 0), Y = y - v.y, Z = z - (v.z ?? 0), x1 = X * Math.cos(a) + Z * Math.sin(a), z1 = -X * Math.sin(a) + Z * Math.cos(a), y2 = Y * Math.cos(p) + z1 * Math.sin(p), z2 = -Y * Math.sin(p) + z1 * Math.cos(p), d = Math.max(.05, -z2), f = H / 2 / Math.tan((v.fov ?? 60) * rad / 2), sx = x1 * f / d, sy = -y2 * f / d; return [W / 2 + sx * Math.cos(r) - sy * Math.sin(r), H / 2 + sx * Math.sin(r) + sy * Math.cos(r), f / d, d]; };

export const COMUN = `#version 300 es
precision highp float; uniform float T, R, RX, NO; uniform vec3 L, CAM; uniform mat3 VM; uniform float F;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec3 base(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.93,.40,.27),vec3(.40,.15,.28),smoothstep(0.,.17,h));c=mix(c,vec3(.10,.075,.19),smoothstep(.10,.46,h));c=mix(c,vec3(.025,.025,.075),smoothstep(.4,.95,h));c*=.74;c=mix(c,c*vec3(.38,.5,.8),NO);
 float m=max(dot(d,L),0.);c+=vec3(1.,.72,.42)*(pow(m,16.)*.17+pow(m,110.)*.42)*(1.-NO*.5);return c;}
vec3 cielo(vec3 d){vec3 c=base(d);float m=max(dot(d,L),0.);
 vec2 u=d.xz/(max(d.y,0.)+.16)*.95+vec2(T*.018,T*.01);vec2 l=L.xz/(L.y+.16)*.95+vec2(T*.018,T*.01);
 float a=fb(u),b=fb(u+normalize(l-u+1e-4)*.13),den=smoothstep(.40,.66,a),fil=clamp((a-b)*5.+.25,0.,1.);
 float di=smoothstep(.99868,.99882,m);c=mix(c,vec3(1.9,1.35,.72)*(.62+.62*smoothstep(.25,.62,fb(d.xy*38.+3.))),di*(1.-den*.9));
 vec3 nb=mix(vec3(.055,.04,.10),vec3(.30,.13,.22),smoothstep(.35,.0,d.y));nb+=vec3(1.,.55,.33)*fil*(.16+.95*pow(m,7.));
 float az=atan(d.x,-d.z),q=az-RX;nb+=vec3(.62,.72,1.)*R*(.35+fil)*exp(-q*q*5.)*1.5;c=mix(c,nb,den*smoothstep(-.01,.09,d.y)*.95);c+=vec3(.35,.42,.75)*R*.32*exp(-q*q*3.);
 float h=d.y,j=(ns(vec2(h*13.,3.))-.5)*.20+(ns(vec2(h*48.,9.))-.5)*.055,e=abs(q-j),w=smoothstep(.62,.5,h)*step(0.,h);c+=R*w*(vec3(1.)*smoothstep(.0058,.0018,e)*3.+vec3(.5,.62,1.)*exp(-e*34.)*.75);
 float j2=j+(.36-h)*(.5+.4*ns(vec2(h*30.,1.))),e2=abs(q-j2);c+=R*smoothstep(.36,.34,h)*smoothstep(.10,.16,h)*(vec3(1.)*smoothstep(.0036,.001,e2)*2.+vec3(.5,.62,1.)*exp(-e2*60.)*.35);return c;}
vec3 tono(vec3 c){c=c*1.06;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./1.12));}`;
export const VQ = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}`;
export const FQ = COMUN + `
in vec2 v;out vec4 o;uniform float HO;
float rayo(float a){return pow(ns(vec2(a*5.+T*.16,T*.13)),2.)*.9+pow(ns(vec2(a*13.-T*.2,T*.16+4.)),3.)*1.1;}
void main(){vec3 d=normalize(transpose(VM)*vec3(v.x*${(W / H).toFixed(5)}/F,v.y/F,-1.));
 if(HO>1.5){float up=d.y,dep=clamp(-CAM.y/32.,0.,1.);vec3 X=normalize(cross(L,vec3(0.,0.,1.))),Y=cross(X,L);float cs=max(dot(d,L),0.),a=atan(dot(d,Y),dot(d,X));
  float ra=rayo(a),cw=.5*smoothstep(2.6,3.14159,abs(a));if(cw>0.)ra=mix(ra,rayo(a-6.28318*sign(a)),cw);ra*=smoothstep(.03,.30,sqrt(max(1.-cs*cs,0.)))*pow(cs,1.6);
  if(HO>2.5){o=vec4(vec3(.50,.98,.90)*ra*mix(.34,.13,dep)*(1.-NO),1.);return;}
  vec3 c=mix(vec3(.006,.045,.085),vec3(.020,.235,.315),smoothstep(-.75,.30,up));c=mix(c,vec3(.11,.56,.60),smoothstep(.10,.95,up));c=mix(c,vec3(.55,.95,.86),pow(cs,5.)*.55);c*=mix(1.12,.60,dep);c+=vec3(.42,.95,.88)*ra*mix(.42,.22,dep);
  if(up>.015&&CAM.y<0.){float di=-CAM.y/up;vec2 q=CAM.xz+d.xz*di;float w1=abs(ns(q*.55+T*.35)-ns(q*.7-vec2(T*.3,T*.1))),w2=abs(ns(q*1.7+T*.6)-ns(q*2.1-T*.5)),ca=pow(1.-w1,7.)*.7+pow(1.-w2,9.)*.45;float sn=smoothstep(.60,.80,up+(ns(q*.8+T*.4)-.5)*.16);vec3 su=mix(vec3(.02,.24,.31),vec3(.42,.90,.86),sn)+vec3(.55,.95,.85)*ca*mix(.28,.75,sn);su=(floor(su*7.)+smoothstep(.3,.7,fract(su*7.)))/7.;c=mix(c,su,exp(-di*.050));}
  c=mix(c,c*vec3(.20,.26,.36),NO);o=vec4(tono(c),1.);return;}
 if(HO>0.){vec2 u=v*vec2(.5625,1.);float y=v.y*.5+.5;vec3 c=mix(vec3(.004,.02,.045),vec3(.02,.17,.24),smoothstep(.0,.7,y+HO*.12));c=mix(c,vec3(.10,.50,.55),smoothstep(.55,1.05,y));
  vec2 s=u-vec2(.16,1.35);float a=atan(s.x,-s.y),ra=pow(ns(vec2(a*9.+T*.23,T*.17)),2.)*.8+pow(ns(vec2(a*23.-T*.3,T*.2+4.)),3.)*.9;c+=vec3(.42,.95,.92)*ra*smoothstep(-.35,1.05,v.y)*.62;c+=vec3(.7,1.,.95)*exp(-length(s)*1.9)*.55;
  float su=smoothstep(.80,.99,v.y+.05*sin(u.x*7.+T*2.)+.03*sin(u.x*17.-T*3.));vec2 k=vec2(u.x*5./(1.25-v.y),1./(1.25-v.y));float ca=pow(1.-abs(ns(k*1.3+T*.5)-ns(k*1.7-T*.4)),9.);c+=su*vec3(.5,.95,.9)*ca*.8;
  for(int i=0;i<3;i++){float f=float(i);vec2 g=u*(9.+f*7.)+vec2(T*.1+f*3.,T*(.25+f*.1));vec2 id=floor(g);vec2 q=fract(g)-.5-(vec2(h1(id),h1(id+7.))-.5)*.6;c+=vec3(.6,.95,.9)*smoothstep(.07,.0,length(q))*step(.72,h1(id+3.))*.35*(1.-f*.25);}
  o=vec4(tono(c),1.);return;}
 o=vec4(tono(cielo(d)),1.);}`;
const N = ONDAS.length, g = (n: number) => n.toFixed(5);
export const VM_ = COMUN + `
in vec2 p;uniform float MAR;uniform vec3 MU;uniform vec4 BA;uniform vec2 BL;uniform float QU;out vec3 P;out vec3 Nn;out float Es;out float Al;out float De;
vec3 des(vec2 q,float r,out float es){vec3 s=vec3(q.x,0.,q.y);es=0.;float ph,c,sn,at;
${ONDAS.map((o, i) => `at=MAR*${g(o.a)}*smoothstep(${g(6.2832 / o.k * 60)},${g(6.2832 / o.k * 12)},r);ph=${g(o.k)}*(${g(o.dx)}*q.x+${g(o.dz)}*q.y)-${g(o.w)}*T;c=cos(ph);sn=sin(ph);s+=vec3(${g(-.0)}+${g(o.dx * .82)}*at*c,at*sn,${g(o.dz * .82)}*at*c);es+=at*${g(o.k * 1.9)}*sn;`).join('\n')}
 if(MU.y>0.){float z0=MU.x+q.x*q.x*.006+(ns(vec2(q.x*.09,1.))-.5)*5.,u=(q.y-z0);float an=u>0.?MU.z*.55:MU.z*1.9;float e=exp(-u*u/(an*an));float al=MU.y*e*(.86+.28*ns(vec2(q.x*.16,T*.3)));s.y+=al;float k=al/MU.y;s.z+=k*k*k*MU.y*.62;s.y-=k*k*k*k*MU.y*.10;es+=smoothstep(.88,1.02,k)*1.1;}
 if(BL.x>0.){vec2 k=q-BA.xy;k=vec2(k.x*BA.z-k.y*BA.w,k.x*BA.w+k.y*BA.z);vec2 u=k/BL;float e=pow(pow(abs(u.x),3.)+pow(abs(u.y),3.),.3333);s.y=mix(s.y,min(s.y,-1.)-.6,smoothstep(1.02,.86,e));es+=.75*smoothstep(1.55,1.0,e)*(1.-QU*.45);float a=-(k.x+BL.x*.8);if(a>0.&&QU<.5){float w=BL.y*(.75+a*.035);es+=1.05*smoothstep(w,w*.35,abs(k.y))*exp(-a*.02)+.5*exp(-pow((abs(k.y)-BL.y*(1.+a*.11))/(1.+a*.03),2.))*exp(-a*.022);}}
 return s;}
void main(){float r=(CAM.y>14.||VM[1][2]>.5||BL.x>0.?mix(.03,.003,QU):.35)*pow(CAM.y>14.||VM[1][2]>.5||BL.x>0.?mix(90000.,900000.,QU):9000.,p.x),a=(p.y-.5)*3.1;if(BL.x>0.)a*=mix(2.0269,1.,smoothstep(2.5,9.,r));float yw=atan(-VM[0][2],VM[2][2]);vec2 dir=vec2(sin(a+yw),-cos(a+yw));if(CAM.y>14.||VM[1][2]>.5){a=(p.y-.5)*6.2832;dir=vec2(sin(a),-cos(a));}
 vec2 q=CAM.xz+dir*r;float e0,e1;float h=max(.05,r*.012);vec3 A=des(q,r,e0),B=des(q+vec2(h,0.),r,e1),C=des(q+vec2(0.,h),r,e1);P=A;Nn=normalize(cross(C-A,B-A));Es=e0;Al=A.y;
 vec3 e=VM*(A-CAM);De=-e.z;gl_Position=vec4(e.x*F*${g(H / W)},e.y*F,(-e.z*1.0002-.2),-e.z);}`;
export const FM = COMUN + `
in vec3 P;in vec3 Nn;in float Es;in float Al;in float De;out vec4 o;uniform float CE,MAR,ES;uniform vec4 FO;uniform vec3 MU;
void main(){if(CE>0.&&De>CE)discard;vec3 V=P-CAM;float d=length(V);V/=d;float ce=1./(1.+d*.03);
 vec2 q=P.xz;float e=.09;vec2 g1=q*1.15+vec2(T*.5,-T*.8),g2=q*3.1-vec2(T*.9,T*.6);float a=fb(g1),ax=fb(g1+vec2(e,0.)),az=fb(g1+vec2(0.,e)),b=ns(g2),bx=ns(g2+vec2(e,0.)),bz=ns(g2+vec2(0.,e));
 vec3 n=normalize(Nn+vec3(-(ax-a)*1.9-(bx-b)*.5,0.,-(az-a)*1.9-(bz-b)*.5)*ce*1.25);if(dot(n,V)>0.)n=normalize(n-V*dot(n,V)*1.03);
 float fr=.03+.97*pow(1.-max(dot(n,-V),0.),5.);vec3 re=reflect(V,n);re.y=abs(re.y);vec3 c=mix(vec3(.006,.045,.075),vec3(.012,.10,.13),clamp(Al*.16/max(MAR,.3)+.5,0.,1.));c=mix(c,c*vec3(.6,.7,1.),NO);
 float em=smoothstep(.55,1.,-V.y);c*=1.+em*.8;{float rz=(ns(q*2.3+vec2(T*.6,T*.3))-ns(q*2.3+vec2(T*.6+.22,T*.3-.22)))*2.+(ns(q*6.1-vec2(T*.5,T*.8))-ns(q*6.1-vec2(T*.5-.2,T*.8+.2)))*.9;c+=em*max(rz,0.)*vec3(.03,.20,.24)*(.4+.6*ce);c*=1.+em*min(rz,0.)*.7;float ka=pow(1.-abs(ns(q*1.6+T*.45)-ns(q*2.1-T*.35)),16.);c+=em*ka*vec3(.10,.42,.44)*.32*ce;}float con=pow(max(dot(V,normalize(vec3(L.x,.0,L.z))),0.),2.);float su=max(Al,0.)*.10+smoothstep(.1,1.2,Es)*.35;c+=vec3(.03,.50,.47)*su*(.25+.95*con)*(1.-fr);
 if(MU.y>0.){float w=smoothstep(.22,1.,Al/MU.y);c+=vec3(.01,.30,.32)*w*w*(.35+.75*pow(max(dot(V,L),0.),3.));c*=.55+.6*ns(vec2(P.x*.35,P.y*.12+T*.5));float ve=ns(vec2(P.x*1.4+ns(vec2(P.y*.5,P.x))*1.5,P.y*.16+T*.9));c+=vec3(.35,.75,.75)*smoothstep(.60,.85,ve)*w*.30;if(ES>0.){c*=mix(.38,1.05,w);float rq=ns(vec2(P.x*.55+ns(P.yx*.35)*2.6,P.y*.42-T*1.3)),rl=1.-smoothstep(.0,.055,abs(fract(rq*4.)-.5));c+=vec3(.62,.80,.80)*rl*smoothstep(.25,.7,w)*.55;float cr=smoothstep(.86,.90,w+(ns(vec2(P.x*.9,P.y*.8+T*2.))-.5)*.30);c=mix(c,vec3(.93,.98,.98)*(.86+.22*smoothstep(.42,.5,ns(vec2(P.x*.8,P.y*1.2-T)))),cr*.96);}}
 c=mix(c,base(re)*.92,fr*.9);float sp=max(dot(re,L),0.);c+=vec3(1.,.80,.52)*(pow(sp,420.)*7.+pow(sp,60.)*.42);
 vec3 rl=normalize(vec3(sin(RX),.35,-cos(RX)));c+=vec3(.55,.68,1.)*R*(pow(max(dot(re,rl),0.),18.)*.9+.045);
 float fo=Es*.62+(fb(q*vec2(1.0,1.5)+vec2(0.,T*.25))-.5)*1.25+(ns(q*vec2(6.,9.))-.5)*.34*ce+(ns(q*17.)-.5)*.22*ce,f=smoothstep(.62,.76,fo),f2=smoothstep(.34,.62,fo);float rd=1.-abs(ns(q*1.7+fb(q*.8)*2.2)*2.-1.);float red=smoothstep(.86,.99,rd)*smoothstep(46.,8.,d);
 vec3 bl=mix(vec3(.50,.62,.70),vec3(.98,.86,.76),.35+.65*max(dot(n,L),0.))*(1.-NO*.45);if(ES>0.){float lu=dot(c,vec3(.3,.55,.15))+1e-4,k=pow(lu,.45)*9.+(fb(q*.9)-.5)*.7,z=(floor(k)+smoothstep(.30,.62,fract(k)))/9.;c*=mix(1.,pow(z,2.222)/lu,ES);}c=mix(c,bl*.55,f2*.38*smoothstep(.3,.9,ns(q*4.2)));c=mix(c,bl*.5,red*.16*smoothstep(.35,.7,ns(q*.23)));float gr=fb(q*7.+T*.4);c=mix(c,bl*(.34+1.5*gr*gr+.4*ns(q*26.)*ce),f*(.72+.28*gr));
 if(FO.w>0.){vec2 k=(q-FO.xy)/FO.z;float s=exp(-dot(k,k)*dot(k,k));c+=s*FO.w*(vec3(.95,.82,.55)*(.10+.55*pow(max(dot(n,normalize(-V+vec3(0.,.8,0.))),0.),6.))+c*2.4);}
 float ni=(1.-exp(-d*.0042))*pow(1.-abs(V.y),3.);c=mix(c,base(normalize(vec3(V.x,.012,V.z)))*.93,ni);float al=CE>0.?smoothstep(CE,CE*.78,De):1.;o=vec4(tono(c)*al,al);}`;

type G = {cv: HTMLCanvasElement; gl: WebGL2RenderingContext; q: WebGLProgram; m: WebGLProgram; vq: WebGLVertexArrayObject; vm: WebGLVertexArrayObject; n: number};
let gg: G | null = null;
const prepara = (): G => { if (gg && !gg.gl.isContextLost()) return gg; const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', {preserveDrawingBuffer: true, antialias: true, premultipliedAlpha: true, alpha: true})!; if (!gl) throw new Error('sin WebGL2: usar --gl=swangle');
  const pr = (a: string, b: string) => { const p = gl.createProgram()!; for (const [ty, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]] as const) { const x = gl.createShader(ty)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? 'shader'); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link'); return p; };
  const vao = (d: Float32Array, ix?: Uint32Array) => { const a = gl.createVertexArray()!; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (ix) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); } return a; };
  const A = 460, B = 340, v = new Float32Array((A + 1) * (B + 1) * 2), ix = new Uint32Array(A * B * 6); let i = 0, j = 0; for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) { v[i++] = a / A; v[i++] = b / B; } for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const o = a * (B + 1) + b; ix[j++] = o; ix[j++] = o + 1; ix[j++] = o + B + 1; ix[j++] = o + 1; ix[j++] = o + B + 2; ix[j++] = o + B + 1; }
  return gg = {cv, gl, q: pr(VQ, FQ), m: pr(VM_, FM), vq: vao(new Float32Array([-1, -1, 3, -1, -1, 3])), vm: vao(v, ix), n: ix.length}; };

export const pinta = (w: Mundo, dst: HTMLCanvasElement) => { const {cv, gl, q, m, vq, vm, n} = prepara(), {v, t, mar = 1, luna = [-14, 15], r = 0, rx = 10, muro = [0, 0, 1], foco = [0, 0, 1, 0], cerca = 0, hondo = 0, noche = 0} = w, A = dst.width, B = dst.height; if (cv.width !== A || cv.height !== B) { cv.width = A; cv.height = B; } gl.viewport(0, 0, A, B);
  const a = (v.yaw ?? 0) * rad, p = (v.pitch ?? 0) * rad, z = -(v.roll ?? 0) * rad, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), cz = Math.cos(z), sz = Math.sin(z);
  const X = [ca, 0, sa], Y = [-sa * sp, cp, ca * sp], Z = [-sa * cp, -sp, ca * cp], f0 = X.map((u, i) => cz * u - sz * Y[i]), f1 = X.map((u, i) => sz * u + cz * Y[i]), M = new Float32Array([f0[0], f1[0], Z[0], f0[1], f1[1], Z[1], f0[2], f1[2], Z[2]]);
  const la = luna[0] * rad, lh = luna[1] * rad, pon = (P: WebGLProgram) => { gl.useProgram(P); const u = (k: string) => gl.getUniformLocation(P, k); gl.uniform1f(u('T'), t); gl.uniform1f(u('R'), r); gl.uniform1f(u('RX'), rx * rad); gl.uniform1f(u('NO'), noche); gl.uniform3f(u('L'), Math.sin(la) * Math.cos(lh), Math.sin(lh), -Math.cos(la) * Math.cos(lh)); gl.uniform3f(u('CAM'), v.x ?? 0, v.y, v.z ?? 0); gl.uniformMatrix3fv(u('VM'), false, M); gl.uniform1f(u('F'), 1 / Math.tan((v.fov ?? 60) * rad / 2)); gl.uniform1f(u('HO'), hondo); gl.uniform1f(u('MAR'), mar); gl.uniform3f(u('MU'), ...muro); gl.uniform4f(u('FO'), ...foco); gl.uniform1f(u('CE'), cerca); };
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); if (!cerca) { pon(q); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES, 0, 3); } if (!hondo) { gl.enable(gl.DEPTH_TEST); pon(m); gl.bindVertexArray(vm); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0); }
  const c = dst.getContext('2d')!; c.clearRect(0, 0, A, B); c.drawImage(cv, 0, 0); };
/** Capa del mundo 3D. cerca > 0: solo el agua más próxima que esa distancia, para tapar lo que flota detrás. */
export const Oceano: React.FC<Mundo> = w => { const ref = useRef<HTMLCanvasElement>(null), q = clamp(w.q ?? 1, .2, 1); useLayoutEffect(() => { if (ref.current) pinta(w, ref.current); }); return <canvas ref={ref} width={Math.round(W * q)} height={Math.round(H * q)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />; };
