"""Exploratory chart: US meth lab incidents and southwest border meth seizures.

Input:  data/transcribed/ndta2020_labs_and_border.csv
        (printed data labels typed from DEA's 2020 threat assessment,
        Figure 14 p. 22 and Figure 16 p. 24)
Output: docs/charts/explore-08-labs-down-border-up.png

Lab incidents count labs, dump sites and equipment-only seizures (National
Seizure System). Border seizures are Customs and Border Protection, 2013 on.

Run from projects/breaking-bad:  python scripts/chart_labs_and_border.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    d = pd.read_csv(ROOT / "data/transcribed/ndta2020_labs_and_border.csv")
    b = d.dropna(subset=["swb_meth_seized_kg"])
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(8, 7), sharex=True)
    a1.plot(d.year, d.lab_incidents, "o-", color="tab:red")
    a1.axvline(2006, color="0.5", ls="--", lw=1)
    a1.text(2006.1, 22000, "US law takes effect (2006)", fontsize=8, color="0.3")
    a1.set_ylabel("meth lab incidents in the US")
    a1.set_title("Labs in the US down, meth at the border up, 2000-2019\n"
                 "DEA 2020 National Drug Threat Assessment, Figures 14 and 16", fontsize=10)
    a2.bar(b.year, b.swb_meth_seized_kg, color="0.35")
    a2.set_ylabel("kg of meth seized at the southwest border")
    a2.set_xticks(range(2000, 2020, 2))
    for ax in (a1, a2):
        ax.axvspan(2008.05, 2013.74, color="gold", alpha=0.2, zorder=0)
    a2.text(2010.9, 60000, "show on air", ha="center", fontsize=8)
    a2.text(2006, 30000, "no border figures\nin this series before 2013", fontsize=8,
            color="0.4", ha="center")
    fig.tight_layout()
    fig.savefig(ROOT / "docs/charts/explore-08-labs-down-border-up.png", dpi=150)


if __name__ == "__main__":
    main()
