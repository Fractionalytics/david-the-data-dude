// DDD23 card clips, postcard theme (David, 2026-12-21: "Postcard (D)"; stills approved, "Animate now").
// Titles and list text are the Sheet's On-Screen Text (Script v6), word for word. Sources for
// every number are in data.ts.
//
// Cards that build on the card before (2 on 1, 3 on 2, 12 on 11, 20/23/29 on 19, 36 on 35, the
// "A Better System" list) open on the previous card's last frame and animate only what is new,
// so the cut between clips doesn't flash. Cue frames are estimates from where a phrase falls in
// the line; each card's length is fixed by the Sheet's Start times (timing.ts).
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';

import {CORNER, Frame, T, TH, Title, t} from './look';
import * as D from './data';

// ---------------------------------------------------------------- shared pieces

/** Eased 0-1 progress starting at frame `a`, lasting `d` frames. */
const at = (f: number, a: number, d = 12) => t(f, a, a + d);

type Scale = {x: (v: number) => number; y: (v: number) => number};
const PLOT = {left: 160, right: 900, top: 560, bottom: 1120};
const scale = (x0: number, x1: number, y0: number, y1: number, plot = PLOT): Scale => ({
	x: (v) => plot.left + ((v - x0) / (x1 - x0)) * (plot.right - plot.left),
	y: (v) => plot.bottom - ((v - y0) / (y1 - y0)) * (plot.bottom - plot.top),
});

/** Shows its children from x0 rightward, up to fraction p of the way to x1 (draws a line on). */
const Reveal: React.FC<{p: number; x0: number; x1: number; children: React.ReactNode}> = ({p, x0, x1, children}) => {
	const id = `r${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
	if (p <= 0) return null;
	return (
		<g>
			<defs><clipPath id={id}><rect x={x0 - 40} y={0} width={(x1 - x0) * p + 80 * Math.min(1, p * 4)} height={1920} /></clipPath></defs>
			<g clipPath={`url(#${id})`}>{children}</g>
		</g>
	);
};

const Sub: React.FC<{text: string; y?: number; p?: number}> = ({text, y = 520, p = 1}) => (
	<T th={TH} x={120} y={y} size={30} fill={TH.muted} opacity={p}>{text}</T>
);

const Grid: React.FC<{s: Scale; ys: number[]; fmt: (v: number) => string; xs: number[]; plot?: typeof PLOT; labels?: number; p?: number}> = ({
	s, ys, fmt, xs, plot = PLOT, labels = 1, p = 1,
}) => (
	<g opacity={p}>
		{ys.map((v) => (
			<g key={v}>
				<line x1={plot.left} x2={plot.right} y1={s.y(v)} y2={s.y(v)} stroke={TH.grid} strokeWidth={2} />
				<T th={TH} x={plot.left - 14} y={s.y(v) + 10} size={28} fill={TH.muted} textAnchor="end" opacity={labels}>{fmt(v)}</T>
			</g>
		))}
		{xs.map((v) => <T key={v} th={TH} x={s.x(v)} y={plot.bottom + 48} size={30} fill={TH.muted} textAnchor="middle" opacity={labels}>{String(v)}</T>)}
	</g>
);

const Line: React.FC<{s: Scale; pts: [number, number][]; color: string; dotted?: boolean; w?: number; dots?: boolean; p?: number}> = ({
	s, pts, color, dotted, w = 11, dots, p = 1,
}) => (
	<Reveal p={p} x0={s.x(pts[0][0])} x1={s.x(pts[pts.length - 1][0])}>
		<polyline
			points={pts.map(([a, b]) => `${s.x(a)},${s.y(b)}`).join(' ')} fill="none" stroke={color}
			strokeWidth={dotted ? w * 0.6 : w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dotted ? '2 16' : undefined}
		/>
		{dots && pts.map(([a, b]) => <circle key={a} cx={s.x(a)} cy={s.y(b)} r={w * 1.1} fill={color} />)}
	</Reveal>
);

type Row = {label?: string; value: string; color: string; p?: number};
/** Big figures in the free corner beside David. Each row fades and rises in by its own p. */
const Stats: React.FC<{rows: Row[]; note?: string; noteP?: number; labelP?: number}> = ({rows, note, noteP = 1, labelP = 1}) => {
	const step = rows.length > 2 ? 150 : 215;
	const big = rows.length > 2 ? 108 : 150;
	return (
		<g>
			{rows.map((r, i) => {
				const top = CORNER.top + i * step, p = r.p ?? 1;
				return (
					<g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 24})`}>
						{r.label && <T th={TH} x={CORNER.left} y={top + 30} size={30} fill={TH.muted} opacity={labelP}>{r.label}</T>}
						<T th={TH} x={CORNER.left} y={top + 30 + big * 0.85} size={big} num fill={r.color}>{r.value}</T>
					</g>
				);
			})}
			{note && rows.length < 3 && <T th={TH} x={CORNER.left} y={CORNER.top + rows.length * step + 20} size={26} fill={TH.muted} opacity={noteP}>{note}</T>}
		</g>
	);
};

/** A numbered or bulleted list. `ps` gives each item's progress; empty items keep their number. */
const List: React.FC<{items: string[]; ps: number[]; numP?: number[]; numbered?: boolean; top?: number; gap?: number; size?: number}> = ({
	items, ps, numP, numbered = true, top = 600, gap = 175, size = 54,
}) => (
	<g>
		{items.map((text, i) => {
			const y = top + i * gap, p = ps[i] ?? 1;
			return (
				<g key={i}>
					<g opacity={numbered ? (numP?.[i] ?? 1) : p}>
						{numbered
							? <T th={TH} x={130} y={y + 40} size={120} num fill={TH.main}>{i + 1}.</T>
							: <circle cx={160} cy={y - 50 + size * 0.6} r={16} fill={TH.main} /* centred on the first line */ />}
					</g>
					<foreignObject x={numbered ? 240 : 205} y={y - 50} width={680} height={gap}>
						<div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, lineHeight: 1.12, color: TH.ink, opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>{text}</div>
					</foreignObject>
				</g>
			);
		})}
	</g>
);

/** Plain HTML text block positioned on the frame (for wrapped labels). */
const Txt: React.FC<{x: number; y: number; w: number; size: number; color?: string; weight?: number; children: React.ReactNode; align?: 'left' | 'right' | 'center'; p?: number}> = ({
	x, y, w, size, color = TH.ink, weight = 800, children, align = 'left', p = 1,
}) => (
	<foreignObject x={x} y={y} width={w} height={size * 8}>
		<div style={{fontFamily: 'Inter', fontWeight: weight, fontSize: size, lineHeight: 1.12, color, textAlign: align, opacity: p}}>{children}</div>
	</foreignObject>
);

const pct = (v: number) => `+${Math.round(v - 100)}%`;

// ---------------------------------------------------------------- cards 1-3: premiums vs prices

const premS = scale(2018, 2026, 90, 200);
const PremChart: React.FC<{draw: number; ext: number; la?: number; labels: number}> = ({draw, ext, la = 0, labels}) => (
	<g>
		<Grid s={premS} ys={[100, 150, 200]} fmt={String} xs={[2018, 2020, 2022, 2024, 2026]} labels={labels} />
		<Line s={premS} pts={D.CPI} color={TH.ref} p={draw} />
		<Line s={premS} pts={D.CPI_EXT} color={TH.ref} dotted p={ext} />
		<Line s={premS} pts={D.LA} color={TH.second} p={la} />
		<Line s={premS} pts={D.FL} color={TH.main} w={13} p={draw} />
		<Line s={premS} pts={D.FL_EXT} color={TH.main} w={13} dotted p={ext} />
	</g>
);

// Card 1 runs 33 frames: the hook. Lines draw fast, then the two big numbers land.
export const Card1: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH}>
			<PremChart draw={t(f, 0, 20)} ext={t(f, 18, 26)} labels={0} />
			<Stats rows={[{value: pct(189), color: TH.main, p: at(f, 12, 10)}, {value: pct(124.9), color: TH.ref, p: at(f, 18, 10)}]} />
		</Frame>
	);
};

// Card 1, version 2 (David, 2026-12-22): 34 frames (01:04). Same picture, paced to the longer
// clip; its last frame is Card 2's first, so it cuts straight into the current Card 2.
export const Card1v2: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH}>
			<PremChart draw={t(f, 0, 21)} ext={t(f, 19, 28)} labels={0} />
			<Stats rows={[{value: pct(189), color: TH.main, p: at(f, 12, 10)}, {value: pct(124.9), color: TH.ref, p: at(f, 19, 10)}]} />
		</Frame>
	);
};

export const Card2: React.FC = () => {
	const f = useCurrentFrame(), p = at(f, 0, 15);
	return (
		<Frame th={TH} title={<Title th={TH} text="Florida Homeowners' Insurance Premiums" p={p} />}>
			<Sub text="Average premium, 2018 = 100. Dotted: rough, and partial years" p={p} />
			<PremChart draw={1} ext={1} labels={p} />
			<Stats rows={[{label: 'Florida premiums', value: pct(189), color: TH.main}, {label: 'Prices in general', value: pct(124.9), color: TH.ref}]} note="2018 to 2024" noteP={p} labelP={p} />
		</Frame>
	);
};

export const Card3: React.FC = () => {
	const f = useCurrentFrame();
	const swap = 1; // the title text changes on the cut; everything else continues from card 2
	return (
		<Frame th={TH} title={<Title th={TH} text="FL and LA Homeowners' Insurance Premiums" p={swap} />}>
			<Sub text="Average premium, 2018 = 100. Rises are 2018 to 2024" p={swap} />
			<PremChart draw={1} ext={1} la={t(f, 12, 60)} labels={1} />
			<Stats
				rows={[
					{label: 'Florida', value: pct(189), color: TH.main, p: swap},
					{label: 'Louisiana', value: pct(179.4), color: TH.second, p: at(f, 50)},
					{label: 'Prices in general', value: pct(124.9), color: TH.ref, p: swap},
				]}
			/>
		</Frame>
	);
};

// ---------------------------------------------------------------- card 7: premiums wiped out (141 frames)

export const Card7: React.FC = () => {
	const f = useCurrentFrame();
	// Illustrative units: 1992's premium = 1. Claims = 10.1 (the 1,010% loss ratio). See data.ts.
	const base = 1060, unit = 50, left = 220, colW = 200;
	const claims = t(f, 78, 104);
	let acc = 0;
	return (
		<Frame th={TH} title={<Title th={TH} text="Premiums Wiped Out" p={at(f, 0)} />}>
			<Sub text="Florida homeowners, illustrative scale" y={480} p={at(f, 4)} />
			<T th={TH} x={120} y={420} size={64} num fill={TH.second} opacity={at(f, 104)}>1,010% loss ratio</T>
			{D.PREM_10Y.map((v, i) => {
				const p = at(f, 12 + i * 5, 8);
				const y = base - (acc + v) * unit;
				acc += v;
				return <rect key={i} x={left} y={y - (1 - p) * 60} width={colW} height={v * unit - 4} fill={i % 2 ? TH.ref : '#2BA39F'} opacity={p} />;
			})}
			<rect x={left + colW + 120} y={base - 10.1 * unit * claims} width={colW} height={10.1 * unit * claims} fill={TH.main} />
			<line x1={140} x2={900} y1={base} y2={base} stroke={TH.ink} strokeWidth={3} />
			<Txt x={left - 60} y={base + 14} w={colW + 120} size={30} align="center" p={at(f, 12)}>10 years of premiums, 1982–91</Txt>
			<Txt x={left + colW + 80} y={base + 14} w={colW + 80} size={30} align="center" p={at(f, 78)}>Claims from Andrew, 1992</Txt>
		</Frame>
	);
};

// ---------------------------------------------------------------- card 8: who insured Florida in 1992 (139 frames)

const House: React.FC<{x: number; y: number; s: number; color: string; p: number}> = ({x, y, s, color, p}) => (
	<path
		d={`M ${x} ${y + s * 0.45} L ${x + s / 2} ${y} L ${x + s} ${y + s * 0.45} L ${x + s * 0.86} ${y + s * 0.45} L ${x + s * 0.86} ${y + s} L ${x + s * 0.14} ${y + s} L ${x + s * 0.14} ${y + s * 0.45} Z`}
		fill={color} opacity={p} transform={`translate(0 ${(1 - p) * -20})`}
	/>
);

export const Card8: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text="Insurance Companies in 1992" p={at(f, 0)} />}>
			<Sub text="Share of Florida's property insurance" p={at(f, 6)} />
			{Array.from({length: 100}, (_, i) => {
				const col = i % 10, row = Math.floor(i / 10), local = i >= 94;
				const p = local ? at(f, 80 + (i - 94) * 3, 8) : at(f, 14 + row * 5 + col, 8);
				return <House key={i} x={190 + col * 70} y={560 + row * 56} s={46} color={local ? TH.main : TH.ref} p={p} />;
			})}
			<Stats rows={[{label: 'National insurers', value: '94%', color: TH.ref, p: at(f, 66)}, {label: 'Florida-based', value: '6%', color: TH.main, p: at(f, 98)}]} />
		</Frame>
	);
};

// ---------------------------------------------------------------- card 10: the fork (150 frames)

export const Card10: React.FC = () => {
	const f = useCurrentFrame();
	const s = scale(0, 10, 0, 10);
	// Script: "They opted to keep insurance premiums down versus allowing them to rise enough to cover a bad year"
	return (
		<Frame th={TH} title={<Title th={TH} text="Florida's Choice" p={at(f, 0)} />}>
			<line x1={PLOT.left} x2={PLOT.right} y1={PLOT.bottom} y2={PLOT.bottom} stroke={TH.ink} strokeWidth={3} opacity={at(f, 0)} />
			<Line s={s} pts={[[0, 2.5], [3, 3]]} color={TH.ink} w={12} p={t(f, 6, 26)} />
			<circle cx={s.x(3)} cy={s.y(3)} r={18} fill={TH.ink} opacity={at(f, 24, 6)} />
			<Line s={s} pts={[[3, 3], [10, 3.4]]} color={TH.main} w={12} p={t(f, 30, 66)} />
			<Txt x={s.x(5.2)} y={s.y(3.4) + 26} w={360} size={40} color={TH.main} p={at(f, 40)}>keep insurance premiums down</Txt>
			<Line s={s} pts={[[3, 3], [6, 5.6], [10, 8.6]]} color={TH.ref} w={12} p={t(f, 80, 120)} />
			<Txt x={s.x(2.4)} y={s.y(9.4)} w={380} size={40} color={TH.ref} p={at(f, 92)}>rise enough to cover a bad year</Txt>
		</Frame>
	);
};

// ---------------------------------------------------------------- cards 11-12: market share

const shareS = scale(1990, 2026, 0, 100);
const ShareChart: React.FC<{nat: number; local: number; enter: number}> = ({nat, local, enter}) => (
	<Frame th={TH} title={<Title th={TH} text="Homeowners' Insurance Market Coverage" p={enter} />}>
		<Sub text="Share of Florida's market. The measure differs by year" p={enter} />
		<Grid s={shareS} ys={[0, 50, 100]} fmt={(v) => `${v}%`} xs={[1992, 2007, 2011, 2024]} p={enter} />
		<Line s={shareS} pts={D.NATIONAL} color={TH.ref} dots p={nat} />
		<T th={TH} x={shareS.x(1992) + 30} y={shareS.y(94) + 12} size={54} num fill={TH.ref} opacity={Math.min(1, nat * 6)}>94%</T>
		<Line s={shareS} pts={D.FL_BASED} color={TH.main} dots p={local} />
		<T th={TH} x={shareS.x(1992) + 30} y={shareS.y(6) - 16} size={54} num fill={TH.main} opacity={Math.min(1, local * 6)}>6%</T>
		<Stats
			rows={[
				{label: 'National insurers, 2024', value: '28%', color: TH.ref, p: clampP((nat - 0.9) * 10)},
				{label: 'Florida-based, 2024', value: '58%', color: TH.main, p: clampP((local - 0.9) * 10)},
			]}
		/>
	</Frame>
);
const clampP = (v: number) => Math.max(0, Math.min(1, v));
// Card 11 runs 59 frames, card 12 106.
export const Card11: React.FC = () => {
	const f = useCurrentFrame();
	return <ShareChart enter={at(f, 0, 10)} nat={t(f, 6, 46)} local={0} />;
};
export const Card12: React.FC = () => {
	const f = useCurrentFrame();
	return <ShareChart enter={1} nat={1} local={t(f, 10, 60)} />;
};

// ---------------------------------------------------------------- card 13: who pays a big storm's claims (162 frames)

export const Card13: React.FC = () => {
	const f = useCurrentFrame();
	const top = 560, bottom = 1120, x = 160, w = 230;
	const k = (bottom - top) / D.STORM_TOTAL;
	let acc = 0;
	return (
		<Frame th={TH} title={<Title th={TH} text="How Small Insurance Companies Pay Claims" p={at(f, 0)} />}>
			<Sub text="A 1-in-50-year storm: $44B of Florida home claims ($B)" y={540} p={at(f, 6)} />
			{D.STORM_LAYERS.map((l, i) => {
				const p = at(f, 20 + i * 26, 14);
				const y = bottom - (acc + l.size) * k;
				acc += l.size;
				return (
					<g key={l.label} opacity={p} transform={`translate(0 ${(1 - p) * -30})`}>
						<rect x={x} y={y + 6} width={w} height={l.size * k - 6} fill={l.color === 'main' ? TH.main : l.color === 'ref' ? TH.ref : '#D9C9A6'} />
						{l.size > 5 && <T th={TH} x={x + w / 2} y={y + (l.size * k) / 2 + 20} size={50} num textAnchor="middle" fill="#FFFFFF">{l.size.toFixed(1)}</T>}
						<Txt x={x + w + 30} y={y + (l.size * k) / 2 - (l.size > 5 ? 36 : 16)} w={500} size={l.size > 5 ? 34 : 26}>{l.label}</Txt>
					</g>
				);
			})}
			<Txt x={CORNER.left} y={CORNER.top} w={260} size={34} color={TH.second} p={at(f, 130)}>If an insurer runs out of capital: assessments on policyholders</Txt>
		</Frame>
	);
};

// ---------------------------------------------------------------- list cards

const PROBLEMS = 'Problems with FL\'s Homeowners Insurance';
const P1 = 'Low premium payments hide true cost', P2 = 'Heads I win, tails you lose', P3 = 'Secretive and protective of special interests';
// Card 19 (53 frames) brings in the title and the three numbers; 20, 23 and 29 add their item.
export const Card19: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text={PROBLEMS} p={at(f, 0)} />}>
			<List items={['', '', '']} ps={[1, 1, 1]} numP={[at(f, 10), at(f, 18), at(f, 26)]} />
		</Frame>
	);
};
const ProblemCard: React.FC<{n: number}> = ({n}) => {
	const f = useCurrentFrame();
	const items = [P1, P2, P3].map((s, i) => (i < n ? s : ''));
	return (
		<Frame th={TH} title={<Title th={TH} text={PROBLEMS} />}>
			<List items={items} ps={items.map((_, i) => (i === n - 1 ? at(f, 8, 14) : 1))} />
		</Frame>
	);
};
export const Card20: React.FC = () => <ProblemCard n={1} />;
export const Card23: React.FC = () => <ProblemCard n={2} />;
export const Card29: React.FC = () => <ProblemCard n={3} />;

// Card 21 (132 frames): "...in the form of assessments, bailouts, and catch-up premiums". Card 22 holds.
const BillCard: React.FC<{ps: number[]; enter: number}> = ({ps, enter}) => (
	<Frame th={TH} title={<Title th={TH} text="How the Bill Comes Due Later On" p={enter} />}>
		<List items={['Assessments', 'Bailouts', 'Catch-up premiums']} ps={ps} numbered={false} top={620} gap={150} size={64} />
	</Frame>
);
export const Card21: React.FC = () => {
	const f = useCurrentFrame();
	return <BillCard enter={at(f, 0)} ps={[at(f, 66), at(f, 88), at(f, 104)]} />;
};
export const Card22: React.FC = () => <BillCard enter={1} ps={[1, 1, 1]} />;

const BETTER = ['Prices that reflect real risk', 'Enforceable limits on affiliated companies', 'Public disclosure of stress test results'];
const BetterCard: React.FC<{n: number}> = ({n}) => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text="A Better System" p={n === 0 ? at(f, 0) : 1} />}>
			<List items={BETTER.slice(0, n)} ps={BETTER.slice(0, n).map((_, i) => (i === n - 1 ? at(f, 6, 14) : 1))} numbered={false} top={540} gap={190} size={58} />
		</Frame>
	);
};
export const Card46: React.FC = () => <BetterCard n={0} />;
export const Card47: React.FC = () => <BetterCard n={1} />;
export const Card48: React.FC = () => <BetterCard n={2} />;
export const Card49: React.FC = () => <BetterCard n={3} />;

// ---------------------------------------------------------------- cards 24, 26: affiliates (24 runs 63 frames)

const AffiliateCard: React.FC<{enter: number; loss: number; gain: number}> = ({enter, loss, gain}) => {
	const zero = 900, k = 0.22; // px per $ million
	return (
		<Frame th={TH} title={<Title th={TH} text="Affiliated Companies" p={enter} />}>
			<Sub text="53 Florida insurers, 2017–2019 combined" y={420} p={enter} />
			<line x1={140} x2={900} y1={zero} y2={zero} stroke={TH.ink} strokeWidth={3} opacity={enter} />
			<rect x={200} y={zero} width={240} height={432 * k * loss} fill={TH.main} />
			<rect x={560} y={zero - 1300 * k * gain} width={240} height={1300 * k * gain} fill={TH.ref} />
			<T th={TH} x={320} y={zero + 432 * k + 90} size={96} num fill={TH.main} textAnchor="middle" opacity={clampP(loss * 3 - 2)}>−$432M</T>
			<T th={TH} x={680} y={zero - 1300 * k - 24} size={96} num fill={TH.ref} textAnchor="middle" opacity={clampP(gain * 3 - 2)}>+$1.3B</T>
			<Txt x={180} y={zero - 120} w={280} size={34} align="center" p={loss}>Insurers' losses</Txt>
			<Txt x={540} y={zero + 20} w={280} size={34} align="center" p={gain}>Affiliates' net income</Txt>
		</Frame>
	);
};
export const Card24: React.FC = () => {
	const f = useCurrentFrame();
	return <AffiliateCard enter={at(f, 0)} loss={t(f, 8, 26)} gain={t(f, 26, 50)} />;
};
export const Card26: React.FC = () => <AffiliateCard enter={1} loss={1} gain={1} />;

// ---------------------------------------------------------------- card 34: two more failures (127 frames)

export const Card34: React.FC = () => {
	const f = useCurrentFrame();
	const a = at(f, 14), b = at(f, 60);
	return (
		<Frame th={TH} title={<Title th={TH} text="Failed Insurance Companies" p={at(f, 0)} />}>
			<g opacity={a} transform={`translate(0 ${(1 - a) * 24})`}>
				<T th={TH} x={130} y={560} size={44} fill={TH.muted}>2005</T>
				<T th={TH} x={130} y={720} size={170} num fill={TH.main}>$1.7B</T>
				<Txt x={130} y={740} w={760} size={44}>Citizens' deficit, 2005</Txt>
			</g>
			<g opacity={b} transform={`translate(0 ${(1 - b) * 24})`}>
				<T th={TH} x={130} y={920} size={44} fill={TH.muted}>2021–22</T>
				<T th={TH} x={130} y={1080} size={170} num fill={TH.main}>7</T>
				<Txt x={260} y={990} w={600} size={44}>Florida insurers failed</Txt>
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- cards 35-36: reinsurance

const reS = scale(2017, 2026, 0, 10);
const ReChart: React.FC<{band: number; draw: number; gap: number; irma: number}> = ({band, draw, gap, irma}) => (
	<g>
		<Grid s={reS} ys={[0, 5, 10]} fmt={(v) => `$${v}B`} xs={[2018, 2020, 2022, 2024, 2026]} />
		<rect x={reS.x(2019)} y={PLOT.top} width={reS.x(2022) - reS.x(2019)} height={PLOT.bottom - PLOT.top} fill={TH.main} opacity={0.1 * band} />
		<Line s={reS} pts={D.REINS} color={TH.main} dots p={draw} />
		<Line s={reS} pts={D.REINS_GAP} color={TH.main} dotted p={gap} />
		<Line s={reS} pts={D.IRMA} color={TH.second} dots w={9} p={irma} />
		<Txt x={reS.x(2017.2)} y={reS.y(9.6)} w={420} size={30} color={TH.second} p={clampP(irma * 3 - 0.5)}>Irma: the state Cat Fund's estimate of its own claims</Txt>
	</g>
);
// Card 35 runs 142 frames: "Florida's reinsurance costs roughly tripled from 2019 to 2022".
export const Card35: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text="Reinsurance Costs to Florida Insurance Companies" p={at(f, 0)} />}>
			<Sub text="Total reinsurance bill, $ billion. No data for 2023–24" y={500} p={at(f, 6)} />
			<g opacity={at(f, 4)}><ReChart band={at(f, 40)} draw={t(f, 14, 64)} gap={t(f, 84, 110)} irma={0} /></g>
			<Stats rows={[{label: '2019 to 2022', value: '×3', color: TH.main, p: at(f, 66)}, {label: '2025', value: '$8.8B', color: TH.main, p: at(f, 108)}]} />
		</Frame>
	);
};
// Card 36 (142 frames) keeps 35's chart, swaps the title and corner, and draws Irma's estimate.
export const Card36: React.FC = () => {
	const f = useCurrentFrame(), swap = at(f, 0, 12);
	return (
		<Frame th={TH} title={<Title th={TH} text="Reinsurance Costs and Claims to Florida Insurance Companies" />}>
			<ReChart band={1 - swap} draw={1} gap={1} irma={t(f, 20, 90)} />
			<Stats rows={[{label: 'Irma, Jan 2018', value: '$2.0B', color: TH.second, p: at(f, 22)}, {label: 'Irma, Jun 2021', value: '$7.8B', color: TH.second, p: at(f, 90)}]} />
		</Frame>
	);
};

// ---------------------------------------------------------------- card 37: the seven failures (100 frames)

export const Card37: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text="Firms that failed" p={at(f, 0)} />}>
			{D.FAILED.map(([name, when], i) => {
				const p = at(f, 10 + i * 9, 10);
				return (
					<g key={name} opacity={p} transform={`translate(${(1 - p) * 30} 0)`}>
						<T th={TH} x={130} y={520 + i * 92} size={50}>{name}</T>
						<T th={TH} x={900} y={520 + i * 92} size={40} fill={TH.muted} textAnchor="end">{when}</T>
					</g>
				);
			})}
		</Frame>
	);
};

// ---------------------------------------------------------------- cards 38-39, 41: Citizens (38 runs 162 frames, 41 runs 140)

const citScale = (end: number) => scale(2017, end, 0, 1.5);
const CitizensCard: React.FC<{enter: number; draw: number; s1: number; s2: number; end?: number; ext?: number; s3?: number}> = ({
	enter, draw, s1, s2, end = 2024, ext = 0, s3 = 0,
}) => {
	const s = citScale(end);
	const later = clampP((end - 2024) / 3);
	return (
		<Frame th={TH} title={<Title th={TH} text="Citizens Policies" p={enter} />}>
			<Sub text="Policies in force, millions (year-end; peak Sept 30, 2023)" y={480} p={enter * clampP(1 - later * 2)} />
			<Sub text="Policies in force, millions (year-end; Sept 2023; June 2026)" y={480} p={clampP(later * 2 - 1)} />
			<Grid s={s} ys={[0, 0.5, 1, 1.5]} fmt={(v) => `${v}M`} xs={[2018, 2020, 2022, 2024]} p={enter} />
			<T th={TH} x={s.x(2026)} y={PLOT.bottom + 48} size={30} fill={TH.muted} textAnchor="middle" opacity={clampP(later * 3 - 2)}>2026</T>
			<Line s={s} pts={D.CITIZENS} color={TH.main} dots p={draw} />
			{ext > 0 && <Line s={s} pts={D.CITIZENS_EXT} color={TH.main} dots p={ext} />}
			<Stats rows={[{label: 'End of 2019', value: '0.44M', color: TH.ref, p: s1 * (1 - s3)}, {label: 'Sept 2023', value: '1.4M', color: TH.main, p: s2}]} />
			<Stats rows={[{label: 'June 2026', value: '0.29M', color: TH.ref, p: s3}]} />
		</Frame>
	);
};
export const Card38: React.FC = () => {
	const f = useCurrentFrame();
	return <CitizensCard enter={at(f, 0)} draw={t(f, 10, 110)} s1={at(f, 40)} s2={at(f, 108)} />;
};
export const Card39: React.FC = () => <CitizensCard enter={1} draw={1} s1={1} s2={1} />;
export const Card41: React.FC = () => {
	const f = useCurrentFrame();
	return <CitizensCard enter={1} draw={1} s1={1} s2={1} end={2024 + 3 * t(f, 4, 34)} ext={t(f, 30, 115)} s3={at(f, 105)} />;
};

// ---------------------------------------------------------------- card 40: why premiums rose (90 frames)

export const Card40: React.FC = () => {
	const f = useCurrentFrame();
	// Bars beside David's head: x 630-944, baseline 1580 (year labels clear the sun at y 1633).
	const base = 1580, k = 8.2, w = 64, step = 84, x0 = 632;
	return (
		<Frame th={TH} title={<Title th={TH} text="Why Premiums Have Increased" p={at(f, 0)} />}>
			<List
				items={['Reinsurance costs tripled', '7 insurers failed', 'Citizens policies increased', 'Costs passed along to homeowners']}
				ps={[at(f, 6), at(f, 16), at(f, 26), at(f, 36)]} numbered={false} top={540} gap={118} size={48}
			/>
			<Txt x={x0} y={1000} w={320} size={30} color={TH.muted} p={at(f, 14)}>Reinsurance, share of premium</Txt>
			{D.RE_SHARE.map(([yr, v], i) => {
				const p = at(f, 18 + i * 8, 14);
				return (
					<g key={yr}>
						<rect x={x0 + i * step} y={base - v * k * p} width={w} height={v * k * p} fill={i === 0 ? TH.ref : TH.main} />
						<T th={TH} x={x0 + i * step + w / 2} y={base - v * k - 14} size={44} num textAnchor="middle" fill={i === 0 ? TH.ref : TH.main} opacity={clampP(p * 2 - 1)}>{v}%</T>
						<T th={TH} x={x0 + i * step + w / 2} y={base + 40} size={28} textAnchor="middle" fill={TH.muted} opacity={at(f, 14)}>{String(yr)}</T>
					</g>
				);
			})}
		</Frame>
	);
};

// ---------------------------------------------------------------- card 43: spreading (110 frames)

const StatePanel: React.FC<{y: number; state: string; line: string; p: number}> = ({y, state, line, p}) => (
	<g opacity={p} transform={`translate(0 ${(1 - p) * 30})`}>
		<rect x={130} y={y} width={800} height={250} rx={18} fill="#FFFFFF" opacity={0.55} stroke={TH.main} strokeWidth={4} />
		<T th={TH} x={170} y={y + 95} size={78} num fill={TH.main}>{state}</T>
		<Txt x={170} y={y + 120} w={720} size={46}>{line}</Txt>
	</g>
);
export const Card43: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Frame th={TH} title={<Title th={TH} text="Florida Model Spreading to Other States" p={at(f, 0)} />}>
			<StatePanel y={520} state="Louisiana" line="11 insurers failed, 2021–22" p={at(f, 40)} />
			<StatePanel y={820} state="California" line="$1B assessment, 2025" p={at(f, 62)} />
		</Frame>
	);
};

// ---------------------------------------------------------------- card 45: short-term gain, long-term pain (169 frames)

export const Card45: React.FC = () => {
	const f = useCurrentFrame();
	const s = scale(0, 10, 0, 10);
	return (
		<Frame th={TH} title={<Title th={TH} text="The Not-So-Great Trend" p={at(f, 0)} />}>
			<line x1={PLOT.left} x2={PLOT.right} y1={PLOT.bottom} y2={PLOT.bottom} stroke={TH.ink} strokeWidth={3} opacity={at(f, 0)} />
			<Line s={s} pts={[[0, 3], [10, 5.5]]} color={TH.ref} dotted w={12} p={t(f, 6, 40)} />
			<Line s={s} pts={[[0, 2.2], [6, 2.6], [6.6, 9.4], [8, 7], [10, 6]]} color={TH.main} w={12} p={t(f, 20, 130)} />
			<Txt x={s.x(0.3)} y={s.y(2.6) + 20} w={330} size={40} color={TH.main} p={at(f, 40)}>short-term gain</Txt>
			<Txt x={s.x(2.2)} y={s.y(9.9)} w={300} size={40} color={TH.second} align="right" p={at(f, 106)}>long-term pain</Txt>
		</Frame>
	);
};
