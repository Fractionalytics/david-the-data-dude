// Card Start times from the Sheet's Script v6 tab (column F), read 2026-12-21, as m:ss:ff at 30 fps.
// Every included card is listed, so a card's clip runs from its own Start to the next listed
// card's Start. Card 51 is blank: it holds the end time of card 50. Copy changes from the Sheet.
import {VIDEO} from './look';

export const START: Record<number, string> = {
	1: '0:00:00',
	2: '0:01:03',
	3: '0:04:12',
	4: '0:07:16',
	5: '0:11:12',
	6: '0:16:17',
	7: '0:18:04',
	8: '0:22:25',
	9: '0:27:14',
	10: '0:29:28',
	11: '0:34:28',
	12: '0:36:27',
	13: '0:40:13',
	14: '0:45:25',
	15: '0:50:10',
	19: '0:55:28',
	20: '0:57:16',
	21: '1:00:18',
	22: '1:05:00',
	23: '1:09:07',
	24: '1:14:25',
	26: '1:16:28',
	27: '1:20:23',
	28: '1:25:01',
	29: '1:28:20',
	30: '1:33:22',
	32: '1:38:27',
	33: '1:44:11',
	34: '1:48:21',
	35: '1:52:28',
	36: '1:57:20',
	37: '2:02:12',
	38: '2:05:22',
	39: '2:11:04',
	40: '2:15:06',
	41: '2:18:06',
	42: '2:22:26',
	43: '2:27:00',
	45: '2:30:20',
	46: '2:36:09',
	47: '2:37:28',
	48: '2:40:01',
	49: '2:44:08',
	50: '2:46:29',
	51: '2:50:21',
};

/** "m:ss:ff" -> frames. */
export const frames = (tc: string) => {
	const [m, s, f] = tc.split(':').map(Number);
	return (m * 60 + s) * VIDEO.fps + f;
};

const CARDS = Object.keys(START).map(Number).sort((a, b) => a - b);

/** How long card N's clip runs: its Start to the next listed card's Start. */
export const duration = (card: number) => {
	const next = CARDS[CARDS.indexOf(card) + 1];
	if (next === undefined) throw new Error(`No card after ${card}`);
	return frames(START[next]) - frames(START[card]);
};
