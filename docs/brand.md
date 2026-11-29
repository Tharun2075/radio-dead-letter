# Radio Dead Letter: colours and fonts

One dark "valve radio at night" palette. Every colour on the site comes from these nine tokens in `public/style.css`.

| Token | Hex | Used for |
|---|---|---|
| bg | #0F0E0C | page background |
| surface | #1B1916 | header bar, receiver panel, inputs, secret page |
| ink | #EDE6D3 | body text, headings |
| muted | #A8A090 | secondary text: explanation, reasons, hints |
| line | #3A352E | borders, dial scale ticks |
| accent / error | #F0503F | dial needle, focus rings, found fragments, postmark stamp |
| tint | #2A1513 | background of the wrong path and of the secret fragment |
| brass / warn | #D4AE62 | frequency readout, pressed buttons, dial focus, offline note |
| success | #8CC79A | lit bars of the signal meter |

## Fonts (all OFL, files in `public/fonts/`, no font CDN)

| Font | Weight | Used for |
|---|---|---|
| Oswald | 500 | headings, station call sign |
| Courier Prime | 400 | frequency readouts, paths, postmark, fragments |
| system-ui | 400 | body text and controls |

Contrast: ink, muted and brass on bg pass WCAG AA for body text (axe-core reports 0 contrast violations, see `docs/reports/axe-404.txt`).

Note: our in-house `brand-check` tool is still blocked on this repo: it stays blocked until the chair initialises the brand lock for it. The tokens above are the source of truth until then.
