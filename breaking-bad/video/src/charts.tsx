// The Breaking Bad sequel's charts. Each draws from progress values (0-1) or a fractional year,
// so a card can start from the previous card's end state. Titles are David's (titles.ts);
// the line under each title, axis values and data labels are ours and say what is measured.
import React from 'react';
import {interpolateColors} from 'remotion';

import data from './data.json';
import {clamp, COLOR, CORNER, fmt, Frame, Hex, INK_DARK, Pt, Series, StatRows, Sub, T, Title} from './look';

const scale = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
const at = (pts: Pt[], year: number) => pts.find((d) => d.year === year)!;

const Grid: React.FC<{vals: number[]; y: (v: number) => number; L: number; R: number; label: (v: number) => string; opacity: number; outside?: boolean}> = ({vals, y, L, R, label, opacity, outside = false}) => (
	<g opacity={opacity}>
		{vals.map((v) => (
			<g key={v}>
				<line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke={COLOR.grid} strokeWidth={2} />
				{/* `outside`: labels past the right end, for a line that fills the left of the plot */}
				{label(v) && <T x={outside ? R + 12 : L + 4} y={outside ? y(v) + 9 : y(v) - 8} size={26} weight={700} fill={COLOR.faint}>{label(v)}</T>}
			</g>
		))}
	</g>
);

const Years: React.FC<{years: number[]; x: (yr: number) => number; y: number; opacity: number}> = ({years, x, y, opacity}) => (
	<g opacity={opacity}>
		{years.map((yr) => (
			<T key={yr} x={x(yr)} y={y} size={32} fill={COLOR.muted} textAnchor="middle">{yr}</T>
		))}
	</g>
);

// Cards 11-13. Meth lab incidents in the US, 2000-2019. Printed labels from DEA's 2020 threat
// assessment, Figure 14. The plot runs down past David's head: the line is high on the left,
// where he stands, and low on the right, where the frame is free.
export type LabsProps = {
	markup: string; titleP: number; axesP: number; reach: number; lawP: number;
	labels: {peak: number; low: number; pop: number; end: number};
};
export const LabsChart: React.FC<LabsProps> = ({markup, titleP, axesP, reach, lawP, labels}) => {
	const labs = data.labs as Pt[];
	const L = 130, R = 900, TOP = 480, BOT = 1500;
	const x = scale(2000, 2019, L, R), y = scale(0, 25000, BOT, TOP);
	const lab = (yr: number, p: number, dx: number, dy: number, anchor: 'start' | 'middle' | 'end' = 'middle') => {
		const d = at(labs, yr);
		return <T x={x(yr) + dx} y={y(d.v) + dy} size={46} num fill={COLOR.red} textAnchor={anchor} opacity={p}>{fmt(d.v)}</T>;
	};
	return (
		<Frame title={<Title markup={markup} p={titleP} />}>
			<Sub text="Meth lab incidents in the US, per year" y={400} opacity={titleP} />
			<Grid vals={[5000, 10000, 15000, 20000, 25000]} y={y} L={L} R={R} label={(v) => (v > 5000 ? `${v / 1000}k` : '')} outside opacity={axesP} />
			<line x1={L} x2={R} y1={BOT} y2={BOT} stroke={COLOR.ink} strokeWidth={3} opacity={axesP} />
			<Years years={[2000, 2005, 2010, 2015, 2019]} x={x} y={BOT + 46} opacity={axesP} />
			<g opacity={lawP}>
				<line x1={x(2006)} x2={x(2006)} y1={TOP + 40} y2={BOT} stroke={COLOR.ink} strokeWidth={4} strokeDasharray="14 12" />
				<T x={x(2006) + 14} y={TOP + 72} size={40} num fill={COLOR.ink}>2006</T>
			</g>
			<Series pts={labs} reach={reach} x={x} y={y} color={COLOR.red} />
			{lab(2004, labels.peak, 0, -30)}
			{lab(2007, labels.low, 22, 54, 'start')}
			{lab(2010, labels.pop, 0, -30)}
			{lab(2019, labels.end, -100, 8, 'end')}
		</Frame>
	);
};

// Card 18. Then and now: price per pure gram and average purity of DEA's meth purchases,
// Jul-Sep 2007 (2010 threat assessment, Figure 10) and Oct-Dec 2017 (2019 assessment, Figure 36).
// Price as bars on one scale; purity as two test tubes filled to their percentage.
export const ThenNow: React.FC<{markup: string; titleP: number; price: [number, number]; purity: [number, number]}> = ({markup, titleP, price, purity}) => {
	const rows = [data.thenNow.then, data.thenNow.now];
	const L = 130, WMAX = 770, PMAX = 280, BH = 200;
	const TUBE_TOP = 1300, TUBE_H = 300, TUBE_W = 104;
	return (
		<Frame title={<Title markup={markup} p={titleP} />}>
			<Sub text="Price per pure gram, DEA purchases" y={500} opacity={titleP} />
			{rows.map((r, i) => {
				const yTop = 590 + i * 276, w = (r.price / PMAX) * WMAX * price[i], inside = i === 0;
				return (
					<g key={r.label} opacity={clamp(price[i] * 4)}>
						<T x={L} y={yTop - 16} size={34} fill={COLOR.muted}>{r.label}</T>
						<rect x={L} y={yTop} width={Math.max(w, 0)} height={BH} fill={COLOR.gold} />
						<T x={inside ? L + w - 24 : L + w + 22} y={yTop + 150} size={160} num fill={inside ? INK_DARK : COLOR.gold} textAnchor={inside ? 'end' : 'start'} opacity={clamp(price[i] * 3 - 2)}>
							${Math.round(r.price)}
						</T>
					</g>
				);
			})}
			<T x={CORNER.left} y={1200} size={32} weight={700} fill={COLOR.muted} opacity={clamp(purity[0] * 4)}>Average purity</T>
			{rows.map((r, i) => {
				const tx = CORNER.left + 20 + i * 150, fill = (r.purity / 100) * TUBE_H * purity[i];
				return (
					<g key={r.label} opacity={clamp(purity[i] * 4)}>
						<T x={tx + TUBE_W / 2} y={TUBE_TOP - 18} size={64} num fill={COLOR.blue} textAnchor="middle" opacity={clamp(purity[i] * 3 - 2)}>{Math.round(r.purity)}%</T>
						<rect x={tx} y={TUBE_TOP + TUBE_H - fill} width={TUBE_W} height={fill} fill={COLOR.blue} />
						<path d={`M${tx} ${TUBE_TOP} V${TUBE_TOP + TUBE_H} H${tx + TUBE_W} V${TUBE_TOP}`} fill="none" stroke={COLOR.ink} strokeWidth={6} strokeLinejoin="round" />
						<line x1={tx - 12} x2={tx + TUBE_W + 12} y1={TUBE_TOP} y2={TUBE_TOP} stroke={COLOR.ink} strokeWidth={6} strokeLinecap="round" />
						<T x={tx + TUBE_W / 2} y={TUBE_TOP + TUBE_H + 48} size={34} fill={COLOR.muted} textAnchor="middle">{r.label.slice(-4)}</T>
					</g>
				);
			})}
		</Frame>
	);
};

// Cards 26-28. Meth overdose deaths per million people by state, 2009 -> 2016 -> 2024
// (CDC WONDER, T43.6; the tile map from the US-vs-Europe drugs Reel). `tv` runs 0-2.
const BINS: Array<[number, string]> = [[100, '#7a2e0b'], [50, '#b8501a'], [25, '#e08a3c'], [10, '#f3c48a'], [0, '#fbe8cf']];
const SUPPRESSED = '#d9d9d6';
const binFill = (v: number | null) => (v === null ? SUPPRESSED : BINS.find(([lo]) => v >= lo)![1]);
const LEGEND: Array<[string, string]> = [['0', BINS[4][1]], ['10', BINS[3][1]], ['25', BINS[2][1]], ['50', BINS[1][1]], ['100+', BINS[0][1]]];

export const MethMap: React.FC<{markup: string; titleP: number; mapP: number; tv: number}> = ({markup, titleP, mapP, tv}) => {
	const M = data.methMap as {years: number[]; national: number[]; tiles: {abbr: string; col: number; row: number; v: (number | null)[]}[]};
	const i = Math.min(Math.floor(tv), 1), f = clamp(tv - i), near = Math.round(tv);
	const TILE = 64, GAP = 6, X0 = 123, Y0 = 540;
	const LX = X0 + 2 * (TILE + GAP), LY = Y0 + 8;
	return (
		<Frame title={<Title markup={markup} p={titleP} />}>
			<Sub text="Meth overdose deaths per million people" y={490} opacity={titleP} />
			<g opacity={mapP}>
				{M.tiles.map((s) => {
					const col = interpolateColors(f, [0, 1], [binFill(s.v[i]), binFill(s.v[i + 1])]);
					const x = X0 + s.col * (TILE + GAP), y = Y0 + s.row * (TILE + GAP);
					const dark = (s.v[near] ?? 0) >= 50;
					return (
						<g key={s.abbr}>
							<rect x={x} y={y} width={TILE} height={TILE} rx={7} fill={col} stroke="#CBBFA8" strokeWidth={2} />
							<T x={x + TILE / 2} y={y + TILE / 2 + 10} size={27} textAnchor="middle" fill={dark ? '#FFFFFF' : INK_DARK}>{s.abbr}</T>
						</g>
					);
				})}
				{LEGEND.map(([lab, col], k) => (
					<g key={lab}>
						<rect x={LX + k * 82} y={LY} width={78} height={26} fill={col} />
						<T x={LX + k * 82} y={LY + 56} size={26} weight={700} fill={COLOR.muted}>{lab}</T>
					</g>
				))}
				<rect x={LX} y={LY + 80} width={26} height={26} fill={SUPPRESSED} />
				<T x={LX + 38} y={LY + 102} size={26} weight={700} fill={COLOR.muted}>under 10 deaths</T>
				<T x={CORNER.left} y={CORNER.top + 150} size={190} num fill={COLOR.red}>{M.years[near]}</T>
				<T x={CORNER.left} y={CORNER.top + 215} size={34} fill={COLOR.muted}>US overall</T>
				<T x={CORNER.left} y={CORNER.top + 305} size={96} num fill={COLOR.ink}>{M.national[near].toFixed(0)}</T>
				<T x={CORNER.left} y={CORNER.top + 345} size={28} weight={700} fill={COLOR.muted}>per million</T>
			</g>
		</Frame>
	);
};

// A rising line above David's head, with year/value rows in the free corner beside him.
type RisingProps = {
	markup: string; sub: string; titleP: number; axesP: number; pts: Pt[]; span: [number, number]; vmax: number;
	grid: number[]; gridLabel: (v: number) => string; years: number[]; reach: number; color: string;
	stats: {year: number; p: number; value: string; note?: string}[]; greyUntil?: number; subY?: number;
};
const Rising: React.FC<RisingProps> = ({markup, sub, titleP, axesP, pts, span, vmax, grid, gridLabel, years, reach, color, stats, greyUntil, subY = 500}) => {
	const L = 130, R = 900, TOP = subY + 90, BOT = 1120;
	const x = scale(span[0], span[1], L, R), y = scale(0, vmax, BOT, TOP);
	return (
		<Frame title={<Title markup={markup} p={titleP} />}>
			<Sub text={sub} y={subY} opacity={titleP} />
			<Grid vals={grid} y={y} L={L} R={R} label={gridLabel} opacity={axesP} />
			<line x1={L} x2={R} y1={BOT} y2={BOT} stroke={COLOR.ink} strokeWidth={3} opacity={axesP} />
			<Years years={years} x={x} y={BOT + 46} opacity={axesP} />
			{greyUntil ? (
				<>
					<Series pts={pts} reach={Math.min(reach, greyUntil)} x={x} y={y} color={COLOR.faint} tip={reach <= greyUntil} />
					{reach > greyUntil && <Series pts={pts.filter((d) => d.year >= greyUntil)} reach={reach} x={x} y={y} color={color} />}
				</>
			) : (
				<Series pts={pts} reach={reach} x={x} y={y} color={color} />
			)}
			{stats.map((s) => {
				const d = at(pts, s.year);
				return <Hex key={s.year} cx={x(s.year)} cy={y(d.v)} r={17} color={color} hollow={d.provisional} opacity={s.p} />;
			})}
			<StatRows rows={stats.map((s) => ({year: String(s.year), value: s.value, color, p: s.p, note: s.note}))} />
		</Frame>
	);
};

type Stat = [number, number]; // year, progress
const PROV = 'provisional';

// Cards 29-30. Deaths involving meth-type stimulants and no opioid, 2000-2025 (CDC WONDER and
// NCHS; T43.6 without T40.0-T40.4, T40.6). 2025 is provisional.
export const NoOpioid: React.FC<{markup: string; titleP: number; axesP: number; reach: number; stats: Stat[]}> = ({stats, ...rest}) => {
	const pts = data.noOpioid as Pt[];
	return (
		<Rising
			{...rest} pts={pts} sub="Deaths per year, US" span={[2000, 2025]} vmax={12000} grid={[4000, 8000, 12000]} gridLabel={fmt}
			years={[2000, 2013, 2021, 2025]} color={COLOR.red}
			stats={stats.map(([year, p]) => ({year, p, value: fmt(at(pts, year).v), note: at(pts, year).provisional ? PROV : undefined}))}
		/>
	);
};

// Cards 32-33. Share of meth-type deaths that also involved fentanyl-type opioids, 2013-2025
// (T40.4 among T43.6). 2025 is provisional.
export const FentanylShare: React.FC<{markup: string; titleP: number; axesP: number; reach: number; stats: Stat[]}> = ({stats, ...rest}) => {
	const pts = data.fentanylShare as Pt[];
	return (
		<Rising
			{...rest} pts={pts} sub="Percent of deaths, US" subY={560} span={[2013, 2025]} vmax={80} grid={[20, 40, 60, 80]} gridLabel={(v) => `${v}%`}
			years={[2013, 2017, 2021, 2025]} color={COLOR.red}
			stats={stats.map(([year, p]) => ({year, p, value: `${Math.round(at(pts, year).v)}%`, note: at(pts, year).provisional ? PROV : undefined}))}
		/>
	);
};

// Card 19. Kilograms of meth seized at the southwest border, 2013-2019 (Customs and Border
// Protection, printed labels from DEA's 2020 threat assessment, Figure 16). Its own chart
// (David, 2026-12-04), no longer drawn over the lab line.
export const Border: React.FC<{markup: string; titleP: number; axesP: number; reach: number; stats: Stat[]}> = ({stats, ...rest}) => {
	const pts = data.border as Pt[];
	return (
		<Rising
			{...rest} pts={pts} sub="Meth seized at the southwest border, per year" span={[2013, 2019]} vmax={75000} grid={[25000, 50000, 75000]} gridLabel={(v) => `${fmt(v)} kg`}
			years={[2013, 2015, 2017, 2019]} color={COLOR.blue}
			stats={stats.map(([year, p]) => ({year, p, value: fmt(at(pts, year).v), note: 'kilograms'}))}
		/>
	);
};

// Card 34. US pedestrian deaths per 100,000 people, 2000-2024 (the DDD14 chart's US line).
// Grey up to 2009, the low year the script counts from; red after.
export const PedRate: React.FC<{markup: string; titleP: number; axesP: number; reach: number; stats: Stat[]}> = ({stats, ...rest}) => {
	const pts = data.pedRate as Pt[];
	return (
		<Rising
			{...rest} pts={pts} sub="Deaths per 100,000 people" span={[2000, 2024]} vmax={2.5} grid={[1, 2]} gridLabel={String}
			years={[2000, 2009, 2024]} color={COLOR.red} greyUntil={2009}
			stats={stats.map(([year, p]) => ({year, p, value: at(pts, year).v.toFixed(1)}))}
		/>
	);
};

// Card 31. Of 2023's deaths involving fentanyl and a stimulant, the share involving meth and
// the share involving cocaine (CDC WONDER). The shares overlap: some deaths involved both.
export const Wave4: React.FC<{markup: string; titleP: number; totalP: number; bars: [number, number]; bothP: number}> = ({markup, titleP, totalP, bars, bothP}) => {
	const W4 = data.wave4;
	const L = 130, WMAX = 770, BH = 150;
	const rows = [{name: 'Meth', n: W4.meth, color: COLOR.blue}, {name: 'Cocaine', n: W4.cocaine, color: COLOR.gold}];
	return (
		<Frame title={<Title markup={markup} p={titleP} />}>
			<Sub text={`Deaths involving fentanyl and a stimulant, ${W4.year}`} y={560} opacity={titleP} />
			{rows.map((r, i) => {
				const yTop = 680 + i * 240, share = r.n / W4.total, w = share * WMAX * bars[i];
				return (
					<g key={r.name} opacity={clamp(bars[i] * 4)}>
						<T x={L} y={yTop - 18} size={40} fill={COLOR.ink}>{r.name}</T>
						<rect x={L} y={yTop} width={WMAX} height={BH} fill={COLOR.grid} />
						<rect x={L} y={yTop} width={w} height={BH} fill={r.color} />
						<T x={L + w - 20} y={yTop + 116} size={128} num fill={INK_DARK} textAnchor="end" opacity={clamp(bars[i] * 3 - 2)}>{Math.round(share * 100)}%</T>
					</g>
				);
			})}
			<T x={L} y={1120} size={30} weight={700} fill={COLOR.muted} opacity={bothP}>{fmt(W4.both)} deaths involved both</T>
			<g opacity={totalP}>
				<T x={CORNER.left} y={CORNER.top + 22} size={34} fill={COLOR.muted}>{W4.year}</T>
				<T x={CORNER.left} y={CORNER.top + 130} size={112} num fill={COLOR.red}>{fmt(W4.total)}</T>
				<T x={CORNER.left} y={CORNER.top + 172} size={28} weight={700} fill={COLOR.muted}>deaths</T>
			</g>
		</Frame>
	);
};
