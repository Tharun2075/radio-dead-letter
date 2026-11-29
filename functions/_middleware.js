// _middleware.js: no-JS guesses. For a 404 HTML response only, write the typed path and the
// top 3 guessed pages into the page on the server, so visitors without JavaScript still get the
// typo match. Status stays 404. Real pages (200), the API and any error fall through untouched.
import { guess } from "../public/js/guess.js";

const WHY = { exact: "same page, new address", "old-route": "old address", spelling: "close spelling", words: "matching words", far: "distant guess" };

const NONE = "No close match. These are the main pages of the station, not guesses:";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

export async function onRequest(context) {
  const res = await context.next();
  try {
    const { request, env } = context;
    if (res.status !== 404 || (request.method !== "GET" && request.method !== "HEAD")) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
    const url = new URL(request.url);
    const smRes = await env.ASSETS.fetch(new URL("/sitemap.json", url.origin));
    if (!smRes.ok) return res;
    const sitemap = await smRes.json();
    let ranked = guess(url.pathname + url.search, sitemap);
    // Nothing close: say so, and list the main pages without pretending they are guesses.
    const weak = ranked.weak;
    if (weak) ranked = sitemap.pages.map((p) => ({ id: p.id, reason: "" }));
    const items = ranked.map((r) => {
      const page = sitemap.pages.find((p) => p.id === r.id);
      if (!page) return "";
      const why = WHY[r.reason] || r.reason || "";
      return `<li><a href="${esc(page.path)}">${esc(page.title)}</a><span class="rdl-why">${why ? ` (${esc(why)})` : ""}</span></li>`;
    }).join("");
    if (!items) return res;
    const typed = decodeSafe(url.pathname).slice(0, 200);
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    headers.delete("etag");
    headers.set("cache-control", "no-cache");
    const out = new HTMLRewriter()
      .on("#rdl-guesses-h", { element(el) { if (weak) { el.setInnerContent(NONE); el.setAttribute("data-i18n", "guesses_none"); } } })
      .on("#rdl-path", { element(el) { el.setInnerContent(typed); } })
      .on("#rdl-guesses", { element(el) { el.setInnerContent(items, { html: true }); el.setAttribute("data-ssr", "1"); } })
      .transform(new Response(res.body, { status: 404, statusText: "Not Found", headers }));
    return out;
  } catch (e) {
    return res;
  }
}
