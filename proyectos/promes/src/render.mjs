// uso: node render.mjs stills <dir> f1,f2,...  |  node render.mjs video <out.mp4> [scale]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const port = srv.address().port;
const [mode, outp, arg] = process.argv.slice(2);
const scale = mode === 'video' || mode === 'overlay' ? (mode === 'overlay' ? '1' : (arg || '1')) : '0.5';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/src/index.html?scale=${scale}${mode === 'overlay' ? '&overlay=1' : ''}`);
await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
const N = await page.evaluate('NFRAMES');
console.log('frames', N); if (process.env.SHOTS) console.log(JSON.stringify(await page.evaluate('SHOTS')));
if (mode === 'events') { fs.writeFileSync(outp, JSON.stringify(await page.evaluate('EVENTS'), null, 1)); }
else if (mode === 'overlay') {
  fs.mkdirSync(outp, { recursive: true }); const t0 = Date.now();
  for (let f = 0; f < N; f++) { const d = await page.evaluate(`renderFrame(${f})`); fs.writeFileSync(`${outp}/o${String(f).padStart(5, '0')}.png`, Buffer.from(d.split(',')[1], 'base64'));
    if (f % 200 === 0) console.log(`overlay ${f}/${N} ${((Date.now() - t0) / 1000 / (f + 1)).toFixed(2)} s/f`); }
}
else if (mode === 'stills') {
  fs.mkdirSync(outp, { recursive: true });
  const list = arg === 'all' ? (await page.evaluate('SHOTS')).map(s => Math.round(((s[0] + s[1]) / 2) * 30)) : arg.split(',').map(Number);
  for (const f of list) { const d = await page.evaluate(`renderFrame(${f})`); fs.writeFileSync(`${outp}/f${String(f).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
} else {
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', outp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const d = await page.evaluate(`renderFrame(${f})`);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000 / (f + 1)).toFixed(2)} s/f`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); srv.close();
