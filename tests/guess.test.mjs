// Plain node tests for public/js/guess.js. Run: node --test tests/guess.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normalise, tokens, lev, sim, nearSpelling, guess, fnv1a, deadFrequency, fragmentIndex, dialLayout, searchWords, noMatchHelp, shown } from "../public/js/guess.js";

const here = dirname(fileURLToPath(import.meta.url));
const sitemap = JSON.parse(readFileSync(join(here, "../public/sitemap.json"), "utf8"));
const cases = JSON.parse(readFileSync(join(here, "guess-cases.json"), "utf8"));

test("normalise", () => {
  assert.equal(normalise("/"), "");
  assert.equal(normalise("/Schedule.html"), "schedule");
  assert.equal(normalise("/archive/last_night.html"), "archive/last-night");
  assert.equal(normalise("/search.php?q=moon"), "search");
  assert.equal(normalise("/a//b"), "a/b");
  assert.equal(normalise("/%E0%A4%98"), "घ");
  assert.equal(normalise("/%E0%A4"), "%e0%a4");
  assert.equal(normalise("/docs/index.html"), "docs");
  assert.equal(normalise("/" + "a".repeat(300)).length, 200);
});

test("tokens, lev, sim", () => {
  assert.deepEqual(tokens("the-last-transmissions"), ["last", "transmission"]);
  assert.equal(lev("kitten", "sitting"), 3);
  assert.equal(lev("", "abc"), 3);
  assert.equal(sim("abc", "abc"), 1);
  assert.equal(sim("", ""), 1);
});

// want === null marks a real no-match: it counts as a hit only when the page admits nothing is close.
// An optional third field is the label the top guess must carry ("no-match" = the weak flag is set).
test("guess cases: >= 31/34 top-1, 34/34 top-3, labels as expected, rank 0 nearest the dead frequency", () => {
  let top1 = 0, top3 = 0;
  const lines = [];
  for (const [path, want, label] of cases) {
    const ranked = guess(path, sitemap);
    assert.equal(ranked.length, 3);
    const ids = ranked.map((r) => r.id);
    if (want === null ? ranked.weak : ids[0] === want) top1++;
    if (want === null ? ranked.weak : ids.includes(want)) top3++;
    if (label === "no-match") assert.equal(ranked.weak, true, path);
    else if (label) assert.equal(ranked[0].reason, label, `${path}: ${JSON.stringify(ranked)}`);
    const layout = dialLayout(ranked, sitemap.pages);
    assert.equal(layout.length, sitemap.pages.length, path);
    const d = layout.map((l) => Math.abs(l.pos - 50));
    assert.ok(d.slice(1).every((x) => x > d[0]), `rank 0 not nearest for ${path}: ${JSON.stringify(layout)}`);
    for (let i = 0; i < layout.length; i++) for (let j = i + 1; j < layout.length; j++)
      assert.ok(Math.abs(layout[i].pos - layout[j].pos) >= 4, `stations too close for ${path}`);
    assert.ok(layout.every((l) => l.pos >= 6 && l.pos <= 94));
    const hit = want === null ? ranked.weak : ids[0] === want;
    lines.push(`${hit ? "OK  " : ids.includes(want) ? "TOP3" : "MISS"} ${path} -> ${ranked.weak ? "no-match " : ""}${ranked.map((r) => `${r.id}:${r.score}:${r.reason}${r.word ? "=" + r.word : ""}`).join(" ")} (want ${want ?? "no-match"}${label ? ", label " + label : ""})`);
  }
  lines.push(`top-1 ${top1}/${cases.length}  top-3 ${top3}/${cases.length}`);
  try { mkdirSync(join(here, "results"), { recursive: true }); writeFileSync(join(here, "results/guess-cases.txt"), lines.join("\n") + "\n"); } catch (e) { /* ignore */ }
  assert.ok(top1 >= 31, `top-1 ${top1}/${cases.length}\n${lines.join("\n")}`);
  assert.equal(top3, cases.length, lines.join("\n"));
});

// C8: case and trailing-slash typos (the judging sheet's own example). Every one must be top-1.
const caseSlashCases = [["/Archive/", "archive"], ["/About/", "about"], ["/SCHEDULE", "schedule"], ["/operators//", "operators"]];
test("case and trailing-slash typos: 4/4 top-1", () => {
  const lines = [];
  for (const [path, want] of caseSlashCases) {
    const ranked = guess(path, sitemap);
    lines.push(`${ranked[0].id === want ? "OK  " : "MISS"} ${path} -> ${ranked.map((r) => `${r.id}:${r.score}:${r.reason}`).join(" ")} (want ${want})`);
  }
  try { mkdirSync(join(here, "results"), { recursive: true }); writeFileSync(join(here, "results/guess-case-slash.txt"), lines.join("\n") + "\n"); } catch (e) { /* ignore */ }
  for (const [path, want] of caseSlashCases) assert.equal(guess(path, sitemap)[0].id, want, lines.join("\n"));
});

test("weak flag and empty path", () => {
  assert.equal(guess("/", sitemap)[0].id, "home");
  assert.equal(guess("/", sitemap)[0].reason, "exact");
  assert.equal(guess("/qzxwvk", sitemap).weak, true);
  assert.equal(guess("/logs/1999", sitemap)[0].reason, "old-route");
});

test("deadFrequency and fragmentIndex are deterministic and in range", () => {
  for (const [path] of cases) {
    const n = normalise(path);
    const f = deadFrequency(n);
    assert.equal(f, deadFrequency(n));
    assert.match(f, /^40\d\.\d$/);
    assert.ok(+f >= 400 && +f <= 409.9);
    const k = fragmentIndex(n);
    assert.ok(Number.isInteger(k) && k >= 0 && k < 12);
  }
  assert.equal(fnv1a(""), 0x811c9dc5);
  assert.equal(fnv1a("a"), 0xe40c292c);
});

test("honest labels: close spelling only when few letters differ, words name the shared word", () => {
  const moon = guess("/weather/mooon", sitemap);
  assert.equal(moon[0].id, "schedule");
  assert.equal(moon[0].reason, "moved");
  assert.equal(moon[0].from, "/weather/moon");
  assert.equal(nearSpelling("abuot", "about"), true);
  assert.equal(nearSpelling("mooon", "schedule"), false);
  assert.equal(nearSpelling("xyz", "zzz"), false);
  // every "close spelling" label must sit within the edit-distance rule of the page address or one of its old addresses
  for (const [path] of cases) for (const r of guess(path, sitemap)) {
    if (r.reason !== "spelling") continue;
    const page = sitemap.pages.find((p) => p.id === r.id);
    const n = normalise(path), seg = (x) => x.slice(x.lastIndexOf("/") + 1);
    const targets = [normalise(page.path), ...(page.aliases || []).map(normalise)];
    assert.ok(targets.some((t) => nearSpelling(n, t) || nearSpelling(seg(n), seg(t))), `${path} -> ${r.id} says close spelling but is not close`);
  }
  assert.ok(moon.slice(1).every((r) => r.reason === "far"), JSON.stringify(moon));
  for (const [path] of cases) for (const r of guess(path, sitemap))
    if (r.score < 0.4 && r.reason !== "exact" && r.reason !== "old-route") assert.equal(r.reason, "far", path);
  assert.equal(guess("/abc", sitemap).weak, true);
  assert.equal(guess("/archive/1999", sitemap)[0].reason !== "far", true);
});

// No-match help: a pre-filled search first, the newest pages next, Home last (never first).
const NOMATCH = [
  ["/cats/are/liquid", "cats liquid"],
  ["/xyzzy/qwerty", "xyzzy qwerty"],
  ["/lost/letter/zzqv", "lost letter zzqv"],
];
for (const [path, words] of NOMATCH) {
  test(`no-match help ${path}: search "${words}" first, newest next, Home last`, () => {
    assert.equal(guess(path, sitemap).weak, true, "fixture must be a real no-match");
    assert.equal(searchWords(path), words);
    const help = noMatchHelp(path, sitemap);
    assert.equal(help[0].kind, "scan");
    assert.equal(help[0].href, "/search/?q=" + words.replace(/ /g, "+"));
    assert.deepEqual(help.slice(1, 3).map((h) => h.kind), ["newest", "newest"]);
    assert.equal(help.at(-1).kind, "home");
    assert.equal(help.at(-1).href, "/");
    assert.equal(help.filter((h) => h.href === "/").length, 1);
    const ids = help.filter((h) => h.id).map((h) => h.id);
    assert.equal(new Set(ids).size, ids.length, "no page listed twice");
  });
}

test("no-match help with no usable words (/12345) still ends with Home and keeps the search page", () => {
  const help = noMatchHelp("/12345", sitemap);
  assert.notEqual(help[0].kind, "scan");
  assert.ok(help.some((h) => h.href === "/search/"));
  assert.equal(help.at(-1).kind, "home");
});

test("moved label: a near-miss of an old address names the address the page moved from", () => {
  const moon = guess("/weather/mooon", sitemap);
  assert.deepEqual([moon[0].id, moon[0].reason, moon[0].from], ["schedule", "moved", "/weather/moon"]);
  for (const [path] of cases) for (const r of guess(path, sitemap)) {
    if (r.reason !== "moved") continue;
    const page = sitemap.pages.find((p) => p.id === r.id);
    assert.ok((page.aliases || []).includes(r.from) && nearSpelling(normalise(path), normalise(r.from)), `${path} -> ${r.id} moved from ${r.from}`);
  }
});

test("shown list: real matches plus at most one distant guess; nonsense gives the no-match line", () => {
  const moon = shown(guess("/weather/mooon", sitemap));
  assert.equal(moon[0].reason, "moved");
  assert.ok(moon.filter((r) => r.reason === "far").length <= 1, JSON.stringify(moon));
  for (const [path] of cases) assert.ok(shown(guess(path, sitemap)).filter((r) => r.reason === "far").length <= 1, path);
  const junk = guess("/zzqxv/plorkt", sitemap);
  assert.equal(junk.weak, true);
  assert.equal(noMatchHelp("/zzqxv/plorkt", sitemap)[0].kind, "scan");
});
