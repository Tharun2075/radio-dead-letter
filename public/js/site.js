// site.js: boot for the real pages. Marks the current page in the nav and runs search on /search/.
import { initChrome } from "/js/chrome.js";
initChrome().catch(() => {});
const page = document.body.dataset.page;
for (const a of document.querySelectorAll(".rdl-nav a, .rdl-sitenav a")) {
  if (a.getAttribute("href") === location.pathname) a.setAttribute("aria-current", "page");
}
if (page === "search") {
  const [{ initSearch }, sitemap] = await Promise.all([
    import("/js/search.js"),
    fetch("/sitemap.json").then((r) => r.json()).catch(() => null),
  ]);
  if (sitemap) initSearch(document.querySelector("#rdl-main form"), document.getElementById("rdl-q-page"), document.getElementById("rdl-search-results"), sitemap);
}
