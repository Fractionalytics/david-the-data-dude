"""How many live cattle the US imports from Mexico, by year and by month.

Reads two USDA ERS Livestock and Meat International Trade Data files (page updated
2026-11-05, https://www.ers.usda.gov/data-products/livestock-and-meat-international-trade-data),
saved by hand into data/usda-cattle-trade/:
  cattle-annual.csv   /media/29553/cattle-annual-and-cumulative-year-to-date-us-trade-head.csv
  cattle-monthly.csv  /media/29545/cattle-monthly-us-trade-head.csv

Writes data/mexico_cattle_imports.csv (head per year, Mexico, Canada and all countries).
A month with no row in the monthly file is a month with no imports.

Run with: python -I scripts/mexico_cattle_imports.py
"""
import csv
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "usda-cattle-trade"


def imports(name):
    with open(SRC / name, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["TRADE_FLOW"] == "Imports" and r["COMMODITY_DESC"] == "Cattle, total":
                yield r, int(float(r["AMOUNT"].replace(",", "")))


annual = defaultdict(dict)
for r, head in imports("cattle-annual.csv"):
    if r["TIMEPERIOD_DESC"] == "Annual":
        annual[int(r["YEAR_ID"])][r["GEOGRAPHY_DESC"]] = head

rows = [{"year": y, "mexico": a.get("Mexico", 0), "canada": a.get("Canada", 0), "all_countries": a["World total"]}
        for y, a in sorted(annual.items()) if y >= 2015]
with open(ROOT / "data" / "mexico_cattle_imports.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)

print("year     Mexico     Canada  all countries  Mexico share")
for r in rows:
    print(f"{r['year']}  {r['mexico']:9,}  {r['canada']:9,}  {r['all_countries']:13,}  {100 * r['mexico'] / r['all_countries']:5.0f}%")

by_year = {r["year"]: r["mexico"] for r in rows}
avg = sum(by_year[y] for y in range(2020, 2025)) / 5
print(f"\nMexico, 2020 to 2024 average: {avg:,.0f} head a year")
print(f"Mexico, 2025: {by_year[2025]:,} head, {100 * (by_year[2025] / by_year[2024] - 1):+.0f}% on 2024, "
      f"{by_year[2024] - by_year[2025]:,} fewer")

monthly = defaultdict(int)
for r, head in imports("cattle-monthly.csv"):
    if r["GEOGRAPHY_DESC"] == "Mexico":
        monthly[(int(r["YEAR_ID"]), int(r["TIMEPERIOD_ID"]))] = head
print("\nMexico by month (thousand head), January to December")
for y in (2023, 2024, 2025, 2026):
    print(y, " ".join(f"{monthly[(y, m)] / 1000:5.0f}" for m in range(1, 13)))
