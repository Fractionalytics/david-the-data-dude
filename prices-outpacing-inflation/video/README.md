# prices-outpacing-inflation video charts (Remotion): the beef Reel, DDD21

Animated card clips for DDD21, timed to the Start column of the Sheet's "Script v4" tab (read 2026-12-08). Read `docs/video-playbook.md` section 6 first. Started as a copy of `projects/car-insurance/video/` (DDD19), whose theme David asked for.

```bash
cd projects/prices-outpacing-inflation/video
npm install
python ../scripts/export_chart_data.py   # writes src/data.json from the project's data files
node render-previews.mjs                 # review stills to out/stills/ (last frame of every card, plus mid frames)
node render-cards.mjs                    # every card-NN.mov, full.mov and full-preview.mp4 to out/cards/
node render-cards.mjs card-25            # one card
node render-cards.mjs --out=out/cards-v2 card-25   # to another folder when CapCut has the old clip open
```

- `card-NN`: one transparent ProRes 4444 clip per card, as long as the card (its Start to the next card's Start).
- `full`: every card at its Start time in one transparent clip. Lay it at 0:00 instead of the 40 clips.
- `preview-NN`, `full-preview`: the same over stills of this Reel's footage (`public/speaker-a.png`, `speaker-b.png`), for review only.
- Timing, per-card animation and the speaker per card are in `src/cards.tsx`. Cues inside a card are estimates from where the phrase falls in the line; the Sheet gives only each card's start (David, 2026-12-08: "Guess on word timings").
- Each card opens on the previous card's end state and dissolves to its own over 8 frames. Cards 14, 15, 43 and 44 have no clip; the panel fades out at the end of cards 13 and 42 and in at the start of card 16.

## Layout

Two-character layout, dark theme, as DDD19 (David, 2026-12-08). Measured on this Reel's footage, 2026-12-08: head tops at y 974 (A) and y 990 (B, the cap). The caption takes the 60px above the highest head (y 914-974), so the panel is x 160-920, y 260-907. Measured on the rendered alpha channel of all 40 `card-NN` last frames: bounding box (160, 260, 920, 907).

Colours on the `#14171c` plate: amber for the series the line is about, gray for the benchmark, sky blue (chicken) and teal (pork) on cards 6-11. Dataviz validator, 2026-12-08: contrast and separation pass; the amber is slightly brighter than its band and the gray is deliberately uncolored, as in DDD19.

## Cards

Titles and list rows are the Sheet's words. Series, axis and data labels are Claude's. Cards whose Video cell says "show previous card" hold the card before them.

| Cards | Component (src/charts.tsx) | Data |
|---|---|---|
| 1, 2 | `LineChart`: BLS beef and veal index, monthly, 2019 average = 0% | `beef_long_run.csv` |
| 4 | `Bars`: pounds of beef eaten per person, 2019-2025 | `beef_annual.csv` (USDA ERS) |
| 6, 7, 10 | `LineChart`: beef, chicken, pork and all prices, to early 2020, to the end of 2022, to October 2026 | `beef_long_run.csv` |
| 12, 13 | `DotGrid`: 622 dots, one per 1,000 farms with beef cows; then the average herd, 47 | 2022 Census of Agriculture, Table 16: 622,162 farms, 29,214,479 beef cows, 47.0 per farm (verified 2026-12-10; `data/raw/census-2022/`) |
| 16, 17, 18 | `Decision`: sell now, or hold for about three years | no data; path labels are from the Sheet's Video column |
| 20, 21, 22, 24 | `List`: the three questions | Sheet |
| 25, 26, 27 | `LineChart`: BLS hay price index, 3-month average, 2019 average = 0% | `hay_prices.csv` |
| 28, 29 | `LineChart`: the beef index to its November 2021 peak, then down 5% to December 2022 | `beef_long_run.csv` |
| 30, 31 | `LineChart`: beef cows on January 1, 2015-2026; then shading by the share of the six Plains cattle states in severe drought | `beef_annual.csv` (USDA NASS, US Drought Monitor) |
| 32 | `HBars`: time from keeping a female to more meat | USDA ERS sector pages; arithmetic in `docs/beef.md` |
| 34, 35 | `MonthBars`: cattle imported from Mexico each month, to 2024, then to September 2026 | `usda-cattle-trade/cattle-monthly.csv` |
| 37, 38, 39, 40, 42 | `LineChart`: beef cows on January 1, 1980-2026; turning points; a dotted guess to 2028 | `beef_annual.csv` |

Things in the clips that are Claude's choices, for David to confirm or change:
- Cards 1-3 and 28-29 use the BLS beef index (option A of `charts/exploratory/12-beef-price-three-options.png`), so the beef line is the same one in every price chart and the 2022 dip is visible. Its label is the change from the 2019 average (▲68%), which differs from the +64.3% measured from December 2019.
- Card 42's dotted line and "2028?" are a drawn guess, not data.
