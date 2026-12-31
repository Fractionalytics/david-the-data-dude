// Coffee Reel (DDD24). card-NN: one transparent clip per storyboard card (src/cards.tsx).
// full: all of them at their Start times in one transparent clip. full-preview: the same over David's stills.
// end-NN: one frame, a card's end state over the still, with the caption area marked.
import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, staticFile} from 'remotion';
import {VIDEO} from '@kit/zones';
import {B_CARDS, CARDS, Card, EndState, RECORDING_END, TIMING, TOTAL} from './cards';
import * as take2 from './cards-take2';
import * as take3 from './cards-take3';
import {BODY_FONT, CAPTION, TAKE3} from './look';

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

// Take 3 look: the footage below, solid color above, with a card's end state or nothing on it.
const Take3Still: React.FC<{card: number | null}> = ({card}) => (
	<AbsoluteFill>
		<Img src={staticFile('take3-still.png')} style={{width: 1080, height: 1920}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TAKE3.bottom, background: TAKE3.bg}} />
		{card !== null && <EndState card={card} />}
		<div style={{position: 'absolute', boxSizing: 'border-box', left: 200, right: 200, top: TAKE3.caption.top, height: TAKE3.caption.bottom - TAKE3.caption.top, border: '3px dashed #fff', background: 'rgba(0,0,0,0.45)', color: '#fff', font: `700 34px ${BODY_FONT}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			captions go here
		</div>
	</AbsoluteFill>
);

const Take3Full: React.FC<{footage: boolean}> = ({footage}) => (
	<AbsoluteFill>
		{footage && <Img src={staticFile('take3-still.png')} style={{width: 1080, height: 1920}} />}
		{take3.CARDS.map((c) => (
			<Sequence key={c} from={take3.TIMING[c].start} durationInFrames={take3.TIMING[c].dur}><take3.Card card={c} /></Sequence>
		))}
	</AbsoluteFill>
);
// The layout is chosen when the bundle loads (look.tsx), so each take has its own root.
const Take3Root: React.FC = () => (
	<>
		{take3.CARDS.map((c) => (
			<Composition key={c} id={`card-${String(c).padStart(2, '0')}`} component={take3.Card} defaultProps={{card: c}} durationInFrames={take3.TIMING[c].dur} {...VIDEO} />
		))}
		<Composition id="take3-background" component={Take3Still} defaultProps={{card: null}} durationInFrames={1} {...VIDEO} />
		<Composition id="take3-chart" component={Take3Still} defaultProps={{card: 10}} durationInFrames={1} {...VIDEO} />
		<Composition id="full" component={Take3Full} defaultProps={{footage: false}} durationInFrames={take3.TOTAL} {...VIDEO} />
		<Composition id="full-preview" component={Take3Full} defaultProps={{footage: true}} durationInFrames={take3.TOTAL} {...VIDEO} />
	</>
);

const Take2Full: React.FC<{footage: boolean}> = ({footage}) => (
	<AbsoluteFill>
		{take2.CARDS.map((c) => (
			<Sequence key={c} from={take2.TIMING[c].start} durationInFrames={take2.TIMING[c].dur}>
				{footage && <Img src={staticFile(take2.B_CARDS.has(c) ? 'take2-b.png' : 'take2-a.png')} style={{width: 1080, height: 1920}} />}
				<take2.Card card={c} />
			</Sequence>
		))}
	</AbsoluteFill>
);
const Take2Root: React.FC = () => (
	<>
		{take2.CARDS.map((c) => (
			<Composition key={c} id={`card-${String(c).padStart(2, '0')}`} component={take2.Card} defaultProps={{card: c}} durationInFrames={take2.TIMING[c].dur} {...VIDEO} />
		))}
		<Composition id="card-01-no-title" component={take2.Card1Clean} durationInFrames={take2.TIMING[1].dur} {...VIDEO} />
		<Composition id="full" component={Take2Full} defaultProps={{footage: false}} durationInFrames={take2.TOTAL} {...VIDEO} />
		<Composition id="full-preview" component={Take2Full} defaultProps={{footage: true}} durationInFrames={take2.TOTAL} {...VIDEO} />
	</>
);

export const RemotionRoot: React.FC = () => process.env.REMOTION_TAKE === '3' ? <Take3Root /> : process.env.REMOTION_TAKE === '2' ? <Take2Root /> : (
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
