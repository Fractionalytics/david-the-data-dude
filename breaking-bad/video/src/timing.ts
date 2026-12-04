// Card Start times from the Script v1 tab, read 2026-12-04, as m:ss:ff at 30 fps.
// Each card's clip runs from its own Start to the next card's Start. Only the chart cards
// and the card after each run are listed. Copy any change here straight from the Sheet.
import {VIDEO} from './look';

export const START: Record<number, string> = {
	11: '0:51:10',
	12: '0:57:17',
	13: '1:01:17',
	14: '1:08:16',
	18: '1:29:03',
	19: '1:33:25',
	20: '1:37:24',
	26: '2:03:16',
	27: '2:07:12',
	28: '2:08:24',
	29: '2:10:26',
	30: '2:18:05',
	31: '2:20:21',
	32: '2:25:22',
	33: '2:34:06',
	34: '2:37:12',
	35: '2:43:01',
};

/** "m:ss:ff" -> frames. */
export const frames = (tc: string) => {
	const [m, s, f] = tc.split(':').map(Number);
	return (m * 60 + s) * VIDEO.fps + f;
};

/** How long card N's clip runs: its Start to the next card's Start. */
export const duration = (card: number) => frames(START[card + 1]) - frames(START[card]);
