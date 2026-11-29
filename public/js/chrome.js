// chrome.js: top bar wiring shared by every page: language buttons, sound button, offline cache.
export async function initChrome() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  const i18n = await import("/js/i18n.js");
  const lang = document.getElementById("rdl-lang");
  if (lang) {
    lang.hidden = false;
    lang.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-lang]");
      if (b) i18n.setLang(b.dataset.lang);
    });
  }
  // C9 M3: the "Band ▾" fold is open on wide screens (CSS hides its summary), folded on phones.
  // Browsers without ::details-content need the open attribute to show the content.
  const tune = document.getElementById("rdl-tune");
  if (tune && window.matchMedia) {
    const wide = window.matchMedia("(min-width: 521px)");
    const sync = () => { tune.open = wide.matches; };
    sync();
    wide.addEventListener("change", sync);
  }
  // C9 M3: footer links in station voice; the plain words stay in the visible text, so the name matches.
  const footLinks = [["a[href$='/radio-dead-letter']", "foot.source"], ["a[href$='/LICENSE']", "foot.licence"], ["a[href='/about/']", "foot.room"]];
  const relabelFoot = () => {
    for (const [sel, key] of footLinks) {
      const a = document.querySelector(`#rdl-footer ${sel}`);
      if (a) { a.textContent = i18n.t(key); a.removeAttribute("aria-label"); }
    }
  };
  relabelFoot();
  document.addEventListener("rdl:lang", relabelFoot);
  // Real pages: the title, h1 and first paragraph follow the chosen language; the rest stays English and says so.
  const swapped = document.querySelectorAll("[data-rdl-swap]");
  if (swapped.length) {
    const main = document.getElementById("rdl-main");
    const page = document.body.dataset.page;
    const relang = () => {
      const lg = i18n.getLang();
      for (const el of swapped) el.lang = lg;
      if (main) { if (lg === "en") main.removeAttribute("lang"); else main.lang = "en"; }
      for (const el of document.querySelectorAll(".rdl-rest-en")) el.hidden = lg === "en";
      if (page) document.title = `${i18n.t("title_" + page)} · Radio Dead Letter`;
    };
    document.addEventListener("rdl:lang", relang);
    i18n.applyI18n(document);
    relang();
  }
  i18n.applyI18n(document);
  const btn = document.getElementById("rdl-sound");
  if (btn) {
    try {
      const sound = await import("/js/sound.js");
      sound.initSound(btn, { on: i18n.t("sound_on"), off: i18n.t("sound_off") });
      btn.hidden = false;
      document.addEventListener("rdl:lang", () => sound.setLabels(i18n.t("sound_on"), i18n.t("sound_off")));
    } catch (e) { /* no sound layer: button stays hidden */ }
  }
  return i18n;
}
