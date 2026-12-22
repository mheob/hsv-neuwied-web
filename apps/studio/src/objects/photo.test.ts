import { describe, expect, it } from 'vite-plus/test';

import { validateAlt, validateConsent, validatePeople } from './photo.ts';

describe('photo description', () => {
	it('is required once an image is uploaded', () => {
		const parent = { asset: { _ref: 'image-1' } };

		expect(validateAlt(undefined, { parent })).toMatchObject({ path: ['de'] });
		expect(validateAlt({ de: 'Die E-Jugend beim Training' }, { parent })).toBe(true);
	});

	it.each([undefined, {}])('is optional for the empty photo %o', (parent) => {
		expect(validateAlt(undefined, { parent })).toBe(true);
	});
});

describe('people on a photo', () => {
	const asset = { _ref: 'image-1' };

	it('have to be named once an image is uploaded', () => {
		expect(validatePeople(undefined, { parent: { asset } })).toMatch(/wer zu sehen/u);
		expect(validatePeople('none', { parent: { asset } })).toBe(true);
		expect(validatePeople(undefined, { parent: {} })).toBe(true);
	});

	it.each(['adults', 'children'])('need a consent for %s', (people) => {
		const parent = { asset, people };

		expect(validateConsent(false, { parent })).toMatch(/Einwilligung/u);
		expect(validateConsent(true, { parent })).toBe(true);
	});

	it('need none if nobody is recognizable', () => {
		expect(validateConsent(undefined, { parent: { asset, people: 'none' } })).toBe(true);
	});
});
