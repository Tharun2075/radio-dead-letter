// /api/notes: "messages of the lost". GET latest 12 {t, at}; POST {t}. Text and time only, 90-day expiry.
const TTL = 7776000;
const BAD = [/https?:/i, /www\./i, /\.com\b/i, /@/, /(\d[\s-]?){7,}/];
const WORDS = /\b(fuck|shit|cunt|bitch|nigg|fag|rape|kill yourself|porn|casino|viagra|crypto)/i;
const recent = new Map(); // ip hash -> last post ms; isolate memory only, never stored

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

// The newest 12 notes also live under one key, so a read costs one get, not a list (lists have a small free daily quota).
const LATEST = "latest";
const fresh = (arr) => (Array.isArray(arr) ? arr : []).filter((n) => n && n.t && Date.parse(n.at) > Date.now() - TTL * 1000).slice(0, 12);

export async function onRequestGet({ env }) {
  if (!env.NOTES) return json({ error: "storage unavailable" }, 503);
  try {
    const cached = await env.NOTES.get(LATEST, "json");
    if (cached) return json({ notes: fresh(cached) });
    const { keys } = await env.NOTES.list({ prefix: "n:" });
    const latest = keys.map((k) => k.name).sort().reverse().slice(0, 12);
    const notes = fresh((await Promise.all(latest.map((k) => env.NOTES.get(k, "json")))).filter(Boolean));
    await env.NOTES.put(LATEST, JSON.stringify(notes), { expirationTtl: TTL });
    return json({ notes });
  } catch (e) {
    // Storage quota or outage: the page works without forwarded letters.
    return json({ notes: [] });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.NOTES) return json({ error: "storage unavailable" }, 503);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  // eslint-disable-next-line no-control-regex -- stripping control characters is the point
  const text = String((body && body.t) || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  if (text.length < 3 || text.length > 140) return json({ error: "3 to 140 characters" }, 400);
  if (BAD.some((r) => r.test(text))) return json({ error: "no links, phone numbers or emails" }, 400);
  if (WORDS.test(text)) return json({ error: "please keep it kind" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rdl:" + ip));
  const h = [...new Uint8Array(digest).slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  if (now - (recent.get(h) || 0) < 30000) return json({ error: "one message every 30 seconds" }, 429);
  recent.set(h, now);
  if (recent.size > 5000) recent.clear();
  const at = new Date(now).toISOString();
  const key = `n:${at}:${crypto.randomUUID().slice(0, 8)}`;
  await env.NOTES.put(key, JSON.stringify({ t: text, at }), { expirationTtl: TTL });
  try {
    const prev = (await env.NOTES.get(LATEST, "json")) || [];
    await env.NOTES.put(LATEST, JSON.stringify(fresh([{ t: text, at }, ...prev])), { expirationTtl: TTL });
  } catch (e) { /* the note itself is stored; the index catches up on the next read */ }
  return json({ ok: true, note: { t: text, at } }, 201);
}
