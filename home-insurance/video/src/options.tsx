// Theme option stills (2026-12-21): two sample cards drawn in each theme.
//   Card 2: Florida premiums against prices in general, 2018 = 100 (scripts/opener_charts.py).
//   Card 20: the "problems" list card. Titles and list text are the Sheet's On-Screen Text.
import React from 'react';
import {useCurrentFrame} from 'remotion';

import {CORNER, Frame, T, THEMES, Theme, Title, t} from './look';

// Index, 2018 = 100. Florida: Keys and Mulder mean premium; 2025-26 dotted, rough (Sun Sentinel/OIR
// growth from 2022). CPI-U annual averages; 2025-26 partial years, dotted.
const FL = [100, 106, 111, 119, 144, 173, 189];
const FL_EXT = [189, 190, 189];
const CPI = [100, 101.8, 103.1, 107.9, 116.5, 121.3, 124.9];
const CPI_EXT = [124.9, 128.2, 132.5];

const PLOT = {left: 150, right: 900, top: 560, bottom: 1120};
const x = (yr: number) => PLOT.left + ((yr - 2018) / 8) * (PLOT.right - PLOT.left);
const y = (v: number) => PLOT.bottom - ((v - 90) / 110) * (PLOT.bottom - PLOT.top);
const pts = (vals: number[], start: number) => vals.map((v, i) => `${x(start + i)},${y(v)}`).join(' ');

const Line: React.FC<{th: Theme; vals: number[]; start: number; color: string; dotted?: boolean; w?: number}> = ({th, vals, start, color, dotted, w = 10}) => (
	<polyline
		points={pts(vals, start)} fill="none" stroke={color} strokeWidth={dotted ? w * 0.6 : w} strokeLinecap="round" strokeLinejoin="round"
		strokeDasharray={dotted ? '2 16' : undefined} filter={th.glow ? 'url(#glow)' : undefined}
	/>
);

export const OptionCard2: React.FC<{theme: string}> = ({theme}) => {
	const th = THEMES[theme];
	useCurrentFrame();
	return (
		<Frame th={th} title={<Title th={th} text="Florida Homeowners' Insurance Premiums" p={t(1, 0, 1)} />}>
			<T th={th} x={120} y={520} size={30} fill={th.muted}>Average premium, 2018 = 100</T>
			{[100, 150, 200].map((v) => (
				<g key={v}>
					<line x1={PLOT.left} x2={PLOT.right} y1={y(v)} y2={y(v)} stroke={th.grid} strokeWidth={2} />
					<T th={th} x={PLOT.left - 14} y={y(v) + 10} size={28} fill={th.muted} textAnchor="end">{v}</T>
				</g>
			))}
			{[2018, 2020, 2022, 2024, 2026].map((yr) => (
				<T key={yr} th={th} x={x(yr)} y={PLOT.bottom + 48} size={30} fill={th.muted} textAnchor="middle">{yr}</T>
			))}
			<Line th={th} vals={CPI} start={2018} color={th.ref} />
			<Line th={th} vals={CPI_EXT} start={2024} color={th.ref} dotted />
			<Line th={th} vals={FL} start={2018} color={th.main} w={12} />
			<Line th={th} vals={FL_EXT} start={2024} color={th.main} dotted w={12} />
			{/* the stat rows beside David */}
			<g>
				<T th={th} x={CORNER.left} y={CORNER.top + 30} size={32} fill={th.muted}>Florida premiums</T>
				<T th={th} x={CORNER.left} y={CORNER.top + 160} size={150} num fill={th.main} filter={th.glow ? 'url(#glow)' : undefined}>+89%</T>
				<T th={th} x={CORNER.left} y={CORNER.top + 250} size={32} fill={th.muted}>Prices in general</T>
				<T th={th} x={CORNER.left} y={CORNER.top + 380} size={150} num fill={th.ref} filter={th.glow ? 'url(#glow)' : undefined}>+25%</T>
				<T th={th} x={CORNER.left} y={CORNER.top + 430} size={26} fill={th.muted}>2018 to 2024</T>
			</g>
		</Frame>
	);
};

export const OptionCard20: React.FC<{theme: string}> = ({theme}) => {
	const th = THEMES[theme];
	const rows = ['Low premium payments hide true cost', '', ''];
	return (
		<Frame th={th} title={<Title th={th} text="Problems with FL's Homeowners Insurance" />}>
			{rows.map((r, i) => {
				const yy = 640 + i * 170;
				return (
					<g key={i}>
						<T th={th} x={130} y={yy + 30} size={120} num fill={th.main} filter={th.glow ? 'url(#glow)' : undefined}>{i + 1}.</T>
						<foreignObject x={240} y={yy - 70} width={660} height={160}>
							<div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 54, lineHeight: 1.12, color: th.ink}}>{r}</div>
						</foreignObject>
					</g>
				);
			})}
		</Frame>
	);
};
