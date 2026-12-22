// Last frame of every card (or the cards named) as out/stills/card-NN.png, from one bundle.
//   node render-stills.mjs            every card
//   node render-stills.mjs card-07    just that card
//   node render-stills.mjs --at=0.4   the frame 40% of the way in, to out/mid/ (checks the animation)
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';

const args = process.argv.slice(2);
const frac = args.find((a) => a.startsWith('--at='))?.slice(5);
const asked = args.filter((a) => !a.startsWith('--'));
const KIT = path.resolve(process.cwd(), '../../../shared/video-kit/src');
const serveUrl = await bundle({
	entryPoint: path.resolve('src/index.ts'),
	webpackOverride: (config) => ({
		...config,
		resolve: {
			...config.resolve,
			alias: {...(config.resolve?.alias ?? {}), '@kit': KIT},
			modules: [path.resolve('node_modules'), 'node_modules'],
		},
	}),
});
const comps = (await getCompositions(serveUrl)).filter((c) => /^card-\d+$/.test(c.id) && (!asked.length || asked.includes(c.id)));
for (const c of comps) {
	await renderStill({composition: c, serveUrl, output: frac ? `out/mid/${c.id}.png` : `out/stills/${c.id}.png`,
		frame: frac ? Math.floor((c.durationInFrames - 1) * Number(frac)) : c.durationInFrames - 1});
	console.log(c.id);
}
