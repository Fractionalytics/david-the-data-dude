# Prices Outpacing Inflation: beef

US beef prices were 68% above their 2019 average in October 2026. Prices overall were 32% above. People are eating about as much beef as before, so this folder holds the data on the supply side: a shrinking cattle herd, a drought, a three-year wait for more cattle, and a closed border.

This folder is the behind-the-scenes companion to David the Data Dude's [Instagram Reel](https://www.instagram.com/reel/Dg0na-Jy02H/).

<p align="center">
  <a href="https://www.instagram.com/reel/Dg0na-Jy02H/"><img src="cover.jpg" alt="Beef Reel cover" width="300"></a>
</p>

Beef is the first of three price stories in this project. Cigarettes and margarine are still to come.

## The result

**The gap.** BLS price indexes, October 2026 against the 2019 average:

| | Change |
|---|---|
| Beef and veal | +68% |
| Chicken | +33% |
| All items | +32% |
| Pork | +29% |

**People didn't eat more.** Beef per person (retail weight, USDA): 57.8 lb in 2019, 59.2 lb in 2025. It stayed between 57.7 and 59.2 lb in every year between.

**The herd shrank.** Beef cows on January 1 (USDA): 31.6 million in 2019, 27.6 million in 2026. Counting all cattle and calves, beef and dairy: 94.7 million to 86.2 million.

**Drought and hay.** Share of the six Plains cattle states (Texas, Oklahoma, Kansas, Nebraska, South Dakota, Montana) in severe drought or worse, averaged over each year:

| 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|
| 1.5% | 9.3% | 23.8% | 50.3% | 32.6% | 14.2% | 14.5% | 30.7% |

BLS's producer price index for hay peaked 55% above its 2019 average in mid-2022 (3-month average). In October 2026 it was 26% above.

**The short-term dip.** When ranchers send more cows to slaughter, there is more beef for a while. The beef price index fell 5% from November 2021 to December 2022.

**The wait.** Time from keeping a female to more meat, added up from USDA's sector pages:

| Animal | Time |
|---|---|
| Cattle | about 3 years |
| Hogs | about 10 months |
| Chickens | under 2 months |

The hog and chicken figures are sums of USDA's published stages. USDA does not publish "3 years" for cattle as one number; it gives 9 to 21 months from birth to slaughter, and the rest (a heifer growing up, and her pregnancy) is general knowledge.

**Mexico.** Mexico sent an average of 1.19 million cattle a year from 2020 to 2024. USDA suspended imports on May 11, 2025 after New World screwworm was found in southern Mexico, and closed the border again on July 9, 2025 days after starting to reopen it. In 2025 Mexico sent 229,055 head, 82% fewer than in 2024.

**The cycle.** USDA describes a cattle cycle of 8 to 12 years. In the January 1 counts of all cattle and calves since 1980, the herd peaked in 1982, 1996, 2007 and 2019 and bottomed in 1990, 2004 and 2014. The American Farm Bureau Federation wrote in February 2026: "Cattle inventory will likely not expand until at least 2028." The dotted line to 2028 in the Reel is a drawing, not a forecast.

## Definitions

- **Price changes** compare a month's index with the average of the twelve months of 2019. All are BLS consumer price indexes for the US city average, not seasonally adjusted: beef and veal (CUUR0000SEFC), pork (CUUR0000SEFD), chicken (CUUR0000SEFF01), all items (CUUR0000SA0). Measured from December 2019 instead, beef is up 64.3% and all items 31.3%.
- **Beef per person** is USDA's "disappearance": production plus imports minus exports, divided by population. It measures how much beef was available, not how much people wanted.
- **The herd** is beef cows (cows that have calved, kept for beef) on January 1. Calves, steers, bulls and dairy cattle are left out.
- **Severe drought** is the US Drought Monitor's categories D2 to D4, as a share of the six states' combined area, averaged over the year's weekly maps. 2026 runs to the latest week saved.
- **Hay** is the producer price index for hay and hayseeds (WPU0181). It is an index, not dollars per ton.
- **Farms.** About 622,000 farms had beef cows in the 2022 Census of Agriculture, with an average herd of about 47 (USDA).

## What's here

- `data/`: our tables. `beef_long_run.csv` (BLS monthly prices), `beef_annual.csv` (one row per year: herd, slaughter, beef per person, price, drought), `hay_prices.csv`, `mexico_cattle_imports.csv` and `usda-cattle-trade/cattle-monthly.csv` (USDA's monthly imports by country).
- `scripts/`: the code that built them. The BLS scripts need a free BLS API key in `BLS_API_KEY`. `beef_annual.py` reads USDA and Drought Monitor downloads that are not copied here; get them from the sources below.
- `docs/data-challenges.md`: what went wrong with the data along the way, for all three price stories.
- `video/`: the Remotion source for the Reel's charts.

## Sources

- Bureau of Labor Statistics: Consumer Price Index and Producer Price Index, through the BLS public API.
- USDA Economic Research Service: Livestock and Meat Domestic Data; Livestock and Meat International Trade Data; "Cattle & Beef: Sector at a Glance" and the hog and poultry sector pages; "Livestock production cycles affect long-term price outlook for cattle, hogs, and chickens" (Amber Waves, March 2025).
- USDA National Agricultural Statistics Service: Cattle report and Livestock Historical Track Records.
- USDA press releases of May 11 and July 9, 2025, on the border closures.
- US Drought Monitor (National Drought Mitigation Center, USDA and NOAA).
- American Farm Bureau Federation, Bernt Nelson, "Smaller Cattle Herd Creates Market Volatility," February 10, 2026.

## License

Code, docs and charts are under the repo's MIT License. The BLS and USDA data are US government works. The US Drought Monitor is produced by the National Drought Mitigation Center at the University of Nebraska-Lincoln, USDA and NOAA. The Farm Bureau's sentence is quoted, not republished.
