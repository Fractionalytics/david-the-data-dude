// One composition per chart card, timed to David's recording (timing.ts). Each card starts
// from the previous card's end state, so back-to-back clips cut together cleanly.
//
// In-card cues are ESTIMATES: the Sheet gives only each card's Start, so where a phrase falls
// inside a card is placed from its position in the script line. Adjust the frame numbers here.
import React from 'react';
import {useCurrentFrame} from 'remotion';

import {Border, FentanylShare, LabsChart, LabsProps, MethMap, NoOpioid, PedRate, ThenNow, Wave4} from './charts';
import {lin, t} from './look';
import {title} from './titles';

const yr = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * lin(f, a, b);

const labsBase: LabsProps = {
	markup: title('labs'), titleP: 1, axesP: 1, reach: 2004, lawP: 1,
	labels: {peak: 0, low: 0, pop: 0, end: 0},
};

// Card 11 (187 f): "...a new US law that took effect in 2006..." Title and axes, the line
// climbs 2000 -> 2004, then the 2006 marker.
export const Card11: React.FC = () => {
	const f = useCurrentFrame();
	return <LabsChart {...labsBase} titleP={t(f, 0, 14)} axesP={t(f, 4, 20)} reach={yr(f, 20, 80, 2000, 2004)} lawP={t(f, 85, 105)} />;
};

// Card 12 (120 f): "We can see in this DEA chart on home lab incidents." Holds; the peak gets its label.
export const Card12: React.FC = () => {
	const f = useCurrentFrame();
	return <LabsChart {...labsBase} labels={{...labsBase.labels, peak: t(f, 20, 35)}} />;
};

// Card 13 (209 f): "They drop significantly, even before the law takes effect, [2004 -> 2007]
// pop up again, [-> 2010] and then decline to almost zero. [-> 2019]"
export const Card13: React.FC = () => {
	const f = useCurrentFrame();
	const reach = f < 95 ? yr(f, 15, 75, 2004, 2007) : f < 140 ? yr(f, 95, 125, 2007, 2010) : yr(f, 140, 190, 2010, 2019);
	return <LabsChart {...labsBase} reach={reach} labels={{peak: 1, low: t(f, 75, 88), pop: t(f, 125, 137), end: t(f, 190, 202)}} />;
};

// Card 18 (142 f): "As a result, meth became both less expensive per gram [price] and more pure. [purity]"
export const Card18: React.FC = () => {
	const f = useCurrentFrame();
	return <ThenNow markup={title('thenNow')} titleP={t(f, 0, 12)} price={[t(f, 16, 40), t(f, 40, 60)]} purity={[t(f, 78, 100), t(f, 94, 118)]} />;
};

// Card 19 (119 f): "And it could be produced at an industrial scale like never before."
// Its own chart: border seizures climb 2013 -> 2019.
export const Card19: React.FC = () => {
	const f = useCurrentFrame();
	return <Border markup={title('border')} titleP={t(f, 0, 12)} axesP={t(f, 4, 18)} reach={yr(f, 22, 82, 2013, 2019)} stats={[[2013, t(f, 14, 26)], [2019, t(f, 82, 94)]]} />;
};

// Cards 26-28 (116, 42, 62 f): the state map at 2009, then 2016 ("First in the west"),
// then 2024 ("And over time across the country").
export const Card26: React.FC = () => {
	const f = useCurrentFrame();
	return <MethMap markup={title('map')} titleP={t(f, 0, 12)} mapP={t(f, 4, 22)} tv={0} />;
};
export const Card27: React.FC = () => <MethMap markup={title('map')} titleP={1} mapP={1} tv={t(useCurrentFrame(), 4, 34)} />;
export const Card28: React.FC = () => <MethMap markup={title('map')} titleP={1} mapP={1} tv={1 + t(useCurrentFrame(), 6, 46)} />;

// Card 29 (219 f): "Annual deaths attributable to meth without an opioid climbed 4-5x from 2013 to 21"
export const Card29: React.FC = () => {
	const f = useCurrentFrame();
	return <NoOpioid markup={title('noOpioid')} titleP={t(f, 0, 12)} axesP={t(f, 4, 18)} reach={yr(f, 20, 150, 2000, 2021)} stats={[[2013, t(f, 100, 112)], [2021, t(f, 150, 162)]]} />;
};

// Card 30 (76 f): "Since then they've only leveled off, not come down." -> 2025 (provisional).
export const Card30: React.FC = () => {
	const f = useCurrentFrame();
	return <NoOpioid markup={title('noOpioid')} titleP={1} axesP={1} reach={yr(f, 8, 50, 2021, 2025)} stats={[[2013, 1], [2021, 1], [2025, t(f, 50, 62)]]} />;
};

// Card 31 (151 f): "Even worse, meth has significantly contributed to the 4th wave of the opioid epidemic"
export const Card31: React.FC = () => {
	const f = useCurrentFrame();
	return <Wave4 markup={title('wave4')} titleP={t(f, 0, 12)} totalP={t(f, 10, 24)} bars={[t(f, 36, 66), t(f, 78, 104)]} bothP={t(f, 110, 122)} />;
};

// Card 32 (254 f): "The share of meth deaths also involving fentanyl rose from 4% in 2013 to 66% in 2023."
export const Card32: React.FC = () => {
	const f = useCurrentFrame();
	return <FentanylShare markup={title('share')} titleP={t(f, 0, 12)} axesP={t(f, 4, 18)} reach={yr(f, 140, 212, 2013, 2023)} stats={[[2013, t(f, 110, 122)], [2023, t(f, 208, 220)]]} />;
};

// Card 33 (96 f): "Fortunately, this type of death has dropped in the last two years" -> 2025 (provisional).
export const Card33: React.FC = () => {
	const f = useCurrentFrame();
	return <FentanylShare markup={title('share')} titleP={1} axesP={1} reach={yr(f, 10, 60, 2023, 2025)} stats={[[2013, 1], [2023, 1], [2025, t(f, 60, 72)]]} />;
};

// Card 34 (169 f): "And there's evidence it contributed to the rise in pedestrian deaths in the US since 2009."
export const Card34: React.FC = () => {
	const f = useCurrentFrame();
	return <PedRate markup={title('ped')} titleP={t(f, 0, 12)} axesP={t(f, 4, 18)} reach={yr(f, 16, 112, 2000, 2024)} stats={[[2009, t(f, 52, 64)], [2024, t(f, 112, 124)]]} />;
};
