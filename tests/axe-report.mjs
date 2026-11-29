// Saves an axe-core report for one URL using an existing Chrome (own-browser).
// Usage: CDP_URL=http://127.0.0.1:PORT node tests/axe-report.mjs <url> > docs/reports/axe-404.txt
import { existsSync } from "node:fs";
import { chromium } from "playwright";
const AXE = process.env.AXE_JS || [new URL("../node_modules/axe-core/axe.min.js", import.meta.url).pathname].find((p) => existsSync(p)) || "/opt/homebrew/lib/node_modules/@axe-core/cli/node_modules/axe-core/axe.min.js";
const url = process.argv[2];
const browser = await chromium.connectOverCDP(process.env.CDP_URL);
for (const [label, vp] of [["phone 390x844", { width: 390, height: 844 }], ["laptop 1280x800", { width: 1280, height: 800 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const res = await page.goto(url, { waitUntil: "networkidle" });
  await page.addScriptTag({ path: AXE });
  const r = await page.evaluate(async () => { const x = await window.axe.run(document); return { v: window.axe.version, violations: x.violations.map((v) => `${v.impact} ${v.id} (${v.nodes.length} nodes): ${v.help}`), passes: x.passes.length, incomplete: x.incomplete.map((v) => v.id) }; });
  console.log(`axe-core ${r.v} | ${url} | HTTP ${res.status()} | ${label} | ${new Date().toISOString()}`);
  console.log(`violations: ${r.violations.length}`); r.violations.forEach((v) => console.log("  " + v));
  console.log(`rules passed: ${r.passes}`); console.log(`needs manual review: ${r.incomplete.join(", ") || "none"}`); console.log("");
  await ctx.close();
}
await browser.close();
