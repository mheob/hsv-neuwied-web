import { describe, expect, it } from 'vite-plus/test';

import { formatTraining } from './weekdays.ts';

describe('training line', () => {
	it('names the day and the time', () => {
		expect(formatTraining({ endTime: '19:00', startTime: '17:30', weekday: 'tuesday' })).toBe(
			'Dienstag, 17:30–19:00 Uhr',
		);
	});

	it('marks what is still missing', () => {
		expect(formatTraining({})).toBe('Kein Wochentag, ?–? Uhr');
	});
});
