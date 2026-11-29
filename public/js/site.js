// site.js: boot for the real pages. Marks the current page in the nav and runs search on /search/.
const page = document.body.dataset.page;
for (const a of document.querySelectorAll(".rdl-nav a")) {
  if (a.getAttribute("href") === location.pathname) a.setAttribute("aria-current", "page");
}
if (page === "search") {
  const [{ initSearch }, sitemap] = await Promise.all([
    import("/js/search.js"),
    fetch("/sitemap.json").then((r) => r.json()).catch(() => null),
  ]);
  if (sitemap) initSearch(document.querySelector("#rdl-main form"), document.getElementById("rdl-page-q"), document.getElementById("rdl-search-results"), sitemap);
}
