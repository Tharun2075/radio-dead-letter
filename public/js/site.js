// site.js: boot for the real pages. Marks the current page in the nav and runs search on /search/.
import { initChrome } from "/js/chrome.js";
initChrome().catch(() => {});
const page = document.body.dataset.page;
for (const a of document.querySelectorAll(".rdl-nav a, .rdl-sitenav a")) {
  if (a.getAttribute("href") === location.pathname) a.setAttribute("aria-current", "page");
}
const [{ initSearch, initLive }, sitemap] = await Promise.all([
  import("/js/search.js"),
  fetch("/sitemap.json").then((r) => r.json()).catch(() => null),
]);
const headQ = document.getElementById("rdl-q");
if (sitemap && headQ) {
  let live = document.getElementById("rdl-q-live");
  if (!live) {
    live = document.createElement("ul");
    live.id = "rdl-q-live"; live.className = "rdl-q-live"; live.hidden = true;
    live.setAttribute("aria-live", "polite");
    headQ.form.append(live);
  }
  headQ.setAttribute("aria-controls", "rdl-q-live");
  initLive(headQ, live, sitemap);
}
if (page === "search") {
  if (sitemap) initSearch(document.querySelector("#rdl-main form"), document.getElementById("rdl-q-page"), document.getElementById("rdl-search-results"), sitemap);
}
