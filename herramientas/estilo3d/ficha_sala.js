// prueba de rostro: variantes de Sala en caricatura
import*as C from'./cine.js';import{SALA}from'./gente.js';const{M,R,E,N,g,FI,J,pon,sol,mira,frente,limpia,quieto,CINE,rayo}=C;
const V=[{},{forma:'pelo_messi',cabeza:'cabeza_garna'},{forma:'pelo_garna',cabeza:'cabeza_cris'},{forma:'pelo_punta',cabeza:'cabeza_garna'},{forma:'pelo_cris',cabeza:'cabeza_garna'}];V.forEach((v,i)=>FI['v'+i]=()=>({...SALA,...CINE,...v}));
window.DUR=5;window.draw=t=>{limpia();g.globalAlpha=1;const i=Math.floor(t),j=pon(N,'v'+i,0,0,(t%1)>.4?.6:0);j.posar(quieto(0));j.cara({sonr:.5,pest:1});sol();mira([0,1.58,1.9],[0,1.56,0],30);frente(N)};
