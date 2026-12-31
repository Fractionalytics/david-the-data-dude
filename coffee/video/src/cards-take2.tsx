// Take 2 (DDD24, two characters): the same charts as src/cards.tsx on a solid cream background, timed to the
// Start column of Sheet tab "Script v3" (read 2026-12-30), M:SS:FF at 30 fps. Used when REMOTION_TAKE=2.
// Each clip is cream down to y 930 and transparent below, so it lies over the footage at full size.
// Cues inside a card are ESTIMATES, placed where the phrase falls in the line.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Plate, TAKE2, Title} from './look';
import {Curves, Lines, MapView, lin, ramp} from './charts';
import {BEA, END, R1, SINCE, beans, chain, drops, factory, shelf, shelfLine, south, stock, tariff, tc, value, world} from './cards';

// 34 only marks the end: it has a Start time but no script.
const STARTS: [number, string][] = [
	[1, '0:00'], [2, '1:20'], [3, '7:13'], [4, '9:22'], [5, '14:03'], [6, '18:13'], [7, '19:10'], [8, '22:20'], [9, '26:21'],
	[10, '28:27'], [11, '32:13'], [14, '37:25'], [15, '41:09'], [16, '43:01'], [17, '45:12'], [18, '49:01'], [19, '52:22'],
	[20, '53:15'], [21, '56:06'], [22, '59:00'], [23, '1:00:16'], [24, '1:03:03'], [25, '1:06:10'], [26, '1:08:21'],
	[27, '1:14:19'], [28, '1:19:29'], [29, '1:21:21'], [30, '1:27:24'], [31, '1:32:08'], [32, '1:33:20'], [33, '1:34:29'], [34, '1:38:06'],
];
export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.slice(0, -1).forEach(([c, s], i) => { TIMING[c] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)}; });
export const TOTAL = tc('1:38:06');
export const B_CARDS = new Set([1, 3, 5, 10, 14, 19, 24, 28, 31, 33]);

const R: Record<number, R1> = {};
const hold = (c: number): R1 => () => R[c](END, TIMING[c].dur);

R[1] = (f) => shelf(lin(f, -4, 38), ramp(f, 33, 43), 0, 0); // the hook: 50 frames, already drawing on the first
R[2] = (f) => shelf(1, 1, lin(f, 117, 157), ramp(f, 153, 165)); // "while inflation is 31%"
R[3] = hold(2);
R[4] = (f) => (
	<><Title text="Coffee Factory and Shelf Prices" sub={SINCE} /><Lines lines={[{...factory, draw: lin(f, 40, 100), labelO: ramp(f, 96, 108)}, shelfLine]} max={100} ticks={[0, 25, 50, 75, 100]} /></>
);
R[5] = hold(4);
R[6] = (f) => tariff({grow: lin(f, 0, 24)}); // 27 frames
R[7] = (f) => tariff({avgLine: lin(f, 30, 60), avg: ramp(f, 54, 66)}); // "averaged 44 cents"
R[8] = (f) => tariff({avgLine: f < 12 ? 1 - ramp(f, 0, 10) : 0, avg: 1 - ramp(f, 0, 6), peak: ramp(f, 16, 30), month: ramp(f, 42, 54), peakO: ramp(f, 76, 86)}); // "at 74 cents"
R[9] = (f) => tariff({peak: 1 - ramp(f, 22, 34), month: 1 - ramp(f, 22, 30), peakO: 1 - ramp(f, 22, 30), exempt: ramp(f, 22, 34), exemptO: ramp(f, 32, 44)}); // "got exempted"
R[10] = (f) => value(lin(f, 28, 84), ramp(f, 80, 92), 0); // "squeezed by their suppliers"
R[11] = hold(10);
R[14] = hold(10);
R[15] = hold(10);
R[16] = (f) => {
	const d = ramp(f, 4, 18);
	return (
		<><Title text="World Market Price of Beans" sub={SINCE} />
			<Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...shelfLine, value: undefined, dim: d, dy: 8}, {...BEA, labelO: 1}]} /></>
	);
};
R[17] = (f) => <><Title text="Supply and Demand" /><Curves lines={lin(f, 2, 28)} shift={ramp(f, 56, 88)} /></>;
R[18] = (f) => world('Major Coffee-Growing Regions', [18, 34, 50, 66].map((a) => ramp(f, a, a + 14)));
R[19] = (f) => south({brazil: ramp(f, 4, 16), states: 0}); // 23 frames
R[20] = (f) => south({brazil: 1, states: ramp(f, 8, 24)}); // "arabica region"
R[21] = hold(20);
R[22] = (f) => south({brazil: 1 - ramp(f, 4, 18), states: 1, zoom: ramp(f, 0, 24), colombia: ramp(f, 4, 18), departments: ramp(f, 18, 30)});
R[23] = (f) => <><MapView id="asia" lit={{Vietnam: ramp(f, 2, 14), Indonesia: ramp(f, 16, 28)}} /><Title text="Asia" /></>;
R[24] = () => world('South America, Asia', [1, 1, 1, 1]);
R[25] = hold(24);
R[26] = (f) => stock({grow: (i) => ramp(f, 8 + i * 14, 30 + i * 14)}); // full by "stockpiles on hand"
// "so many temporary supply shocks in succession": 2022 to 2026 light one at a time.
R[27] = (f) => stock({lit: (i) => Math.max(1 - ramp(f, 4, 14), i >= 2 ? ramp(f, 30 + (i - 2) * 19, 42 + (i - 2) * 19) : 0)});
R[28] = (f) => {
	const d = ramp(f, 6, 20);
	return <><Title text="Coffee Value Chain" sub={SINCE} /><Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...beans, value: undefined, dim: d, dy: -14}, shelfLine]} /></>;
};
R[29] = (f) => drops({
	b: ramp(f, 48, 58), bDrop: lin(f, 62, 84), bHide: ramp(f, 72, 80), bOn: ramp(f, 80, 92), // "down 22%"
	s: ramp(f, 122, 132), sDrop: lin(f, 136, 152), sHide: ramp(f, 140, 148), sOn: ramp(f, 148, 160), // "only down 5%"
});
R[30] = (f) => stock({lit: () => 0, forecast: ramp(f, 68, 96)}); // "only beginning to recover"
R[31] = R[32] = R[33] = () => null; // plain background

// Card 1 again with no title, y-axis labels or line name (David, 2026-12-30): only the years and the 54%.
// Same line position and timing as card 1, so it cuts straight into card 2.
export const Card1Clean: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TAKE2.bottom, background: TAKE2.bg}} />
			<Plate><Lines yLabels={false} lines={[{...shelfLine, name: undefined, draw: lin(f, -4, 38), labelO: ramp(f, 33, 43)}]} max={70} ticks={[0, 20, 40, 60]} /></Plate>
		</AbsoluteFill>
	);
};

export const CARDS = Object.keys(R).map(Number);
const FADE = 8;

export const Card: React.FC<{card: number}> = ({card}) => {
	const f = useCurrentFrame();
	const {dur} = TIMING[card];
	const prev = CARDS[CARDS.indexOf(card) - 1];
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TAKE2.bottom, background: TAKE2.bg}} />
			{card >= 31 ? (
				card === 31 && f < FADE && <Plate opacity={1 - ramp(f, 0, FADE)}><Layer>{R[30](END, 0)}</Layer></Plate>
			) : (
				<Plate>
					{prev !== undefined && f < FADE && <Layer>{R[prev](END, TIMING[prev].dur)}</Layer>}
					{/* Card 22 starts from the Brazil map itself, so it needs no dissolve. */}
					<Layer opacity={prev !== undefined && card !== 22 ? ramp(f, 0, FADE) : 1}>{R[card](f, dur)}</Layer>
				</Plate>
			)}
		</AbsoluteFill>
	);
};
