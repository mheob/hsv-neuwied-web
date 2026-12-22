import { describe, expect, it } from 'vite-plus/test';

import { getFooterColumns, getMainNavigation, getTrialAction } from './navigation.ts';

function getCurrentLabels(pathname: string): string[] {
	return getMainNavigation(pathname, 'de')
		.filter(({ isCurrent }) => isCurrent === true)
		.map(({ label }) => label);
}

describe(getMainNavigation, () => {
	it('marks no entry on the home page', () => {
		expect(getCurrentLabels('/')).toStrictEqual([]);
	});

	it('marks the entry of the current page and of the pages below it', () => {
		expect(getCurrentLabels('/angebote')).toStrictEqual(['Angebote']);
		expect(getCurrentLabels('/angebote/e-jugend')).toStrictEqual(['Angebote']);
	});

	it('ignores a page that only starts with the same letters', () => {
		expect(getCurrentLabels('/vereinsheim')).toStrictEqual([]);
	});

	it('links to the pages of the locale', () => {
		expect(getMainNavigation('/en', 'en').at(0)?.href).toBe('/en/angebote');
	});
});

describe(getTrialAction, () => {
	it('links to the section about trial training', () => {
		expect(getTrialAction('de')).toStrictEqual({
			href: '/mitglied-werden#probetraining',
			label: 'Probetraining',
		});
	});
});

describe(getFooterColumns, () => {
	it('contains the imprint and the privacy policy', () => {
		const labels = getFooterColumns('de').flatMap(({ links }) => links.map(({ label }) => label));

		expect(labels).toStrictEqual(expect.arrayContaining(['Impressum', 'Datenschutz']));
	});

	it('marks the social channels as external', () => {
		const channels = getFooterColumns('de').find(({ title }) => title === 'Folg uns')?.links;

		expect(channels?.map(({ label }) => label)).toStrictEqual(['Instagram', 'Facebook', 'YouTube']);
		expect(channels?.every(({ isExternal }) => isExternal === true)).toBe(true);
	});
});
