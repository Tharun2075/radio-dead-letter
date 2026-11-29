# Judge pack: Radio Dead Letter, 404 kHz

Radio Dead Letter is a night station that went silent mid-sentence. Every missing page on this site is its dead frequency, 404 kHz: tune the dial, hear the static, and Nila, the last operator, reads out the address you typed and points you to the three pages you most likely meant.

| What | Link |
|---|---|
| Live site | https://radio-dead-letter.pages.dev |
| A broken URL (start here) | https://radio-dead-letter.pages.dev/weather/mooon |
| Nonsense URL (no close match) | https://radio-dead-letter.pages.dev/zzqxkv |
| Source code | https://github.com/Tharun2075/radio-dead-letter |
| Story | [STORY.md](STORY.md) |
| Demo video | [radio-dead-letter-60s.mp4](https://radio-dead-letter.pages.dev/demo/radio-dead-letter-60s.mp4) (56 s, page sound after the toggle at 0:08, also on /about/), timestamps below |

## Demo video timestamps

- 0:03 a broken URL (/weather/mooon) returns a real HTTP 404; 0:06 Nila quotes the typed word
- 0:08 the optional sound toggle (muted by default); the page's own sound starts here
- 0:11 the dial and the guess list find the closest real pages; 0:20 a second visit continues the story (0:22 "night 2 of the silence")
- 0:23 English, Hindi, Telugu; 0:27 a typo (/abuot) recovers to About
- 0:33 the riddle; 0:37 below 400.0 kHz the secret opens; 0:39 the 13th fragment, SIGNED OFF; 0:42 the heading says the station has signed off
- 0:46 the same page on a phone; 0:52 end card

Stills: [real 404](docs/screenshots/still-1-real-404.png), [Hindi](docs/screenshots/still-2-hindi.png), [secret](docs/screenshots/still-3-secret.png).

## It is a real 404

Every wrong address gets HTTP 404 from Cloudflare Pages (not a 200 page with "404" written on it):

```
$ curl -sI https://radio-dead-letter.pages.dev/zzqxkv
HTTP/2 404 
content-type: text/html; charset=utf-8
cache-control: no-store

$ curl -sI https://radio-dead-letter.pages.dev/wp-admin.php
HTTP/2 404 
content-type: text/html; charset=utf-8
cache-control: no-store

$ curl -sI https://radio-dead-letter.pages.dev/%7Enobody/../x
HTTP/2 404 
content-type: text/html; charset=utf-8
cache-control: no-store

```

## What to try in one minute

1. Open the broken URL. The h1 says plainly that nothing is broadcasting there; the dial strip under it shows
   your dead frequency and your wrong address returned to sender with a postmark.
2. Move the pointer (or tap): the needle leans toward you and the signal meter lights up near the dead frequency.
3. The list below puts the pages you most likely meant first. Type in the Search box to filter all pages live.
4. Turn the big dial (drag, arrows, Page Up / Page Down). Each wrong address tunes in a different fragment of the last broadcast.
5. The red note says "something still breathes below 400.0": turn the dial all the way left (Home, or Page Down 3 to 7 times) for the 13th fragment.
6. Sound is off until you press "Sound: off". Hindi and Telugu at the top. Works with JavaScript off and offline.

## Six side quests

| Quest | How to try it in 10 seconds | Proof |
|---|---|---|
| The secret 13th fragment | On any broken URL press Home on the dial (or click the red note "Below 400.0 ..."). The station signs off. | [secret-click.png](docs/evidence/secret-click.png) |
| The story chain | Open three different broken URLs in one browser. The heading counts "night 2", "night 3" of the silence. | [visits-1-3.png](docs/evidence/visits-1-3.png) |
| The typed-word echo | Open /abuot. Nila says "Someone is asking for 'abuot'". | [dial-1280.png](docs/evidence/dial-1280.png) |
| The desk lamp | Turn the dial slowly toward a station mark. The small lamp at the top left of the receiver warms near it and is full when a broadcast comes in. | [dial-1280.png](docs/evidence/dial-1280.png) (lamp unlit, away from a station) |
| Leave a letter, read intercepted letters | Write a note in the guestbook, then open another broken URL. From the second visit, Nila forwards notes from earlier listeners. | [guestbook-post.png](docs/evidence/guestbook-post.png) (the post; no screenshot of a forwarded letter yet) |
| Works offline | Load a broken URL, go offline, reload. The receiver still answers. | [offline-reload.png](docs/evidence/offline-reload.png) |

## Test results (live site, 29 Nov 2026)

| Test | Result | Target | Saved output |
|---|---|---|---|
| Status script | 39/39 (25 nonsense paths 404, 14 real 200) | all pass | [tests/results/status.txt](tests/results/status.txt) |
| Browser checks (Playwright, 375/390/1280 + no-JS) | 46/46 (cycle 6) | all pass | [tests/results/e2e.txt](tests/results/e2e.txt) |
| axe-core 4.13 on a 404 path | 0 violations (390 px and 1280 px) | 0 serious/critical | [docs/reports/axe-404.txt](docs/reports/axe-404.txt) |
| Lighthouse mobile, `404.html` (latest, local) | Perf 99, A11y 100 | Perf >= 90, A11y >= 95 | served with status 200 locally, because Lighthouse refuses to audit a 404 document; earlier live run: [docs/reports/lighthouse-404-mobile.txt](docs/reports/lighthouse-404-mobile.txt) |
| Lighthouse, home and 404, mobile and desktop | Perf 99-100, A11y 100 on all four | Perf >= 90, A11y >= 95 | [docs/reports/lighthouse-summary.txt](docs/reports/lighthouse-summary.txt) |
| Guess unit tests | 34 cases: 30 typo and old-route cases 30/30 top-1, 30/30 top-3; 4 case and trailing-slash typos (/Archive/, /About/, /SCHEDULE, /operators//) 4/4 top-1, table in [docs/evidence/README.md](docs/evidence/README.md) | gate >= 27/30 top-1, new cases all top-1 | `npm test` (local server, no network); `npm run test:live` for the live site |

SEO 54 and Best Practices 96 are by design: the 404 page is noindex, answers 404, and Chrome logs that 404 status.
LCP 1.0 s, CLS 0.059, TBT 0 ms on mobile (earlier live run).

## Screenshots

- 404 page, phone 390 px: [docs/screenshots/404-390.png](docs/screenshots/404-390.png)
- 404 page, laptop 1280 px: [docs/screenshots/404-1280.png](docs/screenshots/404-1280.png)
- Home, phone 390 px: [docs/screenshots/home-390.png](docs/screenshots/home-390.png)
- Home, laptop 1280 px: [docs/screenshots/home-1280.png](docs/screenshots/home-1280.png)

## Three visits, three broken addresses

One browser profile on the live site opens `/abuot`, then `/weather/mooon`, then `/zz-nonsense-qq`. Every visit answers HTTP 404; the heading counts the nights of silence ("night 2", "night 3").

![Visits 1, 2 and 3 to three broken URLs side by side](docs/evidence/visits-1-3.png)

Made by [tests/tools/c7-evidence.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/c7-evidence.mjs) (see Evidence (cycle 7) below).

## Key source files

| File | What it does |
|---|---|
| [public/404.html](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/404.html) | The 404 page: receiver markup, nearest-page list, no-JS fallback |
| [public/js/receiver.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/js/receiver.js) | Dial, stations, fragments, desk lamp, OFF AIR stamp |
| [public/js/guess.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/js/guess.js) | Typo and old-route matching for "closest pages" |
| [functions/_middleware.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/functions/_middleware.js) | Forces status 404 and writes the no-JS guesses server-side |
| [tests/status.sh](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/status.sh) | Every broken path 404 with marker, real pages 200 |
| [tests/guess.test.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/guess.test.mjs) | 30 guess cases |
| [tests/e2e.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/e2e.mjs) | Browser checks at 375/390/1280 and with JavaScript off |
| [tests/run-local.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/run-local.mjs) | `npm test`: all of the above on a local server |

## Story

Same text as [STORY.md](STORY.md).

Radio Dead Letter was a small night station that read out letters nobody could deliver. Every night at 404 kHz, the operator, Nila, read them aloud. One night the station went silent, mid-sentence.

On this site, a missing page is that dead frequency. A wrong address lands you on the station's old receiver, which still forwards lost things. It says plainly that the page is not here, and the dial puts the pages you most likely meant closest to your dead frequency, so a small turn finds your page.

Nila reads back the exact word you typed, so the page answers you, not a generic error. The heading changes night by night: each return visit is another night of the silence, until the station signs off. A small desk lamp warms as the needle nears a live station and burns full when you recover a broadcast. From the second visit on, Nila forwards intercepted letters: real notes that earlier listeners left on the frequency.

Each wrong address brings in a different fragment of the final broadcast. Twelve fragments are easy to find. The thirteenth is hidden: a red-ink note says something still breathes below 400.0. Turn the dial all the way down and you hear the last thing Nila said.

You can leave a letter for the next lost visitor. Letters fade after ninety days, like the signal did.

We built it with plain HTML, CSS and JavaScript on Cloudflare Pages: a real HTTP 404, a small function for the guestbook, Web Audio for the static (muted until you switch it on), and a service worker that keeps the receiver working offline. Next we would add more fragments and a voice for the operator.

Built for the 404 Hackathon (haX.baby); chosen world: Haunted / The Last Transmission.

## Evidence (cycle 3)

All collected by `tests/evidence.mjs`; index with tables: [docs/evidence/README.md](docs/evidence/README.md)

- 3 broken URLs with screenshots at 1280 and 375 px, plus what changed between visits 1-3: [table](docs/evidence/README.md#three-broken-urls)
- 375 px e2e run with no sideways scroll and no label overlap at 375/390/1280: [tests/results/e2e.json](tests/results/e2e.json)
- Typo top suggestion (`/abuot` -> About) and a 3-letter search ("abo"): [section](docs/evidence/README.md#typo-and-short-search)
- Console and network dumps with transfer KB: [1280](docs/evidence/network-1280.txt), [375](docs/evidence/network-375.txt)
- Contrast table for every text colour on every background: [section](docs/evidence/README.md#contrast-wcag-21-aa-body-text-needs-451)
- Tab order: [section](docs/evidence/README.md#tab-order-on-abuot-first-30-stops); reduced motion: [reduced-motion.png](docs/evidence/reduced-motion.png)
- Computed styles of body, h1 and button on the 404 page and home: [section](docs/evidence/README.md#computed-styles)
- Dial labels at 1280 px: [dial-1280.png](docs/evidence/dial-1280.png); favicon at 32/16 px: [favicon-32.png](docs/evidence/favicon-32.png)
- Brand note (brand-check blocked until the brand lock exists): [docs/brand.md](docs/brand.md)

## Evidence (cycle 4)

All collected by `tests/evidence-c4.mjs`; one page with every table: [docs/evidence/C4.md](docs/evidence/C4.md)

- Every button's computed style on 8 pages (65 buttons, one shared rule): [buttons-computed.tsv](docs/evidence/buttons-computed.tsv)
- /abuot, /weather/mooon, /zz-nonsense-qq: network dumps with the 404 document first, the plain-words sentence, visits 1-3 story chain: [C4.md](docs/evidence/C4.md)
- The 13th fragment opened by click and by Enter, the "SIGNED OFF" stamp and the operator's last words: [C4.md](docs/evidence/C4.md)
- Reduced motion for the needle and the stamp: [C4.md](docs/evidence/C4.md); 375 px fold with Home, Back and Search: [fold-375.png](docs/evidence/fold-375.png)
- Four panels (404 page, home, a captioned video frame, README): [four-panel.png](docs/evidence/four-panel.png); video colours against the lock tokens: [C4.md](docs/evidence/C4.md)
- Console: 0 unexpected errors; the one expected line is the document's own 404 status: [docs/evidence/README.md](docs/evidence/README.md)
- Brand note (accent now #F46454; brand-check still blocked until the brand lock exists): [docs/brand.md](docs/brand.md)

## Evidence (cycle 7)

Made on 29 Nov 2026 against the live site by [tests/tools/c7-evidence.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/c7-evidence.mjs), from real Chrome DevTools Protocol data in a headless Chrome. To make it again: `CDP_URL=http://127.0.0.1:<port> node tests/tools/c7-evidence.mjs https://radio-dead-letter.pages.dev docs/evidence`.

- [visits-1-3.png](docs/evidence/visits-1-3.png): one browser profile, three broken URLs, all HTTP 404; the heading moves to night 2 and night 3.
- [console-network-1280.png](docs/evidence/console-network-1280.png) / [.json](docs/evidence/console-network-1280.json): cold cache at 1280 px, 17 requests, 78.8 KB transferred, first paint about 340 ms; the console shows only the expected 404 line for the page itself.
- [console-network-375.png](docs/evidence/console-network-375.png) / [.json](docs/evidence/console-network-375.json): the same at 375 px.
- [console-script-errors.png](docs/evidence/console-script-errors.png) / [.json](docs/evidence/console-script-errors.json) (cycle 8, Playwright, `tests/console-proof.mjs`): the console of a 404 load filtered to script errors shows 0; the one hidden line is the browser's network log of the intended 404 status.
- [weight-slow4g.json](docs/evidence/weight-slow4g.json): DevTools Slow 4G (562.5 ms latency, 1474.56 kbps down, 675 kbps up), 375 px, 3 runs: 62.8-62.9 KB, first paint 1.42-1.43 s, load 2.06 s.
- [guestbook-post.png](docs/evidence/guestbook-post.png) / [.json](docs/evidence/guestbook-post.json): a note posted through the real form; the API answered 201 and the note "Heard you loud and clear on 404 kHz." was listed after posting.
- [offline-reload.png](docs/evidence/offline-reload.png) / [.json](docs/evidence/offline-reload.json): offline reload; the service worker serves the 404 page, the offline note shows and the dial is there.
- Colours of every image linked in README and this pack, checked against the brand tokens: [video-colours.md](docs/evidence/video-colours.md#readme-and-judge-pack-images)

Total transfer: 78.8 KB on a cold cache. On Slow 4G the page loads in 2.06 s.
