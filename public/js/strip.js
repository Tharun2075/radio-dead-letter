// strip.js: compact dial strip above the guesses (shows on phones without scrolling).
// The needle leans toward the pointer or tap; the signal meter rises as the pointer nears
// the dead frequency (the centre). Static crackles only when sound is on. Reduced motion: still.
import { isOn, tick } from "/js/sound.js";
import { normalise, deadFrequency } from "/js/guess.js";

// One frequency per address, shared by the strip and the receiver (C9: they used to disagree).
export const rdlFreq = (path) => deadFrequency(normalise(path ?? location.pathname));
window.RDL = window.RDL || {};
window.RDL.rdlFreq = rdlFreq;

export function initStrip(strip, deadKhz, path) {
  if (!strip) return;
  const khz = strip.querySelector("#rdl-strip-khz");
  const mark = strip.querySelector(".rdl-strip-mark");
  const post = strip.querySelector("#rdl-postmark-line");
  deadKhz = rdlFreq(location.pathname);
  // On load the strip shows this address's dead frequency, like the heading; it follows the needle only once the listener turns the dial.
  const show = (k) => { if (khz) khz.textContent = `${k} kHz`; if (mark) mark.textContent = k; };
  show(deadKhz);
  document.addEventListener("rdl:tune", (e) => { if (!e.detail.silent) show(e.detail.khz); });
  if (post) post.textContent = `${path.length > 28 ? path.slice(0, 27) + "…" : path} · no such address`;
  strip.setAttribute("aria-label", `Returned to sender: ${path}. Dead air at ${deadKhz} kHz.`);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const bars = [...strip.querySelectorAll(".rdl-meter i")];
  let last = 0;
  const react = (x, y) => {
    const r = strip.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = x - cx;
    const reach = Math.max(r.width, 320);
    const near = Math.max(0, 1 - Math.hypot(dx, (y - cy) * 2) / reach);
    strip.style.setProperty("--rdl-lean", `${Math.max(-1, Math.min(1, dx / (r.width / 2))) * 18}deg`);
    const lit = Math.round(near * bars.length);
    bars.forEach((b, i) => b.classList.toggle("is-on", i < lit));
    const now = performance.now();
    if (isOn() && near > 0.55 && now - last > 90 + (1 - near) * 400) { last = now; tick(); }
  };
  document.addEventListener("pointermove", (e) => react(e.clientX, e.clientY), { passive: true });
  document.addEventListener("pointerdown", (e) => react(e.clientX, e.clientY), { passive: true });
}
