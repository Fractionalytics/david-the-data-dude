"""Value-chain chart as five building steps for the storyboard (static mockups, not Remotion clips). No network.

Everything is percent change since December 2019, through November 2026, not adjusted for inflation:
  shelf    BLS consumer price index, coffee (CUUR0000SEFP01)
  all      BLS consumer price index, all items
  factory  BLS producer price index, coffee (WPU026301)
  beans    IMF world price, other mild arabica (PCOFFOTMUSDM); never includes US tariffs
  tariff   Census duty per pound of green coffee, stacked on beans as points of the Dec 2019 bean price
Run:  python chart_coffee_build.py      Writes ../data/coffee_value_chain.csv and ../charts/coffee_chain_step1..5.png
"""
import matplotlib.pyplot as plt
import pandas as pd

from chart_coffee import AQUA, BLUE, D, INK, INK2, ORANGE, OUT, T, b, m

w = pd.read_csv(D / "factory_vs_store_monthly.csv", parse_dates=["month"])
fac = w[w.series_id == "WPU026301"].set_index("month")["index"].astype(float)
fac[T("2026-11-01")] = 371.439  # BLS, released 2026-12-15; read from the API and FRED on 2026-12-22
t = pd.read_csv(D / "coffee_tariffs_monthly.csv", index_col=0, parse_dates=True)
base = T("2019-12-01")
pc = lambda s: (100 * (s / s[base] - 1))[base:]
bean = m.beans_usd_lb_green
d = pd.DataFrame({"shelf": pc(b["CUUR0000SEFP01"]), "all_items": pc(b["CUUR0000SA0"]), "factory": pc(fac), "beans": pc(bean),
                  "tariff_points": (100 * t.duty / 1.19 / bean[base])[base:]}).loc[base:]
d.round(1).to_csv(D / "coffee_value_chain.csv", index_label="month")


def step(n, titles=("BLS Coffee Index", "BLS Coffee Index", "Factory vs. Shelf Spread", "", "")):
    fig, a = plt.subplots(figsize=(8.4, 9.1))
    lines = [("shelf", INK, "-", "Shelf"), ("all_items", INK2, ":", "Inflation"), ("factory", ORANGE, "-", "Factory"), ("beans", BLUE, "-", "Beans")]
    for c, col, ls, name in lines[:min(n, 4)]:
        s = d[c].dropna()
        a.plot(s.index, s, color=col, ls=ls, lw=3.5)
        a.annotate(f"{name}\n+{s.iloc[-1]:.0f}%", (s.index[-1], s.iloc[-1]), xytext=(8, 0), textcoords="offset points", va="center", color=INK, fontsize=16, fontweight="bold")
    if n == 5:
        q = d["2025-03":"2025-12"]
        a.fill_between(q.index, q.beans, q.beans + q.tariff_points, color=AQUA, lw=0)
        k = T("2025-10-01")
        a.annotate("US tariff", (k, d.beans[k] + d.tariff_points[k]), xytext=(-20, 14), textcoords="offset points", ha="center", color=INK, fontsize=16, fontweight="bold")
    a.set_ylim(*((-5, 100) if n < 4 else (-20, 220)))
    a.set_xlim(base, T("2028-06-01"))
    a.set_xticks([T(f"{y}-01-01") for y in range(2020, 2027)], range(2020, 2027))
    a.yaxis.set_major_formatter(lambda v, _: f"+{v:.0f}%" if v > 0 else f"{v:.0f}%")
    a.tick_params(labelsize=14)
    a.set_title(titles[n - 1], loc="left", color=INK, fontsize=24, fontweight="bold", pad=16)
    fig.tight_layout()
    fig.savefig(OUT / f"coffee_chain_step{n}.png", dpi=150, facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    for n in range(1, 6):
        step(n)
    print(d.loc["2025-01":].round(0).to_string())
    print("beans", d.beans.idxmax(), "peak to Nov 2026", (100 + d.beans.iloc[-1]) / (100 + d.beans.max()) - 1)
    lag = lambda k: (bean * 1.19)[pd.date_range(end=T(k) - pd.DateOffset(months=3), periods=7, freq="MS")].mean()
    print("world bean cost in a shelf pound, 3-9 months earlier: Dec 2019 %.2f, Nov 2026 %.2f" % (lag("2019-12-01"), lag("2026-11-01")))
