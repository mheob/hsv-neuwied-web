import { describe, expect, it } from 'vite-plus/test';

import { ageClasses, getAges, getBirthYears, getCalendarYear, getSeason } from './age-classes.ts';

describe(getSeason, () => {
	it('starts a new season on 1 July, German time', () => {
		expect(getSeason(new Date('2027-06-30T23:59:59+02:00')).label).toBe('2026/27');
		expect(getSeason(new Date('2027-07-01T00:00:00+02:00')).label).toBe('2027/28');
	});

	it('keeps the season over the turn of the year', () => {
		expect(getSeason(new Date('2026-12-31T12:00:00+01:00')).startYear).toBe(2026);
		expect(getSeason(new Date('2027-01-01T12:00:00+01:00')).startYear).toBe(2026);
	});

	it('pads the second year of the label', () => {
		expect(getSeason(new Date('2099-08-01T12:00:00+02:00')).label).toBe('2099/00');
	});
});

describe(getCalendarYear, () => {
	it('changes at midnight, German time', () => {
		expect(getCalendarYear(new Date('2026-12-31T23:59:59+01:00'))).toBe(2026);
		expect(getCalendarYear(new Date('2027-01-01T00:00:00+01:00'))).toBe(2027);
	});
});

describe(getBirthYears, () => {
	it('lists the classes from the youngest to the oldest', () => {
		expect(ageClasses).toStrictEqual(['G', 'F', 'E', 'D', 'C', 'B', 'A']);
	});

	it.each([
		['A', 2008, 2009],
		['B', 2010, 2011],
		['C', 2012, 2013],
		['D', 2014, 2015],
		['E', 2016, 2017],
		['F', 2018, 2019],
	] as const)('gives the %s youth of 2026/27 the years %i and %i', (ageClass, oldest, youngest) => {
		expect(getBirthYears(ageClass, 2026)).toStrictEqual({ oldest, youngest });
	});

	it('leaves the G youth open towards younger children', () => {
		expect(getBirthYears('G', 2026)).toStrictEqual({ oldest: 2020, youngest: null });
	});

	it('moves every class up by one year with the next season', () => {
		expect(getBirthYears('E', 2027)).toStrictEqual({ oldest: 2017, youngest: 2018 });
	});
});

describe(getAges, () => {
	it.each([
		['F', 6, 9],
		['E', 8, 11],
		['A', 16, 19],
	] as const)('covers every age of the %s youth during a season', (ageClass, min, max) => {
		expect(getAges(ageClass)).toStrictEqual({ max, min });
	});

	it('leaves the G youth open towards younger children', () => {
		expect(getAges('G')).toStrictEqual({ max: 7, min: null });
	});
});
