# Judge pack: Radio Dead Letter, 404 kHz

Radio Dead Letter is a night station that went silent mid-sentence. Every missing page on this site is its dead frequency, 404 kHz: tune the dial, hear the static, and Nila, the last operator, reads out the address you typed and points you to the three pages you most likely meant.

| What | Link |
|---|---|
| Live site | https://radio-dead-letter.pages.dev |
| A broken URL (start here) | https://radio-dead-letter.pages.dev/weather/mooon |
| Nonsense URL (no close match) | https://radio-dead-letter.pages.dev/zzqxkv |
| Source code | https://github.com/Tharun2075/radio-dead-letter |
| Story | [STORY.md](STORY.md) |
| Demo video | [radio-dead-letter-60s.mp4](https://radio-dead-letter.pages.dev/demo/radio-dead-letter-60s.mp4) (56 s, page sound after 0:09, also on /about/), timestamps below |

## Demo video timestamps

- 0:03 a nonsense URL returns a real HTTP 404; 0:06 Nila quotes the typed word
- 0:09 the optional sound toggle (muted by default); the page's own sound starts here
- 0:11 the dial and the guess list find the closest real pages; 0:19 a second visit continues the story
- 0:22 English, Hindi, Telugu; 0:27 a typo (/abuot) recovers to About
- 0:33 the riddle; 0:39 below 400.0 kHz the secret opens; 0:42 SIGNED OFF; 0:46 the same page on a phone; 0:51 end card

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

## Test results (live site, 29 Nov 2026)

| Test | Result | Target | Saved output |
|---|---|---|---|
| Status script | 39/39 (25 nonsense paths 404, 14 real 200) | all pass | [tests/results/status.txt](tests/results/status.txt) |
| Browser checks (Playwright, 375/390/1280 + no-JS) | 46/46 (cycle 6) | all pass | [tests/results/e2e.txt](tests/results/e2e.txt) |
| axe-core 4.13 on a 404 path | 0 violations (390 px and 1280 px) | 0 serious/critical | [docs/reports/axe-404.txt](docs/reports/axe-404.txt) |
| Lighthouse 13.5 mobile, 404 path | Perf 100, A11y 100, Best Practices 96, SEO 54 | Perf >= 90, A11y >= 95 | [docs/reports/lighthouse-404-mobile.txt](docs/reports/lighthouse-404-mobile.txt) |
| Lighthouse, home and 404, mobile and desktop | Perf 99-100, A11y 100 on all four | Perf >= 90, A11y >= 95 | [docs/reports/lighthouse-summary.txt](docs/reports/lighthouse-summary.txt) |
| Guess unit tests | 30 typo and old-route cases, >= 27/30 top-1 | all pass | `npm test` (local server, no network); `npm run test:live` for the live site |

SEO 54 and Best Practices 96 are by design: the 404 page is noindex, answers 404, and Chrome logs that 404 status.
LCP 1.0 s, CLS 0.059, TBT 0 ms on mobile.

## Screenshots

- 404 page, phone 390 px: [docs/screenshots/404-390.png](docs/screenshots/404-390.png)
- 404 page, laptop 1280 px: [docs/screenshots/404-1280.png](docs/screenshots/404-1280.png)
- Home, phone 390 px: [docs/screenshots/home-390.png](docs/screenshots/home-390.png)
- Home, laptop 1280 px: [docs/screenshots/home-1280.png](docs/screenshots/home-1280.png)

## Three visits, one broken address

The same fresh browser opens `/abuot` three times. Every visit answers HTTP 404; the heading counts the nights of silence.

![Visits 1, 2 and 3 to /abuot side by side](docs/evidence/visits-1-3.png)

Made by [tests/tools/visits-1-3.mjs](https://github.com/Tharun2075/radio-dead-letter/blob/main/tests/tools/visits-1-3.mjs).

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

Radio Dead Letter was a small night station that read out letters nobody could deliver. Every night at
404 kHz, the operator, Nila, read them aloud.
One night the station went silent, mid-sentence.

On this site, a missing page is that dead frequency. When you type an address that does not exist,
you land on the station's old receiver. It still does the one job it always did: it forwards lost
things. It tells you plainly that the page is not here, and the dial puts the pages you most likely
meant closest to your dead frequency, so a small turn finds your page.

Each wrong address brings in a different fragment of the final broadcast, so a third visit still
surprises. Twelve fragments are easy to find. The thirteenth is hidden: a red-ink note says something
still breathes below 400.0. Turn the dial all the way down and you hear the last thing Nila said.

You can leave a message on the frequency for the next lost visitor. Messages fade after ninety days,
like the signal did.

We built it with plain HTML, CSS and JavaScript, no framework. Cloudflare Pages serves a real 404 page,
a small function keeps the guestbook, Web Audio makes the static, and a service worker keeps the receiver
working offline.

Claude Code wrote code, copy and tests with us; Gemini drafted the first Hindi and Telugu lines and
receiver parts. Next we would add more fragments and voice for the operator.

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
