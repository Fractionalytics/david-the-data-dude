"""Sync everything visitors should see into the public repo (../david-the-data-dude/car-insurance).

    python projects/car-insurance/scripts/publish_public.py      (from the main checkout, after merging)
    python projects/car-insurance/scripts/publish_public.py --dry-run   (list what would be copied)

Copies only what is ours to share:
- README.md (from docs/public-README.md, written and fact-checked here) and the Reel cover (cover.jpg).
- data/: the BLS price series and their API responses, FHWA's monthly miles (via FRED), and our tables built
  from NAIC's reports (per_car_dollars.csv, breakdown_2019_2024.csv, cumulative_margin.csv).
- scripts/ (the pipeline behind the Reel's numbers) with requirements.txt, docs/data-challenges.md, and the
  Remotion source in video/.

Deliberately NOT copied: every third-party publication in data/raw/pdf/ and data/raw/html/ (NAIC, J.D. Power,
Triple-I, Verisk, HLDI, CCC, AAA, IRC, CFA and the trade article), iso_claims_table.csv (ISO's table, copied
from Triple-I's page), naic_freq_sev.csv and source_values.csv (NAIC's figures transcribed row by row),
docs/breakdown.md, guess-tests.md, numbers-audit.md, script-audit.md, spot-checks.md, research/ and
caption-and-first-comment.md (working notes), charts/ (exploratory), the card clips (too big for GitHub),
public/speaker-*.png and render-previews.mjs (they show stills of David's frame), CLAUDE.md, NEXT_SESSION.md
and .env.

Writing files here publishes nothing; committing and pushing the public repo does.
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
PUBLIC = ROOT.parents[2] / "david-the-data-dude" / "car-insurance"

DATA = ["cpi_monthly.csv", "cpi_cost_drivers_monthly.csv", "per_car_dollars.csv", "breakdown_2019_2024.csv",
        "cumulative_margin.csv"]
RAW = ["bls/cost_drivers_2019_2026.json", "bls/cpi_2018_2020.json", "bls/cpi_2021_2023.json",
       "bls/cpi_2024_2026.json", "fred/TRFVOLUSM227NFWA.csv"]
SCRIPTS = ["build_per_car.py", "breakdown.py", "cost_drivers.py", "naic_freq_sev.py", "chart_premiums.py",
           "export_chart_data.py", "publish_public.py"]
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
    for name in DATA:
        copy(ROOT / "data" / "processed" / name, PUBLIC / "data" / name)
    for name in RAW:
        copy(ROOT / "data" / "raw" / name, PUBLIC / "data" / "raw" / name)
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
