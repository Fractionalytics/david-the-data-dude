"""Exploratory charts for the lab-count card and the pseudoephedrine-to-P2P cards.

Inputs (all hand-typed from printed labels, see data/transcribed/README.md):
  ndta2020_labs_and_border.csv                  lab incidents 2000-2019, border kg 2013-2019
  stride_quarterly_2006_2009.csv                price per pure gram and purity, DEA purchases
  ndta2019_purchases_quarterly_2013_2017.csv    same measures, later DEA figure
  ndta_profiling_purity_potency_2012_2019.csv   purity and potency of seized samples

Outputs in docs/charts/:
  explore-09-labs-only.png             lab incidents alone
  explore-10-labs-plus-border.png      the same line with border kilograms added
  explore-11-price-and-purity.png      price per pure gram and purity, 2006-2017
  explore-12-purity-vs-potency.png     purity and potency, 2012-2019

Run from projects/breaking-bad:  python scripts/chart_shift_visuals.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
T = ROOT / "data/transcribed"
OUT = ROOT / "docs/charts"


def labs(with_border: bool) -> None:
    d = pd.read_csv(T / "ndta2020_labs_and_border.csv")
    fig, ax = plt.subplots(figsize=(8, 4.5))
    ax.plot(d.year, d.lab_incidents, "o-", color="tab:red")
    ax.axvline(2006, color="0.5", ls="--", lw=1)
    ax.text(2006.15, 22500, "US law takes effect (2006)", fontsize=8, color="0.3")
    ax.axvline(2009, color="0.5", ls=":", lw=1)
    ax.text(2009.15, 19500, "Mexico's ban (2009)", fontsize=8, color="0.3")
    for y in (2004, 2007, 2010, 2019):
        v = int(d.loc[d.year == y, "lab_incidents"].iloc[0])
        ax.annotate(f"{v:,}", (y, v), textcoords="offset points", xytext=(0, 7),
                    ha="center", fontsize=8)
    ax.set_ylabel("meth lab incidents in the US", color="tab:red")
    ax.set_ylim(0, 26000)
    ax.set_xticks(range(2000, 2020, 2))
    title = "Meth lab incidents in the US, 2000-2019"
    name = "explore-09-labs-only.png"
    if with_border:
        b = d.dropna(subset=["swb_meth_seized_kg"])
        a2 = ax.twinx()
        a2.plot(b.year, b.swb_meth_seized_kg / 1000, "s-", color="0.25")
        a2.set_ylabel("meth seized at the southwest border (thousand kg)", color="0.25")
        a2.set_ylim(0, 75)
        a2.annotate("10,969 kg", (2013, 10.969), textcoords="offset points",
                    xytext=(-4, -14), ha="center", fontsize=8)
        a2.annotate("68,355 kg", (2019, 68.355), textcoords="offset points",
                    xytext=(-28, 0), ha="center", fontsize=8)
        title = "Labs in the US down, meth at the border up"
        name = "explore-10-labs-plus-border.png"
    ax.set_title(title + "\nDEA 2020 National Drug Threat Assessment, Figures 14 and 16"
                 if with_border else title + "\nDEA 2020 National Drug Threat Assessment, Figure 14",
                 fontsize=10)
    fig.tight_layout()
    fig.savefig(OUT / name, dpi=150)
    plt.close(fig)


def price_purity() -> None:
    a = pd.read_csv(T / "stride_quarterly_2006_2009.csv")
    a["t"] = a.quarter.str[:4].astype(int) + (a.quarter.str[5].astype(int) - 1) / 4
    b = pd.read_csv(T / "ndta2019_purchases_quarterly_2013_2017.csv")
    b["t"] = b.year + (b.quarter - 1) / 4
    fig, (p1, p2) = plt.subplots(2, 1, figsize=(8, 6.5), sharex=True)
    p1.plot(a.t, a.price_per_pure_gram, "o-", color="tab:green")
    p1.plot(b.t, b.price_per_pure_gram_usd, "o-", color="tab:green")
    p1.plot([2010.67], [105.49], "o", color="tab:green", mfc="white")
    p1.set_ylabel("price per pure gram ($)")
    p1.set_ylim(0, 300)
    p2.plot(a.t, a.purity_mean, "o-", color="tab:purple")
    p2.plot(b.t, b.purity_pct, "o-", color="tab:purple")
    p2.plot([2010.67], [83], "o", color="tab:purple", mfc="white")
    p2.set_ylabel("average purity (%)")
    p2.set_ylim(0, 100)
    for ax in (p1, p2):
        ax.axvspan(2009.75, 2013, color="0.9", zorder=0)
    p1.text(2011.4, 250, "no quarterly figures in our files\n(one reading, Sept 2010)",
            ha="center", fontsize=8, color="0.3")
    p1.set_title("DEA meth purchases: price per pure gram and purity\n"
                 "2006-2009: 2010 threat assessment, Figure 10. Sept 2010: Maxwell & Brecht 2011.\n"
                 "2013-2017: 2019 threat assessment, Figure 36", fontsize=9)
    fig.tight_layout()
    fig.savefig(OUT / "explore-11-price-and-purity.png", dpi=150)
    plt.close(fig)


def purity_potency() -> None:
    d = pd.read_csv(T / "ndta_profiling_purity_potency_2012_2019.csv")
    t = d.year + (d.half - 1) / 2
    fig, ax = plt.subplots(figsize=(8, 4.5))
    ax.plot(t, d.purity_pct, "o-", color="tab:purple", label="purity: share of the sample that is meth")
    ax.plot(t, d.potency_pct, "o-", color="tab:orange",
            label="potency: share that is the strong form (d-meth)")
    ax.set_ylim(80, 100)
    ax.set_ylabel("%")
    ax.legend(loc="lower right", fontsize=8)
    ax.set_title("Seized meth, DEA profiling program, half-years 2012-2019\n"
                 "2019 and 2020 threat assessments, Figures 37 and 12. Axis starts at 80%",
                 fontsize=10)
    fig.tight_layout()
    fig.savefig(OUT / "explore-12-purity-vs-potency.png", dpi=150)
    plt.close(fig)


def no_gap_versions() -> None:
    """Two workarounds for the 2009-2012 hole in explore-11 (mock-ups)."""
    a = pd.read_csv(T / "stride_quarterly_2006_2009.csv")
    a["t"] = a.quarter.str[:4].astype(int) + (a.quarter.str[5].astype(int) - 1) / 4
    b = pd.read_csv(T / "ndta2019_purchases_quarterly_2013_2017.csv")
    b["t"] = b.year + (b.quarter - 1) / 4

    # A: broken time axis, the gap squeezed to a break mark
    fig, ax = plt.subplots(2, 2, figsize=(8, 6), sharey="row",
                           gridspec_kw={"wspace": 0.06, "width_ratios": [15, 20]})
    for col, (d, pc, uc) in enumerate([(a, "price_per_pure_gram", "purity_mean"),
                                       (b, "price_per_pure_gram_usd", "purity_pct")]):
        ax[0, col].plot(d.t, d[pc], "o-", color="tab:green")
        ax[1, col].plot(d.t, d[uc], "o-", color="tab:purple")
        ax[0, col].set_xticklabels([])
    ax[0, 0].set_ylim(0, 300)
    ax[1, 0].set_ylim(0, 100)
    ax[0, 0].set_ylabel("price per pure gram ($)")
    ax[1, 0].set_ylabel("average purity (%)")
    for r in (0, 1):
        ax[r, 0].spines["right"].set_visible(False)
        ax[r, 1].spines["left"].set_visible(False)
        ax[r, 1].tick_params(left=False)
        ax[r, 0].text(1.03, 0.5, "//", transform=ax[r, 0].transAxes, ha="center",
                      va="center", fontsize=14, color="0.4")
    fig.suptitle("Version A: the missing years squeezed to a break\n"
                 "DEA meth purchases, 2006-2009 and 2013-2017", fontsize=10)
    fig.savefig(OUT / "explore-13-price-purity-broken-axis.png", dpi=150, bbox_inches="tight")
    plt.close(fig)

    # B: then and now, no time axis
    fig, (p1, p2) = plt.subplots(1, 2, figsize=(8, 4.5))
    labels = ["Jul-Sep\n2007", "Oct-Dec\n2017"]
    p1.bar(labels, [264.94, 56], color="tab:green")
    p1.set_title("price per pure gram", fontsize=10)
    for i, v in enumerate(["$265", "$56"]):
        p1.text(i, [264.94, 56][i] + 5, v, ha="center")
    p2.bar(labels, [38.8, 93.0], color="tab:purple")
    p2.set_title("average purity", fontsize=10)
    p2.set_ylim(0, 100)
    for i, v in enumerate(["39%", "93%"]):
        p2.text(i, [38.8, 93.0][i] + 2, v, ha="center")
    fig.suptitle("Version B: then and now. DEA meth purchases", fontsize=10)
    fig.tight_layout()
    fig.savefig(OUT / "explore-14-price-purity-then-now.png", dpi=150)
    plt.close(fig)


if __name__ == "__main__":
    no_gap_versions()
    labs(False)
    labs(True)
    price_purity()
    purity_potency()
