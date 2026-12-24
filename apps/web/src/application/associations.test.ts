import { describe, expect, it } from 'vite-plus/test';

import { associations, foreignAssociation, homeAssociation } from './associations.ts';
import { isPrintable } from './letters.ts';

describe('the associations of the former club', () => {
	it('has every regional association once and one entry for clubs abroad', () => {
		expect(associations).toHaveLength(22);
		expect(new Set(associations).size).toBe(associations.length);
		expect(associations).toContain(homeAssociation);
		expect(associations.at(-1)).toBe(foreignAssociation);
		expect(associations.filter((name) => !isPrintable(name))).toStrictEqual([]);
	});
});
