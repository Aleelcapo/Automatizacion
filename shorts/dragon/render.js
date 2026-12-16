// node render.js [--stills t1,t2,...] -> renderiza frames.mp4 (sin audio) o PNGs de prueba
const { chromium } = require('playwright');
const fs = require('fs'), { spawn } = require('child_process'), path = require('path');
const words = JSON.parse(fs.readFileSync('palabras.json'));
const KEYS = ['lagartos','vuelan','piel','veinte','centímetros','komodo','metros','veneno','sangre','letal','despegar','quetzalcóatlus','once','historia','vuela','fría','inmóvil','bombardero','cien','grados','fuego','cueva','brillante','china','dragón','montaña','primer','segundo'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('escena.html')); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(([w, k]) => { document.fonts.load('700 92px Osw'); document.fonts.load('700 30px Mono'); setup(w, k); }, [words, KEYS]);
  await p.waitForTimeout(500);
  const end = words[words.length - 1].e + 1.2;
  const st = process.argv.indexOf('--stills');
  if (st > 0) {
    for (const t of process.argv[st + 1].split(',').map(Number)) {
      const d = await p.evaluate(([t, e]) => frame(t, e, .9), [t, end]);
      fs.writeFileSync(`prev_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', 'frames.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil(end * 30);
    for (let i = 0; i < n; i++) {
      const d = await p.evaluate(([t, e]) => frame(t, e, .93), [i / 30, end]);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`${i}/${n}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
