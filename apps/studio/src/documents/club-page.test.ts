import { describe, expect, it } from 'vite-plus/test';

import { validateHistoryTitle } from './club-page.ts';

describe('heading of the history', () => {
	it('is required with the first station', () => {
		const parent = { stations: [{ year: 2014 }] };

		expect(validateHistoryTitle(undefined, { parent })).toMatchObject({ path: ['de'] });
		expect(validateHistoryTitle({ de: 'Unsere Geschichte' }, { parent })).toBe(true);
	});

	it.each([undefined, {}, { stations: [] }])('is optional without stations: %o', (parent) => {
		expect(validateHistoryTitle(undefined, { parent })).toBe(true);
	});
});
