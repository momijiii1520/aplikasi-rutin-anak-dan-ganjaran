// node tools/render-art.js  (perlu Playwright). Jana semula art/ dan icons/ selepas models.js diubah.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'), types = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const f = path.join(root, path.normalize(decodeURI(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/render-art.html`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  for (const n of await p.evaluate(() => names)) fs.writeFileSync(path.join(root, 'art', n + '.webp'), Buffer.from((await p.evaluate(n => shot(n), n)).split(',')[1], 'base64'));
  for (let i = 0; i < 5; i++) fs.writeFileSync(path.join(root, 'art', `pulau-${i}.webp`), Buffer.from((await p.evaluate(i => island(i), i)).split(',')[1], 'base64'));
  for (const [n, z] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) fs.writeFileSync(path.join(root, 'icons', n + '.png'), Buffer.from((await p.evaluate(z => icon(z), z)).split(',')[1], 'base64'));
  await b.close(); srv.close();
});
