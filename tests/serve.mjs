// serve.mjs: local stand-in for Cloudflare Pages (Node built-ins only). Serves public/, answers
// unknown paths with 404.html + status 404, fakes /api/notes, and runs functions/_middleware.js.
// Usage: node tests/serve.mjs [port]   (port 0 = any free port). Also exports startServer().
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, extname, normalize } from "node:path";

const ROOT = fileURLToPath(new URL("../public/", import.meta.url));
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".vtt": "text/vtt" };

// Minimal HTMLRewriter (Cloudflare global, absent in Node): id selectors, setInnerContent, setAttribute.
class MiniRewriter {
  constructor() { this.h = []; }
  on(sel, handler) { this.h.push([sel, handler]); return this; }
  transform(res) {
    const self = this;
    const p = res.text().then((html) => {
      for (const [sel, handler] of self.h) {
        const id = sel.startsWith("#") ? sel.slice(1) : null;
        if (!id) continue;
        const re = new RegExp(`<([a-zA-Z0-9]+)([^>]*\\bid="${id}"[^>]*)>([\\s\\S]*?)</\\1>`);
        html = html.replace(re, (m, tag, attrs, inner) => {
          const el = { _inner: inner, _attrs: attrs,
            setInnerContent(c, o) { this._inner = o && o.html ? c : String(c).replace(/[&<>]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x])); },
            setAttribute(k, v) { this._attrs += ` ${k}="${String(v).replace(/"/g, "&quot;")}"`; } };
          handler.element && handler.element(el);
          return `<${tag}${el._attrs}>${el._inner}</${tag}>`;
        });
      }
      return html;
    });
    return new Response(new ReadableStream({ async start(c) { c.enqueue(new TextEncoder().encode(await p)); c.close(); } }), { status: res.status, statusText: res.statusText, headers: res.headers });
  }
}
if (typeof globalThis.HTMLRewriter === "undefined") globalThis.HTMLRewriter = MiniRewriter;

async function findFile(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  const full = normalize(join(ROOT, p));
  if (full !== ROOT.slice(0, -1) && !full.startsWith(ROOT)) return null;
  try {
    const s = await stat(full);
    if (s.isFile()) return full;
    if (s.isDirectory()) { const i = join(full, "index.html"); if ((await stat(i)).isFile()) return i; }
  } catch { /* ignore */ }
  return null;
}

async function staticResponse(url, method) {
  const f = await findFile(url.pathname);
  if (f) return new Response(method === "HEAD" ? null : await readFile(f), { status: 200, headers: { "content-type": MIME[extname(f)] || "application/octet-stream" } });
  return new Response(method === "HEAD" ? null : await readFile(join(ROOT, "404.html")), { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function startServer(port = 0) {
  let onRequest = null;
  try { ({ onRequest } = await import(pathToFileURL(join(ROOT, "../functions/_middleware.js")).href)); } catch (e) { console.error("serve: no middleware:", e.message); }
  const server = http.createServer(async (req, res) => {
    try {
      const origin = `http://${req.headers.host || "127.0.0.1"}`;
      const url = new URL(req.url, origin);
      if (url.pathname === "/api/notes") {
        if (req.method === "POST") { for await (const _ of req); res.writeHead(201, { "content-type": "application/json" }); return res.end('{"ok":true}'); }
        if (req.method === "GET") { res.writeHead(200, { "content-type": "application/json" }); return res.end('{"notes":[]}'); }
        res.writeHead(405); return res.end();
      }
      const next = () => staticResponse(url, req.method);
      let out;
      if (onRequest && (req.method === "GET" || req.method === "HEAD")) {
        const env = { ASSETS: { fetch: async (u) => { const uu = new URL(u instanceof Request ? u.url : String(u)); return staticResponse(uu, "GET"); } } };
        out = await onRequest({ request: new Request(url, { method: req.method }), next, env, params: {}, data: {}, waitUntil() {} });
      } else out = await next();
      const headers = {}; out.headers.forEach((v, k) => { headers[k] = v; });
      const body = Buffer.from(await out.arrayBuffer());
      headers["content-length"] = body.length;
      res.writeHead(out.status, headers); res.end(req.method === "HEAD" ? undefined : body);
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  return { server, port: server.address().port, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = await startServer(Number(process.argv[2] || 8417));
  console.log(`serving public/ at http://127.0.0.1:${s.port}`);
}
