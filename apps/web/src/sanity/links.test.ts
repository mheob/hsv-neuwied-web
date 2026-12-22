import { describe, expect, it } from 'vite-plus/test';

import { getPagePath, type LinkContent, resolveLink, resolveLinks } from './links.ts';

const offers: LinkContent = {
	anchor: null,
	kind: 'internal',
	label: { _type: 'localeString', de: 'Angebote' },
	page: { id: 'offersPage', slug: null, type: 'offersPage' },
	url: null,
};

describe(getPagePath, () => {
	it('knows the pages with a fixed address', () => {
		expect(getPagePath({ id: 'homePage', slug: null, type: 'homePage' })).toBe('/');
		expect(getPagePath({ id: 'membershipPage', slug: null, type: 'membershipPage' })).toBe(
			'/mitglied-werden',
		);
	});

	it.each([
		['page', '/e-jugend'],
		['group', '/angebote/e-jugend'],
		['department', '/angebote#e-jugend'],
		['newsArticle', '/aktuelles/e-jugend'],
	] as const)('builds the address of a %s from its slug', (type, path) => {
		expect(getPagePath({ id: 'x', slug: 'e-jugend', type })).toBe(path);
		expect(getPagePath({ id: 'x', slug: null, type })).toBeUndefined();
	});
});

describe(resolveLink, () => {
	it('leads to a page of the site in the locale', () => {
		expect(resolveLink(offers, 'de')).toStrictEqual({
			href: '/angebote',
			isExternal: false,
			label: 'Angebote',
		});
		expect(resolveLink(offers, 'en')?.href).toBe('/en/angebote');
	});

	it('jumps to a section', () => {
		expect(resolveLink({ ...offers, anchor: 'fussball' }, 'de')?.href).toBe('/angebote#fussball');
	});

	it('jumps to the section of a department, whatever section the link names', () => {
		const department = { id: 'x', slug: 'fussball', type: 'department' } as const;

		expect(resolveLink({ ...offers, page: department }, 'en')?.href).toBe('/en/angebote#fussball');
		expect(resolveLink({ ...offers, anchor: 'x', page: department }, 'de')?.href).toBe(
			'/angebote#fussball',
		);
	});

	it('marks only other websites as external', () => {
		const external = { ...offers, kind: 'external', page: null } as const;

		expect(resolveLink({ ...external, url: 'https://example.org' }, 'de')?.isExternal).toBe(true);
		expect(resolveLink({ ...external, url: 'mailto:x@hsv-neuwied.de' }, 'de')?.isExternal).toBe(
			false,
		);
	});

	it('leaves out a missing or incomplete link', () => {
		expect(resolveLink(null, 'de')).toBeUndefined();
		expect(resolveLink({ ...offers, label: null }, 'de')).toBeUndefined();
		expect(resolveLink({ ...offers, kind: 'external' }, 'de')).toBeUndefined();
	});
});

describe(resolveLinks, () => {
	it('leaves out a link to a page that is not published', () => {
		expect(resolveLinks([offers, { ...offers, page: null }], 'de')).toHaveLength(1);
		expect(resolveLinks(null, 'de')).toStrictEqual([]);
	});
});
