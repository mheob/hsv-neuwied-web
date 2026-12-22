import { describe, expect, it } from 'vite-plus/test';

import { getLocaleFromPathname, getLocalizedPath, useTranslations } from './utils.ts';

describe(useTranslations, () => {
	it('returns the German text', () => {
		expect(useTranslations('de')('meta.siteName')).toBe('Heimatsportverein Neuwied 2014');
	});

	it('falls back to German for an untranslated English text', () => {
		expect(useTranslations('en')('home.intro')).toBe('Die neue Website ist in Arbeit.');
	});
});

describe(getLocaleFromPathname, () => {
	it('treats an unprefixed path as German', () => {
		expect(getLocaleFromPathname('/teams')).toBe('de');
		expect(getLocaleFromPathname('/')).toBe('de');
	});

	it('reads the prefix of another locale', () => {
		expect(getLocaleFromPathname('/en/teams')).toBe('en');
	});

	it('ignores a segment that is no locale', () => {
		expect(getLocaleFromPathname('/entwicklung')).toBe('de');
	});
});

describe(getLocalizedPath, () => {
	it('adds no prefix for German', () => {
		expect(getLocalizedPath('/en/teams', 'de')).toBe('/teams');
		expect(getLocalizedPath('/teams', 'de')).toBe('/teams');
	});

	it('adds the prefix for English', () => {
		expect(getLocalizedPath('/teams', 'en')).toBe('/en/teams');
		expect(getLocalizedPath('/', 'en')).toBe('/en');
	});

	it('keeps the home page at the root for German', () => {
		expect(getLocalizedPath('/en', 'de')).toBe('/');
	});
});
