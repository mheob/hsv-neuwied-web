/* Finds the bank of a German account. The list is part of the website, so no IBAN leaves the browser. */
import { isIban, normalizeIban } from './iban.ts';

/** The names of the banks by bank code. */
export type BankNames = Readonly<Record<string, string>>;

const codeStart = 4;
const codeEnd = 12;
const linePattern =
	/^(?<code>\d{8})1(?<name>.{58}).{5}.{35}.{27}.{5}.{11}.{2}.{6}(?<change>[ADMU])/u;

/**
 * Reads the file with the bank codes of the Bundesbank (TXT, fixed columns).
 *
 * @param text - The content of the file.
 * @returns The names of the banks that take part in payments, by bank code.
 */
export function parseBankCodes(text: string): BankNames {
	const banks: Record<string, string> = {};
	for (const line of text.split(/\r?\n/u)) {
		const { change, code, name } = linePattern.exec(line)?.groups ?? {};
		if (code !== undefined && name !== undefined && change !== 'D') {
			banks[code] = name.trim();
		}
	}

	return banks;
}

/**
 * Finds the bank of an account.
 *
 * @param iban - The IBAN as somebody typed it.
 * @returns The name, or `undefined` for a wrong IBAN, an account abroad or an unknown bank code.
 */
export async function findBank(iban: string): Promise<string | undefined> {
	const normalized = normalizeIban(iban);
	if (!normalized.startsWith('DE') || !isIban(normalized)) {
		return undefined;
	}
	const { default: list } = await import('#/assets/application/banks.json');
	const banks: BankNames = list;

	return banks[normalized.slice(codeStart, codeEnd)];
}
