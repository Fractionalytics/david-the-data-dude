# prices-outpacing-inflation video charts (Remotion): beef Reel 2, DDD22

Animated card clips for DDD22, timed to the Start column of the Sheet's "Script v5" tab (read 2026-12-15). A copy of `../video/` (Reel 1, DDD21), kept separate so Reel 1's clips stay reproducible. Read `docs/video-playbook.md` section 6 first.

```bash
cd projects/prices-outpacing-inflation/video-reel2
npm ci
python ../scripts/export_reel2_data.py   # writes src/data.json from the project's data files
node render-ends.mjs                     # end-NN.png: each card's end state over its speaker, to out/stills/
node render-cards.mjs                    # every card-NN.mov, full.mov and full-preview.mp4 to out/cards/
node render-cards.mjs --out=out/cards-v2 card-15   # one card, to another folder when CapCut has the old clip open
```

- `card-NN`: one transparent ProRes 4444 clip per card, from its Start to the next card's Start.
- `full`: every card at its Start time in one transparent clip; lay it at 0:00 instead of the separate clips.
- `full-preview`: the same over David's frames (`public/speaker-a.png`, `speaker-b.png`), for review only.
- No clip for cards 3, 4, 20-22, 27, 28 (logos, news screenshots, the previous Reel: David's) or card 8 (cut). The panel fades out at the end of cards 2, 19, 26 and 35 and back in at the start of cards 5, 23 and 29.
- Cues inside a card are estimates from where the phrase falls in the line; the Sheet gives only each card's start.

## Layout

Measured on David's Reel 2 frames (2026-12-15): head tops at y 1012 (A) and y 1049 (B, the cap). The caption takes the 60px above the highest head (y 952-1012), so the panel is x 160-920, y 260-945. Measured on the rendered alpha channel of `card-05`: bounding box (160, 260, 920, 945).

## Cards

Titles are the Sheet's On-Screen Text. Axis, series and data labels, and card 7's box labels, are Claude's.

| Cards | Chart | Data |
|---|---|---|
| 1, 2, 9-12, 16-18, 25 | Farm-to-wholesale spread, 1980-2026, drawn era by era (1980-2015, 2015-19, 2019-22, 2022-26); card 12 adds the 1980-2015 least-squares trend | ERS, `packer_spread_monthly.csv`, calendar-year averages in 2026 cents per retail lb (2026 = Jan-Nov) |
| 5, 6 | Top four packers' share of steers and heifers | `packer_concentration.csv` (GIPSA, AMS) |
| 7 | Ranchers → feedlots → packers | none |
| 13, 14 | Beef cows on January 1, 2000-2019 | `beef_annual.csv` (NASS) |
| 15 | "Unused Packing Capacity", 2005-2020 | read off ERS's chart image (Texas A&M 2021 data; not published as numbers); values in `scripts/export_reel2_data.py` |
| 19, 26 | Tyson beef segment operating income, FY2010-2022, then to FY2026 | `tyson_beef_segment.csv`; nominal dollars; FY2026 uses Tyson's new segment definition |
| 23, 24 | Card 23: 2.6% lower fed cattle price, about $55 on a 1,500-lb steer ($3.69/cwt x 15). Card 24: the same 2.6 points as one bar, 1.4 plant location / 1.0 contracts / 0.2 owning several plants, the last turning amber (the only part a breakup touches) | Moschini & Smith, Iowa State CARD 25-WP-673 |
| 29-33 | Cow-calf returns per cow over operating costs, then over all costs, 1996-2025; card 31's note says all costs include unpaid family labor and equipment wear (2025: $570 and $383 of $1,076 overhead a cow; owned land $1.87) | `ranch_returns_per_cow.csv` (ERS), 2025 dollars |
| 34, 35 | "Cattle Ranchers": share of producers on beef cattle farms aged 65 or older, 2017 (34%) and 2022 (39%). The number aged 65+ barely moved (365,067 to 361,359); the share rose because the under-65s fell 18% | Census of Agriculture Table 75, NAICS 112111; up to four producers per farm; copies in `data/raw/census-2022/` and `data/raw/census-2017/` |

Revisions, 2026-12-15 (David): card 15 retitled "Unused Packing Capacity"; cards 29-33 retitled "Cattle Rancher Profit per Cow"; card 31 note added; cards 23-24 rebuilt (2.6% and $55 a steer, then the split in points); cards 34-35 show the share aged 65+, 2017 against 2022, in place of the ranch count. Re-rendered to `out/cards-v2/` (15, 23, 24, 29-33) and `out/cards-v3/` (34, 35). `full.mov` is not re-rendered.
