# Coffee Reel charts (DDD24, Remotion)

One transparent 1080x1920 clip per storyboard card, 30 fps, timed to the Sheet's Start column. `@kit` is a shared toolkit (fonts, frame size and layout zones) that isn't in the public repo, so the public copy is for reading, not for running as is.

- Data: `python ../scripts/export_video_data.py` (run from `scripts/`) writes `src/data.json`.
- `npm install` once, then:
  - `node render-ends.mjs [end-NN ...]`: end-state stills over frames of the footage, `out/stills/`.
  - `node frames.mjs 100 200 ...`: stills of the whole Reel at those frames, `out/frames/`; `python framesheet.py OUT.png 100 200 ...` tiles them.
  - `node render-cards.mjs [card-NN ... | full | full-preview]`: ProRes 4444 clips, `out/cards/`. For a revision while CapCut has the old clips open, add `--out=out/cards-v2`.
- **Take 3** (one character, solid teal background): set `REMOTION_TAKE=3` before `frames.mjs` or `render-cards.mjs`, and render with `--out=out/cards-take3`. Cards and times are in `src/cards-take3.tsx`. Clips are teal down to y 990 and transparent below.
- **Take 2** (two characters, solid cream background): the same with `REMOTION_TAKE=2` and `--out=out/cards-take2`. Cards and times are in `src/cards-take2.tsx`. Clips are cream down to y 930 and transparent below. This is the published Reel. `card-01-no-title` is a second Card 1 with only the years and the 54%; it renders only when named (add `--no-full`), and the full clip keeps the original Card 1.
- Cards without a visual: the opening line, 31 to 33.
