"""One row per year for beef: herd, cow slaughter, supply per person, price, demand, drought.

Inputs, all saved by hand under data/ (sources and dates in docs/beef.md):
  usda-nass-cattle/lvstan25.txt            NASS Livestock Historical Track Records, Sept 2025:
                                           January 1 inventory, final estimates, 1980-2025
  usda-livestock-domestic/.../heifersenteringherd.csv   ERS: January 1 inventory 2017-2026 (latest revisions)
  usda-livestock-domestic/.../Meat-Statistics.csv       ERS: monthly beef cow slaughter (federally inspected)
  usda-livestock-domestic/.../Meat-Supply-Disappearance.csv  ERS: beef and veal per person, production, trade
  usda-meat-price-spreads/history.csv      ERS: all-fresh retail beef value, monthly 1970-2025
  beef_long_run.csv                        BLS: CPI all items and beef and veal (scripts/beef_long_run.py)
  drought-monitor/*.csv                    US Drought Monitor weekly percent of area in drought, 2000-2026

Demand index: Kansas State's method (Tonsor, 2010): the inflation-adjusted price actually
paid, divided by the price that would have cleared that year's pounds per person if demand
had not moved since the base year, using their own-price elasticity of -0.542. Base 2000 = 100.

Run:  python -I scripts/beef_annual.py     Writes data/beef_annual.csv
"""
import csv
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ERS = DATA / "usda-livestock-domestic" / "livestock-data-machine-readable-files"
ELASTICITY = -0.542
PLAINS = ["TX", "OK", "KS", "NE", "SD", "MT"]
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def rows(path):
    with open(path, encoding="utf-8-sig", errors="replace", newline="") as f:
        yield from csv.DictReader(f)


def num(s):
    return float(s.replace(",", ""))


year = defaultdict(dict)

# January 1 inventory: Track Records final estimates, then ERS for the latest revisions
text = (DATA / "usda-nass-cattle" / "lvstan25.txt").read_text(encoding="utf-8", errors="replace")
for title, col in (("All Cattle and Calves January 1 Inventory", "all_cattle"),
                   ("Beef Cows that have Calved January 1 Inventory", "beef_cows")):
    block = text[text.rindex(title):]
    for m in re.finditer(r"^(\d{4}) \.+:\s+([\d,.]+)\s+([\d,.]+)?", block[:8000], re.M):
        y = int(m.group(1))
        if 1980 <= y <= 2025 and col not in year[y]:
            year[y][col] = num(m.group(3) or m.group(2))
for r in rows(ERS / "heifersenteringherd.csv"):
    if r["table_name"] == "January 1 cattle inventory" and r["unit_desc"] == "1,000 head":
        col = {"Cattle and calves": "all_cattle", "Cows and heifers that have calved - Beef cows": "beef_cows"}.get(r["attribute_desc"])
        if col:
            year[int(r["year_id"])][col] = num(r["amount"])

# Beef cow slaughter, federally inspected, summed over the 12 months
monthly = defaultdict(dict)
for r in rows(ERS / "Meat-Statistics.csv"):
    if (r["commodity_desc"], r["attribute_desc"]) == ("Beef cows", "Federally inspected slaughter") and int(r["timeperiod_id"]) <= 12:
        monthly[int(r["year_id"])][int(r["timeperiod_id"])] = num(r["amount"])
for y, m in monthly.items():
    if len(m) == 12 and y >= 1986:  # beef and dairy cows are not separated reliably before 1986
        year[y]["beef_cow_slaughter"] = round(sum(m.values()), 1)

# Supply per person and trade
SD = {("Beef", "Disappearance Per Capita", "Retail weight, pounds"): "beef_lb_per_person",
      ("Veal", "Disappearance Per Capita", "Retail weight, pounds"): "veal_lb_per_person",
      ("Beef", "Commercial Production", "Million pounds"): "beef_production_mil_lb",
      ("Beef", "Imports", "Million pounds"): "beef_imports_mil_lb",
      ("Beef", "Exports", "Million pounds"): "beef_exports_mil_lb"}
for r in rows(ERS / "Meat-Supply-Disappearance.csv"):
    col = SD.get((r["commodity_desc"], r["attribute_desc"], r["unit_desc"]))
    if col and r["timeperiod_desc"] == "Yr Jan-Dec":
        year[int(r["year_id"])][col] = round(num(r["amount"]), 3)

# Prices: all-fresh retail value (cents per pound) and CPI, annual averages
fresh = defaultdict(list)
for r in rows(DATA / "usda-meat-price-spreads" / "history.csv"):
    if r["Data_Item"] == "All fresh beef retail value" and r["Value"] != "NA":
        fresh[int(r["Year"])].append(num(r["Value"]))
cpi = defaultdict(lambda: defaultdict(list))
for r in rows(DATA / "beef_long_run.csv"):
    cpi[r["series_id"]][int(r["month"][:4])].append(float(r["value"]))
allitems = {y: sum(v) / len(v) for y, v in cpi["CUUR0000SA0"].items()}
beefcpi = {y: sum(v) / len(v) for y, v in cpi["CUUR0000SEFC"].items()}
latest = max(allitems)
for y, v in fresh.items():
    if len(v) == 12:
        year[y]["all_fresh_retail_dollars"] = round(sum(v) / 1200, 3)
        year[y][f"all_fresh_retail_{latest}_dollars"] = round(sum(v) / 1200 * allitems[latest] / allitems[y], 3)
for y in beefcpi:
    if y >= 1935:
        year[y]["beef_cpi_over_all_items_1935_100"] = round(100 * (beefcpi[y] / beefcpi[1935]) / (allitems[y] / allitems[1935]), 1)

# Demand index, Kansas State method, 2000 = 100
real = f"all_fresh_retail_{latest}_dollars"
p0, q0 = year[2000][real], year[2000]["beef_lb_per_person"]
for y, d in year.items():
    if real in d and "beef_lb_per_person" in d:
        expected = p0 * (1 + (d["beef_lb_per_person"] / q0 - 1) / ELASTICITY)
        d["demand_index_2000_100"] = round(100 * d[real] / expected, 1)
        d["real_spending_per_person"] = round(d[real] * d["beef_lb_per_person"], 1)

# Drought: average over the year's weekly maps of the percent of area in D2 (severe) or worse
def drought(path):
    by = defaultdict(list)
    for r in rows(path):
        by[int(r["MapDate"][:4])].append(float(r["D2"]))
    return {y: sum(v) / len(v) for y, v in by.items()}


us = drought(DATA / "drought-monitor" / "us-weekly.csv")
states = [drought(DATA / "drought-monitor" / f"state-{s}.csv") for s in PLAINS]
for y in us:
    year[y]["us_pct_area_severe_drought"] = round(us[y], 1)
    year[y]["plains6_pct_area_severe_drought"] = round(sum(s[y] for s in states) / len(states), 1)

# Derived: share of beef cows slaughtered, and change in beef cows to next January
for y, d in year.items():
    if "beef_cow_slaughter" in d and "beef_cows" in d:
        d["beef_cow_cull_pct"] = round(100 * d["beef_cow_slaughter"] / d["beef_cows"], 2)
    if "beef_cows" in d and "beef_cows" in year.get(y + 1, {}):
        d["beef_cows_change_to_next_jan_pct"] = round(100 * (year[y + 1]["beef_cows"] / d["beef_cows"] - 1), 2)

cols = ["year", "all_cattle", "beef_cows", "beef_cow_slaughter", "beef_cow_cull_pct", "beef_cows_change_to_next_jan_pct",
        "beef_lb_per_person", "veal_lb_per_person", "beef_production_mil_lb", "beef_imports_mil_lb", "beef_exports_mil_lb",
        "all_fresh_retail_dollars", real, "beef_cpi_over_all_items_1935_100", "demand_index_2000_100",
        "real_spending_per_person", "us_pct_area_severe_drought", "plains6_pct_area_severe_drought"]
with open(DATA / "beef_annual.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for y in sorted(year):
        w.writerow({"year": y, **{c: year[y].get(c, "") for c in cols[1:]}})

show = ["all_cattle", "beef_cows", "beef_cow_cull_pct", "beef_lb_per_person", "veal_lb_per_person",
        real, "demand_index_2000_100", "plains6_pct_area_severe_drought"]
print("year " + " ".join(c[:14].rjust(14) for c in show))
for y in sorted(year):
    if y in (1970, 1975, 1980, 1982, 1990, 2000, 2004, 2010, 2011, 2012, 2013, 2014) or y >= 2015:
        print(y, " ".join(str(year[y].get(c, "")).rjust(14) for c in show))
