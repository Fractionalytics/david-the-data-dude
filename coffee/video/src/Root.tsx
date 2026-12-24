// Coffee Reel (DDD24). card-NN: one transparent clip per storyboard card (src/cards.tsx).
// full: all of them at their Start times in one transparent clip. full-preview: the same over David's stills.
// end-NN: one frame, a card's end state over the still, with the caption area marked.
import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, staticFile} from 'remotion';
import {VIDEO} from '@kit/zones';
import {B_CARDS, CARDS, Card, EndState, RECORDING_END, TIMING, TOTAL} from './cards';
import {BODY_FONT, CAPTION} from './look';

const Speaker: React.FC<{card: number}> = ({card}) => (
	<Img src={staticFile(B_CARDS.has(card) ? 'speaker-b.png' : 'speaker-a.png')} style={{width: 1080, height: 1920}} />
);
const End: React.FC<{card: number}> = ({card}) => (
	<AbsoluteFill>
		<Speaker card={card} />
		<EndState card={card} />
		<div style={{position: 'absolute', left: 200, right: 200, top: CAPTION.top, height: CAPTION.bottom - CAPTION.top, border: '4px dashed #fff', borderRadius: 14, background: 'rgba(0,0,0,0.45)', color: '#fff', font: `700 34px ${BODY_FONT}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			captions go here
		</div>
	</AbsoluteFill>
);
const Full: React.FC<{footage: boolean}> = ({footage}) => (
	<AbsoluteFill>
		{footage && <Sequence durationInFrames={TIMING[1].start}><Speaker card={2} /></Sequence>}
		{CARDS.map((c) => (
			<Sequence key={c} from={TIMING[c].start} durationInFrames={TIMING[c].dur}>{footage && <Speaker card={c} />}<Card card={c} /></Sequence>
		))}
	</AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
	<>
		{CARDS.map((c) => {
			const id = String(c).padStart(2, '0');
			return (
				<React.Fragment key={c}>
					<Composition id={`card-${id}`} component={Card} defaultProps={{card: c}} durationInFrames={TIMING[c].dur} {...VIDEO} />
					<Composition id={`end-${id}`} component={End} defaultProps={{card: c}} durationInFrames={1} {...VIDEO} />
				</React.Fragment>
			);
		})}
		<Composition id="full" component={Full} defaultProps={{footage: false}} durationInFrames={RECORDING_END} {...VIDEO} />
		<Composition id="full-preview" component={Full} defaultProps={{footage: true}} durationInFrames={TOTAL} {...VIDEO} />
	</>
);
