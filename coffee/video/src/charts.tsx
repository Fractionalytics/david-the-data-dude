// Chart components for the coffee cards, drawn inside the panel (840x660). Animation state comes in
// as props (0 to 1), so a card can open on the previous card's end state.
import React from 'react';
import {Easing, interpolate, interpolateColors} from 'remotion';
import data from './data.json';
import {BODY_FONT, C, PH, PW} from './look';

type Pt = number[];
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CL, easing: Easing.inOut(Easing.quad)});
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tint = (t: number, off: string, on: string) => interpolateColors(Math.min(1, Math.max(0, t)), [0, 1], [off, on]);
// The points up to share p of the time axis, the last one interpolated.
const cut = (pts: Pt[], p: number): Pt[] => {
	if (p >= 1) return pts;
	const t = mix(pts[0][0], pts[pts.length - 1][0], p);
	const out = pts.filter((q) => q[0] <= t);
	const [a, b] = [out[out.length - 1], pts[out.length]];
	return b ? [...out, [t, a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0])]] : out;
};
export const T: React.FC<React.SVGProps<SVGTextElement> & {children: React.ReactNode}> = ({children, ...p}) => (
	<text fontFamily={BODY_FONT} fontWeight={700} fill={C.ink} {...p}>{children}</text>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>
);

export type Line = {pts: Pt[]; color: string; value?: string; name?: string; dotted?: boolean; dy?: number; dim?: number; draw?: number; labelO?: number; width?: number; inline?: boolean};
export const Lines: React.FC<{
	lines: Line[]; max: number; min?: number; ticks: number[]; top?: number; right?: number; tariff?: number; tariffO?: number; yLabels?: boolean;
	over?: (X: (t: number) => number, Y: (v: number) => number) => React.ReactNode;
}> = ({lines, max, min = 0, ticks, top = 150, right = 210, tariff = 0, tariffO = 1, yLabels = true, over}) => {
	const x0 = 118, x1 = PW - right, yBot = PH - 66;
	const X = (t: number) => x0 + ((t - 2019.95) / (2026.95 - 2019.95)) * (x1 - x0);
	const Y = (v: number) => yBot - ((v - min) / (max - min)) * (yBot - top);
	const path = (p: Pt[]) => p.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join('');
	const tp = data.tariffPoints as Pt[];
	return (
		<Svg>
			<defs>
				<pattern id="hatch" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
					<rect width={10} height={10} fill={C.cream} opacity={0.35} /><rect width={5} height={10} fill={C.cream} />
				</pattern>
			</defs>
			{ticks.map((v) => (
				<g key={v}>
					<line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? C.muted : C.grid} strokeWidth={v === 0 ? 3 : 2} />
					{yLabels && <T x={x0 - 12} y={Y(v) + 9} fontSize={26} textAnchor="end" fill={C.muted}>{v > 0 ? `+${v}%` : `${v}%`}</T>}
				</g>
			))}
			{[2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
				<T key={y} x={X(y + 0.5)} y={PH - 24} fontSize={26} textAnchor="middle" fill={C.muted}>{`'${y % 100}`}</T>
			))}
			{lines.map((l, i) => {
				if (l.draw === 0) return null;
				const pts = cut(l.pts, l.draw ?? 1);
				const [lt, lv] = pts[pts.length - 1];
				const dim = l.dim ?? 0, o = l.labelO ?? 1;
				const w = mix(l.width ?? 8, 5, dim), color = tint(dim, l.color, C.dim);
				return (
					<g key={i}>
						{!l.dotted && <path d={path(pts)} fill="none" stroke={C.plate} strokeWidth={w + 5} strokeLinejoin="round" />}
						<path d={path(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={l.dotted ? '1 14' : undefined} />
						<circle cx={X(lt)} cy={Y(lv)} r={mix(10, 7, dim)} fill={color} />
						<g opacity={o}>
						{l.inline && l.value && (
							<T x={X(lt) + 20} y={Y(lv) + (l.dy ?? 0) + 10} fontSize={38} fontWeight={800}>{l.value}<tspan dx={10} fontSize={26} fontWeight={700} fill={C.muted}>{l.name}</tspan></T>
						)}
						{!l.inline && l.value && <T x={X(lt) + 20} y={Y(lv) + (l.dy ?? 0) + 8} fontSize={44} fontWeight={800}>{l.value}</T>}
						{!(l.inline && l.value) && l.name && <T x={X(lt) + 20} y={Y(lv) + (l.dy ?? 0) + (l.value ? 38 : 9)} fontSize={26} fill={C.muted}>{l.name}</T>}
						</g>
					</g>
				);
			})}
			{tariff > 0 && (
				<g opacity={tariffO}>
				<clipPath id="wipe"><rect x={X(tp[0][0]) - 20} y={0} height={PH} width={tariff * (X(tp[tp.length - 1][0]) - X(tp[0][0]) + 40)} /></clipPath>
				<path clipPath="url(#wipe)" fill="url(#hatch)" stroke={C.cream} strokeWidth={4} strokeLinejoin="round" d={`${path([[tp[0][0] - 1 / 12, 159], ...tp.map(([t, b, v]) => [t, b + v])])}${[...tp].reverse().map(([t, b]) => `L${X(t).toFixed(1)},${Y(b).toFixed(1)}`).join('')}Z`} />
				</g>
			)}
			{over?.(X, Y)}
		</Svg>
	);
};

export const Tariff: React.FC<{grow?: number; avg?: number; avgO?: number; avgLine?: number; peak?: number; peakO?: number; month?: number; exempt?: number; exemptO?: number}> = ({grow = 1, avgLine = 0, avg = 0, peak = 0, peakO = 0, month = 0, exempt = 0, exemptO = 0}) => {
	const b = data.tariffCents as [string, number][];
	const x0 = 100, x1 = PW - 40, top = 170, yBot = PH - 66, s = (x1 - x0) / b.length;
	const Y = (v: number) => yBot - (v / 85) * (yBot - top);
	const at = (k: string) => x0 + s * (b.findIndex((r) => r[0] === k) + 0.5);
	// How lit each bar is: all, then only October, then only November.
	const lit = (k: string) => (k === '2025-10' ? 1 - exempt : k === '2025-11' ? Math.max(1 - peak, exempt) : 1 - Math.max(peak, exempt));
	return (
		<Svg>
			{[0, 20, 40, 60, 80].map((v) => (
				<g key={v}>
					<line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke={v ? C.grid : C.muted} strokeWidth={v ? 2 : 3} />
					<T x={x0 - 12} y={Y(v) + 9} fontSize={26} textAnchor="end" fill={C.muted}>{`${v}¢`}</T>
				</g>
			))}
			{b.map(([k, v], i) => {
				const h = (yBot - Y(v)) * ramp(grow * 1.6 - (i - 3) * 0.085, 0, 1);
				return v >= 0.5 && h > 0.5 && <rect key={k} x={at(k) - s * 0.39} width={s * 0.78} y={yBot - h} height={h} rx={4} fill={tint(lit(k), C.dim, C.cream)} />;
			})}
			{[['2025-01', "Jan '25"], ['2025-07', 'Jul'], ['2026-01', "Jan '26"], ['2026-07', 'Jul']].map(([k, l]) => (
				<T key={k} x={at(k)} y={PH - 24} fontSize={26} textAnchor="middle" fill={C.muted}>{l}</T>
			))}
			{avgLine > 0 && (
				<g>
					<clipPath id="avg"><rect x={at('2025-05') - s} y={0} height={PH} width={avgLine * 9 * s} /></clipPath>
					<g clipPath="url(#avg)">
					<line x1={at('2025-05') - s / 2} x2={at('2025-11') + s / 2} y1={Y(data.tariffAvg)} y2={Y(data.tariffAvg)} stroke={C.plate} strokeWidth={14} />
					<line x1={at('2025-05') - s / 2} x2={at('2025-11') + s / 2} y1={Y(data.tariffAvg)} y2={Y(data.tariffAvg)} stroke={C.shelf} strokeWidth={8} strokeDasharray="1 14" strokeLinecap="round" />
					</g>
					<g opacity={avg}><T x={at('2025-11') + s} y={Y(data.tariffAvg) + 8} fontSize={52} fontWeight={800}>{`${Math.round(data.tariffAvg)}¢`}</T>
					<T x={at('2025-11') + s} y={Y(data.tariffAvg) + 42} fontSize={26} fill={C.muted}>average, May–Nov</T></g>
				</g>
			)}
			{peakO + month > 0 && (
				<>
					<T opacity={peakO} x={at('2025-10') + s * 0.8} y={Y(74) + 34} fontSize={64} fontWeight={800}>74¢</T>
					<T opacity={month} x={at('2025-10') + s * 0.8} y={Y(74) + 70} fontSize={26} fill={C.muted}>October 2025</T>
				</>
			)}
			{exemptO > 0 && (
				<g opacity={exemptO}>
					<T x={at('2025-11') + s} y={Y(30) + 10} fontSize={40} fontWeight={800}>Exempt</T>
					<T x={at('2025-11') + s} y={Y(30) + 44} fontSize={26} fill={C.muted}>from Nov 13, 2025</T>
				</g>
			)}
		</Svg>
	);
};

// `lines` draws the starting picture; `shift` moves supply left and the price up.
export const Curves: React.FC<{lines: number; shift: number}> = ({lines, shift}) => {
	const top = 120, x0 = 110, yBot = PH - 80, X = (v: number) => x0 + v * 59, Y = (v: number) => yBot - v * 45;
	// Supply is price = amount + 3 * shift; demand is price = 10 - amount.
	const q = 5 - 1.5 * shift, p = 5 + 1.5 * shift;
	const along = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
	const seg = (a: Pt, b: Pt) => ({x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1])});
	return (
		<Svg>
			<defs><marker id="ah" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={4} markerHeight={4} orient="auto"><path d="M0,0L10,5L0,10Z" fill={C.beans} /></marker></defs>
			<path d={`M${x0},${top}V${yBot}H${PW - 50}`} fill="none" stroke={C.muted} strokeWidth={4} />
			<T x={64} y={(top + yBot) / 2} fontSize={34} textAnchor="middle" fill={C.muted} transform={`rotate(-90 64 ${(top + yBot) / 2})`}>Price</T>
			<T x={(x0 + PW - 50) / 2} y={PH - 28} fontSize={34} textAnchor="middle" fill={C.muted}>Amount of coffee</T>
			{lines > 0 && <line {...seg([1, 9], along([1, 9], [9, 1], lines))} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />}
			{lines > 0 && <line {...seg([1, 1], along([1, 1], [9, 9], lines))} stroke={C.dim} strokeWidth={9} strokeLinecap="round" />}
			{lines > 0 && <line {...seg([1, 1 + 3 * shift], along([1, 1 + 3 * shift], [9 - 3 * shift, 9], lines))} stroke={C.beans} strokeWidth={9} strokeLinecap="round" />}
			{shift > 0.35 && <line {...seg([6.9, 7.4], [6.9 - 2 * ramp(shift, 0.35, 1), 7.4])} stroke={C.beans} strokeWidth={8} markerEnd="url(#ah)" />}
			<g opacity={ramp(lines, 0.8, 1)}>
				{shift > 0 && <line {...seg([0, 5], [5, 5])} stroke={C.dim} strokeWidth={5} strokeDasharray="1 13" strokeLinecap="round" />}
				{shift > 0 && <circle cx={X(5)} cy={Y(5)} r={13} fill={C.dim} />}
				<line {...seg([0, p], [q, p])} stroke={C.shelf} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" />
				<circle cx={X(q)} cy={Y(p)} r={17} fill={C.shelf} stroke={C.plate} strokeWidth={4} />
				<T x={X(9.2)} y={Y(0.9)} fontSize={34}>Demand</T>
				<T x={X(9.2 - 3 * shift)} y={Y(9.2)} fontSize={34}>Supply</T>
				<T x={X(9.2)} y={Y(9) + 10} fontSize={28} fill={C.muted} opacity={ramp(shift, 0.7, 1)}>before</T>
			</g>
		</Svg>
	);
};

// The regional maps are 540 tall; on a taller panel they grow from the bottom edge to reach the title (1 at 660).
const GROW = (PH - 120) / 540;
const grown = `translate(${(PW / 2) * (1 - GROW)} ${PH * (1 - GROW)}) scale(${GROW})`;

type MapData = {w: number; h: number; land: string[]; lit: Record<string, string>; regions: string[]; labels: [string, number, number][]};
// `lit`: 0 to 1 per country.
export const MapView: React.FC<{id: 'world' | 'asia'; top?: number; lit?: Record<string, number>}> = ({id, top = PH - 540, lit = {}}) => {
	const m = (data.maps as unknown as Record<string, MapData>)[id];
	const small = id === 'world';
	return (
		<Svg>
			{!small && <clipPath id={`c-${id}`}><rect x={0} y={top} width={PW} height={PH - top} /></clipPath>}
			<g transform={small ? undefined : grown} clipPath={small ? undefined : `url(#c-${id})`}>
				<g transform={`translate(0 ${top})`}>
					{m.land.map((d, i) => <path key={i} d={d} fill={C.land} stroke={C.plate} strokeWidth={small ? 1 : 2} />)}
					{Object.entries(m.lit).map(([n, d]) => <path key={n} d={d} fill={tint(lit[n] ?? 1, C.land, C.beans)} stroke={C.plate} strokeWidth={small ? 1 : 2} />)}
					{m.labels.map(([s, x, y]) => <T key={s} x={x} y={y} opacity={lit[s] ?? 1} fontSize={40} fontWeight={800} textAnchor="middle" stroke={C.plate} strokeWidth={8} paintOrder="stroke">{s}</T>)}
				</g>
			</g>
		</Svg>
	);
};

// South America: Brazil and its three arabica states, then one continuous zoom (0 to 1) to Colombia.
export const SouthAmerica: React.FC<{brazil: number; states: number; zoom?: number; colombia?: number; departments?: number}> = ({brazil, states, zoom = 0, colombia = 0, departments = 0}) => {
	const m = (data.maps as unknown as Record<string, MapData>).south, top = PH - 540;
	const [, cx, cy] = m.labels.find((l) => l[0] === 'center')!;
	const k = 3.1 ** zoom, u = zoom === 0 ? 0 : (1 - 1 / k) / (1 - 1 / 3.1);
	// The map point at the middle of the frame moves from the full view's center to Colombia.
	const mx = mix(PW / 2, cx, u), my = mix(270, cy, u);
	const px = (x: number) => PW / 2 + (x - mx) * k, py = (y: number) => 270 + (y - my) * k;
	const TAN = '#B08A66', sw = 2 / k;
	const name = (s: string, o: number) => {
		const l = m.labels.find((q) => q[0] === s)!;
		return o > 0 && <T x={px(l[1])} y={top + py(l[2])} opacity={o} fontSize={40} fontWeight={800} textAnchor="middle" stroke={C.plate} strokeWidth={8} paintOrder="stroke">{s}</T>;
	};
	return (
		<Svg>
			<clipPath id="south"><rect x={0} y={top} width={PW} height={540} /></clipPath>
			<g transform={grown} clipPath="url(#south)">
				<g transform={`translate(${PW / 2 - mx * k} ${top + 270 - my * k}) scale(${k})`}>
					{m.land.map((d, i) => <path key={i} d={d} fill={C.land} stroke={C.plate} strokeWidth={sw} />)}
					<path d={m.lit.Brazil} fill={tint(brazil, C.land, TAN)} stroke={C.plate} strokeWidth={sw} />
					<path d={m.lit.Colombia} fill={tint(colombia, C.land, TAN)} stroke={C.plate} strokeWidth={sw} />
					{m.regions.map((d, i) => <path key={i} d={d} fill={C.beans} stroke={C.plate} strokeWidth={sw} opacity={i < 3 ? states : departments} />)}
				</g>
				{name('Brazil', brazil * (1 - ramp(zoom, 0, 0.4)))}
				{name('Colombia', colombia)}
			</g>
		</Svg>
	);
};

// `grow`: height of each bar, `lit`: red against gray, `forecast`: the 2027 bar.
export const Stock: React.FC<{grow?: (i: number) => number; lit?: (i: number) => number; forecast?: number}> = ({grow = () => 1, lit = () => 1, forecast = 0}) => {
	const b = data.weeks as [number, number][];
	const x0 = 40, x1 = PW - 40, top = 190, yBot = PH - 66, s = (x1 - x0) / 8;
	return (
		<Svg>
			<line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.muted} strokeWidth={3} />
			{b.map(([y, v], i) => {
				const x = x0 + s * i + s * 0.11, w = s * 0.78, fc = y === 2027;
				const g = fc ? forecast : grow(i), h = (v / 12.5) * (yBot - top) * g, o = ramp(g, 0.75, 1);
				return (
					<g key={y}>
						{h > 1 && <rect x={x + (fc ? 3 : 0)} width={w - (fc ? 6 : 0)} y={yBot - h} height={h} rx={4} fill={fc ? 'none' : tint(lit(i), C.dim, C.beans)} stroke={fc ? C.shelf : 'none'} strokeWidth={6} strokeDasharray={fc ? '14 9' : undefined} />}
						<T x={x + w / 2} y={yBot - h - 14} opacity={o} fontSize={fc ? 40 : 32} fontWeight={800} textAnchor="middle" fill={fc ? C.ink : tint(lit(i), C.muted, C.ink)}>{v.toFixed(1)}</T>
						{(!fc || forecast > 0) && <T x={x + w / 2} y={PH - 24} opacity={fc ? o : 1} fontSize={26} textAnchor="middle" fill={C.muted}>{`'${y % 100}`}</T>}
						{fc && <T x={x + w / 2} y={yBot - h - 56} opacity={o} fontSize={24} textAnchor="middle" fill={C.muted}>forecast</T>}
					</g>
				);
			})}
		</Svg>
	);
};
