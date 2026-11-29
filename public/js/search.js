// search.js: client-side search over sitemap.json, reusing the 404 guesser.
// Results update while you type; Enter still works without JS (form goes to /search/).
import { guess } from "/js/guess.js";

// Pages whose title, keywords or summary contain the typed words come first,
// then the spelling guesser fills in. Returns sitemap pages.
export function match(q, sitemap) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hay = (p) => [p.title, p.summary, ...(p.keywords || []), p.path].join(" ").toLowerCase();
  const hits = sitemap.pages.filter((p) => words.every((w) => hay(p).includes(w)));
  const ranked = guess("/" + words.join("-"), sitemap, sitemap.pages.length)
    .filter((r) => r.score >= 0.4)
    .map((r) => sitemap.pages.find((p) => p.id === r.id));
  return [...new Set([...hits, ...ranked])];
}

function fill(list, pages, withSummary) {
  list.replaceChildren(...pages.map((page) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = page.path;
    a.textContent = page.title;
    li.append(a);
    if (withSummary) {
      const s = document.createElement("span");
      s.className = "rdl-why";
      s.textContent = page.summary;
      li.append(" ", s);
    }
    return li;
  }));
}

// Live list under any search box (the header box on every page, incl. the 404).
export function initLive(input, list, sitemap) {
  input.addEventListener("input", () => {
    const pages = match(input.value, sitemap);
    fill(list, pages, false);
    list.hidden = !input.value.trim();
    if (input.value.trim() && !pages.length) {
      const li = document.createElement("li");
      li.textContent = "No match yet. Press Enter for all pages.";
      list.append(li);
    }
  });
}

export function initSearch(form, input, list, sitemap) {
  const run = (q) => {
    if (!q.trim()) { fill(list, sitemap.pages, true); return; }
    const pages = match(q, sitemap);
    fill(list, pages.length ? pages : sitemap.pages, true);
    if (!pages.length) {
      const li = document.createElement("li");
      li.textContent = "No close match. Every page on this station:";
      list.prepend(li);
    }
  };
  const q = new URLSearchParams(location.search).get("q") || "";
  input.value = q;
  run(q);
  input.addEventListener("input", () => run(input.value));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    history.replaceState(null, "", "/search/?q=" + encodeURIComponent(input.value));
    run(input.value);
  });
}
