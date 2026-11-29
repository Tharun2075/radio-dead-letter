// app.js: 404 page boot. The plain HTML already works; this upgrades it.
import { normalise, guess, deadFrequency, fragmentIndex, dialLayout } from "/js/guess.js";
import { initChrome } from "/js/chrome.js";

const $ = (id) => document.getElementById(id);
const path = location.pathname + location.search;
const norm = normalise(location.pathname);

$("rdl-path").textContent = decodeSafe(location.pathname);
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
  $("rdl-offline").textContent = i18n.t("offline");
  if (noHistory) $("rdl-back-text").textContent = i18n.t("back_nohistory");
}

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

function upgradeBack() {
  const back = $("rdl-back");
  let sameOrigin = false;
  try { sameOrigin = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  if (sameOrigin && history.length > 1) {
    back.addEventListener("click", (e) => { e.preventDefault(); history.back(); });
  } else {
    const label = $("rdl-back-text");
    label.textContent = "Back (no earlier page: home)";
    label.removeAttribute("data-i18n");
    return true;
  }
  return false;
}

function renderGuesses(ranked, sm) {
  const list = $("rdl-guesses");
  if (ranked.weak) {
    // Nothing is close: say so plainly and offer every page, with no fake "close spelling" label.
    const h2 = $("rdl-guesses-h");
    h2.dataset.i18n = "guesses_none";
    h2.textContent = i18n ? i18n.t("guesses_none") : "No close match. These are the main pages of the station, not guesses:";
    ranked = sm.pages.map((p) => ({ id: p.id, reason: "" }));
  }
  const why = { exact: "same page, new address", "old-route": "old address", spelling: "close spelling", words: "matching words", far: "distant guess" };
  list.replaceChildren(...ranked.map((r) => {
    const page = sm.pages.find((p) => p.id === r.id);
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = page.path;
    a.textContent = page.title;
    const s = document.createElement("span");
    s.className = "rdl-why";
    s.textContent = r.reason ? `(${why[r.reason] || r.reason})` : "";
    li.append(a, s);
    return li;
  }));
}

async function tryLoad(src, run) {
  try { run(await import(src)); } catch (e) { /* layer missing or failed: plain page stays */ }
}
