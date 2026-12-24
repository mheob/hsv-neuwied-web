/* Checks the entries of the application form. It runs without a browser, so a server can use it too. */
import { associations } from './associations.ts';
import { countries } from './countries.ts';
import { entryNow, getEntryMonths, isDate } from './dates.ts';
import {
	answers,
	departments,
	deregistrationDates,
	type Entries,
	type FieldName,
	genders,
	getFilledRelatives,
	getQuestions,
	membershipKinds,
	passKinds,
	type Questions,
	relativeNumbers,
	statuses,
} from './entries.ts';
import { isIban, normalizeIban } from './iban.ts';
import { isPrintable } from './letters.ts';

/** What is wrong with a field, a key of `application.errors` in `i18n/de.ts`. */
export type EntryError =
	| 'birthDate'
	| 'choice'
	| 'date'
	| 'email'
	| 'guardian'
	| 'iban'
	| 'length'
	| 'letters'
	| 'passPhoto'
	| 'postalCode'
	| 'required';

export type EntryErrors = Partial<Record<FieldName, EntryError>>;

type Check = (value: string) => EntryError | undefined;
type FieldCheck = readonly [FieldName, Check];

const emailPattern = /^[^\s@,;<>]+@(?:[^\s@,;<>.]+\.)+[^\s@,;<>.]+$/u;
const postalCodePattern = /^\d{5}$/u;

/** The longest text of a field. Longer ones would not be readable on paper. */
export const maxLength = 80;

function checkText(value: string): EntryError | undefined {
	if (value.length > maxLength) {
		return 'length';
	}
	return isPrintable(value) ? undefined : 'letters';
}

function checkPostalCode(value: string): EntryError | undefined {
	return postalCodePattern.test(value) ? undefined : 'postalCode';
}

function checkOption(options: readonly string[]): Check {
	return (value) => (options.includes(value) ? undefined : 'choice');
}

function checkPastDate(error: EntryError, today: string): Check {
	return (value) => (isDate(value) && value <= today ? undefined : error);
}

function getMemberChecks(today: string): FieldCheck[] {
	return [
		['birthDate', checkPastDate('birthDate', today)],
		['city', checkText],
		['department', checkOption(departments)],
		['email', (value) => (emailPattern.test(value) ? checkText(value) : 'email')],
		['entryMonth', checkOption([entryNow, ...getEntryMonths(today)])],
		['firstName', checkText],
		['gender', checkOption(genders)],
		['kind', checkOption(membershipKinds)],
		['lastName', checkText],
		['postalCode', checkPostalCode],
		['status', checkOption(statuses)],
		['street', checkText],
	];
}

function getPassChecks(
	entries: Entries,
	{ asksDeregistrationDate, asksPass, asksPassDetails, asksTransfer, needsBirthPlace }: Questions,
): FieldCheck[] {
	const pass: FieldCheck[] = [['wantsPass', checkOption(answers)]];
	const details: FieldCheck[] = [
		...(needsBirthPlace ? ([['birthPlace', checkText]] as const) : []),
		['nationality', checkOption(countries)],
		['passKind', checkOption(passKinds)],
	];
	// There is no player pass without a photo: the club takes it or the member hands it in.
	const photo: FieldCheck[] =
		entries.passPhotoOwn === undefined ? [['passPhotoByClub', () => {}]] : [];
	const transfer: FieldCheck[] = [
		['deregisters', checkOption(answers)],
		['formerAssociation', checkOption(associations)],
		['formerClub', checkText],
	];
	const date: FieldCheck[] = [['deregistersFrom', checkOption(deregistrationDates)]];

	return [
		...(asksPass ? pass : []),
		...(asksPassDetails ? [...details, ...photo] : []),
		...(asksTransfer ? transfer : []),
		...(asksDeregistrationDate ? date : []),
	];
}

// A family needs one further person at least. An empty row next to a filled one does not count.
function getRelativeChecks(entries: Entries, today: string): FieldCheck[] {
	const filled = getFilledRelatives(entries);
	const shown = relativeNumbers.find((number) => entries[`relative${number}Name`] !== undefined);

	return (filled.length > 0 ? filled : [shown ?? 1]).flatMap((number): FieldCheck[] => [
		[`relative${number}Name`, checkText],
		[`relative${number}BirthDate`, checkPastDate('birthDate', today)],
		[`relative${number}Department`, checkOption(departments)],
		[`relative${number}Status`, checkOption(statuses)],
	]);
}

function getAccountChecks({ asksHolderAddress }: Questions): FieldCheck[] {
	const account: FieldCheck[] = [
		['bank', checkText],
		['holder', checkText],
		['iban', (value) => (isIban(normalizeIban(value)) ? undefined : 'iban')],
	];
	const address: FieldCheck[] = [
		['holderCity', checkText],
		['holderPostalCode', checkPostalCode],
		['holderStreet', checkText],
	];

	return asksHolderAddress ? [...account, ...address] : account;
}

function getRequiredChecks(entries: Entries, today: string): FieldCheck[] {
	const questions = getQuestions(entries, today);
	const guardian: FieldCheck[] = [
		['guardian1Name', checkText],
		['isGuardian', () => {}],
	];

	return [
		...getMemberChecks(today),
		...(questions.isMinor ? guardian : []),
		...(questions.asksRelatives ? getRelativeChecks(entries, today) : []),
		...getPassChecks(entries, questions),
		...(questions.asksAccount ? getAccountChecks(questions) : []),
	];
}

function getOptionalChecks(today: string): FieldCheck[] {
	return [
		['birthPlace', checkText],
		['formerResidence', checkText],
		['guardian2Name', checkText],
		['lastMatch', checkPastDate('date', today)],
		['phone', checkText],
		['suspension', checkText],
	];
}

/** The message for an empty field, where „fill in this field“ would not help. */
const emptyErrors: EntryErrors = {
	birthDate: 'birthDate',
	department: 'choice',
	deregisters: 'choice',
	deregistersFrom: 'choice',
	email: 'email',
	entryMonth: 'choice',
	gender: 'choice',
	holderPostalCode: 'postalCode',
	iban: 'iban',
	isGuardian: 'guardian',
	kind: 'choice',
	nationality: 'choice',
	passKind: 'choice',
	passPhotoByClub: 'passPhoto',
	postalCode: 'postalCode',
	status: 'choice',
	...Object.fromEntries(
		relativeNumbers.flatMap((number) => [
			[`relative${number}BirthDate`, 'birthDate'],
			[`relative${number}Department`, 'choice'],
			[`relative${number}Status`, 'choice'],
		]),
	),
	wantsPass: 'choice',
};

/**
 * Checks all entries that the form asks for.
 *
 * @param entries - The entries.
 * @param today - The current day.
 * @returns What is wrong, by field. Empty when the application is complete.
 */
export function checkEntries(entries: Entries, today: string): EntryErrors {
	const errors: EntryErrors = {};
	for (const [name, check] of getOptionalChecks(today)) {
		const value = entries[name] ?? '';
		const error = value === '' ? undefined : check(value);
		if (error !== undefined) {
			errors[name] = error;
		}
	}
	for (const [name, check] of getRequiredChecks(entries, today)) {
		const value = entries[name] ?? '';
		const error = value === '' ? (emptyErrors[name] ?? 'required') : check(value);
		if (error !== undefined) {
			errors[name] = error;
		}
	}

	return errors;
}
