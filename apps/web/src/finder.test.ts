import { describe, expect, it } from 'vite-plus/test';

import { type Finder, getFinder, getOffersForAge, getOfferYears } from './finder.ts';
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
	const offers = find([age('x', minAge, maxAge)])?.offers ?? [];

	return getOffersForAge(offers, 'x').map(({ id }) => id);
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
			years: { oldest: 2016, teamYoungest: 2017, youngest: 2017 },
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

describe(getOfferYears, () => {
	const classes = [
		['A', 2008],
		['B', 2010],
		['C', 2012],
		['D', 2014],
		['E', 2016],
		['F', 2018],
	] as const;

	it.each(classes)('leads to the %s youth until the end of June', (ageClass, oldest) => {
		const team = { ...youthTeam, ageClass };

		expect(getOfferYears(team, new Date('2027-06-30T23:59:59+02:00'))).toStrictEqual({
			oldest,
			teamYoungest: oldest + 1,
			youngest: oldest + 1,
		});
		expect(getOfferYears(team, new Date('2027-07-01T00:00:00+02:00')).oldest).toBe(oldest + 1);
	});

	it('leaves the youngest team open, but knows the years of its class', () => {
		expect(getOfferYears({ ...youthTeam, ageClass: 'G' }, context.date)).toStrictEqual({
			oldest: 2020,
			teamYoungest: 2021,
			youngest: null,
		});
	});

	it('takes everybody who can have the right age in the calendar year', () => {
		// From 3 to 6 years, in 2027.
		expect(getOfferYears(course, context.date)).toStrictEqual({ oldest: 2020, youngest: 2024 });
		expect(getOfferYears(seniorTeam, context.date)).toStrictEqual({ oldest: null, youngest: 2009 });
		expect(getOfferYears(openCourse, context.date)).toStrictEqual({ oldest: null, youngest: null });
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
