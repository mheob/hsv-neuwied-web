import { describe, expect, it } from 'vite-plus/test';

import { getAlternateUrls, getCanonicalUrl } from './urls.ts';

const site = 'https://hsv-neuwied.de';

describe('canonical URL', () => {
	it('is on the site and has no trailing slash', () => {
		expect(getCanonicalUrl('/verein/', site)).toBe('https://hsv-neuwied.de/verein');
		expect(getCanonicalUrl('/angebote/judo', new URL(site))).toBe(
			'https://hsv-neuwied.de/angebote/judo',
		);
	});

	it('keeps the slash of the home page', () => {
		expect(getCanonicalUrl('/', site)).toBe('https://hsv-neuwied.de/');
	});
});

describe('alternate URLs', () => {
	it('are left out for a page with a single language', () => {
		expect(getAlternateUrls('/verein', ['de'], site)).toStrictEqual([]);
	});

	it('name every language and the default', () => {
		expect(getAlternateUrls('/en/verein/', ['de', 'en'], site)).toStrictEqual([
			{ href: 'https://hsv-neuwied.de/verein', hreflang: 'de' },
			{ href: 'https://hsv-neuwied.de/en/verein', hreflang: 'en' },
			{ href: 'https://hsv-neuwied.de/verein', hreflang: 'x-default' },
		]);
	});
});
