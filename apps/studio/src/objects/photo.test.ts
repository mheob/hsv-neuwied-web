import { describe, expect, it } from 'vite-plus/test';

import { validateAlt } from './photo.ts';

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
