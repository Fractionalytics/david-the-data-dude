"""Two exploratory charts for beef Reel 2.

15-ranch-returns-per-cow.png: USDA ERS cow-calf returns per cow, 1996-2025, in 2025 dollars.
  - over operating costs ("value of production less operating costs")
  - over all costs, including the family's unpaid labor and equipment capital recovery
    ("value of production less total costs listed")
  Source: data/raw/ers-cow-calf/cow-calf.csv (U.S. total). ERS re-based its survey in 2008 and 2018.

16-beef-price-and-herd.png: Choice beef shelf price in 2026 dollars (ERS spreads, data/beef_dollar_since_1970.csv)
  against January 1 beef cows (1971-79 from NASS Cattle Final Estimates bulletins SB 589 and SB 655,
  read from the scanned tables; 1980-2026 from data/beef_annual.csv). Two panels, one axis each.

Also prints correlations between the herd and the real price at lags of 0-3 years.
Exploratory.
"""
import collections, csv, pathlib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = pathlib.Path(__file__).resolve().parents[1]
BLUE, ORANGE, AQUA, GREY = "#257de0", "#f47230", "#00b894", "#9a9a9a"
plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False,
                     "axes.edgecolor": "#bbbbbb", "xtick.color": "#666666", "ytick.color": "#666666",
                     "axes.grid": True, "grid.color": "#eeeeee"})

# CPI-U annual averages
cpi = collections.defaultdict(list)
for r in csv.DictReader(open(ROOT / "data/beef_long_run.csv")):
    if r["series_id"] == "CUUR0000SA0" and r["month"] <= "2026-11":
        cpi[int(r["month"][:4])].append(float(r["value"]))
cpi = {y: sum(v) / len(v) for y, v in cpi.items()}

# ---- chart 15: ranch returns
want = {"Value of production less operating costs": "op", "Value of production less total costs listed": "total",
        "Total, gross value of production": "gross"}
ret = collections.defaultdict(dict)
for r in csv.DictReader(open(ROOT / "data/raw/ers-cow-calf/cow-calf.csv", encoding="utf-8-sig")):
    k = want.get(r["Item"].strip())
    if k and r["Region"] == "U.S. total":
        ret[int(r["Year"])][k] = float(r["Value"])
ys = sorted(ret)
real = lambda y, v: v * cpi[2025] / cpi[y]
op = [real(y, ret[y]["op"]) for y in ys]
tot = [real(y, ret[y]["total"]) for y in ys]
with open(ROOT / "data/ranch_returns_per_cow.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["year", "gross_value_nominal", "over_operating_nominal", "over_total_nominal",
                "over_operating_2025usd", "over_total_2025usd"])
    for y, a, b in zip(ys, op, tot):
        w.writerow([y, ret[y]["gross"], ret[y]["op"], ret[y]["total"], round(a), round(b)])

fig, ax = plt.subplots(figsize=(12, 6.5))
ax.axhline(0, color="#191919", linewidth=1)
l1, = ax.plot(ys, op, color=BLUE, linewidth=2.5, marker="o", markersize=4)
l2, = ax.plot(ys, tot, color=ORANGE, linewidth=2.5, marker="o", markersize=4)
ax.text(ys[-1] + 0.6, op[-1] - 60, "Before paying the family\nor replacing equipment", color="#191919", fontsize=10, va="center")
ax.text(ys[-1] + 0.6, tot[-1] - 60, "After paying\neveryone fairly", color="#191919", fontsize=10, va="center")
for y in (2008, 2018):
    ax.axvline(y - 0.5, color="#cccccc", linestyle=":", linewidth=1)
    ax.text(y - 0.4, 980, "survey re-based", fontsize=8, color="#888888")
for y in (1996, 2014, 2019, 2025):
    i = ys.index(y)
    for v in (op[i], tot[i]):
        ax.annotate(("−$" if v < 0 else "$") + f"{abs(v):,.0f}", (y, v), xytext=(-14 if y == 2025 else 0, 8), textcoords="offset points", ha="center", fontsize=9)
ax.set_xlim(1995, 2030)
ax.set_ylim(-1500, 1100)
ax.yaxis.set_major_formatter(lambda v, p: ("−$" if v < 0 else "$") + f"{abs(v):,.0f}")
ax.set_title("A cow-calf ranch's return per cow, in 2025 dollars", loc="left", fontsize=14, fontweight="bold")
ax.legend([l1, l2], ["Over operating costs (feed, rent, vet, fuel, repairs)",
           "Over all costs, incl. family's unpaid labor and equipment"], loc="lower left", frameon=False)
fig.text(0.01, 0.005, "Source: USDA ERS Commodity Costs and Returns, cow-calf, U.S. total (per beef cow; describes operations averaging "
         "98 cows, larger than the census average of 47). Adjusted with BLS CPI-U. Exploratory.", fontsize=8, color="#888888")
fig.tight_layout(rect=(0, 0.03, 1, 1))
fig.savefig(ROOT / "charts/exploratory/15-ranch-returns-per-cow.png", dpi=130)

# ---- chart 16: price vs herd
cows = {1971: 37878, 1972: 38810, 1973: 40932, 1974: 43182, 1975: 45712,
        1976: 43901, 1977: 41443, 1978: 38738, 1979: 37062}  # NASS SB 589 / SB 655, thousand head, Jan 1
for r in csv.DictReader(open(ROOT / "data/beef_annual.csv")):
    if r["beef_cows"]:
        cows[int(r["year"])] = float(r["beef_cows"])
price = {int(r["year"]): float(r["retail_2026usd"]) for r in csv.DictReader(open(ROOT / "data/beef_dollar_since_1970.csv"))}
cattle = {int(r["year"]): float(r["cattle_2026usd"]) for r in csv.DictReader(open(ROOT / "data/beef_dollar_since_1970.csv"))}

fig, axes = plt.subplots(2, 1, figsize=(12, 9), sharex=True)
py = sorted(price)
axes[0].plot(py, [price[y] for y in py], color=BLUE, linewidth=2.5)
axes[0].plot(py, [cattle[y] for y in py], color=AQUA, linewidth=2.5)
axes[0].text(2026.5, price[2026], "Shelf price", fontsize=10, va="center")
axes[0].text(2026.5, cattle[2026], "Paid for\nthe cattle", fontsize=10, va="center")
axes[0].set_title("Choice beef, dollars per retail pound, in 2026 dollars", loc="left", fontsize=13, fontweight="bold")
axes[0].yaxis.set_major_formatter(lambda v, p: f"${v:.0f}")
axes[0].set_ylim(0, 12)
peaks = {1973: "1973", 1979: "1979", 2015: "2015", 2026: "2026"}
for y, t in peaks.items():
    axes[0].annotate(f"{t}\n${price[y]:.2f}", (y, price[y]), xytext=(0, 8), textcoords="offset points", ha="center", fontsize=9)
cy = sorted(cows)
axes[1].plot(cy, [cows[y] / 1000 for y in cy], color=ORANGE, linewidth=2.5)
axes[1].set_title("Beef cows on January 1, million", loc="left", fontsize=13, fontweight="bold")
axes[1].set_ylim(20, 48)
for y in (1975, 1979, 1982, 1990, 1996, 2004, 2007, 2014, 2019, 2026):
    axes[1].annotate(f"{y}\n{cows[y] / 1000:.1f}", (y, cows[y] / 1000), xytext=(0, 8 if y in (1975, 1982, 1996, 2007, 2019) else -26),
                     textcoords="offset points", ha="center", fontsize=8.5)
for ax in axes:
    for y in (1979, 1990, 2004, 2014, 2026):
        ax.axvline(y, color="#dddddd", linewidth=1, linestyle="--")
axes[1].set_xlim(1969, 2030)
fig.text(0.01, 0.005, "Sources: USDA ERS Meat Price Spreads (adjusted with BLS CPI-U); USDA NASS January 1 cattle inventory "
         "(1971-79 from Cattle Final Estimates bulletins SB 589 and SB 655). 2026 price = January to November.\n"
         "Dashed lines: herd low points (1979, 1990, 2004, 2014) and 2026. Exploratory.", fontsize=8, color="#888888")
fig.tight_layout(rect=(0, 0.04, 1, 1))
fig.savefig(ROOT / "charts/exploratory/16-beef-price-and-herd.png", dpi=130)


def corr(a, b):
    n = len(a); ma, mb = sum(a) / n, sum(b) / n
    sa = sum((x - ma) ** 2 for x in a) ** 0.5; sb = sum((x - mb) ** 2 for x in b) ** 0.5
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb)


print("Correlation, beef cows (Jan 1, year t) vs real price in year t+lag, 1971-2026:")
for lag in range(0, 4):
    yrs = [y for y in cows if y + lag in price]
    lv = corr([cows[y] for y in yrs], [price[y + lag] for y in yrs])
    yrs2 = [y for y in yrs if y - 1 in cows and y + lag - 1 in price]
    ch = corr([cows[y] - cows[y - 1] for y in yrs2], [price[y + lag] - price[y + lag - 1] for y in yrs2])
    lvc = corr([cows[y] for y in yrs], [cattle[y + lag] for y in yrs])
    print(f"  lag {lag}: levels shelf {lv:+.2f}, levels cattle value {lvc:+.2f}, year-to-year changes shelf {ch:+.2f}  (n={len(yrs)})")
print("returns rows", ys[0], ys[-1], "years with total-cost return >= 0:", [y for y, v in zip(ys, tot) if v >= 0])
print("op-cost return, real, selected:", {y: round(v) for y, v in zip(ys, op) if y in (1996, 2005, 2014, 2019, 2022, 2025)})
print("total-cost return, real, selected:", {y: round(v) for y, v in zip(ys, tot) if y in (1996, 2005, 2014, 2019, 2022, 2025)})
