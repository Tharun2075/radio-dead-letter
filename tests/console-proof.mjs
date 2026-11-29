// console-proof.mjs: loads a 404 path in Chromium (Playwright), sorts every console line into
// "browser network log of the 404 status" vs "script errors", and saves a console-style screenshot.
// Usage: node tests/console-proof.mjs [base] [cdp-url]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const base = process.argv[2] || "https://radio-dead-letter.pages.dev";
const cdp = process.argv[3];
const b = cdp ? await chromium.connectOverCDP(cdp) : await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const p = await ctx.newPage();
const lines = [];
p.on("console", (m) => lines.push({ kind: "console", type: m.type(), text: m.text(), url: m.location().url || "" }));
p.on("pageerror", (e) => lines.push({ kind: "pageerror", type: "error", text: String(e) }));
const path = "/weather/mooon";
const res = await p.goto(base + path, { waitUntil: "networkidle" });
await p.waitForTimeout(1500);
const isNet404 = (l) => l.kind === "console" && l.type === "error" && /Failed to load resource: the server responded with a status of 404/.test(l.text);
const errors = lines.filter((l) => l.type === "error");
const network = errors.filter(isNet404);
const script = errors.filter((l) => !isNet404(l));
const out = { url: base + path, status: res.status(), when: new Date().toISOString(), errorLines: errors.length, networkLog404: network, scriptErrors: script, allLines: lines };
writeFileSync("docs/evidence/console-script-errors.json", JSON.stringify(out, null, 1));
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const row = (l, cls) => `<div class="r ${cls}">${esc(l.text)}</div>`;
await p.setContent(`<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#1B1916;color:#EDE6D3;font:14px/1.5 "Courier New",monospace}
h1{font:600 15px system-ui;margin:0;padding:10px 14px;border-bottom:1px solid #3A352E}
.f{padding:8px 14px;border-bottom:1px solid #3A352E;color:#A8A090}.f b{color:#D4AE62}
.r{padding:6px 14px;border-bottom:1px solid #3A352E}.net{color:#A8A090;text-decoration:line-through}
.big{padding:18px 14px;font:600 22px system-ui;color:#8CC79A}</style>
<h1>Console of ${esc(out.url)} (HTTP ${out.status}), Chromium via Playwright, ${out.when}</h1>
<div class="f">All error-level lines: <b>${errors.length}</b>. Hidden by the filter (browser's own network log of the intended 404 status): <b>${network.length}</b></div>
${network.map((l) => row(l, "net")).join("")}
<div class="f">Filter: script errors only (uncaught exceptions and console.error from page code)</div>
<div class="big">Script errors: ${script.length}</div>${script.map((l) => row(l, "")).join("")}`);
await p.screenshot({ path: "docs/evidence/console-script-errors.png", fullPage: true });
console.log(JSON.stringify({ status: out.status, errorLines: errors.length, network: network.length, script: script.length }));
if (!cdp) await b.close();
process.exit(0);
