// Coffee Reel (DDD24): one composition per storyboard card, timed to David's Start column (Sheet
// "DDD24 Coffee Inflation Script", tab "Script v2", read 2026-12-23), M:SS:FF at 30 fps. Each card
// runs until the next one starts and opens on the previous card's end state, so clips cut together.
//
// Cues inside a card are ESTIMATES: the Sheet gives only each card's start, so each cue sits where its
// phrase falls in the line. Visuals: the Sheet's Video column plus docs/coffee-visual-plan.md.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import data from './data.json';
import {C, Layer, PH, Plate, Title} from './look';
import {Curves, Line, Lines, MapView, SouthAmerica, Stock, T, Tariff, lin, ramp} from './charts';

export const tc = (s: string) => {
	const p = s.split(':').map(Number);
	const [m, ss, ff] = p.length === 3 ? p : [0, p[0], p[1]];
	return (m * 60 + ss) * 30 + ff;
};
// Card 31 (no visual) only marks the end of card 30.
const STARTS: [number, string][] = [
	[1, '1:09'], [2, '5:14'], [3, '9:26'], [4, '12:01'], [5, '15:15'], [6, '20:13'], [7, '21:19'], [8, '24:08'], [9, '27:28'],
	[10, '30:15'], [11, '34:14'], [12, '39:05'], [13, '42:09'], [14, '43:29'], [15, '46:11'], [16, '49:11'], [17, '53:06'],
	[18, '54:01'], [19, '56:17'], [20, '59:12'], [21, '1:01:04'], [22, '1:03:20'], [23, '1:06:25'], [26, '1:08:13'], [27, '1:11:29'],
	[28, '1:17:19'], [29, '1:19:24'], [30, '1:25:21'], [31, '1:30:06'],
];
export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.slice(0, -1).forEach(([c, s], i) => { TIMING[c] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)}; });
export const TOTAL = tc('1:30:06');
export const RECORDING_END = tc('1:37:11'); // the full clip runs as long as the recording
export const B_CARDS = new Set([1, 3, 5, 10, 12, 17, 22, 28]);

export const SINCE = 'Change since December 2019';
export type R1 = (f: number, dur: number) => React.ReactNode;
export const END = 1e6; // a card's end state
const R: Record<number, R1> = {};
const hold = (c: number): R1 => () => R[c](END, TIMING[c].dur);

// ---- Shelf, inflation, factory: cards 1 to 5 ----
export const shelfLine: Line = {pts: data.shelf, color: C.shelf, value: '▲54%', name: 'Shelf'};
const cpi: Line = {pts: data.all_items, color: C.cream, value: '▲31%', name: 'Inflation', dotted: true};
export const factory: Line = {pts: data.factory, color: C.factory, value: '▲92%', name: 'Factory'};
export const beans: Line = {pts: data.beans, color: C.beans, value: '▲105%', name: 'Beans'};

export const shelf = (draw: number, label: number, cDraw: number, cLabel: number) => (
	<><Title text="Coffee Shelf Prices" sub={SINCE} /><Lines lines={[{...cpi, draw: cDraw, labelO: cLabel}, {...shelfLine, draw, labelO: label}]} max={70} ticks={[0, 20, 40, 60]} /></>
);
R[1] = (f) => shelf(lin(f, 4, 92), ramp(f, 88, 100), 0, 0);
R[2] = (f) => shelf(1, 1, lin(f, 58, 104), ramp(f, 100, 112)); // "while inflation is 31%"
R[3] = hold(2);
R[4] = (f) => (
	<><Title text="Coffee Factory and Shelf Prices" sub={SINCE} /><Lines lines={[{...factory, draw: lin(f, 12, 80), labelO: ramp(f, 76, 88)}, shelfLine]} max={100} ticks={[0, 25, 50, 75, 100]} /></>
);
R[5] = hold(4);

// ---- Tariff in cents: cards 6 to 9 ----
export const tariff = (p: React.ComponentProps<typeof Tariff>) => (<><Title text="American Coffee Tariff" sub="Cents per pound of roasted coffee" /><Tariff {...p} /></>);
R[6] = (f) => tariff({grow: lin(f, 2, 32)});
R[7] = (f) => tariff({avgLine: lin(f, 26, 50), avg: ramp(f, 46, 56)}); // "averaged 44 cents"
R[8] = (f) => tariff({avgLine: f < 12 ? 1 - ramp(f, 0, 10) : 0, avg: 1 - ramp(f, 0, 6), peak: ramp(f, 20, 34), month: ramp(f, 34, 46), peakO: ramp(f, 72, 82)}); // "at 74 cents"
R[9] = (f) => tariff({peak: 1 - ramp(f, 24, 36), month: 1 - ramp(f, 24, 32), peakO: 1 - ramp(f, 24, 32), exempt: ramp(f, 24, 36), exemptO: ramp(f, 34, 46)}); // "got exempted"

// ---- Main chart: cards 10 to 14, 28, 29. One geometry throughout, so states dissolve in place ----
export const chain = {max: 210, min: -20, ticks: [0, 50, 100, 150, 200], right: 285};
const FAC: Line = {...factory, inline: true, dy: 8}, SHE: Line = {...shelfLine, inline: true, dy: 8};
export const BEA: Line = {...beans, inline: true, dy: -18};
export const value = (draw: number, label: number, t: number) => (
	<><Title text="Coffee Value Chain" sub={SINCE} />
		<Lines {...chain} lines={[FAC, SHE, {...BEA, draw, labelO: label, width: 8 - 3 * t}]} tariff={t}
			over={(X, Y) => <T x={X(2026.1)} y={Y(188)} fontSize={32} fontWeight={800} opacity={ramp(t, 0.8, 1)}>Tariff on top</T>} /></>
);
R[10] = (f) => value(lin(f, 14, 88), ramp(f, 84, 96), 0);
R[11] = (f) => value(1, 1, lin(f, 92, 122)); // "that rise predates the tariffs"
R[12] = hold(11);
R[13] = hold(11);
R[14] = (f) => {
	const d = ramp(f, 4, 18);
	return (
		<><Title text="World Market Price of Beans" sub={SINCE} />
			<Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...shelfLine, value: undefined, dim: d, dy: 8}, {...BEA, labelO: 1}]} tariff={1} tariffO={1 - d} /></>
	);
};

// ---- Supply and demand (a drawing, not data): card 15 ----
R[15] = (f) => <><Title text="Supply and Demand" /><Curves lines={lin(f, 2, 28)} shift={ramp(f, 44, 74)} /></>;

// ---- Maps: cards 16 to 23 ----
export const world = (title: string, l: number[]) => (<><MapView id="world" top={PH > 700 ? 88 : 40} lit={{Brazil: l[0], Colombia: l[1], Vietnam: l[2], Indonesia: l[3]}} /><Title text={title} /></>);
R[16] = (f) => world('Major Coffee-Growing Regions', [18, 36, 54, 72].map((a) => ramp(f, a, a + 14)));
export const south = (p: React.ComponentProps<typeof SouthAmerica>) => <><SouthAmerica {...p} /><Title text="South America" /></>;
R[17] = (f) => south({brazil: ramp(f, 6, 18), states: 0});
R[18] = (f) => south({brazil: 1, states: ramp(f, 8, 24)}); // "arabica region"
R[19] = hold(18);
R[20] = (f) => south({brazil: 1 - ramp(f, 4, 18), states: 1, zoom: ramp(f, 0, 24), colombia: ramp(f, 4, 18), departments: ramp(f, 18, 30)});
R[21] = (f) => <><MapView id="asia" lit={{Vietnam: ramp(f, 4, 16), Indonesia: ramp(f, 18, 30)}} /><Title text="Asia" /></>;
R[22] = () => world('South America, Asia', [1, 1, 1, 1]);
R[23] = hold(22);

// ---- Stockpiles: cards 26, 27, 30 ----
export const stock = (p: React.ComponentProps<typeof Stock>) => (<><Title text="Coffee Stockpiles" sub="Weeks of world coffee use, by crop year" /><Stock {...p} /></>);
R[26] = (f) => stock({grow: (i) => ramp(f, 6 + i * 9, 26 + i * 9)});
// "so many temporary supply shocks in succession": 2022 to 2026 light one at a time.
R[27] = (f) => stock({lit: (i) => Math.max(1 - ramp(f, 4, 14), i >= 2 ? ramp(f, 30 + (i - 2) * 20, 42 + (i - 2) * 20) : 0)});
R[30] = (f) => stock({lit: () => 0, forecast: ramp(f, 72, 100)}); // "only beginning to recover"

// ---- Main chart again: cards 28, 29 ----
R[28] = (f) => {
	const d = ramp(f, 6, 20);
	return <><Title text="Coffee Value Chain" sub={SINCE} /><Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...beans, value: undefined, dim: d, dy: -14}, shelfLine]} /></>;
};
const top = (p: number[][]) => p.reduce((a, b) => (b[1] > a[1] ? b : a));
// b/s: ring on the peak, Drop: the fall drawn, Hide: the old label goes, On: the new one comes.
type Drops = {b: number; bDrop: number; bHide: number; bOn: number; s: number; sDrop: number; sHide: number; sOn: number};
export const drops = ({b, bDrop, bHide, bOn, s, sDrop, sHide, sOn}: Drops) => {
	const fall = (pts: number[][], ring: number, drop: number) => (X: (t: number) => number, Y: (v: number) => number) => {
		const [t, v] = top(pts), [t1, v1] = pts[pts.length - 1];
		return ring > 0 && (
			<g opacity={ring}>
				<circle cx={X(t)} cy={Y(v)} r={13} fill="none" stroke={C.ink} strokeWidth={5} />
				{drop > 0 && <line x1={X(t) + 13} x2={X(t1) + 2} y1={Y(v)} y2={Y(v)} stroke={C.ink} strokeWidth={4} strokeDasharray="1 9" strokeLinecap="round" opacity={drop} />}
				{drop > 0 && <line x1={X(t1)} x2={X(t1)} y1={Y(v)} y2={Y(v + (v1 - v) * drop)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />}
			</g>
		);
	};
	return (
		<><Title text="Coffee Value Chain" sub={SINCE} />
			<Lines {...chain}
				lines={[
					{...factory, value: undefined, name: undefined, dim: 1},
					{...beans, value: undefined, dim: 1 - b, dy: -14, labelO: 1 - bHide},
					{...shelfLine, labelO: 1 - sHide},
				]}
				over={(X, Y) => (
					<>
						{fall(data.beans, b, bDrop)(X, Y)}{fall(data.shelf, s, sDrop)(X, Y)}
						<g opacity={bOn}><T x={X(2026.875) + 20} y={Y(105)} fontSize={44} fontWeight={800}>▼22%</T><T x={X(2026.875) + 20} y={Y(105) + 30} fontSize={26} fill={C.muted}>Beans, from peak</T></g>
						<g opacity={sOn}><T x={X(2026.875) + 20} y={Y(54) + 8} fontSize={44} fontWeight={800}>▼5%</T><T x={X(2026.875) + 20} y={Y(54) + 38} fontSize={26} fill={C.muted}>Shelf, from peak</T></g>
					</>
				)}
			/></>
	);
};
R[29] = (f) => drops({b: ramp(f, 36, 48), bDrop: lin(f, 60, 84), bHide: ramp(f, 72, 80), bOn: ramp(f, 80, 92), s: ramp(f, 116, 126), sDrop: lin(f, 130, 146), sHide: ramp(f, 134, 142), sOn: ramp(f, 142, 154)});

export const CARDS = Object.keys(R).map(Number);
const PREV: Record<number, number | undefined> = {};
CARDS.forEach((c, i) => { PREV[c] = CARDS[i - 1]; });
const FADE = 8;

export const Card: React.FC<{card: number}> = ({card}) => {
	const f = useCurrentFrame();
	const {dur} = TIMING[card];
	const prev = PREV[card];
	// Card 1 is the hook, so its panel is there from the first frame. The panel fades out on the last card.
	const o = card === CARDS[CARDS.length - 1] ? 1 - ramp(f, dur - FADE, dur) : 1;
	return (
		<AbsoluteFill>
			<Plate opacity={o}>
				{prev !== undefined && f < FADE && <Layer>{R[prev](END, TIMING[prev].dur)}</Layer>}
				{/* Card 20 starts from the Brazil map itself, so it needs no dissolve. */}
				<Layer opacity={prev !== undefined && card !== 20 ? ramp(f, 0, FADE) : 1}>{R[card](f, dur)}</Layer>
			</Plate>
		</AbsoluteFill>
	);
};
export const EndState: React.FC<{card: number}> = ({card}) => (
	<AbsoluteFill><Plate><Layer>{R[card](END, TIMING[card].dur)}</Layer></Plate></AbsoluteFill>
);
