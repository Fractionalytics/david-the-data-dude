// Chart titles: David's On-Screen Text column, word for word (Script v1, read 2026-12-04).
// `markup` is the same words with an element symbol bracketed for the tile. The check at the
// bottom fails the build if the two ever differ, so a tile can never change a word.
// Re-read 2026-12-04 after David fixed "Opioid" (29-30) and changed 11-13 to "Incidents".
const TITLES: Record<string, {sheet: string; markup: string}> = {
	labs: {sheet: 'DEA Lab Incidents', markup: 'DEA [La]b [In]cidents'},
	thenNow: {sheet: 'Meth Purity and Prices', markup: 'Meth [Pu]rity and [Pr]ices'},
	border: {sheet: 'DEA Border Seizures', markup: 'DEA [B]order [Se]izures'},
	map: {sheet: "Meth's Spread Across America", markup: "Meth's Spread [Ac]ross [Am]erica"},
	noOpioid: {sheet: 'Annual Deaths: Meth Without an Opioid', markup: 'Annual Deaths: Me[Th] Without an [O]pioid'},
	wave4: {sheet: 'The 4th Wave: Stimulants and Opioids', markup: 'The 4th [W]ave: Stimulants and [O]pioids'},
	share: {sheet: 'Share of Meth Deaths Also Involving Fentanyl', markup: 'Share of Me[Th] Deaths Also Involving [Fe]ntanyl'},
	ped: {sheet: 'Pedestrian Deaths in the US', markup: '[P]edestrian Deaths in the [U][S]'},
};

for (const [k, v] of Object.entries(TITLES)) {
	// Letters only: a tile inside a word shows its symbol capitalised ("Me[Th]").
	if (v.markup.replace(/[\[\]]/g, '').toLowerCase() !== v.sheet.toLowerCase()) throw new Error(`Title markup changes the words: ${k}`);
}

export const title = (k: keyof typeof TITLES) => TITLES[k].markup;
