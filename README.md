# Radio Dead Letter, 404 kHz

Radio Dead Letter: a 404 page that is the receiver of a station that went silent.
Built for the 404 Hackathon (haX.baby), world: Haunted / The Last Transmission.

- Live: https://radio-dead-letter.pages.dev
- Broken URL to try: https://radio-dead-letter.pages.dev/weather/mooon
- Judge pack (links, curl checks, test numbers): [JUDGE-PACK.md](JUDGE-PACK.md)
- Source: https://github.com/Tharun2075/radio-dead-letter

## Demo video

[Watch the 57 s demo](https://radio-dead-letter.pages.dev/demo/radio-dead-letter-60s.mp4) (silent, captions burned in; also on the About page).

- 0:03 a nonsense URL returns a real HTTP 404
- 0:14 the dial and the guess list find the closest real pages
- 0:26 a typo (/abuot) recovers to About; 0:32 English, Hindi, Telugu
- 0:37 below 400.0 kHz the secret opens; 0:45 the same page on a phone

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

Tests:

    npm test                                               # guess unit tests (30 typo and old-route cases)
    bash tests/status.sh https://radio-dead-letter.pages.dev   # 25 bad paths answer 404, 14 real paths answer 200
    CDP_URL=http://127.0.0.1:<port> node tests/e2e.mjs https://radio-dead-letter.pages.dev   # 27 browser checks + axe

## Screenshots

| | Phone, 390 px | Laptop, 1280 px |
|---|---|---|
| 404 page (`/weather/mooon`) | ![404 on a phone](docs/screenshots/404-390.png) | ![404 on a laptop](docs/screenshots/404-1280.png) |
| Home | ![home on a phone](docs/screenshots/home-390.png) | ![home on a laptop](docs/screenshots/home-1280.png) |

Colours and fonts: [docs/brand.md](docs/brand.md).

## How it works

Cloudflare Pages serves `public/404.html` with a real HTTP 404 for every unknown path.
`js/guess.js` matches your address against the site map (normalising, Levenshtein spelling distance,
word overlap, aliases and old routes). The receiver lays those guesses out on the dial. A service worker
keeps the 404 page and its files so it still works offline. The guestbook is a Pages Function over KV.
Plain HTML, CSS and JavaScript modules: no framework, no build step, no analytics, no trackers.

## Side quests (all six)

1. Guestbook of the lost: "Messages left on this frequency", text and time only, deleted after 90 days.
2. It knows the way back: the dial and the plain list of the 3 closest pages.
3. Sound with a mute: radio static made with Web Audio, silent until you press Sound; the button stays visible.
4. Works offline: the service worker serves the saved 404 page and says you are offline.
5. Secret with a visible hint: "something still breathes below 400.0" — tune all the way down for the 13th fragment.
6. Lost in three languages: English, हिंदी and తెలుగు on the 404 page.

## Story

See [STORY.md](STORY.md).

## Tests run

Saved output from the live site, 29 Nov 2026:

- [tests/results/status.txt](tests/results/status.txt): 25 nonsense paths answer 404, 14 real paths answer 200 (39/39).
- [tests/results/e2e.txt](tests/results/e2e.txt): 27/27 browser checks (sound, languages, secret by Home and by Page Down,
  Tab path, phone dial strip above the fold, live filter, "No close match" list, reduced motion, JavaScript off, offline, 0 console errors).
- [docs/reports/axe-404.txt](docs/reports/axe-404.txt): axe-core 4.13 on a 404 path, 0 violations at 390 px and 1280 px.
- [docs/reports/lighthouse-404-mobile.txt](docs/reports/lighthouse-404-mobile.txt): Lighthouse mobile on a 404 path,
  Performance 100, Accessibility 100, Best Practices 96, SEO 54 (the page is noindex and answers 404 on purpose; [full report](docs/reports/lighthouse-404-mobile.report.html)).
- `npm test`: 30-case guess set. Tested by the team only.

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

prototype built in 24 h for 404 Hackathon haX.baby by team Dead Letter Office (Dr. Tharun Reddy Kandukuri)
