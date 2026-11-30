# Radio Dead Letter, 404 kHz

Every wrong address has its own dead frequency, and the pages you most likely meant sit nearest it on the dial; lost visitors leave letters there for the next one. On Radio Dead Letter the tuning dial is the "did you mean": a small turn finds your page. Behind it is a night station that went silent mid-sentence: tune the dial, hear the static, and Nila, the last operator, reads out the address you typed and names the three pages you most likely meant.

- Live: https://radio-dead-letter.pages.dev
- Broken URL to try: https://radio-dead-letter.pages.dev/weather/mooon
- Judge pack (links, curl checks, test numbers): [JUDGE-PACK.md](JUDGE-PACK.md)
- Source: https://github.com/Tharun2075/radio-dead-letter

## Story

Radio Dead Letter was a small night station that read out letters nobody could deliver. Every night at 404 kHz, the operator, Nila, read them aloud. One night the station went silent, mid-sentence.
On this site, a missing page is that dead frequency: a wrong address lands you on the station's old receiver, which still forwards lost things.
Each wrong address brings in a different fragment of the final broadcast; the thirteenth sits below 400.0 kHz.
The full story: [STORY.md](STORY.md).

## Demo video

[Watch the 56 s demo](https://radio-dead-letter.pages.dev/demo/radio-dead-letter-60s.mp4) (captions burned in; the page's own sound starts after the toggle at 0:08, muted by default; also on the About page).

- 0:03 a broken URL (/weather/mooon) returns a real HTTP 404; 0:06 Nila quotes the typed word
- 0:08 the optional sound toggle (muted by default); 0:11 the dial and the guess list find the closest real pages
- 0:20 a second visit continues the story (0:22 "night 2 of the silence"); 0:23 English, Hindi, Telugu
- 0:27 a typo (/abuot) recovers to About; 0:33 the riddle; 0:37 below 400.0 kHz the secret opens
- 0:39 the 13th fragment, SIGNED OFF; 0:42 the heading says the station has signed off; 0:46 the same page on a phone; 0:52 end card

## How it helps when you are lost

- It says what happened in plain words and gives the 3 pages you most likely meant.
- Home, Back and Search are always at the top, on the first screen even on a 375 px phone, styled as receiver preset keys. Back with no history takes you home. On phones the language choice folds behind "Band ▾".
- The dial puts the closest pages nearest your dead frequency, so turning it a little finds the right one.

## How to run

From a fresh clone, three commands (Node 22.22+, 24.15+ or 26, the range stylelint 18 and eslint 10 accept; `.nvmrc` pins 22; verified on Node 26):

    git clone https://github.com/Tharun2075/radio-dead-letter.git
    cd radio-dead-letter
    npx wrangler pages dev public      # open http://localhost:8788/any/wrong/path

Any static server also works (`npx http-server public`); the guestbook then saves on your device only.

Tests, from the same fresh clone. Needs: Node 22.22+, 24.15+ or 26 (`nvm use` reads `.nvmrc`); verified on Node 26 (no Python), `npm install` (dev only: Playwright and axe-core),
and `npx playwright install chromium` once (the browser the e2e checks use).

    npm install
    npx playwright install chromium
    npm test                           # local: starts tests/serve.mjs, runs status + guess + browser checks, stops it
    npm run test:live                  # same status + browser checks against https://radio-dead-letter.pages.dev
    npm run test:guess                 # guess unit tests only (38 cases: 34 typo, old-route and wrong-word cases 34/34 top-1, 34/34 top-3, gate: at least 31 of 34 top-1, each with its expected label (close spelling, same word, old address or no close match); plus 4 case and trailing-slash typos /Archive/, /About/, /SCHEDULE, /operators// 4/4 case-and-slash cases)
    npm run test:status                # 25 bad paths answer 404, 14 real paths answer 200 (live site by default)
    npm run test:e2e                   # browser checks at 375, 390 and 1280 px, plus axe (live by default)

`npm test` ends with 39/39 status checks, the guess tests passing, 82/82 browser checks, check-counts passing and this summary:

    == summary ==
    PASS status
    PASS guess
    PASS e2e

`npm test` serves `public/` with a Node-only stand-in for Pages (`tests/serve.mjs`: 404.html with status 404 for unknown
paths, a fake `/api/notes`, and `functions/_middleware.js` run on 404s so the no-JS guesses appear). `npm run serve` starts
the same server on port 8417.

How the browser tests find Chrome: with no setting, `tests/e2e.mjs` launches the Chromium that
`npx playwright install chromium` downloaded. To use a Chrome you already run instead, start it with
`--remote-debugging-port=<port>` and set `CDP_URL=http://127.0.0.1:<port>`. axe-core comes from
`node_modules/axe-core` (or `AXE_JS=/path/to/axe.min.js`). To point one command at another copy, prefix it with `BASE=http://127.0.0.1:8417`.
If the browser tests say Chromium is missing, run `npx playwright install chromium` once. To use another Chrome or Chromium build, set `CHROME_PATH=/path/to/chrome`.

## Tests run

Saved output from the live site, 29 Nov 2026:

- [tests/results/status.txt](tests/results/status.txt): 25 nonsense paths answer 404, 14 real paths answer 200 (39/39 status checks).
- [tests/results/e2e.txt](tests/results/e2e.txt): 82/82 browser checks at 375, 390 and 1280 px, including JavaScript off (sound, languages, secret by Home and by Page Down,
  Tab path, phone dial strip above the fold, live filter, "No close match" list, reduced motion, JavaScript off, offline, 0 console errors).
- [docs/reports/axe-404.txt](docs/reports/axe-404.txt): axe-core 4.14.1 on a 404 path, 0 violations at 390 px and 1280 px.
- [docs/reports/lighthouse-summary.txt](docs/reports/lighthouse-summary.txt): Lighthouse category scores for home and a 404 path,
  mobile and desktop ([404 mobile detail](docs/reports/lighthouse-404-mobile.txt); SEO points are lost on purpose: the 404 page is noindex and answers 404).
  Live 404 run (Lighthouse 13.5, `/weather/mooon`, status 404): performance 100 on load; accessibility, best practices
  and SEO 100 on the page after load ([report](docs/evidence/lighthouse/lh-live-404.html), [json](docs/evidence/lighthouse/lh-live-404.json)).
- [docs/evidence/brand-check.txt](docs/evidence/brand-check.txt): the colour lock [BRAND.lock](BRAND.lock) (9 colours, see [docs/brand.md](docs/brand.md))
  is in the repo and `brand-check` passes: 0 off-lock colours in 43 files (404 page, real pages, CSS, favicon, image scripts).
- [docs/evidence/C4.md](docs/evidence/C4.md): tables: every button's computed style, network dumps for three broken
  paths, the visit 1-3 story chain, the signed-off 13th fragment, reduced motion and the 375 px fold.
- [JUDGE-PACK.md](JUDGE-PACK.md#evidence): one evidence table from the live site: three visits, console and network,
  Slow 4G weight, a real guestbook post and an offline reload.
- [docs/evidence/console-script-errors.png](docs/evidence/console-script-errors.png) ([.json](docs/evidence/console-script-errors.json)): the only red line in the console on a 404 load is the browser's own network log of the 404 status we send on purpose; filtered to script errors, the count is 0 (made with Playwright by `tests/console-proof.mjs`).
- Home page header and site menu at 1280 and 390 px, English and Hindi: [1280 en](docs/evidence/home-1280-en.png), [1280 hi](docs/evidence/home-1280-hi.png), [390 en](docs/evidence/home-390-en.png), [390 hi](docs/evidence/home-390-hi.png).
- [tests/results/lint.txt](tests/results/lint.txt): `npm run lint`, eslint (@eslint/js recommended) and stylelint (stylelint-config-standard) over the scripts, server functions, tests and CSS: 0 errors, 0 warnings.
- `npm test`: runs everything above locally (lint, status, guess, browser checks) with no network.

## AI tools used and what for

- Claude Code by Anthropic: code, copy, tests, and review of the Hindi and Telugu translations.
- Gemini web (Google): first drafts of the Hindi and Telugu strings and of the receiver pieces
  (`public/js/receiver.js`, `public/receiver.css`, `public/js/sound.js`).

The operator's lines are AI-assisted writing, edited by the team.

## Accessibility

Checked against WCAG 2.2 AA: everything works by keyboard (the dial is a native range input), labels and
live regions for screen readers, reduced motion shows the final state at once, text contrast at least
4.5:1, touch targets at least 44 px. The 404 page is translated into English, Hindi and Telugu; the
other pages' body text is English only. Without JavaScript you still get the explanation, 3 guesses and
Home, Back and Search.

## Data note

The guestbook keeps the note text and the time only: no names, no IP addresses, no cookies, no analytics.
Notes are deleted automatically after 90 days. Your language, sound and fragment choices stay in your
browser only. Written with India's Digital Personal Data Protection Act 2023 in mind.

## Credits and licences

- Code: MIT (see LICENSE).
- Fonts: Oswald and Courier Prime, SIL Open Font License 1.1 (see `public/fonts/OFL.txt`).
- Fonts: Noto Sans Devanagari and Noto Sans Telugu (from google/fonts, subset to their scripts), SIL Open Font License 1.1 (see `public/fonts/OFL-NotoSansDevanagari.txt` and `public/fonts/OFL-NotoSansTelugu.txt`). Only Hindi and Telugu readers download them.
- Sounds: synthesised live with the Web Audio API. Drawings: our own SVG and CSS.
- Test tools, used in development only: Playwright (Apache-2.0), axe-core (MPL-2.0), Lighthouse (Apache-2.0).
- The station, its operator and its broadcasts are fictional.
- Built for the 404 Hackathon (haX.baby); chosen world: Haunted / The Last Transmission.

prototype built in 24 h for 404 Hackathon haX.baby by team Dead Letter Office (Dr. Tharun Reddy Kandukuri)
