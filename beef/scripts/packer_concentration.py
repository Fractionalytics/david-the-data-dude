"""Exploratory chart 19: beef packer consolidation, 1980 to 2024.

All USDA (GIPSA / AMS Packers and Stockyards), PDFs in data/raw/concentration/:
- 1980, 1985, 1990, 1995: GIPSA Statistical Report 2006, Table 27, procurement basis (top-4 share, HHI, firms).
- 2000-2001: same table, federally-inspected basis.
- 2002-2008: P&S Annual Report 2012, Table 14.
- 2009: P&S Annual Report 2016, Table 5 (86%; the 2012 report had said 81% before revision; the 2018 report also says 86%).
- 2010-2011: P&S Annual Report 2020, Table 5.
- 2012-2021: P&S 2021-2022 Report to Congress, Table 5.
- 2022-2024: PSD Combined 2023-2024 Annual Report, Table 3; HHI 2020-2024 Table 4.
- HHI 2015-2019: P&S Annual Report 2020, Table 6. No HHI was found for 2007-2014 in the reports we have.
From 2000 on, shares are head slaughtered by the top four as a share of NASS commercial steer and heifer slaughter
(federally inspected plants). The latest edition is used where editions differ.
"""
import csv, pathlib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = pathlib.Path(__file__).resolve().parents[1]
CR4 = {1980: 35.7, 1985: 50.2, 1990: 71.6, 1995: 79.3,
       2000: 81.4, 2001: 80.4,
       2002: 79, 2003: 80, 2004: 79, 2005: 80, 2006: 81, 2007: 80, 2008: 79, 2009: 86,
       2010: 85, 2011: 85, 2012: 85, 2013: 85, 2014: 83, 2015: 85, 2016: 84, 2017: 83, 2018: 84, 2019: 85,
       2020: 81, 2021: 81, 2022: 80, 2023: 77, 2024: 82}
HHI = {1980: 561, 1985: 999, 1990: 1661, 1995: 1982, 2000: 1939, 2001: 1909, 2002: 1842, 2003: 1900, 2004: 1791,
       2005: 1818, 2006: 1826,
       2015: 1933, 2016: 1902, 2017: 1852, 2018: 1869, 2019: 1878, 2020: 1721, 2021: 1687, 2022: 1681, 2023: 1543, 2024: 1751}
SRC = {**{y: "GIPSA Statistical Report 2006, Table 27 (procurement)" for y in (1980, 1985, 1990, 1995)},
       **{y: "GIPSA Statistical Report 2006, Table 27 (federally inspected)" for y in range(2000, 2002)},
       **{y: "P&S Annual Report 2012, Table 14" for y in range(2002, 2009)},
       2009: "P&S Annual Report 2016, Table 5",
       **{y: "P&S Annual Report 2020, Table 5" for y in (2010, 2011)},
       **{y: "P&S 2021-2022 Report to Congress, Table 5" for y in range(2012, 2022)},
       **{y: "PSD Combined 2023-2024 Annual Report, Table 3" for y in range(2022, 2025)}}
with open(ROOT / "data/packer_concentration.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["year", "top4_pct_steer_heifer", "hhi_steer_heifer", "source"])
    for y in sorted(CR4):
        w.writerow([y, CR4[y], HHI.get(y, ""), SRC[y]])

plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False,
                     "axes.edgecolor": "#bbbbbb", "xtick.color": "#666666", "ytick.color": "#666666",
                     "axes.grid": True, "grid.color": "#eeeeee"})
ORANGE, GREY = "#f47230", "#9a9a9a"
fig, axes = plt.subplots(2, 1, figsize=(12, 9), sharex=True)

ax = axes[0]
ys = sorted(CR4)
ax.plot(ys, [CR4[y] for y in ys], color=ORANGE, linewidth=2.5, marker="o", markersize=5)
for y, off in [(1980, (0, -18)), (1990, (-14, 8)), (1995, (0, 9)), (2009, (0, 9)), (2020, (0, -18)), (2023, (0, -18)), (2024, (6, 9))]:
    ax.annotate(f"{CR4[y]:.0f}%", (y, CR4[y]), xytext=off, textcoords="offset points", ha="center", fontsize=9)
ax.set_ylim(0, 100)
ax.yaxis.set_major_formatter(lambda v, p: f"{v:.0f}%")
ax.set_title("Share of steer and heifer slaughter by the four largest packers", loc="left", fontsize=13, fontweight="bold")
ax.text(1981, 92, "1980-1995: consolidation", fontsize=9.5, color="#444444")
ax.text(1997, 93, "1995-2024: flat, 77-86%", fontsize=9.5, color="#444444")

ax = axes[1]
seg1 = [y for y in sorted(HHI) if y <= 2006]
seg2 = [y for y in sorted(HHI) if y >= 2015]
for seg in (seg1, seg2):
    ax.plot(seg, [HHI[y] for y in seg], color=ORANGE, linewidth=2.5, marker="o", markersize=5)
ax.text(2010.5, 1450, "not published\n2007-2014", ha="center", fontsize=8.5, color="#777777")
ax.axhspan(1500, 2500, color="#f2f2f2", zorder=0)
ax.text(1981, 2380, "1,500-2,500: \"moderately concentrated\" (DOJ/FTC guidelines as cited by USDA)", fontsize=8.5, color="#555555")
for y, off in [(1980, (0, -18)), (1995, (0, 9)), (2023, (0, -18)), (2024, (6, 9))]:
    ax.annotate(f"{HHI[y]:,}", (y, HHI[y]), xytext=off, textcoords="offset points", ha="center", fontsize=9)
ax.set_ylim(0, 2600)
ax.set_title("Concentration index (HHI), national steer and heifer slaughter", loc="left", fontsize=13, fontweight="bold")
ax.set_xlim(1978, 2026)
fig.text(0.01, 0.005, "Sources: USDA GIPSA Packers & Stockyards Statistical Report 2006 (1980-2001); USDA P&S annual reports 2012, 2016, 2020, "
         "2021-22 Report to Congress, and 2023-24 (2002-2024).\n1980-1995 on a procurement basis, 2000-2024 as a share of federally "
         "inspected commercial slaughter; the two run within about 2 points where both exist. Latest edition used where editions differ.",
         fontsize=8, color="#888888")
fig.tight_layout(rect=(0, 0.05, 1, 1))
fig.savefig(ROOT / "charts/exploratory/19-packer-concentration.png", dpi=125)
print("ok")
