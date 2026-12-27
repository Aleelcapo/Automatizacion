// node render.js salida.mp4 [audio.wav]   |   node render.js --cuadros carpeta 1.5 3 ...
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=30,N=+process.env.TRABAJADORES||4,a=process.argv.slice(2);
(async()=>{const b=await chromium.launch();
 const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+path.join(__dirname,process.env.PAGINA||'escena.html'));await p.evaluate(()=>Promise.all([document.fonts.load('40px LoreSans'),document.fonts.load('40px LoreSerif')]));return p};
 const shot=(p,t)=>p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.96).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
 if(a[0]=='--cuadros'){const p=await open();fs.mkdirSync(a[1],{recursive:true});for(const t of a.slice(2))fs.writeFileSync(path.join(a[1],`t${t}.jpg`),await shot(p,+t));return b.close()}
 const ps=await Promise.all(Array.from({length:N},open)),fin=Math.round(FPS*await ps[0].evaluate(()=>DUR)),ini=+process.env.DESDE||0,total=Math.min(fin,+process.env.HASTA||fin); // DESDE/HASTA en cuadros, para renderizar por tramos
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-',...(a[1]?['-i',a[1]]:[]),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf',process.env.CRF||'16','-preset',process.env.PRESET||'slow','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',a[0]],{stdio:['pipe','inherit','inherit']});
 for(let i=ini;i<total;i+=N){const fs_=await Promise.all(ps.map((p,k)=>i+k<total?shot(p,(i+k)/FPS):null));for(const f of fs_)if(f&&!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));await b.close()})();
