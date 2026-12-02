"""Export the series behind the storyboard's chart cards to video/src/data.json.

BLS and FHWA series are computed from the project's data files. The crash, theft and hail
figures are typed in from the research notes and are leads until re-read (see SOURCES below).

Run from the repo root:
    python projects/car-insurance/scripts/export_chart_data.py
"""
import json
from pathlib import Path

import pandas as pd

P = Path(__file__).resolve().parents[1]


def monthly_index(df, series):
    """Monthly values as [decimal year, index] with the 2019 average = 100."""
    x = df[(df.series == series) & (df.year >= 2019)].sort_values(["year", "month"])
    base = x[x.year == 2019].value.mean()
    return [[round(y + (m - 0.5) / 12, 3), round(v / base * 100, 2)] for y, m, v in zip(x.year, x.month, x.value)]


def annual_index(df, series):
    x = df[(df.series == series) & (df.year >= 2019)].groupby("year").value.mean()
    return [[int(y), round(v / x[2019] * 100, 1)] for y, v in x.items()]


cpi = pd.read_csv(P / "data/processed/cpi_monthly.csv")
drv = pd.read_csv(P / "data/processed/cpi_cost_drivers_monthly.csv")

# Miles driven: FHWA monthly totals (millions of miles) via FRED. January to August of each year,
# in trillions, so 2026 (data through August) compares like with like.
m = pd.read_csv(P / "data/raw/fred/TRFVOLUSM227NFWA.csv", parse_dates=["observation_date"])
m = m[(m.observation_date.dt.month <= 8) & (m.observation_date.dt.year >= 2019)]
miles = [[int(y), round(v / 1e6, 4)] for y, v in m.groupby(m.observation_date.dt.year).TRFVOLUSM227NFWA.sum().items()]

# NAIC per insured car (data/processed/per_car_dollars.csv, audited in docs/numbers-audit.md)
pc = pd.read_csv(P / "data/processed/per_car_dollars.csv")
own = pc[(pc.coverage == "physical_damage") & (pc.year >= 2019)].sort_values("year")
tot = pc[(pc.coverage == "total") & (pc.year >= 2019)].sort_values("year")
liab = pc[(pc.coverage == "liability") & (pc.year >= 2019)].sort_values("year")

out = {
    "insurance": monthly_index(cpi, "CUUR0000SETE"),   # BLS CPI, motor vehicle insurance
    "allPrices": monthly_index(cpi, "CUUR0000SA0"),    # BLS CPI, all items
    "parts": monthly_index(drv, "CUUR0000SETC"),       # BLS CPI, motor vehicle parts and equipment
    "usedCarsAnnual": annual_index(drv, "CUUR0000SETA02"),  # BLS CPI, used cars and trucks; 2026 is Jan-Oct
    "milesJanAug": miles,
    "ownPremium": [[int(y), round(v, 1)] for y, v in zip(own.year, own.premium_per_insured_car)],
    "ownClaims": [[int(y), round(v, 1)] for y, v in zip(own.year, own.losses_usd)],
    "ownMargin": [[int(y), float(v)] for y, v in zip(own.year, own.underwriting_profit_pct)],
    "liabMargin": [[int(y), float(v)] for y, v in zip(liab.year, liab.underwriting_profit_pct)],
    # Underwriting profit per insured car, all coverages. 2025 is a secondary estimate
    # (docs/research/crashes-and-2025.md section 2f), not NAIC's.
    "uwPerCar": [[int(y), round(v, 1)] for y, v in zip(tot.year, tot.underwriting_profit_usd)] + [[2025, 118.0]],
    # CCC: share of repairable appraisals with a calibration fee, by quarter. Q4 2019 is 2.6% (CCC's 2020
    # Crash Course, read in Repairer Driven News 2020-07-02, saved by David); Q1 2023 is 13.6% (CCC post);
    # 21.8% and 28.3% are from Crash Course 2026, whose Figure 32 labels 28.3% on the Q4 2025 bar.
    # Reading 21.8% as Q4 2024 is Claude's, from the bar's height. Card 33 types these in directly.
    "calibration": [[2019, 2.6], [2023, 13.6], [2024, 21.8], [2025, 28.3]],
    # NHTSA police-reported crashes, all severities (DOT HS 813 762 Table 1 and DOT HS 813 791 Table 2,
    # re-read 2026-12-01; 2023 is the restated figure from the 2024 note)
    "crashes": [[2019, 6756084], [2020, 5251006], [2021, 6103213], [2022, 5930697], [2023, 6138474], [2024, 6180241]],
    # HLDI theft claims per 1,000 insured vehicle years, 2003-23 models, by half-year
    # (docs/research/theft-regulation-and-after-2024.md, read by an agent)
    "theftHyundaiKia": [[2019.25, 1.0], [2019.75, 1.1], [2020.25, 1.0], [2020.75, 1.6], [2021.25, 2.1], [2021.75, 2.7],
                        [2022.25, 3.6], [2022.75, 7.7], [2023.25, 11.5], [2023.75, 11.7]],
    "theftOtherMakes": [[2019.25, 1.1], [2019.75, 1.2], [2020.25, 1.2], [2020.75, 1.5], [2021.25, 1.7], [2021.75, 2.0],
                        [2022.25, 2.1], [2022.75, 2.1], [2023.25, 1.6]],
    # Verisk ClaimSearch Trends 2023 Year-end Report, Figure 8 (read 2026-12-01 from David's download):
    # hail claims in millions, personal auto + homeowners + commercial auto. Personal auto alone:
    # 0.22, 0.19, 0.15, 0.20, 0.37.
    "hailClaims": [[2019, 0.75], [2020, 0.78], [2021, 0.65], [2022, 0.75], [2023, 1.21]],
    # The same figure split by policy. Homeowners runs to 2024 (2024 year-end report, Figure 7); Verisk
    # gives no personal auto count for 2024, so that series stops at 2023.
    "hailHomes": [[2019, 0.53], [2020, 0.58], [2021, 0.49], [2022, 0.55], [2023, 0.82], [2024, 0.75]],
    "hailCars": [[2019, 0.22], [2020, 0.19], [2021, 0.15], [2022, 0.20], [2023, 0.37]],
}
(P / "video/src/data.json").write_text(json.dumps(out), encoding="utf-8")
for k in ("insurance", "allPrices", "parts"):
    print(k, "first", out[k][0], "last", out[k][-1])
print("usedCarsAnnual", out["usedCarsAnnual"])
for k in ("milesJanAug", "ownPremium", "ownClaims", "ownMargin", "uwPerCar"):
    print(k, out[k])
