# Video colours: caption and card regions vs BRAND.lock

Source: `public/demo/radio-dead-letter-60s.mp4` (cycle 6 re-record: H.264 yuv420p, crf 16, bt709 tagged and decoded with the bt709 matrix; caption boxes are flat #1B1916 with a 1px #3A352E border, no alpha, shadow or gradient). 10 frames, one every 6 s from 0:03; the video is 55.9 s long, so frame 10 is taken at 0:55.5 (end card) instead of 0:57. Region per frame: the burned-in caption box (x 1032-1274, y 380-714) on page frames; the whole card on card frames (right half on the phone panel). In each region, pixels are binned (step 6 per channel) and the 5 most frequent bins are reported as their mean colour, then matched to the nearest lock token by CIEDE2000. A miss is dE00 > 3.

| frame | time | region | sampled hex | token | dE00 |
|---|---|---|---|---|---|
| 1 | 0:03 | title/end card | #0D0D0A | bg #0F0E0C | 0.75 |
| 1 | 0:03 | title/end card | #0E0D0E | bg #0F0E0C | 1.52 |
| 1 | 0:03 | title/end card | #EBE5D0 | ink #EDE6D3 | 1.06 |
| 1 | 0:03 | title/end card | #EBE5D3 | ink #EDE6D3 | 0.57 |
| 1 | 0:03 | title/end card | #0F0D03 | bg #0F0E0C | 2.98 |
| 2 | 0:09 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 2 | 0:09 | caption box | #181814 | surface #1B1916 | 1.88 |
| 2 | 0:09 | caption box | #1A1614 | surface #1B1916 | 2.02 |
| 2 | 0:09 | caption box | #171714 | surface #1B1916 | 1.70 |
| 2 | 0:09 | caption box | #1A190F | surface #1B1916 | 4.17 |
| 3 | 0:15 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 3 | 0:15 | caption box | #181814 | surface #1B1916 | 1.88 |
| 3 | 0:15 | caption box | #171714 | surface #1B1916 | 1.70 |
| 3 | 0:15 | caption box | #1A1614 | surface #1B1916 | 2.02 |
| 3 | 0:15 | caption box | #191710 | surface #1B1916 | 2.30 |
| 4 | 0:21 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 4 | 0:21 | caption box | #181814 | surface #1B1916 | 1.88 |
| 4 | 0:21 | caption box | #1A1614 | surface #1B1916 | 2.02 |
| 4 | 0:21 | caption box | #171713 | surface #1B1916 | 1.93 |
| 4 | 0:21 | caption box | #1A190F | surface #1B1916 | 4.17 |
| 5 | 0:27 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 6 | 0:33 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 6 | 0:33 | caption box | #181814 | surface #1B1916 | 1.88 |
| 6 | 0:33 | caption box | #1A1714 | surface #1B1916 | 0.94 |
| 6 | 0:33 | caption box | #171714 | surface #1B1916 | 1.70 |
| 6 | 0:33 | caption box | #1A190F | surface #1B1916 | 4.17 |
| 7 | 0:39 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 7 | 0:39 | caption box | #181814 | surface #1B1916 | 1.88 |
| 7 | 0:39 | caption box | #1A1714 | surface #1B1916 | 0.94 |
| 7 | 0:39 | caption box | #171713 | surface #1B1916 | 1.93 |
| 7 | 0:39 | caption box | #191710 | surface #1B1916 | 2.30 |
| 8 | 0:45 | caption box | #0D0D0A | bg #0F0E0C | 0.75 |
| 8 | 0:45 | caption box | #181814 | surface #1B1916 | 1.88 |
| 8 | 0:45 | caption box | #171714 | surface #1B1916 | 1.70 |
| 8 | 0:45 | caption box | #1A1614 | surface #1B1916 | 2.02 |
| 8 | 0:45 | caption box | #191610 | surface #1B1916 | 1.70 |
| 9 | 0:51 | phone panel (right half) | #0D0D0A | bg #0F0E0C | 0.75 |
| 9 | 0:51 | phone panel (right half) | #0E0E0E | bg #0F0E0C | 0.99 |
| 9 | 0:51 | phone panel (right half) | #0F0D03 | bg #0F0E0C | 2.98 |
| 9 | 0:51 | phone panel (right half) | #0E0A08 | bg #0F0E0C | 1.44 |
| 9 | 0:51 | phone panel (right half) | #0A0908 | bg #0F0E0C | 1.03 |
| 10 | 0:55.5 | title/end card | #0D0D0A | bg #0F0E0C | 0.75 |
| 10 | 0:55.5 | title/end card | #0E0D0E | bg #0F0E0C | 1.52 |
| 10 | 0:55.5 | title/end card | #EBE5D0 | ink #EDE6D3 | 1.06 |
| 10 | 0:55.5 | title/end card | #EBE5D3 | ink #EDE6D3 | 0.57 |
| 10 | 0:55.5 | title/end card | #0E0D03 | bg #0F0E0C | 3.09 |

Result: 4 misses (dE00 > 3) out of 46 samples; worst dE00 4.17.

## README and JUDGE-PACK images

Every PNG linked from README.md and JUDGE-PACK.md (18 images; README links none, so all come from JUDGE-PACK), checked on 29 Nov 2026 with python3 and Pillow 12.3.0. Same method as above: each image scaled to at most 800 px, pixels grouped in colour bins of step 6, the 5 biggest bins kept, each bin's mean colour matched to the nearest brand token by CIEDE2000, and a miss is dE00 > 3.

Tokens: bg #0F0E0C, surface #1B1916, ink #EDE6D3, muted #A8A090, line #3A352E, accent #F46454, brass #D4AE62.

Result: 90 bins, 83 within dE00 3 of a token, 7 misses. Misses are expected where a picture holds mixed colours: antialiasing, blends of two tokens and screenshots of other content. The 7 misses here:

- secret-click.png, still-3-secret.png, four-panel.png: a dark red-brown (#2A1513, #281410, #26130D), the tinted card of the 13th fragment, where the accent is laid thinly over the background. It is a blend of accent and bg, not a new colour.
- favicon-32.png: white (#FFFFFF), the white canvas the favicon was photographed on, not the site.
- still-1-real-404.png, console-network-1280.png, console-network-375.png: greys between surface and line (#272621, #282520, #2C2923), from antialiased borders and small text at the edge of the two tokens.

| Image | Rank | Share | Bin mean | Nearest token | dE00 | Miss |
|---|---|---|---|---|---|---|
| docs/screenshots/still-1-real-404.png | 1 | 56.1% | #0D0D0A | bg #0F0E0C | 0.75 |  |
| docs/screenshots/still-1-real-404.png | 2 | 21.7% | #181814 | surface #1B1916 | 1.88 |  |
| docs/screenshots/still-1-real-404.png | 3 | 2.4% | #0E0D0D | bg #0F0E0C | 1.01 |  |
| docs/screenshots/still-1-real-404.png | 4 | 1.1% | #171713 | surface #1B1916 | 1.93 |  |
| docs/screenshots/still-1-real-404.png | 5 | 0.9% | #272621 | surface #1B1916 | 4.30 | yes |
| docs/screenshots/still-2-hindi.png | 1 | 68.5% | #0D0D0A | bg #0F0E0C | 0.75 |  |
| docs/screenshots/still-2-hindi.png | 2 | 13.7% | #181814 | surface #1B1916 | 1.88 |  |
| docs/screenshots/still-2-hindi.png | 3 | 1.4% | #0E0D0D | bg #0F0E0C | 1.01 |  |
| docs/screenshots/still-2-hindi.png | 4 | 1.0% | #171713 | surface #1B1916 | 1.93 |  |
| docs/screenshots/still-2-hindi.png | 5 | 0.7% | #1A1714 | surface #1B1916 | 0.94 |  |
| docs/screenshots/still-3-secret.png | 1 | 58.1% | #0D0D0A | bg #0F0E0C | 0.75 |  |
| docs/screenshots/still-3-secret.png | 2 | 16.6% | #181814 | surface #1B1916 | 1.88 |  |
| docs/screenshots/still-3-secret.png | 3 | 8.3% | #281410 | surface #1B1916 | 10.95 | yes |
| docs/screenshots/still-3-secret.png | 4 | 0.9% | #0E0D0D | bg #0F0E0C | 1.01 |  |
| docs/screenshots/still-3-secret.png | 5 | 0.8% | #1A1714 | surface #1B1916 | 0.94 |  |
| docs/evidence/secret-click.png | 1 | 86.6% | #2A1513 | surface #1B1916 | 11.53 | yes |
| docs/evidence/secret-click.png | 2 | 3.1% | #EDE6D3 | ink #EDE6D3 | 0.00 |  |
| docs/evidence/secret-click.png | 3 | 1.7% | #F46454 | accent #F46454 | 0.00 |  |
| docs/evidence/secret-click.png | 4 | 0.9% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/secret-click.png | 5 | 0.5% | #E8E0CE | ink #EDE6D3 | 1.45 |  |
| docs/evidence/visits-1-3.png | 1 | 36.7% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/visits-1-3.png | 2 | 36.0% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/visits-1-3.png | 3 | 2.8% | #0D0C0B | bg #0F0E0C | 0.64 |  |
| docs/evidence/visits-1-3.png | 4 | 1.5% | #090908 | bg #0F0E0C | 1.12 |  |
| docs/evidence/visits-1-3.png | 5 | 1.2% | #161513 | surface #1B1916 | 1.64 |  |
| docs/evidence/dial-1280.png | 1 | 76.5% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/dial-1280.png | 2 | 10.2% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/dial-1280.png | 3 | 2.0% | #3A3731 | line #3A352E | 1.40 |  |
| docs/evidence/dial-1280.png | 4 | 1.0% | #A8A090 | muted #A8A090 | 0.00 |  |
| docs/evidence/dial-1280.png | 5 | 1.0% | #EDE6D3 | ink #EDE6D3 | 0.00 |  |
| docs/evidence/guestbook-post.png | 1 | 58.3% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/guestbook-post.png | 2 | 23.2% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/guestbook-post.png | 3 | 1.5% | #0D0C0B | bg #0F0E0C | 0.64 |  |
| docs/evidence/guestbook-post.png | 4 | 1.0% | #0A0907 | bg #0F0E0C | 0.90 |  |
| docs/evidence/guestbook-post.png | 5 | 0.8% | #020201 | bg #0F0E0C | 2.12 |  |
| docs/evidence/offline-reload.png | 1 | 65.1% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/offline-reload.png | 2 | 18.3% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/offline-reload.png | 3 | 1.2% | #020101 | bg #0F0E0C | 2.35 |  |
| docs/evidence/offline-reload.png | 4 | 1.1% | #0E0D0B | bg #0F0E0C | 0.20 |  |
| docs/evidence/offline-reload.png | 5 | 0.8% | #0A0907 | bg #0F0E0C | 0.90 |  |
| docs/screenshots/404-390.png | 1 | 46.7% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/screenshots/404-390.png | 2 | 31.6% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/screenshots/404-390.png | 3 | 1.5% | #0D0D0B | bg #0F0E0C | 0.55 |  |
| docs/screenshots/404-390.png | 4 | 1.2% | #191714 | surface #1B1916 | 0.64 |  |
| docs/screenshots/404-390.png | 5 | 1.0% | #020201 | bg #0F0E0C | 2.12 |  |
| docs/screenshots/404-1280.png | 1 | 65.7% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/screenshots/404-1280.png | 2 | 22.6% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/screenshots/404-1280.png | 3 | 1.0% | #0D0D0B | bg #0F0E0C | 0.55 |  |
| docs/screenshots/404-1280.png | 4 | 0.7% | #0A0907 | bg #0F0E0C | 0.90 |  |
| docs/screenshots/404-1280.png | 5 | 0.6% | #EEE7D4 | ink #EDE6D3 | 0.22 |  |
| docs/screenshots/home-390.png | 1 | 64.8% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/screenshots/home-390.png | 2 | 15.8% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/screenshots/home-390.png | 3 | 1.4% | #090908 | bg #0F0E0C | 1.12 |  |
| docs/screenshots/home-390.png | 4 | 1.3% | #0D0D0B | bg #0F0E0C | 0.55 |  |
| docs/screenshots/home-390.png | 5 | 0.9% | #020201 | bg #0F0E0C | 2.12 |  |
| docs/screenshots/home-1280.png | 1 | 80.8% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/screenshots/home-1280.png | 2 | 6.0% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/screenshots/home-1280.png | 3 | 1.3% | #0D0C0B | bg #0F0E0C | 0.64 |  |
| docs/screenshots/home-1280.png | 4 | 1.2% | #090908 | bg #0F0E0C | 1.12 |  |
| docs/screenshots/home-1280.png | 5 | 0.4% | #030202 | bg #0F0E0C | 2.21 |  |
| docs/evidence/reduced-motion.png | 1 | 60.9% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/reduced-motion.png | 2 | 22.5% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/reduced-motion.png | 3 | 1.2% | #0E0D0B | bg #0F0E0C | 0.20 |  |
| docs/evidence/reduced-motion.png | 4 | 1.0% | #0A0908 | bg #0F0E0C | 1.03 |  |
| docs/evidence/reduced-motion.png | 5 | 0.9% | #211F1C | surface #1B1916 | 1.88 |  |
| docs/evidence/favicon-32.png | 1 | 82.2% | #FFFFFF | ink #EDE6D3 | 9.74 | yes |
| docs/evidence/favicon-32.png | 2 | 9.3% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/favicon-32.png | 3 | 3.8% | #3A352E | line #3A352E | 0.00 |  |
| docs/evidence/favicon-32.png | 4 | 1.1% | #EDE6D3 | ink #EDE6D3 | 0.00 |  |
| docs/evidence/favicon-32.png | 5 | 0.3% | #F46454 | accent #F46454 | 0.00 |  |
| docs/evidence/fold-375.png | 1 | 45.5% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/fold-375.png | 2 | 33.1% | #1B1916 | surface #1B1916 | 0.00 |  |
| docs/evidence/fold-375.png | 3 | 1.5% | #191714 | surface #1B1916 | 0.64 |  |
| docs/evidence/fold-375.png | 4 | 1.4% | #EDE6D3 | ink #EDE6D3 | 0.00 |  |
| docs/evidence/fold-375.png | 5 | 1.2% | #0E0D0B | bg #0F0E0C | 0.20 |  |
| docs/evidence/four-panel.png | 1 | 53.7% | #0B0B09 | bg #0F0E0C | 0.77 |  |
| docs/evidence/four-panel.png | 2 | 19.6% | #171712 | surface #1B1916 | 2.28 |  |
| docs/evidence/four-panel.png | 3 | 3.9% | #151510 | surface #1B1916 | 2.40 |  |
| docs/evidence/four-panel.png | 4 | 1.9% | #26130D | surface #1B1916 | 10.40 | yes |
| docs/evidence/four-panel.png | 5 | 1.1% | #1A1A15 | surface #1B1916 | 2.27 |  |
| docs/evidence/console-network-1280.png | 1 | 72.1% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/console-network-1280.png | 2 | 8.3% | #0D0D0B | bg #0F0E0C | 0.55 |  |
| docs/evidence/console-network-1280.png | 3 | 2.1% | #282520 | surface #1B1916 | 3.99 | yes |
| docs/evidence/console-network-1280.png | 4 | 1.6% | #0A0907 | bg #0F0E0C | 0.90 |  |
| docs/evidence/console-network-1280.png | 5 | 1.5% | #141310 | bg #0F0E0C | 1.39 |  |
| docs/evidence/console-network-375.png | 1 | 73.9% | #0F0E0C | bg #0F0E0C | 0.00 |  |
| docs/evidence/console-network-375.png | 2 | 3.9% | #0E0D0B | bg #0F0E0C | 0.20 |  |
| docs/evidence/console-network-375.png | 3 | 2.8% | #0A0908 | bg #0F0E0C | 1.03 |  |
| docs/evidence/console-network-375.png | 4 | 2.2% | #2C2923 | line #3A352E | 4.12 | yes |
| docs/evidence/console-network-375.png | 5 | 0.8% | #0C0B09 | bg #0F0E0C | 0.58 |  |
