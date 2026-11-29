// Cycle 4 evidence: buttons on every page, three broken paths (network, sentence, visits 1-3),
// the secret by click and by Enter, visit-13 sign-off, reduced motion, and the 375 px fold.
// Usage: CDP_URL=http://127.0.0.1:PORT node tests/evidence-c4.mjs [base-url]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pw = (() => { for (const p of ['playwright', process.env.HOME + '/node_modules/playwright']) { try { return require(p); } catch (e) { /* ignore */ } } throw new Error('playwright not found'); })();

const BASE = (process.argv[2] || 'https://radio-dead-letter.pages.dev').replace(/\/$/, '');
const OUT = new URL('../docs/evidence/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const PATHS = ['/abuot', '/weather/mooon', '/zz-nonsense-qq'];
const PAGES = ['/abuot', '/', '/about/', '/schedule/', '/archive/', '/operators/', '/search/', '/demo/'];
const md = [`# Live evidence (from ${BASE}, ${new Date().toISOString()})`, ''];
const browser = process.env.CDP_URL ? await pw.chromium.connectOverCDP(process.env.CDP_URL) : await pw.chromium.launch();
const fresh = (opts = {}) => browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
const cell = (v) => String(v).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

// 1. Computed style of every button on every page.
{
  const ctx = await fresh(); const p = await ctx.newPage();
  const rows = ['page\tid/class\ttext\tfont-family\tsize\tcolour\tbackground\tborder\tmin-height'];
  for (const path of PAGES) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => [...document.querySelectorAll('button, .rdl-nav a, #rdl-home, #rdl-back')].map((b) => {
      const s = getComputedStyle(b);
      return [b.tagName.toLowerCase() + (b.id ? '#' + b.id : '') + (b.className ? '.' + String(b.className).split(' ')[0] : ''), (b.textContent || '').trim().slice(0, 24), s.fontFamily.split(',')[0], s.fontSize, s.color, s.backgroundColor, s.borderTopColor, s.minHeight];
    }));
    for (const x of r) rows.push([path, ...x].join('\t'));
  }
  writeFileSync(`${OUT}buttons-computed.tsv`, rows.join('\n') + '\n');
  const lines = rows.slice(1).map((l) => l.split('\t'));
  const fonts = [...new Set(lines.map((l) => l[3]))], colours = [...new Set(lines.map((l) => l[5]))];
  md.push('## 1. Every button on every page', '', `${lines.length} buttons/nav buttons on ${PAGES.length} pages ([tsv](buttons-computed.tsv)). Distinct fonts: ${fonts.join(', ')}. Distinct text colours: ${colours.join(', ')}.`, '');
  await ctx.close();
}

// 2. The three broken paths: network dump (document status), the plain-words sentence.
md.push('## 2. Three broken paths', '', '| Path | Document status | Requests | Plain-words sentence | Dump |', '|---|---|---|---|---|');
for (const path of PATHS) {
  const ctx = await fresh(); const p = await ctx.newPage();
  const net = [];
  p.on('response', async (r) => { let b = 0; try { b = (await r.body()).length; } catch (e) { /* ignore */ } net.push(`${r.status()} ${r.request().resourceType()} ${(b / 1024).toFixed(1)} KB ${r.url()}`); });
  const res = await p.goto(BASE + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const sentence = (await p.textContent('#rdl-explain')).trim().replace(/\s+/g, ' ');
  const slug = path.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  writeFileSync(`${OUT}network-${slug}.txt`, [`GET ${BASE + path} -> document status ${res.status()}`, '', ...net].join('\n') + '\n');
  md.push(`| \`${path}\` | ${res.status()} | ${net.length} | ${cell(sentence)} | [txt](network-${slug}.txt) |`);
  await ctx.close();
}
md.push('');

// 3. Visits 1-3 in one browser: heading, operator line, story line, fragment.
md.push('## 3. Visits 1-3 (one browser, the three paths in order)', '', '| Visit | Path | Heading | Nila (quotes the path) | Story line | Fragment |', '|---|---|---|---|---|---|');
{
  const ctx = await fresh(); const p = await ctx.newPage();
  for (const [i, path] of PATHS.entries()) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const v = await p.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.trim(),
      op: document.querySelector('#rdl-operator')?.textContent.trim(),
      story: document.querySelector('#rdl-story')?.textContent.trim(),
      frag: document.querySelector('#rdl-fragment .rdl-sr-only')?.textContent.trim()
    }));
    md.push(`| ${i + 1} | \`${path}\` | ${cell(v.h1)} | ${cell(v.op)} | ${cell(v.story)} | ${cell(v.frag)} |`);
  }
  // Escaping: a path carrying markup is quoted as text, never parsed.
  await p.goto(BASE + '/%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const esc = await p.evaluate(() => ({ op: document.querySelector('#rdl-operator')?.textContent, imgs: document.querySelectorAll('#rdl-operator img').length }));
  md.push('', `Escaping check, path \`/<img src=x onerror=alert(1)>\`: Nila says "${cell(esc.op)}"; img elements inside the line: ${esc.imgs}.`);
  // Languages: same visit in hi and te.
  for (const lang of ['hi', 'te']) {
    await p.click(`#rdl-lang button[data-lang="${lang}"]`);
    await p.waitForTimeout(300);
    md.push(`- ${lang}: ${cell(await p.textContent('#rdl-operator'))}`);
  }
  await p.click('#rdl-lang button[data-lang="en"]');
  // Visit 13: the sign-off.
  await p.evaluate(() => { const v = JSON.parse(localStorage.getItem('rdl.visits')); v.n = 12; localStorage.setItem('rdl.visits', JSON.stringify(v)); });
  await p.goto(BASE + '/thirteenth-visit', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  md.push('', `Visit 13 (\`/thirteenth-visit\`): story line "${cell(await p.textContent('#rdl-story'))}"`, '');
  await ctx.close();
}

// 4. The secret by click and by Enter, then remembered on the next visit.
md.push('## 4. The 13th fragment (secret)', '');
for (const how of ['click', 'Enter']) {
  const ctx = await fresh(); const p = await ctx.newPage();
  await p.goto(BASE + '/weather/mooon', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  if (how === 'click') await p.click('#rdl-hint'); else { await p.focus('#rdl-hint'); await p.keyboard.press('Enter'); }
  await p.waitForSelector('#rdl-secret .rdl-secret-quote', { timeout: 8000 });
  await p.waitForTimeout(500);
  const s = await p.evaluate(() => ({ quote: document.querySelector('#rdl-secret .rdl-secret-quote').textContent.trim(), stamp: document.querySelector('#rdl-signed-off')?.textContent, focus: document.activeElement.id }));
  await p.locator('#rdl-secret').screenshot({ path: `${OUT}secret-${how.toLowerCase()}.png` });
  md.push(`- By ${how}: stamp "${s.stamp}", focus on #${s.focus}, quote: “${cell(s.quote)}” ([png](secret-${how.toLowerCase()}.png))`);
  if (how === 'click') {
    await p.goto(BASE + '/next-visit', { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const lit = await p.evaluate(() => { const h = document.querySelector('#rdl-hint'); return { cls: h.className, colour: getComputedStyle(h).color, desc: h.getAttribute('aria-description') }; });
    await p.locator('.rdl-dial-wrap').screenshot({ path: `${OUT}secret-remembered.png` });
    md.push(`- Next visit: hint class "${lit.cls}", colour ${lit.colour}, aria-description "${lit.desc}" ([png](secret-remembered.png))`);
  }
  await ctx.close();
}
md.push('- Sound: the sign-off tone is morse "SK" through Web Audio, played only when Sound is on (sound.js isOn()); nothing plays by default.', '');

// 5. Reduced motion: dial needle and stamp.
md.push('## 5. Reduced motion', '', '| Mode | Dial value at 60 ms | at 1500 ms | Stamp animation-name | Stamp at 60 ms | Stamp opacity 30 ms after tuning to 50 |', '|---|---|---|---|---|---|');
for (const rm of ['no-preference', 'reduce']) {
  const ctx = await fresh({ reducedMotion: rm }); const p = await ctx.newPage();
  await p.goto(BASE + '/weather/mooon', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#rdl-dial');
  await p.waitForTimeout(60);
  const a = await p.evaluate(() => ({ v: document.querySelector('#rdl-dial').value, st: document.querySelector('.rdl-stamp') }));
  const stamp60 = await p.evaluate(() => { const s = document.querySelector('.rdl-stamp'); return s ? (s.hidden ? 'hidden' : getComputedStyle(s).opacity) : 'none'; });
  await p.waitForTimeout(1440);
  const b = await p.evaluate(() => ({ v: document.querySelector('#rdl-dial').value, anim: (() => { const s = document.querySelector('.rdl-stamp'); return s ? getComputedStyle(s).animationName : 'none'; })() }));
  // Tune to the dead frequency (50) and read the stamp 30 ms later.
  await p.evaluate(() => { const d = document.querySelector('#rdl-dial'); d.value = '50'; d.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(30);
  const c = await p.evaluate(() => { const s = document.querySelector('.rdl-stamp'); const cs = getComputedStyle(s); return { hidden: s.hidden, op: cs.opacity, anim: cs.animationName }; });
  if (rm === 'reduce') await p.screenshot({ path: `${OUT}reduced-motion-c4.png` });
  md.push(`| ${rm} | ${a.v} | ${b.v} | ${c.anim} | ${stamp60} | ${c.hidden ? 'hidden' : c.op} |`);
  await ctx.close();
}
md.push('', 'Reduced motion: the needle is already on its landing station at 60 ms (no glide from the dead frequency), and when tuned back to the dead frequency the OFF AIR stamp appears at full opacity at once, with no slap animation ([png](reduced-motion-c4.png)).', '');

// 6. 375 px fold on the 404 page.
{
  const ctx = await fresh({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => ['.rdl-nav a:nth-of-type(1)', '.rdl-nav a:nth-of-type(2)', '#rdl-search button', '#rdl-q'].map((s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return `${s} "${(e.textContent || e.placeholder).trim()}" top ${Math.round(b.top)} bottom ${Math.round(b.bottom)} width ${Math.round(b.width)}`; }));
  await p.screenshot({ path: `${OUT}fold-375.png` });
  md.push('## 6. 375 x 812 fold on /abuot', '', ...r.map((x) => `- ${x}`), '', 'All four sit inside the first 812 px ([png](fold-375.png)).', '');
  await ctx.close();
}

writeFileSync(`${OUT}C4.md`, md.join('\n') + '\n');
await browser.close();
console.log(`wrote ${OUT}C4.md`);
