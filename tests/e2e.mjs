// e2e.mjs: browser checks for the 404 receiver and home (PLAN 9, T5). Usage:
//   CDP_URL=http://127.0.0.1:PORT node tests/e2e.mjs [base-url]     (connects to a browser you started)
// Writes tests/results/e2e.json and 390 px screenshots. Exit 0 only when every check passes.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
const require = createRequire(import.meta.url);
const pw = (() => { for (const p of ["playwright", process.env.HOME + "/node_modules/playwright"]) { try { return require(p); } catch (e) { /* ignore */ } } throw new Error("playwright not found"); })();
const AXE = process.env.AXE_JS || [new URL("../node_modules/axe-core/axe.min.js", import.meta.url).pathname].find((p) => existsSync(p)) || "/opt/homebrew/lib/node_modules/@axe-core/cli/node_modules/axe-core/axe.min.js";
const BASE = (process.argv[2] || "https://radio-dead-letter.pages.dev").replace(/\/$/, "");
const OUT = new URL("./results/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const browser = process.env.CDP_URL ? await pw.chromium.connectOverCDP(process.env.CDP_URL) : await pw.chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const results = [];
const ok = (name, pass, value, target) => { results.push({ name, pass: !!pass, value, target }); console.log(`${pass ? "PASS" : "FAIL"} ${name}: ${JSON.stringify(value)} (target ${target})`); };

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, ...opts });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  // Chrome logs the 404 document's own status as a console error; that status is the point of the page, so skip it.
  page.on("console", (m) => { if (m.type() === "error" && !(/status of 404/.test(m.text()) && m.location().url === page.url())) errors.push(m.text() + " @ " + m.location().url); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => failed.push(r.url()));
  return { ctx, page, errors, failed };
}

// Phones (<521 px) fold the language keys behind "Band"; open it before using them. Search is never folded.
const openTune = (page) => page.evaluate(() => { const d = document.getElementById("rdl-tune"); if (d && innerWidth < 521) d.open = true; });

async function axe(page) {
  await page.addScriptTag({ content: readFileSync(AXE, "utf8") });
  const r = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length })));
  return r.filter((v) => v.impact === "serious" || v.impact === "critical");
}

// 1. 404 page: load, sound, axe, transfer, console.
{
  const { ctx, page, errors, failed } = await fresh();
  const resp = await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  ok("404 status", resp.status() === 404, resp.status(), 404);
  ok("receiver dial visible", await page.isVisible("#rdl-dial"), await page.isVisible("#rdl-dial"), true);
  ok("audio silent before click", await page.evaluate(() => window.__rdlAudio === undefined), "no AudioContext", "none until click");
  ok("mute button visible", await page.isVisible("#rdl-sound"), await page.textContent("#rdl-sound"), "visible");
  ok("hint visible", await page.isVisible("#rdl-hint"), await page.textContent("#rdl-hint"), "visible");
  ok("guestbook notes shown", (await page.$$("#rdl-notes li")).length >= 3, (await page.$$("#rdl-notes li")).length, ">=3");
  ok("BACK with no history goes home", (await page.getAttribute("#rdl-back", "href")) === "/", [await page.getAttribute("#rdl-back", "href"), await page.textContent("#rdl-back")], "/ + no-history label");
  const bytes = await page.evaluate(() => performance.getEntriesByType("navigation").concat(performance.getEntriesByType("resource")).reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0));
  ok("404 transfer bytes", bytes < 300 * 1024, bytes, "<307200");
  const ax = await axe(page);
  ok("axe 404 serious/critical", ax.length === 0, ax, 0);
  await page.screenshot({ path: OUT + "404-390.png", fullPage: true });
  await page.click("#rdl-sound");
  await page.waitForTimeout(300);
  ok("audio starts on click", await page.evaluate(() => !!window.__rdlAudio), await page.getAttribute("#rdl-sound", "aria-pressed"), "AudioContext after click");
  await openTune(page);
  await page.click("#rdl-lang button[data-lang=hi]");
  const hi = await page.evaluate(() => [document.documentElement.lang, document.querySelector("h1").textContent]);
  await page.click("#rdl-lang button[data-lang=te]");
  const te = await page.evaluate(() => [document.documentElement.lang, document.querySelector("h1").textContent]);
  await page.click("#rdl-lang button[data-lang=en]");
  ok("language EN/HI/TE", hi[0] === "hi" && te[0] === "te" && hi[1] !== te[1], { hi, te }, "lang attr + h1 change");
  await page.focus("#rdl-dial");
  await page.keyboard.press("Home");
  await page.waitForTimeout(2200);
  const secret = await page.evaluate(() => ({ open: !document.getElementById("rdl-secret").hidden, focus: document.activeElement && document.activeElement.tagName, key: localStorage.getItem("rdl.secret") }));
  ok("13th fragment below 400.0", secret.open && secret.key === "1", secret, "open + rdl.secret=1");
  ok("0 console errors (404)", errors.length === 0, errors.slice(0, 3), 0);
  ok("0 failed requests (404)", failed.length === 0, failed.slice(0, 3), 0);
  await ctx.close();
}

// 1a. Dial keys: End = highest, Page Up/Down = 10 steps, Home = lowest (secret band); valuetext names the station; polite live region.
{
  const { ctx, page, errors } = await fresh({ viewport: { width: 1280, height: 844 } });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  await page.focus("#rdl-dial");
  const st = () => page.evaluate(() => { const d = document.getElementById("rdl-dial"); return { v: d.value, vt: d.getAttribute("aria-valuetext") || "" }; });
  await page.keyboard.press("End"); await page.waitForTimeout(300); const end = await st();
  await page.keyboard.press("PageDown"); await page.waitForTimeout(300); const down = await st();
  await page.keyboard.press("PageUp"); await page.waitForTimeout(300); const up = await st();
  const polite = await page.evaluate(() => [...document.querySelectorAll("[aria-live]")].some((n) => n.getAttribute("aria-live") === "polite") && ![...document.querySelectorAll("[aria-live]")].some((n) => n.getAttribute("aria-live") === "assertive"));
  ok("dial keys: End=100, Page Down=90, Page Up=100", end.v === "100" && down.v === "90" && up.v === "100", { end: end.v, down: down.v, up: up.v }, "100/90/100");
  ok("dial aria-valuetext names a station or the band", end.vt.length > 3 && down.vt.length > 3, { end: end.vt, down: down.vt }, "non-empty text");
  ok("announcements polite, never assertive", polite, polite, "polite only");
  await page.keyboard.press("Home"); await page.waitForTimeout(2200);
  const home = await page.evaluate(() => ({ v: document.getElementById("rdl-dial").value, open: !document.getElementById("rdl-secret").hidden }));
  ok("Home = lowest and opens the secret", home.v === "0" && home.open, home, "0 + secret open");
  ok("0 console errors (dial keys)", errors.length === 0, errors.slice(0, 3), 0);
  await ctx.close();
}

// 1a2. Real pages honour the chosen language: ?lang= and rdl.lang swap title, h1 and first paragraph; the rest says it stays in English.
for (const [lg, path] of [["hi", "/about/"], ["te", "/schedule/"], ["hi", "/"]]) {
  const { ctx, page, errors } = await fresh({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE + path + "?lang=" + lg, { waitUntil: "networkidle" });
  const r = await page.evaluate(() => ({ html: document.documentElement.lang, h1: document.querySelector("main h1").lang, title: document.title, lede: (document.querySelector("[data-i18n^=lede_]") || {}).textContent || "", rest: !document.querySelector(".rdl-rest-en").hidden, store: localStorage.getItem("rdl.lang") }));
  const script = lg === "hi" ? /[\u0900-\u097F]/ : /[\u0C00-\u0C7F]/;
  ok(`${path} in ${lg}: lang attrs, title, lede, rest-in-English line`, r.html === lg && r.h1 === lg && script.test(r.title) && script.test(r.lede) && r.rest && r.store === lg, r, "all swapped");
  await openTune(page);
  await page.click("#rdl-lang button[data-lang=en]");
  const en = await page.evaluate(() => ({ html: document.documentElement.lang, rest: document.querySelector(".rdl-rest-en").hidden, lede: document.querySelector("[data-i18n^=lede_]").textContent }));
  ok(`${path} back to en`, en.html === "en" && en.rest && /[A-Za-z]/.test(en.lede), en, "en restored");
  ok(`0 console errors (${path} ${lg})`, errors.length === 0, errors.slice(0, 3), 0);
  await ctx.close();
}

// 1b. Cycle 5: hint target size/overlap per width, plain h1, Nila quotes the typed word, no-JS server guesses.
for (const w of [375, 390, 1280]) {
  const { ctx, page } = await fresh({ viewport: { width: w, height: 844 } });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  const g = await page.evaluate(() => { const a = document.getElementById("rdl-hint").getBoundingClientRect(), b = document.getElementById("rdl-dial").getBoundingClientRect();
    return { w: Math.round(a.width), h: Math.round(a.height), overlap: !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) }; });
  ok(`hint >=44x44 and clear of dial @${w}`, g.w >= 44 && g.h >= 44 && !g.overlap, g, ">=44x44, no overlap");
  if (w === 390) {
    const h1 = await page.textContent("h1");
    ok("h1 says page not found", /not found/i.test(h1), h1, "contains 'not found'");
    const body = await page.textContent("main");
    ok("Nila quotes the typed segment", body.includes("mooon"), "mooon", "typed word in story");
  }
  await ctx.close();
}
{
  const { ctx, page } = await fresh({ javaScriptEnabled: false });
  const resp = await page.goto(BASE + "/abuot", { waitUntil: "domcontentloaded" });
  const ssr = await page.evaluate(() => ({ ssr: document.getElementById("rdl-guesses").dataset.ssr, first: document.querySelector("#rdl-guesses a").getAttribute("href"), path: document.getElementById("rdl-path").textContent }));
  ok("no-JS: 404 + server guesses", resp.status() === 404 && ssr.ssr === "1" && ssr.first === "/about/" && ssr.path === "/abuot", ssr, "404, data-ssr=1, /about/ first, typed path");
  const r2 = await page.goto(BASE + "/zzqxkv", { waitUntil: "domcontentloaded" });
  const nw = await page.evaluate(() => ({ h2: document.getElementById("rdl-guesses-h").textContent, n: document.querySelectorAll("#rdl-guesses li").length, first: document.querySelector("#rdl-guesses a").getAttribute("href"), last: [...document.querySelectorAll("#rdl-guesses a")].pop().getAttribute("href") }));
  ok("no-JS: no close match: honest h2, pre-filled search first, Home last", r2.status() === 404 && /No close match/.test(nw.h2) && /not guesses/.test(nw.h2) && nw.n >= 6 && nw.first === "/search/?q=zzqxkv" && nw.last === "/", nw, "404, honest h2, /search/?q=zzqxkv first, / last");
  await ctx.close();
}

// 2. Keyboard-only Tab path.
{
  const { ctx, page } = await fresh();
  await page.goto(BASE + "/shows/tonight", { waitUntil: "networkidle" });
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    seen.add(await page.evaluate(() => { const a = document.activeElement; return a.tagName === "SUMMARY" && a.parentElement.id ? a.parentElement.id : a.id || (a.dataset && a.dataset.lang ? "lang-" + a.dataset.lang : a.tagName); }));
  }
  const need = ["rdl-home", "rdl-back", "rdl-q", "rdl-dial", "rdl-sound", "lang-en", "lang-hi", "lang-te"];
  // Folded on phones: reaching the Band summary stands in for the language keys behind it. Search must be reached itself.
  const miss = need.filter((n) => !seen.has(n) && !(seen.has("rdl-tune") && n.startsWith("lang-")));
  ok("Tab reaches HOME/BACK/SEARCH/dial/mute/language", miss.length === 0, miss.length ? { missing: miss } : need, "all reached");
  await ctx.close();
}

// 3. Reduced motion: final state at once.
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#rdl-fragment", { timeout: 5000 });
  await page.waitForTimeout(150);
  const s = await page.evaluate(() => ({ anims: document.getAnimations().filter((a) => a.playState === "running").length, typed: (document.querySelector("#rdl-fragment .rdl-fragment-body") || {}).textContent || "" }));
  ok("reduced motion final state at once", s.anims === 0 && s.typed.length > 10, { running: s.anims, chars: s.typed.length }, "0 running, full text");
  await ctx.close();
}

// 4. JS off: plain-text layer.
{
  const { ctx, page } = await fresh({ javaScriptEnabled: false });
  await page.goto(BASE + "/weather/mooon");
  const s = await page.evaluate(() => ({ h1: !!document.querySelector("h1"), guesses: document.querySelectorAll("#rdl-guesses li").length, home: !!document.getElementById("rdl-home"), back: !!document.getElementById("rdl-back"), search: !!document.getElementById("rdl-q") }));
  ok("JS off: explain + guesses (at most 1 distant) + HOME/BACK/SEARCH", s.h1 && s.guesses >= 1 && s.guesses <= 3 && s.home && s.back && s.search, s, "all present");
  await ctx.close();
}

// 5. Home: axe, screenshot, console.
{
  const { ctx, page, errors, failed } = await fresh();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const ax = await axe(page);
  ok("axe home serious/critical", ax.length === 0, ax, 0);
  await page.screenshot({ path: OUT + "home-390.png", fullPage: true });
  ok("0 console errors (home)", errors.length === 0, errors.slice(0, 3), 0);
  ok("0 failed requests (home)", failed.length === 0, failed.slice(0, 3), 0);
  // 6. Offline: the service worker serves the cached 404 shell.
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  await page.reload({ waitUntil: "networkidle" });
  await ctx.setOffline(true);
  let off = { err: null };
  try {
    await page.goto(BASE + "/no/such/place", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    off = await page.evaluate(() => ({ body: document.body.dataset.rdl, offlineShown: !document.getElementById("rdl-offline").hidden, dial: !!document.getElementById("rdl-dial") }));
  } catch (e) { off.err = String(e).slice(0, 120); }
  ok("offline: cached 404 page", off.body === "404" && off.offlineShown, off, "404 shell + offline note");
  await ctx.setOffline(false);
  await ctx.close();
}

// 1280 px: the 404 top bar is one row in every language (all controls share one line, none spill off screen).
for (const lang of ["en", "hi", "te"]) {
  const { ctx, page } = await fresh({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript((l) => { try { localStorage.setItem("rdl.lang", l); } catch (e) { /* ignore */ } }, lang);
  await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  const r = await page.evaluate(() => { const h = document.getElementById("rdl-top"), hb = h.getBoundingClientRect(); const c = [...h.querySelectorAll("a, button, input, .rdl-station-line")].filter((e) => e.offsetParent && e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect()); const mids = c.map((b) => (b.top + b.bottom) / 2); return { header: Math.round(hb.height), spread: Math.round(Math.max(...mids) - Math.min(...mids)), right: Math.round(Math.max(...c.map((b) => b.right))), innerW: innerWidth }; });
  ok(`1280px ${lang}: 404 top bar is one row`, r.header <= 90 && r.spread <= 12 && r.right <= r.innerW, r, "header <=90, centres within 12 px, nothing off screen");
  await ctx.close();
}

// Phones: Home, Back, Search box + key and Sound on the first screen, fold closed, header <=150 px, en/hi/te, 404 and real pages.
for (const w of [375, 390]) for (const lang of ["en", "hi", "te"]) for (const path of ["/weather/mooon", "/about/"]) {
  const { ctx, page } = await fresh({ viewport: { width: w, height: 667 } });
  await page.addInitScript((l) => { try { localStorage.setItem("rdl.lang", l); } catch (e) { /* ignore */ } }, lang);
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  const r = await page.evaluate(() => { const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth && cs.visibility !== "hidden"; }; return { header: Math.round(document.getElementById("rdl-top").getBoundingClientRect().height), fold: document.getElementById("rdl-tune").open, home: vis("#rdl-home"), back: vis("#rdl-back"), q: vis("#rdl-q"), go: vis("#rdl-search button"), sound: vis("#rdl-sound") }; });
  ok(`${w}px ${lang} ${path}: Home/Back/Search/Sound on first screen, header <=150`, r.header <= 150 && !r.fold && r.home && r.back && r.q && r.go && r.sound, r, "all visible, fold closed, header <=150");
  await ctx.close();
}

// No JS at 375 px: search still on the first screen, station name in the 404 heading.
{
  const { ctx, page } = await fresh({ viewport: { width: 375, height: 667 }, javaScriptEnabled: false });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "load" });
  const r = await page.evaluate(() => { const q = document.getElementById("rdl-q").getBoundingClientRect(); return { header: Math.round(document.getElementById("rdl-top").getBoundingClientRect().height), qVisible: q.width > 0 && q.bottom <= innerHeight, h1: document.getElementById("rdl-h1").textContent.trim() }; });
  ok("no-JS 375px: search visible, header <=150, station name in h1", r.qVisible && r.header <= 150 && /^Radio Dead Letter · 404 kHz/.test(r.h1) && /not found/.test(r.h1), r, "visible, <=150, eyebrow + plain h1");
  await ctx.close();
}

// 2b. Cycle 2: phone strip, Tab after seek, Page Down to the secret, live filter, honest weak heading.
{
  const { ctx, page, errors } = await fresh({ viewport: { width: 375, height: 667 } });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  const strip = await page.evaluate(() => { const r = document.getElementById("rdl-strip").getBoundingClientRect(); const h = document.querySelector("main h1").getBoundingClientRect(); const l = document.getElementById("rdl-guesses").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), afterH1: r.top >= h.bottom - 1, beforeList: r.bottom <= l.top + 1, khz: document.getElementById("rdl-strip-khz").textContent, post: document.getElementById("rdl-postmark-line").textContent }; });
  ok("375px: dial strip between h1 and list, above the fold", strip.afterH1 && strip.beforeList && strip.bottom <= 667, strip, "visible without scrolling");
  await page.focus("#rdl-seek-prev");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const f = await page.evaluate(() => document.activeElement.tagName);
  ok("Tab after seek-prev never drops to body", f !== "BODY", f, "not BODY");
  await page.focus("#rdl-dial");
  let presses = 0;
  while (presses < 12 && await page.evaluate(() => document.getElementById("rdl-secret").hidden)) { await page.keyboard.press("PageDown"); presses++; await page.waitForTimeout(1700); }
  ok("Page Down reaches the secret below 400.0", presses < 12, { presses, khz: await page.textContent("#rdl-khz").catch(() => "?") }, "<12 presses");
  const hd = await page.evaluate(() => { const h = document.getElementById("rdl-h1-text") || document.querySelector("main h1"), cs = getComputedStyle(h); return { header: Math.round(document.getElementById("rdl-top").getBoundingClientRect().height), h1Lines: Math.round(h.getBoundingClientRect().height / parseFloat(cs.lineHeight)), strip: (document.getElementById("rdl-strip-khz").textContent.match(/[\d.]+/) || [""])[0], receiver: (document.getElementById("rdl-khz").textContent.match(/[\d.]+/) || [""])[0] }; });
  ok("375px: h1 text <=3 lines (eyebrow line not counted)", hd.h1Lines <= 3, hd.h1Lines, "<=3");
  ok("375px: strip kHz == receiver kHz", hd.strip !== "" && hd.strip === hd.receiver, { strip: hd.strip, receiver: hd.receiver }, "same number");
  await page.fill("#rdl-q", "moon");
  const live = await page.$$eval("#rdl-q-live a", (a) => a.map((x) => x.textContent));
  ok("live filter while typing (404 header box)", live.length >= 1, live, ">=1 match");
  await page.goto(BASE + "/zzqxkv", { waitUntil: "networkidle" });
  const weak = await page.evaluate(() => ({ h2: document.querySelector("#rdl-guesses").previousElementSibling.textContent, n: document.querySelectorAll("#rdl-guesses li").length, first: document.querySelector("#rdl-guesses a").getAttribute("href"), last: [...document.querySelectorAll("#rdl-guesses a")].pop().getAttribute("href"), reasons: /similar|close spelling|matching words|same word|distant guess/i.test(document.querySelector("#rdl-guesses").textContent) }));
  ok("no close match: honest heading, search first, Home last, no guess reasons", /No close match/.test(weak.h2) && /not guesses/.test(weak.h2) && weak.n >= 6 && weak.first === "/search/?q=zzqxkv" && weak.last === "/" && !weak.reasons, weak, "heading, /search/?q=zzqxkv first, / last");
  ok("0 console errors (cycle 2 checks)", errors.length === 0, errors.slice(0, 3), 0);
  await ctx.close();
}

// 2c. Cycle 3: secret by click / Enter / ArrowLeft, OFF AIR stamp, labels never overlap, no sideways scroll at 375.
{
  const secretOpen = (page) => page.evaluate(() => !document.getElementById("rdl-secret").hidden);
  const { ctx, page, errors } = await fresh({ reducedMotion: "reduce" });
  await page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  await page.click("#rdl-hint");
  ok("hint click opens the secret", await secretOpen(page), await page.textContent("#rdl-khz"), "secret open");
  await ctx.close();
  const k = await fresh({ reducedMotion: "reduce" });
  await k.page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
  await k.page.focus("#rdl-hint");
  await k.page.keyboard.press("Enter");
  ok("Enter on the hint opens the secret", await secretOpen(k.page), "Enter", "secret open");
  await k.page.goto(BASE + "/shows/tonite", { waitUntil: "networkidle" });
  await k.page.focus("#rdl-dial");
  let presses = 0;
  while (presses < 120 && !(await secretOpen(k.page))) { await k.page.keyboard.press("ArrowLeft"); presses++; }
  ok("ArrowLeft past the lowest station reaches the secret", presses < 120, { presses }, "<120 presses");
  await k.page.evaluate(() => { const d = document.getElementById("rdl-dial"); d.value = "50"; d.dispatchEvent(new Event("input", { bubbles: true })); });
  const st = await k.page.evaluate(() => { const s = document.querySelector("#rdl-fragment .rdl-stamp"); return { shown: !!s && !s.hidden && s.getBoundingClientRect().width > 0, text: s && s.textContent, anim: s && getComputedStyle(s).animationName }; });
  ok("OFF AIR stamp at the dead frequency (reduced motion: no slap)", st.shown && st.anim === "none", st, "visible, animation none");
  await k.page.evaluate(() => { const d = document.getElementById("rdl-dial"); d.value = "70"; d.dispatchEvent(new Event("input", { bubbles: true })); });
  ok("stamp hidden off the dead frequency", await k.page.evaluate(() => document.querySelector("#rdl-fragment .rdl-stamp").hidden), "pos 70", "hidden");
  ok("0 console errors (cycle 3 checks)", errors.length === 0 && k.errors.length === 0, [...errors, ...k.errors].slice(0, 3), 0);
  await k.ctx.close();
  for (const w of [375, 390, 1280]) {
    const v = await fresh({ viewport: { width: w, height: w < 500 ? 740 : 800 }, reducedMotion: "reduce" });
    await v.page.goto(BASE + "/weather/mooon", { waitUntil: "networkidle" });
    // Third lost visit draws the ghost lane ("you were lost here before") from the earlier frequencies; it must not touch any station label.
    for (const p of ["/shows/tonite", "/abuot", "/weather/mooon"]) await v.page.goto(BASE + p, { waitUntil: "networkidle" });
    const r = await v.page.evaluate(() => {
      const shown = [...document.querySelectorAll(".rdl-station-name, .rdl-ghost-label")].filter((n) => getComputedStyle(n).visibility !== "hidden");
      const ghosts = shown.filter((n) => n.classList.contains("rdl-ghost-label")).length;
      const boxes = shown.map((n) => n.getBoundingClientRect()).filter((b) => b.width > 0);
      let overlaps = 0;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlaps++; }
      return { labels: boxes.length, ghosts, overlaps, scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
    });
    ok(`${w}px: station + ghost labels never overlap`, r.overlaps === 0 && r.ghosts >= 1, r, "0 overlaps, ghost lane drawn");
    ok(`${w}px: no sideways scroll`, r.scrollW <= r.innerW, r, "scrollWidth <= innerWidth");
    await v.ctx.close();
  }
}

// 2d. Every night's h1 keeps the station name, the path's own frequency and the plain "not found" clause (en/hi/te, visits 1-3, <=3 lines at 375);
// one listener on five wrong addresses in a row never hears the same fragment twice.
{
  const plain = { en: /not found/, hi: /नहीं मिला/, te: /దొరకలేదు/ };
  for (const lg of ["en", "hi", "te"]) {
    const v = await fresh({ viewport: { width: 375, height: 667 } });
    const seen = [];
    for (let n = 1; n <= 3; n++) {
      await v.page.goto(BASE + "/weather/mooon?lang=" + lg, { waitUntil: "networkidle" });
      await v.page.waitForSelector("#rdl-fragment", { timeout: 5000 });
      seen.push(await v.page.evaluate(() => { const h = document.getElementById("rdl-h1-text"), cs = getComputedStyle(h); return { h1: document.getElementById("rdl-h1").textContent.replace(/\s+/g, " ").trim(), lines: Math.round(h.getBoundingClientRect().height / parseFloat(cs.lineHeight)), khz: (document.getElementById("rdl-strip-khz") || {}).textContent || "" }; }));
    }
    const khz = (seen[0].khz.match(/\d{3}\.\d/) || ["?"])[0];
    ok(`${lg}: h1 keeps station + path frequency + not-found clause on visits 1-3, <=3 lines at 375`, khz !== "?" && seen.every((r) => /Radio Dead Letter/.test(r.h1) && r.h1.includes(khz + " kHz") && plain[lg].test(r.h1) && r.lines <= 3), seen.map((r) => [r.h1, r.lines]), "station, " + khz + " kHz and clause on every visit");
    await v.ctx.close();
  }
  const v = await fresh();
  const frags = [];
  for (const path of ["/weather/mooon", "/cats/are/liquid", "/abuot", "/zzq/qq", "/old/news/x"]) {
    await v.page.goto(BASE + path, { waitUntil: "networkidle" });
    await v.page.waitForSelector("#rdl-fragment", { timeout: 5000 });
    frags.push(await v.page.evaluate(() => document.querySelector("#rdl-fragment .rdl-fragment-head").textContent));
  }
  ok("five wrong addresses in a row: five different fragments", new Set(frags).size === frags.length, frags, "no repeat");
  await v.ctx.close();
}

writeFileSync(OUT + "e2e.json", JSON.stringify({ base: BASE, at: new Date().toISOString(), results }, null, 2));
const fails = results.filter((r) => !r.pass).length;
console.log(`${fails ? "FAIL" : "PASS"} ${results.length - fails}/${results.length}`);
// Plain-text twin of e2e.json, so the count quoted in the docs always has a fresh log beside it.
writeFileSync(OUT + "e2e.txt", [`# ${BASE} ${new Date().toISOString()}`, ...results.map((r) => `${r.pass ? "PASS" : "FAIL"} ${r.name}`), `${fails ? "FAIL" : "PASS"} ${results.length - fails}/${results.length}`].join("\n") + "\n");
await browser.close();
process.exit(fails ? 1 : 0);
