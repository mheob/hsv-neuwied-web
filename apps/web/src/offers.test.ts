import { describe, expect, it } from 'vite-plus/test';

import { course, offersPage, youthTeam } from './offers.samples.ts';
import { getAudience, getEyebrow, getFacts, getOfferLabels, type OfferContext } from './offers.ts';

const context: OfferContext = {
	date: new Date('2027-01-01T12:00:00+01:00'),
	labels: getOfferLabels(offersPage, 'de'),
	locale: 'de',
};

const [training] = youthTeam.trainingTimes ?? [];
if (training === undefined || training.venue === null) {
	throw new Error('The sample needs a training time with a venue.');
}
const { venue } = training;

describe(getOfferLabels, () => {
	it('names the missing label and its place in the Studio', () => {
		const { map: _map, ...labels } = offersPage.labels ?? {};

		expect(() => getOfferLabels({ ...offersPage, labels }, 'de')).toThrow(
			/„Angebote“.*„Beschriftungen“ \(map\)/u,
		);
	});
});

describe(getAudience, () => {
	it('computes the birth years of a youth team from the season', () => {
		expect(getAudience(youthTeam, context)).toStrictEqual({
			label: 'Jahrgänge',
			value: '2016 und 2017',
		});
		expect(getAudience({ ...youthTeam, ageClass: 'G' }, context)?.value).toBe('2020 und jünger');
	});

	it('moves on with the new season', () => {
		const date = new Date('2027-07-01T00:00:00+02:00');

		expect(getAudience(youthTeam, { ...context, date })?.value).toBe('2017 und 2018');
	});

	it.each([
		[3, 6, '3 bis 6 Jahre'],
		[0, 4, '0 bis 4 Jahre'],
		[5, 5, '5 Jahre'],
		[18, null, 'ab 18 Jahren'],
		[null, 4, 'bis 4 Jahre'],
	])('writes the ages %s to %s as „%s“', (minAge, maxAge, value) => {
		expect(getAudience({ ...course, maxAge, minAge }, context)).toStrictEqual({
			label: 'Alter',
			value,
		});
	});

	it('is silent without limits', () => {
		expect(getAudience({ ...course, maxAge: null, minAge: null }, context)).toBeUndefined();
	});
});

describe(getEyebrow, () => {
	it('names the season for teams only', () => {
		expect(getEyebrow(youthTeam, 'Jugend', context)).toBe('Jugend · Saison 2026/27');
		expect(getEyebrow(course, 'Turnen', context)).toBe('Turnen');
	});
});

describe(getFacts, () => {
	it('answers who, when, where and links the fixtures', () => {
		expect(getFacts(youthTeam, context)).toStrictEqual([
			{ entries: [{ value: '2016 und 2017' }], label: 'Jahrgänge' },
			{
				entries: [{ notes: [], value: 'Dienstag, 17:00–\u206018:30\u00A0Uhr' }],
				label: 'Training',
			},
			{
				entries: [
					{
						link: { href: 'https://example.org/karte', isExternal: true, label: 'Karte' },
						notes: ['Musterstraße 1, 56564 Neuwied'],
						value: 'Sportplatz',
					},
				],
				label: 'Ort',
			},
			{
				entries: [
					{
						link: {
							href: 'https://www.fussball.de/e-jugend',
							isExternal: true,
							label: 'Spielplan',
						},
					},
				],
				label: 'Spielbetrieb',
			},
		]);
	});

	it('names the place of each training only when there are several', () => {
		const hall = { ...venue, id: 'halle', title: 'Halle' };
		const winter = {
			...training,
			note: { _type: 'localeString', de: 'nur im Winter' },
			venue: hall,
			weekday: 'friday',
		} as const;
		const facts = getFacts({ ...youthTeam, trainingTimes: [training, winter] }, context);

		expect(facts.find(({ label }) => label === 'Training')?.entries).toMatchObject([
			{ notes: ['Sportplatz'] },
			{ notes: ['Halle', 'nur im Winter'], value: 'Freitag, 17:00–\u206018:30\u00A0Uhr' },
		]);
		expect(facts.find(({ label }) => label === 'Ort')?.entries).toHaveLength(2);
	});

	it('lists a venue once', () => {
		const trainingTimes = [training, { ...training, weekday: 'friday' as const }];
		const facts = getFacts({ ...youthTeam, trainingTimes }, context);

		expect(facts.find(({ label }) => label === 'Ort')?.entries).toHaveLength(1);
	});

	it('leaves out what is missing and the fixtures of a course', () => {
		const facts = getFacts({ ...course, maxAge: null, minAge: null, trainingTimes: null }, context);

		expect(facts).toStrictEqual([]);
	});

	it('names the partner clubs with and without a website', () => {
		const partnerClubs = [
			{ _key: 'a', name: 'Verein A', url: 'https://example.org' },
			{ _key: 'b', name: 'Verein B', url: null },
		];

		expect(getFacts({ ...youthTeam, partnerClubs }, context).at(-1)).toStrictEqual({
			entries: [
				{ link: { href: 'https://example.org', isExternal: true, label: 'Verein A' } },
				{ value: 'Verein B' },
			],
			label: 'Spielgemeinschaft',
		});
	});
});
