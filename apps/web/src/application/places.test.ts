import { describe, expect, it } from 'vite-plus/test';

import { findPlaces, parsePlaces } from './places.ts';

function line(postalCode: string, name: string, accuracy: string, region = '00'): string {
	return [
		'DE',
		postalCode,
		name,
		'Land',
		'LA',
		'',
		region,
		'Kreis',
		'07138',
		'50',
		'7',
		accuracy,
	].join('\t');
}

describe(parsePlaces, () => {
	it('keeps the places and leaves out their parts, companies and offices', () => {
		const text = [
			line('11111', 'Musterstadt Nord', '4'),
			line('11111', 'Musterstadt', '4'),
			line('22222', 'Zelldorf', '4'),
			line('22222', 'Adorf', ''),
			line('22222', 'Zelldorf', '4'),
			line('22222', 'Finanzamt', '', ''),
			line('33333', 'Beispiel GmbH', '', '071'),
			line('44444', 'Kleindorf', ''),
			'',
		].join('\n');

		expect(parsePlaces(text)).toStrictEqual({
			'11111': 'Musterstadt',
			'22222': 'Adorf|Zelldorf',
			'44444': 'Kleindorf',
		});
	});
});

describe(findPlaces, () => {
	it.each([
		['one place', '56564', ['Neuwied']],
		['several places', '56581', ['Ehlscheid', 'Kurtscheid', 'Melsbach']],
		['an incomplete postal code', '5656', []],
		['an unknown postal code', '00000', []],
	])('finds %s', async (_, postalCode, places) => {
		await expect(findPlaces(postalCode)).resolves.toStrictEqual(places);
	});
});
