import { describe, expect, it } from 'vite-plus/test';

import { type CoachOption, getCoachChoices, suggestCoach } from './coaches.ts';

const youth: CoachOption = {
	department: 'football',
	id: 'a',
	label: 'A-Jugend',
	years: { oldest: 2008, teamYoungest: 2009, youngest: 2009 },
};
const first: CoachOption = {
	department: 'football',
	id: 'first',
	label: 'Erste Mannschaft',
	years: { oldest: null, youngest: 2009 },
};
const second: CoachOption = { ...first, id: 'second', label: 'Zweite Mannschaft' };
const dance: CoachOption = {
	department: 'dance',
	id: 'dance',
	label: 'Danceaerobic',
	years: { oldest: null, youngest: 2011 },
};
const options = [youth, first, second, dance];

describe(getCoachChoices, () => {
	it('offers the teams and groups of the department', () => {
		expect(getCoachChoices(options, { department: 'football' })).toStrictEqual([
			youth,
			first,
			second,
		]);
	});

	it('offers all when the department has none', () => {
		expect(getCoachChoices(options, { department: 'toddlers' })).toStrictEqual(options);
	});
});

describe(suggestCoach, () => {
	it.each([
		{ birthDate: '2009-03-01', department: 'football', expected: 'a', status: 'active' },
		{ birthDate: '1990-03-01', department: 'football', expected: undefined, status: 'active' },
		{ birthDate: '1990-03-01', department: 'dance', expected: 'dance', status: 'active' },
		{ birthDate: '2020-03-01', department: 'dance', expected: undefined, status: 'active' },
		{ birthDate: '2020-03-01', department: 'toddlers', expected: undefined, status: 'active' },
		{ birthDate: '2009-03-01', department: 'football', expected: undefined, status: 'passive' },
	])('suggests $expected for $department, $birthDate, $status', ({ expected, ...entries }) => {
		expect(suggestCoach(options, entries)).toBe(expected);
	});
});
