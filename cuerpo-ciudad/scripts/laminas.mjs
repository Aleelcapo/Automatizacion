// Exporta las láminas a docs/laminas. Uso: node scripts/laminas.mjs [escala] [filtro]   (0.5 = 540x960)
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
const scale = Number(process.argv[2] ?? 0.5);
const local = '/opt/pw-browsers/chromium_headless_shell';
const browserExecutable = process.env.CHROME ?? (fs.existsSync(local) ? local : null); // null = Remotion usa el suyo
const opts = {browserExecutable, chromeMode: 'headless-shell'};
fs.mkdirSync('docs/laminas', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const filtro = process.argv[3]; // opcional: solo las láminas cuyo id contiene este texto
const todas = (await getCompositions(serveUrl, opts)).filter((c) => !filtro || c.id.includes(filtro));
await Promise.all(todas.map(async (composition) => {
  await renderStill({serveUrl, composition, scale, output: `docs/laminas/${composition.id}.png`, ...opts});
  console.log(composition.id);
}))
