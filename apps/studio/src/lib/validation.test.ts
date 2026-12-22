import { describe, expect, it } from 'vite-plus/test';

import { requireGerman, validateClubEmail, validateTime, validateTimeRange } from './validation.ts';

describe('required translated field', () => {
	const validate = requireGerman('Fehlt.');
	const error = { message: 'Fehlt.', path: ['de'] };

	it.each([{ de: 'Fußball' }, { de: [{ _type: 'block' }] }])('accepts %o', (value) => {
		expect(validate(value)).toBe(true);
	});

	it.each([undefined, {}, { de: '  ' }, { de: [] }, { en: 'Football' }])('rejects %o', (value) => {
		expect(validate(value)).toStrictEqual(error);
	});
});

describe('club mail address', () => {
	it.each([undefined, 'verwaltung@hsv-neuwied.de', 'E-Jugend@HSV-Neuwied.de'])(
		'accepts %s',
		(value) => {
			expect(validateClubEmail(value)).toBe(true);
		},
	);

	it.each(['someone@example.com', 'a@hsv-neuwied.de.example.com', 'hsv-neuwied.de'])(
		'rejects %s',
		(value) => {
			expect(validateClubEmail(value)).toMatch(/Vereinsadresse/u);
		},
	);
});

describe('time of day', () => {
	it.each([undefined, '00:00', '17:30', '23:59'])('accepts %s', (value) => {
		expect(validateTime(value)).toBe(true);
	});

	it.each(['9:00', '24:00', '17.30', '17:60'])('rejects %s', (value) => {
		expect(validateTime(value)).toMatch(/HH:MM/u);
	});
});

describe('time range', () => {
	it('accepts an end after the start', () => {
		expect(validateTimeRange({ endTime: '19:00', startTime: '17:30' })).toBe(true);
	});

	it.each(['17:30', '17:00'])('rejects the end %s for a start at 17:30', (endTime) => {
		expect(validateTimeRange({ endTime, startTime: '17:30' })).toMatchObject({
			path: ['endTime'],
		});
	});

	it.each([undefined, {}, { startTime: '17:30' }, { endTime: '9:00', startTime: '17:30' }])(
		'leaves %o to the single fields',
		(value) => {
			expect(validateTimeRange(value)).toBe(true);
		},
	);
});
