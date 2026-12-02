// Chart components for the card clips (src/cards.tsx). Each draws inside the panel that Card
// provides, and takes its animation state as props (0 to 1), so a card can open on the previous
// card's end state. Titles and list rows are the Sheet's words. Series, axis and data labels are Claude's.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {C, BODY_FONT, PH, PW, Title} from './look';

type Pt = [number, number];
export type Series = {
	name?: string; color: string; pts: Pt[]; end?: string; width?: number; dy?: number; start?: string;
	until?: number; // draw the line only up to this time
	endO?: number; // opacity of the end label
	dot?: number; // opacity of the dot at the line's head
	startO?: number; // opacity of the start marker
};

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.cubic)});
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.quad)});
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;

const T: React.FC<React.SVGProps<SVGTextElement> & {children: React.ReactNode}> = ({children, ...p}) => (
	<text fontFamily={BODY_FONT} fontWeight={700} fill={C.ink} {...p}>
		{children}
	</text>
);

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

// The points up to time t, with the last one interpolated, so a line can be drawn partway.
const cut = (pts: Pt[], t: number): Pt[] => {
	if (t >= pts[pts.length - 1][0]) return pts;
	const out = pts.filter((p) => p[0] <= t);
	const next = pts[out.length];
	if (out.length && next) {
		const [t0, v0] = out[out.length - 1];
		out.push([t, v0 + ((next[1] - v0) * (t - t0)) / (next[0] - t0)]);
	}
	return out;
};

export const LineChart: React.FC<{
	title?: string;
	series: Series[];
	y: [number, number];
	ticks?: number[];
	fmt?: (v: number) => string;
	axisTitle?: string;
	bare?: number; // 1 = the line alone, filling the panel (card 1); 0 = the full chart
	chrome?: number; // opacity of the title, ticks and year labels
	titleLines?: number;
	to?: number; // last year on the x axis
	until?: number; // draw every line only up to this time
}> = ({title, series, y, ticks = [], fmt = (v) => String(v), axisTitle, bare = 0, chrome = 1, titleLines = 1, to = 2026, until = Infinity}) => {
	const x0 = mixN(110, 50, bare);
	const x1 = PW - mixN(200, 50, bare);
	const yTop = mixN(96 + titleLines * 58 + (axisTitle ? 44 : 0), 90, bare);
	const yBot = PH - mixN(96, 90, bare);
	const X = (t: number) => x0 + ((t - 2019) / (to - 2018)) * (x1 - x0);
	const Y = (v: number) => yBot - ((v - y[0]) / (y[1] - y[0])) * (yBot - yTop);
	return (
		<>
			{title && <div style={{opacity: chrome}}><Title text={title} /></div>}
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				<g opacity={chrome}>
					{axisTitle && <T x={x0 - 70} y={yTop - 26} fontSize={26} fontWeight={700} fill={C.muted}>{axisTitle}</T>}
					{ticks.map((v) => (
						<g key={v}>
							<line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke={C.grid} strokeWidth={2} />
							<T x={x0 - 14} y={Y(v) + 10} fontSize={28} textAnchor="end" fill={C.muted}>{fmt(v)}</T>
						</g>
					))}
					{YEARS.filter((yr) => yr <= to).map((yr) => (
						<T key={yr} x={X(yr + 0.5)} y={yBot + 44} fontSize={28} textAnchor="middle" fill={C.muted}>{`'${String(yr).slice(2)}`}</T>
					))}
				</g>
				<line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.muted} strokeWidth={3} />
				{series.map((s, i) => {
					const pts = cut(s.pts, Math.min(until, s.until ?? Infinity));
					if (!pts.length) return null;
					const d = pts.map(([t, v], j) => `${j ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
					const [lt, lv] = pts[pts.length - 1];
					const endO = s.endO ?? 1;
					return (
						<g key={i}>
							{pts.length > 1 && (
								<>
									<path d={d} fill="none" stroke={C.plate} strokeWidth={(s.width ?? 8) + 6} strokeLinejoin="round" strokeLinecap="round" />
									<path d={d} fill="none" stroke={s.color} strokeWidth={s.width ?? 8} strokeLinejoin="round" strokeLinecap="round" />
								</>
							)}
							{s.start && (
								<g opacity={s.startO ?? 1}>
									<circle cx={X(s.pts[0][0])} cy={Y(s.pts[0][1])} r={11} fill={s.color} stroke={C.plate} strokeWidth={4} />
									<T x={X(s.pts[0][0])} y={Y(s.pts[0][1]) - 24} fontSize={24} textAnchor="middle" fill={C.muted}>{s.start}</T>
								</g>
							)}
							<circle cx={X(lt)} cy={Y(lv)} r={11} fill={s.color} stroke={C.plate} strokeWidth={4} opacity={s.dot ?? 1} />
							<g opacity={endO}>
								{s.end && <T x={X(lt) + 20} y={Y(lv) + 4 + (s.dy ?? 0)} fontSize={38} fontWeight={800}>{s.end}</T>}
								{s.name && <T x={X(lt) + 20} y={Y(lv) + 36 + (s.dy ?? 0)} fontSize={24} fill={C.muted}>{s.name}</T>}
							</g>
						</g>
					);
				})}
			</svg>
		</>
	);
};

const textO = (g: number) => interpolate(g, [0.6, 1], [0, 1], CLAMP);

// `grow` is each bar's height, 0 to 1. `textO` overrides when a bar's value label appears.
export const Bars: React.FC<{
	title: string;
	titleLines?: number;
	bars: {label: string; value: number; text: string; color?: string}[];
	max: number;
	grow?: number[];
	textO?: (number | undefined)[];
}> = ({title, titleLines = 1, bars, max, grow, textO: tO}) => {
	const x0 = 70, x1 = PW - 70, yTop = 110 + titleLines * 58 + 50, yBot = PH - 96;
	const slot = (x1 - x0) / bars.length;
	const w = Math.min(slot - 2, slot * 0.72);
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{bars.map((b, i) => {
					const g = grow?.[i] ?? 1;
					const h = (b.value / max) * (yBot - yTop) * g;
					const cx = x0 + slot * (i + 0.5);
					const r = Math.min(4, h);
					return (
						<g key={i}>
							{h > 0.5 && (
								<path d={`M${cx - w / 2},${yBot} V${yBot - h + r} Q${cx - w / 2},${yBot - h} ${cx - w / 2 + r},${yBot - h} H${cx + w / 2 - r} Q${cx + w / 2},${yBot - h} ${cx + w / 2},${yBot - h + r} V${yBot} Z`}
									fill={b.color ?? C.blue} />
							)}
							<T x={cx} y={yBot - h - 16} fontSize={bars.length > 4 ? 30 : 44} fontWeight={800} textAnchor="middle" opacity={tO?.[i] ?? textO(g)}>{b.text}</T>
							<T x={cx} y={yBot + 44} fontSize={28} textAnchor="middle" fill={C.muted}>{b.label}</T>
						</g>
					);
				})}
				<line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.muted} strokeWidth={3} />
			</svg>
		</>
	);
};

// Numbered list; every row is the Sheet's Video-column text, word for word. Empty rows show the
// number only. `nums` and `o` are the opacity of each number and each row's text.
export const List: React.FC<{title: string; titleLines?: number; rows: string[]; nums?: number[]; o?: number[]}> = ({title, titleLines = 1, rows, nums, o}) => (
	<>
		<Title text={title} />
		<div style={{position: 'absolute', left: 48, right: 48, top: 60 + titleLines * 58 + 40, display: 'flex', flexDirection: 'column', gap: 30}}>
			{rows.map((r, i) => (
				<div key={i} style={{display: 'flex', gap: 18, fontSize: 38, fontWeight: 700, lineHeight: 1.22}}>
					<div style={{width: 46, flexShrink: 0, color: C.blue, fontWeight: 800, opacity: nums?.[i] ?? 1}}>{i + 1}.</div>
					<div style={{opacity: o?.[i] ?? 1}}>{r || ' '}</div>
				</div>
			))}
		</div>
	</>
);

// Bars that can go below zero. `color2` and `mix` fade a bar to a second color (card 49 picks out
// the losing years).
export const SignedBars: React.FC<{
	title?: string;
	bars: {label: string; value: number; text: string; color?: string; color2?: string}[];
	min: number;
	max: number;
	grow?: number[];
	mix?: number;
}> = ({title, bars, min, max, grow, mix = 0}) => {
	const x0 = 60, x1 = PW - 60, yTop = title ? 190 : 110, yBot = PH - 110;
	const Y = (v: number) => yBot - ((v - min) / (max - min)) * (yBot - yTop);
	const slot = (x1 - x0) / bars.length;
	const w = slot * 0.72;
	return (
		<>
			{title && <Title text={title} />}
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{bars.map((b, i) => {
					const g = grow?.[i] ?? 1;
					const cx = x0 + slot * (i + 0.5);
					const yv = Y(b.value * g);
					const top = Math.min(yv, Y(0)), h = Math.abs(yv - Y(0));
					return (
						<g key={i}>
							<rect x={cx - w / 2} y={top} width={w} height={h} rx={Math.min(4, h / 2)} fill={b.color ?? C.blue} />
							{b.color2 && mix > 0 && <rect x={cx - w / 2} y={top} width={w} height={h} rx={Math.min(4, h / 2)} fill={b.color2} opacity={mix} />}
							<T x={cx} y={b.value >= 0 ? top - 14 : top + h + 36} fontSize={bars.length > 4 ? 30 : 44} fontWeight={800} textAnchor="middle" opacity={textO(g)}>{b.text}</T>
							<T x={cx} y={PH - 44} fontSize={bars.length > 4 ? 28 : 30} textAnchor="middle" fill={C.muted}>{b.label}</T>
						</g>
					);
				})}
				<line x1={x0} x2={x1} y1={Y(0)} y2={Y(0)} stroke={C.muted} strokeWidth={3} />
			</svg>
		</>
	);
};

// Pairs of bars per group, one color per measure, with a legend, so the typical year and the
// recent years share one scale. `n` is how many groups the width is divided among; animating it
// from 1 to 3 slides the first group left as the others come in. `est` marks an estimate.
export const GroupedBars: React.FC<{
	title?: string;
	legend: {name: string; color: string}[];
	groups: {label: string; o?: number; bars: ({value: number; text: string; est?: boolean; grow?: number} | null)[]}[];
	min: number;
	max: number;
	n?: number;
}> = ({title, legend, groups, min, max, n}) => {
	const x0 = 50, x1 = PW - 50, yTop = 230, yBot = PH - 110;
	const Y = (v: number) => yBot - ((v - min) / (max - min)) * (yBot - yTop);
	const slot = (x1 - x0) / (n ?? groups.length);
	const w = Math.min(86, (slot * 0.8) / legend.length);
	return (
		<>
			{title && <Title text={title} />}
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{legend.map((l, i) => (
					<g key={i} transform={`translate(${PW / 2 - 300 + i * 300} 132)`}>
						<rect x={0} y={-22} width={28} height={28} rx={4} fill={l.color} />
						<T x={40} y={2} fontSize={28} fill={C.muted}>{l.name}</T>
					</g>
				))}
				{groups.map((g, gi) => {
					const cx = x0 + slot * (gi + 0.5);
					return (
						<g key={gi}>
							{g.bars.map((b, bi) => {
								if (!b) return null;
								const gr = b.grow ?? 1;
								const bx = cx + (bi - legend.length / 2) * (w + 6) + 3;
								const yv = Y(b.value * gr);
								const top = Math.min(yv, Y(0)), h = Math.abs(yv - Y(0));
								const col = legend[bi].color;
								return (
									<g key={bi}>
										{h > 0.5 && (
											<rect x={bx} y={top} width={w} height={h} rx={Math.min(4, h / 2)} fill={col} fillOpacity={b.est ? 0.45 : 1}
												stroke={b.est ? col : 'none'} strokeWidth={b.est ? 4 : 0} strokeDasharray={b.est ? '10 8' : undefined} />
										)}
										<T x={bx + w / 2} y={b.value >= 0 ? top - 12 : top + h + 34} fontSize={30} fontWeight={800} textAnchor="middle" opacity={textO(gr)}>{b.text}</T>
									</g>
								);
							})}
							<T x={cx} y={PH - 44} fontSize={30} textAnchor="middle" fill={C.muted} opacity={g.o ?? 1}>{g.label}</T>
						</g>
					);
				})}
				<line x1={x0} x2={x1} y1={Y(0)} y2={Y(0)} stroke={C.muted} strokeWidth={3} />
			</svg>
		</>
	);
};
