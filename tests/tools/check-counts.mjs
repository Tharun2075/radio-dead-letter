// check-counts.mjs: every test count quoted in README.md, JUDGE-PACK.md, STORY.md and docs/**.md must equal
// the latest saved log in tests/results/. Counts are written "N/M <label>" with one of the labels below;
// an unlabelled "N/N" pass count also fails, so a stale number cannot hide.
// Usage: node tests/tools/check-counts.mjs          (exit 1 on any mismatch, prints Fix: lines)
//        node tests/tools/check-counts.mjs --write  (rewrite the quoted counts to the saved values)
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const res = (f) => readFileSync(join(root, "tests/results", f), "utf8");
const last = (txt, re) => { const m = [...txt.matchAll(re)].pop(); return m ? `${m[1]}/${m[2]}` : null; };

const e2e = JSON.parse(res("e2e.json")).results;
const cases = res("guess-cases.txt").match(/top-1 (\d+)\/(\d+)\s+top-3 (\d+)\/(\d+)/);
const slash = res("guess-case-slash.txt").split("\n").filter((l) => /^(OK|MISS|FAIL)\b/.test(l));
const truth = {
  "browser checks": `${e2e.filter((r) => r.pass).length}/${e2e.length}`,
  "status checks": last(res("status.txt"), /PASS (\d+)\/(\d+)/g),
  "top-1": cases && `${cases[1]}/${cases[2]}`,
  "top-3": cases && `${cases[3]}/${cases[4]}`,
  "case-and-slash cases": `${slash.filter((l) => l.startsWith("OK")).length}/${slash.length}`,
};

const docs = ["README.md", "JUDGE-PACK.md", "STORY.md"].filter((f) => existsSync(join(root, f)));
const walk = (d) => readdirSync(join(root, d)).flatMap((n) => { const p = join(d, n); return statSync(join(root, p)).isDirectory() ? walk(p) : p.endsWith(".md") ? [p] : []; });
if (existsSync(join(root, "docs"))) docs.push(...walk("docs"));

const write = process.argv.includes("--write");
const labels = Object.keys(truth).map((l) => l.replace(/[-]/g, "\\-")).join("|");
const quoted = new RegExp(`\\b(\\d+)/(\\d+) (${labels})\\b`, "g");
let bad = 0, seen = 0;
for (const f of docs) {
  const text = readFileSync(join(root, f), "utf8");
  const fixed = text.replace(quoted, (m, a, b, label) => {
    seen++;
    if (`${a}/${b}` === truth[label]) return m;
    bad++;
    console.log(`FAIL ${f}: "${m}" but tests/results says ${truth[label]} ${label}`);
    return `${truth[label]} ${label}`;
  });
  // Unlabelled pass counts (N/N with nothing saying what was counted) are not allowed.
  for (const m of fixed.replace(quoted, "").matchAll(/\b(\d+)\/(\d+)\b/g)) {
    if (m[1] === m[2] && Number(m[1]) > 1) { bad++; console.log(`FAIL ${f}: unlabelled count "${m[0]}"; write it as "N/M <${Object.keys(truth).join(" | ")}>"`); }
  }
  if (write && fixed !== text) writeFileSync(join(root, f), fixed);
}
for (const [k, v] of Object.entries(truth)) console.log(`saved ${k}: ${v}`);
if (bad && !write) { console.log(`FAIL check-counts: ${bad} mismatch(es) in ${docs.length} docs. Fix: node tests/tools/check-counts.mjs --write (then re-read the changed lines)`); process.exit(1); }
console.log(`PASS check-counts: ${seen} quoted counts in ${docs.length} docs match tests/results`);
