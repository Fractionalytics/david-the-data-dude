# Home insurance (DDD23): chart clips

Remotion project for the Reel's chart cards. Global rules: `docs/video-playbook.md` section 6.

## Layout (rule-break, as in DDD20)

David's cutout sits over an opaque full 9:16 chart frame, lower left, so every clip is a full-frame H.264 `.mp4`. Placement was taken from DDD20 and measured on a rough preview cutout (`public/david-still.png`, made by `../scripts/rough_cutout.py`; David makes the real cutout): head top y 1195, head x 209–380, body out to x 620 near the bottom.

- Nothing above y 240 or outside x 120–960.
- Plot baselines sit at y 1120 (Card 7 at 1060), so axis labels clear his head.
- Big figures go in the corner beside him, x 650–900, y 1250–1690. If David moves or resizes himself on a card, that card's corner block needs to move.

## Theme: postcard (David, 2026-12-21: "Postcard (D)")

Cream paper, sunset stripes, Gulf water and a sun along the bottom. Bebas Neue for titles and figures, Inter for text. Orange = Florida, magenta = Louisiana and Irma, teal = prices in general and national insurers. The other three options (neon, deco, storm) stay in `src/look.tsx`, with their option compositions.

## Cards

Start times are in `src/timing.ts`, copied from the Sheet (Script v6, column F) on 2026-12-21. Every number and its source is in `src/data.ts`. Cues inside a card are estimates. Cards that build on the one before open on its last frame.

| Cards | What |
|---|---|
| 1–3 | Premiums against prices in general, 2018 = 100; Card 3 adds Louisiana |
| 7 | Premiums wiped out (illustrative scale) |
| 8 | 94% national insurers in 1992, as 100 houses |
| 10 | Florida's Choice: the fork |
| 11–12 | Market share, national then Florida-based |
| 13 | Who pays a 1-in-50-year storm's claims |
| 19, 20, 23, 29 | Problems list, one item per card |
| 21–22 | How the bill comes due |
| 24, 26 | Affiliates: −$432M against +$1.3B |
| 34 | Two more failures: 2005 and 2021–22 |
| 35–36 | Reinsurance bill; Irma's Cat Fund estimate |
| 37 | The seven Florida-based failures |
| 38–39 | Citizens policies to the 2023 peak |
| 40 | Why premiums rose, with reinsurance's share of premium |
| 43 | Louisiana and California |
| 45 | Short-term gain, long-term pain |
| 46–49 | A Better System list |

## Commands

```
npm ci
node render-cards.mjs                    # every card -> out/cards/card-NN.mp4, then out/cards/full.mov (all cards at their Start times, transparent between)
node render-cards.mjs full               # just full.mov (re-render after any card change)
node render-cards.mjs card-07            # one card
node render-cards.mjs --out=out/cards-v2 card-07   # when the editor has the old clip open
node render-stills.mjs                   # last frame of each -> out/stills/
node render-stills.mjs --at=0.5          # the midpoint of each -> out/mid/
python check_stills.py                   # David's cutout over each still -> out/check/
python check_options.py                  # the four theme options -> out/options/check/
```
