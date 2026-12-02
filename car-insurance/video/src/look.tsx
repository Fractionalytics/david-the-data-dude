// Car insurance look: the two-character layout of DDD14-16 and DDD18 (David, 2026-12-01).
// Two speakers with heads low; one panel above them. Measured on this Reel's footage
// (public/speaker-a.png and speaker-b.png, 2026-12-02): head tops at y 1012 (A) and y 1028 (B, the
// cap). The caption takes the 60px above A's head (y 952-1012), as in DDD18, so the panel is
// x 160-920, y 260-945. Dataviz validator on #14171c, 2026-12-01: contrast and separation pass;
// the amber is slightly brighter than the validator's band and the gray is deliberately uncolored.
import React from 'react';
import {barlow, inter} from '@kit/fonts';

export const PANEL = {left: 160, right: 920, top: 260, bottom: 945};
export const PW = PANEL.right - PANEL.left; // 760
export const PH = PANEL.bottom - PANEL.top; // 685

// Dark mode, dashboard-style (David, 2026-12-01: "Dark mode it is"): charcoal plate, amber for the
// series the line is about, gray for the benchmark. `blue` keeps its old key name; it is the amber.
export const C = {plate: '#14171c', ink: '#f4f4f2', muted: '#a9adb3', grid: '#2c3138', blue: '#e8961a', gray: '#8b9099'};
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
