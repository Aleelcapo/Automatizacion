import * as THREE from 'three';
/** Acabado de dibujo: bandas de sombra pintadas, luz de borde, tinta negra y borde blanco de calcomanía. */
export const LUZ = {sol: {value: new THREE.Vector3(-.5, .62, .6).normalize()}, luz: {value: new THREE.Color('#ffe2bd')}, sombra: {value: new THREE.Color('#39406e')}, filo: {value: new THREE.Color('#ffb27a')}, rayo: {value: 0}, t: {value: 0}, alto: {value: 1920}, niebla: {value: new THREE.Color('#8a4a55')}, dn: {value: 0}, caus: {value: 0}};
const RUIDO = `float hh(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ff(vec3 p){return nn(p)*.55+nn(p*2.1+3.)*.3+nn(p*4.3+7.)*.15;}`;
const VERT = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vP,vR,vRN;varying vec2 vU;varying float vD;uniform float boca,infla;
void main(){vR=position;vRN=normal;vU=uv;vec3 transformed=position+normal*infla*smoothstep(.225,.165,abs(position.x))*smoothstep(1.49,1.40,position.y);
#if defined(CARA)||defined(MUEVE)
transformed.y-=boca*.025*smoothstep(1.627,1.604,position.y)*smoothstep(-.01,.06,position.z)*step(1.52,position.y);
#endif
vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#ifdef USE_INSTANCING
transformed=(instanceMatrix*vec4(transformed,1.)).xyz;objectNormal=mat3(instanceMatrix)*objectNormal;vR+=instanceMatrix[3].xyz;
#endif
vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`;
const FRAG = `uniform vec3 color,color2,sol,luz,sombra,filo,niebla;uniform float rayo,t,mojado,escala,brilla,dn,caus;uniform int tipo;uniform sampler2D mapa;uniform vec3 agua;uniform vec4 tajo;varying vec3 vN,vP,vR,vRN;varying vec2 vU;varying float vD;
${RUIDO}
float li(float d,float a){return 1.-smoothstep(a*.6,a,abs(d));}
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP),b=color;if(!gl_FrontFacing)n=-n;float ink=0.,x=abs(vR.x);float ref=0.;
#ifdef MAPA
vec4 mm=texture2D(mapa,vU);b=mix(b,mm.rgb,mm.a);
#endif
#ifdef CARA
{vec2 u=vec2(vR.x/.24+.5,(vR.y-1.545)/.28);float k=smoothstep(.02,.05,vR.z)*smoothstep(.02,.2,vRN.z+.18);vec4 c=texture2D(mapa,u);b=mix(b,c.rgb/max(c.a,.001),c.a*k*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.));b=mix(b,color*vec3(1.08,.72,.66),.38*smoothstep(.05,.0,length(vR.xy*vec2(1.,1.)-vec2(sign(vR.x)*.06,1.668)))*k+.3*smoothstep(.022,.0,length(vR-vec3(0.,1.674,.135))));}
#endif
if(tipo==1){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){ink=max(li(vR.x-.0,.0038),0.)*step(0.,vR.z)*step(vR.y,1.5);ink=max(ink,li(vR.x-.03,.0026)*step(0.,vR.z)*step(vR.y,1.5)*.8);ref=1.-step(.026,abs(vR.y-1.035));ref=max(ref,1.-step(.022,abs(vR.y-.80)));float bo=length(vec2(vR.x-.015,mod(vR.y-.02,.105)-.052));if(vR.z>0.&&bo<.009){b=color2;ink=0.;}
 if(vR.z>0.&&vR.y<.99&&vR.y>.84&&x>.062&&x<.165){float d=min(min(x-.062,.165-x),min(vR.y-.84,.99-vR.y));ink=max(ink,1.-smoothstep(.002,.0045,d));ink=max(ink,li(vR.y-.955,.004));}}else{ref=1.-step(.024,abs(s-.36));ink=max(ink,li(s-.485,.004));}}
if(tipo==2){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){if(vR.y>1.335+.04*x)b=color2;ink=li(vR.y-1.335-.04*x,.004);ink=max(ink,li(vR.x,.005)*step(0.,vR.z));ref=1.-step(.020,abs(vR.y-1.13));if(vR.y<.915)b=color2;ink=max(ink,li(vR.y-.915,.004));}else{if(s<.02)b=color2;ink=li(s-.02,.004);ref=1.-step(.022,abs(s-.2));if(s>.475)b=color2;ink=max(ink,li(s-.475,.004));}}
if(tipo==3){b=mix(b,color2,step(vR.y,.045));ink=li(vR.y-.045,.004);ink=max(ink,li(vR.y-.29,.004));}
if(tipo==5){float y0=1.817+vR.z*.10;if(vR.y<y0+.030)b=color2;if(vR.z>.10&&vR.y<1.806)b=vec3(.07,.06,.08);if(vR.z>.05&&length(vec2(vR.x,vR.y-1.844)*vec2(1.,1.1))<.022)b=vec3(.95,.72,.20);ink=li(vR.y-y0-.030,.003);}
if(tipo==6){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){if(vR.y>.86&&x>.115-.05*smoothstep(1.3,1.0,vR.y)){b=color2;}ink=li(x-.115+.05*smoothstep(1.3,1.0,vR.y),.0035)*step(.86,vR.y);ink=max(ink,li(vR.x,.0045)*step(0.,vR.z)*step(1.0,vR.y));if(vR.y<.86){float kk=length((vec2(x-.115,vR.y-.50))*vec2(1.,.55));if(vR.z>0.&&kk<.050){b=color2*.8;}ink=max(ink,li(kk-.050,.0035)*step(0.,vR.z));}}else{if(s<.10)b=color2;ink=li(s-.10,.0035);ref=1.-step(.008,abs(s-.13));ink=max(ink,li(s-.50,.0035));}}
if(tipo==10){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;if(s>.08&&x>.235&&vR.y>.95){float w=abs(s-.155);if(w<.022)b=color2;ink=li(w-.022,.0028);ink=max(ink,li(fract((s-.275)*26.)-.5,.055)*step(abs(s-.275),.052)*.55);ink=max(ink,li(s-.44,.0035));if(s>.44)b*=.80;}else if(vR.y>.87){float w=abs(vR.y-1.03);if(w<.017)b=vec3(.55,.58,.63);ink=li(w-.017,.0030);ink=max(ink,li(vR.y-1.40,.0026)*step(x,.17)*.7);}else{float w=abs(vR.y-.715);if(w<.024)b=color2;ink=li(w-.024,.0028);ink=max(ink,li(fract((vR.y-.5)*24.)-.5,.055)*step(abs(vR.y-.5),.07)*.55);}}
if(tipo==11){float w=abs(x-.050);if(x<.050&&vR.y>1.66)b=color2;ink=li(w,.0026)*step(1.66,vR.y);}
if(tipo==12){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){float w=abs(vR.y-1.05);if(w<.014)b=color2;ink=li(w-.014,.0028);ink=max(ink,li(length(vec2(x,(vR.y-1.53)*.8))-.118,.0032)*step(0.,vR.z));}else{if(s>.44)b=vec3(.90,.92,.90);ink=li(s-.44,.004);}}
if(tipo==13){float an=atan(vRN.z,vRN.y)-.62;float pa=vR.x*9.;for(int i=0;i<2;i++){vec2 c=i==0?vec2(0.,tajo.x):vec2(.30,tajo.z);float hw=i==0?tajo.y:tajo.w;if(c.y>.003){vec2 q=vec2((vR.x-c.x)/c.y,an/hw);q.y+=.12*sin(vR.x*60.);float d=length(q);if(d<1.)b=vec3(.16,.02,.05);else if(d<1.5)b=mix(vec3(1.,.66,.58),b,smoothstep(1.25,1.5,d));ink=max(ink,li(d-1.,.07));}}ink=max(ink,.30*li(fract(vR.x*2.6+.18*sin(vRN.y*4.))-.5,.018));b=mix(b,b*1.16+.03,smoothstep(.12,.08,abs(an+.10+.10*sin(pa))));}
if(tipo==16){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){if(vR.z>0.){ink=li(vR.x-.075-.02*(vR.y-1.2),.0030)*step(1.06,vR.y)*step(vR.y,1.49);for(int i=0;i<4;i++){float yy=1.12+float(i)*.095;float q=min(length(vec2(vR.x-.050,vR.y-yy)),length(vec2(vR.x+.050,vR.y-yy)));if(q<.0125)b=color2;ink=max(ink,li(q-.0125,.0026));}}ink=max(ink,li(abs(vR.y-1.05)-.016,.003));if(abs(vR.y-1.05)<.016)b=color2;if(vR.y<1.034)b*=vec3(.93,.90,.86);if(vR.y>1.508){b=color2;}ink=max(ink,li(vR.y-1.508,.003));}else{if(s>.42)b=color2;ink=li(s-.42,.004);}}
if(tipo==17){float h=vR.y-1.752-vR.z*.17;ink=max(ink,li(h-.112,.0028));}
if(tipo==18){float s=(x-.19)*.7071-(vR.y-1.43)*.7071;bool br=x>.24||(x>.2&&vR.y>1.15&&vR.y<1.4);if(!br){float an=.118+.07*smoothstep(1.22,1.10,vR.y);bool de=vR.z>0.&&vR.y<1.375&&(x<an||vR.y<1.12);if(de)b=color2;if(vR.z>0.){ink=max(ink,li(x-an,.003)*step(1.10,vR.y)*step(vR.y,1.375));ink=max(ink,li(vR.y-1.375,.003)*step(x,an));float ti=abs(x-.085-.10*(1.48-vR.y)*-.2);if(vR.y>1.375&&ti<.014)b=color2;ink=max(ink,li(ti-.014,.0026)*step(1.375,vR.y));float bo=max(abs(x)-.075,abs(vR.y-1.17)-.035);ink=max(ink,li(bo,.0026));}if(abs(vR.y-1.09)<.011)b=color2*.8;ink=max(ink,li(abs(vR.y-1.09)-.011,.0026));}else if(s>.28){b=vec3(.95,.86,.76)*color+.05;ink=li(s-.28,.004);}}
if(tipo==19){bool br=x>.22;if(br){float m=x-.335;if(m>0.)b=tajo.rgb;ink=li(m,.0045);if(abs(m+.016)<.007)b=color2;}else{if(vR.y<1.00)b=color2;ink=li(vR.y-1.00,.004);if(vR.y<.60)b=tajo.rgb;ink=max(ink,li(vR.y-.60,.0045));if(abs(vR.y-.628)<.008&&vR.y<.64)b=color;if(vR.y>1.525)b=tajo.rgb;ink=max(ink,li(vR.y-1.525,.0035));}}
if(tipo==20){bool br=x>.22;if(br){b=tajo.rgb;}else{float s=x-.10-.30*max(0.,1.40-vR.y)*step(vR.y,1.40);float c=length(vec2(x,(vR.y-1.53)*.75))-.105;bool te=(x<.155-.25*max(0.,vR.y-1.22)+.0)&&c>0.&&vR.y<1.50;if(vR.y<1.22)te=true;if(!te)b=tajo.rgb;if(vR.y>1.0){ink=li(c,.0035)*step(vR.y,1.53)*step(x,.10);ink=max(ink,li(x-(.155-.25*max(0.,vR.y-1.22)),.0035)*step(1.22,vR.y)*step(vR.y,1.48));}if(vR.y<1.00)b=color2;ink=max(ink,li(vR.y-1.00,.004));if(vR.y<.60)b=tajo.rgb;ink=max(ink,li(vR.y-.60,.0045));}}
if(tipo==21){bool br=x>.22;float m=x-.335;vec3 f=b;vec2 g=vec2(br?vR.x*.7:atan(vR.x,vR.z)*.16,vR.y)*9.;vec2 i=floor(g+vec2(.5*mod(floor(g.y),2.),0.)),q=fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5;float a=atan(q.y,q.x),r=length(q);float fl=r-.17-.09*cos(a*5.);if(vR.y>1.0||br){if(fl<0.)f=vec3(.98,.95,.86);if(r<.07)f=vec3(1.,.72,.20);ink=li(fl,.045)*.8;}b=f;if(br){if(m>0.){b=tajo.rgb;ink=0.;}ink=max(ink,li(m,.0045));}else{ink=max(ink,li(vR.x,.0035)*step(0.,vR.z)*step(1.,vR.y));if(vR.y<1.00)b=color2;ink=max(ink,li(vR.y-1.00,.004));if(vR.y<.60)b=tajo.rgb;ink=max(ink,li(vR.y-.60,.0045));if(vR.y>1.525||(vR.z>0.&&vR.y>1.40&&x<(vR.y-1.40)*.45)){b=tajo.rgb;ink=max(ink*.0,li(x-(vR.y-1.40)*.45,.0035)*step(1.40,vR.y));}}}
if(tipo==15){float h=vR.y-1.752-vR.z*.17;ink=max(ink,li(h-.030,.0026));ink=max(ink,li(x-.045-.02*h,.0020)*.55*step(.03,h));}
if(tipo==14){ink=max(ink,max(li(vR.y-1.655,.0014),max(li(vR.y-1.640,.0014),li(vR.y-1.625,.0014)))*.6*smoothstep(.085,.06,x));if(vR.y>1.676-.0*x&&x<.05)b*=.9;}
if(tipo==8){float q=abs(nn(vR*24.)-.5)+abs(nn(vR*47.+4.)-.5)*.35;ink=smoothstep(.20*color2.r,.14*color2.r,q)*step(.01,color2.r);ink=max(ink,li(vR.y+.01+x*.35,.0018)*.5);}
if(tipo==7){ink=max(li(vR.y-1.13,.0035),li(vR.y-1.33-.1*x,.0035));float w=abs(vR.y-1.165);if(w<.020){b=color2;ink=0.;}ink=max(ink,li(w-.020,.003));if(vR.z>0.&&length(vec2(x-.125,vR.y-1.245))<.018){b=vec3(.92,.92,.88);}}
if(tipo==4){b*=.86+.28*step(.5,fract(atan(vR.z+.01,vR.x)*7.+vR.y*2.));}
b=mix(b,vec3(.93,.95,.90),ref);
float r=ff(vR*escala),r2=ff(vR*escala*2.7+5.),d=dot(n,sol)+(r-.5)*.52,s1=smoothstep(-.02,.05,d-.04),s2=smoothstep(-.02,.04,d-.42),s3=smoothstep(-.02,.03,d-.93);
vec3 c=b*sombra*(1.25+.5*max(n.y,0.)+.28*(r2-.5));c=mix(c,b*mix(sombra,luz,.62)*.86,s1);c=mix(c,b*luz,s2);c=mix(c,b*luz*1.13+.03,s3);
c*=.93+.14*r2;float fr=1.-max(dot(n,v),0.);float bo=smoothstep(.60,.68,fr+(r-.5)*.22)*smoothstep(-.25,.25,dot(n,normalize(vec3(-sol.x,.35,-abs(sol.z)-.4))));if(tipo!=9)c+=filo*bo*(.30+.7*b);
vec3 h=normalize(sol+v);float sp=max(dot(n,h),0.);c+=luz*mojado*smoothstep(.55,.62,pow(sp,34.)+(r2-.5)*.35)*.42;c+=b*brilla;c+=ref*vec3(.32,.33,.30)*smoothstep(.5,.9,dot(v,n));
if(caus>0.){vec2 q=vP.xz+vP.y*.35;float a=1.-abs(nn(vec3(q*2.6,t*.9))-nn(vec3(q*3.1+7.,t*.8+3.)));c+=luz*caus*(tipo==9?.45:1.)*(.35+b)*smoothstep(.86,.985,a)*smoothstep(-.1,.7,n.y+.35);}c+=rayo*vec3(.55,.66,1.)*b*(.35+.75*smoothstep(-.1,.3,dot(n,normalize(vec3(.35,.5,-.6)))));c=mix(c,b*.10,ink);
if(agua.z>.5){float k=smoothstep(agua.x+.10,agua.x-.02,vP.y);c=mix(c,c*vec3(.45,.75,.85),k*.8);}
c=mix(c,niebla,1.-exp(-vD*dn));gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);}`;
export type Opc = {color: string; color2?: string; tipo?: number; mapa?: THREE.Texture; cara?: boolean; mojado?: number; escala?: number; brilla?: number; doble?: boolean; mueve?: boolean; tres?: string};
export const toon = (o: Opc) => { const col = (c: string) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace); return new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, defines: {...(o.mapa && !o.cara ? {MAPA: ''} : {}), ...(o.cara ? {CARA: ''} : {}), ...(o.mueve ? {MUEVE: ''} : {})}, uniforms: {...LUZ, color: {value: col(o.color)}, color2: {value: col(o.color2 ?? '#1b1512')}, tipo: {value: o.tipo ?? 0}, mapa: {value: o.mapa ?? null}, mojado: {value: o.mojado ?? 0}, escala: {value: o.escala ?? 9}, brilla: {value: o.brilla ?? 0}, boca: {value: 0}, infla: {value: 0}, agua: {value: new THREE.Vector3()}, tajo: {value: o.tres ? new THREE.Vector4(...col(o.tres).toArray(), 1) : new THREE.Vector4()}}}); };
const VT = `#include <common>
#include <skinning_pars_vertex>
uniform float ancho,atras,alto,boca,infla;varying float vD;
void main(){vec3 transformed=position+normal*infla*smoothstep(.225,.165,abs(position.x))*smoothstep(1.49,1.40,position.y);vec3 objectNormal=normal;
#ifdef CARA
transformed.y-=boca*.025*smoothstep(1.627,1.604,position.y)*smoothstep(-.01,.06,position.z)*step(1.52,position.y);
#endif
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#ifdef USE_INSTANCING
transformed=(instanceMatrix*vec4(transformed,1.)).xyz;objectNormal=mat3(instanceMatrix)*objectNormal;
#endif
vec4 m=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelViewMatrix)*objectNormal);vD=-m.z;float px=-m.z/(projectionMatrix[1][1]*960.);float w=ancho*clamp(3.2/max(-m.z,.01),.30,1.6);m.xyz+=n*px*w;vec4 c=projectionMatrix*m;vec4 q=projectionMatrix*(m-vec4(0.,0.,atras,0.));c.z=q.z/q.w*c.w;gl_Position=c;}`;
export const tinta = (ancho = 5, color = '#0c0709', atras = 0, cara = false) => new THREE.ShaderMaterial({vertexShader: VT, defines: cara ? {CARA: ''} : {}, fragmentShader: 'uniform vec3 color,niebla;uniform float dn;varying float vD;void main(){gl_FragColor=vec4(mix(color,niebla,1.-exp(-vD*dn)),1.);}', side: THREE.BackSide, uniforms: {ancho: {value: ancho}, atras: {value: atras}, alto: LUZ.alto, boca: {value: 0}, infla: {value: 0}, niebla: LUZ.niebla, dn: LUZ.dn, color: {value: new THREE.Color().setStyle(color, THREE.LinearSRGBColorSpace)}}});
