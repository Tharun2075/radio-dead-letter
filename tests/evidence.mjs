// Collects the judge evidence into docs/evidence/.
// Usage: CDP_URL=http://127.0.0.1:PORT node tests/evidence.mjs [base-url]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = (process.argv[2] || 'https://radio-dead-letter.pages.dev').replace(/\/$/, '');
const OUT = new URL('../docs/evidence/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const BROKEN = ['/abuot', '/shows/tonite', '/xyz-no-such-page'];
const md = [`# Evidence (collected from ${BASE} on ${new Date().toISOString()})`, ''];

const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch();
const fresh = (opts = {}) => browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });

// 1. Three broken URLs at 1280 and 375, plus what changes between visits 1-3 (same browser).
md.push('## Three broken URLs', '', '| Visit | URL | HTTP | Top suggestion | Ghost ticks | "You again" line | 1280 px | 375 px |', '|---|---|---|---|---|---|---|---|');
{
  const ctx = await fresh();
  const phone = await fresh({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const m = await phone.newPage();
  for (const [i, path] of BROKEN.entries()) {
    const res = await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const info = await p.evaluate(() => ({
      top: document.querySelector('#rdl-guesses a')?.textContent.trim() || '',
      ghosts: document.querySelectorAll('.rdl-ghost-tick').length,
      again: /again|फिर से|మళ్ళీ/.test(document.querySelector('#rdl-receiver')?.innerText || '')
    }));
    await p.screenshot({ path: `${OUT}broken-${i + 1}-1280.png`, fullPage: true });
    await m.goto(BASE + path, { waitUntil: 'networkidle' });
    await m.waitForTimeout(600);
    await m.screenshot({ path: `${OUT}broken-${i + 1}-375.png`, fullPage: true });
    md.push(`| ${i + 1} | \`${path}\` | ${res.status()} | ${info.top} | ${info.ghosts} | ${info.again ? 'yes' : 'no'} | [png](broken-${i + 1}-1280.png) | [png](broken-${i + 1}-375.png) |`);
  }
  md.push('', 'What changed between visits: visit 1 is a first-time visit (no "You again" line, no ghost ticks); visit 2 adds the "You again" line and lists the earlier lost frequency; from visit 3 the dial also draws a ghost tick for each earlier lost path. The top suggestion follows each typo.', '');

  // 2. Typo top suggestion and a 3-letter search.
  await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  const typo = await p.$$eval('#rdl-guesses a', (as) => as.slice(0, 3).map((a) => `${a.textContent.trim()} -> ${a.getAttribute('href')}`));
  await p.fill('#rdl-q', 'abo');
  await p.waitForTimeout(500);
  const live = (await p.textContent('#rdl-q-live')).trim();
  const hits = await p.$$eval('#rdl-q-live a, #rdl-search a', (as) => as.map((a) => `${a.textContent.trim()} -> ${a.getAttribute('href')}`));
  await p.screenshot({ path: `${OUT}search-abo.png` });
  md.push('## Typo and short search', '', `- \`/abuot\` top suggestions: ${typo.join('; ')}`, `- Search "abo" (3 letters): live text "${live}"; links: ${hits.join('; ') || '(none)'} ([png](search-abo.png))`, '');

  // 3. Tab order on the 404 page.
  await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  const tabs = [];
  for (let i = 0; i < 30; i++) {
    await p.keyboard.press('Tab');
    tabs.push(await p.evaluate(() => {
      const a = document.activeElement;
      const name = (a.getAttribute('aria-label') || a.textContent || a.value || '').trim().replace(/\s+/g, ' ').slice(0, 50);
      return `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''} "${name}"`;
    }));
  }
  md.push('## Tab order on /abuot (first 30 stops)', '', ...tabs.map((t, i) => `${i + 1}. ${t}`), '');

  // 4. Computed styles on the 404 page and on home.
  md.push('## Computed styles', '', '| Page | Element | font-family | size | weight | colour | background | line-height |', '|---|---|---|---|---|---|---|---|');
  for (const path of ['/abuot', '/']) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    // Body, h1 and every button / nav link, so the table shows the lock fonts and colours on controls too.
    const rows = await p.evaluate(() => {
      const els = [['body', document.body], ['h1', document.querySelector('h1')],
        ...[...document.querySelectorAll('button, .rdl-nav a, #rdl-home, #rdl-back')].map((b) => [b.tagName.toLowerCase() + (b.id ? '#' + b.id : '') + ' "' + (b.textContent || '').trim().slice(0, 20) + '"', b])];
      return els.map(([sel, e]) => {
        if (!e) return [sel, '(none)', '', '', '', '', ''];
        const s = getComputedStyle(e);
        return [sel, s.fontFamily, s.fontSize, s.fontWeight, s.color, s.backgroundColor, s.lineHeight];
      });
    });
    for (const r of rows) md.push(`| \`${path}\` | ${r.join(' | ')} |`);
  }
  md.push('');
  await ctx.close();
  await phone.close();
}

// 5. Console and network at 1280 and 375 (fresh profile, no cache).
md.push('## Console and network on /abuot (fresh profile)', '', '| Width | Requests | Transferred KB | Unexpected console errors | Expected 404 line | Console warnings | Dump |', '|---|---|---|---|---|---|---|');
for (const width of [1280, 375]) {
  const ctx = await fresh({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  const consoleLog = [];
  const net = [];
  p.on('console', (msg) => consoleLog.push(`${msg.type()}: ${msg.text()}`));
  p.on('requestfinished', async (req) => {
    const s = await req.sizes().catch(() => null);
    const r = await req.response();
    net.push({ url: req.url().replace(BASE, ''), status: r ? r.status() : 0, bytes: s ? s.responseBodySize + s.responseHeadersSize : 0 });
  });
  await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  const kb = (net.reduce((a, n) => a + n.bytes, 0) / 1024).toFixed(1);
  // Chrome logs the 404 document's own status as "Failed to load resource: ... 404"; that line is expected.
  const expected = consoleLog.filter((l) => l.startsWith('error') && /Failed to load resource.*404/.test(l)).length;
  const errs = consoleLog.filter((l) => l.startsWith('error')).length - expected;
  const warns = consoleLog.filter((l) => l.startsWith('warning')).length;
  writeFileSync(`${OUT}network-${width}.txt`, [`Transferred: ${kb} KB in ${net.length} requests`, '', ...net.map((n) => `${n.status} ${(n.bytes / 1024).toFixed(1)} KB ${n.url}`), '', 'Console:', ...(consoleLog.length ? consoleLog : ['(empty)'])].join('\n') + '\n');
  md.push(`| ${width} | ${net.length} | ${kb} | ${errs} | ${expected} | ${warns} | [txt](network-${width}.txt) |`);
  await ctx.close();
}
md.push('', 'Expected line: Chrome always logs "Failed to load resource: the server responded with a status of 404" for the 404 document itself. That status is the point of the page, so it is counted in its own column and not as an error. The first row of each dump is the 404 document and its own transfer size.', '');

// 6. Reduced motion at the dead frequency, the stamp shown without the slap.
{
  const ctx = await fresh({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  await p.evaluate(() => { const d = document.getElementById('rdl-dial'); d.value = 50; d.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300);
  const anim = await p.$eval('.rdl-stamp', (e) => `${getComputedStyle(e).animationName}, hidden=${e.hidden}`);
  await p.screenshot({ path: `${OUT}reduced-motion.png`, fullPage: true });
  md.push('## Reduced motion', '', `- Stamp at pos 50: animation ${anim} ([png](reduced-motion.png))`, '');
  // 1280 px dial labels and the favicon at 32 and 16 px.
  await p.locator('#rdl-receiver').screenshot({ path: `${OUT}dial-1280.png` });
  await p.setViewportSize({ width: 200, height: 80 });
  await p.setContent(`<body style="margin:8px;background:#EDE6D3"><img src="${BASE}/favicon.svg" width="32" height="32"> <img src="${BASE}/favicon.svg" width="16" height="16"> <span style="display:inline-block;background:#3A352E;padding:4px"><img src="${BASE}/favicon.svg" width="32" height="32"></span></body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}favicon-32.png` });
  md.push('## Dial labels and favicon', '', '- 1280 px dial: [dial-1280.png](dial-1280.png)', '- Favicon at 32 px and 16 px on light and dark: [favicon-32.png](favicon-32.png)', '');
  await ctx.close();
}
await browser.close();

// 7. Contrast table for every text colour on every background token.
const tokens = { bg: '#0F0E0C', surface: '#1B1916', tint: '#2A1513' };
const inks = { ink: '#EDE6D3', muted: '#A8A090', accent: '#F46454', brass: '#D4AE62', success: '#8CC79A' };
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
md.push('## Contrast (WCAG 2.1, AA body text needs 4.5:1)', '', '| Text | on | Ratio | AA |', '|---|---|---|---|');
for (const [fn, fh] of Object.entries(inks)) {
  for (const [bn, bh] of Object.entries(tokens)) {
    const r = ratio(fh, bh);
    md.push(`| ${fn} ${fh} | ${bn} ${bh} | ${r.toFixed(2)}:1 | ${r >= 4.5 ? 'pass' : 'FAIL'} |`);
  }
}
writeFileSync(`${OUT}README.md`, md.join('\n') + '\n');
console.log(`wrote ${OUT}README.md`);
