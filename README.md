# Radio Dead Letter, 404 kHz

Radio Dead Letter is a night station that went silent mid-sentence. Every missing page on this site is its dead frequency, 404 kHz: tune the dial, hear the static, and Nila, the last operator, reads out the address you typed and points you to the three pages you most likely meant.

- Live: https://radio-dead-letter.pages.dev
- Broken URL to try: https://radio-dead-letter.pages.dev/weather/mooon
- Judge pack (links, curl checks, test numbers): [JUDGE-PACK.md](JUDGE-PACK.md)
- Source: https://github.com/Tharun2075/radio-dead-letter

## Demo video

[Watch the 56 s demo](https://radio-dead-letter.pages.dev/demo/radio-dead-letter-60s.mp4) (captions burned in; the page's own sound after the toggle at 0:09, muted by default; also on the About page).

- 0:05 a nonsense URL returns a real HTTP 404 and Nila quotes the typed word
- 0:11 the dial and the guess list find the closest real pages; 0:21 a second visit continues the story
- 0:25 English, Hindi, Telugu; 0:30 a typo (/abuot) recovers to About
- 0:35 the riddle, below 400.0 kHz the secret opens; 0:45 fragment 12 of 12, SIGNED OFF; 0:50 the same page on a phone

## How it helps when you are lost

- It says what happened in plain words and gives the 3 pages you most likely meant.
- Home, Back and Search are always at the top. Back with no history takes you home.
- The dial puts the closest pages nearest your dead frequency, so turning it a little finds the right one.

## How to run

From a fresh clone, three commands (needs Node 18+):

    git clone https://github.com/Tharun2075/radio-dead-letter.git
    cd radio-dead-letter
    npx wrangler pages dev public      # open http://localhost:8788/any/wrong/path

Any static server also works (`npx http-server public`); the guestbook then saves on your device only.

Tests, from the same fresh clone. Needs: Node 26 (verified; no Python), `npm install` (dev only: Playwright and axe-core),
and `npx playwright install chromium` once (the browser the e2e checks use).

    npm install
    npx playwright install chromium
    npm test                           # local: starts tests/serve.mjs, runs status + guess + browser checks, stops it
    npm run test:live                  # same status + browser checks against https://radio-dead-letter.pages.dev
    npm run test:guess                 # guess unit tests only (30 typo and old-route cases, >= 27/30 top-1)
    npm run test:status                # 25 bad paths answer 404, 14 real paths answer 200 (live site by default)
    npm run test:e2e                   # browser checks at 375, 390 and 1280 px, plus axe (live by default)

`npm test` serves `public/` with a Node-only stand-in for Pages (`tests/serve.mjs`: 404.html with status 404 for unknown
paths, a fake `/api/notes`, and `functions/_middleware.js` run on 404s so the no-JS guesses appear). `npm run serve` starts
the same server on port 8417.

How the browser tests find Chrome: with no setting, `tests/e2e.mjs` launches the Chromium that
`npx playwright install chromium` downloaded. To use a Chrome you already run instead, start it with
`--remote-debugging-port=<port>` and set `CDP_URL=http://127.0.0.1:<port>`. axe-core comes from
`node_modules/axe-core` (or `AXE_JS=/path/to/axe.min.js`). To point one command at another copy, prefix it with `BASE=http://127.0.0.1:8417`.
If Playwright's own Chromium is missing, `npm test` reuses one already in `~/Library/Caches/ms-playwright`; `CHROME_PATH=/path/to/chrome` forces one.

## Tests run

Saved output from the live site, 29 Nov 2026:

- [tests/results/status.txt](tests/results/status.txt): 25 nonsense paths answer 404, 14 real paths answer 200 (39/39).
- [tests/results/e2e.txt](tests/results/e2e.txt): 39/39 browser checks (sound, languages, secret by Home and by Page Down,
  Tab path, phone dial strip above the fold, live filter, "No close match" list, reduced motion, JavaScript off, offline, 0 console errors).
- [docs/reports/axe-404.txt](docs/reports/axe-404.txt): axe-core 4.13 on a 404 path, 0 violations at 390 px and 1280 px.
- [docs/reports/lighthouse-summary.txt](docs/reports/lighthouse-summary.txt): Lighthouse category scores for home and a 404 path,
  mobile and desktop ([404 mobile detail](docs/reports/lighthouse-404-mobile.txt); SEO points are lost on purpose: the 404 page is noindex and answers 404).
- [docs/evidence/C4.md](docs/evidence/C4.md): cycle 4 proof: every button's computed style, network dumps for three broken
  paths, the visit 1-3 story chain, the signed-off 13th fragment, reduced motion and the 375 px fold.
- `npm test`: runs everything above locally (status, guess, browser checks) with no network.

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
- Sounds: synthesised live with the Web Audio API. Drawings: our own SVG and CSS.
- Test tools, used in development only: Playwright (Apache-2.0), axe-core (MPL-2.0), Lighthouse (Apache-2.0).
- The station, its operator and its broadcasts are fictional.
- Built for the 404 Hackathon (haX.baby); chosen world: Haunted / The Last Transmission.

prototype built in 24 h for 404 Hackathon haX.baby by team Dead Letter Office (Dr. Tharun Reddy Kandukuri)
