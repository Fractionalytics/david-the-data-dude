// Every number the DDD23 cards draw, with what it measures and where it comes from.
// Spot-check rows are in docs/spot-checks.md; findings sections in docs/findings.md.

type P = [number, number][];

// Cards 1-3. Average homeowners premium paid through mortgage escrow (Keys and Mulder state file),
// indexed 2018 = 100, before inflation. FL $2,351 -> $4,448 (spot check 14); LA $2,153 -> $3,863.
// 2025-26 dotted: Sun Sentinel/OIR growth from 2022, rough (findings 1zs). CPI-U annual averages
// (spot check 15); 2025-26 partial years.
export const FL: P = [[2018, 100], [2019, 106], [2020, 111], [2021, 119], [2022, 144], [2023, 173], [2024, 189]];
export const FL_EXT: P = [[2024, 189], [2025, 190], [2026, 189]];
export const LA: P = [[2018, 100], [2019, 97.0], [2020, 99.1], [2021, 103.1], [2022, 123.8], [2023, 153.7], [2024, 179.4]];
export const CPI: P = [[2018, 100], [2019, 101.8], [2020, 103.1], [2021, 107.9], [2022, 116.5], [2023, 121.3], [2024, 124.9]];
export const CPI_EXT: P = [[2024, 124.9], [2025, 128.2], [2026, 132.5]];

// Card 7. Illustrative only: premiums for 1982-91 in units of 1992's premium (assumed growth),
// against 1992 claims of 10.1 units (1,010% loss ratio, FSU; spot check 3). The source says the
// claims exceeded the sum of the previous 10 years of premiums; the sum here is 7.3.
export const PREM_10Y = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 1.0];

// Cards 11-12. Share of Florida's market (data/florida_market_share_history.csv; the measure
// differs by year, data challenge 36). National includes Florida-only subsidiaries.
export const NATIONAL: P = [[1992, 94], [2007, 43], [2011, 32], [2024, 28]];
export const FL_BASED: P = [[1992, 6], [2007, 39], [2011, 45], [2024, 58]];

// Card 13. A 1-in-50-year storm, $44.31B of Florida residential losses, in the simplified
// one-company version of the Cat Fund's PML report (February 2026, Table 1; findings 1zn,
// Claude's arithmetic). Bottom to top. $ billion.
export const STORM_TOTAL = 44.3;
export const STORM_LAYERS: {label: string; size: number; color: 'main' | 'ref' | 'other'}[] = [
	{label: 'Insurers: private reinsurance, then their own capital', size: 12.2, color: 'ref'},
	{label: 'State Cat Fund (part repaid by assessments)', size: 15.5, color: 'main'},
	{label: "Insurers' 10% share", size: 1.7, color: 'other'},
	{label: 'Private reinsurance, then insurers\' capital', size: 14.9, color: 'ref'},
];

// Cards 35-36. Florida insurers' total reinsurance bill, $ billion. 2020 and 2025: AM Best for
// the Sun Sentinel (spot check 17). 2019, 2021, 2022: chained from the regulator's yearly changes
// (+54%, +28%, +52%; spot check 11). No figure for 2023-24, so dotted.
export const REINS: P = [[2019, 2.0], [2020, 3.1], [2021, 4.0], [2022, 6.0]];
export const REINS_GAP: P = [[2022, 6.0], [2025, 8.8]];
// The Cat Fund's estimate of its own Irma losses, $ billion, by date of estimate (findings 1zo).
export const IRMA: P = [[2018.0, 2.0], [2018.8, 3.2], [2019.0, 3.75], [2019.8, 5.0], [2020.0, 6.0], [2020.5, 6.5], [2021.0, 7.3], [2021.5, 7.8]];

// Card 37. Florida-based insurers liquidated in 2021-22, by date of liquidation (Florida's
// receiver; spot check 10). Lighthouse is left out: it was based in Louisiana.
export const FAILED: [string, string][] = [
	['American Capital', 'Apr 2021'],
	['Gulfstream', 'Jul 2021'],
	['St. Johns', 'Feb 2022'],
	['Avatar', 'Mar 2022'],
	['Southern Fidelity', 'Jun 2022'],
	['Weston', 'Aug 2022'],
	['FedNat', 'Sep 2022'],
];

// Cards 38-39. Citizens policies in force, millions, all lines: year-end 2016-2022 and the
// September 30, 2023 peak (citizensfla.com; spot checks 12 and 23). x is the date as a decimal
// year, so a year-end count sits at the start of the next year (Dec 31, 2022 -> 2023).
export const CITIZENS: P = [[2017, 0.456], [2018, 0.440], [2019, 0.427], [2020, 0.442], [2021, 0.543], [2022, 0.759], [2023, 1.146], [2023.75, 1.408]];
// Card 41. The way back down: year-end 2023-2025 (citizensfla.com year-end pages) and June 5,
// 2026 (OIR Stability Report, July 2026, p.29). Starts at the peak so the line continues.
export const CITIZENS_EXT: P = [[2023.75, 1.408], [2024, 1.229], [2025, 0.936], [2026, 0.395], [2026.43, 0.293]];

// Card 40. Reinsurance bill as a share of Florida residential written premium (NAIC), % (spot check 21).
export const RE_SHARE: [number, number][] = [[2019, 28], [2020, 41], [2021, 45], [2022, 58]];
