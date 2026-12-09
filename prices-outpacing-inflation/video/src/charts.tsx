// Chart components for the card clips (src/cards.tsx). Each draws inside the panel that Card
// provides, and takes its animation state as props (0 to 1), so a card can open on the previous
// card's end state. Titles and list rows are the Sheet's words. Series, axis and data labels are Claude's.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {C, BODY_FONT, PH, PW, TITLE_FONT, Title} from './look';

type Pt = [number, number];
export type Series = {
	name?: string; color: string; pts: Pt[]; end?: string; width?: number; dy?: number;
	until?: number; // draw the line only up to this time
	endO?: number; // opacity of the end label
	dot?: number; // opacity of the dot at the line's head
	swatch?: boolean; // a dot in the series colour beside the label, when labels are stacked away from their lines
};
export type Scale = {X: (t: number) => number; Y: (v: number) => number; yTop: number; yBot: number; x0: number; x1: number};

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.cubic)});
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.quad)});
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;

export const T: React.FC<React.SVGProps<SVGTextElement> & {children: React.ReactNode}> = ({children, ...p}) => (
	<text fontFamily={BODY_FONT} fontWeight={700} fill={C.ink} {...p}>
		{children}
	</text>
);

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
	from?: number; // first year on the x axis
	to?: number; // last year on the x axis (the axis runs to the end of it)
	xTicks?: {t: number; label: string}[]; // default: one per year, at mid-year
	until?: number; // draw every line only up to this time
	right?: number; // room kept at the right for end labels
	under?: (s: Scale) => React.ReactNode; // drawn beneath the lines
	over?: (s: Scale) => React.ReactNode; // drawn above the lines
}> = ({title, series, y, ticks = [], fmt = (v) => String(v), axisTitle, bare = 0, chrome = 1, titleLines = 1, from = 2019, to = 2026, xTicks, until = Infinity, right = 200, under, over}) => {
	const x0 = mixN(110, 50, bare);
	const x1 = PW - mixN(right, 50, bare);
	const yTop = mixN(40 + titleLines * 58 + (titleLines ? 56 : 0) + (axisTitle ? 44 : 0), 90, bare);
	const yBot = PH - mixN(96, 90, bare);
	const X = (t: number) => x0 + ((t - from) / (to + 1 - from)) * (x1 - x0);
	const Y = (v: number) => yBot - ((v - y[0]) / (y[1] - y[0])) * (yBot - yTop);
	const scale = {X, Y, yTop, yBot, x0, x1};
	const xt = xTicks ?? Array.from({length: to - from + 1}, (_, i) => ({t: from + i + 0.5, label: `'${String(from + i).slice(2)}`}));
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
					{xt.map((k) => (
						<T key={k.t} x={X(k.t)} y={yBot + 44} fontSize={28} textAnchor="middle" fill={C.muted}>{k.label}</T>
					))}
				</g>
				{under?.(scale)}
				<line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.muted} strokeWidth={3} opacity={mixN(chrome, 1, bare)} />
				{series.map((s, i) => {
					const pts = cut(s.pts, Math.min(until, s.until ?? Infinity));
					if (!pts.length) return null;
					const d = pts.map(([t, v], j) => `${j ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
					const [lt, lv] = pts[pts.length - 1];
					const ly = Y(lv) + (s.dy ?? 0);
					const lx = X(lt) + (s.swatch ? 44 : 20);
					return (
						<g key={i}>
							{pts.length > 1 && (
								<>
									<path d={d} fill="none" stroke={C.plate} strokeWidth={(s.width ?? 8) + 6} strokeLinejoin="round" strokeLinecap="round" />
									<path d={d} fill="none" stroke={s.color} strokeWidth={s.width ?? 8} strokeLinejoin="round" strokeLinecap="round" />
								</>
							)}
							<circle cx={X(lt)} cy={Y(lv)} r={11} fill={s.color} stroke={C.plate} strokeWidth={4} opacity={s.dot ?? 1} />
							<g opacity={s.endO ?? 1}>
								{s.swatch && <circle cx={X(lt) + 28} cy={ly + 6} r={9} fill={s.color} />}
								{s.end && <T x={lx} y={ly + 4} fontSize={s.swatch ? 30 : 38} fontWeight={800}>{s.end}</T>}
								{s.name && <T x={lx} y={ly + (s.swatch ? 32 : 36)} fontSize={s.swatch ? 22 : 24} fill={C.muted}>{s.name}</T>}
							</g>
						</g>
					);
				})}
				{over?.(scale)}
			</svg>
		</>
	);
};

const textO = (g: number) => interpolate(g, [0.6, 1], [0, 1], CLAMP);

// `grow` is each bar's height, 0 to 1. `note` is a small axis description under the title.
export const Bars: React.FC<{
	title: string;
	titleLines?: number;
	note?: string;
	bars: {label: string; value: number; text: string; color?: string}[];
	max: number;
	grow?: number[];
}> = ({title, titleLines = 1, note, bars, max, grow}) => {
	const x0 = 70, x1 = PW - 70, yTop = 110 + titleLines * 58 + 50 + (note ? 30 : 0), yBot = PH - 96;
	const slot = (x1 - x0) / bars.length;
	const w = Math.min(slot - 2, slot * 0.72);
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{note && <T x={PW / 2} y={60 + titleLines * 58 + 36} fontSize={26} textAnchor="middle" fill={C.muted}>{note}</T>}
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
							<T x={cx} y={yBot - h - 16} fontSize={bars.length > 4 ? 30 : 44} fontWeight={800} textAnchor="middle" opacity={textO(g)}>{b.text}</T>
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
					<div style={{opacity: o?.[i] ?? 1}}>{r || ' '}</div>
				</div>
			))}
		</div>
	</>
);

// One dot per `per` farms, filling row by row. `shown` is the share of dots drawn, 0 to 1.
// `big` is the opacity of a large number over the grid (playbook: about 190px on a dark scrim).
export const DotGrid: React.FC<{title: string; count: number; shown: number; keyText: string; big?: number; bigText?: string; bigLabel?: string}> = ({title, count, shown, keyText, big = 0, bigText, bigLabel}) => {
	const cols = 32, x0 = 44, x1 = PW - 44, yTop = 132;
	const step = (x1 - x0) / cols;
	const n = Math.round(count * shown);
	const rows = Math.ceil(count / cols);
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{Array.from({length: n}, (_, i) => (
					<circle key={i} cx={x0 + step * ((i % cols) + 0.5)} cy={yTop + step * (Math.floor(i / cols) + 0.5)} r={6.5} fill={C.gray} />
				))}
				<T x={PW / 2} y={yTop + rows * step + 46} fontSize={26} textAnchor="middle" fill={C.muted} opacity={ramp(shown, 0.1, 0.4)}>{keyText}</T>
				{big > 0 && (
					<g opacity={big}>
						<rect x={PW / 2 - 200} y={yTop + 40} width={400} height={290} rx={28} fill="#000" fillOpacity={0.72} />
						<text x={PW / 2} y={yTop + 232} fontFamily={TITLE_FONT} fontWeight={800} fontSize={190} textAnchor="middle" fill={C.blue}>{bigText}</text>
						<T x={PW / 2} y={yTop + 296} fontSize={34} textAnchor="middle">{bigLabel}</T>
					</g>
				)}
			</svg>
		</>
	);
};

const Coin: React.FC<{cx: number; cy: number; r: number; color: string; dashed?: boolean; text: string}> = ({cx, cy, r, color, dashed, text}) => (
	<g>
		<circle cx={cx} cy={cy} r={r} fill={dashed ? 'none' : color} stroke={color} strokeWidth={6} strokeDasharray={dashed ? '12 9' : undefined} />
		<text x={cx} y={cy + r * 0.36} fontFamily={TITLE_FONT} fontWeight={800} fontSize={r * 1.15} textAnchor="middle" fill={dashed ? color : C.plate}>{text}</text>
	</g>
);

// The keep-or-sell choice as two paths from one animal (cards 16 to 19). `sell`, `hold` and `later`
// are how far each part has appeared, 0 to 1. Path labels are the Sheet's Video-column words.
export const Decision: React.FC<{title: string; sell: number; hold: number; later: number; labels: {sell: string; hold: string}}> = ({title, sell, hold, later, labels}) => {
	const top = {x: PW / 2, y: 168};
	const L = {x: 190, y: 418}, Rx = 570;
	const ticks = [318, 382, 446];
	const arrow = (x: number, t: number, color: string) => {
		const ex = mixN(top.x + (x < top.x ? -46 : 46), x, t), ey = mixN(top.y + 44, 290, t);
		return <line x1={top.x + (x < top.x ? -46 : 46)} y1={top.y + 44} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />;
	};
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{/* the animal: a simple cow head, drawn, so no emoji font is needed */}
				<g transform={`translate(${top.x} ${top.y})`}>
					<ellipse cx={-52} cy={-22} rx={22} ry={11} fill={C.ink} transform="rotate(-24 -52 -22)" />
					<ellipse cx={52} cy={-22} rx={22} ry={11} fill={C.ink} transform="rotate(24 52 -22)" />
					<rect x={-38} y={-44} width={76} height={84} rx={32} fill={C.ink} />
					<rect x={-28} y={6} width={56} height={36} rx={17} fill={C.muted} />
					<circle cx={-16} cy={-12} r={6} fill={C.plate} />
					<circle cx={16} cy={-12} r={6} fill={C.plate} />
					<circle cx={-11} cy={24} r={4} fill={C.plate} />
					<circle cx={11} cy={24} r={4} fill={C.plate} />
				</g>
				{sell > 0 && (
					<g>
						{arrow(L.x, ramp(sell, 0, 0.5), C.blue)}
						<g opacity={ramp(sell, 0.2, 0.6)}><T x={L.x - 10} y={250} fontSize={34} fontWeight={800} textAnchor="end">{labels.sell}</T></g>
						<g opacity={ramp(sell, 0.5, 1)}>
							<Coin cx={L.x} cy={L.y - 50} r={62} color={C.blue} text="$" />
							<T x={L.x} y={L.y + 62} fontSize={28} textAnchor="middle" fill={C.muted}>Today</T>
						</g>
					</g>
				)}
				{hold > 0 && (
					<g>
						{arrow(Rx, ramp(hold, 0, 0.3), C.gray)}
						<g opacity={ramp(hold, 0.1, 0.4)}><T x={Rx + 14} y={250} fontSize={34} fontWeight={800}>{labels.hold}</T></g>
						<line x1={Rx} y1={296} x2={Rx} y2={mixN(296, 470, ramp(hold, 0.3, 1))} stroke={C.gray} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
						{ticks.map((ty, i) => (
							<g key={i} opacity={ramp(hold, 0.35 + i * 0.2, 0.55 + i * 0.2)}>
								<line x1={Rx - 16} x2={Rx + 16} y1={ty} y2={ty} stroke={C.gray} strokeWidth={6} strokeLinecap="round" />
								<T x={Rx + 30} y={ty + 10} fontSize={28} fill={C.muted}>{`Year ${i + 1}`}</T>
							</g>
						))}
					</g>
				)}
				{later > 0 && (
					<g opacity={ramp(later, 0, 0.6)}>
						<Coin cx={Rx} cy={534} r={54} color={C.blue} dashed text="$?" />
						<T x={Rx - 74} y={544} fontSize={28} textAnchor="end" fill={C.muted}>In about 3 years</T>
					</g>
				)}
			</svg>
		</>
	);
};

// Horizontal bars compared by length, one row each (card 32).
export const HBars: React.FC<{title: string; titleLines?: number; note?: string; rows: {label: string; value: number; text: string; color?: string}[]; max: number; grow?: number[]}> = ({title, titleLines = 1, note, rows, max, grow}) => {
	const xL = 44, xBar = 232, xMax = PW - 250, yTop = 60 + titleLines * 58 + (note ? 64 : 30), yBot = PH - 34;
	const slot = (yBot - yTop) / rows.length;
	const h = Math.min(64, slot * 0.6);
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				{note && <T x={PW / 2} y={60 + titleLines * 58 + 36} fontSize={26} textAnchor="middle" fill={C.muted}>{note}</T>}
				{rows.map((r, i) => {
					const g = grow?.[i] ?? 1;
					const w = Math.max(0, (r.value / max) * (xMax - xBar) * g);
					const cy = yTop + slot * (i + 0.5);
					return (
						<g key={i}>
							<T x={xL} y={cy + 12} fontSize={34} fontWeight={800}>{r.label}</T>
							{w > 0.5 && <rect x={xBar} y={cy - h / 2} width={w} height={h} rx={Math.min(4, w / 2)} fill={r.color ?? C.blue} />}
							<T x={xBar + w + 16} y={cy + 11} fontSize={30} fontWeight={800} opacity={textO(g)}>{r.text}</T>
						</g>
					);
				})}
				<line x1={xBar} x2={xBar} y1={yTop + 6} y2={yBot - 6} stroke={C.muted} strokeWidth={3} />
			</svg>
		</>
	);
};

// One thin bar per month, appearing left to right up to `until` (cards 34 to 36).
export const MonthBars: React.FC<{title: string; axisTitle: string; pts: Pt[]; max: number; ticks: number[]; from: number; to: number; until: number}> = ({title, axisTitle, pts, max, ticks, from, to, until}) => {
	const x0 = 96, x1 = PW - 44, yTop = 60 + 58 + 84, yBot = PH - 96;
	const X = (t: number) => x0 + ((t - from) / (to + 1 - from)) * (x1 - x0);
	const Y = (v: number) => yBot - (v / max) * (yBot - yTop);
	const w = ((x1 - x0) / ((to + 1 - from) * 12)) * 0.72;
	return (
		<>
			<Title text={title} />
			<svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0}}>
				<T x={x0 - 60} y={yTop - 30} fontSize={26} fill={C.muted}>{axisTitle}</T>
				{ticks.map((v) => (
					<g key={v}>
						<line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke={C.grid} strokeWidth={2} />
						<T x={x0 - 14} y={Y(v) + 10} fontSize={28} textAnchor="end" fill={C.muted}>{v}</T>
					</g>
				))}
				{Array.from({length: to - from + 1}, (_, i) => (
					<T key={i} x={X(from + i + 0.5)} y={yBot + 44} fontSize={28} textAnchor="middle" fill={C.muted}>{`'${String(from + i).slice(2)}`}</T>
				))}
				{pts.filter(([t, v]) => v > 0 && t <= until + 0.04).map(([t, v]) => {
					const g = interpolate(until - t, [-0.04, 0.12], [0, 1], CLAMP);
					const h = (v / max) * (yBot - yTop) * g;
					return <rect key={t} x={X(t) - w / 2} y={yBot - h} width={w} height={h} rx={Math.min(2, h / 2)} fill={C.blue} />;
				})}
				<line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.muted} strokeWidth={3} />
			</svg>
		</>
	);
};
