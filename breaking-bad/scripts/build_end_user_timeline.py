"""End-user timeline: US deaths involving meth-type stimulants, 1999-2024.

Reads two files that already live in projects/sedans-to-suvs (read-only):
  data/raw/nida/overdose_data_1999-2023_1.16.25.xlsx   NIDA, from CDC WONDER;
      "psychostimulants with abuse potential" (ICD-10 T43.6, mostly meth),
      with and without opioids, with and without fentanyl-type opioids
  data/final/research_meth_gap_timeline_us.csv         adds 2024 (no fentanyl split)
  data/final/meth_per_million_state_year.csv           state rates, 2009-2024
  data/final/stim_no_opioid_by_age.csv                 age of those who died, 2018-2024

Output: data/final/meth_deaths_us_1999_2024.csv
        data/final/meth_deaths_state_spread.csv
        data/final/meth_deaths_age_2018_2024.csv
        docs/charts/explore-05-meth-deaths-1999-2024.png

Run from projects/breaking-bad:  python scripts/build_end_user_timeline.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
S2S = ROOT.parent / "sedans-to-suvs"
OUT = ROOT / "data" / "final"

ROWS = {
    "deaths": "Psychostimulants With Abuse Potential (primarily methamphetamine)6",
    "with_any_opioid": "Psychostimulants With Abuse Potential AND Any Opioid",
    "without_any_opioid": "Psychostimulants With Abuse Potential WITHOUT Any Opioid",
    "with_fentanyl_type": "Psychostimulants With Abuse Potential AND Synthetic Opioids other than           Methadone",
    "without_fentanyl_type": "Psychostimulants With Abuse Potential WITHOUT Synthetic Opioids other than Methadone",
}


def main() -> None:
    raw = pd.read_excel(S2S / "data/raw/nida/overdose_data_1999-2023_1.16.25.xlsx",
                        sheet_name="Number Drug OD Deaths", header=None)
    labels = raw[1].astype(str).str.replace(r"\s+", " ", regex=True).str.strip()
    years = list(range(1999, 2024))
    t = pd.DataFrame({"year": years})
    for col, label in ROWS.items():
        want = " ".join(label.split())
        row = raw[labels == want]
        assert len(row) == 1, (col, len(row))
        t[col] = row.iloc[0, 2:2 + len(years)].astype(int).values

    repo = pd.read_csv(S2S / "data/final/research_meth_gap_timeline_us.csv")
    # the two sources must agree where they overlap (2009-2023)
    both = t.merge(repo, on="year")
    assert (both.deaths == both.psychostim_all).all()
    assert (both.without_any_opioid == both.without_opioids).all()
    r24 = repo[repo.year == 2024].iloc[0]
    t.loc[len(t)] = {"year": 2024, "deaths": int(r24.psychostim_all),
                     "with_any_opioid": int(r24.with_opioids),
                     "without_any_opioid": int(r24.without_opioids),
                     "with_fentanyl_type": pd.NA, "without_fentanyl_type": pd.NA}
    t["pct_with_fentanyl_type"] = (100 * t.with_fentanyl_type.astype("Float64")
                                   / t.deaths).round(1)
    t.to_csv(OUT / "meth_deaths_us_1999_2024.csv", index=False)
    print(t.to_string(index=False))

    # how many states are above a given death rate, by year
    st = pd.read_csv(S2S / "data/final/meth_per_million_state_year.csv")
    spread = st.groupby("year").agg(
        states_reported=("per_million", "count"),
        states_10_plus=("per_million", lambda s: (s >= 10).sum()),
        states_50_plus=("per_million", lambda s: (s >= 50).sum()),
        states_100_plus=("per_million", lambda s: (s >= 100).sum()),
        median_per_million=("per_million", "median"),
    ).reset_index()
    spread.to_csv(OUT / "meth_deaths_state_spread.csv", index=False)
    print(spread.to_string(index=False))

    age = pd.read_csv(S2S / "data/final/stim_no_opioid_by_age.csv")
    age = age[age.drug == "meth"][["year", "without", "with_", "share55_without",
                                   "share55_with", "mean_age_without", "mean_age_with"]]
    age.round(3).to_csv(OUT / "meth_deaths_age_2018_2024.csv", index=False)
    print(age.round(3).to_string(index=False))

    fig, ax = plt.subplots(figsize=(9, 4.8))
    f = t[t.year <= 2023]
    ax.bar(f.year, f.without_fentanyl_type, color="tab:red", label="without fentanyl-type opioids")
    ax.bar(f.year, f.with_fentanyl_type, bottom=f.without_fentanyl_type, color="0.35",
           label="with fentanyl-type opioids")
    ax.bar([2024], [t[t.year == 2024].deaths.iloc[0]], color="0.75",
           label="2024 (split not in this file)")
    ax.axvspan(2007.55, 2013.45, color="gold", alpha=0.25, zorder=0)
    ax.text(2010.5, 33000, "show on air\n2008-2013", ha="center", fontsize=8)
    ax.set_ylabel("deaths per year")
    ax.legend(loc="upper left", fontsize=8)
    ax.set_title("US overdose deaths involving meth-type stimulants (T43.6), 1999-2024\n"
                 "NIDA / CDC WONDER", fontsize=10)
    fig.tight_layout()
    fig.savefig(ROOT / "docs/charts/explore-05-meth-deaths-1999-2024.png", dpi=150)


if __name__ == "__main__":
    main()
