# Evidence (collected from https://radio-dead-letter.pages.dev on 2026-11-29T15:22:51.928Z)

## Three broken URLs

| Visit | URL | HTTP | Top suggestion | Ghost ticks | "You again" line | 1280 px | 375 px |
|---|---|---|---|---|---|---|---|
| 1 | `/abuot` | 404 | About this receiver | 0 | no | [png](broken-1-1280.png) | [png](broken-1-375.png) |
| 2 | `/shows/tonite` | 404 | Night schedule | 0 | yes | [png](broken-2-1280.png) | [png](broken-2-375.png) |
| 3 | `/xyz-no-such-page` | 404 | Radio Dead Letter, 404 kHz | 2 | yes | [png](broken-3-1280.png) | [png](broken-3-375.png) |

What changed between visits: visit 1 is a first-time visit (no "You again" line, no ghost ticks); visit 2 adds the "You again" line and lists the earlier lost frequency; from visit 3 the dial also draws a ghost tick for each earlier lost path. The top suggestion follows each typo.

## Typo and short search

- `/abuot` top suggestions: About this receiver -> /about/; The last night -> /archive/last-night/; Night schedule -> /schedule/
### Case and trailing-slash typos (C8, `tests/guess.test.mjs`, 4/4 case-and-slash cases)

| Typed address | Top suggestion | Link | Reason |
|---|---|---|---|
| `/Archive/` | Broadcast archive | /archive/ | exact (case ignored) |
| `/About/` | About this receiver | /about/ | exact (case ignored) |
| `/SCHEDULE` | Night schedule | /schedule/ | exact (case ignored) |
| `/operators//` | The operators | /operators/ | exact (extra slash ignored) |

Raw output: `tests/results/guess-case-slash.txt` (written by `npm run test:guess`). On the live Cloudflare site `/operators//` already answers 200 with the operators page (Pages folds the extra slash), so the guesser only matters for it on hosts that answer 404; the other three answer 404 live and show the suggestion.

- Search "abo" (3 letters): live text "About this receiver"; links: About this receiver -> /about/ ([png](search-abo.png))

## Tab order on /abuot (first 30 stops)

1. a "Skip to content"
2. a#rdl-home "Home"
3. a#rdl-back "Back (no earlier page: home)"
4. input#rdl-q ""
5. button "Search"
6. button#rdl-sound "Sound: off"
7. button "EN"
8. button "हिंदी"
9. button "తెలుగు"
10. a "About this receiver"
11. a "The last night"
12. a "Night schedule"
13. input#rdl-dial "50"
14. button#rdl-hint "Below 400.0, where the numbers run out, something "
15. button#rdl-seek-prev "Seek ◀"
16. button#rdl-seek-next "Seek ▶"
17. a "Tune in"
18. input#rdl-note-text ""
19. button "Leave message"
20. a "source code on GitHub"
21. a "licence (MIT) on GitHub"
22. a "transmitter room: about this site, tests and repor"
23. body "Skip to content RADIO DEAD LETTER · 404 kHz · OFF "
24. a "Skip to content"
25. a#rdl-home "Home"
26. a#rdl-back "Back (no earlier page: home)"
27. input#rdl-q ""
28. button "Search"
29. button#rdl-sound "Sound: off"
30. button "EN"

## Computed styles

| Page | Element | font-family | size | weight | colour | background | line-height |
|---|---|---|---|---|---|---|---|
| `/abuot` | body | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 17px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 26.35px |
| `/abuot` | h1 | Oswald, "Arial Narrow", sans-serif | 44px | 500 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 48.4px |
| `/abuot` | a#rdl-home "Home" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | a#rdl-back "Back (no earlier pag" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button "Search" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button#rdl-sound "Sound: off" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button "EN" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(212, 174, 98) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button "हिंदी" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button "తెలుగు" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/abuot` | button#rdl-hint "Below 400.0, where t" | "Courier Prime", "Courier New", monospace | 14px | 400 | rgb(244, 100, 84) | rgba(0, 0, 0, 0) | 18.2px |
| `/abuot` | button#rdl-seek-prev "Seek ◀" | "Courier Prime", "Courier New", monospace | 15.2px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 15.2px |
| `/abuot` | button#rdl-seek-next "Seek ▶" | "Courier Prime", "Courier New", monospace | 15.2px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 15.2px |
| `/abuot` | button "Leave message" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | body | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 17px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 26.35px |
| `/` | h1 | Oswald, "Arial Narrow", sans-serif | 44px | 500 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 48.4px |
| `/` | a#rdl-home "Home" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | a#rdl-back "Back" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | button "Search" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | button#rdl-sound "Sound: off" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | button "EN" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(212, 174, 98) | rgba(0, 0, 0, 0) | 15px |
| `/` | button "हिंदी" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | button "తెలుగు" | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |

## Console and network on /abuot (fresh profile)

| Width | Requests | Transferred KB | Unexpected console errors | Expected 404 line | Console warnings | Dump |
|---|---|---|---|---|---|---|
| 1280 | 17 | 76.5 | 0 | 1 | 0 | [txt](network-1280.txt) |
| 375 | 17 | 76.1 | 0 | 1 | 0 | [txt](network-375.txt) |

Expected line: Chrome always logs "Failed to load resource: the server responded with a status of 404" for the 404 document itself. That status is the point of the page, so it is counted in its own column and not as an error. The first row of each dump is the 404 document and its own transfer size.

## Reduced motion

- Stamp at pos 50: animation none, hidden=false ([png](reduced-motion.png))

## Dial labels and favicon

- 1280 px dial: [dial-1280.png](dial-1280.png)
- Favicon at 32 px and 16 px on light and dark: [favicon-32.png](favicon-32.png)

## Contrast (WCAG 2.1, AA body text needs 4.5:1)

| Text | on | Ratio | AA |
|---|---|---|---|
| ink #EDE6D3 | bg #0F0E0C | 15.49:1 | pass |
| ink #EDE6D3 | surface #1B1916 | 14.08:1 | pass |
| ink #EDE6D3 | tint #2A1513 | 13.88:1 | pass |
| muted #A8A090 | bg #0F0E0C | 7.44:1 | pass |
| muted #A8A090 | surface #1B1916 | 6.76:1 | pass |
| muted #A8A090 | tint #2A1513 | 6.66:1 | pass |
| accent #F46454 | bg #0F0E0C | 6.25:1 | pass |
| accent #F46454 | surface #1B1916 | 5.68:1 | pass |
| accent #F46454 | tint #2A1513 | 5.59:1 | pass |
| brass #D4AE62 | bg #0F0E0C | 9.22:1 | pass |
| brass #D4AE62 | surface #1B1916 | 8.38:1 | pass |
| brass #D4AE62 | tint #2A1513 | 8.25:1 | pass |
| success #8CC79A | bg #0F0E0C | 9.88:1 | pass |
| success #8CC79A | surface #1B1916 | 8.98:1 | pass |
| success #8CC79A | tint #2A1513 | 8.85:1 | pass |
