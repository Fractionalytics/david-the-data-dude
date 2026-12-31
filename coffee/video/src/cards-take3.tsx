// Take 3 (DDD24, one character): the same charts as src/cards.tsx on a solid teal background, timed to the
// Start column of Sheet tab "Script v4 - alt" (read 2026-12-30), M:SS:FF at 30 fps. Used when REMOTION_TAKE=3.
// Each clip is teal down to y 990 and transparent below, so it lies over the footage at full size.
// Cues inside a card are ESTIMATES, placed where the phrase falls in the line.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Layer, Plate, TAKE3, Title} from './look';
import {Curves, Lines, MapView, lin, ramp} from './charts';
import {BEA, END, R1, SINCE, beans, chain, drops, factory, shelf, shelfLine, south, stock, tariff, tc, value, world} from './cards';

// 34 only marks the end: it has a Start time but no script.
const STARTS: [number, string][] = [
	[1, '0:00'], [2, '1:06'], [3, '6:21'], [4, '8:26'], [5, '13:03'], [6, '16:06'], [7, '18:08'], [8, '21:18'], [9, '25:07'],
	[10, '27:14'], [11, '31:03'], [14, '35:16'], [16, '39:17'], [17, '41:25'], [18, '44:27'], [20, '48:16'], [21, '51:09'],
	[22, '53:29'], [23, '55:15'], [25, '57:22'], [26, '1:00:04'], [27, '1:06:06'], [28, '1:11:17'], [29, '1:14:26'],
	[30, '1:19:18'], [33, '1:24:09'], [34, '1:27:13'],
];
export const TIMING: Record<number, {start: number; dur: number}> = {};
STARTS.slice(0, -1).forEach(([c, s], i) => { TIMING[c] = {start: tc(s), dur: tc(STARTS[i + 1][1]) - tc(s)}; });
export const TOTAL = tc('1:27:13');

const R: Record<number, R1> = {};
const hold = (c: number): R1 => () => R[c](END, TIMING[c].dur);

R[1] = (f) => shelf(lin(f, -4, 27), ramp(f, 22, 32), 0, 0); // the hook: 36 frames, already drawing on the first
R[2] = (f) => shelf(1, 1, lin(f, 112, 150), ramp(f, 146, 158)); // "while inflation is 31%"
R[3] = hold(2);
R[4] = (f) => (
	<><Title text="Coffee Factory and Shelf Prices" sub={SINCE} /><Lines lines={[{...factory, draw: lin(f, 36, 100), labelO: ramp(f, 96, 108)}, shelfLine]} max={100} ticks={[0, 25, 50, 75, 100]} /></>
);
R[5] = hold(4);
R[6] = (f) => tariff({grow: lin(f, 2, 36)});
R[7] = (f) => tariff({avgLine: lin(f, 30, 60), avg: ramp(f, 54, 66)}); // "averaged 44 cents"
R[8] = (f) => tariff({avgLine: f < 12 ? 1 - ramp(f, 0, 10) : 0, avg: 1 - ramp(f, 0, 6), peak: ramp(f, 14, 28), month: ramp(f, 38, 50), peakO: ramp(f, 68, 78)}); // "at 74 cents"
R[9] = (f) => tariff({peak: 1 - ramp(f, 22, 34), month: 1 - ramp(f, 22, 30), peakO: 1 - ramp(f, 22, 30), exempt: ramp(f, 22, 34), exemptO: ramp(f, 32, 44)}); // "got exempted"
R[10] = (f) => value(lin(f, 30, 88), ramp(f, 84, 96), 0); // "squeezed by their suppliers"
R[11] = hold(10);
R[14] = hold(10);
R[16] = (f) => {
	const d = ramp(f, 4, 18);
	return (
		<><Title text="World Market Price of Beans" sub={SINCE} />
			<Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...shelfLine, value: undefined, dim: d, dy: 8}, {...BEA, labelO: 1}]} /></>
	);
};
R[17] = (f) => <><Title text="Supply and Demand" /><Curves lines={lin(f, 2, 28)} shift={ramp(f, 48, 78)} /></>;
R[18] = (f) => world('Major Coffee-Growing Regions', [18, 34, 50, 66].map((a) => ramp(f, a, a + 14)));
R[20] = (f) => south({brazil: ramp(f, 2, 14), states: ramp(f, 14, 30)}); // "arabica region"
R[21] = hold(20);
R[22] = (f) => south({brazil: 1 - ramp(f, 4, 18), states: 1, zoom: ramp(f, 0, 24), colombia: ramp(f, 4, 18), departments: ramp(f, 18, 30)});
R[23] = (f) => <><MapView id="asia" lit={{Vietnam: ramp(f, 2, 14), Indonesia: ramp(f, 16, 28)}} /><Title text="Asia" /></>;
R[25] = () => world('South America, Asia', [1, 1, 1, 1]);
R[26] = (f) => stock({grow: (i) => ramp(f, 8 + i * 14, 30 + i * 14)}); // full by "stockpiles on hand"
// "so many temporary supply shocks in succession": 2022 to 2026 light one at a time.
R[27] = (f) => stock({lit: (i) => Math.max(1 - ramp(f, 4, 14), i >= 2 ? ramp(f, 30 + (i - 2) * 19, 42 + (i - 2) * 19) : 0)});
R[28] = (f) => {
	const d = ramp(f, 6, 20);
	return <><Title text="Coffee Value Chain" sub={SINCE} /><Lines {...chain} lines={[{...factory, value: undefined, dim: d, dy: 8}, {...beans, value: undefined, dim: d, dy: -14}, shelfLine]} /></>;
};
R[29] = (f) => drops({
	b: ramp(f, 2, 12), bDrop: lin(f, 14, 36), bHide: ramp(f, 22, 30), bOn: ramp(f, 30, 42), // "down 22%"
	s: ramp(f, 80, 90), sDrop: lin(f, 94, 110), sHide: ramp(f, 98, 106), sOn: ramp(f, 106, 118), // "only down 5%"
});
R[30] = (f) => stock({lit: () => 0, forecast: ramp(f, 72, 100)}); // "only beginning to recover"
R[33] = () => null; // plain background

export const CARDS = Object.keys(R).map(Number);
const FADE = 8;

export const Card: React.FC<{card: number}> = ({card}) => {
	const f = useCurrentFrame();
	const {dur} = TIMING[card];
	const prev = CARDS[CARDS.indexOf(card) - 1];
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TAKE3.bottom, background: TAKE3.bg}} />
			{card === 33 ? (
				f < FADE && <Plate opacity={1 - ramp(f, 0, FADE)}><Layer>{R[30](END, 0)}</Layer></Plate>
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
