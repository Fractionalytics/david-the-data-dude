// Beef Reel 2 (DDD22): one composition per storyboard card, timed to David's Start column (Sheet
// "DDD22 Beef Inflation 2", tab "Script v5", read 2026-12-15). Start times are M:SS:FF at 30 fps;
// cards under a minute are written SS:FF. Each card runs until the next card starts and opens on the
// previous card's end state, so back-to-back clips cut together cleanly.
//
// Cues inside a card are ESTIMATES: the Sheet gives only each card's start, so each cue sits where
// its phrase falls in the line. Cards 3, 4, 20-22, 27 and 28 have no clip (the Sheet: logos, news
// screenshots, the previous Reel); card 8 is not in the script.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bars, BuyingPower, Callout, Chain, LineChart, Scale, Series, SignedBars, T, lin, ramp} from './charts';
import {C, Layer, Plate} from './look';
import data from './data.json';

const tc = (s: string) => {
	const p = s.split(':').map(Number);
	const [m, ss, ff] = p.length === 3 ? p : [0, p[0], p[1]];
	return (m * 60 + ss) * 30 + ff;
};

// Cards in Sheet order: [card, Start]. Card 36 (no script) only marks the end.
const STARTS: [number, string][] = [
	[1, '0:00:00'], [2, '2:01'], [3, '6:27'], [4, '9:13'], [5, '15:02'], [6, '17:14'], [7, '22:11'], [9, '27:24'],
	[10, '30:24'], [11, '35:00'], [12, '39:21'], [13, '46:29'], [14, '48:13'], [15, '53:18'], [16, '58:08'], [17, '1:00:20'],
	[18, '1:02:25'], [19, '1:09:17'], [20, '1:12:20'], [21, '1:16:16'], [22, '1:20:00'], [23, '1:25:23'], [24, '1:35:04'], [25, '1:38:24'],
	[26, '1:43:23'], [27, '1:45:21'], [28, '1:51:14'], [29, '1:51:26'], [30, '1:56:05'], [31, '2:00:09'], [32, '2:04:11'], [33, '2:07:14'],
	[34, '2:09:21'], [35, '2:14:17'], [36, '2:16:05'],
];

export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.forEach(([card, s], i) => {
	if (i < STARTS.length - 1) TIMING[card] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)};
});
export const TOTAL = tc(STARTS[STARTS.length - 1][1]);

// Speaker per card, from the Sheet's Character column.
export const B_CARDS = new Set([1, 3, 6, 8, 11, 13, 17, 21, 24, 27, 29, 33]);

type Pt = [number, number];
const D = data as unknown as Record<string, Pt[]>;
const mid = (p: Pt[]) => p.map(([t, v]) => [t + 0.5, v] as Pt); // annual values sit mid-year
const at = (p: Pt[], y: number) => p.find((q) => q[0] === y)![1];
const between = (p: Pt[], a: number, b: number) => p.filter(([t]) => t >= a && t <= b);
const decades = (a: number, b: number, step = 10) => Array.from({length: Math.floor((b - a) / step) + 1}, (_, i) => a + i * step).map((t) => ({t: t + 0.5, label: String(t)}));

// ---- Farm-to-wholesale spread: cards 1-2, 9-12, 16-18, 25 ----
// ERS, 2026 cents per retail lb of Choice beef, calendar-year averages (2026: January to November).
// The line is drawn in eras; the era the card is about is amber and the ones before it gray.
const SP = mid(D.spread);
const ERAS: [number, number][] = [[1980, 2015], [2015, 2019], [2019, 2022], [2022, 2026]];
const spreadAt = (y: number) => at(D.spread, y);
const cents = (y: number) => `${Math.round(spreadAt(y))}¢`;
type SpreadState = {era: number; until: number; hook?: boolean; labels?: Record<number, number>; trend?: number};
const spread = ({era, until, hook, labels = {}, trend = 0}: SpreadState) => {
	const series: Series[] = ERAS.map(([a, b], i) => ({
		color: hook || i === era ? C.blue : C.gray, pts: between(SP, a + 0.5, b + 0.5), width: hook || i === era ? 8 : 6,
		dot: 0, until,
	}));
	// Least-squares trend of 1980-2015 (card 12: "the overall trend drifts downward").
	const e = between(D.spread, 1980, 2015), n = e.length;
	const mx = e.reduce((s, p) => s + p[0], 0) / n, my = e.reduce((s, p) => s + p[1], 0) / n;
	const k = e.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / e.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
	const fit = (x: number) => my + k * (x - mx);
	return (
		<LineChart title="Farm-to-Wholesale Spread" axisTitle="Cents per retail lb, 2026 dollars" y={[0, 210]} ticks={[50, 100, 150, 200]} fmt={(v) => `${v}¢`}
			from={1980} to={2026} right={70} xTicks={decades(1980, 2020)} series={series}
			over={({X, Y}: Scale) => (
				<>
					{trend > 0 && (
						<line x1={X(1980.5)} y1={Y(fit(1980))} x2={X(1980.5 + 35 * trend)} y2={Y(fit(1980 + 35 * trend))} stroke={C.ink} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
					)}
					{Object.entries(labels).map(([y, o]) => {
						const yr = Number(y);
						const right = yr === 2026;
						return <Callout key={y} x={X(yr + 0.5)} y={Y(spreadAt(yr))} text={cents(yr)} o={o} dot={C.ink} dy={yr === 2015 || right ? 50 : -26} anchor={right || (yr === 2019 && era > 1) ? 'end' : yr === 1980 ? 'start' : 'middle'} />;
					})}
				</>
			)} />
	);
};

// ---- Concentration: cards 5-6. Top four's share of steer and heifer slaughter (GIPSA, AMS). ----
const CONC = mid(D.conc);
const conc = (until: number, endO: number) => (
	<LineChart title="Concentration of Four Largest Beef Packers" titleLines={2} axisTitle="Share of steers and heifers bought" y={[0, 100]} ticks={[25, 50, 75, 100]} fmt={(v) => `${v}%`}
		from={1980} to={2024} right={120} xTicks={decades(1980, 2020)}
		series={[{color: C.blue, pts: CONC, until, end: `${Math.round(CONC[CONC.length - 1][1])}%`, endO, dot: ramp(until, 1980.6, 1981)}]}
		over={({X, Y}: Scale) => <Callout x={X(1980.5)} y={Y(CONC[0][1])} text={`${Math.round(CONC[0][1])}%`} anchor="start" dy={50} o={ramp(until, 1980.6, 1982)} />} />
);

// ---- Herd: cards 13-14. Beef cows on January 1, million head (USDA NASS), 2000-2019. ----
const COWS = mid(between(D.cows, 2000, 2019));
const herd = (grayUntil: number, amberUntil: number, labels: number) => (
	<LineChart title="Size of Beef Herd" axisTitle="Beef cows, million, January 1" y={[27, 35]} ticks={[28, 30, 32, 34]} from={2000} to={2019} right={60}
		xTicks={[2000, 2005, 2010, 2015].map((t) => ({t: t + 0.5, label: String(t)}))}
		series={[
			{color: C.gray, pts: between(COWS, 2000, 2014.5), until: grayUntil, width: 6, dot: 0},
			{color: C.blue, pts: between(COWS, 2014.5, 2019.5), until: amberUntil, dot: 0},
		]}
		over={({X, Y}: Scale) => (
			<>
				<Callout x={X(2014.5)} y={Y(at(D.cows, 2014))} text={`${at(D.cows, 2014).toFixed(1)}M`} dy={52} o={labels} dot={C.ink} />
				<Callout x={X(2019.5)} y={Y(at(D.cows, 2019))} text={`${at(D.cows, 2019).toFixed(1)}M`} anchor="end" dy={-26} o={labels} dot={C.ink} />
				<g opacity={labels}>
					<line x1={X(2012.5)} x2={X(2012.5)} y1={Y(34.6)} y2={Y(at(D.cows, 2012)) - 18} stroke={C.muted} strokeWidth={3} strokeDasharray="3 8" />
					<T x={X(2012.5)} y={Y(34.6) - 8} fontSize={26} textAnchor="middle" fill={C.muted}>2012 drought</T>
				</g>
			</>
		)} />
);

// ---- Capacity: card 15. Unused packing capacity, %, read off ERS's chart (Texas A&M 2021 data). ----
const capacity = (grow: (t: number) => number, zones: number) => (
	<SignedBars title="Unused Packing Capacity" axisTitle="Unused plant capacity" pts={D.capacity} from={2005} to={2020} y={[-8, 10]} ticks={[-5, 0, 5, 10]}
		fmt={(v) => `${v}%`} xTicks={[2005, 2010, 2015, 2020]} grow={grow} color={(t) => (t >= 2016 ? C.blue : C.gray)}
		zoneLabels={{above: 'Spare capacity', below: 'Short of capacity', o: zones}} />
);

// ---- Tyson: cards 19 and 26. Beef segment operating income, $ billion, fiscal years, not inflation-adjusted. ----
const usd = (v: number) => `${v < 0 ? '−' : ''}$${Math.abs(v).toFixed(1)}B`;
const PANDEMIC = [2020, 2021, 2022], LOSSES = [2023, 2024, 2025, 2026];
const tyson = (p: {to: number; grow: (t: number) => number; focus: 'pandemic' | 'losses'; labelO: number}) => (
	<SignedBars title="Tyson Profits from Beef" axisTitle="Operating income, fiscal year" pts={D.tyson} from={2010} to={p.to} y={[-2, 3.5]} ticks={[-1, 0, 1, 2, 3]}
		fmt={(v) => (v === 0 ? '$0' : `${v < 0 ? '−' : ''}$${Math.abs(v)}B`)} xTicks={[2010, 2014, 2018, 2022, 2026]} grow={p.grow}
		color={(t) => ((p.focus === 'pandemic' ? PANDEMIC : LOSSES).includes(t) ? C.blue : C.gray)}
		labels={(p.focus === 'pandemic' ? [2021] : [2026]).map((t) => ({t, text: usd(at(D.tyson, t)), o: p.labelO}))} />
);

// ---- Iowa State: cards 23-24. Moschini & Smith (CARD 25-WP-673), calibrated to 2022 data: a markdown of
// $3.69 per cwt live, 2.6% of the fed cattle price; about $55 on a 1,500-lb steer ($3.69 x 15). Its sources,
// as points of the 2.6: plant location 54% (1.4), contracts 40% (1.0), owning several plants 6% (0.16).
// A breakup only touches the last one, so card 24 turns it amber as the breakup question is asked.
const IOWA_PARTS = [{label: 'Plant location', value: 2.6 * 0.54}, {label: 'Contracts', value: 2.6 * 0.4}, {label: 'Owning several plants', value: 2.6 * 0.06}];
const iowa = (big: number, split: number, hi: number) => (
	<BuyingPower title="Impact of Packers' Buying Power" bigText="2.6%" bigLabel="Lower fed cattle price, 2022" perHead="About $55 on a 1,500-lb steer"
		big={big} split={split} hi={hi} parts={IOWA_PARTS} unit="pts" />
);

// ---- Ranchers: cards 29-33. Cow-calf returns per cow (ERS), 2025 dollars, 1996-2025. ----
// "All costs" adds ERS's allocated overhead: in 2025, $1,076 a cow, of which unpaid family labor $570 and
// capital recovery on machinery and equipment $383; owned land is only $1.87 (data/raw/ers-cow-calf/cow-calf.csv).
const OP = mid(D.ranchOp), TOT = mid(D.ranchTotal);
const money = (v: number) => `${v < 0 ? '−' : ''}$${Math.abs(v)}`;
const ranch = (opUntil: number, opO: number, totUntil: number, totO: number) => (
	<LineChart title="Cattle Rancher Profit per Cow" axisTitle="2025 dollars" y={[-1200, 900]} ticks={[-1000, -500, 0, 500]} fmt={(v) => (Math.abs(v) >= 1000 ? `${v < 0 ? '−' : ''}$${Math.abs(v) / 1000}K` : money(v))}
		from={1996} to={2025} right={70} xTicks={[2000, 2010, 2020].map((t) => ({t: t + 0.5, label: String(t)}))}
		series={[
			...(totUntil > 1996 ? [{color: C.gray, pts: TOT, until: totUntil, width: 6, dot: 0} as Series] : []),
			{color: C.blue, pts: OP, until: opUntil, dot: 0},
		]}
		under={({X, Y}: Scale) => <line x1={X(1996)} x2={X(2026)} y1={Y(0)} y2={Y(0)} stroke={C.muted} strokeWidth={3} />}
		over={({X, Y}: Scale) => (
			<>
				<Callout x={X(2025.5)} y={Y(741)} text="$741" anchor="end" o={opO} dot={C.blue} />
				<T x={X(1997)} y={Y(640)} fontSize={28} fill={C.blue} opacity={opO}>Over operating costs</T>
				<Callout x={X(2025.5)} y={Y(-335)} text="−$335" anchor="end" dy={-22} o={totO} dot={C.ink} />
				<g opacity={totO}>
					<T x={X(1998.5)} y={Y(-360)} fontSize={28} fill={C.muted}>Over all costs</T>
					<T x={X(1998.5)} y={Y(-360) + 26} fontSize={22} fill={C.muted}>incl. unpaid family labor</T>
					<T x={X(1998.5)} y={Y(-360) + 50} fontSize={22} fill={C.muted}>and equipment wear</T>
				</g>
			</>
		)} />
);

// ---- Ranchers' age: cards 34-35. Share of producers on beef cattle farms aged 65 or older, 2017 and 2022,
// Census of Agriculture Table 75 (34.4% and 38.8%). Up to four producers per farm. The number aged 65+
// barely moved (365,067 -> 361,359); the share rose because the under-65s fell 18% (694,745 -> 569,321).
const ages = (grow: number[]) => (
	<Bars title="Cattle Ranchers" note="Share aged 65 or older" max={50} grow={grow}
		bars={D.age65.map(([y, v], i) => ({label: String(y), value: v, text: `${Math.round(v)}%`, color: i ? C.blue : C.gray}))} />
);

type Render = (f: number, dur: number) => React.ReactNode;
const END = 1e6;
const R: Record<number, Render> = {};
const hold = (k: number): Render => () => R[k](END, TIMING[k].dur);
const yearsTo = (a: number, b: number, f: number, f0: number, f1: number) => a + (b - a) * lin(f, f0, f1);

// Hook: the whole spread, 1980 to 2026, in amber, in the card's two seconds.
R[1] = (f, d) => spread({era: -1, hook: true, until: yearsTo(1980.5, 2026.6, f, 2, d - 6), labels: {1980: ramp(f, 4, 14), 2021: ramp(f, d - 14, d - 6), 2026: ramp(f, d - 8, d)}});
R[2] = hold(1);
R[5] = (f) => conc(yearsTo(1980.5, 2024.6, f, 6, 60), ramp(f, 58, 68));
R[6] = hold(5);
R[7] = (f) => (
	<Chain shown={3 * lin(f, 4, 90)} hi={ramp(f, 96, 110)}
		steps={[{name: 'Ranchers', sub: 'Raise the calves'}, {name: 'Feedlots', sub: 'Fatten the cattle'}, {name: 'Packers', sub: 'Buy the cattle, sell the beef'}]} />
);
// The spread again, built up era by era.
R[9] = (f, d) => spread({era: 0, until: yearsTo(1980.5, 2015.5, f, 10, d - 4)});
R[10] = hold(9);
R[11] = hold(9);
R[12] = (f) => spread({era: 0, until: 2015.5, labels: {1980: ramp(f, 30, 42), 2015: ramp(f, 54, 66)}, trend: lin(f, 70, 140)});
R[13] = (f, d) => herd(yearsTo(2000.5, 2014.5, f, 4, d), 0, 0);
R[14] = (f) => herd(Infinity, yearsTo(2014.5, 2019.5, f, 10, 90), ramp(f, 88, 100));
R[15] = (f) => capacity((t) => ramp(f, 4 + (t - 2005) * 5, 16 + (t - 2005) * 5), ramp(f, 90, 102));
R[16] = (f, d) => spread({era: 1, until: yearsTo(2015.5, 2019.5, f, 6, d - 6), labels: {2015: 1, 2019: ramp(f, d - 12, d - 2)}});
R[17] = (f, d) => spread({era: 2, until: yearsTo(2019.5, 2022.5, f, 6, d - 2), labels: {2019: 1}});
R[18] = (f) => spread({era: 2, until: 2022.5, labels: {2019: 1, 2021: ramp(f, 10, 22)}});
R[19] = (f) => tyson({to: 2022, focus: 'pandemic', grow: (t) => ramp(f, 4 + (t - 2010) * 3, 16 + (t - 2010) * 3), labelO: ramp(f, 50, 62)});
R[23] = (f) => iowa(ramp(f, 40, 54), 0, 0);
R[24] = (f) => iowa(1, lin(f, 4, 70), ramp(f, 72, 86));
R[25] = (f, d) => spread({era: 3, until: yearsTo(2022.5, 2026.6, f, 30, d - 6), labels: {2021: 1, 2026: ramp(f, d - 12, d - 2)}});
R[26] = (f) => tyson({to: 2022 + 4 * lin(f, 0, 20), focus: 'losses', grow: (t) => (t <= 2022 ? 1 : ramp(f, 16 + (t - 2023) * 5, 28 + (t - 2023) * 5)), labelO: ramp(f, 40, 50)});
R[29] = (f, d) => ranch(yearsTo(1996.5, 2025.6, f, 6, d - 6), ramp(f, d - 10, d), 0, 0);
R[30] = hold(29);
R[31] = (f) => ranch(Infinity, 1, yearsTo(1996.5, 2025.6, f, 6, 90), ramp(f, 86, 98));
R[32] = hold(31);
R[33] = hold(31);
R[34] = (f) => ages([ramp(f, 6, 30), ramp(f, 40, 70)]);
R[35] = hold(34);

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

// The last frame of a card: the panel at full opacity, for review stills.
export const EndState: React.FC<{card: number}> = ({card}) => (
	<AbsoluteFill><Plate><Layer>{R[card](END, TIMING[card].dur)}</Layer></Plate></AbsoluteFill>
);
