import { describe, expect, it } from 'vite-plus/test';

import type { LinkContent } from '#/sanity/links.ts';

import { getFooterColumns, getMainNavigation } from './navigation.ts';

const offers: LinkContent & { _key: string } = {
	_key: 'offers',
	anchor: null,
	kind: 'internal',
	label: { _type: 'localeString', de: 'Angebote' },
	page: { id: 'offersPage', slug: null, type: 'offersPage' },
	url: null,
};

function isOffersCurrent(pathname: string): boolean | undefined {
	return getMainNavigation([offers], pathname, 'de').at(0)?.isCurrent;
}

describe(getMainNavigation, () => {
	it('marks the entry of the current page and of the pages below it', () => {
		expect(isOffersCurrent('/angebote')).toBe(true);
		expect(isOffersCurrent('/angebote/e-jugend')).toBe(true);
	});

	it('marks no entry on other pages', () => {
		expect(isOffersCurrent('/')).toBe(false);
		expect(isOffersCurrent('/angebotsliste')).toBe(false);
	});
});

describe(getFooterColumns, () => {
	it('keeps the columns with the links that lead somewhere', () => {
		const title = { _type: 'localeString', de: 'Mehr' } as const;
		const links = [offers, { ...offers, page: null }];

		expect(getFooterColumns([{ _key: 'more', links, title }], 'de')).toStrictEqual([
			{ links: [{ href: '/angebote', isExternal: false, label: 'Angebote' }], title: 'Mehr' },
		]);
		expect(getFooterColumns(null, 'de')).toStrictEqual([]);
	});
});
