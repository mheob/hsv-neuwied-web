import type { SanityDocument } from 'sanity';
import { describe, expect, it } from 'vite-plus/test';

import { validateAgeClass, validateMaxAge } from './group.ts';

function contextWith(fields: Record<string, unknown>): { document: Partial<SanityDocument> } {
	return { document: fields };
}

describe('age class', () => {
	it('requires the age class of a youth team', () => {
		const context = contextWith({ kind: 'youthTeam' });

		expect(validateAgeClass(undefined, context)).toMatch(/Altersklasse/u);
		expect(validateAgeClass('E', context)).toBe(true);
	});

	it.each(['seniorTeam', 'course'])('does not ask a %s for it', (kind) => {
		expect(validateAgeClass(undefined, contextWith({ kind }))).toBe(true);
	});
});

describe('upper age', () => {
	it('rejects an upper age below the lower one', () => {
		expect(validateMaxAge(3, contextWith({ minAge: 4 }))).toMatch(/Mindestalter/u);
	});

	it('accepts an open or matching range', () => {
		expect(validateMaxAge(undefined, contextWith({ minAge: 4 }))).toBe(true);
		expect(validateMaxAge(6, contextWith({}))).toBe(true);
		expect(validateMaxAge(4, contextWith({ minAge: 4 }))).toBe(true);
	});
});
