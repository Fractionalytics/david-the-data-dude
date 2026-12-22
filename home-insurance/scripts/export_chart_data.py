"""Write every number the DDD23 chart cards draw to data/reel_chart_data.csv, one row per point.

The cards read video/src/data.ts; this script parses that file, so the public table and the Reel
can't drift apart. Each series gets what it measures, its unit and its source.

Run from the repo root:
    python projects/home-insurance/scripts/export_chart_data.py
"""
import csv
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TS = (ROOT / "video" / "src" / "data.ts").read_text(encoding="utf-8")
OUT = ROOT / "data" / "reel_chart_data.csv"

KM = "Keys and Mulder, NBER working paper 32579, state file"
SERIES = {
    "FL": ("1-3", "Florida average homeowners premium, mortgaged homes paying through escrow, before inflation",
           "index, 2018 = 100", KM),
    "FL_EXT": ("1-3", "Florida, rough extension: growth in the Sun Sentinel's analysis of state data from 2022, applied to the index (dotted)",
               "index, 2018 = 100", "South Florida Sun Sentinel / Orlando Sentinel, 2026, from Florida OIR data"),
    "LA": ("3", "Louisiana average homeowners premium, mortgaged homes paying through escrow, before inflation",
           "index, 2018 = 100", KM),
    "CPI": ("1-3", "Prices in general: CPI-U, US city average, annual average", "index, 2018 = 100", "BLS series CUUR0000SA0"),
    "CPI_EXT": ("1-3", "CPI-U, partial-year averages (2025: 11 months; 2026: January-October; dotted)", "index, 2018 = 100",
                "BLS series CUUR0000SA0"),
    "PREM_10Y": ("7", "Illustrative premiums for 1982-91 in units of 1992's premium (not data)", "1992 premium = 1",
                 "Illustration; the claim (1992 claims exceeded the previous 10 years of premiums, loss ratio 1,010%) is from FSU's 2022 Andrew report"),
    "NATIONAL": ("11-12", "Share of Florida's market held by national insurers, including their Florida-only subsidiaries; the measure differs by year",
                 "percent", "III 2012 (1992); OIR via Insurance Journal (2007); FORC Journal, summer 2025 (2011, 2024)"),
    "FL_BASED": ("11-12", "Share of Florida's market held by Florida-based insurers; the measure differs by year", "percent",
                 "III 2012 (1992); OIR via Insurance Journal (2007); FORC Journal, summer 2025 (2011, 2024)"),
    "REINS": ("35-36", "Florida insurers' total reinsurance bill", "$ billion",
              "2020: AM Best for the Sun Sentinel; 2019, 2021, 2022 chained from Florida OIR's yearly changes (+54%, +28%, +52%)"),
    "REINS_GAP": ("35-36", "Florida insurers' reinsurance bill, 2022 to 2025 (no figure for 2023-24; dotted)", "$ billion",
                  "AM Best for the Sun Sentinel (2025: $8.8 billion)"),
    "IRMA": ("36", "Florida Hurricane Catastrophe Fund's estimate of its own Hurricane Irma losses, by date of the estimate",
             "$ billion", "Florida Hurricane Catastrophe Fund reports and Artemis (2020)"),
    "CITIZENS": ("38-39", "Citizens Property Insurance policies in force, all lines; x is the date (Dec 31, 2022 = 2023.0)",
                 "millions", "citizensfla.com policies-in-force pages (year-end; Sept 30, 2023 peak)"),
    "CITIZENS_EXT": ("41", "Citizens policies in force, all lines, after the peak; x is the date",
                     "millions", "citizensfla.com year-end pages (2023-2025); Florida OIR Stability Report, July 2026, p.29 (June 5, 2026)"),
    "RE_SHARE": ("40", "Reinsurance bill as a share of Florida residential written premium", "percent",
                 "Our arithmetic: the reinsurance bill above divided by NAIC's Florida residential written premium"),
}

rows = []
for name, (cards, measure, unit, source) in SERIES.items():
    m = re.search(rf"export const {name}\b[^=]*=\s*(\[.*?\]);", TS, re.S)
    if not m:
        raise SystemExit(f"{name} not found in data.ts")
    nums = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", m.group(1))]
    points = list(enumerate(nums, start=1982)) if name == "PREM_10Y" else list(zip(nums[::2], nums[1::2]))
    for x, v in points:
        rows.append({"cards": cards, "series": name, "x": x, "value": v, "unit": unit, "measure": measure, "source": source})

# Card 13: the 1-in-50-year storm, in layers, bottom to top.
for m in re.finditer(r"\{label: (['\"])(.*?)\1, size: ([\d.]+)", TS):
    rows.append({"cards": "13", "series": "STORM_LAYERS", "x": m.group(2).replace("\\'", "'"), "value": float(m.group(3)),
                 "unit": "$ billion", "measure": "Who pays a 1-in-50-year storm ($44.3 billion of Florida residential losses), simplified one-company version, bottom layer first",
                 "source": "Our arithmetic from the Florida Hurricane Catastrophe Fund's PML report, February 2026, Table 1"})
# Card 37: Florida-based insurers liquidated in 2021-22.
fail = re.search(r"export const FAILED[^=]*=\s*\[(.*?)\];", TS, re.S).group(1)
for name, when in re.findall(r"\['(.*?)', '(.*?)'\]", fail):
    rows.append({"cards": "37", "series": "FAILED", "x": name, "value": when, "unit": "month of liquidation",
                 "measure": "Florida-based home insurers liquidated in 2021-22", "source": "Florida Department of Financial Services receiverships; Milliman"})

with OUT.open("w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=["cards", "series", "x", "value", "unit", "measure", "source"])
    w.writeheader()
    w.writerows(rows)
print(f"{len(rows)} rows -> {OUT}")
