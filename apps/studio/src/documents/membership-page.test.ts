import { describe, expect, it } from 'vite-plus/test';

import { validateFeeKinds } from './membership-page.ts';

describe(validateFeeKinds, () => {
	it('accepts each kind once and any number of fees without one', () => {
		expect(validateFeeKinds([{ kind: 'passive' }, { kind: 'activeAdult' }, {}, {}])).toBe(true);
		expect(validateFeeKinds(undefined)).toBe(true);
	});

	it('refuses a kind that appears twice', () => {
		expect(validateFeeKinds([{ kind: 'passive' }, { kind: 'passive' }])).toContain('nur einmal');
	});
});
