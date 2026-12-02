"""Countrywide claim frequency and severity from every NAIC Auto Insurance Database Report on hand.

Finds Tables 8D (bodily injury), 11D (property damage), 29D (collision) and 32D (comprehensive)
in each PDF by their printed table label and reads the Countrywide row. Writes
data/processed/naic_freq_sev.csv with one row per edition, coverage and year.

Run from the repo root:
    python projects/car-insurance/scripts/naic_freq_sev.py
"""
import re
import sys
from pathlib import Path

import fitz
import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
P = Path(__file__).resolve().parents[1]
TABLES = {"8D": "Bodily injury", "11D": "Property damage", "29D": "Collision", "32D": "Comprehensive"}
num = lambda s: float(s.replace(",", ""))

rows = []
for pdf in sorted((P / "data/raw/pdf").glob("*.pdf")):
    doc = fitz.open(pdf)
    for i, page in enumerate(doc):
        lines = [x.strip() for x in page.get_text().split("\n") if x.strip()]
        head = lines[:8]
        label = next((t for t in TABLES if f"Table {t}" in head), None)
        if not label or "Frequency" not in lines[:14]:
            continue
        years = [int(x) for x in lines[:20] if re.fullmatch(r"20\d\d", x)]
        n = len(years) // 2
        k = next((j for j, l in enumerate(lines) if l == "Countrywide"), None)
        if k is None or n == 0:
            continue
        vals = [num(x) for x in lines[k + 1:k + 1 + 2 * n]]
        for y, f, s in zip(years[:n], vals[:n], vals[n:]):
            rows.append(dict(edition=lines[0], file=pdf.name, pdf_page=i + 1, table=label,
                             coverage=TABLES[label], year=y, frequency=f, severity=s))

d = pd.DataFrame(rows)
d.to_csv(P / "data/processed/naic_freq_sev.csv", index=False)
print(d.groupby(["file", "edition"]).agg(years=("year", lambda x: f"{x.min()}-{x.max()}"), n=("year", "size")).to_string())
for cov, g in d.groupby("coverage"):
    print("\n", cov)
    print(g.pivot_table(index="edition", columns="year", values="frequency").round(2).to_string())
    print(g.pivot_table(index="edition", columns="year", values="severity").round(0).to_string())
