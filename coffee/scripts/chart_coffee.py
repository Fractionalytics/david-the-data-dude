"""Exploratory coffee charts (not Remotion compositions). No network; reads ../data, writes ../charts/coffee_*.png.
Run:  python chart_coffee.py
"""
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

import coffee_test as c
from cpi_categories import HERE

D, OUT = HERE.parent / "data", HERE.parent / "charts"
INK, INK2, GRID = "#191919", "#666666", "#e6e6e6"
BLUE, ORANGE, AQUA, GRAY = "#257de0", "#f47230", "#00b894", "#b5b5b5"
plt.rcParams.update({"font.family": "Segoe UI", "font.size": 11, "axes.edgecolor": GRID, "axes.labelcolor": INK2,
                     "xtick.color": INK2, "ytick.color": INK2, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.grid": True, "axes.grid.axis": "y", "grid.color": GRID, "axes.axisbelow": True})
T = pd.Timestamp


def title(ax, head, sub):
    ax.set_title(f"{head}\n", loc="left", color=INK, fontsize=14, fontweight="bold")
    ax.text(0, 1.02, sub, transform=ax.transAxes, color=INK2, fontsize=10.5, va="bottom")


def end(ax, s, text, dy=0):
    ax.annotate(text, (s.index[-1], s.iloc[-1]), xytext=(7, dy), textcoords="offset points", color=INK, va="center", fontweight="bold")


def save(fig, name, src):
    fig.text(0.01, 0.005, src, color=INK2, fontsize=8.5)
    fig.tight_layout(rect=(0, 0.03, 1, 1))
    fig.savefig(OUT / name, dpi=150, facecolor="white")
    plt.close(fig)
    print(name)


m = pd.read_csv(D / "coffee_monthly.csv", index_col=0, parse_dates=True)
b = pd.read_csv(D / "raw/coffee/bls_coffee.csv", na_values=["-"])
b = b.pivot(index="month", columns="series", values="value").astype(float)
b.index = pd.to_datetime(b.index)
coffee, allitems = (100 * b[s].dropna() / b[s]["2019-12-01"] for s in ("CUUR0000SEFP01", "CUUR0000SA0"))
t = pd.read_csv(D / "coffee_tariffs_monthly.csv", index_col=0, parse_dates=True)
p = pd.read_csv(D / "raw/coffee/usda_psd_coffee.csv").pivot_table(index="Market_Year", columns=["Attribute_Description", "Country_Name"], values="Value") / 1000
ara, stock, use = p["Arabica Production"], p["Ending Stocks"].sum(axis=1), p["Domestic Consumption"].sum(axis=1)
SA = "Sources: "


def events():
    fig, (a, d) = plt.subplots(2, 1, figsize=(13, 10), sharex=True, gridspec_kw={"height_ratios": [1.25, 1]})
    s = m.beans_usd_lb_green["2019-01":]
    a.plot(s.index, s, color=BLUE, lw=2)
    end(a, s, f"${s.iloc[-1]:.2f}".replace("$", r"\$"))
    for day, y, txt in [("2021-01-01", 2.35, "Drought, then an\n“off” harvest year"), ("2021-07-20", 3.25, "July 2021\nBrazil frosts"),
                        ("2022-06-01", 3.75, "2021–22\nColombia: too much rain"), ("2023-10-01", 3.0, "2023–24\nVietnam, Indonesia,\nBrazil weather"),
                        ("2024-09-01", 4.3, "2024\nBrazil drought\nand heat"), ("2025-08-06", 4.85, "Aug–Nov 2025\n50% Brazil tariff"),
                        ("2026-07-01", 4.4, "2026\nrecord Brazil\nharvest")]:
        x = T(day)
        v = np.interp(mdates.date2num(x), mdates.date2num(s.index), s)
        a.plot([x, x], [v, y - 0.04], color=INK2, lw=0.8)
        a.plot(x, v, "o", color=BLUE, ms=8, mec="white", mew=2)
        a.text(x, y, txt, ha="center", va="bottom", color=INK, fontsize=10)
    a.set_ylim(0, 5.7)
    title(a, "Not one frost: a run of bad weather on several continents", "Arabica beans, world benchmark, \\$ per pound unroasted, monthly average, not adjusted for inflation")
    for s, col, n in ((coffee["2019-01":], ORANGE, "Coffee"), (allitems["2019-01":], GRAY, "All prices")):
        d.plot(s.index, s, color=col, lw=2)
        end(d, s, f"{n} +{s.iloc[-1] - 100:.1f}%")
    d.axhline(100, color=INK2, lw=0.8)
    d.set_xlim(T("2019-01-01"), T("2027-09-01"))
    title(d, "On the shelf, coffee pulled away from inflation in 2025", "US consumer price indexes, December 2019 = 100")
    save(fig, "coffee_1_events.png", SA + "IMF via FRED (PCOFFOTMUSDM); BLS CUUR0000SEFP01, CUUR0000SA0; events USDA FAS circulars, FAO. Marker dates approximate for multi-month events.")


def supply():
    yrs = list(range(2018, 2027))
    lab = [f"{y}/{str(y + 1)[2:]}" for y in yrs]
    fig, (a, d) = plt.subplots(2, 1, figsize=(12, 10.5), gridspec_kw={"height_ratios": [1.3, 1]})
    br, co = ara["Brazil"][yrs], ara["Colombia"][yrs]
    rest = ara.sum(axis=1)[yrs] - br - co
    base = 0
    for s, col, n in ((br, BLUE, "Brazil"), (co, ORANGE, "Colombia"), (rest, GRAY, "Everyone else")):
        a.bar(lab, s, bottom=base, color=col, width=0.7, edgecolor="white", lw=2, label=n)
        for i, v in enumerate(s):
            a.text(i, (base.iloc[i] if i >= 0 and not np.isscalar(base) else 0) + v / 2, f"{v + 1e-9:.0f}", ha="center", va="center", color=INK if col != BLUE else "white")
        base = base + s
    a.set_ylim(0, 122)
    a.legend(frameon=False, ncol=3, loc="upper left")
    title(a, "Brazil's drop in 2021/22 was as big as Colombia's whole crop", "World arabica harvest, million 60-kg bags, by crop year (2026/27 is a forecast). Brazil normally alternates big and small years.")
    w = (stock / use * 52)[yrs]
    d.bar(lab, w, color=BLUE, width=0.6)
    for i, v in enumerate(w):
        d.text(i, v + 0.2, f"{v:.1f}", ha="center", color=INK)
    d.set_ylim(0, 14)
    title(d, "The cushion drained and has barely started refilling", "World coffee stocks at the end of each crop year, in weeks of world consumption (all coffee)")
    save(fig, "coffee_2_supply.png", SA + "USDA Production, Supply and Distribution, December 2026.")


def tariff():
    i = pd.read_csv(D / "raw/coffee/census_imports_090111.csv", dtype={"CTY_CODE": str})
    i = i[i.time >= "2025-01"]
    g = i[i.CTY_NAME.isin(["BRAZIL", "COLOMBIA"])].groupby(["CTY_NAME", "time"])[["CAL_DUT_MO", "CON_VAL_MO"]].sum()
    g = (100 * g.CAL_DUT_MO / g.CON_VAL_MO).unstack(0)
    g.index = pd.to_datetime(g.index)
    al = 100 * t.duty_rate["2025-01":]
    g.index, al.index = g.index + pd.Timedelta(days=14), al.index + pd.Timedelta(days=14)  # plot whole months at mid-month
    fig, a = plt.subplots(figsize=(13, 6.8))
    k = T("2025-10-15")
    for v, col, lw, lab in ((g.BRAZIL, BLUE, 2, "Coffee from Brazil"), (al, INK, 3, "All coffee imports"), (g.COLOMBIA, ORANGE, 2, "Coffee from Colombia")):
        a.plot(v.index, v, color=col, lw=lw, label=lab)
        a.plot(k, v[k], "o", color=col, ms=8, mec="white", mew=2)
        a.annotate(f"{v[k]:.1f}%", (k, v[k]), xytext=(-8, 9), textcoords="offset points", ha="right", color=INK, fontweight="bold")
    a.legend(frameon=False, loc="center right")
    for day, txt, ha, y in (("2025-04-02", " Apr 2, 2025\n “Liberation Day”", "left", 57), ("2025-08-06", "Aug 6 \nBrazil to 50% ", "right", 57), ("2025-11-13", " Nov 13\n Coffee exempted", "left", 57)):
        a.axvline(T(day), color=INK2, lw=0.8, ls=":")
        a.text(T(day), y, txt, ha=ha, va="center", color=INK2)
    a.text(T("2026-05-01"), 2, "December 2025 to October 2026: about 0%", ha="center", color=INK)
    a.set_ylim(0, 61)
    a.yaxis.set_major_formatter(lambda v, _: f"{v:.0f}%")
    a.xaxis.set_major_locator(mdates.MonthLocator(interval=2))
    a.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
    a.set_xlim(T("2025-01-01"), T("2026-11-10"))
    title(a, "The coffee tariff lasted about seven months", "Duty charged as a share of the value of unroasted, non-decaf coffee beans imported each month. Each point is a whole month; latest is October 2026.")
    save(fig, "coffee_3_effective_tariff.png", SA + "US Census Bureau, HS 0901.11, calculated duty ÷ customs value. Does not subtract later refunds.")


def cost():
    s = t["2019-01":]
    beans = s.customs_value + s.freight_ins
    shelf = (4.053 * coffee / 100)["2019-01":]
    fig, a = plt.subplots(figsize=(13, 6.8))
    a.fill_between(s.index, 0, beans, color=BLUE, lw=0, label="Beans, delivered to the US")
    a.fill_between(s.index, beans, beans + s.duty, color=ORANGE, lw=0, label="Tariff on those beans")
    a.plot(shelf.index, shelf, color=INK, lw=2, label="Price on the shelf, like for like")
    end(a, shelf, f"\\${shelf.iloc[-1]:.2f}")
    k = T("2025-10-01")
    a.annotate(f"Tariff at its highest:\n\\${s.duty[k]:.2f}, October 2025", (k, beans[k] + s.duty[k] / 2), xytext=(-175, 2), textcoords="offset points", color=INK,
               va="center", arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.8})
    a.legend(frameon=False, loc="upper left")
    a.set_ylim(0, 7.5)
    a.set_xlim(T("2019-01-01"), T("2027-04-01"))
    title(a, "Beans did most of the work; the tariff was a thin slice on top", "\\$ per pound of ground coffee, not adjusted for inflation. Beans and tariff are dated when imported, about 3 to 9 months before the shelf.")
    save(fig, "coffee_4_beans_vs_tariff.png", SA + "Census HS 0901.11 × 1.19 roasting loss; BLS coffee index scaled to the December 2019 average price (\\$4.05).")


def chain():
    """Three links, percent change since Dec 2019: what importers, stores and shoppers pay."""
    w = pd.read_csv(D / "factory_vs_store_monthly.csv", parse_dates=["month"])
    w = w[w.series_id == "WPU026301"].set_index("month")["index"].astype(float)
    imp = t.customs_value + t.freight_ins + t.duty
    fig, a = plt.subplots(figsize=(13, 6.8))
    for s, col, name in ((imp, BLUE, "Beans: what importers pay"), (w, ORANGE, "Factory: what roasters charge"), (coffee, INK, "Shelf: what shoppers pay")):
        s = 100 * (s / s["2019-12-01"] - 1)["2019-12":"2026-10"]
        a.plot(s.index, s, color=col, lw=2.5)
        end(a, s, f"{name}\n+{s.iloc[-1]:.0f}%")
        print(name, s.iloc[[-1]].round(1).to_dict(), s["2020":].groupby(s["2020":].index.year).mean().round(0).to_dict())
    a.set_xlim(T("2019-12-01"), T("2028-07-01"))
    a.set_xticks([T(f"{y}-01-01") for y in range(2020, 2027)], range(2020, 2027))
    a.yaxis.set_major_formatter(lambda v, _: f"{v:+.0f}%" if v else "0%")
    title(a, "The rise is biggest at the bean and smallest at the shelf", "Price change since December 2019, not adjusted for inflation, through October 2026. Beans are dated when imported and include tariffs.")
    save(fig, "coffee_6_value_chain.png", SA + "Census HS 0901.11; BLS producer price index for coffee (WPU026301); BLS consumer price index for coffee.")


def updown():
    bb, sh, _, _ = c.load()
    cp = coffee.reindex(pd.to_datetime(c.months)).interpolate().to_numpy() * 4.053 / 100
    X, dy = c.design(bb), np.r_[np.nan, np.diff(cp)]
    rows = np.arange(c.LAGS + 1, c.IX["2023-12"] + 1)
    beta = c.fit(X, dy, rows)
    n = np.arange(0, c.LAGS + 1)
    up, dn = (np.array([100 * c.cum(beta, k)[j] for k in n]) for j in (0, 1))
    print("cents of $1 by month: up", up.round(0), "down", dn.round(0))
    fig, (a, d) = plt.subplots(1, 2, figsize=(14, 6.4))
    x = n  # month 0 is the month the bean price moved
    for v, col, lab in ((up, ORANGE, "Beans went up \\$1"), (dn, BLUE, "Beans went down \\$1")):
        a.plot(x, v, color=col, lw=2, label=lab)
    a.legend(frameon=False, loc="upper left")
    a.set_ylim(-20, 65)
    a.axhline(0, color=INK2, lw=0.8)
    a.set_xlabel("Months after the bean price moved")
    a.yaxis.set_major_formatter(lambda v, _: f"{v:.0f}¢")
    title(a, "Increases reach the shelf faster", "Cents of each \\$1 move that had reached the shelf price, 1992–2023 average")
    s = pd.DataFrame({"i": (t.customs_value + t.freight_ins)["2024-12":], "s": coffee["2024-12":], "w": m.beans_usd_lb_green["2024-12":]})
    s = 100 * s / s.max()
    for k, col, lab in (("w", BLUE, "World bean price"), ("i", AQUA, "What US importers paid"), ("s", ORANGE, "Shelf price")):
        v = s[k].dropna()
        d.plot(v.index, v, color=col, lw=2, label=lab)
        end(d, v, f"{v.iloc[-1] - 100:.0f}%", {"i": 0, "s": 0, "w": 0}[k])
    d.legend(frameon=False, loc="lower left")
    d.set_ylim(60, 104)
    d.set_xlim(T("2024-12-01"), T("2027-02-01"))
    d.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
    d.xaxis.set_major_locator(mdates.MonthLocator(bymonth=(1, 7)))
    title(d, "Importers' costs are down 15%, not 22%", "Each price as a percent of its own peak month (axis starts at 60)")
    save(fig, "coffee_5_up_fast_down_slow.png", SA + "IMF via FRED; Census; BLS coffee index. Left: same model as docs/coffee-test-rules.md test 2, on the index.")


if __name__ == "__main__":
    for f in (events, supply, tariff, cost, chain, updown):
        f()
