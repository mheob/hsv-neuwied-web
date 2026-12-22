import { describe, expect, it } from 'vite-plus/test';

import { type Finder, getFinder, getOffersForAge } from './finder.ts';
import { course, department, offersPage, youthTeam } from './offers.samples.ts';
import { getOfferLabels } from './offers.ts';

type Ages = Parameters<typeof getFinder>[0];
type Age = NonNullable<Ages>[number];

const context = {
	date: new Date('2027-01-01T12:00:00+01:00'),
	labels: getOfferLabels(offersPage, 'de'),
	locale: 'de',
} as const;

function age(label: string, minAge: number | null, maxAge: number | null): Age {
	return {
		_key: label,
		isPreselected: null,
		label: { _type: 'localeString', de: label },
		maxAge,
		minAge,
	};
}

const seniorTeam = { ...course, id: 's', kind: 'seniorTeam', maxAge: null, minAge: null } as const;
const openCourse = { ...course, id: 'o', maxAge: null, minAge: null };
const departments = [{ ...department, groups: [youthTeam, course, seniorTeam, openCourse] }];

function find(ages: Ages): Finder | undefined {
	return getFinder(ages, departments, context);
}

function findIds(minAge: number | null, maxAge: number | null): string[] {
	return find([age('x', minAge, maxAge)])?.offers.map(({ id }) => id) ?? [];
}

describe(getFinder, () => {
	it.each([
		{ expected: ['k', 'o'], max: 4, min: 1 },
		{ expected: ['e', 'k', 'o'], max: 10, min: 5 },
		{ expected: ['e', 'o'], max: 17, min: 11 },
		{ expected: ['s', 'o'], max: null, min: 18 },
		{ expected: ['k', 'o'], max: 3, min: null },
	])('finds the offers from $min to $max years', ({ expected, max, min }) => {
		expect(findIds(min, max)).toStrictEqual(expected);
	});

	it('collects what a card needs', () => {
		expect(find([age('x', 8, 9)])?.offers[0]).toStrictEqual({
			ages: ['x'],
			category: 'Jugend',
			description: 'Jahrgänge: 2016 und 2017',
			href: '/angebote/e-jugend',
			id: 'e',
			linkLabel: 'Zum Steckbrief',
			photo: undefined,
			title: 'E-Jugend',
		});
	});

	it('leaves out an age without offers', () => {
		const finder = getFinder(
			[age('klein', 1, 4), age('groß', 30, 40)],
			[{ ...department, groups: [course] }],
			context,
		);

		expect(finder?.ages).toStrictEqual([{ id: 'klein', label: 'klein' }]);
	});

	it('starts with the age the editors chose, otherwise with the first', () => {
		const ages = [age('a', 1, 4), age('b', 5, 10)];

		expect(find(ages)?.initialAge).toBe('a');
		expect(
			find(ages.map((entry) => ({ ...entry, isPreselected: entry.minAge === 5 })))?.initialAge,
		).toBe('b');
	});

	it('finds nothing without ages or offers', () => {
		expect(find(null)).toBeUndefined();
		expect(getFinder([age('a', 1, 4)], [], context)).toBeUndefined();
	});
});

describe(getOffersForAge, () => {
	it('keeps only the offers for the chosen age', () => {
		const offers = find([age('a', 1, 4), age('b', 18, null)])?.offers ?? [];

		expect(getOffersForAge(offers, 'a').map(({ id }) => id)).toStrictEqual(['k', 'o']);
		expect(getOffersForAge(offers, 'b').map(({ id }) => id)).toStrictEqual(['s', 'o']);
		expect(getOffersForAge(offers, 'c')).toStrictEqual([]);
	});
});
