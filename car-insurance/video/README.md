# car-insurance video charts (Remotion)

Animated card clips for DDD19, timed to the Start column of the Sheet's "Script v3" tab (read 2026-12-02). Read `docs/video-playbook.md` section 6 first.

```bash
cd projects/car-insurance/video
npm install
python ../scripts/export_chart_data.py   # writes src/data.json (run from the repo root as projects/car-insurance/scripts/...)
node render-previews.mjs                 # review stills to out/stills/ (last frame of every card, plus mid frames)
node render-cards.mjs                    # every card-NN.mov, full.mov and full-preview.mp4 to out/cards/
node render-cards.mjs card-25            # one card
node render-cards.mjs --out=out/cards-v2 card-25   # to another folder when CapCut has the old clip open
```

- `card-NN`: one transparent ProRes 4444 clip per card, as long as the card (its Start to the next card's Start).
- `full`: every card at its Start time in one transparent clip. Lay it at 0:00 instead of the 54 clips.
- `preview-NN`, `full-preview`: the same over stills of this Reel's footage (`public/speaker-a.png`, `speaker-b.png`), for review only.
- Timing, per-card animation and the speaker per card are in `src/cards.tsx`. Cues inside a card are estimates from where the phrase falls in the line; the Sheet gives only each card's start.
- Each card opens on the previous card's end state and dissolves to its own over 8 frames. Cards 23 and 24 have no clip; the panel fades out at the end of card 22 and in at the start of card 25.

## Layout

Two-character layout (David, 2026-12-01). Measured on this Reel's footage, 2026-12-02: head tops at y 1012 (A) and y 1028 (B, the cap). The caption takes the 60px above A's head (y 952-1012), so the panel is x 160-920, y 260-945. Measured on the rendered alpha channel of all 54 `card-NN` last frames: bounding box (160, 260, 920, 945). Theme: dark mode (David, 2026-12-01).

## Cards

Titles and list rows are the Sheet's words. Series, axis and data labels are Claude's. Cards whose Video cell says "same as last card" hold the card before them.

| Cards | Component (src/charts.tsx) | Data |
|---|---|---|
| 1, 2 | `LineChart`: BLS car insurance index, monthly, 2019 average = 0% | `cpi_monthly.csv` |
| 4 | `LineChart`: the same with all prices | `cpi_monthly.csv` |
| 6 | `LineChart`: miles driven, January to August of each year | FHWA via FRED |
| 8 | `Bars`: police-reported crashes, 2019–2024 | NHTSA, re-read 2026-12-01 |
| 12, 13, 17, 18 | `List`: coverage types | Sheet |
| 15 | `Bars`: each coverage's share of the rise above inflation, 2019–2024 | `breakdown_2019_2024.csv` |
| 20, 21, 29, 37 | `List`: three factors | Sheet |
| 25 | `LineChart`: theft claims, Hyundai and Kia against other makes, half-years | HLDI, re-read 2026-12-01 |
| 26 | `LineChart`: hail claims by year, homes (to 2024) and cars (to 2023) | Verisk 2023 and 2024 year-end reports, read 2026-12-01 |
| 31 | `LineChart`: car parts against all prices | `cpi_cost_drivers_monthly.csv` |
| 33 | `Bars`: share of repairs with a sensor calibration, each bar labelled with its period | CCC, all quarterly: late 2019 from its 2020 report via trade press, early 2023 from its post, late 2024 and late 2025 from Crash Course 2026 |
| 40, 44 | `LineChart`: used-car prices, annual averages (2026 is January to October) | `cpi_cost_drivers_monthly.csv` |
| 46 | `LineChart`: own-car premium and claims per insured car | `per_car_dollars.csv` |
| 48, 49 | `SignedBars`: own-car underwriting margin by year | `per_car_dollars.csv` |
| 50 | `Bars`: North Carolina, requested and approved | NC Department of Insurance release, fetched 2026-12-01 |
| 51 | `GroupedBars`: profit as a share of premium in a typical year (2015–2024), underwriting and with investing | `cumulative_margin.csv` |
| 52 | `GroupedBars`: the same, plus 2024 and 2025; 2025 is underwriting only, from a second compiler | `cumulative_margin.csv` |
| 54 | `LineChart`: the BLS car insurance index with the fall from its peak picked out | `cpi_monthly.csv` |

No clip: cards 23–24 (photos and video). Card numbers follow the Sheet as renumbered on 2026-12-02.
