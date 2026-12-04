# Breaking Bad sequel: chart clips

Remotion project for the Reel's chart cards. Global rules: `docs/video-playbook.md` section 6. Look and layout: `src/look.tsx`.

## Layout (deliberate rule-break, David, 2026-12-04)

David's body is a cutout laid over the chart, lower left, with no b-roll behind him. So each chart clip is an **opaque full 9:16 frame** (no scrim, not transparent), rendered as H.264 `.mp4`.

**Background: espresso, `#33261F`** (David, 2026-12-04). The off-white first build made his cutout "look strange": the background-removal tool left a dark, warm-brown fringe around his head (about rgb(83,62,50)), because he shot in front of a busy background. He tried charcoal, green, espresso and cocoa stills in CapCut and picked espresso. Themes live in `src/look.tsx`; `THEME_DEFAULT` is espresso. The honeycomb is reversed on dark and stays "for now"; `--no-lattice` removes it. Captions sit below his chin and are his.

Measured on his still (`public/david-still.png`): head top y 1195, head x 210–380 down to y 1440, shoulders from y 1450, body reaches x 566.

- Nothing above y 240 or outside x 120–960.
- Below y 1287, content stays between x 600 (his body) and x 900 (Instagram's button rail), and above y 1700 (username).
- Card 19 is its own border chart (David, 2026-12-04: it "makes no sense" on the lab chart).
- The lab chart's plot runs down to y 1500, behind him. Its line is high on the left and low on the right, so he covers only empty plot and two year labels.
- Rising charts keep their baseline at y 1120, above his head, and put year and value rows in the free corner beside him.
- If David moves to the middle or right for a card, that card's corner block needs to move: say which card.

## Theme: chemistry

- **Element tiles in the titles.** A word of David's title gets the tile of an element whose symbol is spelled inside it (La in Lab, Fe in Fentanyl), with its atomic number. `src/titles.ts` holds the Sheet's words and fails the build if a tile changes a letter.
- Hexagon data points, a faint hexagon lattice on the paper, test tubes for purity on card 18.
- Our own colours and type. Nothing is copied from the show's artwork.

## Cards

| Card | Start | Composition | Chart | Data |
|---|---|---|---|---|
| 11–13 | 0:51:10 | `card-11` `card-12` `card-13` | Meth lab incidents, 2000–2019; 2006 marker | DEA 2020 assessment, Figure 14 |
| 18 | 1:29:03 | `card-18` | Then and now: price per pure gram, purity | DEA 2010 Figure 10; DEA 2019 Figure 36 |
| 19 | 1:33:25 | `card-19` | Border kilograms 2013–2019, its own chart | DEA 2020 assessment, Figure 16 |
| 26–28 | 2:03:16 | `card-26` `card-27` `card-28` | State tile map, 2009 → 2016 → 2024 | CDC WONDER (map from the US-vs-Europe Reel) |
| 29–30 | 2:10:26 | `card-29` `card-30` | Deaths, meth without an opioid, 2000–2025 | CDC WONDER, NCHS; 2025 provisional |
| 31 | 2:20:21 | `card-31` | 2023: meth 55%, cocaine 54% of fentanyl-plus-stimulant deaths | CDC WONDER |
| 32–33 | 2:25:22 | `card-32` `card-33` | Share of meth deaths also involving fentanyl, 2013–2025 | CDC WONDER; 2025 provisional |
| 34 | 2:37:12 | `card-34` | US pedestrian deaths per 100,000, 2000–2024 | The DDD14 chart's US line |

Start times are in `src/timing.ts`, copied from the Sheet on 2026-12-04. **Cues inside a card are estimates** from where the phrase falls in the line; they are frame numbers in `src/cards.tsx`.

## Commands

```
python ../scripts/export_video_data.py   # from projects/breaking-bad: rebuild src/data.json
npm ci
node render-cards.mjs                    # every card -> out/cards/card-NN.mp4
node render-cards.mjs card-13            # one card
# out/cards-espresso/ holds the current clips (2026-12-04). out/cards/ and out/cards-v2/ are the earlier off-white build.
node render-cards.mjs --out=out/cards-v2 card-13   # when the editor has the old clip open
node render-cards.mjs --stills           # last frame of each -> out/stills/
node render-cards.mjs --theme=green --no-lattice   # another background; without the honeycomb
node render-options.mjs                  # option stills in every dark theme -> out/options/
python check_stills.py                   # David's cutout over each still -> out/check/
```
