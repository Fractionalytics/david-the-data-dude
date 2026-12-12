// One composition per storyboard card, timed to David's Start column (Sheet "Script v4", read 2026-12-08).
// Start times are M:SS:FF at 30 fps (cards under a minute are written SS:FF). Each card runs until the
// next card starts, and opens on the previous card's end state, so back-to-back clips cut together cleanly.
//
// Cues inside a card (when a line starts drawing, when a bar grows) are ESTIMATES: the Sheet gives
// only each card's start, so each cue is placed where its phrase falls in the card's script line.
// Cards 14, 15, 43 and 44 have no clip (the Sheet: "nothing to render", "intentionally blank"); the
// panel fades out at the end of cards 13 and 42 and back in at the start of card 16.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bars, Decision, DotGrid, HBars, LineChart, List, MonthBars, Scale, Series, T, lin, ramp} from './charts';
import {C, Layer, Plate} from './look';
import data from './data.json';

const tc = (s: string) => {
	const p = s.split(':').map(Number);
	const [m, ss, ff] = p.length === 3 ? p : [0, p[0], p[1]];
	return (m * 60 + ss) * 30 + ff;
};

// Cards in Sheet order: [card, Start]. Card 45 (no script) only marks the end.
const STARTS: [number, string][] = [
	[1, '0:00:00'], [2, '1:08'], [3, '3:23'], [4, '5:10'], [5, '8:18'], [6, '10:29'], [7, '14:08'], [8, '18:14'],
	[9, '19:14'], [10, '20:27'], [11, '26:21'], [12, '28:05'], [13, '30:29'], [14, '37:25'], [15, '45:12'], [16, '46:12'],
	[17, '48:29'], [18, '52:10'], [19, '57:06'], [20, '58:02'], [21, '1:00:20'], [22, '1:07:09'], [23, '1:12:16'], [24, '1:16:04'],
	[25, '1:20:22'], [26, '1:22:21'], [27, '1:26:16'], [28, '1:31:27'], [29, '1:35:07'], [30, '1:37:08'], [31, '1:42:17'], [32, '1:49:08'],
	[33, '1:54:14'], [34, '1:56:06'], [35, '2:00:17'], [36, '2:03:13'], [37, '2:07:12'], [38, '2:09:09'], [39, '2:12:04'], [40, '2:17:11'],
	[41, '2:20:17'], [42, '2:23:04'], [43, '2:28:08'], [44, '2:31:06'], [45, '2:32:17'],
];

export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.forEach(([card, s], i) => {
	if (i < STARTS.length - 1) TIMING[card] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)};
});
export const TOTAL = tc(STARTS[STARTS.length - 1][1]);

// Speaker per card, from the Sheet's Character column.
export const B_CARDS = new Set([1, 3, 6, 8, 11, 15, 19, 25, 28, 33, 37, 41, 43]);

type Pt = [number, number];
const D = data as unknown as Record<string, Pt[]>;
const last = (p: Pt[]) => p[p.length - 1][1];
const lastT = (p: Pt[]) => p[p.length - 1][0];
const chg = (v: number) => `${v >= 100 ? '▲' : '▼'}${Math.abs(Math.round(v - 100))}%`;
const pct = (v: number) => (v === 100 ? '0%' : `${v > 100 ? '+' : '−'}${Math.abs(v - 100)}%`);
const span = (p: Pt[], t: number, from = p[0][0], to = lastT(p)) => from + t * (to - from);
// items appearing one after another, `step` frames apart, starting at `from`
const seq = (f: number, n: number, from: number, step: number, len = 12) =>
	Array.from({length: n}, (_, i) => ramp(f, from + i * step, from + i * step + len));

// Every price line is a BLS index with its 2019 average = 100, shown as the change since 2019.
const IDX = {y: [80, 180] as [number, number], ticks: [100, 120, 140, 160], fmt: pct};
const beef: Series = {color: C.blue, pts: D.beef, end: chg(last(D.beef))};

// Cards 6 to 11: beef against pork, chicken and all prices. Pork, chicken and all prices end within
// four points of each other, so their labels are stacked beside the lines with a colour dot each.
const others = [
	{key: 'chicken', name: 'Chicken', color: C.sky},
	{key: 'allPrices', name: 'All prices', color: C.gray},
	{key: 'pork', name: 'Pork', color: C.teal},
].sort((a, b) => last(D[b.key]) - last(D[a.key]));
const meats = (until: number, endO: number) => (
	<LineChart title="Prices of Chicken, Pork, and Beef" titleLines={2} {...IDX} until={until} right={210}
		series={[
			...others.map((s, i) => ({color: s.color, pts: D[s.key], name: s.name, end: chg(last(D[s.key])), endO, swatch: true, width: 6, dy: (i - 1) * 70 + 24})),
			{...beef, name: 'Beef', endO},
		]} />
);

// Cards 28 and 29: the same beef line, to its late-2021 peak and then down to the low that followed.
const PEAK = D.beef.reduce((b, p, i) => (p[0] < 2023 && p[1] > D.beef[b][1] ? i : b), 0);
const LOW = D.beef.reduce((b, p, i) => (i >= PEAK && p[0] < 2023.6 && p[1] < D.beef[b][1] ? i : b), PEAK);
const toPeak = D.beef.slice(0, PEAK + 1), dip = D.beef.slice(PEAK, LOW + 1);
const dipChart = (a: Partial<Series>, b: Partial<Series> | null) => (
	<LineChart title="Price of Beef" y={[80, 150]} ticks={[100, 120, 140]} fmt={pct} to={2022}
		series={[{color: C.gray, pts: toPeak, ...a}, ...(b ? [{color: C.blue, pts: dip, ...b}] : [])]} />
);

// Hay (cards 25 to 27): BLS hay price index, 3-month average, 2019 average = 100.
const HAY_PEAK = D.hay.reduce((b, p) => (p[1] > b[1] ? p : b));
const hay = (until: number, peakO: number, endO: number) => (
	<LineChart title="Price of Hay" axisTitle="Change since 2019" y={[80, 170]} ticks={[100, 125, 150]} fmt={pct}
		series={[{color: C.blue, pts: D.hay, until, end: chg(last(D.hay)), endO, dot: ramp(until, 2019.05, 2019.2)}]}
		over={({X, Y}: Scale) => (
			<g opacity={peakO}>
				<circle cx={X(HAY_PEAK[0])} cy={Y(HAY_PEAK[1])} r={11} fill={C.blue} stroke={C.plate} strokeWidth={4} />
				<T x={X(HAY_PEAK[0])} y={Y(HAY_PEAK[1]) - 26} fontSize={38} fontWeight={800} textAnchor="middle">{chg(HAY_PEAK[1])}</T>
			</g>
		)} />
);

// The herd since 2015 (cards 30 and 31): beef cows on January 1, million head (dairy cows left out). Drought shading is
// the share of the six Plains cattle states in severe drought that year; darker means more.
const recent = D.beefCows.filter((p) => p[0] >= 2015);
const herdRecent = (until: number, endO: number, drought: number) => (
	<LineChart title="US Cattle Herd" axisTitle="Beef cows, million, January 1" y={[26.5, 33]} ticks={[28, 30, 32]} from={2015} to={2026} until={until} right={150}
		xTicks={[2015, 2017, 2019, 2021, 2023, 2025].map((t) => ({t, label: `'${String(t).slice(2)}`}))}
		series={[{color: C.blue, pts: recent, end: `${last(recent).toFixed(0)}M`, endO, dot: ramp(until, 2015, 2015.3)}]}
		under={({X, yTop, yBot}: Scale) => (
			<g opacity={drought}>
				{D.plainsDrought.filter(([y]) => y <= lastT(recent)).map(([y, v]) => (
					<rect key={y} x={X(y)} y={yTop} width={X(y + 1) - X(y)} height={yBot - yTop} fill="#c2452d" fillOpacity={Math.min(0.75, (v / 50) * 0.75)} />
				))}
				<T x={X(2022.5)} y={yTop + 34} fontSize={26} textAnchor="middle">Drought</T>
			</g>
		)} />
);

// The herd since 1980 (cards 37 to 42). Peaks and troughs are the turning points in the data.
const TURNS: [number, boolean][] = [[1982, true], [1990, false], [1996, true], [2004, false], [2006, true], [2014, false], [2019, true]];
const herdAt = (y: number) => D.beefCows.find((p) => p[0] === y)![1];
const herdLong = (p: {chrome?: number; until?: number; endO?: number; turns?: number[]; guess?: number}) => (
	<LineChart title="US Herd Size" axisTitle="Beef cows, million, January 1" y={[21, 43]} ticks={[25, 30, 35, 40]} from={1980} to={2029} right={70} chrome={p.chrome ?? 1}
		xTicks={[1980, 1990, 2000, 2010, 2020, 2030].map((t) => ({t, label: String(t)}))}
		series={(p.until ?? Infinity) > 1980 ? [{color: C.blue, pts: D.beefCows, until: p.until, width: 7, end: `${last(D.beefCows).toFixed(0)}M`, endO: p.endO ?? 0, dy: -44}] : []}
		over={({X, Y}: Scale) => (
			<>
				{TURNS.map(([y, peak], i) => (
					<g key={y} opacity={p.turns?.[i] ?? 0}>
						<circle cx={X(y)} cy={Y(herdAt(y))} r={11} fill={peak ? C.ink : C.gray} stroke={C.plate} strokeWidth={4} />
						<T x={X(y)} y={Y(herdAt(y)) + (peak ? -22 : 44)} fontSize={26} textAnchor="middle" fill={C.muted}>{`'${String(y).slice(2)}`}</T>
					</g>
				))}
				{(p.guess ?? 0) > 0 && (() => {
					// A drawn guess, not data: a flattening dotted line from the latest count to 2028.
					const a: Pt = [lastT(D.beefCows), last(D.beefCows)], b: Pt = [2028, last(D.beefCows) - 0.3];
					return (
						<g opacity={ramp(p.guess!, 0, 0.5)}>
							<path d={`M${X(a[0])},${Y(a[1])} Q${X(2027)},${Y(b[1])} ${X(b[0])},${Y(b[1])}`} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="3 11" strokeLinecap="round" />
							<g opacity={ramp(p.guess!, 0.4, 1)}>
								<circle cx={X(b[0])} cy={Y(b[1])} r={13} fill="none" stroke={C.ink} strokeWidth={5} />
								<T x={X(b[0])} y={Y(b[1]) + 52} fontSize={30} fontWeight={800} textAnchor="middle">2028?</T>
							</g>
						</g>
					);
				})()}
			</>
		)} />
);

const CRITERIA = ['Can I feed her and offspring?', 'Is she worth more today or in future?', 'Do I have enough cash to wait?'];
const criteria = (n: number, p: {nums?: number[]; o?: number[]} = {}) => (
	<List title="Decision Criteria" rows={CRITERIA.map((r, i) => (i < n ? r : ''))} {...p} />
);
const decision = (sell: number, hold: number, later: number) => (
	<Decision title="Ranchers' Decision" sell={sell} hold={hold} later={later} labels={{sell: 'Sell now', hold: 'Hold'}} />
);

type Render = (f: number, dur: number) => React.ReactNode;
const END = 1e6;
const R: Record<number, Render> = {};
const hold = (k: number): Render => () => R[k](END, TIMING[k].dur);

// Hook: the beef price line alone, drawing for the whole card.
R[1] = (f, d) => <LineChart bare={1} chrome={0} y={IDX.y} series={[{...beef, endO: 0, until: span(D.beef, 0.04 + 0.96 * lin(f, 0, d - 3))}]} />;
R[2] = (f) => <LineChart title="Price of Beef" {...IDX} bare={1 - ramp(f, 0, 16)} chrome={ramp(f, 4, 20)} series={[{...beef, endO: ramp(f, 14, 28)}]} />;
R[3] = hold(2);
// Pounds of beef eaten per person each year (USDA ERS). The title is the Sheet's.
R[4] = (f) => (
	<Bars title="Beef Consumed per Person" note="Pounds per year" max={70} grow={seq(f, D.lbPerPerson.length, 8, 8, 16)}
		bars={D.lbPerPerson.map(([y, v]) => ({label: `'${String(y).slice(2)}`, value: v, text: v.toFixed(0)}))} />
);
R[5] = hold(4);
// All four lines draw together: to early 2020 on card 6, to the end of 2022 on card 7, to today on card 10.
R[6] = (f, d) => meats(2019.05 + 1.2 * lin(f, 10, d), 0);
R[7] = (f) => meats(2020.25 + 2.75 * lin(f, 0, 100), 0);
R[8] = hold(7);
R[9] = hold(7);
R[10] = (f) => meats(2023 + (lastT(D.beef) - 2023) * lin(f, 6, 96), ramp(f, 94, 108));
R[11] = hold(10);
// 622 dots, one per 1,000 farms with beef cows (2022 Census of Agriculture: 622,162).
R[12] = (f, d) => <DotGrid title="US Cattle Ranchers" count={622} shown={lin(f, 6, d - 4)} keyText="Each dot is 1,000 farms" />;
R[13] = (f) => <DotGrid title="US Cattle Ranchers" count={622} shown={1} keyText="Each dot is 1,000 farms" big={ramp(f, 128, 142)} bigText="47" bigLabel="Average herd size" />;
// The decision: sell now (16), hold (17), sell the offspring in about three years (18).
R[16] = (f) => decision(lin(f, 6, 50), 0, 0);
R[17] = (f) => decision(1, lin(f, 8, 90), 0);
R[18] = (f) => decision(1, 1, lin(f, 50, 100));
R[19] = hold(18);
R[20] = (f) => criteria(0, {nums: seq(f, 3, 8, 12)});
R[21] = (f) => criteria(1, {o: [ramp(f, 14, 26)]});
R[22] = (f) => criteria(2, {o: [1, ramp(f, 14, 26)]});
R[23] = hold(22);
R[24] = (f) => criteria(3, {o: [1, 1, ramp(f, 16, 28)]});
// Hay: to the start of 2020 on card 25, to the 2022 peak on card 26, to today on card 27.
R[25] = (f, d) => hay(2019.05 + 1.0 * lin(f, 8, d), 0, 0);
R[26] = (f) => hay(2020.05 + (HAY_PEAK[0] - 2020.05) * lin(f, 0, 95), ramp(f, 93, 105), 0);
R[27] = (f) => hay(HAY_PEAK[0] + (lastT(D.hay) - HAY_PEAK[0]) * lin(f, 6, 110), 1, ramp(f, 108, 120));
// The dip: the beef line to its peak (28), then down to the low (29).
R[28] = (f) => dipChart({until: span(toPeak, lin(f, 8, 85)), dot: 1}, null);
R[29] = (f) => dipChart({dot: 1 - ramp(f, 6, 12)}, {until: span(dip, lin(f, 8, 40)), end: `▼${((1 - D.beef[LOW][1] / D.beef[PEAK][1]) * 100).toFixed(0)}%`, endO: ramp(f, 38, 50)});
R[30] = (f) => herdRecent(span(recent, lin(f, 8, 120)), ramp(f, 118, 130), 0);
R[31] = (f) => herdRecent(Infinity, 1, ramp(f, 70, 95));
// Time from keeping a female to more meat (USDA ERS sector pages; arithmetic in docs/beef.md).
R[32] = (f) => (
	<HBars title="Lag Effect Not as Pronounced in Other Meat Animals" titleLines={2} note="Time from keeping a female to more meat" max={36}
		grow={[ramp(f, 14, 50), ramp(f, 62, 86), ramp(f, 74, 98)]}
		rows={[
			{label: 'Cattle', value: 36, text: 'About 3 years'},
			{label: 'Hogs', value: 10, text: 'About 10 months', color: C.gray},
			{label: 'Chickens', value: 2, text: 'Under 2 months', color: C.gray},
		]} />
);
R[33] = hold(32);
// Cattle imported from Mexico each month: through 2024 on card 34, 2025 on from card 35.
const mexico = (until: number) => <MonthBars title="Mexican Cattle Imports" axisTitle="Thousand head a month" pts={D.mexico} max={170} ticks={[50, 100, 150]} from={2019} to={2026} until={until} />;
R[34] = (f) => mexico(2019 + 6 * lin(f, 8, 110));
R[35] = (f) => mexico(2025 + (lastT(D.mexico) + 0.2 - 2025) * lin(f, 4, 70));
R[36] = hold(35);
// The herd since 1980: axes (37), the line starts (38), runs to today (39), turning points (40), a guess at 2028 (42).
R[37] = (f) => herdLong({chrome: ramp(f, 4, 22), until: 1980});
R[38] = (f, d) => herdLong({until: 1980 + 16 * lin(f, 4, d)});
R[39] = (f) => herdLong({until: 1996 + (lastT(D.beefCows) - 1996) * lin(f, 0, 120), endO: ramp(f, 118, 130)});
R[40] = (f) => herdLong({endO: 1, turns: seq(f, TURNS.length, 10, 9, 10)});
R[41] = hold(40);
R[42] = (f) => herdLong({endO: 1, turns: TURNS.map(() => 1), guess: lin(f, 40, 110)});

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
	const fadeOut = NEXT.has(card) ? 1 : 1 - ramp(f, dur - FADE, dur);
	return (
		<AbsoluteFill>
			<Plate opacity={fadeIn * fadeOut}>
				{prev !== undefined && f < FADE && <Layer>{R[prev](END, TIMING[prev].dur)}</Layer>}
				<Layer opacity={prev !== undefined ? ramp(f, 0, FADE) : 1}>{R[card](f, dur)}</Layer>
			</Plate>
		</AbsoluteFill>
	);
};
