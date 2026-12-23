import { describe, expect, it } from 'vite-plus/test';

import { youthTeam } from './offers.samples.ts';
import type { Department, Group } from './offers.ts';
import { getTrainingPlan, getWeekday } from './training-plan.ts';

type TrainingTime = NonNullable<Group['trainingTimes']>[number];

function time(_key: string, weekday: TrainingTime['weekday'], startTime: string): TrainingTime {
	return { _key, endTime: '20:00', note: null, startTime, venue: null, weekday };
}

function department(id: string, title: string, times: TrainingTime[] | null): Department {
	return {
		contacts: null,
		groups: [{ ...youthTeam, id: `${id}-group`, slug: `${id}-group`, trainingTimes: times }],
		id,
		photo: null,
		slug: id,
		teaser: null,
		title: { _type: 'localeString', de: title },
	};
}

describe('the training plan', () => {
	const football = department('football', 'Fußball', [
		time('a', 'friday', '17:30'),
		time('b', 'monday', '17:30'),
	]);
	const gymnastics = department('gymnastics', 'Turnen', [time('c', 'monday', '9:00')]);

	it('lists every training time once, by weekday and start', () => {
		const { days } = getTrainingPlan([football, gymnastics], 'de');

		expect(days.map(({ label }) => label)).toStrictEqual(['Montag', 'Freitag']);
		expect(days.flatMap(({ entries }) => entries.map(({ id }) => id))).toStrictEqual([
			'gymnastics-group-c',
			'football-group-b',
			'football-group-a',
		]);
	});

	it('offers only departments with training as filter', () => {
		const chess = department('chess', 'Schach', null);

		expect(getTrainingPlan([football, chess], 'de').departments).toStrictEqual([
			{ id: 'football', title: 'Fußball' },
		]);
	});

	it('leaves out a time without a day, start or end', () => {
		const incomplete = department('football', 'Fußball', [
			{ ...time('a', 'monday', '17:00'), weekday: null },
			{ ...time('b', 'monday', '17:00'), endTime: null },
		]);

		expect(getTrainingPlan([incomplete], 'de')).toStrictEqual({ days: [], departments: [] });
	});

	it('takes today from the clock of Neuwied', () => {
		// Sunday, 23:30 UTC is already Monday in Germany.
		expect(getWeekday(new Date('2027-03-07T23:30:00Z'))).toBe('monday');
	});
});
