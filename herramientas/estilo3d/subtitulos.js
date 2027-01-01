// Subtítulos "Limpio" en una capa aparte. Uso: node subtitulos.js video.mp4 palabras.json salida.mp4 (vídeo sin audio)
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const[,,vid,pal,sal]=process.argv,G=JSON.parse(fs.readFileSync(pal)),FPS=30,Y=1330,AL=260;
const tipo='data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'lib/inter-latin-700-normal.woff2')).toString('base64');
(async()=>{const fin=Math.max(...G.map(g=>g.hasta))+.2,b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:AL}});
await p.setContent(`<style>@font-face{font-family:In;src:url(${tipo})}body{margin:0}</style><canvas id=c width=1080 height=${AL}></canvas>`);await p.evaluate(()=>document.fonts.load('700 72px In'));
await p.evaluate(([G,AL])=>{const c=document.getElementById('c'),g=c.getContext('2d');window.pinta=t=>{g.clearRect(0,0,1080,AL);const f=G.find(f=>t>=f.w[0][1]-.05&&t<f.hasta);if(!f)return c.toDataURL();
 const a=Math.min(1,(t-f.w[0][1]+.05)/.12),z=Math.min(1,(f.hasta-t)/.10),k=1-(1-a)**3;g.save();g.globalAlpha=Math.min(k,z);g.translate(540,AL/2+(1-k)*16);const e=.94+.06*k;g.scale(e,e);
 let px=72;const an=()=>{g.font=`700 ${px}px In`;g.letterSpacing='-1px';const q=g.measureText(' ').width,w=f.w.map(x=>g.measureText(x[0]).width);return[q,w,w.reduce((s,x)=>s+x,0)+q*(w.length-1)]};let[q,w,T]=an();while(T>880){px-=2;[q,w,T]=an()}
 g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=8;g.fillStyle='rgba(10,12,20,.86)';g.beginPath();g.roundRect(-T/2-38,-62,T+76,124,24);g.fill();g.shadowColor='transparent';
 let i=f.w.length-1;while(i>0&&t<f.w[i][1]-.03)i--;let x=-T/2;g.textBaseline='alphabetic';f.w.forEach((s,j)=>{g.fillStyle=j==i?'#ffd76a':'#fff';g.fillText(s[0],x,px*.35);x+=w[j]+q});g.restore();return c.toDataURL()}},[G,AL]);
const ff=spawn('ffmpeg',['-y','-v','error','-i',vid,'-f','image2pipe','-c:v','png','-r',FPS,'-i','-','-filter_complex',`[0][1]overlay=0:${Y}:eof_action=pass:format=auto,format=yuv420p`,'-an','-c:v','libx264','-crf','17','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',sal],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<fin*FPS;i++){const d=await p.evaluate(t=>window.pinta(t),i/FPS);if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();const r=await new Promise(r=>ff.on('close',r));await b.close();process.exit(r)})()
