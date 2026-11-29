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

1. Open the broken URL. Under the eyebrow "Radio Dead Letter · 404 kHz" the h1 says plainly: "Dead air on 404 kHz: the page at this address was not found."; the dial strip under it shows
   your dead frequency and your wrong address returned to sender with a postmark.
2. Move the pointer (or tap): the needle leans toward you and the signal meter lights up near the dead frequency.
3. The list below puts the pages you most likely meant first. Type in the Search box to filter all pages live (on a phone it is on the first screen too).
4. Turn the big dial (drag, arrows, Page Up / Page Down). Each wrong address tunes in a different fragment of the last broadcast.
5. The red note says "something still breathes below 400.0": turn the dial all the way left (Home, or Page Down 3 to 7 times) for the 13th fragment.
6. Sound is off until you press "Sound: off". Hindi and Telugu at the top. Works with JavaScript off and offline.

## Six side quests

| Quest | How to try it in 10 seconds | Proof |
|---|---|---|
| The secret 13th fragment | On any broken URL press Home on the dial (or click the red note "Below 400.0 ..."). The station signs off. | [secret-click.png](docs/evidence/secret-click.png) |
| The story chain | Open three different broken URLs in one browser. The heading counts "night 2", "night 3" of the silence. | [visits-1-3.png](docs/evidence/visits-1-3.png) |
| The typed-word echo | Open /abuot. Nila says "Someone is asking for 'abuot'". | [dial-1280.png](docs/evidence/dial-1280.png) |
| The desk lamp | Turn the dial slowly toward a station mark. The small lamp at the top left of the receiver warms near it and is full when a broadcast comes in. | [needle-far.png](docs/evidence/needle-far.png) (away from any station: lamp off, full static) and [needle-near.png](docs/evidence/needle-near.png) (on "Night schedule": lamp lit, glow around the needle) |
| Leave a letter, read intercepted letters | Write a note in the guestbook, then open another broken URL. From the second visit, Nila forwards notes from earlier listeners. | [guestbook-post.png](docs/evidence/guestbook-post.png) (the post) and [forwarded-letter.png](docs/evidence/forwarded-letter.png) (second visit: "Intercepted at 404 kHz. Nila forwards a letter an earlier listener left here:") |
| Works offline | Load a broken URL, go offline, reload. The receiver still answers. | [offline-reload.png](docs/evidence/offline-reload.png) |

## Test results (live site, 29 Nov 2026)

| Test | Result | Target | Saved output |
|---|---|---|---|
| Status script | 39/39 status checks (25 nonsense paths 404, 14 real 200) | all pass | [tests/results/status.txt](tests/results/status.txt) |
| Browser checks (Playwright, 375/390/1280 + no-JS) | 85/85 browser checks | all pass | [tests/results/e2e.txt](tests/results/e2e.txt) |
| axe-core 4.14.1 on a 404 path | 0 violations (390 px and 1280 px) | 0 serious/critical | [docs/reports/axe-404.txt](docs/reports/axe-404.txt) |
| Lighthouse 13.5 on the live 404 (`/weather/mooon`, status 404) | Load: Perf 100, A11y 100, Best Practices 96. Page after load: A11y 100, Best Practices 100, SEO 100 | Perf >= 95, A11y >= 95 | [lh-live-404-summary.json](docs/evidence/lighthouse/lh-live-404-summary.json), [.html](docs/evidence/lighthouse/lh-live-404.html) / [.json](docs/evidence/lighthouse/lh-live-404.json); the network table in the report lists `/weather/mooon` with `"statusCode":404` |
| Lighthouse, home and 404, mobile and desktop | Perf 99-100, A11y 100 on all four | Perf >= 90, A11y >= 95 | [docs/reports/lighthouse-summary.txt](docs/reports/lighthouse-summary.txt) |
| Guess unit tests | 38 cases: 34 typo, old-route and wrong-word cases 34/34 top-1, 34/34 top-3, each label checked ("close spelling" only within 2 edits or 25% of the length, "same word: ..." for a shared word, "distant guess" otherwise); 4 case and trailing-slash typos (/Archive/, /About/, /SCHEDULE, /operators//) 4/4 case-and-slash cases, table in [docs/evidence/README.md](docs/evidence/README.md) | gate: at least 31 of 34 top-1, every label as expected, new cases all top-1 | `npm test` (local server, no network); `npm run test:live` for the live site |
| Lint | eslint 10 (@eslint/js recommended, browser and worker globals) and stylelint 18 (stylelint-config-standard) over public/js, functions, tests and public/*.css: 0 errors, 0 warnings | 0 errors | `npm run lint` (also the first step of `npm test`), output in [tests/results/lint.txt](tests/results/lint.txt) |

The one red line in the console is Chrome's own report that the page answered with status 404, which is the real 404 this page is meant to give. It is not a script error: there are 0 script errors ([console-script-errors.json](docs/evidence/console-script-errors.json)), and Lighthouse lists that single line with source "network" ([lh-live-404.json](docs/evidence/lighthouse/lh-live-404.json), audit errors-in-console). The same line is why the load step shows Best Practices 96.
Live 404 on mobile, Lighthouse 13.5 at 2026-11-29T19:46Z, load step: Perf 100, A11y 100, FCP 0.9 s, LCP 1.0 s, TBT 10 ms, CLS 0.002 ([lh-live-404-summary.json](docs/evidence/lighthouse/lh-live-404-summary.json)).

## Screenshots

- 404 page, phone 375 px (Band fold closed, search in the open): [docs/screenshots/404-375.png](docs/screenshots/404-375.png)
- 404 page, phone 390 px: [docs/screenshots/404-390.png](docs/screenshots/404-390.png)
- 404 page, laptop 1280 px: [docs/screenshots/404-1280.png](docs/screenshots/404-1280.png)
- Home, phone 390 px: [docs/screenshots/home-390.png](docs/screenshots/home-390.png)
- Home, laptop 1280 px: [docs/screenshots/home-1280.png](docs/screenshots/home-1280.png)

## Three visits, three broken addresses

One browser profile on the live site opens `/abuot`, then `/weather/mooon`, then `/zz-nonsense-qq`. Every visit answers HTTP 404; the heading counts the nights of silence ("night 2", "night 3").

![Visits 1, 2 and 3 to three broken URLs side by side](docs/evidence/visits-1-3.png)

Made by [tests/tools/c7-evidence.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/c7-evidence.mjs) (see Evidence below).

## Key source files

| File | What it does |
|---|---|
| [public/404.html](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/404.html) | The 404 page: receiver markup, nearest-page list, no-JS fallback |
| [public/js/receiver.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/js/receiver.js) | Dial, stations, fragments, desk lamp, OFF AIR stamp |
| [public/js/guess.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/public/js/guess.js) | Typo and old-route matching for "closest pages" |
| [functions/_middleware.js](https://github.com/Tharun2075/radio-dead-letter/blob/main/functions/_middleware.js) | Forces status 404 and writes the no-JS guesses server-side |
| [tests/status.sh](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/status.sh) | Every broken path 404 with marker, real pages 200 |
| [tests/guess.test.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/guess.test.mjs) | 38 guess cases and the honest-label rule |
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

## Evidence

### Three wrong addresses, visits 1 to 3 (live)

Generated by `node tests/tools/visits-table.mjs https://radio-dead-letter.pages.dev` on 2026-11-29T20:19Z (fresh profile per address, 390 px; then one profile across all three). Pasted from [docs/evidence/visits.md](docs/evidence/visits.md), not hand-typed; script [tests/tools/visits-table.mjs](tests/tools/visits-table.mjs).

| path | visit | HTTP | frequency | heading | fragment (first ~10 words) | intercepted letters | search / footer |
|---|---|---|---|---|---|---|---|
| /weather/mooon | 1 | 404 | 403.2 kHz | Dead air on 403.2 kHz: the page at this address was not found. | This is Radio Dead Letter on four hundred and four … | none shown | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /weather/mooon | 2 | 404 | 403.2 kHz | Dead air again · night 2: this page was not found. | Tonight's first letter is for a house on Quarry Road. … | 1 forwarded: Testing the frequency, 29 Nov. Still hearing static on this … | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /weather/mooon | 3 | 404 | 403.2 kHz | Dead air again · night 3: this page was not found. | To the bakery that moved: your sourdough starter is in … | 2 forwarded: Heard you loud and clear on 404 kHz. | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /cats/are/liquid | 1 | 404 | 402.6 kHz | Dead air on 402.6 kHz: the page at this address was not found. | If you wrote to the school on the hill, it … | none shown | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /cats/are/liquid | 2 | 404 | 402.6 kHz | Dead air again · night 2: this page was not found. | The engineer says the transmitter has one more hour in … | 1 forwarded: Testing the frequency, 29 Nov. Still hearing static on this … | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /cats/are/liquid | 3 | 404 | 402.6 kHz | Dead air again · night 3: this page was not found. | Forwarding bulletin: everything you could not find was moved somewhere. … | 2 forwarded: Heard you loud and clear on 404 kHz. | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /abuot | 1 | 404 | 401.8 kHz | Dead air on 401.8 kHz: the page at this address was not found. | I am leaving the dial lamp on. If you are … | none shown | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /abuot | 2 | 404 | 401.8 kHz | Dead air again · night 2: this page was not found. | This is Nila, night operator, signing off at four minutes … | 1 forwarded: Testing the frequency, 29 Nov. Still hearing static on this … | Scan the band (search this site) / Transmitter log: built in 24 h … |
| /abuot | 3 | 404 | 401.8 kHz | Dead air again · night 3: this page was not found. | This is Radio Dead Letter on four hundred and four … | 2 forwarded: Heard you loud and clear on 404 kHz. | Scan the band (search this site) / Transmitter log: built in 24 h … |

#### One listener, three wrong addresses in a row

Same profile, addresses visited in turn twice: 6 different fragments in 6 stops (a fragment repeats only after all 12 are heard).

| stop | path | fragment | first ~10 words |
|---|---|---|---|
| 1 | /weather/mooon | FRAGMENT 1 of 12 | This is Radio Dead Letter on four hundred and four … |
| 2 | /cats/are/liquid | FRAGMENT 7 of 12 | If you wrote to the school on the hill, it … |
| 3 | /abuot | FRAGMENT 11 of 12 | I am leaving the dial lamp on. If you are … |
| 4 | /weather/mooon | FRAGMENT 2 of 12 | Tonight's first letter is for a house on Quarry Road. … |
| 5 | /cats/are/liquid | FRAGMENT 8 of 12 | The engineer says the transmitter has one more hour in … |
| 6 | /abuot | FRAGMENT 12 of 12 | This is Nila, night operator, signing off at four minutes … |

On every row the frequency on the strip is the same address's dead frequency named in the first heading. Letters are real notes left by listeners in the guestbook, read from the live feed.

Everything below was collected from real browser data. Scripts: [tests/evidence.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/evidence.mjs), [tests/evidence-c4.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/evidence-c4.mjs), [tests/tools/c7-evidence.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/c7-evidence.mjs) (live site, Chrome DevTools Protocol: `CDP_URL=http://127.0.0.1:<port> node tests/tools/c7-evidence.mjs https://radio-dead-letter.pages.dev docs/evidence`), [tests/console-proof.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/console-proof.mjs) and [tests/tools/lh-live-404.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/lh-live-404.mjs). Index with tables: [docs/evidence/README.md](docs/evidence/README.md); more tables: [docs/evidence/C4.md](docs/evidence/C4.md).

| What | Result | File |
|---|---|---|
| Lint | eslint 10 (@eslint/js recommended) and stylelint 18 (stylelint-config-standard) over scripts, server functions, tests and CSS: 0 errors, 0 warnings | [tests/results/lint.txt](tests/results/lint.txt) |
| Lighthouse on the live 404 | `/weather/mooon` answers status 404; Perf 100 and A11y 100 on load; A11y, Best Practices and SEO 100 on the page after load | [lh-live-404-summary.json](docs/evidence/lighthouse/lh-live-404-summary.json), [lh-live-404.html](docs/evidence/lighthouse/lh-live-404.html), [.json](docs/evidence/lighthouse/lh-live-404.json) |
| Console | 0 script errors; the one red line is Chrome's own report of the real 404 status | [console-script-errors.png](docs/evidence/console-script-errors.png), [.json](docs/evidence/console-script-errors.json) |
| Three broken URLs, one browser | all HTTP 404; the heading moves to night 2 and night 3 | [visits-1-3.png](docs/evidence/visits-1-3.png), [table](docs/evidence/README.md#three-broken-urls) |
| Network, cold cache, 1280 px | 17 requests, 78.8 KB, first paint about 340 ms | [console-network-1280.png](docs/evidence/console-network-1280.png), [.json](docs/evidence/console-network-1280.json) |
| Network, cold cache, 375 px | same page at phone width | [console-network-375.png](docs/evidence/console-network-375.png), [.json](docs/evidence/console-network-375.json) |
| Slow 4G (562.5 ms, 1474.56 kbps down), 375 px, 3 runs | 62.8-62.9 KB, first paint 1.42-1.43 s, load 2.06 s | [weight-slow4g.json](docs/evidence/weight-slow4g.json) |
| 404 document first in every load | network dumps for /abuot, /weather/mooon, /zz-nonsense-qq | [network-abuot.txt](docs/evidence/network-abuot.txt), [network-weather-mooon.txt](docs/evidence/network-weather-mooon.txt), [network-zz-nonsense-qq.txt](docs/evidence/network-zz-nonsense-qq.txt) |
| Leave a letter | posted through the real form, API answered 201, note listed | [guestbook-post.png](docs/evidence/guestbook-post.png), [.json](docs/evidence/guestbook-post.json) |
| Forwarded letter | second visit: Nila forwards the earlier listener's note | [forwarded-letter.png](docs/evidence/forwarded-letter.png) |
| Needle and lamp | far from a station: lamp off, full static; on a station: lamp lit | [needle-far.png](docs/evidence/needle-far.png), [needle-near.png](docs/evidence/needle-near.png) |
| Works offline | the service worker serves the 404 page, the offline note shows, the dial is there | [offline-reload.png](docs/evidence/offline-reload.png), [.json](docs/evidence/offline-reload.json) |
| Typo and short search | `/abuot` -> About; a 3-letter search ("abo") | [section](docs/evidence/README.md#typo-and-short-search), [search-abo.png](docs/evidence/search-abo.png) |
| Layout | no sideways scroll, no label overlap at 375/390/1280; 375 px header <=150 px with Home, Back, Search, Sound and the Band fold (languages) | [tests/results/e2e.json](tests/results/e2e.json), [fold-375.png](docs/evidence/fold-375.png), [dial-1280.png](docs/evidence/dial-1280.png) |
| Contrast | every text colour on every background | [section](docs/evidence/README.md#contrast-wcag-21-aa-body-text-needs-451) |
| Keyboard and motion | tab order on /abuot; reduced motion for the needle and the stamp | [tab order](docs/evidence/README.md#tab-order-on-abuot-first-30-stops), [reduced-motion.png](docs/evidence/reduced-motion.png), [C4.md](docs/evidence/C4.md) |
| Buttons | 65 buttons on 8 pages share one computed style | [buttons-computed.tsv](docs/evidence/buttons-computed.tsv) |
| The 13th fragment | opened by click and by Enter; "SIGNED OFF" stamp and the operator's last words | [C4.md](docs/evidence/C4.md) |
| Colours | every image linked here and in README checked against the brand tokens | [video-colours.md](docs/evidence/video-colours.md#readme-and-judge-pack-images), [four-panel.png](docs/evidence/four-panel.png), [docs/brand.md](docs/brand.md) |
| Brand lock | `BRAND.lock` v1 (approved) is in the repo; `brand-check` passes, 0 off-lock colours in 43 files (404 page, real pages, CSS, favicon, image scripts) | [brand-check.txt](docs/evidence/brand-check.txt), [BRAND.lock](BRAND.lock), [docs/brand.md](docs/brand.md#brand-lock-status) |
| Computed styles, favicon | body, h1 and button on the 404 page and home; favicon at 32/16 px | [section](docs/evidence/README.md#computed-styles), [favicon-32.png](docs/evidence/favicon-32.png) |

Total transfer: 78.8 KB on a cold cache. On Slow 4G the page loads in 2.06 s.
