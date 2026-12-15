"""Export the series behind beef Reel 2's chart cards (DDD22) to video-reel2/src/data.json.

Everything comes from files already in data/, except two hand-entered sets marked below.
Nothing is fetched.

Run:  python scripts/export_reel2_data.py
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

P = Path(__file__).resolve().parents[1]
DATA = P / "data"


def rows(name):
    with (DATA / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


# Farm-to-wholesale spread (ERS), 2026 cents per retail lb of Choice beef: calendar-year averages
# of the monthly real series. 2026 is January to November. These are the numbers spoken on cards
# 12, 16 and 25 (1980 102.9, 2015 54.4, 2019 109.5, 2021 192.0, 2022 103.3, 2026 34.5).
by_year = defaultdict(list)
for r in rows("packer_spread_monthly.csv"):
    y = int(r["month"][:4])
    if y >= 1980 and r["spread_2026_cents"]:
        by_year[y].append(float(r["spread_2026_cents"]))
spread = [[y, round(sum(v) / len(v), 1)] for y, v in sorted(by_year.items())]

# Top four packers' share of steer and heifer slaughter (GIPSA / AMS), percent.
conc = [[int(r["year"]), float(r["top4_pct_steer_heifer"])] for r in rows("packer_concentration.csv")]

# Beef cows on January 1, million head (USDA NASS).
cows = [[int(r["year"]), round(float(r["beef_cows"]) / 1000, 2)] for r in rows("beef_annual.csv")
        if r["beef_cows"] and int(r["year"]) >= 1980]

# Tyson beef segment operating income, $ billion, fiscal years, nominal (10-Ks). FY2026 uses
# Tyson's new segment definition (excludes corporate expenses and amortization).
tyson = [[int(r["fiscal_year"]), round(float(r["segment_operating_income_musd"]) / 1000, 3)] for r in rows("tyson_beef_segment.csv")]

# Cow-calf returns per cow (ERS), 2025 dollars: over operating costs and over total costs.
ranch = rows("ranch_returns_per_cow.csv")
ranch_op = [[int(r["year"]), int(r["over_operating_2025usd"])] for r in ranch]
ranch_total = [[int(r["year"]), int(r["over_total_2025usd"])] for r in ranch]

# HAND-ENTERED: unused beef packing plant capacity, percent, 2005-2020, read off ERS's chart
# "Excess capacity in meatpacking industry was eliminated after 2015" (ERS chart image, "Figure 3" in the concentration page;
# data from a 2021 Texas A&M workshop, not published as numbers). Bar tops measured in pixels:
# zero line y 769, 10% at y 242, so 52.7 px per point; read to the nearest 0.1.
capacity = [[2005, 9.2], [2006, 3.9], [2007, 2.0], [2008, 0.6], [2009, 2.9], [2010, 0.1], [2011, 1.9], [2012, 5.6],
            [2013, 1.9], [2014, 6.0], [2015, 8.1], [2016, -2.0], [2017, -2.0], [2018, -5.1], [2019, -5.8], [2020, -0.4]]

# HAND-ENTERED: farms with beef cows, Census of Agriculture. 1982 Census Table 22 (957,698) and
# 2022 Census Table 16 (622,162). See docs/data-challenges.md entry 29.
ranches = [[1982, 957698], [2022, 622162]]

# HAND-ENTERED: producers on beef cattle ranching and farming farms (NAICS 112111) by age group,
# Census of Agriculture Table 75 (2022: data/raw/census-2022/st99_1_075_075.pdf, PDF page 18;
# 2017: data/raw/census-2017/st99_1_0075_0075.pdf, PDF page 18). Up to four producers per farm.
AGES = {  # under 25, 25-34, 35-44, 45-54, 55-64, 65-74, 75+
    2017: [18118, 76117, 123280, 191263, 285967, 234873, 130194],
    2022: [17056, 67029, 109595, 144345, 231296, 227230, 134129],
}
age65 = [[y, round(100 * (g[5] + g[6]) / sum(g), 1)] for y, g in AGES.items()]

out = {"spread": spread, "conc": conc, "cows": cows, "tyson": tyson, "ranchOp": ranch_op,
       "ranchTotal": ranch_total, "capacity": capacity, "ranches": ranches, "age65": age65}
dest = P / "video-reel2/src/data.json"
dest.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
print("wrote", dest)
for k in ("spread",):
    d = dict(out[k])
    print(k, {y: d[y] for y in (1980, 2015, 2019, 2021, 2022, 2026)})
print("age65", age65)
print("cows", dict(cows)[2014], dict(cows)[2019])
