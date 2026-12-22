import { describe, expect, it } from 'vite-plus/test';

import { localize } from './localize.ts';

describe(localize, () => {
	it('returns the text of the locale', () => {
		expect(localize({ de: 'Verein', en: 'Club' }, 'en')).toBe('Club');
	});

	it('falls back to German for a missing translation', () => {
		expect(localize({ de: 'Verein' }, 'en')).toBe('Verein');
		expect(localize({ de: 'Verein', en: null }, 'en')).toBe('Verein');
	});

	it('returns nothing for an empty field', () => {
		expect(localize(null, 'de')).toBeUndefined();
		expect(localize({}, 'de')).toBeUndefined();
	});
});
