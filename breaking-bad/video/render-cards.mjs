// One clip per storyboard chart card (id `card-NN`), so a revised card re-renders on its own.
// These cards are opaque full-frame backgrounds (David's cutout goes on top in the edit), so
// they render as H.264 .mp4, not transparent ProRes.
//   node render-cards.mjs                    every card
//   node render-cards.mjs card-13 card-19    just those cards
//   node render-cards.mjs --out=out/cards-v2 card-13   another folder, e.g. when the editor has
//                                            the old clips open (Windows: EPERM rename)
//   node render-cards.mjs --stills           the last frame of every card as out/stills/card-NN.png
//   node render-cards.mjs --theme=espresso   a background theme from src/look.tsx (default: its THEME_DEFAULT)
//   node render-cards.mjs --no-lattice       without the honeycomb backdrop
import {execSync} from 'node:child_process';

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const env = {...process.env};
if (flag('theme')) env.REMOTION_THEME = flag('theme');
if (args.includes('--no-lattice')) env.REMOTION_LATTICE = '0';

const listing = execSync('npx remotion compositions', {encoding: 'utf8', env});
const all = [...listing.matchAll(/^(card-\d+)\s+\d+\s+\d+x\d+\s+(\d+)/gm)].map((m) => ({id: m[1], frames: Number(m[2])}));
if (!all.length) throw new Error(`No card compositions found in:\n${listing}`);
const stills = args.includes('--stills');
const outDir = flag('out') ?? `out/${stills ? 'stills' : 'cards'}`;
const asked = args.filter((a) => !a.startsWith('--'));
const unknown = asked.filter((id) => !all.some((c) => c.id === id));
if (unknown.length) throw new Error(`No such card composition: ${unknown.join(', ')}`);

for (const c of asked.length ? all.filter((x) => asked.includes(x.id)) : all) {
	console.log(`=== ${c.id}`);
	execSync(
		stills
			? `npx remotion still ${c.id} ${outDir}/${c.id}.png --frame=${c.frames - 1}`
			: `npx remotion render ${c.id} ${outDir}/${c.id}.mp4 --codec=h264 --crf=14 --image-format=png`,
		{stdio: 'inherit', env},
	);
}
