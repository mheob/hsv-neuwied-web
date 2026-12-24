import { describe, expect, it } from 'vite-plus/test';

import { isIban, normalizeIban } from './iban.ts';

describe(isIban, () => {
	it.each(['DE89370400440532013000', 'FR1420041010050500013M02606', 'NL91ABNA0417164300'])(
		'accepts %s',
		(iban) => {
			expect(isIban(iban)).toBe(true);
		},
	);

	it.each([
		['a wrong digit', 'DE89370400440532013001'],
		['a missing digit', 'DE8937040044053201300'],
		['an account outside of SEPA', 'TR330006100519786457841326'],
		['no IBAN', '532013000'],
	])('refuses %s', (_, iban) => {
		expect(isIban(iban)).toBe(false);
	});
});

describe(normalizeIban, () => {
	it('removes spaces and small letters', () => {
		expect(normalizeIban('de89 3704 0044 0532 0130 00')).toBe('DE89370400440532013000');
	});
});
