"""Scout computation (2026-11-30): where each private-passenger-auto premium dollar went,
per insured car per year, national level.

Run from anywhere (reads only the files next to it):
    set PYTHONIOENCODING=utf-8
    python -I build_per_car.py

Inputs (all downloaded 2026-11-30, single files):
  pdf/publication-pbl-pb-profitability-line-state.pdf   NAIC Report on Profitability by Line by State in 2024 (July 2026)
  pdf/2024-adb-average-premium-supplement.pdf           NAIC 2024 Auto Database Average Premium Supplement (2020-2024)
  pdf/publication-aut-pb-auto-insurance-database.pdf    NAIC 2022/2023 Auto Insurance Database Report (2019-2023)
  pdf/aut-db.pdf                                        NAIC 2022 Average Premium Supplement (2018-2022)
  pdf/adps-21_0.pdf                                     NAIC 2021 Average Premium Supplement (2017-2021)
  html/iii-facts-statistics-auto-insurance.html         Triple-I facts page (NAIC average expenditure 2014-2023;
                                                        liability / physical damage combined ratios 2016-2025)

Outputs:
  per_car_dollars.csv      one row per year x coverage (total, liability, physical_damage)
  cumulative_margin.csv    cumulative underwriting result, several bases
  source_values.csv        every raw number used, with file, PDF page, printed page and table

Method
  per-car premium (P)  = NAIC average expenditure per insured vehicle
                         = (liability + collision + comprehensive written premium) / liability written car-years
  losses %, underwriting profit % = NAIC profitability report, ten-year summary, "Countrywide - Direct",
                         percent of direct premiums earned
  everything else %    = 100 - losses % - underwriting profit %
                         (claim-handling cost (LAE), general and selling expense, state taxes and fees,
                          dividends to policyholders; the ten-year tables do not split these)
  dollars per car      = P x percent / 100
Caveat: P is written premium per written car-year from statistical agents; the percentages are of direct
premiums EARNED from annual statements. Multiplying them is an approximation, not an NAIC-published figure.
"""
import csv
import io
import re
from pathlib import Path

import fitz  # PyMuPDF
import pandas as pd

PROJECT = Path(__file__).resolve().parents[1]
PDF = PROJECT / "data" / "raw" / "pdf"
HERE = PROJECT / "data" / "processed"  # outputs
sources = []  # rows for source_values.csv


def num(s):
    s = s.strip().replace(",", "").replace("$", "")
    neg = s.startswith("(") and s.endswith(")")
    return -float(s.strip("()")) if neg else float(s)


def page_lines(page):
    return [l.strip() for l in page.get_text().split("\n") if l.strip()]


# ---------------------------------------------------------------- profitability report
def read_profitability():
    """Ten-year summary pages for 'Countrywide - Direct' and 'Countrywide - IEE'."""
    name = "publication-pbl-pb-profitability-line-state.pdf"
    doc = fitz.open(PDF / name)
    out = {}  # (basis, metric, line) -> {year: value}
    metrics = ("Losses Incurred", "Underwriting Profit", "Profit on Insurance Transactions", "Return on Net Worth")
    for i, page in enumerate(doc):
        lines = page_lines(page)
        head = lines[:8]
        basis = next((l for l in head if l in ("Countrywide - Direct", "Countrywide - IEE")), None)
        metric = next((l for l in head if l in metrics), None)
        years = [l for l in lines if re.fullmatch(r"20\d\d", l)]
        if not (basis and metric and len(years) == 10):
            continue
        printed = lines[-1]
        for j, l in enumerate(lines):
            if l.startswith("Private Passenger Auto"):
                vals = [num(x) for x in lines[j + 1 : j + 12]]  # 10 years + AVG
                assert len(vals) == 11
                out[(basis, metric, l)] = dict(zip(map(int, years), vals[:10]))
                for y, v in zip(years, vals[:10]):
                    sources.append([name, i + 1, printed, f"Ten-Year Summary 2015-2024, {basis}, {metric}", l, y, v])
    return out


# ---------------------------------------------------------------- ADB premium tables
def read_adb(name):
    """Countrywide row of Tables 1A-5 in an NAIC ADB supplement/report. -> {table: {year: value}}"""
    doc = fitz.open(PDF / name)
    out = {}
    for i, page in enumerate(doc):
        lines = page_lines(page)
        tab = next((re.fullmatch(r"Table\s+([1-5][ABC]?)", l) for l in lines if re.fullmatch(r"Table\s+([1-5][ABC]?)", l)), None)
        if not tab or "Countrywide" not in lines:
            continue
        years = [int(l) for l in lines if re.fullmatch(r"20\d\d", l)][:5]
        j = lines.index("Countrywide")
        # values are normally one per line; one table prints all five on a single line
        vals = [num(x) for x in " ".join(lines[j + 1 : j + 6]).split()[:5]]
        if len(years) != 5 or tab.group(1) in out:
            continue
        printed = next((l for l in reversed(lines) if re.fullmatch(r"\d{1,3}", l)), "?")
        out[tab.group(1)] = dict(zip(years, vals))
        for y, v in zip(years, vals):
            sources.append([name, i + 1, printed, f"Table {tab.group(1)} Countrywide row", "", y, v])
    return out


# ---------------------------------------------------------------- Triple-I page
def read_iii():
    name = "iii-facts-statistics-auto-insurance.html"
    html = (PROJECT / "data" / "raw" / "html" / name).read_text(encoding="utf-8", errors="replace")
    tabs = pd.read_html(io.StringIO(html))
    exp = next(t for t in tabs if "Average expenditure" in t.columns)
    avg = {int(r["Year"]): num(str(r["Average expenditure"])) for _, r in exp.iterrows()}
    cr = next(t for t in tabs if "Collision/comprehensive" in str(t.columns))
    cr.columns = ["year", "liab_npw", "liab_chg", "liab_cr", "liab_pt", "pd_npw", "pd_chg", "pd_cr", "pd_pt"]
    comb = {}
    for _, r in cr.iterrows():
        comb[int(r["year"])] = dict(
            liab_npw=num(str(r["liab_npw"])) * 1000, liab_cr=float(r["liab_cr"]),
            pd_npw=num(str(r["pd_npw"])) * 1000, pd_cr=float(r["pd_cr"]),
        )
    for y, v in avg.items():
        sources.append([name, "", "", "Average Expenditures for Auto Insurance, 2014-2023 (III citing NAIC)", "", y, v])
    for y, d in comb.items():
        for k, v in d.items():
            sources.append([name, "", "", "Private Passenger Automobile Insurance, 2016-2025 (III citing NAIC data via S&P)", k, y, v])
    return avg, comb


prof = read_profitability()
adb24 = read_adb("2024-adb-average-premium-supplement.pdf")       # 2020-2024
adb23 = read_adb("publication-aut-pb-auto-insurance-database.pdf")  # 2019-2023
adb22 = read_adb("aut-db.pdf")                                     # 2018-2022
adb21 = read_adb("adps-21_0.pdf")                                  # 2017-2021
iii_avg, iii_comb = read_iii()

# newest NAIC edition that contains each year
edition = {2024: adb24, 2023: adb24, 2022: adb24, 2021: adb24, 2020: adb24, 2019: adb23, 2018: adb22, 2017: adb21}
edition_name = {id(adb24): "NAIC 2024 ADB supplement", id(adb23): "NAIC 2022/2023 ADB report",
                id(adb22): "NAIC 2022 ADB supplement", id(adb21): "NAIC 2021 ADB supplement"}

D = "Countrywide - Direct"
LINES = {"total": "Private Passenger Auto Total", "liability": "Private Passenger Auto Liability",
         "physical_damage": "Private Passenger Auto Physical"}

rows = []
for year in range(2015, 2025):
    ed = edition.get(year)
    if ed:
        liab_wp, coll_wp, comp_wp, car_years = ed["1A"][year], ed["2A"][year], ed["3A"][year], ed["1B"][year]
        prem = {
            "total": ed["4"][year],
            "liability": liab_wp / car_years,
            "physical_damage": (coll_wp + comp_wp) / car_years,
        }
        # check: Table 4 must equal the sum of written premium / liability car-years
        assert abs(prem["total"] - (liab_wp + coll_wp + comp_wp) / car_years) < 0.02, year
        src = edition_name[id(ed)]
    else:
        prem = {"total": iii_avg[year]}
        src = "Triple-I page citing NAIC (secondary)"
    for cov, line in LINES.items():
        if cov not in prem:
            continue
        loss = prof[(D, "Losses Incurred", line)][year]
        uw = prof[(D, "Underwriting Profit", line)][year]
        other = round(100 - loss - uw, 1)
        p = prem[cov]
        rows.append(dict(
            year=year, coverage=cov, premium_per_insured_car=round(p, 2), premium_source=src,
            losses_pct=loss, other_costs_pct=other, underwriting_profit_pct=uw,
            losses_usd=round(p * loss / 100, 2), other_costs_usd=round(p * other / 100, 2),
            underwriting_profit_usd=round(p * uw / 100, 2),
            profit_incl_investment_after_tax_pct=prof[(D, "Profit on Insurance Transactions", line)][year],
        ))

with open(HERE / "per_car_dollars.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)

# ---------------------------------------------------------------- cumulative margin
cum = []
tot = {r["year"]: r for r in rows if r["coverage"] == "total"}


def add(basis, years, values, unit, note):
    cum.append(dict(basis=basis, years=f"{years[0]}-{years[-1]}", unit=unit,
                    by_year="; ".join(f"{y}: {v:+,.1f}" for y, v in zip(years, values)),
                    cumulative=round(sum(values), 1), note=note))


for span in (range(2020, 2025), range(2015, 2025), range(2022, 2025)):
    ys = list(span)
    add("A. per insured car, underwriting profit (direct)", ys, [tot[y]["underwriting_profit_usd"] for y in ys],
        "USD per insured car", "average expenditure x NAIC underwriting profit % (Countrywide - Direct)")
    add("A2. per insured car, profit incl. investment gain, after tax (direct)", ys,
        [tot[y]["premium_per_insured_car"] * tot[y]["profit_incl_investment_after_tax_pct"] / 100 for y in ys],
        "USD per insured car", "average expenditure x NAIC 'profit on insurance transactions' %")
    add("A3. premium paid per insured car", ys, [tot[y]["premium_per_insured_car"] for y in ys],
        "USD per insured car", "denominator for A and A2")

# B. aggregate dollars, ADB written premium x NAIC direct underwriting profit %
ys = list(range(2020, 2025))
agg = [(adb24["1A"][y] + adb24["2A"][y] + adb24["3A"][y]) / 1e9 * prof[(D, "Underwriting Profit", LINES["total"])][y] / 100 for y in ys]
add("B. aggregate, ADB written premium x underwriting profit % (direct)", ys, agg, "USD billions",
    "ADB Tables 1A+2A+3A (2024 supplement) x NAIC Countrywide - Direct total")
aggp = [(adb24["1A"][y] + adb24["2A"][y] + adb24["3A"][y]) / 1e9 for y in ys]
add("B2. aggregate written premium", ys, aggp, "USD billions", "ADB Tables 1A+2A+3A")

# C. aggregate dollars, net basis, from combined ratios on the Triple-I page (includes 2025)
for span in (range(2020, 2025), range(2020, 2026)):
    ys = list(span)
    v = [((100 - iii_comb[y]["liab_cr"]) * iii_comb[y]["liab_npw"] + (100 - iii_comb[y]["pd_cr"]) * iii_comb[y]["pd_npw"]) / 100 / 1e9 for y in ys]
    add("C. aggregate, net premiums written x (100 - combined ratio)", ys, v, "USD billions",
        "Triple-I table (NAIC data via S&P); combined ratio is after policyholder dividends; rough because the "
        "loss ratio is on earned and the expense ratio on written premium")
    add("C2. aggregate net premiums written", ys, [(iii_comb[y]["liab_npw"] + iii_comb[y]["pd_npw"]) / 1e9 for y in ys],
        "USD billions", "Triple-I table")

with open(HERE / "cumulative_margin.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(cum[0]))
    w.writeheader()
    w.writerows(cum)

with open(HERE / "source_values.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["file", "pdf_page", "printed_page", "table", "row", "year", "value"])
    w.writerows(sources)

# ---------------------------------------------------------------- print
pd.set_option("display.width", 250)
pd.set_option("display.max_columns", 30)
df = pd.DataFrame(rows).drop(columns=["premium_source"])
for cov in LINES:
    print(f"\n== {cov}")
    print(df[df.coverage == cov].drop(columns=["coverage"]).to_string(index=False))
print()
for c in cum:
    print(f"{c['basis']} | {c['years']} | {c['unit']} | {c['by_year']} | SUM {c['cumulative']:+,.1f}")
print("\n2025 combined ratios (Triple-I):", iii_comb[2025])
