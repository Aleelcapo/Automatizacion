// uso interno de muestra.sh: node muestra.mjs <bundle> <comp> <carpeta> seg...  — un solo navegador para todos los cuadros
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [b, comp, dir, ...s] = process.argv.slice(2), browserExecutable = process.env.CHROME || undefined;
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, logLevel: 'error'}), c = await selectComposition({serveUrl: b, id: comp, puppeteerInstance, browserExecutable, logLevel: 'error'});
let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < s.length) { const n = i++; await renderStill({serveUrl: b, composition: c, puppeteerInstance, browserExecutable, frame: Math.min(c.durationInFrames - 1, Math.floor(+s[n] * c.fps)), scale: .34, imageFormat: 'jpeg', jpegQuality: 92, output: `${dir}/${String(n).padStart(3, '0')}.jpg`, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'}); } }));
await puppeteerInstance.close({silent: true}); process.exit(0);
