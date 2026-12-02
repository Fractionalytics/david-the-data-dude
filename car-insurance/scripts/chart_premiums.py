"""Exploratory chart: car insurance premiums since 2019.

Top panel: NAIC average premium per insured car, 2019-2024 (dollars, annual).
Bottom panel: BLS price index for motor vehicle insurance, monthly, January 2019 = 100,
with the all-items index for comparison. NAIC stops at 2024; the index runs to October 2026.

Run from the repo root:
    python projects/car-insurance/scripts/chart_premiums.py
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

P = Path(__file__).resolve().parents[1]
SURFACE, INK, MUTED, GRID = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df"
BLUE, GRAY = "#2a78d6", "#8a8984"

pc = pd.read_csv(P / "data/processed/per_car_dollars.csv")
pc = pc[(pc.coverage == "total") & (pc.year >= 2019)]

cpi = pd.read_csv(P / "data/processed/cpi_monthly.csv")
cpi["date"] = pd.to_datetime(dict(year=cpi.year, month=cpi.month, day=1))
cpi = cpi[cpi.date >= "2019-01-01"].pivot(index="date", columns="series", values="value")
idx = cpi / cpi.loc["2019-01-01"] * 100
ins, allp = idx["CUUR0000SETE"].dropna(), idx["CUUR0000SA0"].dropna()

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11, "text.color": INK,
                     "axes.edgecolor": GRID, "axes.labelcolor": MUTED,
                     "xtick.color": MUTED, "ytick.color": MUTED})
fig, (a, b) = plt.subplots(2, 1, figsize=(9, 9.5), facecolor=SURFACE,
                           gridspec_kw={"height_ratios": [1, 1.25], "hspace": 0.42})
for ax in (a, b):
    ax.set_facecolor(SURFACE)
    ax.grid(axis="y", color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    ax.tick_params(length=0)

# Panel A: dollars per insured car
a.plot(pc.year, pc.premium_per_insured_car, color=BLUE, linewidth=2, marker="o", markersize=7,
       markeredgecolor=SURFACE, markeredgewidth=2)
for y, v in zip(pc.year, pc.premium_per_insured_car):
    a.annotate(f"${v:,.0f}", (y, v), textcoords="offset points", xytext=(0, 11), ha="center", color=INK)
a.set_ylim(0, 1650)
a.set_xlim(2018.6, 2024.4)
a.set_xticks(list(pc.year))
a.yaxis.set_major_formatter(lambda v, _: f"${v:,.0f}")
a.set_title("Average premium per insured car, per year", loc="left", fontsize=13, fontweight="bold", pad=12)
first, last = pc.premium_per_insured_car.iloc[0], pc.premium_per_insured_car.iloc[-1]
a.text(0, -0.17, f"Up ${last - first:,.0f} ({(last / first - 1) * 100:.0f}%) from 2019 to 2024. "
       "Source: NAIC Auto Insurance Database; 2024 is the latest year published.",
       transform=a.transAxes, color=MUTED, fontsize=9.5)

# Panel B: price index, monthly
b.plot(allp.index, allp.values, color=GRAY, linewidth=2)
b.plot(ins.index, ins.values, color=BLUE, linewidth=2)
peak_d, peak_v = ins.idxmax(), ins.max()
b.plot([peak_d], [peak_v], "o", color=BLUE, markersize=7, markeredgecolor=SURFACE, markeredgewidth=2)
b.annotate(f"Peak, {peak_d:%b %Y}: {peak_v:.0f}", (peak_d, peak_v), textcoords="offset points",
           xytext=(-8, 10), ha="right", color=INK)
b.annotate(f"Car insurance: {ins.iloc[-1]:.0f}", (ins.index[-1], ins.iloc[-1]), textcoords="offset points",
           xytext=(8, -4), color=INK, fontweight="bold")
b.annotate(f"All prices: {allp.iloc[-1]:.0f}", (allp.index[-1], allp.iloc[-1]), textcoords="offset points",
           xytext=(8, -4), color=MUTED)
b.axhline(100, color=MUTED, linewidth=0.8)
b.set_ylim(80, 170)
b.set_xlim(pd.Timestamp("2018-11-01"), pd.Timestamp("2028-03-01"))
b.set_xticks([pd.Timestamp(f"{y}-01-01") for y in range(2019, 2027)])
b.set_xticklabels([str(y) for y in range(2019, 2027)])
b.set_title("Price of car insurance, monthly (January 2019 = 100)", loc="left", fontsize=13,
            fontweight="bold", pad=12)
b.text(0, -0.15, f"Through {ins.index[-1]:%B %Y}. Source: BLS Consumer Price Index, motor vehicle insurance "
       "and all items,\nnot seasonally adjusted. October and November 2025 were not published for insurance.",
       transform=b.transAxes, color=MUTED, fontsize=9.5, va="top")

fig.suptitle("Car insurance premiums since 2019 (exploratory)", x=0.125, ha="left", fontsize=15, fontweight="bold", y=0.965)
out = P / "charts" / "premiums_since_2019.png"
fig.savefig(out, dpi=150, facecolor=SURFACE, bbox_inches="tight")
print(out)
print(pc[["year", "premium_per_insured_car"]].to_string(index=False))
print("insurance index: latest", round(ins.iloc[-1], 1), ins.index[-1].date(), "| peak", round(peak_v, 1), peak_d.date(),
      "| Dec 2024", round(ins.loc["2024-12-01"], 1), "| all prices latest", round(allp.iloc[-1], 1))
