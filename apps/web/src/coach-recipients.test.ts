import { describe, expect, it } from 'vite-plus/test';

import { coaches } from './coach-recipients.samples.ts';
import { getCoachOptions } from './coach-recipients.ts';

describe(getCoachOptions, () => {
	it('offers every team and group with an address, but does not name the address', () => {
		const options = getCoachOptions(coaches, 'de', new Date('2027-01-15T12:00:00Z'));

		expect(options).toStrictEqual([
			{
				department: 'football',
				id: 'coach-e',
				label: 'E-Jugend',
				years: { oldest: 2016, teamYoungest: 2017, youngest: 2017 },
			},
			{
				department: 'dance',
				id: 'coach-tanz',
				label: 'Danceaerobic',
				years: { oldest: null, youngest: 2011 },
			},
		]);
	});
});
