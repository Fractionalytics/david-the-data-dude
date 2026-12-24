# Data challenges: coffee

The inside look: data problems hit while working, with the numbers.

## 1. "Coffee beans are down 40%" depended on which bean price you pick (2026-12-21)
Our notes said coffee beans had fallen about 40% from their record: $4.38 a pound on one day in October 2025 to about $2.65 on one day in December 2026, both futures prices from news reports. The monthly benchmark price for arabica beans says 22%: $4.10 in November 2025 to $3.20 in November 2026. Comparing a one-day record with a one-day low exaggerates the fall, and the two are different prices (a futures contract against beans for delivery). The "beans crashed, your coffee didn't" story shrinks by about half when the monthly benchmark is used.

## 2. The government's coffee price has 41 holes in it (2026-12-21)
BLS's average price for a pound of ground coffee is missing 41 of the 419 months since 1992, mostly in 2007–2009 and 2018–2019, plus October 2025. We filled them by moving the last dollar price with BLS's coffee price index, and re-ran the up-versus-down test without them: the answer held (+$0.57 per $1 against +$0.61).

## 3. A test written in advance still met a case it didn't expect (2026-12-21)
We wrote down how to measure "how much of the rise has the shelf price given back" before looking. The 2014 bean spike broke it: shelf prices were still sliding from the 2011 spike, so there was no rise to give back, and the formula returned −5,287%. We left that episode out and said so, instead of rewriting the rule after seeing the answers.

## 4. Two government coffee prices, +130% and +54%, and we believed the wrong one first (2026-12-21)
BLS's average price of a pound of ground coffee went from $4.05 (December 2019) to $9.33 (November 2026), up 130%. Its coffee price index went up 54% over the same months. We used the average price first and concluded that everything in a pound except the beans had more than doubled in price. BLS itself says average prices are for the level in one month, not for change over time, because the mix of products behind them shifts. On the index the non-bean part fell slightly, and beans explain the whole rise. We caught it only while checking tariffs. It is the same trap as butter and eggs, where we had already written the warning down.

## 5. The import data had no weights until we asked for finer detail (2026-12-21)
To get tariffs per pound you need dollars of duty and pounds of coffee. At the six-digit product code, the Census Bureau reports the dollars but leaves the weight at zero. The ten-digit codes (arabica, robusta, organic and so on) have both, so we summed those.

## 6. The famous frost didn't cause the drop everyone pins on it (2026-12-21)
News reports tied the 2021 price spike to July frosts in Brazil, and one of our notes said they wiped out nearly a quarter of the arabica crop. USDA's December 2021 report says otherwise: the frosts touched 8 to 10% of the arabica area, most of that year's crop was already picked, and USDA didn't cut its estimate. The crop still fell from 49.7 to 36.4 million bags, because of drought, heat and the small year of Brazil's two-year cycle. The frost hurt the crop after that.
