import { describe, expect, it } from 'vite-plus/test';

import { formatDate } from './dates.ts';

describe('a date in the lists', () => {
	it('writes a day the German way', () => {
		expect(formatDate('2026-12-22')).toBe('22.12.2026');
	});

	it('uses the day in Germany for a point in time', () => {
		expect(formatDate('2026-12-22T23:30:00.000Z')).toBe('23.12.2026');
	});

	it.each([undefined, '', 'gestern'])('leaves out the invalid date %o', (value) => {
		expect(formatDate(value)).toBeUndefined();
	});
});
