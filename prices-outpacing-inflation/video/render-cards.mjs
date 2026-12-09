// One clip per storyboard card, so a revised card is re-rendered on its own. Bundles once, then
// renders each card composition (id `card-NN`) as a transparent ProRes 4444 .mov, for laying over
// David's footage in CapCut.
//   node render-cards.mjs                   every card, then `full` (all cards in one clip) and the review preview
//   node render-cards.mjs card-06 card-11   just those cards
//   node render-cards.mjs full              just the one-clip overlay
//   node render-cards.mjs preview           just the review preview (full-preview.mp4, over stills of the footage)
//   node render-cards.mjs --out=out/cards-v2 card-06   write to another folder, e.g. when CapCut has the
//                                           old clips open (Windows then refuses to replace them: EPERM rename)
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';

// Same @kit alias as remotion.config.ts.
const KIT = path.resolve(process.cwd(), '../../../shared/video-kit/src');
const webpackOverride = (config) => ({
	...config,
	resolve: {
		...config.resolve,
		alias: {...(config.resolve?.alias ?? {}), '@kit': KIT},
		modules: [path.resolve(process.cwd(), 'node_modules'), 'node_modules'],
	},
});

const args = process.argv.slice(2);
const outDir = (args.find((a) => a.startsWith('--out=')) ?? '--out=out/cards').slice('--out='.length);
const asked = args.filter((a) => !a.startsWith('--out='));

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride});
const comps = await getCompositions(serveUrl);
const cardIds = comps.map((c) => c.id).filter((id) => /^card-\d+$/.test(id));
const want = asked.length ? asked.map((a) => (a === 'preview' ? 'full-preview' : a)) : [...cardIds, 'full', 'full-preview'];
const unknown = want.filter((id) => !comps.some((c) => c.id === id));
if (unknown.length) throw new Error(`No such composition: ${unknown.join(', ')}`);

for (const id of want) {
	const composition = comps.find((c) => c.id === id);
	const t0 = Date.now();
	if (id === 'full-preview') {
		await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: `${outDir}/${id}.mp4`});
	} else {
		await renderMedia({
			composition, serveUrl, codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le', imageFormat: 'png',
			outputLocation: `${outDir}/${id}.mov`,
		});
	}
	console.log(`${id}  ${composition.durationInFrames} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
