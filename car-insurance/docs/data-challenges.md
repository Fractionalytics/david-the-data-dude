# Data challenges: car-insurance

What got in the way while working out why car insurance beat inflation. Written for curious non-engineers.

## Getting the data

1. **Two official numbers for "what car insurance costs" disagree by a lot.** The government's price index for car insurance rose 47.6% from 2019 to 2024. The regulators' average premium per insured car rose 33.2% over the same years. The index prices the same policy over time; the average premium also moves when people cut coverage or raise deductibles to save money.

2. **Three sources, three answers on whether comprehensive claims went up.** One industry table says claims per insured car rose 32% from 2019 to 2024. The regulators' count fell 24% to 2022. A third source says the rate was flat at about 6.4%. They count different things: one leaves out wind and water damage, which is where hail lives.

3. **The 0.82 million hail claims that turned out to be houses.** Search summaries of a Verisk report gave 0.82 million hail claims in 2023, and it went into our notes as all hail claims. The report itself shows 0.82 million is homeowners only. The total with cars is 1.21 million, and cars alone are 0.37 million.

4. **A web page whose table was a year off.** One industry page headed its claims table 2020 to 2024. The last column only made sense as 2025: it matched the regulators' 2025 figure to within 0.2 points. We treated the headers as wrong and said so.

5. **Bots not welcome.** A collision-repair trade site, the insurance crime bureau and the national storm center all refused automated reads, and two Verisk reports were too large or off limits. We did not work around any of them. David downloaded four files by hand, and one of them is what caught item 3.

## Filling the gaps

6. **Nobody has counted 2025's insured cars yet.** The regulators' count stops at 2024 (238.17 million). To put 2025's profit on a per-car basis we assumed the count grew 1.4%, its 2019 to 2024 average. That is why the 2025 figure, about $118 per car, is drawn with a dashed outline.

7. **You can't compare eight months with a year.** Miles driven are published monthly and run to August 2026. So the chart compares January to August of each year: 2.18 trillion miles in 2019, 2.24 trillion in 2026, up 2.4%.

8. **One chart, four figures, three documents.** The share of repairs that need a sensor calibration came from a 2020 report (2.6%, late 2019), a 2023 post (13.6%, early 2023) and a 2026 report (21.8% and 28.3%). The 2026 report's own chart has sixteen bars and labels two of them.

9. **The crash data restated itself.** NHTSA's first count of 2023 crashes was 6,138,359. A year later it printed 6,138,474 for the same year. The difference is 115 crashes out of six million, and it still had to be picked.

## Classifying / judgment calls

10. **The starting year changes the story.** From 2020, the pandemic year, claims explain 93% of the rise in premiums. From 2019, the last normal year, they explain 70%. We start from 2019.

11. **Asking the right question moved liability from 45% to 10%.** Liability coverage is 45% of the whole rise in the premium. But it rose about as fast as inflation, so it is only about 10% of the rise above inflation, which was the actual question.

12. **"Eleven times" belonged to two car brands.** Theft claims reached more than 11 times their early-2020 level by late 2023 for Hyundai and Kia models. Every other make went from 1.2 to 2.1 claims per 1,000 insured cars.

## Logistics

13. **Research agents' numbers are leads, not facts.** Items 3 and 12 both started as an agent's summary and changed once the source was read. Every figure in the script is now marked as read or not read in the script audit.
