"""Meth-type deaths that also involved a fentanyl-type opioid, 1999 to 2025.

Input:  data/raw/cdc_wonder/wonder_meth_and_opioid_1999_2020.csv
        data/raw/cdc_wonder/wonder_meth_and_opioid_2018_2025.csv
        (David's hand exports from CDC WONDER, 2026-12-03: T43.6 AND T40.4)
        data/final/meth_deaths_us_1999_2024.csv (NIDA's table, the second source)
Output: data/final/meth_with_fentanyl_1999_2025.csv

WONDER hides 2000 and 2001 (counts under 10); NIDA's table has them (7 and 6).
2025 is provisional. The partial 2026 row is dropped.

Run from projects/breaking-bad:  python scripts/build_meth_fentanyl_2025.py
"""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "cdc_wonder"


def read(name: str) -> pd.Series:
    d = pd.read_csv(RAW / name)
    d = d[pd.to_numeric(d["Year Code"], errors="coerce").notna()]
    d = d[d["Year Code"].astype(int) <= 2025]
    return pd.to_numeric(d.set_index(d["Year Code"].astype(int))["Deaths"], errors="coerce")


def main() -> None:
    old = read("wonder_meth_and_opioid_1999_2020.csv")
    new = read("wonder_meth_and_opioid_2018_2025.csv")
    assert (old.loc[2018:2020] == new.loc[2018:2020]).all()
    wonder = pd.concat([old.loc[:2017], new])
    nida = pd.read_csv(ROOT / "data/final/meth_deaths_us_1999_2024.csv").set_index("year")
    both = pd.DataFrame({"wonder": wonder, "nida": nida.with_fentanyl_type})
    seen = both.dropna()
    assert (seen.wonder == seen.nida).all(), seen[seen.wonder != seen.nida]
    print("years where both sources have a count and agree:", len(seen))

    t = pd.DataFrame({"with_fentanyl_type": both.wonder.fillna(both.nida).astype(int)})
    t["source"] = "CDC WONDER export"
    t.loc[both.wonder.isna(), "source"] = "NIDA table (WONDER hides counts under 10)"
    t["provisional"] = t.index == 2025
    t.index.name = "year"
    t.to_csv(ROOT / "data/final/meth_with_fentanyl_1999_2025.csv")
    print(t.to_string())


if __name__ == "__main__":
    main()
