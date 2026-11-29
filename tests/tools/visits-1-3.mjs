// Renders visits 1, 2 and 3 of one fresh profile to the same broken path, side by side.
// Usage: CDP_URL=... node tests/tools/visits-1-3.mjs [BASE] [OUT]
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'https://radio-dead-letter.pages.dev';
const OUT = process.argv[3] || 'docs/evidence/visits-1-3.png';
const browser = process.env.CDP_URL ? await chromium.connectOverCDP(process.env.CDP_URL) : await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
const shots = [];
for (let i = 1; i <= 3; i++) {
  const r = await p.goto(BASE + '/abuot', { waitUntil: 'networkidle' });
  if (r.status() !== 404) throw new Error('visit ' + i + ' status ' + r.status());
  await p.waitForTimeout(600);
  shots.push((await p.screenshot({ fullPage: false })).toString('base64'));
}
const page = await ctx.newPage();
await page.setViewportSize({ width: 3 * 390 + 4 * 16, height: 844 + 56 });
await page.setContent(`<body style="margin:0;background:#0F0E0C;color:#EDE6D3;font:14px monospace;display:flex;gap:16px;padding:8px 16px">${
  shots.map((b, i) => `<figure style="margin:0"><figcaption style="padding:4px 0 8px">visit ${i + 1}</figcaption><img width="390" src="data:image/png;base64,${b}"></figure>`).join('')}</body>`);
await page.screenshot({ path: OUT });
await ctx.close();
if (!process.env.CDP_URL) await browser.close();
console.log('wrote', OUT);
process.exit(0);
