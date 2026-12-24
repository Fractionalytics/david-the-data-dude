"""Duty, freight and import price in a shelf pound of coffee; applies ../docs/coffee-tariff-rules.md (e59a217).
Reads ../data/raw/coffee/ and ../data/coffee_monthly.csv; writes ../data/coffee_tariffs_monthly.csv and
../data/coffee_imports_by_country.csv.   Run:  python coffee_tariffs.py
"""
import csv
from collections import defaultdict

from cpi_categories import HERE

D = HERE.parent / "data"
K = 2.20462 / 1.19  # $/kg green -> $ per roasted lb: divide by K
T, C = defaultdict(lambda: [0.0] * 4), defaultdict(lambda: [0.0] * 4)
for r in csv.DictReader(open(D / "raw/coffee/census_imports_090111.csv", encoding="utf-8")):
    v = [float(r[k]) for k in ("CON_VAL_MO", "CON_CIF_MO", "CON_QY1_MO", "CAL_DUT_MO")]
    tgt = T[r["time"]] if r["CTY_CODE"] == "-" else C[(r["time"], r["CTY_NAME"])] if r["CTY_CODE"].isdigit() and r["CTY_CODE"][0] != "0" else None
    if tgt is not None:
        for i, x in enumerate(v):
            tgt[i] += x
shelf = {r["month"]: r for r in csv.DictReader(open(D / "coffee_monthly.csv"))}
rows = {}
for m in sorted(T):
    val, cif, kg, dut = T[m]
    if not kg:
        continue
    rows[m] = dict(month=m, million_lb=kg * 2.20462 / 1e6, duty_musd=dut / 1e6, duty_rate=dut / val,
                   customs_value=val / kg / K, freight_ins=(cif - val) / kg / K, duty=dut / kg / K,
                   benchmark=float(shelf[m]["bean_cost_per_lb_roasted"]), shelf=float(shelf[m]["shelf_usd_lb"]))
with (D / "coffee_tariffs_monthly.csv").open("w", newline="") as fh:
    w = csv.DictWriter(fh, list(next(iter(rows.values()))))
    w.writeheader()
    w.writerows({k: v if k == "month" else f"{v:.4f}" for k, v in r.items()} for r in rows.values())
print("$ per SHELF pound (green x1.19): month | M lb | duty $M | rate | import price | freight | duty | benchmark | shelf")
for m, r in rows.items():
    if m >= "2025-01" or m[5:] == "12":
        print(m, f"{r['million_lb']:.0f} | {r['duty_musd']:.1f} | {r['duty_rate']:.1%} | {r['customs_value']:.2f} | {r['freight_ins']:.3f} | {r['duty']:.3f} | {r['benchmark']:.2f} | {r['shelf']:.2f}")
A = lambda ms, k: sum(rows[m][k] for m in ms) / len(ms)
prim = [f"2026-{i:02d}" for i in range(2, 9)]
print("PRIMARY duty per shelf lb, Feb-Aug 2026:", round(A(prim, "duty"), 3), "share of 3.32:", f"{A(prim,'duty')/3.32:.1%}")
top = max(rows.values(), key=lambda r: r["duty"])
print("HIGHEST:", top["month"], round(top["duty"], 3), f"{top['duty']/3.32:.1%}")
print("total duty 2025-04..2026-02 $M", round(sum(r["duty_musd"] for m, r in rows.items() if "2025-04" <= m <= "2026-02"), 1))
print("landed cost (import price+freight+duty) 3-9 months before, and shelf minus it")
ms = sorted(rows)
for e in ("2019-12", "2021-12", "2022-12", "2023-12", "2024-12", "2025-11", "2026-11"):
    i = 12 * (int(e[:4]) - 2018) + int(e[5:]) - 1
    w = ms[i - 9:i - 2]
    L = [A(w, k) for k in ("customs_value", "freight_ins", "duty")]
    s = float(shelf[e]["shelf_usd_lb"]); f = float(shelf["2026-11"]["all_items_cpi"]) / float(shelf[e]["all_items_cpi"])
    print(e, w[0], w[-1], "shelf %.2f beans %.2f freight %.2f duty %.2f | rest %.2f  real %.2f" % (s, *L, s - sum(L), (s - sum(L)) * f))
yr = defaultdict(lambda: [0.0] * 4)
for (m, c), v in C.items():
    if "2025-08" <= m <= "2025-10" or "2024-08" <= m <= "2024-10":
        for i, x in enumerate(v):
            yr[(m[:4], c)][i] += x
with (D / "coffee_imports_by_country.csv").open("w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["aug_oct_of", "country", "million_lb", "value_musd", "duty_musd", "duty_rate"])
    for (y, c), v in sorted(yr.items(), key=lambda z: (z[0][0], -z[1][2])):
        w.writerow([y, c, f"{v[2]*2.20462/1e6:.2f}", f"{v[0]/1e6:.2f}", f"{v[3]/1e6:.2f}", f"{v[3]/v[0]:.3f}" if v[0] else ""])
for y in ("2024", "2025"):
    tot = sum(v[2] for (a, c), v in yr.items() if a == y)
    print(y, "Aug-Oct:", [(c, f"{v[2]/tot:.0%}", f"{(v[3]/v[0] if v[0] else 0):.0%}") for (a, c), v in sorted(yr.items(), key=lambda z: -z[1][2]) if a == y][:6])
