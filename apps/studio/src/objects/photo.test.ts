import { describe, expect, it } from 'vite-plus/test';

import {
	isConsentHidden,
	isHiddenWithoutImage,
	validateAlt,
	validateConsent,
	validatePeople,
} from './photo.ts';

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

describe('questions about a photo', () => {
	it('appear once an image is uploaded', () => {
		expect(isHiddenWithoutImage({ parent: undefined })).toBe(true);
		expect(isHiddenWithoutImage({ parent: {} })).toBe(true);
		expect(isHiddenWithoutImage({ parent: { asset: { _ref: 'image-1' } } })).toBe(false);
	});
});

describe('consent', () => {
	const asset = { _ref: 'image-1' };

	it('is asked for only if an uploaded photo shows people', () => {
		expect(isConsentHidden({ parent: { asset, people: 'children' } })).toBe(false);
		expect(isConsentHidden({ parent: { asset, people: 'none' } })).toBe(true);
		expect(isConsentHidden({ parent: { people: 'children' } })).toBe(true);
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
