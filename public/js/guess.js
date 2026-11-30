// guess.js: turn a broken path into the pages the visitor most likely meant.
// Pure functions, no DOM, so node --test can load this file directly.

const EXT = /\.(html|htm|php|asp|aspx|jsp|cgi|txt|shtml)$/;
const STOP = new Set(["the", "a", "an", "of", "and", "to", "page", "pages", "www", "html"]);

export function normalise(raw) {
  let s = String(raw == null ? "" : raw);
  const cut = s.search(/[?#]/);
  if (cut >= 0) s = s.slice(0, cut);
  try { s = decodeURIComponent(s); } catch (e) { /* keep raw */ }
  s = s.toLowerCase();
  s = s.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  s = s.replace(EXT, "");
  s = s.replace(/(^|\/)index$/, "");
  s = s.replace(/[_+.\s]|%20/g, "-");
  s = s.replace(/-{2,}/g, "-");
  s = s.replace(/^[/-]+|[/-]+$/g, "");
  return s.slice(0, 200);
}

export function tokens(norm) {
  return String(norm).split(/[/-]/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
}

export function lev(a, b) {
  a = String(a).slice(0, 64);
  b = String(b).slice(0, 64);
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = new Array(b.length + 1);
  let cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[b.length];
}

export function sim(a, b) {
  const la = Math.min(String(a).length, 64);
  const lb = Math.min(String(b).length, 64);
  return 1 - lev(a, b) / Math.max(la, lb, 1);
}

const lastSeg = (s) => s.slice(s.lastIndexOf("/") + 1);

function prefixHit(norm, prefix) {
  const p = normalise(prefix);
  if (!p) return false;
  // "/logs/" means the whole segment; "/19" means any path starting with 19 (years)
  if (prefix.endsWith("/")) return norm === p || norm.startsWith(p + "/");
  return norm.startsWith(p);
}

// A guess is only "close" when its score clears CLOSE and every word the visitor typed
// is, on average, near some word of that page (scored per token), so far matches never wear a "close spelling" label.
export const CLOSE = 0.4;
const TOKEN_CLOSE = 0.6;

function scorePage(norm, page) {
  const slug = normalise(page.path);
  const aliases = (page.aliases || []).map(normalise);
  if (norm === slug || aliases.includes(norm)) return { score: 1, reason: "exact" };

  let best = sim(norm, slug);
  for (const a of aliases) best = Math.max(best, sim(norm, a));
  if (slug) best = Math.max(best, sim(lastSeg(norm), lastSeg(slug)));

  const mine = tokens(norm);
  let tokAvg = best;
  if (mine.length) {
    const theirs = new Set([
      ...tokens(slug),
      ...aliases.flatMap(tokens),
      ...(page.keywords || []).flatMap((k) => tokens(normalise(k))),
    ]);
    const list = [...theirs];
    let total = 0, wordTotal = 0, wordN = 0;
    for (const t of mine) {
      let b = 0;
      for (const k of list) { const v = sim(t, k); if (v > b) b = v; }
      total += b;
      // numbers (years, ids) say nothing about which page was meant, so only words count towards "close"
      if (!/^\d+$/.test(t)) { wordTotal += b; wordN++; }
    }
    const tokenSim = total / mine.length;
    tokAvg = wordN ? wordTotal / wordN : tokenSim;
    const uniq = new Set(mine);
    let inter = 0;
    for (const t of uniq) if (theirs.has(t)) inter++;
    // overlap measured against the visitor's own words, so a page with many keywords is not punished
    const jaccard = inter / uniq.size;
    const w = 0.6 * tokenSim + 0.4 * jaccard;
    if (w > best) best = w;
  }
  const score = Math.max(0, Math.min(1, best));
  if (score < CLOSE || tokAvg < TOKEN_CLOSE) return { score, reason: "far" };
  return { score, ...labelFor(norm, slug, aliases, page) };
}

// "close spelling" is only true when few letters differ: at most 2 edits on words of 4+ letters,
// or at most a quarter of the length on longer paths.
export function nearSpelling(a, b) {
  const d = lev(a, b);
  return (d <= 2 && Math.min(a.length, b.length) >= 4) || d <= 0.25 * Math.max(a.length, b.length);
}

// Say what actually matched: the page's own address spelled nearly right, then a word the visitor
// typed that the page really uses, then an old address spelled nearly right. Anything else is distant.
function labelFor(norm, slug, aliases, page) {
  if (slug && (nearSpelling(norm, slug) || nearSpelling(lastSeg(norm), lastSeg(slug)))) return { reason: "spelling" };
  // an old address of this page spelled nearly right: the page moved, so say where from
  const moved = (page.aliases || []).find((a) => nearSpelling(norm, normalise(a)));
  if (moved) return { reason: "moved", from: moved };
  const theirs = new Set([...tokens(slug), ...aliases.flatMap(tokens), ...(page.keywords || []).flatMap((k) => tokens(normalise(k)))]);
  // name the longest shared word: it says the most about why this page came up
  const word = norm.split(/[/-]/).filter((w) => !/^\d+$/.test(w) && tokens(w).some((t) => theirs.has(t)))
    .sort((a, b) => b.length - a.length)[0];
  if (word) return { reason: "words", word };
  return { reason: "far" };
}

export function guess(raw, sitemap, limit = 3) {
  const norm = normalise(raw);
  const pages = (sitemap && sitemap.pages) || [];
  const old = (sitemap && sitemap.oldRoutes) || [];
  const scored = pages.map((page) => {
    let r;
    if (norm === "" && normalise(page.path) === "") r = { score: 1, reason: "exact" };
    else if (norm !== "" && old.some((o) => o.to === page.id && prefixHit(norm, o.prefix))) r = { score: 0.95, reason: "old-route" };
    else r = norm === "" ? { score: 0, reason: "spelling" } : scorePage(norm, page);
    if (r.score < 1 && norm !== "" && old.some((o) => o.to === page.id && prefixHit(norm, o.prefix))) r = { score: 0.95, reason: "old-route" };
    const out = { id: page.id, path: page.path, score: Math.round(r.score * 1000) / 1000, reason: r.reason, order: page.order || 0 };
    if (r.word) out.word = r.word;
    if (r.from) out.from = r.from;
    return out;
  });
  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  const ranked = scored.slice(0, Math.min(limit, scored.length)).map(({ order, ...rest }) => rest);
  for (const r of ranked) if (r.score < CLOSE && r.reason !== "exact" && r.reason !== "old-route") { r.reason = "far"; delete r.word; delete r.from; }
  ranked.weak = !ranked.length || ranked[0].reason === "far";
  return ranked;
}

// What the visitor sees: every real match, and at most one distant guess, so far pages never pad the list.
export function shown(ranked) {
  const firstFar = ranked.findIndex((r) => r.reason === "far");
  return ranked.filter((r, i) => r.reason !== "far" || i === firstFar);
}

export function fnv1a(str) {
  let h = 0x811c9dc5;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function deadFrequency(norm) {
  return (400 + (fnv1a(norm) % 100) / 10).toFixed(1);
}

// The fragment follows the dial: each tenth of a kHz carries its own slot, so the frequency you see and the words you hear belong together.
export function fragmentIndex(norm) {
  return Math.round(Number(deadFrequency(norm)) * 10) % 12;
}

const clampPos = (p) => Math.max(6, Math.min(94, p));
const free = (p, taken) => taken.every((q) => Math.abs(q - p) >= 4);

export function dialLayout(ranked, all) {
  const out = [];
  const taken = [];
  ranked.forEach((r, i) => {
    const off = Math.round(3 + (1 - r.score) * 30) + 4 * i;
    let side = i % 2 === 0 ? 1 : -1;
    let pos = clampPos(50 + side * off);
    let guard = 0;
    while (!free(pos, taken) && guard++ < 40) {
      const next = clampPos(pos + side * 4);
      if (next === pos) { side = -side; pos = clampPos(50 + side * off); } else pos = next;
    }
    taken.push(pos);
    out.push({ id: r.id, pos });
  });
  // the rest go to the far ends, always farther from the dead frequency than the best guess
  const d0 = out.length ? Math.abs(out[0].pos - 50) : 0;
  const slots = [];
  for (let k = 0; k <= 44; k++) slots.push(6 + k, 94 - k);
  const rest = [...(all || [])].filter((p) => !ranked.some((r) => r.id === p.id))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const p of rest) {
    let pos = slots.find((s) => (s <= 20 || s >= 80) && Math.abs(s - 50) > d0 && free(s, taken));
    if (pos === undefined) pos = slots.find((s) => Math.abs(s - 50) > d0 && free(s, taken));
    if (pos === undefined) pos = slots.find((s) => Math.abs(s - 50) > d0) ?? 6;
    taken.push(pos);
    out.push({ id: p.id, pos });
  }
  return out;
}

// When nothing is close, help in this order: search the band for the typed words (pre-filled),
// then the newest archive pages, then the other main pages, and Home last.
const FILLER = new Set([...STOP, "is", "are", "was", "were", "be", "in", "on", "at", "for", "with", "my", "your", "it", "this", "that", "or", "by"]);

export function searchWords(raw) {
  return normalise(raw).split(/[/-]/)
    .filter((w) => w && !FILLER.has(w) && !/^\d+$/.test(w) && w.length <= 30)
    .filter((w, i, all) => all.indexOf(w) === i)
    .slice(0, 5)
    .join(" ");
}

export function noMatchHelp(raw, sitemap) {
  const pages = (sitemap && sitemap.pages) || [];
  const words = searchWords(raw);
  const out = [];
  if (words) out.push({ kind: "scan", href: "/search/?q=" + encodeURIComponent(words).replace(/%20/g, "+"), words });
  const home = pages.find((p) => p.path === "/");
  const searchPage = pages.find((p) => p.id === "search");
  const newest = pages.filter((p) => p.path.startsWith("/archive/"))
    .sort((a, b) => (b.order || 0) - (a.order || 0)).slice(0, 2);
  for (const p of newest) out.push({ kind: "newest", id: p.id, href: p.path });
  for (const p of [...pages].sort((a, b) => (a.order || 0) - (b.order || 0))) {
    if (p === home || newest.includes(p) || (words && p === searchPage)) continue;
    out.push({ kind: "page", id: p.id, href: p.path });
  }
  if (home) out.push({ kind: "home", id: home.id, href: home.path });
  return out;
}
