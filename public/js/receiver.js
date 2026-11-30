import { t, FRAGMENTS, SECRET_FRAGMENT, getLang } from '/js/i18n.js';
import { setStatic, lockTone, tick, morse, isOn } from '/js/sound.js';
import { check as checkNote } from '/js/guestbook.js';

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value, rawString = false) {
  try {
    window.localStorage.setItem(key, rawString ? String(value) : JSON.stringify(value));
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

// Last segment of the typed address, exactly as typed (case kept), for Nila to quote.
// Capped at 24 characters with an ellipsis; empty or symbols-only segments return '' (caller uses a fallback word).
// Shown through textContent only, so it is never parsed as HTML.
export function pathWord(p) {
  let raw = String(p || '').split(/[?#]/)[0];
  try { raw = decodeURIComponent(raw); } catch { /* keep raw */ }
  const seg = raw.split('/').filter(Boolean).pop() || '';
  if (!/[\p{L}\p{N}]/u.test(seg)) return '';
  const chars = [...seg];
  return chars.length > 24 ? `${chars.slice(0, 23).join('')}…` : seg;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function reducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function el(tag, attrs = {}, text = null) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') {
      node.className = v;
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  if (text !== null && text !== undefined) {
    node.textContent = String(text);
  }
  return node;
}

export function initReceiver({ path, ranked, layout, sitemap, deadKhz, fragment }) {
  const section = document.getElementById('rdl-receiver');
  if (!section) return;

  const baseKhz = Number((window.RDL && window.RDL.rdlFreq) ? window.RDL.rdlFreq(location.pathname) : deadKhz) || 404.0;
  // kHz per dial step. Wide enough that the far left end always sits below 400.0 (the secret).
  const khzStep = Math.max(0.1, (baseKhz - 399.5) / 50);
  const pageById = new Map();
  if (sitemap && Array.isArray(sitemap.pages)) {
    for (const p of sitemap.pages) {
      pageById.set(p.id, p);
    }
  }

  const rankById = new Map();
  if (Array.isArray(ranked)) {
    ranked.forEach((item, idx) => {
      if (item && item.id) rankById.set(item.id, idx);
    });
  }

  const stations = (Array.isArray(layout) ? layout : [])
    .map((entry, idx) => {
      const page = pageById.get(entry.id) || { id: entry.id, path: '/' };
      const rank = rankById.has(entry.id) ? rankById.get(entry.id) : rankById.size + idx;
      return {
        id: entry.id,
        pos: clamp(Math.round(Number(entry.pos)), 0, 100),
        path: page.path || '/',
        rank
      };
    })
    .sort((a, b) => a.pos - b.pos);

  const rank0 = (Array.isArray(ranked) && ranked[0])
    ? stations.find((s) => s.id === ranked[0].id) || stations[0]
    : stations.find((s) => s.rank === 0) || stations[0];

  // The last broadcast moves forward across visits and addresses. The path seeds the first choice;
  // a fragment already heard (a return, or another wrong address) is skipped for the next unheard one,
  // so no fragment repeats until all 12 are heard. After that the band simply keeps turning.
  const seedIdx = clamp(Number.isInteger(fragment) ? fragment : 0, 0, 11);
  const storedFrags = readStorage('rdl.fragments', []);
  const heardBefore = Array.isArray(storedFrags)
    ? storedFrags.filter((n) => Number.isInteger(n) && n >= 0 && n <= 11)
    : [];
  const prevIdx = heardBefore.length ? heardBefore[heardBefore.length - 1] : null;
  let fragIdx = seedIdx;
  if (heardBefore.length >= 12) {
    fragIdx = (prevIdx + 1) % 12;
  } else {
    for (let k = 0; k < 12; k++) {
      const cand = (seedIdx + k) % 12;
      if (!heardBefore.includes(cand)) { fragIdx = cand; break; }
    }
  }
  const fragList = [...heardBefore.filter((n) => n !== fragIdx), fragIdx];
  writeStorage('rdl.fragments', fragList);
  const heardCount = fragList.length;
  const secretKept = String(readStorage('rdl.secret', '')) === '1';

  // Persist visits & capture previous lost frequencies
  const prevVisitsRaw = readStorage('rdl.visits', null);
  const prevCount = prevVisitsRaw && typeof prevVisitsRaw.n === 'number' ? prevVisitsRaw.n : 0;
  const prevFreqs = prevVisitsRaw && Array.isArray(prevVisitsRaw.freqs) ? prevVisitsRaw.freqs.slice() : [];
  const visitCount = prevCount + 1;
  const nextFreqs = [String(deadKhz), ...prevFreqs.filter((f) => f !== String(deadKhz))].slice(0, 5);
  writeStorage('rdl.visits', { n: visitCount, freqs: nextFreqs });

  // State
  let currentPos = 50;
  let lastLockedId = null;
  let secretOpened = false;
  let secretTimer = null;
  let typingTimer = null;
  let glideRaf = null;
  let isTyping = false;

  // Clear and build receiver DOM
  section.textContent = '';

  const headerRow = el('div', { className: 'rdl-receiver-head' });
  const titleEl = el('h2', { id: 'rdl-receiver-title', className: 'rdl-receiver-title' }, t('station'));
  const recLamp = el('span', { className: 'rdl-rec', 'aria-hidden': 'true' });
  const recDot = el('span', { className: 'rdl-rec-dot' });
  const recText = el('span', { className: 'rdl-rec-text' }, t('rec'));
  recLamp.append(recDot, recText);
  // Desk lamp: warms as the needle nears a station, full when a broadcast is recovered, dark once signed off.
  const deskLamp = el('span', { className: 'rdl-lamp', 'aria-hidden': 'true' });
  deskLamp.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path class="rdl-lamp-arm" d="M5 22h10M10 22l-2-8 7-6" fill="none" stroke-width="1.6" stroke-linecap="round"/><path class="rdl-lamp-shade" d="M13 4l8 4-4 4z"/><circle class="rdl-lamp-bulb" cx="17.5" cy="12" r="2"/></svg>';
  const fragCount = el('span', { id: 'rdl-frag-count', className: 'rdl-frag-count' });
  headerRow.append(titleEl, fragCount, deskLamp, recLamp);

  // Tuning scale assembly
  const dialWrap = el('div', { className: 'rdl-dial-wrap' });
  const scale = el('div', { className: 'rdl-scale', 'aria-hidden': 'true' });
  const staticOverlay = el('div', { className: 'rdl-scale-static' });
  const wornPatch = el('div', { className: 'rdl-worn-patch' });
  const wornLabel = el('span', { className: 'rdl-worn-label' }, t('worn_label', { khz: deadKhz, path }));
  // The hint is a real button: click, tap, Enter or Space opens the secret without dragging.
  const hintSpan = el('button', { type: 'button', id: 'rdl-hint', className: 'rdl-hint' }, t('hint'));

  scale.append(staticOverlay, wornPatch, wornLabel);
  // One worn scratch on the scale per collected fragment; it stays across visits.
  fragList.forEach((n) => {
    const mark = el('span', { className: 'rdl-frag-mark' });
    mark.style.left = `${4 + n * 8.4}%`;
    scale.appendChild(mark);
  });

  // Frequency ticks every 0.5 kHz, numbered every 1.0 kHz from deadKhz - 5 to deadKhz + 5
  for (let p = 0; p <= 100; p += 5) {
    const isMajor = p % 10 === 0;
    const tickEl = el('span', {
      className: isMajor
        ? (p % 20 === 10 ? 'rdl-scale-tick rdl-scale-tick--major rdl-scale-tick--odd' : 'rdl-scale-tick rdl-scale-tick--major')
        : 'rdl-scale-tick'
    });
    tickEl.style.left = `${p}%`;
    if (isMajor) {
      const freqVal = (baseKhz + (p - 50) * khzStep).toFixed(1);
      const numEl = el('span', { className: 'rdl-scale-num' }, freqVal);
      tickEl.appendChild(numEl);
    }
    scale.appendChild(tickEl);
  }

  // Ghost ticks for visits >= 3
  const ghostItems = [];
  const outsideFreqs = [];
  if (visitCount >= 3 && prevFreqs.length > 0) {
    const seenGhost = new Set();
    for (const fStr of prevFreqs) {
      if (fStr === String(deadKhz) || seenGhost.has(fStr)) continue;
      seenGhost.add(fStr);
      const fNum = Number(fStr);
      if (!Number.isFinite(fNum)) continue;
      const diff = fNum - baseKhz;
      if (Math.abs(diff) <= 50 * khzStep) {
        const gPos = clamp(Math.round(50 + diff / khzStep), 0, 100);
        if (seenGhost.has('pos' + gPos)) continue;
        seenGhost.add('pos' + gPos);
        const ghostEl = el('span', { className: 'rdl-ghost-tick' });
        ghostEl.style.left = `${gPos}%`;
        scale.appendChild(ghostEl);
        // One label for all ghost ticks, on the first one only (no repeated text).
        if (!ghostItems.length) {
          const ghostLbl = el('span', { className: 'rdl-ghost-label' }, t('visits_ghost'));
          ghostEl.appendChild(ghostLbl);
          ghostItems.push({ el: ghostEl, label: ghostLbl });
        }
      } else {
        outsideFreqs.push(fStr);
      }
    }
  }

  // Station markers
  const markerMap = new Map();
  stations.forEach((st) => {
    const isBright = st.rank <= 2;
    const marker = el('span', {
      className: ['rdl-station-mark', isBright ? 'rdl-station-mark--bright' : ''].filter(Boolean).join(' ')
    });
    marker.style.left = `${st.pos}%`;
    const dot = el('span', { className: 'rdl-station-pip' });
    const lbl = el('span', { className: 'rdl-station-name' }, t('title_' + st.id));
    marker.append(dot, lbl);
    scale.appendChild(marker);
    markerMap.set(st.id, { marker, lbl, station: st });
  });

  // C9: dial labels sit in 3 lanes, placed by measured width so no two ever touch.
  // A label that fits no lane in full uses its short form (whole words only, never cut mid-word);
  // if even that fits nowhere it hides, and the readout still names the station when tuned.
  // "You were lost here before" gets a 4th lane of its own. Full name stays in the title.
  const LANE_GAP = 8;
  const shortTitle = (id) => {
    const key = 'short_' + id;
    const v = t(key);
    return v !== key ? v : t('title_' + id).split(/[\s,]+/)[0];
  };
  function layoutLabels() {
    const W = scale.clientWidth;
    if (!W) return;
    const lanes = [[], [], []];
    const fits = (lane, a, b) => lanes[lane].every(([l, r]) => b + LANE_GAP <= l || a - LANE_GAP >= r);
    const byRank = [...markerMap.entries()].sort((a, b) => a[1].station.rank - b[1].station.rank);
    for (const [id, { marker, lbl, station }] of byRank) {
      const full = t('title_' + id);
      lbl.title = full;
      lbl.className = 'rdl-station-name';
      lbl.style.transform = '';
      const x = station.pos / 100 * W;
      let placed = false;
      for (const text of [...new Set([full, shortTitle(id)])]) {
        lbl.textContent = text;
        const w = lbl.getBoundingClientRect().width;
        const left = clamp(x - w / 2, 2, Math.max(2, W - 2 - w));
        const lane = [0, 1, 2].find((l) => fits(l, left, left + w));
        if (lane === undefined) continue;
        lanes[lane].push([left, left + w]);
        lbl.classList.add('dial-lane-' + lane);
        lbl.style.transform = `translateX(${(left - (x - w / 2)).toFixed(1)}px)`;
        placed = true;
        break;
      }
      // No lane fits: the label hides, so the marker carries the full name on hover.
      marker.title = placed ? '' : full;
      if (!placed) { lbl.textContent = full; lbl.classList.add('dial-lane-none'); }
    }
    for (const g of ghostItems) {
      g.label.classList.add('dial-lane-ghost');
      const gx = parseFloat(g.el.style.left) / 100 * W;
      const w = g.label.getBoundingClientRect().width;
      const left = clamp(gx - w / 2, 2, Math.max(2, W - 2 - w));
      g.label.style.transform = `translateX(${(left - gx).toFixed(1)}px)`;
    }
    dialWrap.classList.toggle('has-ghost-lane', ghostItems.length > 0);
  }

  // Accessible range control overlaid on scale
  const dialLabel = el('label', { for: 'rdl-dial', className: 'rdl-dial-label' }, t('dial_label'));
  const dialInput = el('input', {
    type: 'range',
    id: 'rdl-dial',
    className: 'rdl-dial',
    min: '0',
    max: '100',
    step: '1',
    value: '50'
  });

  dialWrap.append(scale, dialInput);
  if ('ResizeObserver' in window) new ResizeObserver(() => layoutLabels()).observe(dialWrap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutLabels);
  if (secretKept) {
    hintSpan.classList.add('is-heard');
    hintSpan.setAttribute('aria-description', t('secret_kept'));
  }

  // Readout & seek bar
  const controlsRow = el('div', { className: 'rdl-controls' });
  const seekPrevBtn = el('button', {
    type: 'button',
    id: 'rdl-seek-prev',
    className: 'rdl-seek-btn'
  }, t('seek_prev'));

  const readoutBox = el('div', { className: 'rdl-readout' });
  const khzOut = el('output', {
    id: 'rdl-khz',
    for: 'rdl-dial',
    className: 'rdl-khz'
  }, `${baseKhz.toFixed(1)} kHz`);

  const stationOut = el('output', {
    id: 'rdl-station',
    for: 'rdl-dial',
    className: 'rdl-station',
    'aria-live': 'off' // announced once on settle by #rdl-sr-live
  }, t('station_none'));

  readoutBox.append(khzOut, stationOut);

  const seekNextBtn = el('button', {
    type: 'button',
    id: 'rdl-seek-next',
    className: 'rdl-seek-btn'
  }, t('seek_next'));

  controlsRow.append(seekPrevBtn, readoutBox, seekNextBtn);

  // Fragment blockquote
  const fragQuote = el('blockquote', { id: 'rdl-fragment', className: 'rdl-fragment' });
  const fragHeader = el('span', { className: 'rdl-fragment-head' });
  const fragSrText = el('span', { className: 'rdl-sr-only' });
  const fragVisText = el('span', { className: 'rdl-fragment-body', 'aria-hidden': 'true' });
  const fragSig = el('footer', { className: 'rdl-fragment-sig' });
  // Red-ink stamp, shown only while the needle sits on the dead frequency.
  const fragStamp = el('span', { className: 'rdl-stamp', hidden: true }, 'OFF AIR · 404');
  fragQuote.append(fragStamp, fragHeader, fragSrText, fragVisText, fragSig);

  // Forwarding & visits notes
  const forwardP = el('p', { id: 'rdl-forward', className: 'rdl-forward' });
  const visitsP = el('p', { id: 'rdl-visits', className: 'rdl-visits' });
  // Nila answers the typed address and says where the story has got to. Text only (textContent), never HTML.
  const operatorP = el('p', { id: 'rdl-operator', className: 'rdl-operator' });
  const storyP = el('p', { id: 'rdl-story', className: 'rdl-story' });
  const word = pathWord(path);

  // First-visit cue and a faint teaser at the low end of the scale; both decorative, the hint button stays the real clue.
  const cueRow = el('div', { className: 'rdl-cue-row', 'aria-hidden': 'true' });
  const teaseSpan = el('span', { className: 'rdl-scale-tease' }, t('tease'));
  const cueSpan = el('span', { className: 'rdl-tune-cue' }, t('tune_cue'));
  cueRow.append(teaseSpan, cueSpan);
  const dropCue = () => {
    cueSpan.classList.add('rdl-cue-done');
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.removeEventListener(ev, dropCue, true));
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, dropCue, { capture: true, passive: true }));
  // One polite announcement after the needle settles, never while dragging.
  const srLive = el('p', { id: 'rdl-sr-live', className: 'rdl-sr-only', 'aria-live': 'polite' });
  let announceTimer = 0;
  function announceTune(pos, khzStr, lockedSt) {
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      const what = lockedSt ? t('title_' + lockedSt.id) : t('dead_air');
      let msg = t('sr_tuned', { khz: khzStr, what });
      if (pos === 50) {
        const line = (getFragmentStrings().body.match(/^[^.!?।]+[.!?।]?/) || [''])[0];
        if (line) msg += ' ' + t('sr_fragment', { line });
      }
      srLive.textContent = msg;
    }, 800);
  }
  // Intercepted letters: from the second visit on, Nila forwards one or two letters. Text only.
  // Real guestbook notes carry "Left by a listener"; while fewer than 2 exist, the station's own
  // dead-letter box fills in, labelled as such, so no letter is passed off as a visitor's.
  const interceptBox = el('div', { id: 'rdl-intercepts', className: 'rdl-intercepts', hidden: true });
  let intercepted = [];
  function renderIntercepts() {
    if (!intercepted.length) { interceptBox.hidden = true; return; }
    const head = el('p', { className: 'rdl-intercept-head' }, t('intercept_head'));
    interceptBox.replaceChildren(head, ...intercepted.map((n) => {
      const fig = el('figure', { className: 'rdl-intercept-item' });
      fig.append(el('q', { className: 'rdl-intercept' }, n.key ? t(n.key) : n.t),
        el('figcaption', { className: 'rdl-intercept-src' }, t(n.key ? 'intercept_station' : 'intercept_listener')));
      return fig;
    }));
    interceptBox.hidden = false;
  }
  function pickIntercepts(real) {
    const pool = real.map((x) => ({ t: x }));
    if (pool.length < 2) pool.push({ key: 'letter_1' }, { key: 'letter_2' }, { key: 'letter_3' });
    const start = (visitCount - 2) % pool.length;
    intercepted = [pool[start], pool[(start + 1) % pool.length]].slice(0, visitCount >= 3 ? 2 : 1);
    renderIntercepts();
  }
  if (visitCount >= 2) {
    fetch('/api/notes', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((body) => {
        const ok = (body.notes || []).map((n) => String((n && n.t) || '').trim()).filter((x) => x && !checkNote(x));
        pickIntercepts(ok.filter((x, i, a) => a.indexOf(x) === i));
      })
      .catch(() => pickIntercepts([]));
  }

  section.append(headerRow, dialLabel, dialWrap, cueRow, hintSpan, controlsRow, operatorP, storyP, fragQuote, forwardP, visitsP, interceptBox, srLive);
  section.hidden = false;

  function getFragmentStrings() {
    const lang = getLang();
    const list = (FRAGMENTS && FRAGMENTS[lang]) || (FRAGMENTS && FRAGMENTS.en) || [];
    const body = list[fragIdx] || '';
    const head = t('fragment_label', { n: fragIdx + 1 });
    const sig = t('signed');
    return {
      head,
      body,
      sig,
      full: `${head} — ${body} ${sig}`
    };
  }

  function renderFragmentStatic() {
    const { head, body, sig, full } = getFragmentStrings();
    fragHeader.textContent = head;
    fragSrText.textContent = full;
    fragVisText.textContent = body;
    fragSig.textContent = sig;
  }

  function renderForward() {
    forwardP.textContent = '';
    if (!rank0 || (ranked && ranked.weak)) {
      forwardP.textContent = t('weak', { khz: deadKhz });
      return;
    }
    const diff = rank0.pos - 50;
    const n = Math.abs(diff);
    const dir = t(diff >= 0 ? 'dir_right' : 'dir_left');
    const title = t('title_' + rank0.id);
    const noteText = t('forward', { title, n, dir });
    forwardP.append(
      document.createTextNode(noteText + ' '),
      el('a', { href: rank0.path, className: 'rdl-forward-link' }, t('tune_in'))
    );
  }

  function renderStory() {
    operatorP.textContent = t('operator_word', { word: word || t('word_fallback') });
    renderHeading();
    const list = (FRAGMENTS && FRAGMENTS[getLang()]) || (FRAGMENTS && FRAGMENTS.en) || [];
    if (heardCount >= 12 || visitCount >= 13) {
      storyP.textContent = t('story_end');
    } else if (prevIdx === null) {
      storyP.textContent = t('story_first');
    } else {
      const words = String(list[prevIdx] || '').split(/\s+/);
      const prev = words.length > 9 ? `${words.slice(0, 9).join(' ')} …` : words.join(' ');
      storyP.textContent = t('story_next', { part: fragIdx + 1, prev });
    }
    storyP.classList.toggle('is-end', heardCount >= 12 || visitCount >= 13);
  }

  // The h1 moves with the visit (first / return / signed off); every night keeps the station, the path's own frequency and the plain "page not found" clause in all three languages.
  function renderHeading() {
    const h1 = document.getElementById('rdl-h1');
    if (!h1) return;
    const signedOff = heardCount >= 12 || visitCount >= 13 || secretKept;
    const key = signedOff ? 'h1.again.signed' : visitCount >= 2 ? 'h1.again.n' : 'h1';
    const target = document.getElementById('rdl-h1-text') || h1; // the station kicker stays
    target.removeAttribute('data-i18n'); // re-rendered on rdl:lang with the visit number
    target.textContent = t(key, { n: visitCount, khz: deadKhz });
  }

  function renderLamp(pos, lockedSt) {
    const dark = secretOpened || heardCount >= 12 || visitCount >= 13 || secretKept;
    const lit = !dark && (Boolean(lockedSt) || pos === 50);
    deskLamp.classList.toggle('is-dark', dark);
    deskLamp.classList.toggle('is-lit', lit);
    deskLamp.classList.toggle('is-near', !dark && !lit && nearestStationDistance(pos) <= 6);
  }

  function renderVisits() {
    renderStory();
    fragCount.textContent = t('frag_count', { n: heardCount });
    visitsP.textContent = '';
    if (visitCount < 2) {
      visitsP.hidden = true;
      return;
    }
    visitsP.hidden = false;
    const parts = [t('visits_2')];
    if (visitCount >= 3 && outsideFreqs.length > 0) {
      parts.push(t('visits_list', { list: outsideFreqs.join(', ') }));
    }
    visitsP.textContent = parts.join(' ');
  }

  function findLockedStation(pos) {
    let best = null;
    let bestDist = Infinity;
    for (const st of stations) {
      const dist = Math.abs(pos - st.pos);
      if (dist <= 2) {
        if (dist < bestDist || (dist === bestDist && best && st.rank < best.rank)) {
          best = st;
          bestDist = dist;
        }
      }
    }
    return best;
  }

  function nearestStationDistance(pos) {
    if (stations.length === 0) return 10;
    let minD = Infinity;
    for (const st of stations) {
      const d = Math.abs(pos - st.pos);
      if (d < minD) minD = d;
    }
    return minD;
  }

  function formatKhz(pos) {
    return (baseKhz + (pos - 50) * khzStep).toFixed(1);
  }

  function updateValueText(pos, khzStr, lockedSt) {
    if (lockedSt) {
      const title = t('title_' + lockedSt.id);
      const vt = lockedSt.rank === 0
        ? t('vt_closest', { khz: khzStr, title })
        : t('vt_match', { khz: khzStr, title, n: lockedSt.rank + 1 });
      dialInput.setAttribute('aria-valuetext', vt);
    } else if (pos === 50) {
      dialInput.setAttribute('aria-valuetext', t('vt_static_path', { khz: khzStr, path }));
    } else {
      dialInput.setAttribute('aria-valuetext', t('vt_static', { khz: khzStr }));
    }
  }

  // Rebuild only when the locked station (or language) changes, so a focused "Tune in" link survives dial moves.
  let renderedId;
  function renderStationOutput(lockedSt, force = false) {
    const id = lockedSt ? lockedSt.id : null;
    if (!force && id === renderedId) return;
    renderedId = id;
    stationOut.textContent = '';
    for (const [id, entry] of markerMap.entries()) {
      entry.marker.classList.toggle('is-locked', Boolean(lockedSt && lockedSt.id === id));
    }
    if (lockedSt) {
      const title = t('title_' + lockedSt.id);
      stationOut.classList.add('is-locked');
      stationOut.append(
        document.createTextNode(t('station_locked', { title }) + ' '),
        el('a', { href: lockedSt.path, className: 'rdl-tune-link' }, t('tune_in'))
      );
    } else {
      stationOut.classList.remove('is-locked');
      stationOut.textContent = t('station_none');
    }
  }

  function openSecret() {
    if (secretOpened) return;
    secretOpened = true;
    const secretSec = document.getElementById('rdl-secret');
    if (!secretSec) return;

    const lang = getLang();
    const secretBody = (SECRET_FRAGMENT && SECRET_FRAGMENT[lang]) ||
      (SECRET_FRAGMENT && SECRET_FRAGMENT.en) || '';

    secretSec.textContent = '';
    const h2 = el('h2', { id: 'rdl-secret-title', tabindex: '-1' }, t('secret_title'));
    const bq = el('blockquote', { className: 'rdl-secret-quote' }, secretBody);
    // The station signs off: the same red-ink stamp as OFF AIR, no second effect.
    const signedStamp = el('span', { className: 'rdl-stamp rdl-stamp--signed', id: 'rdl-signed-off' }, t('signed_off'));
    secretSec.append(signedStamp, h2, bq);
    hintSpan.classList.add('is-heard');
    secretSec.hidden = false;
    renderLamp(currentPos, null);

    writeStorage('rdl.secret', '1', true);
    document.dispatchEvent(new CustomEvent('rdl:secret', { detail: {} }));

    if (isOn()) {
      morse('SK');
    }

    try { h2.focus(); } catch { /* ignore */ }
  }

  function handleSecretCheck(pos) {
    if (secretOpened) return;
    const below = (p) => p === 0 || Number(formatKhz(p)) < 400;
    if (below(pos)) {
      if (reducedMotion()) {
        openSecret();
      } else if (!secretTimer) {
        secretTimer = window.setTimeout(() => {
          secretTimer = null;
          if (below(currentPos)) {
            openSecret();
          }
        }, 1500);
      }
    } else if (secretTimer) {
      window.clearTimeout(secretTimer);
      secretTimer = null;
    }
  }

  function setDialPosition(rawPos, { silent = false } = {}) {
    const pos = clamp(Math.round(Number(rawPos)), 0, 100);
    const changed = pos !== currentPos;
    currentPos = pos;
    dialInput.value = String(pos);
    section.style.setProperty('--rdl-needle', String(pos));

    const khzStr = formatKhz(pos);
    khzOut.textContent = `${khzStr} kHz`;
    window.RDL = window.RDL || {};
    window.RDL.tunedKhz = khzStr;

    const lockedSt = findLockedStation(pos);
    const dist = nearestStationDistance(pos);
    const staticLevel = clamp(dist / 10, 0, 1);
    section.style.setProperty('--rdl-static', staticLevel.toFixed(3));
    setStatic(staticLevel);

    updateValueText(pos, khzStr, lockedSt);
    renderStationOutput(lockedSt);
    renderLamp(pos, lockedSt);
    fragStamp.hidden = pos !== 50;

    const newLockedId = lockedSt ? lockedSt.id : null;
    if (!silent && changed) {
      announceTune(pos, khzStr, lockedSt);
      tick();
      if (newLockedId && newLockedId !== lastLockedId) {
        lockTone();
      }
    }
    lastLockedId = newLockedId;

    document.dispatchEvent(new CustomEvent('rdl:tune', {
      detail: {
        pos,
        khz: khzStr,
        id: newLockedId,
        locked: Boolean(lockedSt),
        silent
      }
    }));

    handleSecretCheck(pos);
  }

  function seekStation(direction) {
    if (direction < 0) {
      const prev = [...stations].reverse().find((s) => s.pos < currentPos);
      setDialPosition(prev ? prev.pos : 0);
    } else {
      const next = stations.find((s) => s.pos > currentPos);
      setDialPosition(next ? next.pos : 100);
    }
  }

  let introGlideTimer = null;
  function stopIntroAnimations() {
    // A listener who has touched the dial keeps it: the intro glide never overrides them.
    if (introGlideTimer) {
      window.clearTimeout(introGlideTimer);
      introGlideTimer = null;
    }
    if (typingTimer) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
    if (glideRaf) {
      window.cancelAnimationFrame(glideRaf);
      glideRaf = null;
    }
    if (isTyping) {
      isTyping = false;
      renderFragmentStatic();
    }
  }

  // Wire controls
  dialInput.addEventListener('input', () => {
    stopIntroAnimations();
    setDialPosition(dialInput.value);
  });

  function tuneToSecret() {
    stopIntroAnimations();
    setDialPosition(0);
    openSecret();
  }

  hintSpan.addEventListener('click', tuneToSecret);

  dialInput.addEventListener('keydown', (ev) => {
    // Arrow left/down past the lowest station drops straight into the secret band.
    if ((ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') && stations.length && currentPos <= stations[0].pos) {
      ev.preventDefault();
      tuneToSecret();
      return;
    }
    // ARIA slider convention: Page Up/Down move ten steps, Home/End jump to the ends.
    // Home lands on 0, which is the secret band.
    if (ev.key === 'PageDown' || ev.key === 'PageUp') {
      ev.preventDefault();
      stopIntroAnimations();
      const step = ev.key === 'PageUp' ? 10 : -10;
      setDialPosition(Math.max(0, Math.min(100, currentPos + step)));
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      tuneToSecret();
    } else if (ev.key === 'End') {
      ev.preventDefault();
      stopIntroAnimations();
      setDialPosition(100);
    }
  });

  seekPrevBtn.addEventListener('click', () => {
    stopIntroAnimations();
    seekStation(-1);
  });

  seekNextBtn.addEventListener('click', () => {
    stopIntroAnimations();
    seekStation(1);
  });

  // Language switch listener
  document.addEventListener('rdl:lang', () => {
    teaseSpan.textContent = t('tease');
    cueSpan.textContent = t('tune_cue');
    renderIntercepts();
    titleEl.textContent = t('station');
    recText.textContent = t('rec');
    dialLabel.textContent = t('dial_label');
    wornLabel.textContent = t('worn_label', { khz: deadKhz, path });
    hintSpan.textContent = t('hint');
    if (secretKept) hintSpan.setAttribute('aria-description', t('secret_kept'));
    seekPrevBtn.textContent = t('seek_prev');
    seekNextBtn.textContent = t('seek_next');

    for (const g of ghostItems) {
      g.label.textContent = t('visits_ghost');
    }
    layoutLabels();

    if (!isTyping) {
      renderFragmentStatic();
    } else {
      const { head, sig, full } = getFragmentStrings();
      fragHeader.textContent = head;
      fragSrText.textContent = full;
      fragSig.textContent = sig;
    }

    renderForward();
    renderVisits();

    const khzStr = formatKhz(currentPos);
    const lockedSt = findLockedStation(currentPos);
    updateValueText(currentPos, khzStr, lockedSt);
    renderStationOutput(lockedSt, true);

    if (secretOpened) {
      const secretSec = document.getElementById('rdl-secret');
      if (secretSec) {
        const lang = getLang();
        const secretBody = (SECRET_FRAGMENT && SECRET_FRAGMENT[lang]) ||
          (SECRET_FRAGMENT && SECRET_FRAGMENT.en) || '';
        const h2 = secretSec.querySelector('h2');
        const bq = secretSec.querySelector('blockquote');
        if (h2) h2.textContent = t('secret_title');
        if (bq) bq.textContent = secretBody;
        const st = secretSec.querySelector('.rdl-stamp--signed');
        if (st) st.textContent = t('signed_off');
      }
    }
  });

  // Initial render & intro sequence
  renderForward();
  renderVisits();

  // On load the needle rests on this address's own dead frequency (pos 50); the best guess waits for the listener's first turn.
  const targetInitialPos = 50;

  if (reducedMotion()) {
    renderFragmentStatic();
    setDialPosition(targetInitialPos, { silent: true });
  } else {
    setDialPosition(50, { silent: true });
    const { head, body, sig, full } = getFragmentStrings();
    fragHeader.textContent = head;
    fragSrText.textContent = full;
    fragVisText.textContent = '';
    fragSig.textContent = sig;
    isTyping = true;

    let charIdx = 0;
    const totalChars = body.length;
    const stepMs = totalChars > 0 ? Math.min(30, Math.floor(1100 / totalChars)) : 30;

    typingTimer = window.setInterval(() => {
      charIdx += 1;
      fragVisText.textContent = body.slice(0, charIdx);
      if (charIdx >= totalChars) {
        window.clearInterval(typingTimer);
        typingTimer = null;
        isTyping = false;
      }
    }, stepMs);

    introGlideTimer = window.setTimeout(() => {
      introGlideTimer = null;
      if (typingTimer) {
        window.clearInterval(typingTimer);
        typingTimer = null;
      }
      isTyping = false;
      renderFragmentStatic();
    }, 1200);
  }
}
