// Background options for David to try in CapCut before the clips are animated (2026-12-04).
// Writes final-frame stills of four cards in each dark theme to out/options/<theme>/, and one
// card without the honeycomb to out/options/<theme>-no-honeycomb/.
//   node render-options.mjs
import {execSync} from 'node:child_process';

const THEMES = ['charcoal', 'green', 'espresso', 'cocoa'];
const CARDS = 'card-13 card-19 card-28 card-30';
for (const theme of THEMES) {
	execSync(`node render-cards.mjs --stills --theme=${theme} --out=out/options/${theme} ${CARDS}`, {stdio: 'inherit'});
	execSync(`node render-cards.mjs --stills --theme=${theme} --no-lattice --out=out/options/${theme}-no-honeycomb card-13`, {stdio: 'inherit'});
}
