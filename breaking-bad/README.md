# The Breaking Bad sequel nobody wants

*Breaking Bad* ran from 2008 to 2013 and followed the supply side of the meth business: the hunt for precursor chemicals as cold medicine went behind the counter. This folder holds the data for what came after the finale, on the other side of the counter: what happened to the people using meth in the US.

This folder is the behind-the-scenes companion to David the Data Dude's [Instagram Reel](https://www.instagram.com/reel/DgiqcE1yd33/).

<p align="center">
  <a href="https://www.instagram.com/reel/DgiqcE1yd33/"><img src="cover.jpg" alt="Breaking Bad sequel Reel cover" width="300"></a>
  <br>
  <b>▶ <a href="https://www.instagram.com/reel/DgiqcE1yd33/">Watch the Reel on Instagram</a></b>
</p>

It follows four earlier Reels, whose data is in [`../pedestrians/`](../pedestrians/): [pedestrian deaths](https://www.instagram.com/reel/DfiKS-Gyysa/), [Czechia's meth users](https://www.instagram.com/reel/Df2-Uumy7_n/), [drug deaths in the US and Europe](https://www.instagram.com/reel/Df5a2bHSDLG/) and [the four waves of the opioid epidemic](https://www.instagram.com/reel/DgBD8DnSr7N/).

## The result

**The cold-medicine laws cut home labs, twice.** The US law (the Combat Methamphetamine Epidemic Act of 2005) took effect in 2006 and put pseudoephedrine behind the counter. Mexico prohibited imports for 2008 and banned its use by 2009.

| Year | DEA meth lab incidents |
|---|---|
| 2004 (peak) | 23,703 |
| 2007 | 6,828 |
| 2010 | 15,256 |
| 2019 | 890 |

**Meth got cheaper and purer.** DEA purchases, price per pure gram, not adjusted for inflation:

| | Price per pure gram | Average purity |
|---|---|---|
| July to September 2007 | $264.94 | 38.8% |
| October to December 2017 | $56 | 93.0% |

By 2023, 98.4% of the samples in DEA's profiling program were made from P2P instead of pseudoephedrine, and crystal meth averaged about 95% pure at every size, from under a tenth of a gram to over a kilogram.

**It was made at a scale not seen before.** Meth seized at the southwest border rose from 10,969 kg (2013) to 68,355 kg (2019), 6.2 times.

**It spread from the West to the whole country.** Meth-type overdose deaths per million Americans: 5 (2009), 23 (2016), 84 (2024). In 2013 no state had 50 per million; in 2023, 39 did.

**Deaths without an opioid rose about five times and stayed there.**

| Year | Meth-type deaths with no opioid involved |
|---|---|
| 2013 | 2,273 |
| 2021 | 11,166 |
| 2022 | 11,016 |
| 2023 | 10,664 |
| 2024 | 11,220 |
| 2025 (provisional) | 10,772 |

2013 to 2021 is 4.9 times by count and 4.7 times per person (CDC's age-adjusted rate, 0.7 to 3.3 per 100,000).

**Meth is half of the opioid epidemic's fourth wave.** In 2023, 41,583 deaths involved a fentanyl-type opioid plus a stimulant. Meth was in 23,065 of them (55%), cocaine in 22,253 (54%), and both in 3,735.

| Year | Meth-type deaths | Also involving a fentanyl-type opioid | Share |
|---|---|---|---|
| 2013 | 3,627 | 142 | 3.9% |
| 2023 | 34,855 | 23,065 | 66.2% |
| 2024 | 28,722 | 16,367 | 57.0% |
| 2025 (provisional) | 25,678 | 13,751 | 53.6% |

Deaths involving both fell 40% from 2023 to 2025.

**Pedestrians.** US pedestrian deaths per 100,000 people went from 1.4 (2009) to 2.2 (2024). The evidence that meth contributed is in [`../pedestrians/`](../pedestrians/). It is evidence of a contribution, not proof of a cause.

## Definitions

- **Meth-type deaths:** drug overdose deaths (underlying cause X40–X44, X60–X64, X85, Y10–Y14) where the death certificate names CDC's category "psychostimulants with abuse potential" (multiple cause T43.6). CDC describes the category as primarily methamphetamine; it also includes prescription stimulants and MDMA.
- **Without an opioid:** none of T40.0–T40.4 or T40.6 on the certificate.
- **Fentanyl-type opioid:** "synthetic opioids other than methadone" (T40.4).
- **Fourth wave:** deaths involving a fentanyl-type opioid plus cocaine (T40.5) or a meth-type stimulant (T43.6), after Ciccarone (2021).
- **Lab incident:** DEA's count adds lab seizures, dump sites and finds of chemicals or equipment only. In 2018 those were 61%, 28% and 11%, and 85% of the labs seized could make 2 ounces or less.
- **Price per pure gram:** DEA's price for its own undercover purchases, divided by purity.
- **P2P:** phenyl-2-propanone, the precursor that replaced pseudoephedrine. Methylamine, which the show's characters steal, is used in this route.

## What the data can't say

- A death certificate records which drugs were involved, not which one killed.
- Certificates got more specific over these years: 75 to 79% named a drug through 2013, 95% in 2021. So the true rise is somewhat smaller than the counts.
- 2025 is provisional and usually rises a little as late certificates arrive.
- DEA's purchases are what agents chose to buy, not a sample of what users get. The price and purity series has a hole from late 2009 to 2012 and comes from three DEA reports.
- DEA published no lab-incident count after 2019 that we could find.
- P2P meth isn't purer by nature. See entry 21 in `docs/data-challenges.md`.

## Files

- `data/`: yearly death tables. `meth_deaths_us_1999_2024.csv` (all meth-type deaths, with and without opioids), `meth_no_opioid_2018_2025.csv`, `meth_with_fentanyl_1999_2025.csv` and `meth_deaths_state_spread.csv` (how many states passed each death rate).
- `data/transcribed/`: numbers typed from the printed labels of DEA and Justice Department reports (lab incidents, border seizures, price and purity), with a README naming the figure and page for each.
- `scripts/`: how the tables and the exploratory charts were built. They read CDC WONDER exports and DEA PDFs that aren't republished here; the sources below say where to get them. `requirements.txt` lists the Python packages.
- `docs/data-challenges.md`: what went sideways, from every DEA site refusing our bot to a "lab incident" that often isn't a lab.
- `video/`: the Remotion source for the Reel's charts, with periodic-table tiles in the titles. `src/data.json` holds every number the clips draw. It imports fonts from a shared kit that isn't published here.

## Sources

- **CDC WONDER**, Multiple Cause of Death, 1999–2020, and Provisional Mortality Statistics, 2018 through last week: [wonder.cdc.gov](https://wonder.cdc.gov/). Exported by hand under CDC's data-use terms.
- **NIDA** overdose death tables (built from CDC WONDER), used for 1999–2023 and checked against our own exports.
- **NCHS Data Brief 474**, drug overdose deaths involving stimulants, 2011–2021: the cross-check for the no-opioid series.
- **DEA, National Drug Threat Assessment** [2019](https://www.dea.gov/sites/default/files/2020-01/2019-NDTA-final-01-14-2020_Low_Web-DIR-007-20_2019.pdf) (price and purity 2013–2017, lab-incident types), [2020](https://www.dea.gov/sites/default/files/2021-02/DIR-008-21%202020%20National%20Drug%20Threat%20Assessment_WEB.pdf) (lab incidents 2000–2019, border seizures 2013–2019) and 2025.
- **National Drug Intelligence Center, National Drug Threat Assessment 2010**, [methamphetamine availability](https://www.justice.gov/archive/ndic/pubs38/38661/meth.htm): price and purity 2006–2009, Mexico's restrictions.
- **DEA, CY 2023 Annual Methamphetamine Report**: [PDF](https://www.dea.gov/sites/default/files/2025-09/CY%202023%20Methamphetamine%20Annual%20Report%20PRB%202024-35.pdf).
- **Maxwell JC, Brecht M-L.** "Methamphetamine: Here we go again?" *Addictive Behaviors* 2011: [PMC3243901](https://pmc.ncbi.nlm.nih.gov/articles/PMC3243901).
- **Ciccarone D.** "The rise of illicit fentanyls, stimulants and the fourth wave of the opioid overdose crisis." *Current Opinion in Psychiatry* 2021.
- **NHTSA FARS** and Census population estimates, for pedestrian deaths: see [`../pedestrians/`](../pedestrians/).

## License

MIT, like the rest of this repo. CDC, NIDA, DEA, Justice Department, NHTSA and Census data are U.S. government works. The journal articles are cited, not republished. *Breaking Bad* belongs to Sony Pictures Television and AMC; nothing from the show is included here, and the element tiles in the charts use our own colours and type.
