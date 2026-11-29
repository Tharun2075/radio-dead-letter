// receiver.js: the dial, owned by P2. Stub keeps the shared signature.
export function initReceiver({ path, norm, ranked, layout, sitemap, deadKhz, fragment } = {}) {
  const el = document.getElementById("rdl-receiver");
  if (!el) return;
  const khz = document.createElement("p");
  khz.id = "rdl-khz";
  khz.className = "rdl-muted";
  khz.textContent = `Your address lands on ${deadKhz} kHz. Nothing broadcasts there.`;
  el.replaceChildren(khz);
  el.hidden = false;
}
