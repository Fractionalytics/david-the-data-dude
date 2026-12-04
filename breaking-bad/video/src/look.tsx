// The Breaking Bad sequel look (2026-12-04): "Chemistry".
//
// Layout (David, 2026-12-04): a cutout of David's body sits over the chart, lower left, with
// no b-roll behind him, so the chart is an opaque off-white full 9:16 frame and needs no scrim.
// Measured on his still (public/david-still.png): head top y 1195, head x 210-380 down to
// y 1440, shoulders from y 1450, body reaches x 566. Captions go below his chin and are his.
//   - Nothing above y 240 (Instagram's header) or outside x 120-960.
//   - Below y 1287 keep right of his body (x 600+) and left of the button rail (x 900 max);
//     stop at y 1700 (username).
//
// Chemistry: title words carry periodic-table tiles (the element symbol found in David's own
// word, with its atomic number), data points are hexagons, the backdrop is a faint hex lattice.
// The tiles use our own colours and type; nothing is copied from the show's artwork.
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';

import {barlow, inter} from '@kit/fonts';

export {barlow, inter};

export const VIDEO = {width: 1080, height: 1920, fps: 30};

// Themes. Pick one with REMOTION_THEME (render-cards.mjs --theme=NAME); the default is THEME_DEFAULT.
// The dark ones exist because David's cutout has a dark, warm-brown fringe (measured on
// public/david-still.png: about rgb(83,62,50) at the head's edge) that shows on a light page.
// `ink` on tiles and bars that are always light or always bright stays INK_DARK.
export const INK_DARK = '#1A1C1E';
const DARK = {
	ink: '#F4EFE6', muted: '#C9C1B4', faint: '#8F877B',
	red: '#FF7A66', blue: '#5CC2F2', gold: '#F2B544',
};
const THEMES = {
	paper: {paper: '#F5F2EA', ink: INK_DARK, muted: '#5E6368', faint: '#A9A69C', grid: '#DDD8CB', tile: '#2F6B4A', tileText: '#F5F2EA', red: '#B3261E', blue: '#1479B8', gold: '#B7791F', lattice: 0.045},
	charcoal: {...DARK, paper: '#17181A', grid: '#33353A', tile: '#2F7D52', tileText: '#F4EFE6', lattice: 0.07},
	green: {...DARK, paper: '#16332A', grid: '#2C4E42', tile: '#E9E2C8', tileText: '#16332A', lattice: 0.08},
	espresso: {...DARK, paper: '#33261F', grid: '#4D3D33', tile: '#2F7D52', tileText: '#F4EFE6', lattice: 0.08},
	cocoa: {...DARK, paper: '#4A382E', grid: '#63503F', tile: '#2F7D52', tileText: '#F4EFE6', lattice: 0.09},
};
export type ThemeName = keyof typeof THEMES;
export const THEME_DEFAULT: ThemeName = 'espresso'; // David's pick, 2026-12-04
const themeName = (process.env.REMOTION_THEME ?? THEME_DEFAULT) as ThemeName;
if (!(themeName in THEMES)) throw new Error(`Unknown theme ${themeName}`);
export const COLOR = THEMES[themeName];
/** The honeycomb backdrop. Turn it off with REMOTION_LATTICE=0 (render-cards.mjs --no-lattice). */
export const LATTICE_ON = process.env.REMOTION_LATTICE !== '0';

/** Where the title sits, and the free corner beside David (stat rows go there). */
export const TITLE = {left: 120, top: 262, width: 840};
export const CORNER = {left: 610, right: 900, top: 1250, bottom: 1690};

const ease = Easing.bezier(0.4, 0, 0.2, 1);
/** Eased 0-1 progress between two frames. */
export const t = (f: number, a: number, b: number) =>
	interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** Linear 0-1 progress, for drawing a line at a steady pace. */
export const lin = (f: number, a: number, b: number) =>
	interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const fmt = (v: number) => Math.round(v).toLocaleString('en-US');

type TP = React.SVGProps<SVGTextElement> & {size?: number; weight?: number; num?: boolean};
/** SVG text. `num` switches to Barlow Condensed for figures. */
export const T: React.FC<TP> = ({size = 36, weight = 800, num = false, fill = COLOR.ink, children, ...rest}) => (
	<text fontFamily={num ? barlow : inter} fontSize={size} fontWeight={weight} fill={fill} {...rest}>
		{children}
	</text>
);

const hexPts = (cx: number, cy: number, r: number) =>
	[0, 1, 2, 3, 4, 5].map((i) => {
		const a = (Math.PI / 3) * i + Math.PI / 6;
		return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
	}).join(' ');

/** A hexagon data point. `hollow` marks a provisional value. */
export const Hex: React.FC<{cx: number; cy: number; r?: number; color: string; hollow?: boolean; opacity?: number}> = ({
	cx, cy, r = 13, color, hollow = false, opacity = 1,
}) => (
	<polygon
		points={hexPts(cx, cy, r)} fill={hollow ? COLOR.paper : color} stroke={color} strokeWidth={hollow ? 5 : 0}
		opacity={opacity}
	/>
);

const Lattice: React.FC = () => {
	const R = 46, W = Math.sqrt(3) * R, cells: React.ReactNode[] = [];
	for (let row = 0; row * R * 1.5 < VIDEO.height + R; row++) {
		for (let col = 0; col * W < VIDEO.width + W; col++) {
			cells.push(
				<polygon key={`${row}-${col}`} points={hexPts(col * W + (row % 2 ? W / 2 : 0), row * R * 1.5, R)} fill="none" stroke={COLOR.ink} strokeWidth={1.5} />,
			);
		}
	}
	return <g opacity={COLOR.lattice}>{cells}</g>;
};

// AbsoluteFill matters: without it the svg lays out in normal flow, the browser scales it and
// every coordinate stops meaning what it says (docs/solutions/ui-bugs/remotion-svg-needs-...).
export const Frame: React.FC<{children: React.ReactNode; title?: React.ReactNode}> = ({children, title}) => (
	<AbsoluteFill style={{background: COLOR.paper}}>
		<svg width={VIDEO.width} height={VIDEO.height} viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`} style={{position: 'absolute', top: 0, left: 0}}>
			{LATTICE_ON && <Lattice />}
			{children}
		</svg>
		{title}
	</AbsoluteFill>
);

// Atomic numbers for the symbols the titles use.
const Z: Record<string, number> = {B: 5, O: 8, P: 15, S: 16, Fe: 26, Se: 34, In: 49, La: 57, Pr: 59, W: 74, Ac: 89, Th: 90, U: 92, Pu: 94, Am: 95};

const Tile: React.FC<{sym: string; size: number; p: number}> = ({sym, size, p}) => {
	const box = size * 1.22;
	if (!(sym in Z)) throw new Error(`No atomic number for ${sym}`);
	return (
		<span
			style={{
				display: 'inline-block', position: 'relative', width: box, height: box, margin: '0 4px',
				background: COLOR.tile, color: COLOR.tileText, borderRadius: 7, textAlign: 'center',
				lineHeight: `${box * 1.08}px`, fontSize: size * 0.9, transform: `scale(${0.6 + 0.4 * p})`, opacity: p,
				boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.28)',
			}}
		>
			<span style={{position: 'absolute', top: 5, left: 7, fontSize: size * 0.24, lineHeight: 1, fontWeight: 700, opacity: 0.85}}>{Z[sym]}</span>
			{sym}
		</span>
	);
};

/**
 * A chart title. `markup` is the Sheet's On-Screen Text with the element symbol of a word in
 * square brackets, e.g. "DEA [La]b [Se]izures". Stripping the brackets must give the Sheet's
 * words exactly (titles.ts checks that).
 */
export const Title: React.FC<{markup: string; p?: number; size?: number}> = ({markup, p = 1, size = 60}) => (
	<div
		style={{
			position: 'absolute', left: TITLE.left, top: TITLE.top, width: TITLE.width, display: 'flex', flexWrap: 'wrap',
			columnGap: size * 0.3, rowGap: 8, fontFamily: inter, fontWeight: 800, fontSize: size, color: COLOR.ink,
			lineHeight: 1.25, opacity: clamp(p * 2),
		}}
	>
		{markup.split(' ').map((word, i) => (
			<span key={i} style={{display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap'}}>
				{word.split(/(\[[A-Za-z]+\])/).filter(Boolean).map((seg, j) =>
					seg.startsWith('[') ? <Tile key={j} sym={seg.slice(1, -1)} size={size} p={clamp(p * 2 - 0.6)} /> : <span key={j}>{seg}</span>,
				)}
			</span>
		))}
	</div>
);

/** The line under the title that says what is measured (ours, not editorial). */
export const Sub: React.FC<{text: string; y: number; opacity?: number}> = ({text, y, opacity = 1}) => (
	<T x={TITLE.left} y={y} size={32} weight={700} fill={COLOR.muted} opacity={opacity}>{text}</T>
);

export type Pt = {year: number; v: number; provisional?: boolean};

/** The points of a series up to a fractional year, with the tip interpolated. */
export const upTo = (pts: Pt[], reach: number): Pt[] => {
	const out = pts.filter((d) => d.year <= reach);
	const next = pts.find((d) => d.year > reach);
	const last = out[out.length - 1];
	if (next && last && reach > last.year) {
		const f = (reach - last.year) / (next.year - last.year);
		out.push({year: reach, v: last.v + (next.v - last.v) * f});
	}
	return out;
};

/** A polyline drawn up to `reach`, with a hexagon riding its tip. */
export const Series: React.FC<{
	pts: Pt[]; reach: number; x: (yr: number) => number; y: (v: number) => number; color: string;
	width?: number; opacity?: number; tip?: boolean;
}> = ({pts, reach, x, y, color, width = 9, opacity = 1, tip = true}) => {
	const seg = upTo(pts, reach);
	if (seg.length === 0) return null;
	const end = seg[seg.length - 1];
	return (
		<g opacity={opacity}>
			<polyline points={seg.map((d) => `${x(d.year)},${y(d.v)}`).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
			{tip && <Hex cx={x(end.year)} cy={y(end.v)} color={color} />}
		</g>
	);
};

/** Year and value rows in the free corner beside David. */
export const StatRows: React.FC<{rows: {year: string; value: string; color: string; p: number; note?: string}[]}> = ({rows}) => (
	<g>
		{rows.map((r, i) => {
			const y = CORNER.top + 120 + i * 160;
			return (
				<g key={r.year} opacity={r.p} transform={`translate(0 ${(1 - r.p) * 20})`}>
					<T x={CORNER.left} y={y - 92} size={34} fill={COLOR.muted}>{r.year}</T>
					<T x={CORNER.left} y={y} size={104} num fill={r.color}>{r.value}</T>
					{/* beside the year, so it never crowds the row below */}
					{r.note && <T x={CORNER.left + 96} y={y - 92} size={26} weight={700} fill={COLOR.faint}>{r.note}</T>}
				</g>
			);
		})}
	</g>
);
