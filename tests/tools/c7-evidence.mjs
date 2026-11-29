// Cycle 7 evidence from real Chrome DevTools Protocol data (no mock-ups).
// Usage: CDP_URL=... node tests/tools/c7-evidence.mjs [BASE] [OUTDIR]
// Writes: visits-1-3.png (3 different broken URLs), console-network-1280.png / -375.png (+ .json),
// weight-slow4g.json, guestbook-post.png, offline-reload.png.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const BASE = process.argv[2] || 'https://radio-dead-letter.pages.dev';
const OUT = process.argv[3] || 'docs/evidence';
const browser = process.env.CDP_URL ? await chromium.connectOverCDP(process.env.CDP_URL) : await chromium.launch();
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const css = 'body{margin:0;background:#0F0E0C;color:#EDE6D3;font:13px/1.4 ui-monospace,Menlo,monospace;padding:12px}h2{color:#D4AE62;font-size:14px;margin:14px 0 6px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #3A352E;padding:3px 6px;text-align:left;vertical-align:top;word-break:break-all}th{color:#A8A090}.n{text-align:right;white-space:nowrap}';

const ONLY = process.env.ONLY || 'all';
// 1. Visits 1-3, one fresh profile, three different broken URLs.
if (ONLY === 'all') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const paths = ['/abuot', '/weather/mooon', '/zz-nonsense-qq'];
  const shots = [];
  for (const path of paths) {
    const r = await p.goto(BASE + path, { waitUntil: 'networkidle' });
    if (r.status() !== 404) throw new Error(path + ' status ' + r.status());
    await p.waitForTimeout(800);
    shots.push((await p.screenshot()).toString('base64'));
  }
  const html = `<style>body{margin:0;background:#0F0E0C;color:#EDE6D3;font:15px system-ui;display:flex;gap:12px;padding:12px}figure{margin:0}figcaption{padding:6px 0;color:#D4AE62}img{width:390px;border:1px solid #3A352E}</style>` +
    shots.map((s, i) => `<figure><figcaption>Visit ${i + 1}: ${paths[i]} (HTTP 404)</figcaption><img src="data:image/png;base64,${s}"></figure>`).join('');
  const v = await ctx.newPage();
  await v.setViewportSize({ width: 1218, height: 900 });
  await v.setContent(html);
  await v.screenshot({ path: OUT + '/visits-1-3.png', fullPage: true });
  await ctx.close();
}

// 2. Console + Network at 1280 and 375, cold cache, from CDP Network events.
async function capture(width, height, throttle) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (throttle) await cdp.send('Network.emulateNetworkConditions', throttle);
  const reqs = new Map(); const consoleMsgs = [];
  cdp.on('Network.responseReceived', (e) => reqs.set(e.requestId, { url: e.response.url, status: e.response.status, type: e.type, bytes: 0 }));
  cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  p.on('console', (m) => consoleMsgs.push({ type: m.type(), text: m.text() }));
  p.on('pageerror', (e) => consoleMsgs.push({ type: 'pageerror', text: e.message }));
  const t0 = Date.now();
  await p.goto(BASE + '/weather/mooon', { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await p.waitForLoadState('networkidle');
  const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
  const fcp = await p.evaluate(() => { const e = performance.getEntriesByName('first-contentful-paint')[0]; return e ? Math.round(e.startTime) : null; });
  await ctx.close();
  const list = [...reqs.values()].filter((r) => !r.url.startsWith('data:'));
  const total = list.reduce((a, r) => a + r.bytes, 0);
  return { width, list, consoleMsgs, totalBytes: total, totalKB: +(total / 1024).toFixed(1), loadMs, nav: { ...nav, fcp } };
}
for (const [w, h] of [[1280, 800], [375, 812]]) {
  const d = await capture(w, h);
  writeFileSync(`${OUT}/console-network-${w}.json`, JSON.stringify(d, null, 1));
  const rows = d.list.map((r) => `<tr><td class="n">${r.status}</td><td>${esc(r.type)}</td><td>${esc(r.url.replace(BASE, ''))}</td><td class="n">${(r.bytes / 1024).toFixed(1)} KB</td></tr>`).join('');
  const cons = d.consoleMsgs.length ? d.consoleMsgs.map((m) => `<tr><td>${esc(m.type)}</td><td>${esc(m.text)}</td></tr>`).join('') : '<tr><td colspan="2">0 messages (no errors, no warnings)</td></tr>';
  const html = `<style>${css}</style><p>Captured ${new Date().toISOString()} from Chrome DevTools Protocol (Network.responseReceived / loadingFinished, Runtime console) at ${w} px, cold cache.<br>GET ${BASE}/weather/mooon</p><h2>Console</h2><table>${cons}</table><h2>Network: ${d.list.length} requests, ${d.totalKB} KB transferred</h2><table><tr><th>status</th><th>type</th><th>url</th><th class="n">transfer</th></tr>${rows}</table>`;
  const ctx = await browser.newContext({ viewport: { width: w, height: 600 } });
  const v = await ctx.newPage();
  await v.setContent(html);
  await v.screenshot({ path: `${OUT}/console-network-${w}.png`, fullPage: true });
  await ctx.close();
}

// 3. Slow 4G (DevTools preset: 562.5 ms latency, 1474.56 kbps down, 675 kbps up), 375 px, cold cache.
if (ONLY === 'all' || ONLY === 'net') {
  const kbps = (k) => (k * 1024) / 8;
  const runs = [];
  for (let i = 0; i < 3; i++) runs.push(await capture(375, 812, { offline: false, latency: 562.5, downloadThroughput: kbps(1474.56), uploadThroughput: kbps(675) }));
  const sum = runs.map((r) => ({ totalKB: r.totalKB, requests: r.list.length, fcp: r.nav.fcp, lcp: r.nav.lcp, dcl: r.nav.dcl, load: r.nav.load }));
  writeFileSync(`${OUT}/weight-slow4g.json`, JSON.stringify({ url: BASE + '/weather/mooon', preset: 'DevTools Slow 4G: latency 562.5 ms, down 1474.56 kbps, up 675 kbps, cache disabled, 375x812', runs: sum }, null, 1));
}

// 4. Guestbook post through the real form, then 5. offline reload through the service worker.
if (ONLY === 'all') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(BASE + '/zz-nonsense-qq', { waitUntil: 'networkidle' });
  const text = process.env.NOTE || 'Heard you loud and clear on 404 kHz.';
  await p.fill('#rdl-note-text', text);
  const [resp] = await Promise.all([
    p.waitForResponse((r) => r.url().includes('/api/notes') && r.request().method() === 'POST'),
    p.click('#rdl-note-form button[type="submit"], #rdl-note-form button'),
  ]);
  await p.waitForTimeout(800);
  const listed = await p.evaluate((t) => [...document.querySelectorAll('#rdl-notes li')].some((li) => li.textContent.includes(t)), text);
  const sec = await p.$('#rdl-notes') ;
  await (await p.$('#rdl-note-form')).scrollIntoViewIfNeeded();
  await p.screenshot({ path: OUT + '/guestbook-post.png' });
  writeFileSync(OUT + '/guestbook-post.json', JSON.stringify({ at: new Date().toISOString(), post_status: resp.status(), text, listed_after_post: listed, has_list: !!sec }, null, 1));
  await p.waitForTimeout(1500); // let the service worker finish caching
  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'load' }).catch(() => {});
  await p.waitForTimeout(800);
  const off = await p.evaluate(() => ({ body: document.body.dataset.rdl, offlineNote: !document.getElementById('rdl-offline').hidden, dial: !!document.getElementById('rdl-dial'), online: navigator.onLine }));
  await p.screenshot({ path: OUT + '/offline-reload.png' });
  writeFileSync(OUT + '/offline-reload.json', JSON.stringify({ at: new Date().toISOString(), ...off }, null, 1));
  await ctx.close();
}
process.exitCode = 0;
console.log('ok'); process.exit(0);
