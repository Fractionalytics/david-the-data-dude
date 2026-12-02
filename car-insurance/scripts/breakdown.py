"""Break down the rise in the average car insurance premium, 2019 to 2024, so the pieces add up.

Level 1 and 2 use NAIC figures only (premium per insured car by coverage; claims, other costs and
underwriting profit as shares of premium). Level 3 splits claims with outside shares, each an
assumption named in ASSUMPTIONS. Writes data/processed/breakdown_2019_2024.csv.

Run from the repo root:
    python projects/car-insurance/scripts/breakdown.py
"""
import sys
from pathlib import Path

import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
P = Path(__file__).resolve().parents[1]
A, B = 2019, 2024

pc = pd.read_csv(P / "data/processed/per_car_dollars.csv").set_index(["year", "coverage"])
sv = pd.read_csv(P / "data/processed/source_values.csv")


def adb(table, year):
    """Countrywide value from the newest NAIC edition that has the year."""
    x = sv[(sv.table == f"Table {table} Countrywide row") & (sv.year == year)]
    order = ["2024-adb-average-premium-supplement.pdf", "publication-aut-pb-auto-insurance-database.pdf",
             "aut-db.pdf", "adps-21_0.pdf"]
    for f in order:
        if (x.file == f).any():
            return float(x[x.file == f].value.iloc[0])
    raise KeyError((table, year))


# Level 1: premium per insured car by coverage (written premium / liability car-years)
prem = {}
for y in (A, B):
    cy = adb("1B", y)
    prem[y] = dict(liability=adb("1A", y) / cy, collision=adb("2A", y) / cy, comprehensive=adb("3A", y) / cy)
    prem[y]["total"] = sum(prem[y].values())
    assert abs(prem[y]["total"] - pc.loc[(y, "total"), "premium_per_insured_car"]) < 0.05

rise = prem[B]["total"] - prem[A]["total"]
rows = []


def add(level, piece, dollars, basis):
    rows.append(dict(level=level, piece=piece, dollars=round(dollars, 1), share_of_rise_pct=round(dollars / rise * 100, 1), basis=basis))


for c in ("liability", "collision", "comprehensive"):
    add("1 by coverage", c, prem[B][c] - prem[A][c], "NAIC premium per insured car")

# Level 2: where the money went, by coverage group (NAIC percentages of premium)
d = {}
for cov in ("liability", "physical_damage"):
    for k in ("losses_usd", "other_costs_usd", "underwriting_profit_usd"):
        d[(cov, k)] = pc.loc[(B, cov), k] - pc.loc[(A, cov), k]
        add("2 where it went", f"{cov}: {k[:-4]}", d[(cov, k)], "NAIC premium x NAIC share of premium")

# Level 3: split claims. Each share below is an outside figure, not NAIC's.
ASSUMPTIONS = {
    # ISO claims cost per insured car (frequency x severity): injury 178 -> 226, property damage 136 -> 169
    "injury share of the rise in liability claims": (226 - 178) / ((226 - 178) + (169 - 136)),
    # CCC Crash Course 2026, Figure 33: contribution to the rise in average repair cost since 2020, at 2024
    "ccc": {"parts": 41.5, "labor (body, mechanical, frame)": 27.0, "paint labor": 9.8,
            "miscellaneous (scans, calibrations, sublet work; not defined by CCC)": 9.7,
            "paint supplies": 7.3, "sales tax": 4.7},
}
inj = ASSUMPTIONS["injury share of the rise in liability claims"]
liab_claims = d[("liability", "losses_usd")]
own_claims = d[("physical_damage", "losses_usd")]
add("3 claims", "injuries to other people", liab_claims * inj, "NAIC liability claims x ISO injury share (assumption)")
car = liab_claims * (1 - inj) + own_claims
add("3 claims", "damage to cars (others' and your own)", car, "NAIC claims less the injury estimate")
# Level 4: split car damage into repaired cars and written-off cars, from CCC Crash Course 2026
# (crash claims, excluding comprehensive): share of claims written off (Figure 17), average value
# paid on a write-off (Figure 22), average repair bill (Figure 31, 2020 and 2024 worked back from
# the printed yearly changes). CCC's values start in 2020, so the 2020-2024 mix is applied to the
# 2019-2024 dollars.
CCC = {2020: dict(writeoff_share=0.217, writeoff_value=10060, repair=3434),
       2024: dict(writeoff_share=0.229, writeoff_value=13469, repair=4737)}
c0, c1 = CCC[2020], CCC[2024]
avg0 = c0["writeoff_share"] * c0["writeoff_value"] + (1 - c0["writeoff_share"]) * c0["repair"]
avg1 = c1["writeoff_share"] * c1["writeoff_value"] + (1 - c1["writeoff_share"]) * c1["repair"]
parts_of_rise = {
    "repair bills got bigger": (1 - c0["writeoff_share"]) * (c1["repair"] - c0["repair"]),
    "written-off cars were worth more": c0["writeoff_share"] * (c1["writeoff_value"] - c0["writeoff_value"]),
    "more cars were written off": (c1["writeoff_share"] - c0["writeoff_share"]) * (c1["writeoff_value"] - c1["repair"]),
}
assert abs(sum(parts_of_rise.values()) - (avg1 - avg0)) < 1
print(f"CCC average cost of a crash claim: {avg0:.0f} (2020) -> {avg1:.0f} (2024), +{(avg1 / avg0 - 1) * 100:.0f}%")
for k, v in parts_of_rise.items():
    share = v / (avg1 - avg0)
    add("4 car damage", k, car * share, f"car-damage claims x {share * 100:.0f}% (CCC repair and write-off figures; assumption)")
    if k == "repair bills got bigger":
        for kk, vv in ASSUMPTIONS["ccc"].items():
            add("5 repair bills", kk, car * share * vv / 100, "repair-bill rise x CCC share of the rise in repair cost (assumption)")

# Level 6: the part of the rise above general inflation. Each 2019 amount is grown by the rise in
# all consumer prices (BLS CPI-U all items, annual average of monthly values); what is left over
# is the part inflation does not explain. share_of_rise_pct stays a share of the whole rise.
cpi = pd.read_csv(P / "data/processed/cpi_monthly.csv")
cpi = cpi[cpi.series == "CUUR0000SA0"].groupby("year").value.mean()
infl = cpi[B] / cpi[A] - 1
extra = {}
for cov in ("liability", "physical_damage"):
    for k in ("losses_usd", "other_costs_usd", "underwriting_profit_usd"):
        extra[(cov, k)] = d[(cov, k)] - pc.loc[(A, cov), k] * infl
        add("6 above inflation", f"{cov}: {k[:-4]}", extra[(cov, k)], "NAIC change less the 2019 amount x CPI rise")
extra_total = rise - prem[A]["total"] * infl
assert abs(sum(extra.values()) - extra_total) < 1
print(f"All prices rose {infl * 100:.1f}%. Rise above inflation: {extra_total:.0f} of {rise:.0f}")
for k, v in extra.items():
    print(f"  {k[0]}: {k[1][:-4]}: {v:+.0f} ({v / extra_total * 100:+.0f}% of the extra)")
for c in ("liability", "collision", "comprehensive"):
    e = prem[B][c] - prem[A][c] * (1 + infl)
    print(f"  premium, {c}: +{(prem[B][c] / prem[A][c] - 1) * 100:.1f}%, {e:+.0f} above inflation ({e / extra_total * 100:.0f}% of the extra)")

out = pd.DataFrame(rows)
out.to_csv(P / "data/processed/breakdown_2019_2024.csv", index=False)
pd.set_option("display.width", 220, "display.max_colwidth", 90)
print(f"Premium per insured car: {prem[A]['total']:.0f} -> {prem[B]['total']:.0f}, rise {rise:.0f}")
print({k: (round(prem[A][k]), round(prem[B][k])) for k in prem[A]})
for lv, g in out.groupby("level"):
    print("\n", lv, "| sum", round(g.dollars.sum(), 1), "|", round(g.share_of_rise_pct.sum(), 1), "%")
    print(g[["piece", "dollars", "share_of_rise_pct"]].to_string(index=False))
