import React from 'react';
import {Composition} from 'remotion';

import * as Cards from './cards';
import {VIDEO} from './look';
import {duration} from './timing';

const SIZE = {fps: VIDEO.fps, width: VIDEO.width, height: VIDEO.height};

/** The chart cards, timed to David's recording. `npm run cards` renders these. */
const CARDS: [number, React.FC][] = [
	[11, Cards.Card11], [12, Cards.Card12], [13, Cards.Card13],
	[18, Cards.Card18], [19, Cards.Card19],
	[26, Cards.Card26], [27, Cards.Card27], [28, Cards.Card28],
	[29, Cards.Card29], [30, Cards.Card30], [31, Cards.Card31],
	[32, Cards.Card32], [33, Cards.Card33], [34, Cards.Card34],
];

export const RemotionRoot: React.FC = () => (
	<>
		{CARDS.map(([n, component]) => (
			<Composition key={n} id={`card-${n}`} component={component} durationInFrames={duration(n)} {...SIZE} />
		))}
	</>
);
