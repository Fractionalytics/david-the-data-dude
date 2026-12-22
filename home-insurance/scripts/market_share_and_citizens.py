"""Exploratory charts for Script v6 Cards 11-12 (who insures Florida) and Card 38 (Citizens' policy count).

Market share: five years from four sources whose measures differ (see the `measure` column).
"National" includes national insurers' Florida-only subsidiaries ("pups", e.g. State Farm Florida, Castle Key).
  1992  III 2012 p.4: 94% national, 6% Florida-based, of Florida's property insurance.
  2007  OIR via Insurance Journal (2009-01-25): multi-peril homeowners; domestic 39, out-of-state 24,
        State Farm Florida 19, Citizens 18. National = 24 + 19.
  2011  FORC Journal (Summer 2025), from OIR QUASR, Dec 31: Citizens 23, Florida-based 45, pups 14,
        "other insurers (such as non-domestic national insurers)" the balance (18). National = 14 + 18.
  2024  FORC, Sept 30, admitted market by total insured value with wind: Citizens 14, pups 15,
        Florida-based 58, national writers 13. National = 15 + 13.
  2026  OIR QUASR Q3 2026 by company (data/florida_market_by_insurer_type.csv), share of premium in force.

Citizens: year-end policies in force (all lines) from citizensfla.com/-/YYYY1231-policies-in-force, 2016-2025;
peak 1,407,805 on 2023-09-30 (Citizens); earlier points from secondary sources, drawn hollow:
  2007-11 about 1.3 million (Insurance Journal 2009-01-25); 2011-12-31 1,472,391 (Weinkle Substack, from Citizens);
  2012-10 about 1.48 million (Insurance Journal 2014-02-11); 2026-06-05 293,465 (OIR stability report July 2026, p.29).
"""
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "charts" / "exploratory"

share = pd.DataFrame([
    (1992, 94, 6, None, "property insurance, measure not stated", "III 2012"),
    (2007, 43, 39, 18, "multi-peril homeowners, measure not stated", "OIR via Insurance Journal 2009"),
    (2011, 32, 45, 23, "residential, measure not stated (OIR QUASR)", "FORC Journal 2025"),
    (2024, 28, 58, 14, "admitted residential, insured value with wind", "FORC Journal 2025"),
    (2026, 23.2, 74.1, 2.7, "personal residential premium in force", "OIR QUASR Q3 2026"),
], columns=["year", "national_incl_pups", "florida_based", "citizens", "measure", "source"])
share.to_csv(ROOT / "data" / "florida_market_share_history.csv", index=False)

cit = pd.DataFrame([
    ("2007-11-30", 1_300_000, "secondary", "Insurance Journal 2009-01-25 ('1.3 million in November 2007')"),
    ("2011-12-31", 1_472_391, "secondary", "Weinkle Substack 'A Very Good Number'"),
    ("2012-10-31", 1_480_000, "secondary", "Insurance Journal 2014-02-11 ('nearly 1.48 million in October 2012')"),
    *[(f"{y}-12-31", n, "citizens", f"https://www.citizensfla.com/-/{y}1231{'_' if y == 2016 else '-'}policies-in-force")
      for y, n in [(2016, 455_843), (2017, 440_406), (2018, 427_397), (2019, 442_203), (2020, 542_739),
                   (2021, 759_305), (2022, 1_145_811), (2023, 1_228_718), (2024, 936_182), (2025, 395_337)]],
    ("2023-09-30", 1_407_805, "citizens", "https://www.citizensfla.com/-/20230930-policies-in-force"),
    ("2026-06-05", 293_465, "oir", "OIR Property Insurance Stability Report July 2026, p.29"),
], columns=["date", "policies", "kind", "source"])
cit["date"] = pd.to_datetime(cit.date)
cit = cit.sort_values("date")
cit.to_csv(ROOT / "data" / "citizens_policies_history.csv", index=False)

# Cards 11-12: 1992-2024 only (David, 2026-12-21: the 2026 change of measure raises more questions than it answers)
plot = share[share.year <= 2024]
fig, ax = plt.subplots(figsize=(9, 5.5))
for col, label, color in [("national_incl_pups", "National insurers", "#1b9e77"),
                          ("florida_based", "Florida-based insurers", "#d95f02"),
                          ("citizens", "Citizens (state)", "#7570b3")]:
    d = plot.dropna(subset=[col])
    ax.plot(d.year, d[col], marker="o", color=color, lw=2.5)
    ax.annotate(f"{label} {d[col].iloc[-1]:.0f}%", (d.year.iloc[-1], d[col].iloc[-1]),
                xytext=(6, 0), textcoords="offset points", va="center", color=color, fontsize=10)
ax.set_xlim(1990, 2032)
ax.set_ylim(0, 100)
ax.set_ylabel("Share of Florida's home insurance market (%)")
ax.set_title("Who insures Florida homes: 1992, 2007, 2011, 2024", loc="left")
ax.text(0, -0.13, "Measures differ by year (insured value in 2024, otherwise not stated); national includes Florida-only "
        "subsidiaries.\nSources: III 2012; OIR via Insurance Journal 2009; FORC Journal 2025.",
        transform=ax.transAxes, fontsize=8, color="grey", va="top")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "florida_market_share_history.png", dpi=150)

# Card 38
fig, ax = plt.subplots(figsize=(9, 5.5))
solid = cit[cit.kind != "secondary"]
ax.plot(solid.date, solid.policies / 1e6, color="#7570b3", lw=2.5, marker="o")
sec = cit[cit.kind == "secondary"]
ax.plot(sec.date, sec.policies / 1e6, ls="none", marker="o", mfc="white", mec="#7570b3", ms=8)
pk = cit[cit.date == "2023-09-30"].iloc[0]
ax.annotate("1.41M, Sept 2023", (pk.date, pk.policies / 1e6), xytext=(-90, 8), textcoords="offset points")
ax.annotate("about 1.47M, 2011-12\n(news reports)", (sec.date.iloc[1], 1.472), xytext=(10, -40),
            textcoords="offset points", fontsize=9)
ax.set_ylim(0, 1.7)
ax.set_ylabel("Citizens policies in force (millions, all lines)")
ax.set_title("Citizens, Florida's state insurer: policies in force", loc="left")
ax.text(0, -0.1, "Solid: Citizens' year-end counts 2016-2025, peak Sept 30 2023, OIR June 2026. "
        "Hollow: news reports (2007-2012). 2013-15 not found.", transform=ax.transAxes, fontsize=8,
        color="grey", va="top")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "citizens_policies_history.png", dpi=150)
print(share.to_string(), cit.to_string(), sep="\n")
