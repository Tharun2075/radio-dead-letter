// i18n.js: languages, owned by P4. Stub: English only, shared exports in place.
export const STRINGS = { en: {} , hi: {}, te: {} };
export const FRAGMENTS = { en: [], hi: [], te: [] };
export const SECRET_FRAGMENT = { en: "" , hi: "", te: "" };
export function getLang() {
  try { return localStorage.getItem("rdl.lang") || "en"; } catch (e) { return "en"; }
}
export function setLang(code) {
  try { localStorage.setItem("rdl.lang", code); } catch (e) {}
  document.dispatchEvent(new CustomEvent("rdl:lang", { detail: { lang: code } }));
}
export function t(key, vars = {}) {
  const s = (STRINGS[getLang()] || {})[key] ?? (STRINGS.en || {})[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
export function applyI18n(root = document) { /* P4 fills this in */ }
