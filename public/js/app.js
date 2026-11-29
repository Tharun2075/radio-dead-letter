// app.js: 404 page boot. The plain HTML already works; this upgrades it.
import { normalise, guess, deadFrequency, fragmentIndex, dialLayout } from "/js/guess.js";

const $ = (id) => document.getElementById(id);
const path = location.pathname + location.search;
const norm = normalise(location.pathname);

$("rdl-path").textContent = decodeSafe(location.pathname);
upgradeBack();
if (!navigator.onLine) $("rdl-offline").hidden = false;

let sitemap = null;
try {
  const res = await fetch("/sitemap.json");
  if (res.ok) sitemap = await res.json();
} catch (e) { /* offline with no cache: the static list stays */ }

if (sitemap) {
  const ranked = guess(path, sitemap);
  renderGuesses(ranked, sitemap);
  const layout = dialLayout(ranked, sitemap.pages);
  const deadKhz = deadFrequency(norm);
  const fragment = fragmentIndex(norm);
  // Optional layers (receiver, language, sound, guestbook). Any failure leaves the plain page intact.
  tryLoad("/js/receiver.js", (m) => m.initReceiver({ path, norm, ranked, layout, sitemap, deadKhz, fragment }));
  tryLoad("/js/i18n.js", (m) => m.applyI18n(document));
  tryLoad("/js/sound.js", (m) => m.initSound($("rdl-sound")));
  tryLoad("/js/guestbook.js", (m) => m.initGuestbook($("rdl-guestbook")));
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
    back.textContent = "Back (no earlier page: home)";
  }
}

function renderGuesses(ranked, sm) {
  const list = $("rdl-guesses");
  const why = { exact: "same page, new address", "old-route": "old address", spelling: "close spelling", words: "matching words" };
  list.replaceChildren(...ranked.map((r) => {
    const page = sm.pages.find((p) => p.id === r.id);
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = page.path;
    a.textContent = page.title;
    const s = document.createElement("span");
    s.className = "rdl-why";
    s.textContent = `(${why[r.reason] || r.reason})`;
    li.append(a, s);
    return li;
  }));
}

async function tryLoad(src, run) {
  try { run(await import(src)); } catch (e) { /* layer missing or failed: plain page stays */ }
}
