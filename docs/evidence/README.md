# Evidence (collected from https://radio-dead-letter.pages.dev on 2026-11-29T13:38:18.074Z)

## Three broken URLs

| Visit | URL | HTTP | Top suggestion | Ghost ticks | "You again" line | 1280 px | 375 px |
|---|---|---|---|---|---|---|---|
| 1 | `/abuot` | 404 | About this receiver | 0 | no | [png](broken-1-1280.png) | [png](broken-1-375.png) |
| 2 | `/shows/tonite` | 404 | Night schedule | 0 | yes | [png](broken-2-1280.png) | [png](broken-2-375.png) |
| 3 | `/xyz-no-such-page` | 404 | Radio Dead Letter, 404 kHz | 2 | yes | [png](broken-3-1280.png) | [png](broken-3-375.png) |

What changed between visits: visit 1 is a first-time visit (no "You again" line, no ghost ticks); visit 2 adds the "You again" line and lists the earlier lost frequency; from visit 3 the dial also draws a ghost tick for each earlier lost path. The top suggestion follows each typo.

## Typo and short search

- `/abuot` top suggestions: About this receiver -> /about/; The last night -> /archive/last-night/; Night schedule -> /schedule/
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
14. button#rdl-hint "something still breathes below 400.0: turn the dia"
15. button#rdl-seek-prev "Seek ◀"
16. button#rdl-seek-next "Seek ▶"
17. a "Tune in"
18. input#rdl-note-text ""
19. button "Leave message"
20. a "Source code on GitHub"
21. a "About, tests and reports"
22. body "Skip to content RADIO DEAD LETTER · 404 kHz · OFF "
23. a "Skip to content"
24. a#rdl-home "Home"
25. a#rdl-back "Back (no earlier page: home)"
26. input#rdl-q ""
27. button "Search"
28. button#rdl-sound "Sound: off"
29. button "EN"
30. button "हिंदी"

## Computed styles

| Page | Element | font-family | size | weight | colour | background | line-height |
|---|---|---|---|---|---|---|---|
| `/abuot` | body | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 17px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 26.35px |
| `/abuot` | h1 | Oswald, "Arial Narrow", sans-serif | 44px | 500 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 48.4px |
| `/abuot` | button | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 15px | 400 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 15px |
| `/` | body | system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", sans-serif | 17px | 400 | rgb(237, 230, 211) | rgb(15, 14, 12) | 26.35px |
| `/` | h1 | Oswald, "Arial Narrow", sans-serif | 44px | 500 | rgb(237, 230, 211) | rgba(0, 0, 0, 0) | 48.4px |
| `/` | button | Arial | 13.3333px | 400 | rgb(255, 255, 255) | rgb(107, 107, 107) | normal |

## Console and network on /abuot (fresh profile)

| Width | Requests | Transferred KB | Unexpected console errors | Expected console lines | Dump |
|---|---|---|---|---|---|
| 1280 | 17 | 72.3 | 0 | 1 (expected: the document's own 404 status) | [txt](network-1280.txt) |
| 375 | 17 | 72.1 | 0 | 1 (expected: the document's own 404 status) | [txt](network-375.txt) |

The one expected console line is the browser logging the 404 status of the page itself (that is the point of the page); the first row of each dump is the 404 document and its own transfer size.

## Reduced motion

- Stamp at pos 50: animation none, hidden=false ([png](reduced-motion.png))

## Dial labels and favicon

- 1280 px dial: [dial-1280.png](dial-1280.png)
- Favicon at 32 px and 16 px on white and dark: [favicon-32.png](favicon-32.png)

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

## Cycle 4

Cycle 4 proof (buttons, network dumps for /abuot, /weather/mooon, /zz-nonsense-qq, visits 1-3, the 13th fragment, reduced motion, 375 px fold, video colours): [C4.md](C4.md). Four-panel image: [four-panel.png](four-panel.png).

Cycle 5 video (re-recorded in the lock accent #F46454, story chain and SIGNED OFF shown, 58.6 s, silent): colour table [video-colours.md](video-colours.md); the four-panel image is cut from this video.
