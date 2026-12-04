"""Write the numbers the Remotion cards draw to video/src/data.json.

Every chart card reads this one file, so a data fix is one re-run.

Inputs:
  data/transcribed/ndta2020_labs_and_border.csv          cards 11-13, 19
  data/transcribed/stride_quarterly_2006_2009.csv        card 18 (Jul-Sep 2007)
  data/transcribed/ndta2019_purchases_quarterly_2013_2017.csv  card 18 (Oct-Dec 2017)
  ../sedans-to-suvs/video/src/reel2/assets.json (read-only)    cards 26-28, state tile map
  data/final/meth_deaths_us_1999_2024.csv, meth_no_opioid_2018_2025.csv   cards 29-30
  data/final/meth_with_fentanyl_1999_2025.csv            cards 32-33
  ../sedans-to-suvs/video/src/data/data.json (read-only)       card 34, pedestrian rate
Card 31's three counts are typed here from docs/findings.md (CDC WONDER, 2023).

Run from projects/breaking-bad:  python scripts/export_video_data.py
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
SEDANS = ROOT.parent / "sedans-to-suvs" / "video" / "src"


def main() -> None:
    lb = pd.read_csv(ROOT / "data/transcribed/ndta2020_labs_and_border.csv")
    labs = [{"year": int(r.year), "v": int(r.lab_incidents)} for r in lb.itertuples()]
    border = [{"year": int(r.year), "v": int(r.swb_meth_seized_kg)}
              for r in lb.dropna(subset=["swb_meth_seized_kg"]).itertuples()]

    a = pd.read_csv(ROOT / "data/transcribed/stride_quarterly_2006_2009.csv").set_index("quarter")
    b = pd.read_csv(ROOT / "data/transcribed/ndta2019_purchases_quarterly_2013_2017.csv")
    late = b[(b.year == 2017) & (b.quarter == 4)].iloc[0]
    then_now = {
        "then": {"label": "Jul–Sep 2007", "price": float(a.loc["2007Q3", "price_per_pure_gram"]),
                 "purity": float(a.loc["2007Q3", "purity_mean"])},
        "now": {"label": "Oct–Dec 2017", "price": float(late.price_per_pure_gram_usd),
                "purity": float(late.purity_pct)},
    }

    meth_map = json.loads((SEDANS / "reel2/assets.json").read_text(encoding="utf-8"))["methMap"]

    us = pd.read_csv(ROOT / "data/final/meth_deaths_us_1999_2024.csv").set_index("year")
    recent = pd.read_csv(ROOT / "data/final/meth_no_opioid_2018_2025.csv").set_index("year")
    no_opioid = []
    for y in range(2000, 2026):
        if y in recent.index:
            no_opioid.append({"year": y, "v": int(recent.loc[y, "without_any_opioid"]),
                              "provisional": bool(recent.loc[y, "provisional"])})
        else:
            no_opioid.append({"year": y, "v": int(us.loc[y, "without_any_opioid"]), "provisional": False})
    # the two sources overlap in 2018-2024 and must agree
    for y in range(2018, 2025):
        assert int(us.loc[y, "without_any_opioid"]) == int(recent.loc[y, "without_any_opioid"]), y

    fen = pd.read_csv(ROOT / "data/final/meth_with_fentanyl_1999_2025.csv").set_index("year")
    share = []
    for y in range(2013, 2026):
        total = int(recent.loc[y, "deaths"]) if y in recent.index else int(us.loc[y, "deaths"])
        share.append({"year": y, "v": round(100 * int(fen.loc[y, "with_fentanyl_type"]) / total, 1),
                      "provisional": bool(fen.loc[y, "provisional"])})

    ped = json.loads((SEDANS / "data/data.json").read_text(encoding="utf-8"))["rates"]["us"]

    out = {
        "labs": labs,
        "border": border,
        "thenNow": then_now,
        "methMap": meth_map,
        "noOpioid": no_opioid,
        "fentanylShare": share,
        "wave4": {"year": 2023, "total": 41583, "meth": 23065, "cocaine": 22253, "both": 3735},
        "pedRate": [{"year": int(d["year"]), "v": float(d["rate"])} for d in ped],
    }
    dest = ROOT / "video/src/data.json"
    dest.write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("wrote", dest)
    print("no-opioid 2013, 2021, 2025:", [d["v"] for d in no_opioid if d["year"] in (2013, 2021, 2025)])
    print("share 2013, 2023, 2025:", [d["v"] for d in share if d["year"] in (2013, 2023, 2025)])
    print("then/now:", then_now)


if __name__ == "__main__":
    main()
