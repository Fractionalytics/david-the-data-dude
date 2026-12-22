// One opaque H.264 clip per card, out/cards/card-NN.mp4, from one bundle. David's cutout goes on
// top in the edit, so the clips are full-frame .mp4, not transparent. Also full.mov: every card at
// its Start time in one ProRes 4444 clip, transparent between chart cards, to drop on the timeline.
//   node render-cards.mjs                  every card, then full.mov
//   node render-cards.mjs full             just full.mov
//   node render-cards.mjs card-07 card-13  just those cards
//   node render-cards.mjs --out=out/cards-v2 card-07   another folder (e.g. while the editor has the old clip open)
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';

const args = process.argv.slice(2);
const outDir = args.find((a) => a.startsWith('--out='))?.slice(6) ?? 'out/cards';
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
const comps = (await getCompositions(serveUrl)).filter((c) => /^(card-\d+(-v\d+)?|full)$/.test(c.id) && (!asked.length || asked.includes(c.id)));
const unknown = asked.filter((id) => !comps.some((c) => c.id === id));
if (unknown.length) throw new Error(`No such card: ${unknown.join(', ')}`);
for (const c of comps) {
	if (c.id === 'full') {
		await renderMedia({composition: c, serveUrl, codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le', imageFormat: 'png', outputLocation: `${outDir}/full.mov`});
	} else {
		await renderMedia({composition: c, serveUrl, codec: 'h264', crf: 14, imageFormat: 'png', outputLocation: `${outDir}/${c.id}.mp4`});
	}
	console.log(c.id, c.durationInFrames, 'frames');
}
