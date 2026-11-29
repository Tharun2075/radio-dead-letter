// _middleware.js: no-JS guesses. For a 404 HTML response only, write the typed path and the
// top 3 guessed pages into the page on the server, so visitors without JavaScript still get the
// typo match. Status stays 404. Real pages (200), the API and any error fall through untouched.
import { guess, noMatchHelp, normalise, deadFrequency } from "../public/js/guess.js";

// Same value the browser shows (strip.js rdlFreq): every wrong address has its own dead frequency.
export const serverFreq = (pathname) => deadFrequency(normalise(pathname));

const WHY = { exact: "same page, new address", "old-route": "old address", spelling: "close spelling", words: "same word: {word}", far: "distant guess" };

const NONE = "No close match. These are the main pages of the station, not guesses:";
const NOMATCH = { scan: "(search, already filled in)", newest: "(newest on air)", page: "(main page)", home: "(back to the start)" };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

export async function onRequest(context) {
  const res = await context.next();
  try {
    const { request, env } = context;
    if (res.status === 200 && request.method === "GET") return prefillSearch(request, res);
    if (res.status !== 404 || (request.method !== "GET" && request.method !== "HEAD")) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
    const url = new URL(request.url);
    const smRes = await env.ASSETS.fetch(new URL("/sitemap.json", url.origin));
    if (!smRes.ok) return res;
    const sitemap = await smRes.json();
    const ranked = guess(url.pathname + url.search, sitemap);
    // Nothing close: say so, then offer a pre-filled search, the newest pages, the rest, and Home last.
    const weak = ranked.weak;
    const title = (id) => (sitemap.pages.find((p) => p.id === id) || {}).title || "";
    const items = weak
      ? noMatchHelp(url.pathname, sitemap).map((h) => {
          const label = h.kind === "scan" ? `Scan the band for “${esc(h.words)}”` : esc(title(h.id));
          return `<li class="nomatch-${h.kind}"><a href="${esc(h.href)}">${label}</a><span class="rdl-why"> ${esc(NOMATCH[h.kind])}</span></li>`;
        }).join("")
      : ranked.map((r) => {
          const page = sitemap.pages.find((p) => p.id === r.id);
          if (!page) return "";
          const why = (WHY[r.reason] || r.reason || "").replace("{word}", r.word || "");
          return `<li><a href="${esc(page.path)}">${esc(page.title)}</a><span class="rdl-why">${why ? ` (${esc(why)})` : ""}</span></li>`;
        }).join("");
    if (!items) return res;
    const typed = decodeSafe(url.pathname).slice(0, 200);
    const khz = serverFreq(url.pathname);
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    headers.delete("etag");
    headers.set("cache-control", "no-cache");
    const out = new HTMLRewriter()
      .on("#rdl-guesses-h", { element(el) { if (weak) { el.setInnerContent(NONE); el.setAttribute("data-i18n", "guesses_none"); } } })
      .on("title", { element(el) { el.setInnerContent(`Dead frequency ${khz} kHz · Radio Dead Letter`); } })
      .on("#rdl-path", { element(el) { el.setInnerContent(typed); } })
      .on("#rdl-h1-text", { element(el) { el.setInnerContent(`Dead air on ${khz} kHz: the page at this address was not found.`); } })
      .on("#rdl-strip-mark", { element(el) { el.setInnerContent(khz); } })
      .on("#rdl-strip-khz", { element(el) { el.setInnerContent(`${khz} kHz`); } })
      .on("#rdl-guesses", { element(el) { el.setInnerContent(items, { html: true }); el.setAttribute("data-ssr", "1"); } })
      .transform(new Response(res.body, { status: 404, statusText: "Not Found", headers }));
    return out;
  } catch (e) {
    return res;
  }
}

// /search/?q=words without JS: put the words into the page's search box (the JS search does the same).
function prefillSearch(request, res) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").slice(0, 200);
  if (url.pathname !== "/search/" || !q || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  const headers = new Headers(res.headers);
  headers.delete("content-length");
  headers.delete("etag");
  return new HTMLRewriter()
    .on("#rdl-q-page", { element(el) { el.setAttribute("value", q); } })
    .transform(new Response(res.body, { status: 200, headers }));
}
