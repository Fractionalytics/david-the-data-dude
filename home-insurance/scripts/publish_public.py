"""Sync everything visitors should see into the public repo (../david-the-data-dude/home-insurance).

    python projects/home-insurance/scripts/publish_public.py      (from the main checkout, after merging)
    python projects/home-insurance/scripts/publish_public.py --dry-run   (list what would be copied)

Copies only what is behind the Reel's numbers and ours to share (David, 2026-12-22: "Reel's numbers only"):
- README.md (from docs/public-README.md, written and fact-checked here) and the Reel cover (cover.jpg).
- data/: reel_chart_data.csv (every charted number, from video/src/data.ts), florida_market_share_history.csv and
  citizens_policies_history.csv.
- scripts/export_chart_data.py and market_share_and_citizens.py, with requirements.txt; docs/data-challenges.md;
  the Remotion source in video/.

Deliberately NOT copied: data/raw/ (Keys and Mulder's files, which belong to the authors; every third-party PDF;
the regulator's spreadsheet; Census, NOAA, FEMA, Zillow and BLS downloads); every other table in data/ and its
script (border counties, hail, flood, California and other exploration kept for later Reels); docs/findings.md,
florida-system-synthesis.md, spot-checks.md, screenshot-sources.md, caption-and-first-comment.md, the *-beats.md
files and research/ (working notes); charts/ (exploratory); the card clips (too big for GitHub);
video/public/david-still.png, scripts/rough_cutout.py and video/check_*.py (they use a still of David);
CLAUDE.md, NEXT_SESSION.md and .env.

Writing files here publishes nothing; committing and pushing the public repo does.
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
PUBLIC = ROOT.parents[2] / "david-the-data-dude" / "home-insurance"

DATA = ["reel_chart_data.csv", "florida_market_share_history.csv", "citizens_policies_history.csv"]
SCRIPTS = ["export_chart_data.py", "market_share_and_citizens.py", "publish_public.py"]
VIDEO_FILES = ["package.json", "package-lock.json", "tsconfig.json", "remotion.config.ts", "README.md",
               "render-cards.mjs", "render-stills.mjs"]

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
    for name in DATA:
        copy(ROOT / "data" / name, PUBLIC / "data" / name)
    for name in SCRIPTS:
        copy(ROOT / "scripts" / name, PUBLIC / "scripts" / name)
    copy(REPO / "requirements.txt", PUBLIC / "scripts" / "requirements.txt")
    copy(ROOT / "docs" / "data-challenges.md", PUBLIC / "docs" / "data-challenges.md")
    if not DRY and (PUBLIC / "video" / "src").exists():
        shutil.rmtree(PUBLIC / "video" / "src")
    for f in sorted((ROOT / "video" / "src").rglob("*")):
        if f.is_file():
            copy(f, PUBLIC / "video" / "src" / f.relative_to(ROOT / "video" / "src"))
    for name in VIDEO_FILES:
        copy(ROOT / "video" / name, PUBLIC / "video" / name)

    print(("would copy" if DRY else "published") + f" {len(copied)} files to {PUBLIC}:")
    for c in copied:
        print("  " + c)


if __name__ == "__main__":
    main()
