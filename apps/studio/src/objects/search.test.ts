import { describe, expect, it } from 'vite-plus/test';

import { fitsInSearchResults } from './search.ts';

describe(fitsInSearchResults, () => {
	it('accepts an empty field and a short text', () => {
		expect(fitsInSearchResults(5)(null)).toBe(true);
		expect(fitsInSearchResults(5)({ de: 'kurz' })).toBe(true);
	});

	it('tells how long a text is that gets cut off', () => {
		expect(fitsInSearchResults(5)({ de: 'zu lang' })).toContain('es sind 7');
	});
});
