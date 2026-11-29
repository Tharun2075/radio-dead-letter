# Video colours: caption and card regions vs BRAND.lock

Source: `public/demo/radio-dead-letter-60s.mp4` (H.264 yuv420p). 10 frames, one every 6 s from 0:03. Region per frame: the burned-in caption box (x 1032-1274, y 380-714) on page frames; the whole card on card frames (right text half on the phone panel). In each region, pixels are binned (step 6 per channel) and the 5 most frequent bins are reported as their mean colour, then matched to the nearest lock token by CIEDE2000.

| frame | time | region | sampled hex | token | dE00 |
|---|---|---|---|---|---|
| 1 | 0:03 | title/tab card | #0F0D0B | bg #0F0E0C | 0.52 |
| 1 | 0:03 | title/tab card | #1B1915 | surface #1B1916 | 0.67 |
| 1 | 0:03 | title/tab card | #100E0E | bg #0F0E0C | 1.26 |
| 1 | 0:03 | title/tab card | #373532 | line #3A352E | 2.68 |
| 1 | 0:03 | title/tab card | #1C1A18 | surface #1B1916 | 0.80 |
| 2 | 0:09 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 2 | 0:09 | caption box | #1A1814 | surface #1B1916 | 0.70 |
| 2 | 0:09 | caption box | #1B1714 | surface #1B1916 | 1.58 |
| 2 | 0:09 | caption box | #1F1A15 | surface #1B1916 | 2.28 |
| 2 | 0:09 | caption box | #393733 | line #3A352E | 2.34 |
| 3 | 0:15 | caption box | #0F0D0E | bg #0F0E0C | 1.72 |
| 3 | 0:15 | caption box | #1A1914 | surface #1B1916 | 1.69 |
| 3 | 0:15 | caption box | #1A1715 | surface #1B1916 | 1.34 |
| 3 | 0:15 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 3 | 0:15 | caption box | #191610 | surface #1B1916 | 1.70 |
| 4 | 0:21 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 4 | 0:21 | caption box | #1A1814 | surface #1B1916 | 0.70 |
| 4 | 0:21 | caption box | #0F0D0E | bg #0F0E0C | 1.72 |
| 4 | 0:21 | caption box | #1A1714 | surface #1B1916 | 0.94 |
| 4 | 0:21 | caption box | #1A1610 | surface #1B1916 | 1.86 |
| 5 | 0:27 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 5 | 0:27 | caption box | #1A1814 | surface #1B1916 | 0.70 |
| 5 | 0:27 | caption box | #1B1714 | surface #1B1916 | 1.58 |
| 5 | 0:27 | caption box | #191610 | surface #1B1916 | 1.70 |
| 5 | 0:27 | caption box | #1F1A15 | surface #1B1916 | 2.28 |
| 6 | 0:33 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 6 | 0:33 | caption box | #1A1715 | surface #1B1916 | 1.34 |
| 6 | 0:33 | caption box | #1B1814 | surface #1B1916 | 0.84 |
| 6 | 0:33 | caption box | #110D0E | bg #0F0E0C | 2.42 |
| 6 | 0:33 | caption box | #1F1A15 | surface #1B1916 | 2.28 |
| 7 | 0:39 | caption box | #0F0D09 | bg #0F0E0C | 0.81 |
| 7 | 0:39 | caption box | #1A1914 | surface #1B1916 | 1.69 |
| 7 | 0:39 | caption box | #1A1715 | surface #1B1916 | 1.34 |
| 7 | 0:39 | caption box | #191610 | surface #1B1916 | 1.70 |
| 7 | 0:39 | caption box | #1A1910 | surface #1B1916 | 3.73 |
| 8 | 0:45 | caption box | #0F0D0B | bg #0F0E0C | 0.52 |
| 8 | 0:45 | caption box | #1A1913 | surface #1B1916 | 2.24 |
| 8 | 0:45 | caption box | #1A1715 | surface #1B1916 | 1.34 |
| 8 | 0:45 | caption box | #191710 | surface #1B1916 | 2.30 |
| 8 | 0:45 | caption box | #15130E | surface #1B1916 | 1.94 |
| 9 | 0:51 | phone panel (right text) | #0F0D0B | bg #0F0E0C | 0.52 |
| 9 | 0:51 | phone panel (right text) | #0F0D0E | bg #0F0E0C | 1.72 |
| 9 | 0:51 | phone panel (right text) | #130F09 | bg #0F0E0C | 2.07 |
| 9 | 0:51 | phone panel (right text) | #130F0E | bg #0F0E0C | 1.94 |
| 9 | 0:51 | phone panel (right text) | #0F0A08 | bg #0F0E0C | 1.87 |
| 10 | 0:57 | end card | #0F0D0B | bg #0F0E0C | 0.52 |
| 10 | 0:57 | end card | #EBE5D4 | ink #EDE6D3 | 0.81 |
| 10 | 0:57 | end card | #100D0E | bg #0F0E0C | 2.03 |
| 10 | 0:57 | end card | #130F09 | bg #0F0E0C | 2.07 |
| 10 | 0:57 | end card | #0F0A09 | bg #0F0E0C | 2.05 |

**Verdict:** misses (dE00 > 3): frame 7 #1A1910 nearest surface dE 3.73

Why dE00 > 1 can appear: H.264 stores colour as 4:2:0 YUV with limited range, so flat lock colours come back a few RGB steps off after the RGB->YUV->RGB round trip and chroma subsampling, most for saturated accent and for thin text edges blended with the background.
