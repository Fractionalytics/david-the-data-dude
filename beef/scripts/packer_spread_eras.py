"""ERS Amber Waves Figure 2 (MacDonald, 2024-01-25), extended to November 2026, with packer concentration below.

Top: USDA ERS Choice beef farm-to-wholesale price spread, monthly, cents per pound of retail equivalent,
adjusted to 2026 dollars with CPI-U all items (Jan-Nov 2026 average = 333.067). ERS's own figure uses
dollars per hundredweight deflated by a producer price index, so levels differ; the shape is what matters.
The spread is what packers get for the beef and byproducts minus what they pay for the cattle: it covers
their processing costs AND profit, so it is a gross margin, not profit.
Bottom: top four packers' share of steer and heifer slaughter (data/packer_concentration.csv).

Inputs: data/usda-meat-price-spreads/history.csv (1970-2025), data/usda-meat-price-spreads/choice-beef.csv
(2026 months), data/beef_long_run.csv (CPI-U monthly). Outputs: data/packer_spread_monthly.csv,
charts/exploratory/22-packer-spread-eras.png.
"""
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "data"

h = pd.read_csv(D / "usda-meat-price-spreads/history.csv", encoding="utf-8-sig")
h = h[h.Data_Item == "Choice beef farm to wholesale price spread"]
h = h.rename(columns={"Month-number": "m"})[["Year", "m", "Value"]]
c = pd.read_csv(D / "usda-meat-price-spreads/choice-beef.csv")
c = c[(c.Data_Item == "Choice beef price spread, farm to wholesale") & (c.Period_Number <= 12) & (c.Year == 2026)]
c = c.rename(columns={"Period_Number": "m"})[["Year", "m", "Value"]]
s = pd.concat([h, c]).astype({"Year": int, "m": int}).drop_duplicates(["Year", "m"], keep="last")
s["Value"] = pd.to_numeric(s.Value.astype(str).str.replace(",", ""), errors="raise")
s["month"] = s.Year.astype(str) + "-" + s.m.astype(str).str.zfill(2)

cpi = pd.read_csv(D / "beef_long_run.csv")
cpi = cpi[cpi.series_id == "CUUR0000SA0"].set_index("month")["value"]
base = cpi[[f"2026-{m:02d}" for m in range(1, 12)]].mean()
# BLS published no October 2025 CPI (federal shutdown); use the mean of September and November 2025.
cpi["2025-10"] = (cpi["2025-09"] + cpi["2025-11"]) / 2
s["cpi"] = s.month.map(cpi)
assert s.cpi.notna().all(), "CPI missing for some months"
s["spread_nominal_cents"] = s.Value
s["spread_2026_cents"] = s.Value * base / s.cpi
s = s.sort_values("month").reset_index(drop=True)
s["spread_2026_cents_12mo"] = s.spread_2026_cents.rolling(12).mean()
s[["month", "spread_nominal_cents", "cpi", "spread_2026_cents", "spread_2026_cents_12mo"]].round(2).to_csv(
    D / "packer_spread_monthly.csv", index=False)

# Era averages, real
s["date"] = pd.to_datetime(s.month)
def era(a, b):
    x = s[(s.Year >= a) & (s.Year <= b)].spread_2026_cents
    return x.mean()
eras = {"1970-79": era(1970, 1979), "1980-89": era(1980, 1989), "1990-99": era(1990, 1999),
        "2000-15": era(2000, 2015), "2016-22": era(2016, 2022), "2023-26": era(2023, 2026),
        "2026 Jan-Nov": era(2026, 2026)}
for k, v in eras.items():
    print(f"{k}: {v:.1f} cents/lb (2026 dollars)")
low = s.nsmallest(5, "spread_2026_cents")[["month", "spread_2026_cents"]]
print("lowest months:\n", low.to_string(index=False))
yr = s.groupby("Year").spread_2026_cents.mean()
print("lowest annual averages:\n", yr.nsmallest(5).round(1).to_string())
print("highest month:", s.loc[s.spread_2026_cents.idxmax(), ["month", "spread_2026_cents"]].tolist())

conc = pd.read_csv(D / "packer_concentration.csv")

plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False,
                     "axes.edgecolor": "#bbbbbb", "xtick.color": "#666666", "ytick.color": "#666666",
                     "axes.grid": True, "grid.color": "#eeeeee"})
fig, (a1, a2) = plt.subplots(2, 1, figsize=(11, 9), sharex=True, gridspec_kw={"height_ratios": [2.2, 1]})
shades = [("1980", "2016", "#f2f2f2", "PAST I (1980-2015): packers consolidate,\nspread drifts down"),
          ("2016", "2023", "#fde8e4", "PAST II\n(2016-22):\nplants full,\nspread\ndoubles"),
          ("2023", "2026-12", "#e6f0fa", "PRESENT\n(2023-26):\ntoo few\ncattle")]
for ax in (a1, a2):
    for x0, x1, col, _ in shades:
        ax.axvspan(pd.Timestamp(x0), pd.Timestamp(x1), color=col, zorder=0)
a1.plot(s.date, s.spread_2026_cents, color="#9aa7b0", linewidth=0.7)
a1.plot(s.date, s.spread_2026_cents_12mo, color="#3b4a54", linewidth=2)
a1.set_ylim(0, 300)
a1.annotate("May 2020: 506¢\n(COVID plant closures)", xy=(pd.Timestamp("2020-05"), 298), xytext=(pd.Timestamp("2008-01"), 270),
            fontsize=8, arrowprops={"arrowstyle": "->", "color": "#666666"})
for (x0, x1, _, lab), y in zip(shades, (225, 225, 165)):
    a1.text(pd.Timestamp(x0) + pd.Timedelta(days=120), y, lab, ha="left", va="top", fontsize=8.5, color="#333333")
a1.set_title("Packers' gross margin on Choice beef (farm-to-wholesale spread), cents per retail lb, 2026 dollars",
             loc="left", fontsize=10.5, fontweight="bold")
a1.annotate("ERS article\npublished\nJan 2024", xy=(pd.Timestamp("2024-01-25"), 40), xytext=(pd.Timestamp("2017-06"), 15),
            fontsize=8, arrowprops={"arrowstyle": "->", "color": "#666666"})
a2.plot(pd.to_datetime(conc.year.astype(str) + "-07"), conc.top4_pct_steer_heifer, color="#7a2e1f", marker="o",
        markersize=3, linewidth=1.5)
a2.set_ylim(0, 100)
a2.set_title("Top four packers' share of steer and heifer slaughter, %", loc="left", fontsize=10.5, fontweight="bold")
fig.suptitle("Bigger packers didn't mean a fatter margin, until 2016. 2026 is the lowest since at least 1970",
             x=0.01, ha="left", fontsize=14, fontweight="bold")
fig.text(0.01, 0.005, "Sources: USDA ERS Meat Price Spreads (monthly, through Nov 2026); BLS CPI-U; USDA GIPSA/AMS "
         "Packers & Stockyards reports.\nThin line monthly, thick line 12-month average. "
         "After MacDonald, ERS Amber Waves, Jan 25 2024, Figure 2 (which uses $/cwt and a producer price index).", fontsize=7.5, color="#888888")
fig.tight_layout(rect=(0, 0.035, 1, 0.97))
fig.savefig(ROOT / "charts/exploratory/22-packer-spread-eras.png", dpi=130)
print("saved")
