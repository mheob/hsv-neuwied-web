import { describe, expect, it } from 'vite-plus/test';

import { formatDate, getAge, getEntryMonths, getToday, isDate } from './dates.ts';

describe('dates of the application', () => {
	it('knows the day in Neuwied', () => {
		expect(getToday(new Date('2027-01-31T23:30:00Z'))).toBe('2027-02-01');
	});

	it.each([
		['2016-02-29', true],
		['2027-02-29', false],
		['0016-02-29', false],
		['29.02.2016', false],
		['', false],
	])('checks the date %s', (value, isValid) => {
		expect(isDate(value)).toBe(isValid);
	});

	it('counts a year of age from the birthday on', () => {
		expect(getAge('2009-06-15', '2027-06-14')).toBe(17);
		expect(getAge('2009-06-15', '2027-06-15')).toBe(18);
	});

	it('offers twelve months, but none before the forms are valid', () => {
		expect(getEntryMonths('2026-12-23')[0]).toBe('2027-01');

		const months = getEntryMonths('2027-11-02');

		expect(months).toHaveLength(12);
		expect(months.slice(0, 3)).toStrictEqual(['2027-11', '2027-12', '2028-01']);
	});

	it('writes days and months the German way', () => {
		expect(formatDate('2027-01-31')).toBe('31.01.2027');
		expect(formatDate('2027-01')).toBe('01/2027');
	});
});
