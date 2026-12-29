// Beef Reel 2 (DDD22). card-NN: one transparent clip per storyboard card, timed to the Sheet's Start column (src/cards.tsx).
// preview-NN: the same card over this Reel's footage (speaker A or B), for review stills only.
// full: every card at its Start time in one transparent clip. full-preview: the same over the stills.
import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, staticFile} from 'remotion';
import {VIDEO} from '@kit/zones';
import {B_CARDS, CARDS, Card, EndState, TIMING, TOTAL} from './cards';

const pad = (n: number) => String(n).padStart(2, '0');
const Speaker: React.FC<{card: number}> = ({card}) => (
	<Img src={staticFile(B_CARDS.has(card) ? 'speaker-b.png' : 'speaker-a.png')} style={{width: 1080, height: 1920}} />
);

const Preview: React.FC<{card: number}> = ({card}) => (
	<AbsoluteFill>
		<Speaker card={card} />
		<Card card={card} />
	</AbsoluteFill>
);

// end-NN: one frame, the card's end state at full opacity over the speaker, for review stills.
const End: React.FC<{card: number}> = ({card}) => (
	<AbsoluteFill>
		<Speaker card={card} />
		<EndState card={card} />
	</AbsoluteFill>
);

const Full: React.FC<{footage: boolean}> = ({footage}) => (
	<AbsoluteFill>
		{footage && Object.entries(TIMING).map(([c, t]) => (
			<Sequence key={c} from={t.start} durationInFrames={t.dur}><Speaker card={Number(c)} /></Sequence>
		))}
		{CARDS.map((c) => (
			<Sequence key={c} from={TIMING[c].start} durationInFrames={TIMING[c].dur}><Card card={c} /></Sequence>
		))}
	</AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
	<>
		{CARDS.map((c) => (
			<Composition key={`card-${c}`} id={`card-${pad(c)}`} component={Card} defaultProps={{card: c}} durationInFrames={TIMING[c].dur} {...VIDEO} />
		))}
		{CARDS.map((c) => (
			<Composition key={`preview-${c}`} id={`preview-${pad(c)}`} component={Preview} defaultProps={{card: c}} durationInFrames={TIMING[c].dur} {...VIDEO} />
		))}
		{CARDS.map((c) => (
			<Composition key={`end-${c}`} id={`end-${pad(c)}`} component={End} defaultProps={{card: c}} durationInFrames={1} {...VIDEO} />
		))}
		<Composition id="full" component={Full} defaultProps={{footage: false}} durationInFrames={TOTAL} {...VIDEO} />
		<Composition id="full-preview" component={Full} defaultProps={{footage: true}} durationInFrames={TOTAL} {...VIDEO} />
	</>
);
