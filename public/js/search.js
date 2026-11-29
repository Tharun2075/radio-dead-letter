// search.js: client-side search over sitemap.json, reusing the 404 guesser.
import { guess } from "/js/guess.js";

export function initSearch(form, input, list, sitemap) {
  const run = (q) => {
    list.replaceChildren();
    if (!q.trim()) return;
    const ranked = guess("/" + q.trim().replace(/\s+/g, "-"), sitemap, sitemap.pages.length)
      .filter((r, i) => i === 0 || r.score >= 0.4);
    for (const r of ranked) {
      const page = sitemap.pages.find((p) => p.id === r.id);
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = page.path;
      a.textContent = page.title;
      const s = document.createElement("span");
      s.className = "rdl-why";
      s.textContent = page.summary;
      li.append(a, " ", s);
      list.append(li);
    }
  };
  const q = new URLSearchParams(location.search).get("q") || "";
  input.value = q;
  run(q);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    history.replaceState(null, "", "/search/?q=" + encodeURIComponent(input.value));
    run(input.value);
  });
}
