// Renderiza la escena 3D a MP4.
// Uso: node herramientas/plantas3d/render.js <carpeta out> <salida.mp4> [--fps 24] [--w 540 --h 960] [--stills 1,5,9]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const outDir = path.resolve(args[0]), mp4 = path.resolve(args[1]);
const fps = +opt('fps', 24), w = +opt('w', 540), h = +opt('h', 960), stills = opt('stills', null);
const HERE = __dirname;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = u === '/' ? path.join(HERE, 'scene.html') : u === '/timeline.json' ? path.join(outDir, 'timeline.json') : path.join(HERE, u);
  if (!f.startsWith(HERE) && !f.startsWith(outDir)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/?w=${w}&h=${h}`);
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const total = await page.evaluate('window.total');
  const grab = async t => Buffer.from((await page.evaluate(t => window.frameAt(t), t)).split(',')[1], 'base64');

  if (stills) {
    fs.mkdirSync(mp4, { recursive: true });
    for (const t of stills.split(',').map(Number)) fs.writeFileSync(path.join(mp4, `${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(t));
  } else {
    const audio = path.join(outDir, 'audio.wav');
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', audio, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k',
      '-shortest', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round(total * fps), t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const buf = await grab(f / fps);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 120 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('listo:', mp4);
  }
  await browser.close(); server.close();
})();
