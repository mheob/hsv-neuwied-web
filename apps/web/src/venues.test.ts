import { describe, expect, it } from 'vite-plus/test';

import VenueList from '#/components/offers/venue-list.astro';
import { renderAstro } from '#/test/render-astro.ts';

import { course, department, youthTeam } from './offers.samples.ts';
import type { Group, Venue } from './offers.ts';
import { getVenueCards } from './venues.ts';

type TrainingTime = NonNullable<Group['trainingTimes']>[number];

const field: Venue = {
	city: 'Neuwied',
	directions: null,
	id: 'platz',
	mapUrl: 'https://example.org/karte',
	photo: null,
	postalCode: '56564',
	street: 'Musterstraße 1',
	title: 'Sportplatz',
};
const hall: Venue = {
	...field,
	directions: { _type: 'localeText', de: 'Eingang im Hof.' },
	id: 'halle',
	mapUrl: null,
	street: null,
	title: 'Turnhalle',
};

function time(weekday: TrainingTime['weekday'], venue: Venue | null): TrainingTime {
	return {
		_key: `${weekday}-${venue?.id}`,
		endTime: '18:00',
		note: null,
		startTime: '17:00',
		venue,
		weekday,
	};
}

const team = {
	...youthTeam,
	trainingTimes: [time('friday', field), time('monday', field), time('tuesday', hall)],
};
const gymnastics = { ...course, trainingTimes: [time('monday', hall), time('tuesday', null)] };
const cards = getVenueCards([{ ...department, groups: [team, gymnastics] }], 'de');

describe(getVenueCards, () => {
	it('lists each venue once with all of its groups', () => {
		expect(
			cards.map(({ groups, title }) => [title, groups.map((group) => group.title)]),
		).toStrictEqual([
			['Sportplatz', ['E-Jugend']],
			['Turnhalle', ['E-Jugend', 'Turnklötzchen']],
		]);
	});

	it('names only the days at this venue, in the order of the week', () => {
		expect(cards[0]?.groups[0]).toMatchObject({
			days: 'Montag, Freitag',
			href: '/angebote/e-jugend',
		});
		expect(cards[1]?.groups[0]?.days).toBe('Dienstag');
	});

	it('writes the address as far as it is known', () => {
		expect(cards.map(({ address }) => address)).toStrictEqual([
			'Musterstraße 1, 56564 Neuwied',
			'56564 Neuwied',
		]);
	});

	it('leaves out a venue without a complete training time', () => {
		const incomplete = { ...team, trainingTimes: [{ ...time('monday', field), endTime: null }] };

		expect(getVenueCards([{ ...department, groups: [incomplete] }], 'de')).toStrictEqual([]);
	});
});

describe('the list of venues', () => {
	it('links to the map and the profiles', async () => {
		const html = await renderAstro(VenueList, {
			groupsLabel: 'Gruppen',
			locale: 'de',
			mapLabel: 'Karte',
			venues: cards,
		});

		expect(html.match(/href="https:\/\/example\.org\/karte"/gu)).toHaveLength(1);
		expect(html.match(/href="\/angebote\/e-jugend"/gu)).toHaveLength(2);
		expect(html).toContain('Eingang im Hof.');
		expect(html).not.toContain('<img');
	});
});
