# Radio Dead Letter: colours and fonts

One dark "valve radio at night" palette. Every colour on the site comes from these nine tokens in `public/style.css`.

| Token | Hex | Used for |
|---|---|---|
| bg | #0F0E0C | page background |
| surface | #1B1916 | header bar, receiver panel, inputs, secret page |
| ink | #EDE6D3 | body text, headings |
| muted | #A8A090 | secondary text: explanation, reasons, hints |
| line | #3A352E | borders, dial scale ticks |
| accent / error | #F46454 | dial needle, focus rings, found fragments, postmark stamp |
| tint | #2A1513 | background of the wrong path and of the secret fragment |
| brass / warn | #D4AE62 | frequency readout, pressed buttons, dial focus, offline note |
| success | #8CC79A | lit bars of the signal meter |

## Fonts (all OFL, files in `public/fonts/`, no font CDN)

| Font | Weight | Used for |
|---|---|---|
| Oswald | 500 | headings, station call sign |
| Courier Prime | 400 | frequency readouts, paths, postmark, fragments |
| system-ui | 400 | body text and controls |
| Noto Sans Devanagari | 400 | Hindi text (downloaded only when the page shows Hindi, via `unicode-range`) |
| Noto Sans Telugu | 400 | Telugu text (downloaded only when the page shows Telugu, via `unicode-range`) |

The Noto fonts are type only: they add no colour, and the colour lock in `BRAND.lock` is unchanged. Licences: `public/fonts/OFL-NotoSansDevanagari.txt`, `public/fonts/OFL-NotoSansTelugu.txt`. Both load with `font-display: optional`, so the layout never shifts when they arrive.

Contrast: ink, muted and brass on bg pass WCAG AA for body text (axe-core reports 0 contrast violations, see `docs/reports/axe-404.txt`).

## Brand lock status

The lock for this site is the brand-proposal accent **#F46454** (a warm signal red), chosen over the earlier darker red because it keeps WCAG AA contrast on the night background (`bg` #0F0E0C) for focus rings, the needle and the SIGNED OFF stamp. The nine tokens above, accent included, are the source of truth.

The lock file exists: [`BRAND.lock`](../BRAND.lock) (version 1, approved) holds exactly these nine colours, and the generated token files sit in [`brand-tokens/`](../brand-tokens/). Our in-house `brand-check` tool reads that lock and fails on any colour literal not in it. It passes over the whole repo (43 files, 44 colour literals: the 404 page, every real page, the CSS, the favicon and the scripts that render the README images): [brand-check.txt](evidence/brand-check.txt). The only folder it skips is `docs/evidence/lighthouse/`, which is Google Lighthouse's own report page, not our design. Colours inside images and the demo video are measured separately against the same tokens: [video-colours.md](evidence/video-colours.md).
