import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';

import * as C from './cards';
import {THEMES, VIDEO} from './look';
import {OptionCard2, OptionCard20} from './options';
import {START, duration, frames} from './timing';

const SIZE = {fps: VIDEO.fps, width: VIDEO.width, height: VIDEO.height};

/** The chart cards, timed to David's recording (Script v6 Start column). */
const CARDS: [number, React.FC][] = [
	[1, C.Card1], [2, C.Card2], [3, C.Card3], [7, C.Card7], [8, C.Card8], [10, C.Card10],
	[11, C.Card11], [12, C.Card12], [13, C.Card13],
	[19, C.Card19], [20, C.Card20], [21, C.Card21], [22, C.Card22], [23, C.Card23],
	[24, C.Card24], [26, C.Card26], [29, C.Card29], [34, C.Card34], [35, C.Card35], [36, C.Card36],
	[37, C.Card37], [38, C.Card38], [39, C.Card39], [40, C.Card40], [41, C.Card41], [43, C.Card43], [45, C.Card45],
	[46, C.Card46], [47, C.Card47], [48, C.Card48], [49, C.Card49],
];

/** Every card at its Start time in one clip, transparent between chart cards so the footage shows. */
const TOTAL = frames(START[51]);
const Full: React.FC = () => (
	<AbsoluteFill>
		{CARDS.map(([n, Card]) => (
			<Sequence key={n} from={frames(START[n])} durationInFrames={duration(n)}><Card /></Sequence>
		))}
	</AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
	<>
		{CARDS.map(([n, component]) => (
			<Composition key={n} id={`card-${String(n).padStart(2, '0')}`} component={component} durationInFrames={duration(n)} {...SIZE} />
		))}
		<Composition id="card-01-v2" component={C.Card1v2} durationInFrames={34} {...SIZE} />
		<Composition id="full" component={Full} durationInFrames={TOTAL} {...SIZE} />
		{/* Theme options David chose from (2026-12-21) */}
		{Object.keys(THEMES).map((theme) => (
			<React.Fragment key={theme}>
				<Composition id={`opt-${theme}-card02`} component={OptionCard2} durationInFrames={1} defaultProps={{theme}} {...SIZE} />
				<Composition id={`opt-${theme}-card20`} component={OptionCard20} durationInFrames={1} defaultProps={{theme}} {...SIZE} />
			</React.Fragment>
		))}
	</>
);
