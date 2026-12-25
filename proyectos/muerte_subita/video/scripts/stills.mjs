// node scripts/stills.mjs out/prefix_ 60,300,500 [scale]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const [prefix, framesArg, scaleArg] = process.argv.slice(2);
const frames = framesArg.split(',').map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opts = { serveUrl, chromiumOptions: { gl: 'swangle' }, browserExecutable: '/opt/pw-browsers/chromium_headless_shell', timeoutInMilliseconds: 180000 };
const composition = await selectComposition({ ...opts, id: 'Puerta', inputProps: {} });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({ ...opts, composition, frame: f, output: `${prefix}${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: Number(scaleArg ?? 0.5) });
  console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
