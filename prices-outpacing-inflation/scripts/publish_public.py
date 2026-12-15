"""Sync everything visitors should see into the public repo (../david-the-data-dude/prices-outpacing-inflation).

    python projects/prices-outpacing-inflation/scripts/publish_public.py      (from the main checkout, after merging)
    python projects/prices-outpacing-inflation/scripts/publish_public.py --dry-run   (list what would be copied)

Copies only what is ours to share, for the beef Reel (DDD21) and its follow-up on the meatpackers (DDD22):
- README.md (from docs/public-README.md, written and fact-checked here) and the Reel cover (cover.jpg).
- data/: our tables built from BLS and USDA data (beef_long_run.csv, beef_annual.csv, hay_prices.csv,
  mexico_cattle_imports.csv) and USDA's monthly cattle imports (usda-cattle-trade/cattle-monthly.csv).
- scripts/ (the pipeline behind the Reel's numbers), docs/data-challenges.md, and the Remotion source in video/.
- DDD22: cover-reel2.jpg; data/packer_spread_monthly.csv, packer_concentration.csv, tyson_beef_segment.csv,
  ranch_returns_per_cow.csv and USDA's spread files (usda-meat-price-spreads/); the scripts that built them and
  export_reel2_data.py; the Remotion source in video-reel2/.

Deliberately NOT copied: the raw USDA and Drought Monitor downloads (14 MB; the README links the sources),
cpi-categories.csv, monthly_series.csv and beef_price_spreads.csv (not used in the Reel), docs/beef.md,
cigarettes.md, margarine.md, first-comment-beef.md and research/ (working notes and third-party papers),
charts/ (exploratory), the chart and sketch scripts, the card clips (too big for GitHub),
video/public/speaker-*.png and render-previews.mjs (they show stills of David's frame; the same goes for
video-reel2/public/ and render-ends.mjs), the census and ERS raw downloads, caption-talking-points-reel2.md,
first-comment-beef-reel2.md and script reviews, CLAUDE.md,
NEXT_SESSION.md and .env.

Writing files here publishes nothing; committing and pushing the public repo does.
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT.parents[2] / "david-the-data-dude" / "prices-outpacing-inflation"

DATA = ["beef_long_run.csv", "beef_annual.csv", "hay_prices.csv", "mexico_cattle_imports.csv",
        "usda-cattle-trade/cattle-monthly.csv",
        # DDD22
        "packer_spread_monthly.csv", "packer_concentration.csv", "tyson_beef_segment.csv", "ranch_returns_per_cow.csv",
        "usda-meat-price-spreads/history.csv", "usda-meat-price-spreads/choice-beef.csv"]
SCRIPTS = ["beef_long_run.py", "beef_annual.py", "hay_prices.py", "mexico_cattle_imports.py",
           "export_chart_data.py", "publish_public.py",
           # DDD22
           "packer_spread_eras.py", "packer_concentration.py", "ranch_returns_and_cycle.py", "export_reel2_data.py"]
VIDEO_FILES = ["package.json", "package-lock.json", "tsconfig.json", "remotion.config.ts", "README.md", "render-cards.mjs"]

DRY = "--dry-run" in sys.argv
copied: list[str] = []


def copy(src: Path, dst: Path) -> None:
    if not src.is_file():
        raise FileNotFoundError(src)
    copied.append(str(dst.relative_to(PUBLIC)))
    if not DRY:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def main() -> None:
    if not DRY and not (PUBLIC.parent / ".git").exists():
        raise SystemExit(f"{PUBLIC.parent} isn't the public repo; run this from the main checkout")
    copy(ROOT / "docs" / "public-README.md", PUBLIC / "README.md")
    copy(ROOT / "cover.jpg", PUBLIC / "cover.jpg")
    copy(ROOT / "cover-reel2.jpg", PUBLIC / "cover-reel2.jpg")
    for name in DATA:
        copy(ROOT / "data" / name, PUBLIC / "data" / name)
    for name in SCRIPTS:
        copy(ROOT / "scripts" / name, PUBLIC / "scripts" / name)
    copy(ROOT / "docs" / "data-challenges.md", PUBLIC / "docs" / "data-challenges.md")
    if not DRY and (PUBLIC / "video" / "src").exists():
        shutil.rmtree(PUBLIC / "video" / "src")
    for f in sorted((ROOT / "video" / "src").rglob("*")):
        if f.is_file():
            copy(f, PUBLIC / "video" / "src" / f.relative_to(ROOT / "video" / "src"))
    for name in VIDEO_FILES:
        copy(ROOT / "video" / name, PUBLIC / "video" / name)
    # DDD22: the follow-up Reel's Remotion source.
    if not DRY and (PUBLIC / "video-reel2" / "src").exists():
        shutil.rmtree(PUBLIC / "video-reel2" / "src")
    for f in sorted((ROOT / "video-reel2" / "src").rglob("*")):
        if f.is_file():
            copy(f, PUBLIC / "video-reel2" / "src" / f.relative_to(ROOT / "video-reel2" / "src"))
    for name in VIDEO_FILES + [".gitignore"]:
        copy(ROOT / "video-reel2" / name, PUBLIC / "video-reel2" / name)

    print(("would copy" if DRY else "published") + f" {len(copied)} files to {PUBLIC}:")
    for c in copied:
        print("  " + c)


if __name__ == "__main__":
    main()
