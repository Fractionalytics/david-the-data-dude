// Beef inflation look (DDD21): the two-character layout and dark theme of DDD19 (David, 2026-12-08:
// "the same theme as DDD19"). Measured on this Reel's footage (public/speaker-a.png and
// speaker-b.png, 2026-12-08): head tops at y 974 (A) and y 990 (B, the cap). The caption takes the
// 60px above the highest head (y 914-974), so the panel is x 160-920, y 260-907.
import React from 'react';
import {barlow, inter} from '@kit/fonts';

export const PANEL = {left: 160, right: 920, top: 260, bottom: 907};
export const PW = PANEL.right - PANEL.left; // 760
export const PH = PANEL.bottom - PANEL.top; // 647

// Dark mode, dashboard-style (David, 2026-12-01: "Dark mode it is"): charcoal plate, amber for the
// series the line is about, gray for the benchmark. `blue` keeps its old key name; it is the amber.
export const C = {plate: '#14171c', ink: '#f4f4f2', muted: '#a9adb3', grid: '#2c3138', blue: '#e8961a', gray: '#8b9099', sky: '#56a8f0', teal: '#34c3a0'};
export const TITLE_FONT = barlow;
export const BODY_FONT = inter;

export const Plate: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity = 1}) => (
	<div
		style={{
			position: 'absolute', left: PANEL.left, top: PANEL.top, width: PW, height: PH, opacity,
			background: C.plate, borderRadius: 28, overflow: 'hidden', fontFamily: BODY_FONT, color: C.ink,
		}}
	>
		{children}
	</div>
);

// One chart state, filling the plate. Opaque, so a new state dissolves in over the old one
// without the panel going see-through.
export const Layer: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity = 1}) => (
	<div style={{position: 'absolute', inset: 0, background: C.plate, opacity}}>{children}</div>
);

// Titles are David's words from the Sheet's On-Screen Text column.
export const Title: React.FC<{text: string}> = ({text}) => (
	<div
		style={{
			position: 'absolute', left: 36, right: 36, top: 28, textAlign: 'center', fontFamily: TITLE_FONT,
			fontSize: 54, fontWeight: 800, lineHeight: 1.05, textTransform: 'uppercase',
		}}
	>
		{text}
	</div>
);
