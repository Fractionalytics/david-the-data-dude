// One composition per storyboard card, timed to David's Start column (Sheet "Script v3", read 2026-12-02).
// Start times are M:SS:FF at 30 fps. Each card runs until the next included card starts, and opens
// on the previous card's end state, so back-to-back clips cut together cleanly.
//
// Cues inside a card (when a line starts drawing, when a bar grows) are ESTIMATES: the Sheet gives
// only each card's start, so each cue is placed where its phrase falls in the card's script line.
// Cards 23 and 24 have no clip (the Sheet: photos and video, "do not render anything"); the panel
// fades out at the end of card 22 and back in at the start of card 25.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bars, GroupedBars, LineChart, List, Series, SignedBars, lin, ramp} from './charts';
import {C, Layer, Plate} from './look';
import data from './data.json';

const tc = (s: string) => {
	const [m, ss, ff] = s.split(':').map(Number);
	return (m * 60 + ss) * 30 + ff;
};

// Included cards in Sheet order: [card, Start]. Card 57 (no script) only marks the end.
const STARTS: [number, string][] = [
	[1, '0:00:00'], [2, '0:01:10'], [3, '0:04:11'], [4, '0:06:17'], [5, '0:09:04'], [6, '0:12:05'], [7, '0:15:13'], [8, '0:17:27'],
	[9, '0:21:19'], [10, '0:23:21'], [11, '0:25:18'], [12, '0:26:09'], [13, '0:28:29'], [14, '0:33:13'], [15, '0:35:06'], [16, '0:40:19'],
	[17, '0:42:00'], [18, '0:45:09'], [19, '0:49:05'], [20, '0:51:11'], [21, '0:54:04'], [22, '0:58:04'], [23, '0:59:01'], [24, '1:03:04'],
	[25, '1:07:28'], [26, '1:12:28'], [27, '1:18:15'], [28, '1:23:13'], [29, '1:25:23'], [30, '1:27:15'], [31, '1:29:08'], [32, '1:32:05'],
	[33, '1:32:28'], [34, '1:37:23'], [35, '1:39:25'], [36, '1:45:02'], [37, '1:47:10'], [38, '1:49:00'], [39, '1:51:00'], [40, '1:55:12'],
	[41, '1:59:06'], [42, '2:00:06'], [43, '2:04:15'], [44, '2:06:11'], [45, '2:10:17'], [46, '2:12:05'], [47, '2:13:15'], [48, '2:18:22'],
	[49, '2:21:25'], [50, '2:25:19'], [51, '2:29:19'], [52, '2:34:03'], [53, '2:37:24'], [54, '2:40:26'], [55, '2:45:10'], [56, '2:48:02'],
	[57, '2:51:23'],
];

export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.forEach(([card, s], i) => {
	if (i < STARTS.length - 1) TIMING[card] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)};
});
export const TOTAL = tc(STARTS[STARTS.length - 1][1]);

// Speaker per card, from the Sheet's Character column.
export const B_CARDS = new Set([1, 3, 5, 7, 9, 11, 14, 16, 19, 22, 28, 30, 32, 34, 36, 38, 41, 43, 45, 49, 53, 55]);

type Pt = [number, number];
const D = data as unknown as Record<string, Pt[]>;
const last = (p: Pt[]) => p[p.length - 1][1];
const lastT = (p: Pt[]) => p[p.length - 1][0];
const up = (v: number) => `▲${Math.round(v - 100)}%`;
const pct = (v: number) => (v === 100 ? '0%' : `+${v - 100}%`);
const usd = (v: number) => `$${Math.round(v)}`;
const sign = (v: number) => (v < 0 ? '−' : '');
const mid = (p: Pt[]) => p.map(([y, v]) => [y + 0.5, v] as Pt); // annual values sit mid-year
const span = (p: Pt[], t: number, from = p[0][0], to = lastT(p)) => from + t * (to - from);
// items appearing one after another, `step` frames apart, starting at `from`
const seq = (f: number, n: number, from: number, step: number, len = 12) =>
	Array.from({length: n}, (_, i) => ramp(f, from + i * step, from + i * step + len));

const ins: Series = {color: C.blue, pts: D.insurance, end: up(last(D.insurance))};
const cpi: Series = {color: C.gray, pts: D.allPrices, end: up(last(D.allPrices))};
const used = mid(D.usedCarsAnnual);
const miles = mid(D.milesJanAug);
const homes = mid(D.hailHomes), cars = mid(D.hailCars);
const claims = mid(D.ownClaims), premium = mid(D.ownPremium);
const PEAK = D.insurance.reduce((best, p, i) => (p[1] > D.insurance[best][1] ? i : best), 0);
const toPeak = D.insurance.slice(0, PEAK + 1), fromPeak = D.insurance.slice(PEAK);
const IDX = {y: [80, 160] as [number, number], ticks: [100, 120, 140, 160], fmt: pct};

const COVER = [
	'Liability - harm you cause to other people and cars',
	'Collision - for your car, when it hits something or gets hit',
	'Comprehensive - when something else besides a crash happens to your car',
];
const WHY = ['Theft and weather incidents', 'Car repairs more expensive', 'Increased demand for used cars'];
const first = (rows: string[], n: number) => rows.map((r, i) => (i < n ? r : ''));
const cover = (n: number, p: {nums?: number[]; o?: number[]} = {}) => <List title="Types of Car Insurance Coverage" titleLines={2} rows={first(COVER, n)} {...p} />;
const why = (n: number, p: {nums?: number[]; o?: number[]} = {}) => <List title="Why Insurance Has Outpaced Inflation" titleLines={2} rows={first(WHY, n)} {...p} />;

const usedChart = (s: Partial<Series>) => <LineChart title="Used Car Prices" {...IDX} series={[{color: C.blue, pts: used, ...s}]} />;
const hail = (homesS: Partial<Series>, carsO: number, until = Infinity) => (
	<LineChart title="Hail Storm Claims" y={[0, 1]} ticks={[0.25, 0.5, 0.75]} fmt={(v) => `${v}M`} to={2024} until={until}
		series={[
			{color: C.gray, pts: homes, name: 'Homes', ...homesS},
			{color: C.blue, pts: cars, end: `${last(cars).toFixed(2)}M`, name: 'Cars', endO: carsO},
		]} />
);
const lag = (t: number, endO: number) => (
	<LineChart title="Premiums and Claims" y={[0, 700]} ticks={[200, 400, 600]} fmt={(v) => `$${v}`} to={2024} until={span(premium, t)}
		series={[
			{color: C.gray, pts: claims, end: usd(last(claims)), name: 'Claims', endO},
			{color: C.blue, pts: premium, end: usd(last(premium)), name: 'Premium', endO},
		]} />
);
const margin = (grow: number[] | undefined, mix: number) => (
	<SignedBars title="Underwriting Profit Margin" min={-17} max={17} grow={grow} mix={mix}
		bars={D.ownMargin.map(([y, v]) => ({label: String(y), value: v, text: `${sign(v)}${Math.abs(v)}%`, color2: v < 0 ? C.blue : C.gray}))} />
);

// Profit as a share of premium, so no count of insured cars is needed (David, 2026-12-01).
// Typical year: 2015-2024 underwriting -$198.1 and with investing +$210.9 per car, over $10,930 of
// premium (data/processed/cumulative_margin.csv). 2024: NAIC, 61.6 and 114.5 over 1,431.6.
// 2025: 100 minus the premium-weighted combined ratio of 91.9 from the saved Triple-I table (a
// different accounting basis; NAIC's 2025 report is not out), underwriting only.
const PROFIT_LEGEND = [{name: 'Underwriting', color: C.gray}, {name: 'With investing', color: C.blue}];
const typical = (u: number, inv: number) => ({label: 'Typical year', bars: [{value: -1.8, text: '−1.8%', grow: u}, {value: 1.9, text: '+1.9%', grow: inv}]});

type Render = (f: number, dur: number) => React.ReactNode;
const END = 1e6;
const R: Record<number, Render> = {};
const hold = (k: number): Render => () => R[k](END, TIMING[k].dur);

// Hook: the line alone, drawing for the whole card.
R[1] = (f, d) => <LineChart bare={1} chrome={0} y={IDX.y} series={[{...ins, endO: 0, until: span(D.insurance, 0.04 + 0.96 * lin(f, 0, d - 3))}]} />;
R[2] = (f) => <LineChart title="Car Insurance Premiums" {...IDX} bare={1 - ramp(f, 0, 16)} chrome={ramp(f, 4, 20)} series={[{...ins, endO: ramp(f, 14, 28)}]} />;
R[3] = hold(2);
R[4] = (f) => (
	<LineChart title="Car Insurance Premiums vs. CPI" {...IDX}
		series={[
			{...cpi, name: 'All prices', until: span(D.allPrices, lin(f, 8, 50)), endO: ramp(f, 48, 60), dot: ramp(f, 6, 10)},
			{...ins, name: 'Car insurance'},
		]} />
);
R[5] = hold(4);
R[6] = (f) => (
	<LineChart title="Miles Driven" y={[0, 2.6]} ticks={[1, 2]} fmt={(v) => `${v}T`} axisTitle="Trillion miles, January to August"
		series={[{color: C.blue, pts: miles, end: `▲${Math.round((last(miles) / miles[0][1] - 1) * 100)}%`, until: span(miles, lin(f, 10, 60)), endO: ramp(f, 58, 70), dot: ramp(f, 8, 12)}]} />
);
R[7] = hold(6);
R[8] = (f) => (
	<Bars title="Vehicle Crashes" max={7.4e6} grow={seq(f, 6, 8, 10, 16)}
		bars={D.crashes.map(([y, v]) => ({label: String(y), value: v, text: `${(v / 1e6).toFixed(1)}M`}))} />
);
R[9] = hold(8);
R[10] = hold(8);
R[11] = hold(8);
// Coverage types
R[12] = (f) => cover(0, {nums: seq(f, 3, 8, 12)});
R[13] = (f) => cover(1, {o: [ramp(f, 10, 22)]});
R[14] = hold(13);
// Share of the $113 rise above inflation, 2019 to 2024, by coverage (scripts/breakdown.py, level 6:
// liability $12, collision $43, comprehensive $58). The 10% lands on the spoken "about 10%".
R[15] = (f) => (
	<Bars title="Liability Premiums: Contribution to Rise Above Inflation" titleLines={3} max={62}
		grow={[ramp(f, 30, 58), ramp(f, 110, 134), ramp(f, 118, 142)]} textO={[ramp(f, 92, 104)]}
		bars={[
			{label: 'Liability', value: 10, text: '10%'},
			{label: 'Collision', value: 38, text: '38%', color: C.gray},
			{label: 'Comprehensive', value: 51, text: '51%', color: C.gray},
		]} />
);
R[16] = hold(13);
R[17] = (f) => cover(2, {o: [1, ramp(f, 8, 20)]});
R[18] = (f) => cover(3, {o: [1, 1, ramp(f, 8, 20)]});
R[19] = hold(18);
// The three factors
R[20] = (f) => why(0, {nums: seq(f, 3, 10, 14)});
R[21] = (f) => why(1, {o: [ramp(f, 55, 67)]});
R[22] = hold(21);
R[25] = (f) => (
	<LineChart title="Increase in Theft Claims" y={[0, 12]} ticks={[4, 8, 12]} axisTitle="Theft claims per 1,000 insured cars"
		until={span(D.theftHyundaiKia, lin(f, 10, 95))}
		series={[
			{color: C.gray, pts: D.theftOtherMakes, end: '1.6', name: 'Other makes', endO: ramp(f, 93, 105)},
			{color: C.blue, pts: D.theftHyundaiKia, end: '11.7', name: 'Hyundai, Kia', endO: ramp(f, 93, 105)},
		]} />
);
// Verisk ClaimSearch Trends, 2023 and 2024 year-end reports. Card 26 runs to 2023; card 27 adds the
// one 2024 figure Verisk publishes (homes; no 2024 count for cars).
R[26] = (f) => hail({until: 2023.5, end: '0.82M', endO: ramp(f, 98, 110)}, ramp(f, 98, 110), span(cars, lin(f, 10, 100)));
R[27] = (f) => hail(
	f < 22
		? {until: 2023.5, end: '0.82M', endO: 1 - ramp(f, 12, 22)}
		: {until: 2023.5 + lin(f, 22, 54), end: `${last(homes).toFixed(2)}M`, endO: ramp(f, 52, 64)},
	1,
);
R[28] = hold(21);
R[29] = (f) => why(2, {o: [1, ramp(f, 4, 16)]});
R[30] = hold(29);
R[31] = (f) => (
	<LineChart title="Parts Price Inflation vs. CPI" {...IDX} until={span(D.parts, lin(f, 8, 58))}
		series={[
			{...cpi, name: 'All prices', dy: -34, endO: ramp(f, 56, 68)},
			{color: C.blue, pts: D.parts, end: up(last(D.parts)), name: 'Car parts', dy: 34, endO: ramp(f, 56, 68)},
		]} />
);
R[32] = hold(31);
R[33] = (f) => (
	<Bars title="Repairs Requiring a Sensor Calibration" titleLines={2} max={32} grow={seq(f, 4, 12, 26, 22)}
		bars={[['Late 2019', 2.6], ['Early 2023', 13.6], ['Late 2024', 21.8], ['Late 2025', 28.3]].map(([l, v]) => ({label: String(l), value: Number(v), text: `${Math.round(Number(v))}%`}))} />
);
R[34] = hold(33);
R[35] = hold(33);
R[36] = hold(29);
R[37] = (f) => why(3, {o: [1, 1, ramp(f, 6, 18)]});
R[38] = hold(37);
// Used cars: the line reaches 2022 on card 39, the 47% lands on card 40, and card 44 runs on to 2026.
R[39] = (f) => usedChart({until: 2019.5 + 3 * lin(f, 20, 112), endO: 0, dot: ramp(f, 14, 20)});
R[40] = (f) => usedChart({until: 2022.5, end: up(D.usedCarsAnnual[3][1]), endO: ramp(f, 18, 32)});
R[41] = hold(40);
R[42] = hold(40);
R[43] = hold(40);
R[44] = (f) => usedChart(
	f < 40
		? {until: 2022.5, end: up(D.usedCarsAnnual[3][1]), endO: 1 - ramp(f, 28, 40)}
		: {until: 2022.5 + 4 * lin(f, 40, 95), end: up(last(used)), endO: ramp(f, 93, 105)},
);
R[45] = hold(44);
// The lag: both lines draw year by year across cards 46 and 47, so claims jump before the premium follows.
R[46] = (f, d) => lag(0.3 * lin(f, 8, d), 0);
R[47] = (f) => lag(0.3 + 0.7 * lin(f, 0, 105), ramp(f, 103, 116));
R[48] = (f) => margin(seq(f, 6, 6, 9, 16), 0);
R[49] = (f) => margin(undefined, ramp(f, 30, 46));
R[50] = (f) => (
	<Bars title="Effect of Regulation in North Carolina" titleLines={2} max={32} grow={[ramp(f, 30, 55), ramp(f, 68, 90)]}
		bars={[{label: 'Requested', value: 28.4, text: '28.4%', color: C.gray}, {label: 'Approved per year', value: 4.5, text: '4.5%'}]} />
);
R[51] = (f) => <GroupedBars title="Profits: Typical Year" legend={PROFIT_LEGEND} min={-3} max={10} groups={[typical(ramp(f, 98, 120), ramp(f, 60, 85))]} />;
R[52] = (f) => (
	<GroupedBars title="Profits: Last Two Years" legend={PROFIT_LEGEND} min={-3} max={10} n={1 + 2 * ramp(f, 4, 26)}
		groups={[
			typical(1, 1),
			{label: '2024', o: ramp(f, 22, 32), bars: [{value: 4.3, text: '4.3%', grow: ramp(f, 26, 48)}, {value: 8.0, text: '8.0%', grow: ramp(f, 32, 54)}]},
			{label: '2025', o: ramp(f, 48, 58), bars: [{value: 8.1, text: '8.1%', est: true, grow: ramp(f, 54, 76)}, null]},
		]} />
);
R[53] = hold(52);
// The BLS index again, with the fall from its peak picked out (David, 2026-12-01).
R[54] = (f) => (
	<LineChart title="2026 Premium Changes" {...IDX}
		series={[
			{color: C.gray, pts: toPeak, until: span(toPeak, lin(f, 8, 62)), dot: 1 - ramp(f, 62, 68)},
			{
				color: C.blue, pts: fromPeak, start: 'Peak', startO: ramp(f, 60, 70), dot: ramp(f, 60, 70),
				until: span(fromPeak, lin(f, 70, 100)), endO: ramp(f, 98, 110), name: 'since the peak',
				end: `▼${((1 - last(D.insurance) / D.insurance[PEAK][1]) * 100).toFixed(1)}%`,
			},
		]} />
);
R[55] = hold(54);
R[56] = hold(54);

export const CARDS = Object.keys(R).map(Number);

// The card before each one, when it runs straight on from it (no gap in the panel).
const PREV: Record<number, number | undefined> = {};
CARDS.forEach((c, i) => {
	const p = CARDS[i - 1];
	if (p !== undefined && TIMING[p].start + TIMING[p].dur === TIMING[c].start) PREV[c] = p;
});
const NEXT = new Set(Object.values(PREV));
const FADE = 8;

export const Card: React.FC<{card: number}> = ({card}) => {
	const f = useCurrentFrame();
	const {dur} = TIMING[card];
	const prev = PREV[card];
	// The panel fades in after a gap (and never on card 1, the hook) and out before one.
	const fadeIn = prev === undefined && card !== CARDS[0] ? ramp(f, 0, FADE) : 1;
	const fadeOut = NEXT.has(card) || card === CARDS[CARDS.length - 1] ? 1 : 1 - ramp(f, dur - FADE, dur);
	return (
		<AbsoluteFill>
			<Plate opacity={fadeIn * fadeOut}>
				{prev !== undefined && f < FADE && <Layer>{R[prev](END, TIMING[prev].dur)}</Layer>}
				<Layer opacity={prev !== undefined ? ramp(f, 0, FADE) : 1}>{R[card](f, dur)}</Layer>
			</Plate>
		</AbsoluteFill>
	);
};
