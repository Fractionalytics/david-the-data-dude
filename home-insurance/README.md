# Home Insurance: how Florida kept premiums down, and who pays now

From 2018 to 2024, the average homeowners premium in Florida rose 89% and in Louisiana 79%, while prices in general rose 25%. This folder holds the data behind the Reel's story: the choice Florida made after Hurricane Andrew, the small insurers that took over, the reinsurance they depend on, and who pays when it breaks.

This folder is the behind-the-scenes companion to David the Data Dude's [Instagram Reel](REEL-LINK-TBD).

<p align="center">
  <a href="REEL-LINK-TBD"><img src="cover.jpg" alt="Home Insurance Reel cover" width="300"></a>
  <br>
  <b>▶ <a href="REEL-LINK-TBD">Watch the Reel on Instagram</a></b>
</p>

## What the numbers measure

- **Premium:** the average yearly homeowners premium paid through mortgage escrow, for owner-occupied homes with a mortgage, in dollars of each year (before inflation). From Keys and Mulder's state file (NBER working paper 32579). Homes without a mortgage, or paying their insurer directly, aren't in it. 2024 is the last year.
- **Prices in general:** the Consumer Price Index for all urban consumers (CPI-U, US city average), annual averages.
- **Florida-based insurer:** an insurer domiciled in Florida. **National insurer:** one that writes in many states, including its Florida-only subsidiaries (for example State Farm Florida).
- **Citizens:** Citizens Property Insurance Corporation, the state-created insurer of last resort. Counts are policies in force, all lines (homes and commercial).
- **Reinsurance:** insurance that insurers buy for themselves. The bill is what Florida insurers paid for it in a year.

## The result

**Premiums.** Florida's average premium went from $2,351 (2018) to $4,448 (2024), up 89%. Louisiana's went from $2,153 to $3,863, up 79%. CPI-U rose 25% (251.107 to 313.689).

**After Andrew.** Hurricane Andrew hit Homestead as a category 5 on August 24, 1992. Florida homeowners insurers' 1992 losses were 1,010% of that year's premiums, more than the previous 10 years of premiums combined (FSU, 2022).

**Who insures Florida.** National insurers held 94% of Florida's property insurance in 1992. By September 30, 2024, national insurers and their Florida-only subsidiaries held 28%, Florida-based insurers 58% and Citizens 14%. The measure differs by year (see the table), so the line between the years is illustrative.

| Year | National, incl. Florida-only subsidiaries | Florida-based | Measure |
|---|---|---|---|
| 1992 | 94% | 6% | Property insurance, measure not stated |
| 2007 | 43% | 39% | Multi-peril homeowners, measure not stated |
| 2011 | 32% | 45% | Residential, December 31, measure not stated |
| 2024 | 28% | 58% | Admitted residential market, insured value with wind, September 30 |

The table file also has a 2026 row (share of premium in force, from the state's quarterly data), which the Reel doesn't use.

**Reinsurance.** Florida insurers' reinsurance bill roughly tripled from 2019 to 2022: the state's yearly changes were +54%, +28% and +52% (1.54 × 1.28 × 1.52 = 3.0). It was $3.1 billion in 2020 and $8.8 billion in 2025 (AM Best, for the Sun Sentinel). As a share of Florida residential premium, it went from 28% (2019) to 58% (2022).

**Failures.** Seven Florida-based home insurers were liquidated in 2021–22: American Capital, Gulfstream, St. Johns, Avatar, Southern Fidelity, Weston and FedNat. The state's 2021 stress test had found "only two insurers" projected to fall below the minimum surplus requirement (OIR, July 2022). Company-by-company results aren't published.

**Citizens.** Policies in force went from 442,203 (end of 2019) to a peak of 1,407,805 (September 30, 2023), then down to 293,465 (June 5, 2026) as policies moved to private insurers.

**Affiliates.** Across 53 insurers in 2017–2019, the insurers reported $432 million of losses while their affiliated companies earned $1.3 billion of net income (Sun Sentinel analysis of the state's consultant report).

**Spreading.** Louisiana: 11 home insurers went insolvent from July 2021 to September 2022 (Louisiana Legislative Auditor). California: a $1 billion assessment on insurers to cover the FAIR Plan, approved February 11, 2025 (California Department of Insurance).

## What's here

- `data/reel_chart_data.csv`: every number the Reel's charts draw, one row per point, with what it measures, its unit and its source. Card 7's ten years of premiums are an illustration, not data, and say so.
- `data/florida_market_share_history.csv`: who insures Florida, by year, with each year's measure and source.
- `data/citizens_policies_history.csv`: Citizens' policies in force, with the source of each count.
- `scripts/`: `export_chart_data.py` (writes the chart table from the Reel's own data file) and `market_share_and_citizens.py`. `requirements.txt` lists the Python packages.
- `docs/data-challenges.md`: what went wrong with the data along the way.
- `video/`: the Remotion source for the chart cards (React and TypeScript). `video/src/data.ts` holds every charted number with a comment on its source.

The Keys and Mulder files aren't included: they belong to the authors. Only our yearly state averages, as an index, are in the chart table.

## Sources

- Premiums: Benjamin Keys and Philip Mulder, "Property Insurance and Disaster Risk: New Evidence from Mortgage Escrow Data", NBER working paper 32579.
- Prices: BLS, CPI-U, series CUUR0000SA0.
- Andrew: Florida State University, Hurricane Andrew 30th-anniversary report (2022); Insurance Information Institute (2012) for the 1992 market share.
- Market share: Florida Office of Insurance Regulation via Insurance Journal (2007); FORC Journal, summer 2025 (2011 and 2024).
- Reinsurance: Florida Office of Insurance Regulation (yearly cost changes); AM Best for the South Florida Sun Sentinel (2020 and 2025 totals); NAIC homeowners report (Florida residential premium).
- Stress test: [Florida OIR Property Insurance Stability Report, July 2022](https://floir.gov/docs-sf/default-source/property-and-casualty/stability-unit-reports/july-2022-isu-report.pdf), page 15.
- Failures: Florida Department of Financial Services receiverships; Milliman.
- Citizens: [citizensfla.com policies-in-force pages](https://www.citizensfla.com/-/20230930-policies-in-force); [Florida OIR Stability Report, July 2026](https://floir.gov/docs-sf/default-source/property-and-casualty/stability-unit-reports/july-2026-isu-report.pdf), page 29.
- Who pays a big storm: Florida Hurricane Catastrophe Fund, [2025 annual report](https://fhcf.sbafla.com/media/nmmi1mip/2025-sba-catf-annual-report-final.pdf) and PML report (February 2026).
- Affiliates: South Florida Sun Sentinel and Orlando Sentinel, "Uncovered" series (2026).
- Louisiana: Louisiana Legislative Auditor, October 2022. California: Department of Insurance release 015-2025.

## License

Code, docs and charts are under the repo's [MIT License](../LICENSE). Keys and Mulder's data belongs to its authors and isn't republished; BLS data is a U.S. government work; the reports and articles cited belong to their publishers and are quoted, not republished.
