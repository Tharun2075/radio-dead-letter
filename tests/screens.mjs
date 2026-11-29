// Saves README screenshots (404 and home, phone 390 and laptop 1280) from an existing Chrome.
// Usage: CDP_URL=http://127.0.0.1:PORT node tests/screens.mjs [base-url]
import { chromium } from "playwright";
const BASE = process.argv[2] || "https://radio-dead-letter.pages.dev";
const browser = await chromium.connectOverCDP(process.env.CDP_URL);
const shots = [["404-390", "/weather/mooon", 390, 844], ["404-1280", "/weather/mooon", 1280, 800], ["home-390", "/", 390, 844], ["home-1280", "/", 1280, 800]];
for (const [name, path, w, h] of shots) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
  console.log(`docs/screenshots/${name}.png`);
  await ctx.close();
}
await browser.close();
