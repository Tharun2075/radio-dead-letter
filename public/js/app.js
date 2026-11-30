// app.js: 404 page boot. The plain HTML already works; this upgrades it.
import { normalise, guess, deadFrequency, fragmentIndex, dialLayout, noMatchHelp, shown } from "/js/guess.js";
import { initChrome } from "/js/chrome.js";

const $ = (id) => document.getElementById(id);
const path = location.pathname + location.search;
const norm = normalise(location.pathname);

$("rdl-path").textContent = decodeSafe(location.pathname);
// Every wrong address has its own dead frequency; the heading names it (the server does the same without JS).
$("rdl-h1-text").textContent = `Dead air on ${deadFrequency(norm)} kHz: the page at this address was not found.`;
const noHistory = upgradeBack();
let weak = false;
if (!navigator.onLine) $("rdl-offline").hidden = false;
let i18n = null;
try { i18n = await initChrome(); } catch (e) { /* plain English page stays */ }
if (i18n) {
  translateDynamic();
  document.addEventListener("rdl:lang", translateDynamic);
}

let sitemap = null;
try {
  const res = await fetch("/sitemap.json");
  if (res.ok) sitemap = await res.json();
} catch (e) { /* offline with no cache: the static list stays */ }

if (sitemap) {
  const ranked = guess(path, sitemap);
  weak = !!ranked.weak;
  if (i18n && weak) translateDynamic();
  renderGuesses(ranked, sitemap);
  tryLoad("/js/search.js", (m) => m.initLive($("rdl-q"), $("rdl-q-live"), sitemap));
  tryLoad("/js/strip.js", (m) => m.initStrip($("rdl-strip"), deadFrequency(norm), decodeSafe(location.pathname)));
  const layout = dialLayout(ranked, sitemap.pages);
  const deadKhz = deadFrequency(norm);
  const fragment = fragmentIndex(norm);
  // Optional layers (receiver, language, sound, guestbook). Any failure leaves the plain page intact.
  tryLoad("/js/receiver.js", (m) => m.initReceiver({ path, norm, ranked, layout, sitemap, deadKhz, fragment }));
  tryLoad("/js/guestbook.js", (m) => m.initGuestbook($("rdl-guestbook")));
}

// Strings that hold live parts (the typed path, the back fallback) are rebuilt here, not by data-i18n.
function translateDynamic() {
  const [before, after = ""] = i18n.t(weak ? "explain_weak" : "explain", { path: "\u0000" }).split("\u0000");
  $("rdl-explain").replaceChildren(before, $("rdl-path"), after);
  $("rdl-h1-text").textContent = i18n.t("h1", { khz: deadFrequency(norm) });
  $("rdl-offline").textContent = i18n.t("offline");
  if (noHistory) $("rdl-back-text").textContent = i18n.t("back_nohistory");
}

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

function upgradeBack() {
  const back = $("rdl-back");
  let sameOrigin = false;
  try { sameOrigin = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { /* ignore */ }
  if (sameOrigin && history.length > 1) {
    back.addEventListener("click", (e) => { e.preventDefault(); history.back(); });
  } else {
    const label = $("rdl-back-text");
    label.textContent = "Back (to home)";
    label.removeAttribute("data-i18n");
    return true;
  }
  return false;
}

function renderGuesses(ranked, sm) {
  const list = $("rdl-guesses");
  if (ranked.weak) {
    // Nothing is close: say so, then a pre-filled search, the newest pages, the rest, and Home last.
    renderNoMatch(list, sm);
    if (!list.dataset.nomatch) { list.dataset.nomatch = "1"; document.addEventListener("rdl:lang", () => renderNoMatch(list, sm)); }
    return;
  }
  if (!list.dataset.whyLang) { list.dataset.whyLang = "1"; document.addEventListener("rdl:lang", () => renderGuesses(ranked, sm)); }
  const why = { exact: "same page, new address", "old-route": "old address", spelling: "close spelling", moved: "moved here from {from}", words: "same word: {word}", far: "distant guess" };
  list.replaceChildren(...shown(ranked).map((r) => {
    const page = sm.pages.find((p) => p.id === r.id);
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = page.path;
    a.textContent = page.title;
    const s = document.createElement("span");
    s.className = "rdl-why";
    s.textContent = r.reason ? `(${why[r.reason] ? tr("why." + r.reason, why[r.reason], { word: r.word || "", from: r.from || "" }) : r.reason})` : "";
    li.append(a, s);
    return li;
  }));
}

// Translated text with an English fallback, so a missing key never shows as raw key text.
function tr(key, en, vars) {
  const v = i18n ? i18n.t(key, vars) : key;
  return v && v !== key ? v : en.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
}

function renderNoMatch(list, sm) {
  const h2 = $("rdl-guesses-h");
  h2.dataset.i18n = "guesses_none";
  h2.textContent = tr("guesses_none", "No close match on this dial. These are the main pages of the station, not guesses:");
  const whyEn = { scan: "(search, already filled in)", newest: "(newest on air)", page: "(main page)", home: "(back to the start)" };
  list.replaceChildren(...noMatchHelp(location.pathname, sm).map((h) => {
    const li = document.createElement("li");
    li.className = "nomatch-" + h.kind;
    const a = document.createElement("a");
    a.href = h.href;
    a.textContent = h.kind === "scan"
      ? tr("nomatch.scan", "Scan the band for \u201c{words}\u201d", { words: h.words })
      : tr("title_" + h.id, (sm.pages.find((p) => p.id === h.id) || {}).title || h.href);
    const s = document.createElement("span");
    s.className = "rdl-why";
    s.textContent = " " + tr("nomatch.why_" + h.kind, whyEn[h.kind]);
    li.append(a, s);
    return li;
  }));
}

async function tryLoad(src, run) {
  try { run(await import(src)); } catch (e) { /* layer missing or failed: plain page stays */ }
}
