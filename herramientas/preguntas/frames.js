const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [html,tmp,out,flag]=process.argv.slice(2),D=JSON.parse(fs.readFileSync(tmp+'/data.json'));
(async()=>{const b=await chromium.launch(),mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+html);await p.evaluate(d=>{D=d},D);return p};
const shot=(p,t)=>p.evaluate(t=>{draw(t);return c.toDataURL('image/jpeg',.95).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
if(flag){const p=await mk();let n=0;for(let i=0;i<D.beats.length;i++){const e=D.beats[i+1]||D.end;for(const f of [.45,.93])fs.writeFileSync(`${tmp}/s${String(n++).padStart(2,'0')}.jpg`,await shot(p,D.beats[i]+(e-D.beats[i])*f))}await b.close();return}
const ps=await Promise.all([1,2,3,4].map(mk)),N=Math.round(D.end*30);
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-i',tmp+'/a.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i+=4)for(const g of await Promise.all(ps.map((p,k)=>i+k<N?shot(p,(i+k)/30):null)))if(g&&!ff.stdin.write(g))await new Promise(r=>ff.stdin.once('drain',r));
ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));await b.close();process.exit(code)})();
