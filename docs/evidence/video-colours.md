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
