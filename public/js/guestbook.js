// guestbook.js: "messages of the lost". Notes go to /api/notes (KV, 90 days); if that fails they stay on this device.
import { t } from "/js/i18n.js";

const LOCAL_KEY = "rdl.notes.local";
const SEEDS = [
  { t: "Looking for the bakery on Canal Street. The bell over the door.", at: "1999-03-12T23:40:00Z" },
  { t: "To whoever read my grandmother's letter in 1996: thank you.", at: "1998-11-02T01:15:00Z" },
  { t: "The school moved. The tree is still there.", at: "1997-06-21T02:05:00Z" },
];
const BAD = [/https?:/i, /www\./i, /\.com\b/i, /@/, /(\d[\s-]?){7,}/];

export function check(text) {
  const s = String(text || "").trim();
  if (s.length < 3 || s.length > 140) return "3 to 140 characters";
  if (BAD.some((r) => r.test(s))) return "no links, phone numbers or emails";
  return "";
}

export async function initGuestbook(section) {
  if (!section) return;
  let local = false;
  const h2 = el("h2", { id: "rdl-guestbook-title" });
  const list = el("ul", { id: "rdl-notes", className: "rdl-notes" });
  const form = el("form", { id: "rdl-note-form", className: "rdl-note-form" });
  const label = el("label", { htmlFor: "rdl-note-text" });
  const input = el("input", { id: "rdl-note-text", name: "t", type: "text", maxLength: 140, minLength: 3, required: true, autocomplete: "off" });
  const btn = el("button", { type: "submit", className: "rdl-btn" });
  const status = el("p", { id: "rdl-note-status", role: "status" });
  form.append(label, input, btn);
  section.setAttribute("aria-labelledby", "rdl-guestbook-title");
  section.replaceChildren(h2, list, form, status);
  section.hidden = false;

  let notes = [];
  const render = () => {
    h2.textContent = t("guestbook_title");
    label.textContent = t("note_label");
    btn.textContent = t("note_submit");
    const rows = [...notes, ...SEEDS.map((n) => ({ ...n, seed: true }))];
    list.replaceChildren(...rows.map((n) => {
      const li = el("li");
      const q = el("q");
      q.textContent = n.t;
      li.append(q);
      if (n.seed) { const s = el("span", { className: "rdl-why" }); s.textContent = " " + t("note_seed"); li.append(s); }
      return li;
    }));
  };
  document.addEventListener("rdl:lang", render);

  try {
    const r = await fetch("/api/notes", { headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(String(r.status));
    notes = (await r.json()).notes || [];
  } catch (e) {
    local = true;
    notes = readLocal();
  }
  render();
  if (local) status.textContent = t("note_local");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    const why = check(text);
    if (why) { status.textContent = t("note_refused", { reason: why }); return; }
    const note = { t: text, at: new Date().toISOString() };
    if (!local) {
      try {
        const r = await fetch("/api/notes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: text }) });
        const body = await r.json().catch(() => ({}));
        if (r.ok) { notes = [note, ...notes].slice(0, 12); input.value = ""; render(); status.textContent = t("note_saved"); return; }
        if (r.status === 400 || r.status === 429) { status.textContent = t("note_refused", { reason: body.error || "try again later" }); return; }
      } catch (err) { /* network gone: fall through to local */ }
      local = true;
    }
    const mine = [note, ...readLocal()].slice(0, 12);
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(mine)); } catch (err) { /* ignore */ }
    notes = mine; input.value = ""; render(); status.textContent = t("note_local");
  });
}

function readLocal() {
  try { const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]"); return Array.isArray(v) ? v.slice(0, 12) : []; } catch (e) { return []; }
}

function el(tag, props = {}) {
  return Object.assign(document.createElement(tag), props);
}
