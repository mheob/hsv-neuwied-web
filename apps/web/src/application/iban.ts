const ibanPattern = /^[A-Z]{2}\d{2}[A-Z\d]{11,30}$/u;
const germanLength = 22;
const checkDivisor = 97n;
const checkRemainder = 1n;
const letterBase = 36;

/** Direct debits work in these countries. Refusing an account because of its country is not allowed. */
const sepaCountries = new Set(
	(
		'AD AL AT BE BG CH CY CZ DE DK EE ES FI FR GB GI GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL ' +
		'NO PL PT RO RS SE SI SK SM VA'
	).split(' '),
);

/**
 * Brings an IBAN into the form without spaces.
 *
 * @param value - What somebody typed.
 * @returns The IBAN in capital letters.
 */
export function normalizeIban(value: string): string {
	return value.replaceAll(/[\s-]/gu, '').toUpperCase();
}

/**
 * Writes an IBAN in groups of four, as it is printed on a bank card.
 *
 * @param iban - The IBAN, with or without spaces.
 * @returns The IBAN with a space after every fourth character.
 */
export function formatIban(iban: string): string {
	return normalizeIban(iban).replaceAll(/.{4}(?=.)/gu, '$& ');
}

/**
 * Checks the country, the length and the check digits of an IBAN, so a typing error is noticed.
 *
 * @param iban - The IBAN without spaces.
 * @returns Whether the IBAN is valid.
 */
export function isIban(iban: string): boolean {
	const country = iban.slice(0, 2);
	if (!ibanPattern.test(iban) || !sepaCountries.has(country)) {
		return false;
	}
	if (country === 'DE' && iban.length !== germanLength) {
		return false;
	}

	const digits = Array.from(iban.slice(4) + iban.slice(0, 4), (character) =>
		Number.parseInt(character, letterBase),
	).join('');
	return BigInt(digits) % checkDivisor === checkRemainder;
}
