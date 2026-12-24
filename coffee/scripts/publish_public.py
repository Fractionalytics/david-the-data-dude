"""Sync everything visitors should see for the coffee Reel into the public repo (../david-the-data-dude/coffee).

    python projects/margarine/scripts/publish_public.py --dry-run   (list what would be copied)
    python projects/margarine/scripts/publish_public.py             (from the main checkout, after merging)

Copies: README.md (from docs/public-README.md), cover.jpg once it exists, the three tables behind the Reel, the
scripts that build them, the coffee entries of the data-challenges log (renumbered), and the Remotion source.

Deliberately NOT copied: raw downloads, every file about other foods, the exploratory coffee tests and
charts, working notes (caption, visual plan, margins, climate, spot checks), video/public/ (stills of David), the
review-still tools that use them, rendered clips, CLAUDE.md, NEXT_SESSION.md and .env.

Writing files here publishes nothing; committing and pushing the public repo does.
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT.parents[2] / "david-the-data-dude" / "coffee"
DATA = ["coffee_value_chain.csv", "coffee_tariffs_monthly.csv", "coffee_stockpiles.csv"]
SCRIPTS = ["cpi_categories.py", "fetch_coffee.py", "fetch_coffee_imports.py", "fetch_coffee_supply.py", "coffee_test.py",
           "coffee_tariffs.py", "chart_coffee.py", "chart_coffee_build.py", "chart_coffee_maps.py", "export_video_data.py",
           "publish_public.py"]
VIDEO_FILES = ["package.json", "package-lock.json", "tsconfig.json", "remotion.config.ts", "README.md", "render-cards.mjs", ".gitignore"]
CHALLENGES = range(20, 26)  # the coffee entries of docs/data-challenges.md

DRY = "--dry-run" in sys.argv
copied: list[str] = []


def write(dst: Path, src: Path | None = None, text: str = "") -> None:
    if src and not src.is_file():
        raise FileNotFoundError(src)
    copied.append(dst.relative_to(PUBLIC).as_posix())
    if not DRY:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst) if src else dst.write_text(text, encoding="utf-8", newline="\n")


def challenges() -> str:
    log = (ROOT / "docs" / "data-challenges.md").read_text(encoding="utf-8")
    entries = {int(n): body.strip() for n, body in re.findall(r"^## (\d+)\. (.*?)(?=^## \d+\. |\Z)", log, re.M | re.S)}
    out = ["# Data challenges: coffee", "The inside look: data problems hit while working, with the numbers."]
    out += [f"## {i}. {entries[n]}" for i, n in enumerate(CHALLENGES, 1)]
    text = "\n\n".join(out) + "\n"
    text = text.replace(" (entry 15)", "")  # points at an entry about other foods
    if re.search(r"\bentry \d", text):
        raise SystemExit("A published entry still points at another entry by number")
    return text


def main() -> None:
    if not DRY and not (PUBLIC.parent / ".git").exists():
        raise SystemExit(f"{PUBLIC.parent} isn't the public repo; run this from the main checkout")
    write(PUBLIC / "README.md", ROOT / "docs" / "public-README.md")
    if (ROOT / "cover.jpg").exists():
        write(PUBLIC / "cover.jpg", ROOT / "cover.jpg")
    for name in DATA:
        write(PUBLIC / "data" / name, ROOT / "data" / name)
    for name in SCRIPTS:
        write(PUBLIC / "scripts" / name, ROOT / "scripts" / name)
    write(PUBLIC / "docs" / "data-challenges.md", text=challenges())
    if not DRY and (PUBLIC / "video" / "src").exists():
        shutil.rmtree(PUBLIC / "video" / "src")
    for f in sorted((ROOT / "video" / "src").rglob("*")):
        if f.is_file():
            write(PUBLIC / "video" / "src" / f.relative_to(ROOT / "video" / "src"), f)
    for name in VIDEO_FILES:
        write(PUBLIC / "video" / name, ROOT / "video" / name)
    print(("would copy" if DRY else "published") + f" {len(copied)} files to {PUBLIC}:")
    print("\n".join("  " + c for c in copied))


if __name__ == "__main__":
    main()
