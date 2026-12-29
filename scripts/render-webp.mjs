import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const SESSION = 'indiecraft-assets';
const AGENT = process.platform === 'win32' && fs.existsSync('C:/Program Files/nodejs/node_modules/agent-browser/bin/agent-browser-win32-x64.exe') ? 'C:/Program Files/nodejs/node_modules/agent-browser/bin/agent-browser-win32-x64.exe' : 'agent-browser';

function runAgent(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(AGENT, [...args, '--session', SESSION], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(out.trim());
      else reject(new Error(`agent-browser failed: ${(err || out).trim()}`));
    });
  });
}

const MIME = { '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };

const renderPage = `<!doctype html><html><body style="margin:0"><script>
const p = new URLSearchParams(location.search);
const img = new Image();
img.onload = () => {
  const w = Number(p.get('w') || img.naturalWidth), h = Number(p.get('h') || img.naturalHeight);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  window.__data = c.toDataURL(p.get('type') || 'image/webp', Number(p.get('q') || 0.84));
  window.__ready = true;
};
img.onerror = () => { window.__error = 'load failed'; };
img.src = p.get('src');
</script></body></html>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__render.html') {
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    res.end(renderPage);
    return;
  }
  const file = path.join(PUB, decodeURIComponent(url.pathname));
  if (!file.startsWith(PUB) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  const scenes = fs.readdirSync(path.join(PUB, 'illustrations', 'scenes')).filter((f) => f.endsWith('.svg'));
  try {
    for (const f of scenes) {
      const slug = f.replace(/\.svg$/, '');
      const url = `${base}/__render.html?src=${encodeURIComponent(`/illustrations/scenes/${f}`)}&w=1200&h=800&type=image/webp&q=0.86`;
      await runAgent(['open', url]);
      let data = '';
      for (let i = 0; i < 30; i++) {
        data = await runAgent(['eval', 'window.__data || ""']);
        if (data.startsWith('"')) { try { data = JSON.parse(data); } catch { /* ignore */ } }
        if (data.startsWith('data:image')) break;
        await new Promise((r) => setTimeout(r, 150));
      }
      if (!data.startsWith('data:image/webp')) throw new Error(`No webp output for ${f}: ${data.slice(0, 80)}`);
      const b64 = data.split(',')[1];
      const out = path.join(PUB, 'images', `${slug}.webp`);
      fs.writeFileSync(out, Buffer.from(b64, 'base64'));
      console.log(`webp: ${slug}.webp (${Math.round(fs.statSync(out).size / 1024)} KB)`);
    }
    // Open Graph PNG
    await runAgent(['open', `${base}/images/source/og-cover.svg`]);
    await runAgent(['set', 'viewport', '1200', '630', '1']);
    const ogPath = path.join(PUB, 'images', 'og-cover.png');
    await runAgent(['screenshot', ogPath]);
    console.log(`png: og-cover.png (${Math.round(fs.statSync(ogPath).size / 1024)} KB)`);
  } finally {
    try { await runAgent(['close']); } catch { /* ignore */ }
    server.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  server.close();
  process.exit(1);
});
