"""Price indexes behind the cost of a claim, and the ISO claims table from the saved Triple-I page.

Reads data/raw/bls/cost_drivers_2019_2026.json (BLS public API response) and
data/raw/html/iii-facts-statistics-auto-insurance.html. Writes
data/processed/cpi_cost_drivers_monthly.csv and data/processed/iso_claims_table.csv.

Run from the repo root:
    python projects/car-insurance/scripts/cost_drivers.py
"""
import csv
import html
import json
import re
import sys
from pathlib import Path

import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
P = Path(__file__).resolve().parents[1]
NAMES = {
    "CUUR0000SETD": "Vehicle maintenance and repair",
    "CUUR0000SETD01": "Body work",
    "CUUR0000SETD03": "Repair",
    "CUUR0000SETC": "Parts and equipment",
    "CUUR0000SETA02": "Used cars and trucks",
    "CUUR0000SETA01": "New vehicles",
    "CUUR0000SAM": "Medical care",
    "CUUR0000SEMD": "Hospital services",
}

j = json.load(open(P / "data/raw/bls/cost_drivers_2019_2026.json"))
print(j["status"], j.get("message"))
rows = []
for s in j["Results"]["series"]:
    for x in s["data"]:
        if x["period"] != "M13" and x["value"] not in ("-", ""):
            rows.append((s["seriesID"], NAMES[s["seriesID"]], int(x["year"]), int(x["period"][1:]), float(x["value"])))
d = pd.DataFrame(rows, columns=["series", "name", "year", "month", "value"]).sort_values(["series", "year", "month"])
d.to_csv(P / "data/processed/cpi_cost_drivers_monthly.csv", index=False)
print(d.groupby("name").year.agg(["min", "max", "count"]))
a = d.groupby(["name", "year"]).value.mean().unstack(1)
print("Annual average, 2019 = 100")
print(((a.T / a[2019]).T * 100).round(1).to_string())

h = open(P / "data/raw/html/iii-facts-statistics-auto-insurance.html", encoding="utf-8", errors="replace").read()
i = h.find("Private Passenger Auto Insurance Losses")
seg = h[i:i + 40000]
end = seg.find("</table>")
out = []
for tr in re.findall(r"<tr.*?</tr>", seg[:end], re.S):
    c = [html.unescape(re.sub(r"<[^>]+>|\s+", " ", x)).strip() for x in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", tr, re.S)]
    if c:
        out.append(c)
        print(" | ".join(c))
with open(P / "data/processed/iso_claims_table.csv", "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows(out)
print("TITLE:", html.unescape(re.sub(r"<[^>]+>|\s+", " ", seg[:200])))
print("FOOT:", html.unescape(re.sub(r"<[^>]+>|\s+", " ", seg[end:end + 2500]))[:1800])
