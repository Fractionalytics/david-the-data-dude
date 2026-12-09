# Data challenges: prices outpacing inflation

The inside look: data problems hit while working, with the numbers. Newest at the bottom. Re-read this file before adding and take the next free number.

## 1. The margarine headline belongs to a slice, not the published item (2026-12-06)
Margarine is a sub-item (code SS16011). The item BLS publishes one level up, butter and margarine, rose 31.4% since December 2019, level with all items at 31.3%. Butter alone rose 20.9%; margarine alone 61.7%. The series is also noisy: its average month-to-month move is 1.82% against 0.40% for all items, and since early 2023 it has swung between +53% and +67%, so the answer moves by several points with the end month (+53.1% in May 2026, +61.7% in October 2026).

## 2. One month is missing from every series (2026-12-06)
October 2025 is blank in all 12 series pulled, 12 of 996 rows, with the BLS footnote "Data unavailable due to the 2025 lapse in appropriations". December-to-December comparisons are not affected. Any month-to-month figure across that gap is really a two-month change.

## 3. Asked for soybean oil, got soybeans (2026-12-06)
The first FRED file requested, PSOYBUSDM, is the price of soybeans, not soybean oil. The request called it soybean oil and the summarising reader repeated that label without checking the file's header. The tell was the size of the numbers: $335 a ton in December 2019, when soybean oil was $718. The right series is PSOILUSDM. Had it gone through, the 2022 peak would have read +85% instead of +156%. Lesson: ask for the column header and series title every time, and never put the expected answer in the question.

## 4. Shelf price and factory price of margarine disagree by half (2026-12-06)
The consumer index for margarine was 55.9% above December 2019 in August 2024. The producer price index for margarine, butter blends and butter substitutes was 22.0% above. At its peak (January 2023) the producer index was +31.9% while the consumer index was +64.2%. The producer file on FRED stops at August 2024. Whether the two cover the same products was not checked.

## 5. Cigarette tax sources do not line up (2026-12-06)
- Average state tax per pack: $1.93 (CDC, 2024), $2.06 (Campaign for Tobacco-Free Kids, September 2026), $2.02 weighted by sales (Altria, February 2026). Three sources, three definitions.
- Altria says four states raised taxes in 2025 (Hawaii, Indiana, Maine, New Jersey). The Tobacco-Free Kids table dates Hawaii January 1, 2026 and Maine January 5, 2026: passed in 2025, in force in 2026.
- A search summary put the Illinois increase in 2020; the table says July 1, 2019, before the window. Another summary gave Minnesota a 2026 change to $3.88; the table shows $3.04, last raised January 1, 2017.
- The table shows only each state's latest increase, so it cannot give the total tax change since 2019. 11 states, 15.5% of packs (1,177 million of 7.6 billion), have a latest increase dated 2020 or later.

## 6. "Smallest herd since 1951" is not in the USDA report (2026-12-06)
The USDA cattle report of January 30, 2026 gives 86.2 million head and compares it only with 2025 (86.5 million). The historical claim comes from secondary sources, which do not agree on wording: "since 1951" (NPR, in the scout), "75-year low" (Farm Bureau), and for beef cows "lowest since 1961" (Farm Bureau) against "since 1960" (Ohio State). One blog gave 86.7 million for the same count.

## 7. A 294,184-character filing, read in three parts, and the wanted table still missed (2026-12-06)
Altria's annual report had to be fetched in three 100,000-character parts. Volumes, revenue effects and margins were found in the third part. The dated list-price increases were not returned by any part, so those per-pack amounts remain from a search summary only.

## 8. The re-read hit the same wall, and a PDF came back unreadable (2026-12-07)
- Altria's filing was fetched again in 4 parts. The dated list-price increases were still not in any text returned, and several figures (shipments, the $1,680 million and $2,426 million revenue effects, the margins) came back from a summarised read, not word for word. The pricing and volume effects sum to -$746 million; the filing's net change is -$719 million.
- The Tobacco-Free Kids tax table came back from the fetch as unreadable binary. Claude read the saved PDF's text with a script instead: 3 pages, 51 rows, and the 11 states with an increase since 2020 sum to 1,177.3 million packs.
- Two details in the first write-up did not survive: USDA says biofuel took nearly 40% of soybean oil production (42% of domestic use), not "about 40% of use"; and the Farm Bureau's 2026 article gives no cause for the shrinking herd, where the write-up said it blamed the cattle cycle.

## 9. USDA says "since 1951" and "since 1952" about the same herd (2026-12-07)
The January 2014 cattle report counted 87.7 million head and called it the lowest since 1951 (82.1 million). USDA later revised that count to 88.2 million, which is above 1952's 88.1 million, so its current page calls 2014 "the smallest herd size since 1952". Half a million head of revision moved the comparison year. The 2026 count, 86.2 million, is below both, so "since 1951" holds for 2026, but no USDA page read says so; it has to be worked out.

## 10. A page that redirected and a PDF that came back as binary (2026-12-07)
USDA's chart-gallery link for its 2021 food-price chart redirected to a plain-http address; the fetch stopped and the page was read from its https address instead. The February 2022 outlook PDF (38 pages, 1.7 MB) came back unreadable, so Claude extracted its text with a script.

## 11. USDA's long beef file stops ten months short (2026-12-07)
USDA's monthly price-spread history runs from 1970 but was last updated February 25, 2026 and ends at December 2025. The months to October 2026 are in a second, shorter file that names the same series differently ("farm to wholesale price spread" in one, "price spread, farm to wholesale" in the other) and writes one value with a comma, "1,009.30". The script joins the two. Averaging the 12 months gives annual figures up to 2.3 cents a pound away from USDA's own annual rows.

## 12. USDA's own press releases refused the fetch (2026-12-07)
The two USDA press releases on the Mexican cattle ban (May 11 and July 9, 2025) returned HTTP 403 to an automated fetch. Claude stopped on that site. The July 9 closure and the planned July 7 reopening were then found in USDA's July 2025 outlook report, and the May 11 start date was confirmed once David had Claude read both releases in his own browser. Separately, all three outlook PDFs came back from the fetch as unreadable binary and had to be read by extracting their text with a script.

## 13. A "World total" row that doubles the count if you add it up (2026-12-07)
USDA's cattle trade file lists each country and a "World total" row under the same column. Summing every row for 2024 gives 4,092,586 head, exactly twice the real 2,046,293. Months with no imports are simply absent from the monthly file, so the ban shows up as missing rows, not zeros.

## 14. The herd count stops at 1980 unless you have a key (2026-12-07)
Beef prices go back to January 1935. The January 1 cattle count that could be downloaded without registering goes back only to 1980 (a NASS text file, plus an ERS file for 2017 to 2026). So "smallest since 1951" can be shown by USDA's own statements but not charted here. The ERS file also had two column labels the wrong way round for what the script expected, and the first run returned blanks for every year.

## 15. Beef cows and dairy cows were one number before 1986 (2026-12-07)
USDA's monthly slaughter file starts in 1955, but the split between beef cows and dairy cows is only usable from 1986. The drought comparison needs beef cows alone, and the Drought Monitor only starts in 2000, so that analysis has 26 years.

## 16. The Drought Monitor wanted numbers, not letters (2026-12-07)
Asking for Texas as "TX" returned an empty file with no error. The state has to be given by its federal code (48). Six states were pulled: TX, OK, KS, NE, SD, MT. The six are a choice; the result is a simple average, not weighted by cattle.

## 17. "Pounds per person" is not what people wanted to eat (2026-12-07)
USDA's per-person beef number is production plus imports minus exports, divided by population. It held at 58 to 59 lb from 2019 to 2025 because imports rose 2.33 billion lb while production fell 1.15 billion. Kansas State's demand index, rebuilt here from the formula in a 2010 note, came out 1 to 3 points above the published values (138.8 against 137.6 for 2025).

## 18. A viral number with no source (2026-12-07)
A Reel said fuel adds $0.20 to $0.40 to a pound of beef. No source for it was found. The research agent's own upper-bound arithmetic gave about 18 cents. Its tally of refinery closures by state politics (65% of closed capacity in Republican-voting states) used election results from memory, so it is marked unchecked.

## 19. A search snippet read backwards (2026-12-07)
A snippet said drought counties that got USDA forage payments had "similar herd retention and liquidation outcomes" to less-affected counties. Claude first took that to mean the payments did nothing, and David called it "an outrage" on that reading. The report summary, once read, says the opposite: the payments let drought-hit ranchers do as well as ranchers with less drought. The same seven words supported both readings.

## 20. A 1993 paper with no words in it (2026-12-08)
The "Cattle Cycles" paper downloaded as 38 scanned pages with no text layer, so no search or copy. Claude read 10 pages as images. Doing so showed that its earlier summary from memory ("the cycle comes from the biology alone") was wrong: the paper says the cycle needs no mistakes by ranchers, not that it needs no economics. Its model also produces a cycle of about 3 years; the 13-year one in the data it leaves unexplained.

## 21. The newest national number on rancher hedging is from 2007-08 (2026-12-08)
USDA's 2007-08 beef survey found 3.5% of cow-calf operations used any forward pricing. The 2017 survey dropped the question. One futures contract is 50,000 lb, about 91 calves; the average herd is 47 cows. Sources also disagree on whether the insurance subsidy first rose in 2018 or July 2019.

## 22. Hay prices: an index, not dollars, and a jumpy one (2026-12-08)
USDA's dollars-per-ton hay price sits behind an API key the project does not have, and a guessed USDA download address returned "not found". The BLS hay price index was used instead. It bounces month to month: 316 in October 2025, 426 in November, 288 in December. Yearly averages are steadier: 323 (2020), 378 (2021), 507 (2022), 439 (2023), 335 (2024), 320 (2025), 387 (2026 through October).
