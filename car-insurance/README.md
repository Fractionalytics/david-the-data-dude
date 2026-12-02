# Car Insurance: why it rose faster than everything else

US car insurance prices rose 49.7% from 2019 to October 2026. Prices overall rose 32.0%. This folder holds the data behind the gap: what didn't cause it (more driving, more crashes), where it sits (coverage for your own car, not liability), and what insurers earned along the way.

This folder is the behind-the-scenes companion to David the Data Dude's [Instagram Reel](https://www.instagram.com/reel/DgdvJm8SAf6/).

<p align="center">
  <a href="https://www.instagram.com/reel/DgdvJm8SAf6/"><img src="cover.jpg" alt="Car Insurance Reel cover" width="300"></a>
  <br>
  <b>▶ <a href="https://www.instagram.com/reel/DgdvJm8SAf6/">Watch the Reel on Instagram</a></b>
</p>

## The result

**The gap.** BLS's price index for car insurance was 49.7% above its 2019 average in October 2026; the index for all items was 32.0% above. In dollars, regulators' average premium per insured car went from $1,075 (2019) to $1,432 (2024, the last year published). Had it tracked inflation it would be up $244. It is up $357, so $113 is above inflation.

**It wasn't driving or crashing.**

| | Change |
|---|---|
| Miles driven, January–August 2019 → January–August 2026 | +2.4% |
| Police-reported crashes, 2019 → 2024 (6.76M → 6.18M) | −8.5% |
| Property-damage-only crashes | −7.1% |
| Injury crashes | −12.5% |

**It's mostly coverage for your own car.** Share of the $113 above inflation, 2019 → 2024:

| Coverage | What it pays for | Share |
|---|---|---|
| Liability | Harm you cause to other people and their cars | about 10% |
| Collision | Your car, when it hits something or is hit | 38% |
| Comprehensive | Your car, when something other than a crash happens to it (theft, hail, flood, fire, glass) | 51% |

**Theft and hail.**
- Theft claims on Hyundai and Kia models: 1.0 per 1,000 insured vehicles in the first half of 2020, 11.7 in the second half of 2023. Other makes: 1.2 → 2.1 (2022) → 1.6 (first half of 2023).
- An immobilizer was standard on 26% of 2015 Hyundai and Kia models, against 96% for other makers.
- Hail claims on homes and cars: 1.21 million in 2023. The most in 2019–2022 was 0.78 million. For 2024 only the homes count is published (0.75 million, against 0.82 million in 2023).

**Repairs.**
- Car parts prices rose 29.7% from 2019 to October 2026, a little less than prices overall.
- Repairs that include a sensor calibration: 2.6% of repair estimates in late 2019, 28.3% in late 2025.

**Used cars.** Used-car prices rose 47.3% from 2019 to 2022 (annual averages) and are 29% above 2019 in 2026 (January–October). When a car is written off, the insurer pays what it was worth.

**Profit.** Underwriting profit on own-car coverage (collision and comprehensive), as a share of premium:

| 2019 | 2020 | 2021 | 2022 | 2023 | 2024 |
|---|---|---|---|---|---|
| 5.9% | 11.1% | −3.6% | −12.9% | −3.4% | 12.6% |

For all car insurance, as a share of premium:

| | Underwriting | With investment income, after tax |
|---|---|---|
| Typical year (2015–2024 average) | −1.8% | +1.9% |
| 2024 | 4.3% | 8.0% |
| 2025 (an estimate, see below) | about 8.1% | not published |

**One state's example.** North Carolina's insurers asked for a 28.4% increase in 2023. The settlement was 4.5% in 2023 and 4.5% in 2024. Rules vary by state: 12 states require a regulator's approval before a new car insurance rate is used (AL, CA, HI, ME, NJ, NY, NC, ND, PA, TN, WA, WV), and 4 more require it with an exception for competitive markets (IA, MD, MA, SC). That count is our reading of NAIC's chart, state by state, not a published total.

**Now.** The car insurance index peaked in February 2026 and was 4.8% lower by October.

## Definitions

- **Car insurance price:** BLS CPI-U, motor vehicle insurance (CUUR0000SETE), not seasonally adjusted, against all items (CUUR0000SA0). Each is compared with its 2019 average.
- **Per insured car:** NAIC's average expenditure, premiums divided by insured car-years, for private passenger cars. It can move when people change coverage or deductibles, which is why it rose less than the price index (33% against 47.6%, 2019 → 2024).
- **Above inflation:** each 2019 amount is grown by the all-items CPI (22.7%, 2019 → 2024 annual averages); what is left of the 2024 amount is "above inflation."
- **Comparisons start from 2019.** 2020 is the pandemic year, when claims were unusually low.
- **Underwriting profit:** premiums less claims and the cost of running the business, before investment income (NAIC Report on Profitability by Line by State, countrywide, direct).
- **Theft claims per 1,000:** HLDI's claim frequency per 1,000 insured vehicle years, 2003–23 model years, by half-year.
- **Miles driven:** FHWA Traffic Volume Trends monthly totals, January to August of each year, so 2026 (published through August) compares like with like.

## Limits

- The dollar breakdown ends in 2024, the last year NAIC has published.
- The 2025 profit figure is from Triple-I's table, not NAIC's audited report.
- The collision and comprehensive split of the above-inflation dollars uses premiums, which NAIC reports by coverage. NAIC reports claims and profit for the two together.
- The theft chart shows Hyundai and Kia against every other make. Theft is a small part of comprehensive claims overall.
- Three figures behind the Reel were read by a research agent and not re-read: national theft counts, 2019 labor hours per repair, and the chip-shortage production numbers.

## Files

- `data/`: the BLS price series (`cpi_monthly.csv`, `cpi_cost_drivers_monthly.csv`, with the API responses in `data/raw/bls/`), FHWA's monthly miles (`data/raw/fred/`), and our tables built from NAIC's reports: dollars per insured car by year and coverage (`per_car_dollars.csv`), the split of the rise (`breakdown_2019_2024.csv`) and profit on several bases (`cumulative_margin.csv`).
- `scripts/`: how each table was built. `build_per_car.py`, `naic_freq_sev.py` and `cost_drivers.py` read NAIC and Triple-I files that aren't republished here; the links are under Sources. `export_chart_data.py` writes the chart series. `requirements.txt` lists the Python packages (plus PyMuPDF for the PDF readers).
- `docs/data-challenges.md`: what got in the way, from two official prices that disagree to 0.82 million hail claims that turned out to be houses.
- `video/`: the Remotion source for the Reel's charts. It imports layout from a shared kit that isn't published here, and its preview compositions expect speaker frames that aren't included.

## Sources

- **BLS:** CPI series [CUUR0000SETE](https://data.bls.gov/timeseries/CUUR0000SETE?years_option=all_years) (motor vehicle insurance), [CUUR0000SA0](https://data.bls.gov/timeseries/CUUR0000SA0?years_option=all_years) (all items), CUUR0000SETC (parts and equipment), [CUUR0000SETA02](https://data.bls.gov/timeseries/CUUR0000SETA02?years_option=all_years) (used cars and trucks).
- **FHWA:** Traffic Volume Trends, vehicle miles traveled, read from FRED series TRFVOLUSM227NFWA.
- **NHTSA:** [DOT HS 813 762](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813762) and [DOT HS 813 791](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813791), police-reported crashes.
- **NAIC:** [Report on Profitability by Line by State](https://content.naic.org/sites/default/files/publication-pbl-pb-profitability-line-state.pdf), the Auto Insurance Database Report and its [average premium supplement](https://content.naic.org/sites/default/files/2024-adb-average-premium-supplement.pdf), and [model law chart PA-10](https://content.naic.org/sites/default/files/model-law-chart-pa-10-rate-filing-methods-for-property-casualty-insurance-workers-comp-title.pdf) (rate filing methods by state).
- **IIHS-HLDI:** ["Anti-theft software tamps down viral theft trend targeting Hyundai, Kia vehicles"](https://www.iihs.org/news/detail/anti-theft-software-tamps-down-viral-theft-trend-targeting-hyundai-kia-vehicles) (August 7, 2024), and HLDI Bulletin 40-25 (immobilizers).
- **Verisk:** ClaimSearch Trends year-end reports, 2023 and 2024 (hail claims).
- **CCC Intelligent Solutions:** [Crash Course 2026](https://cccis.com/reports/crash-course-2026); Repairer Driven News, July 2, 2020, for the late-2019 calibration share.
- **Federal Reserve FEDS Notes:** [June 24, 2022](https://www.federalreserve.gov/econres/notes/feds-notes/bottlenecks-shortages-and-soaring-prices-in-the-us-economy-20220624.htm) and [September 28, 2026](https://www.federalreserve.gov/econres/notes/feds-notes/when-the-chips-went-down-motor-vehicle-production-and-the-2021-2022-semiconductor-shortages-20260928.html) (chip shortage).
- **North Carolina Department of Insurance:** [release of August 8, 2023](https://www.ncdoi.gov/news/press-releases/2023/08/08/commissioner-causey-negotiates-settlement-automobile-insurance-rates).
- **Triple-I:** [Facts + Statistics: Auto insurance](https://www.iii.org/fact-statistic/facts-statistics-auto-insurance) (2025 estimate).

## License

MIT, like the rest of this repo. BLS, FHWA and NHTSA data are U.S. government works. NAIC's, IIHS-HLDI's, Verisk's, CCC's and Triple-I's reports belong to their publishers and aren't republished; only our tables built from them and the figures quoted above are here.
