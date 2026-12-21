import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
pg.on('pageerror', e => console.log('[err]', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('[c]', m.text().slice(0, 300)); });
await pg.goto(`http://localhost:${srv.address().port}/src/test.html`); await pg.waitForFunction('window.READY', null, { timeout: 60000 });
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
for (const s of process.argv.slice(3)) { const [k, e, m] = s.split(':'); const d = await pg.evaluate(`shot(${JSON.stringify(k)},${JSON.stringify(e || 'neutral')},${JSON.stringify(m || 'face')})`); fs.writeFileSync(`${out}/${s.replace(/:/g, '_')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); srv.close();
