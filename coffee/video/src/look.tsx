// Coffee Reel look (DDD24). Measured on David's stills (public/speaker-a.png, speaker-b.png, 2026-12-23):
// A's head top y 928, chin ~1300, mug to 1752; B's mug rim y 968, chin 1547, mug to 1727.
// Captions go under the face at y 1570-1650, above Instagram's username (1722). The panel takes the
// rest of the space above both heads: x 120-960, y 240-900.
import React from 'react';
import {barlow, inter} from '@kit/fonts';

// Take 3 (tab "Script v4 - alt", REMOTION_TAKE=3), measured on David's still (public/take3-still.png, 2026-12-30):
// head top y 1050, so his 60px caption band is y 990-1050, over the bricks. Everything above y 990 is a solid
// teal, opposite the bricks' orange (hue 15-27) on the color wheel, with the dark panel on it.
export const TAKE3 = {bg: '#2F6B6A', bottom: 990, caption: {top: 990, bottom: 1050}};
// Take 2 (tab "Script v3", REMOTION_TAKE=2), measured on public/take2-a.png and take2-b.png (2026-12-30): the
// highest point is B's hat button, y 990 (A's hair 995), so captions get y 930-990 and the cream ends at 930.
export const TAKE2 = {bg: '#E8D9BF', bottom: 930, caption: {top: 930, bottom: 990}};
const TAKE = process.env.REMOTION_TAKE;
// Takes 2 and 3 leave the same 38px of background under the panel.
export const PANEL = {left: 120, right: 960, top: 240, bottom: TAKE === '3' ? 952 : TAKE === '2' ? 892 : 900};
export const PW = PANEL.right - PANEL.left; // 840
export const PH = PANEL.bottom - PANEL.top; // 660 (Take 3: 712, Take 2: 652)
export const CAPTION = {top: 1570, bottom: 1650};

// Dark roast: darker than Breaking Bad's espresso (#33261F). Shelf = David's gold mug, beans = ripe
// coffee cherry, factory = blue. Checked with the dataviz validator on this background, all pairs.
export const C = {plate: '#1F1510', ink: '#F6EBDD', muted: '#BBA996', grid: '#3B2C23', land: '#4A3A30', shelf: '#D09A1B', factory: '#4A9BE8', beans: '#E0552F', cream: '#F6EBDD', dim: '#6B5A4E'};
export const BODY_FONT = inter;

// Stencil lettering, like the printing on burlap coffee sacks: the kit's Barlow Condensed with a cut
// through the letters that have a bowl or a peak.
const CUT = new Set('ABCDGOPQRS0');
export const Stencil: React.FC<{text: string; size: number}> = ({text, size}) => (
	<span style={{fontFamily: barlow, fontWeight: 800, fontSize: size, letterSpacing: size * 0.05, whiteSpace: 'pre'}}>
		{[...text.toUpperCase()].map((ch, i) => (
			<span key={i} style={{position: 'relative', display: 'inline-block'}}>
				{ch}
				{CUT.has(ch) && <span style={{position: 'absolute', left: `calc(50% - ${size * 0.055}px)`, top: 0, bottom: 0, width: size * 0.06, background: C.plate}} />}
			</span>
		))}
	</span>
);

export const Plate: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity = 1}) => (
	<div style={{position: 'absolute', opacity, left: PANEL.left, top: PANEL.top, width: PW, height: PH, background: C.plate, borderRadius: 28, overflow: 'hidden', fontFamily: BODY_FONT, color: C.ink}}>
		{children}
	</div>
);

// One card's picture, filling the panel. Opaque, so a new one dissolves in over the last.
export const Layer: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity = 1}) => (
	<div style={{position: 'absolute', inset: 0, background: C.plate, opacity}}>{children}</div>
);

// Titles are David's words from the Sheet's On-Screen Text column. Subtitles (what the chart measures) are Claude's.
export const Title: React.FC<{text: string; sub?: string}> = ({text, sub}) => (
	<div style={{position: 'absolute', left: 20, right: 20, top: 22, textAlign: 'center'}}>
		<Stencil text={text} size={text.length > 26 ? 52 : 60} />
		{sub && <div style={{fontSize: 26, fontWeight: 700, color: C.muted, marginTop: 2}}>{sub}</div>}
	</div>
);
