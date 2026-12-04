"""Meth-type deaths with and without any opioid, 2018 to 2025 (2025 provisional).

Input:  data/raw/cdc_wonder/wonder_meth_all_2018_2025.csv
        data/raw/cdc_wonder/wonder_meth_with_opioids_2018_2025.csv
        (David's hand exports from CDC WONDER's provisional database, 2026-12-03)
        data/final/meth_deaths_us_1999_2024.csv (to check 2018-2024 agree)
Output: data/final/meth_no_opioid_2018_2025.csv

Run from projects/breaking-bad:  python scripts/build_no_opioid_2025.py
"""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "cdc_wonder"


def read(name: str) -> pd.Series:
    d = pd.read_csv(RAW / name, nrows=8)
    return d.set_index(d["Year Code"].astype(int))["Deaths"].astype(int)


def main() -> None:
    t = pd.DataFrame({"deaths": read("wonder_meth_all_2018_2025.csv"),
                      "with_any_opioid": read("wonder_meth_with_opioids_2018_2025.csv")})
    t["without_any_opioid"] = t.deaths - t.with_any_opioid
    t["provisional"] = t.index == 2025
    old = pd.read_csv(ROOT / "data/final/meth_deaths_us_1999_2024.csv").set_index("year")
    for c in ("deaths", "with_any_opioid", "without_any_opioid"):
        assert (t.loc[2018:2024, c] == old.loc[2018:2024, c]).all(), c
    t.index.name = "year"
    t.to_csv(ROOT / "data/final/meth_no_opioid_2018_2025.csv")
    print(t.to_string())


if __name__ == "__main__":
    main()
