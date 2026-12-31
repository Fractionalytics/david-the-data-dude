# Coffee: why it's up 54% since 2019, and why tariffs aren't the main reason

From December 2019 to November 2026, coffee on the shelf rose 54% while prices overall rose 31%. This folder holds the data behind the Reel: what each link in the chain charges, what the tariff really added, and why the beans themselves got so expensive.

This folder is the behind-the-scenes companion to David the Data Dude's [Instagram Reel](https://www.instagram.com/reel/DhmLsQzN4fP/).

<p align="center">
  <a href="https://www.instagram.com/reel/DhmLsQzN4fP/"><img src="cover.jpg" alt="Coffee Reel cover" width="300"></a>
  <br>
  <b>▶ <a href="https://www.instagram.com/reel/DhmLsQzN4fP/">Watch the Reel on Instagram</a></b>
</p>

## What the numbers measure

All price changes run from December 2019 to November 2026, for the US, not seasonally adjusted and not adjusted for inflation.

- **Shelf:** the Consumer Price Index for coffee, US city average. It covers coffee bought to make at home, in all its forms, not one brand or size.
- **Inflation:** the Consumer Price Index for all items.
- **Factory:** the Producer Price Index for coffee, meaning what US roasters charge the businesses that buy from them.
- **Beans:** the world price of "other mild" arabica, from the IMF. It is a benchmark for unroasted beans and doesn't include any US tariff.
- **Tariff:** duty calculated by US Customs on unroasted, non-decaf coffee, divided by the pounds imported that month, then converted to roasted coffee. It takes about 1.19 pounds of unroasted beans to make 1 pound of roasted coffee. Refunds aren't subtracted.
- **Stockpiles:** USDA's world "ending stocks", all the unused coffee left at the end of the crop year, shown as weeks of world consumption. It isn't a reserve that anyone runs.

## The result

**The rise gets bigger closer to the farm.**

| | Change, December 2019 to November 2026 |
|---|---|
| Beans, world price | +105% |
| Factory | +92% |
| Shelf | +54% |
| All prices | +31% |

Percentages alone can mislead here, because beans are only part of what a pound of coffee costs. In dollars, for one pound on the shelf, the beans in it cost about $2.45 more and the shelf price rose about $2.19 (our calculation, using the average bean price three to nine months earlier).

**Tariffs were real, but late and temporary.** They averaged 44 cents a pound from May to November 2025 and peaked at 74 cents in October. Coffee was exempted effective November 13, 2025. The bean price had already reached $4.10 a pound in February 2025, two months before the first coffee tariff.

**Supply shocks came one after another.**

| When | Where | What happened |
|---|---|---|
| 2020–21 | Brazil | Drought and heat, then frosts in July 2021 |
| 2021–22 | Colombia | Too much rain |
| 2023–24 | Vietnam and Indonesia | A dry spell in Vietnam, heavy rain in Indonesia |
| 2024 | Brazil | Drought and heat again |

Brazil grows 40% to 49% of the world's arabica, depending on the year. Its arabica crop fell from 49.7 million bags (2020/21) to 36.4 million (2021/22); part of that is its normal cycle of big and small years.

**The stockpile drained.** World stocks went from 12.0 weeks of consumption in 2020/21 to 6.8 weeks in 2025/26, the lowest in USDA's table, which starts in 1960. USDA forecasts a record crop (191.6 million bags) and 7.4 weeks for 2026/27.

**Prices are slow to come down.** By November 2026 beans were 22% below their November 2025 peak. The shelf price was 5% below its May 2026 peak.

## Limits

- **The tariff's indirect effect isn't separated out.** Bean prices rebounded from $3.17 in July 2025 to $4.10 in November, while Brazil faced a 50% tariff. Tariffs may have pushed up the world price too, so 44 cents may not be their whole effect.
- **Climate change:** studies support that it is making coffee harder to grow. We found no study tying it to the specific droughts, frost and rain above.
- **October 2025 is missing** from the shelf and all-items prices, because of the 2025 lapse in appropriations.
- **The supply-and-demand card is a drawing,** not data.
- **The maps shade whole states,** not just the farmland inside them. Brazil's three (Minas Gerais, São Paulo, Espírito Santo) grow 94% of its arabica. Colombia's seven (Huila, Antioquia, Tolima, Cauca, Caldas, Risaralda, Quindío) grow 71% of its coffee.

## What's here

- `data/coffee_value_chain.csv`: percent change since December 2019, by month, for shelf, all items, factory and beans. `tariff_points` is the tariff as a percentage of the December 2019 bean price; the Reel shows the tariff on its own, in cents per pound.
- `data/coffee_tariffs_monthly.csv`: imports, duty and import cost by month since 2018. Every price in it is in dollars per roasted pound. `benchmark` is the world bean price and `shelf` is BLS's average price for ground coffee, which isn't the measure behind the 54%.
- `data/coffee_stockpiles.csv`: world stocks and consumption in millions of 60-kg bags, and weeks of use, by crop year. The Reel labels each crop year by its second half ('26 is 2025/26).
- `scripts/`: the pipeline. `fetch_*.py` download the data (BLS and Census need free API keys); `coffee_test.py`, `coffee_tariffs.py` and `chart_coffee_build.py` build the tables; `export_video_data.py` writes the numbers and maps the Reel draws. The raw downloads aren't included, and neither is the wider table of food prices that `chart_coffee_build.py` reads the factory series from (BLS series WPU026301).
- `docs/data-challenges.md`: what went wrong with the data along the way.
- `video/`: the Remotion source for the chart cards (React and TypeScript).

## Sources

- **Prices:** BLS Consumer Price Index, coffee (CUUR0000SEFP01) and all items (CUUR0000SA0); BLS Producer Price Index, coffee (WPU026301).
- **Beans:** IMF, other mild arabica, [via FRED](https://fred.stlouisfed.org/series/PCOFFOTMUSDM).
- **Tariffs:** US Census Bureau, monthly imports, HS 0901.11. Roasting factor: International Coffee Organization.
- **Crops and stockpiles:** USDA Foreign Agricultural Service, [data table](https://apps.fas.usda.gov/psdonline/downloads/psd_coffee_csv.zip) and "Coffee: World Markets and Trade", [December 2021](https://apps.fas.usda.gov/psdonline/circulars/2021/12/coffee.pdf), [2022](https://apps.fas.usda.gov/psdonline/circulars/2022/12/coffee.pdf), [2024](https://apps.fas.usda.gov/psdonline/circulars/2024/12/coffee.pdf), [2025](https://apps.fas.usda.gov/psdonline/circulars/2025/12/coffee.pdf) and [2026](https://apps.fas.usda.gov/psdonline/circulars/2026/12/coffee.pdf).
- **Vietnam and Indonesia:** [UN Food and Agriculture Organization, March 2025](https://www.fao.org/newsroom/detail/adverse-climatic-conditions-drive-coffee-prices-to-highest-level-in-years/en).
- **Maps:** [Natural Earth](https://www.naturalearthdata.com/) outlines (public domain). Growing regions: Conab, September 2026 (Brazil); Coffee Growers Federation via StoneX, November 2025 (Colombia).

## License

Code, docs and charts are under the repo's [MIT License](../LICENSE). BLS, Census and USDA data are U.S. government works. The bean price belongs to the IMF; the reports cited belong to their publishers and are quoted, not republished.
