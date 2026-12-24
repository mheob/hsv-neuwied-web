import { describe, expect, it } from 'vite-plus/test';

import { findBank, parseBankCodes } from './banks.ts';

function line(code: string, kind: '1' | '2', name: string, change: string): string {
	const place = '56564'.padEnd(5) + 'Neuwied'.padEnd(35);
	return `${code}${kind}${name.padEnd(58)}${place}${name.slice(0, 27).padEnd(27)}${' '.repeat(5)}MUSTDE51XXX00000001${change}000000000`;
}

describe(parseBankCodes, () => {
	it('keeps the main entry of every bank that still exists', () => {
		const text = [
			line('11111111', '1', 'Musterbank Köln', 'U'),
			line('11111111', '2', 'Musterbank Köln Filiale', 'U'),
			line('22222222', '1', 'Alte Bank', 'D'),
			line('33333333', '1', 'Neue Bank', 'A'),
			'',
		].join('\r\n');

		expect(parseBankCodes(text)).toStrictEqual({
			'11111111': 'Musterbank Köln',
			'33333333': 'Neue Bank',
		});
	});
});

describe(findBank, () => {
	it('names the bank of a German account', async () => {
		await expect(findBank('de89 3704 0044 0532 0130 00')).resolves.toBe('Commerzbank');
	});

	it.each([
		['a wrong IBAN', 'DE89370400440532013001'],
		['an account abroad', 'FR1420041010050500013M02606'],
	])('names no bank for %s', async (_, iban) => {
		await expect(findBank(iban)).resolves.toBeUndefined();
	});
});
