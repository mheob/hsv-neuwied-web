import { describe, expect, it } from 'vite-plus/test';

import { countries, countryKeywords, homeCountry } from './countries.ts';
import { isPrintable } from './letters.ts';

describe('the countries of the football association', () => {
	it('are complete, unique and fit into the PDF', () => {
		expect(countries).toHaveLength(200);
		expect(new Set(countries).size).toBe(countries.length);
		expect(countries).toContain(homeCountry);
		expect(countries.filter((name) => !isPrintable(name))).toStrictEqual([]);
	});

	it('only get other names if they exist', () => {
		expect(Object.keys(countryKeywords).filter((name) => !countries.includes(name))).toStrictEqual(
			[],
		);
	});
});
