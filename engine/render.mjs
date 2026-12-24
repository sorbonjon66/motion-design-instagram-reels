// node render.mjs A [--range a:b] [--at t1,t2] [--workers 4] [--samples n] [--novideo]
// full: streams opaque frames into ffmpeg -> ../out/<reel>_video.mp4 (no audio; mux.sh adds audio)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve('..'); const args = process.argv.slice(2); const REEL = args[0];
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const META = { A: { fps: 60, frames: 2402 }, B: { fps: 30, frames: 1798 }, C: { fps: 60, frames: 2340 }, D: { fps: 30, frames: 330 }, E: { fps: 60, frames: 2940 }, F: { fps: 60, frames: 5370 }, G: { fps: 60, frames: 5982 } }[REEL] || { fps: 60, frames: 0 };
const WORKERS = Number(opt('workers', 4));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/engine/index.html?reel=${REEL}${args.includes('--novideo') ? '&novideo=1' : ''}${opt('samples') ? '&samples=' + opt('samples') : ''}`;
const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const pages = await Promise.all(Array.from({ length: WORKERS }, async () => {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  pg.on('pageerror', (e) => console.error('[page]', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
  await pg.goto(url); await pg.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); return pg;
}));
if (!META.frames) { const d = await pages[0].evaluate(() => window.DUR); META.frames = Math.floor(d * META.fps); console.log('DUR', d, 'frames', META.frames); }
const shoot = async (pg, t, file) => { await pg.evaluate((t) => window.seek(t), t); return pg.screenshot({ type: 'png', omitBackground: args.includes('--novideo'), ...(file ? { path: file } : {}) }); };
const outDir = path.join(ROOT, 'out'); fs.mkdirSync(outDir, { recursive: true });
try {
  if (args.includes('--cues')) { const c = await pages[0].evaluate(() => window.CUES); fs.writeFileSync(path.join(outDir, `${REEL}_cues.json`), JSON.stringify(c)); fs.writeFileSync(path.join(outDir, `${REEL}_subs.json`), JSON.stringify(await pages[0].evaluate(() => window.SUBS || []))); fs.writeFileSync(path.join(outDir, `${REEL}_vo.json`), JSON.stringify(await pages[0].evaluate(() => window.VO || []))); console.log(c.length, 'cues'); }
  else if (opt('at')) {
    const ts = opt('at').split(',').map(Number); const dir = path.join(outDir, `stills_${REEL}`); fs.mkdirSync(dir, { recursive: true });
    let k = 0; await Promise.all(pages.map(async (pg) => { while (k < ts.length) { const t = ts[k++]; await shoot(pg, t, path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`)); } }));
    console.log('stills ->', dir);
  } else {
    const [ra, rb] = (opt('range') || `0:${META.frames / META.fps}`).split(':').map(Number);
    const f0 = Math.round(ra * META.fps), f1 = Math.min(META.frames, Math.round(rb * META.fps));
    const out = path.join(outDir, opt('range') ? `${REEL}_range_${ra}-${rb}.mp4` : `${REEL}_video.mp4`);
    const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(META.fps), '-c:v', 'png', '-i', '-',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('range') ? '20' : '15', '-profile:v', 'high',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    const n = f1 - f0, ready = new Map(); let next = 0, written = 0; const t0 = Date.now(); let waiters = [];
    const flush = async () => { while (ready.has(written)) { const b = ready.get(written); ready.delete(written); written++; if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); if (written % 60 === 0) process.stdout.write(`\r ${written}/${n} ${(written / ((Date.now() - t0) / 1000)).toFixed(1)} fps   `); } const w = waiters; waiters = []; w.forEach((r) => r()); };
    let chain = Promise.resolve();
    await Promise.all(pages.map(async (pg) => { while (next < n) { while (next - written > WORKERS * 6) await new Promise((r) => waiters.push(r)); const i = next++; ready.set(i, await shoot(pg, (f0 + i) / META.fps)); chain = chain.then(flush); } }));
    await chain; ff.stdin.end(); await done; console.log(`\n-> ${out} (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
  }
} finally { await browser.close(); server.close(); }
