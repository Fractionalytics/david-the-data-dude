"""Sync everything visitors should see into the public repo (../david-the-data-dude/breaking-bad).

    python projects/breaking-bad/scripts/publish_public.py      (from the main checkout, after merging)
    python projects/breaking-bad/scripts/publish_public.py --dry-run   (list what would be copied)

Copies only what is ours to share:
- README.md (from docs/public-README.md, written and fact-checked here) and the Reel cover.
- data/: the yearly death tables behind the Reel's charts (built from CDC WONDER exports and NIDA's workbook),
  and data/transcribed/ (numbers typed from the printed labels of DEA and NDIC reports, with its README).
- scripts/: the scripts behind the Reel's numbers and charts, with requirements.txt.
- docs/data-challenges.md, and the Remotion source in video/ (its data.json holds every number the clips draw).

Deliberately NOT copied: data/raw (the DEA spreadsheet and PDFs, a journal manuscript, an expert's testimony and
the CDC WONDER exports; all linked from the README, and WONDER's terms cover its exports), data/interim (page
renders of those PDFs), the DEA lab-file and age tables in data/final and their scripts (not in the Reel),
docs/findings.md, research-summary.md, beat-skeleton.md, spot-checks.md, the script reviews and
caption-and-first-comment.md (working notes), docs/charts (exploratory), the rendered clips (too big for GitHub),
video/public/david-still.png and the check_*.py previews (they show a still of David's frame), CLAUDE.md,
NEXT_SESSION.md and .env.

Writing files here publishes nothing; committing and pushing the public repo does.
"""
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
PUBLIC = ROOT.parents[2] / "david-the-data-dude" / "breaking-bad"

DATA = ["meth_deaths_us_1999_2024.csv", "meth_no_opioid_2018_2025.csv", "meth_with_fentanyl_1999_2025.csv",
        "meth_deaths_state_spread.csv"]
SCRIPTS = ["build_end_user_timeline.py", "build_no_opioid_2025.py", "build_meth_fentanyl_2025.py",
           "chart_labs_and_border.py", "chart_shift_visuals.py", "export_video_data.py", "publish_public.py"]
VIDEO_FILES = ["package.json", "package-lock.json", "tsconfig.json", "remotion.config.ts", "README.md",
               "render-cards.mjs", "render-options.mjs"]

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
        copy(ROOT / "data" / "final" / name, PUBLIC / "data" / name)
    for f in sorted((ROOT / "data" / "transcribed").iterdir()):
        if f.is_file():
            copy(f, PUBLIC / "data" / "transcribed" / f.name)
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
