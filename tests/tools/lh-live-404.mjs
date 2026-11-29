import fs from "node:fs";
// Usage: node tests/tools/lh-live-404.mjs <chrome DevTools URL> [out prefix]. Needs a global lighthouse 13 install.
// Step 1 is a cold navigation of the unknown address (mobile, simulated throttling). A 404 document normally stops a
// Lighthouse navigation, so ignoreStatusCode is set; the performance score is read from that navigation step.
const L = process.env.LIGHTHOUSE_DIR || "/opt/homebrew/lib/node_modules/lighthouse";
const { startFlow } = await import(L + "/core/index.js");
const puppeteer = (await import(L + "/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js")).default;
const BASE = process.env.BASE || "https://radio-dead-letter.pages.dev";
const PATH = process.env.LH_PATH || "/weather/mooon";
const browser = await puppeteer.connect({ browserURL: process.argv[2] });
const page = await browser.newPage();
let httpStatus = null;
page.on("response", (r) => { if (r.url() === BASE + PATH) httpStatus = r.status(); });
const flow = await startFlow(page, { name: `Live 404: ${PATH} (navigation + snapshot)`, flags: { ignoreStatusCode: true } });
await flow.navigate(BASE + PATH, { name: `Cold load of the unknown address ${PATH}`, flags: { ignoreStatusCode: true } });
await flow.snapshot({ name: "Real 404 page, after load" });
const out = process.argv[3] || "docs/evidence/lighthouse/lh-live-404";
const json = await flow.createFlowResult();
const score = (lhr) => Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, c.score === null ? null : Math.round(c.score * 100)]));
const nav = json.steps[0].lhr, snap = json.steps[1].lhr;
const summary = {
  url: BASE + PATH, httpStatus, fetchedAt: new Date().toISOString(), lighthouse: nav.lighthouseVersion,
  formFactor: nav.configSettings.formFactor, throttling: nav.configSettings.throttlingMethod,
  runtimeError: nav.runtimeError || null,
  navigation: score(nav), snapshot: score(snap),
  metrics: Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index"].map((a) => [a, nav.audits[a]?.displayValue ?? null])),
};
fs.writeFileSync(out + ".json", JSON.stringify({ ...summary, flow: json }, null, 1));
fs.writeFileSync(out + ".html", await flow.generateReport());
fs.writeFileSync(out + "-summary.json", JSON.stringify(summary, null, 1) + "\n");
console.log(JSON.stringify(summary));
await page.close(); browser.disconnect();
