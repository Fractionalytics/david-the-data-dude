// Home insurance (DDD23) chart look: theme OPTIONS for David to pick from (2026-12-21).
//
// Layout (same rule-break as DDD20, David 2026-12-21): a cutout of David sits over an opaque
// full 9:16 chart frame, lower left. Measured on the rough preview cutout (public/david-still.png,
// placed like DDD20's): head top y 1195, head x 209-380; body x to 470 at y 1500, 555 at 1600,
// 590 at 1700, 620 at 1800.
//   - Nothing above y 240 (Instagram's header) or outside x 120-960.
//   - Below y 1190 keep right of x 640 (his body) and left of x 900 (button rail); stop at y 1700.
//   - Plots keep their baseline at y 1120 so the x-axis labels clear his head.
//
// Four themes, our own colours and type; nothing copied from any game's or brand's artwork.
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';

import {barlow, bebasNeue, inter, limelight} from '@kit/fonts';

export const VIDEO = {width: 1080, height: 1920, fps: 30};

export type Theme = {
	name: string;
	label: string;
	bg: string; // CSS background of the frame
	ink: string; muted: string; grid: string;
	main: string; // Florida
	second: string; // a second state
	ref: string; // prices in general
	titleFont: string; titleSize: number; titleColor: string; titleShadow: string;
	numFont: string;
	glow: boolean; // neon glow on lines and big numbers
	decor: 'neon' | 'deco' | 'storm' | 'postcard';
};

export const THEMES: Record<string, Theme> = {
	neon: {
		name: 'neon', label: 'A. Neon night (80s Miami)',
		bg: 'linear-gradient(180deg, #0D0821 0%, #1E0C3D 45%, #4A1259 80%, #7A1E66 100%)',
		ink: '#FFF4FB', muted: '#D6B8E8', grid: 'rgba(255,255,255,0.13)',
		main: '#FF3EA5', second: '#FFC94A', ref: '#3FE6F5',
		titleFont: bebasNeue, titleSize: 92, titleColor: '#FFF4FB', titleShadow: '0 0 18px #FF3EA5, 0 0 4px #FF3EA5',
		numFont: bebasNeue, glow: true, decor: 'neon',
	},
	deco: {
		name: 'deco', label: 'B. Ocean Drive deco (pastel daytime)',
		bg: 'linear-gradient(180deg, #FFF3EA 0%, #FCE3D8 100%)',
		ink: '#1F2A44', muted: '#5D6478', grid: 'rgba(31,42,68,0.12)',
		main: '#EE4F7A', second: '#E8A317', ref: '#178C88',
		titleFont: limelight, titleSize: 70, titleColor: '#178C88', titleShadow: 'none',
		numFont: bebasNeue, glow: false, decor: 'deco',
	},
	storm: {
		name: 'storm', label: 'C. Storm tracker (hurricane-center map)',
		bg: 'linear-gradient(180deg, #14262F 0%, #1F3B47 55%, #3E6878 100%)',
		ink: '#F2F7F9', muted: '#A9C4D0', grid: 'rgba(242,247,249,0.12)',
		main: '#FF7A2F', second: '#FFD23F', ref: '#9FD3E6',
		titleFont: inter, titleSize: 64, titleColor: '#F2F7F9', titleShadow: 'none',
		numFont: barlow, glow: false, decor: 'storm',
	},
	postcard: {
		name: 'postcard', label: 'D. Sunshine State postcard',
		bg: 'linear-gradient(180deg, #F6EAD0 0%, #F6EAD0 90%, #33B6B4 90%, #1E9C9F 100%)',
		ink: '#2A2320', muted: '#6E5F52', grid: 'rgba(42,35,32,0.12)',
		main: '#E85D26', second: '#C2185B', ref: '#178C88',
		titleFont: bebasNeue, titleSize: 96, titleColor: '#E85D26', titleShadow: '4px 4px 0 #178C88',
		numFont: bebasNeue, glow: false, decor: 'postcard',
	},
};

/** David's pick, 2026-12-21: "Postcard (D)". The cards use this theme. */
export const TH = THEMES.postcard;

export const TITLE = {left: 120, top: 262, width: 840};
export const CORNER = {left: 650, right: 900, top: 1250, bottom: 1690};

const ease = Easing.bezier(0.4, 0, 0.2, 1);
export const t = (f: number, a: number, b: number) =>
	interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** Theme decorations drawn behind the chart. Kept faint so data stays the brightest thing. */
const Decor: React.FC<{th: Theme}> = ({th}) => {
	const W = VIDEO.width, H = VIDEO.height;
	if (th.decor === 'neon') {
		// a striped setting sun low on the right and a perspective floor grid
		const cx = 830, cy = 1790, r = 190, horizon = 1780;
		const stripes = [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={cx - r} y={cy - 120 + i * 22} width={2 * r} height={5 + i * 2} fill="#1E0C3D" />);
		const floor: React.ReactNode[] = [];
		for (let i = -10; i <= 10; i++) floor.push(<line key={`v${i}`} x1={W / 2 + i * 30} y1={horizon} x2={W / 2 + i * 220} y2={H} stroke="#FF3EA5" strokeWidth={2} />);
		for (let k = 0; k < 7; k++) {
			const y = horizon + Math.pow(k / 6, 1.8) * (H - horizon);
			floor.push(<line key={`h${k}`} x1={0} y1={y} x2={W} y2={y} stroke="#FF3EA5" strokeWidth={2} />);
		}
		return (
			<g>
				<defs>
					<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#FFD25A" /><stop offset="1" stopColor="#FF3E8A" />
					</linearGradient>
					<clipPath id="sunclip"><rect x={0} y={0} width={W} height={horizon} /></clipPath>
				</defs>
				<g opacity={0.5} clipPath="url(#sunclip)">
					<circle cx={cx} cy={cy} r={r} fill="url(#sun)" />
					{stripes}
				</g>
				<g opacity={0.35}>{floor}</g>
			</g>
		);
	}
	if (th.decor === 'deco') {
		// double frame lines and fan sunbursts in the top corners
		return (
			<g>
				<rect x={70} y={200} width={W - 140} height={H - 330} fill="none" stroke="#178C88" strokeWidth={3} opacity={0.35} />
				<rect x={84} y={214} width={W - 168} height={H - 358} fill="none" stroke="#EE4F7A" strokeWidth={2} opacity={0.35} />
				<g transform={`translate(${W / 2} 200)`} opacity={0.5}>
					{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
						const ang = Math.PI + Math.PI * (i / 8);
						return <line key={i} x1={0} y1={0} x2={70 * Math.cos(ang)} y2={70 * Math.sin(ang)} stroke="#178C88" strokeWidth={3} />;
					})}
					<path d="M -34 0 A 34 34 0 0 1 34 0" fill="#FCE3D8" stroke="#EE4F7A" strokeWidth={4} />
				</g>
			</g>
		);
	}
	if (th.decor === 'storm') {
		// latitude/longitude grid and a faint hurricane symbol
		const grid: React.ReactNode[] = [];
		for (let x = 0; x <= W; x += 135) grid.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke="#F2F7F9" strokeWidth={1} strokeDasharray="4 10" />);
		for (let y = 0; y <= H; y += 135) grid.push(<line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke="#F2F7F9" strokeWidth={1} strokeDasharray="4 10" />);
		return (
			<g>
				<g opacity={0.12}>{grid}</g>
				<g transform="translate(860 1790) scale(0.7)" opacity={0.2} fill="none" stroke="#F2F7F9" strokeWidth={10}>
					<circle r={34} />
					<path d="M 0 -34 C 60 -40 95 -95 80 -150" />
					<path d="M 0 34 C -60 40 -95 95 -80 150" />
				</g>
			</g>
		);
	}
	// postcard: sunset stripes across the top and a sun on the water line
	return (
		<g>
			{['#F7B733', '#F08A24', '#E85D26', '#C2185B'].map((c, i) => <rect key={c} x={0} y={190 + i * 14} width={W} height={8} fill={c} opacity={0.75} />)}
			<circle cx={860} cy={1728} r={95} fill="#F7B733" opacity={0.6} />
			{[0, 1, 2].map((i) => <rect key={i} x={0} y={1745 + i * 26} width={W} height={6} fill="#F6EAD0" opacity={0.45} />)}
		</g>
	);
};

export const Frame: React.FC<{th: Theme; children: React.ReactNode; title?: React.ReactNode}> = ({th, children, title}) => (
	<AbsoluteFill style={{background: th.bg}}>
		<svg width={VIDEO.width} height={VIDEO.height} viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`} style={{position: 'absolute', top: 0, left: 0}}>
			<defs>
				<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="7" result="b" />
					<feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
				</filter>
			</defs>
			<Decor th={th} />
			{children}
		</svg>
		{title}
	</AbsoluteFill>
);

export const Title: React.FC<{th: Theme; text: string; p?: number}> = ({th, text, p = 1}) => (
	<div
		style={{
			position: 'absolute', left: TITLE.left, top: TITLE.top, width: TITLE.width,
			fontFamily: th.titleFont, fontWeight: th.titleFont === inter ? 800 : 400, fontSize: text.length > 40 ? th.titleSize * 0.68 : th.titleSize,
			lineHeight: 1.08, color: th.titleColor, textShadow: th.titleShadow, opacity: p,
			letterSpacing: th.titleFont === bebasNeue ? 1.5 : 0,
		}}
	>
		{text}
	</div>
);

type TP = React.SVGProps<SVGTextElement> & {th: Theme; size?: number; weight?: number; num?: boolean};
export const T: React.FC<TP> = ({th, size = 36, weight = 700, num = false, fill, children, ...rest}) => (
	<text fontFamily={num ? th.numFont : inter} fontSize={size} fontWeight={num ? 400 : weight} fill={fill ?? th.ink} {...rest}>
		{children}
	</text>
);
