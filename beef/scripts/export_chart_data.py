"""Export the series behind the beef Reel's chart cards to video/src/data.json.

Everything is computed from files already in data/. Nothing is fetched.

Run:  python scripts/export_chart_data.py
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


def dec(month):
    y, m = month.split("-")
    return round(int(y) + (int(m) - 0.5) / 12, 3)


def monthly_index(series, sid):
    """Monthly values from January 2019 as [decimal year, index], with the 2019 average = 100."""
    v = {m: x for m, x in series[sid].items() if m >= "2019-01"}
    base = sum(x for m, x in v.items() if m.startswith("2019")) / 12
    return [[dec(m), round(100 * v[m] / base, 2)] for m in sorted(v)]


long_run = defaultdict(dict)
for r in rows("beef_long_run.csv"):
    long_run[r["series_id"]][r["month"]] = float(r["value"])

annual = {int(r["year"]): r for r in rows("beef_annual.csv")}

# Hay: BLS PPI "Hay and hayseeds", centered 3-month average (the monthly series jumps), 2019 average = 100.
hay = {r["month"]: float(r["index"]) for r in rows("hay_prices.csv") if r["series_id"] == "WPU0181"}
months = sorted(hay)
smooth = {m: sum(hay[k] for k in months[max(0, i - 1):i + 2]) / len(months[max(0, i - 1):i + 2]) for i, m in enumerate(months)}
hay_base = sum(v for m, v in smooth.items() if m.startswith("2019")) / 12
hay_pts = [[dec(m), round(100 * smooth[m] / hay_base, 2)] for m in months if m >= "2019-01"]

# Cattle from Mexico, thousand head a month. A month with no row had no imports.
mex = defaultdict(float)
with (DATA / "usda-cattle-trade" / "cattle-monthly.csv").open(encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        if (r["TRADE_FLOW"], r["COMMODITY_DESC"], r["GEOGRAPHY_DESC"]) == ("Imports", "Cattle, total", "Mexico"):
            mex[(int(r["YEAR_ID"]), int(r["TIMEPERIOD_ID"]))] = float(r["AMOUNT"].replace(",", "")) / 1000
mex_last = max(k for k, v in mex.items() if v > 0)
mex_pts = [[round(y + (m - 0.5) / 12, 3), round(mex[(y, m)], 1)]
           for y in range(2019, mex_last[0] + 1) for m in range(1, 13) if (y, m) <= mex_last]

out = {
    "beef": monthly_index(long_run, "CUUR0000SEFC"),       # BLS CPI, beef and veal
    "pork": monthly_index(long_run, "CUUR0000SEFD"),       # BLS CPI, pork
    "chicken": monthly_index(long_run, "CUUR0000SEFF01"),  # BLS CPI, chicken
    "allPrices": monthly_index(long_run, "CUUR0000SA0"),   # BLS CPI, all items
    # USDA ERS: beef eaten per person, pounds (retail weight)
    "lbPerPerson": [[y, round(float(annual[y]["beef_lb_per_person"]), 1)] for y in range(2019, 2026)],
    "hay": hay_pts,
    # USDA NASS: all cattle and calves on January 1, million head
    "herd": [[y, round(float(r["all_cattle"]) / 1000, 2)] for y, r in sorted(annual.items()) if r.get("all_cattle")],
    "beefCows": [[y, round(float(r["beef_cows"]) / 1000, 2)] for y, r in sorted(annual.items()) if r.get("beef_cows")],
    # US Drought Monitor: share of the six Plains cattle states in severe drought or worse, yearly average
    "plainsDrought": [[y, round(float(r["plains6_pct_area_severe_drought"]), 1)] for y, r in sorted(annual.items())
                      if y >= 2015 and r.get("plains6_pct_area_severe_drought")],
    "mexico": mex_pts,
}
dest = P / "video" / "src" / "data.json"
dest.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
for k, v in out.items():
    print(f"{k:14s} {len(v):4d} points  first {v[0]}  last {v[-1]}")
print("wrote", dest)
