# Hand-transcribed tables

Values typed in by Claude on 2026-11-30 from the two PDFs in `../raw/`. Nothing here is computed.

- `stride_quarterly_2006_2009.csv`: the data table printed under Figure 10 of `ndta-2010-meth.pdf` ("All Methamphetamine Purchases, Domestic STRIDE Data, January 2006 - September 2009", dated 12/09/2009). The figure is a 714x524 JPEG, so 6, 8, 3 and 9 look alike. Each price and purity value was checked against the height of its point on the chart. One value stays uncertain: 2007Q1 purity reads as 56.6 or 56.8. The chart's own text box says purity rose 22.1% to 69.1, which gives 56.6, so 56.6 is recorded.
- `ndta2010_bar_charts.csv`: bar labels from Figures 11, 12 and 13 of the same PDF (National Seizure System).
- `dea2007_price_tiers.csv`: the four price sentences in `dea-2007-meth-price-purity.pdf` (4,391 purchases recorded since April 2005; over the same six months average purity fell from 57% to 43%).

- `ndta2020_labs_and_border.csv`: the printed data labels on Figure 14 (domestic meth laboratory incidents, 2000 to 2019, National Seizure System; p. 22) and Figure 16 (Customs and Border Protection southwest border meth seizures in kilograms, 2013 to 2019; p. 24) of `../raw/ndta/dea_ndta_2020.pdf`. Typed from the page renders `../interim/pdf-figures/ndta2020_p26.png` and `ndta2020_p28.png` on 2026-12-03. Every point has a printed label, so nothing was read by eye. Cross-checks in the reports' own text: 23,703 (2004), 13,657 (2012), 1,568 (2018), 890 (2019), 39,268 and 68,355 kg (2018, 2019).

- Typed on 2026-12-03 from printed data labels (page renders `ndta2019_p49.png`, `ndta2019_p50.png`, `ndta2020_p24.png`, `ndta2025_p41.png`, `ndta2025_p45.png` in `../interim/pdf-figures/`):
  - `ndta_profiling_purity_potency_2012_2019.csv`: purity and potency of seized meth by half-year, DEA Methamphetamine Profiling Program. 2019 assessment Figure 37 (2012 to 2018) and 2020 assessment Figure 12 (2014 to first half of 2019). The ten half-years in both figures agree exactly.
  - `ndta2025_profiling_purity_2017_2024.csv`: yearly purity, 2025 assessment Figure 32. Its 2017 to 2019 values are yearly, so they don't equal the half-year file.
  - `ndta2019_purchases_quarterly_2013_2017.csv`: price per pure gram and purity of domestic meth purchases by quarter, 2019 assessment Figure 36. Cross-check in the report's text: $68 to $56, 94.4% to 93.0%.
  - `ndta2025_nss_meth_seized_nationwide_2019_2024.csv`: nationwide meth seizures in kilograms, National Seizure System, 2025 assessment Figure 28. Nationwide, so not comparable with the border series above.

The figure images themselves are saved in `../interim/pdf-figures/`.
