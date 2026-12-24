/* What somebody typed into the application form, and which questions follow from it. */
import { homeCountry } from './countries.ts';
import { getAge, isDate } from './dates.ts';

export const genders = ['female', 'male', 'diverse'] as const;
export const departments = ['football', 'toddlers', 'dance'] as const;
export const statuses = ['active', 'passive'] as const;
export const membershipKinds = ['single', 'family'] as const;
export const passKinds = ['first', 'transfer'] as const;
export const answers = ['yes', 'no'] as const;
export const deregistrationDates = ['now', 'june', 'january'] as const;

export type Gender = (typeof genders)[number];
export type Department = (typeof departments)[number];
export type Status = (typeof statuses)[number];
export type DeregistrationDate = (typeof deregistrationDates)[number];

/** The rows for further members of the family on the paper form. */
export const relativeNumbers = [1, 2, 3] as const;

type RelativeNumber = (typeof relativeNumbers)[number];
type RelativeField = (typeof relativeFields)[number];

const relativeFields = ['BirthDate', 'Department', 'IsMember', 'Name', 'Status'] as const;

const singleFieldNames = [
	'bank',
	'birthDate',
	'birthPlace',
	'city',
	'consentAdvertising',
	'consentChildInFocus',
	'consentChildName',
	'consentPortraits',
	'department',
	'deregisters',
	'deregistersFrom',
	'discountStudent',
	'discountVoucher',
	'email',
	'entryMonth',
	'firstName',
	'formerAssociation',
	'formerClub',
	'formerResidence',
	'gender',
	'guardian1Name',
	'guardian2Name',
	'holder',
	'holderCity',
	'holderHasSameAddress',
	'holderPostalCode',
	'holderStreet',
	'iban',
	'isGuardian',
	'kind',
	'lastMatch',
	'lastName',
	'nationality',
	'passKind',
	'passNamePublic',
	'passPhotoByClub',
	'passPhotoOwn',
	'passPhotoPublic',
	'phone',
	'postalCode',
	'status',
	'street',
	'suspension',
	'wantsPass',
] as const;

export type FieldName =
	| (typeof singleFieldNames)[number]
	| `relative${RelativeNumber}${RelativeField}`;

/** The entries by the name of the field. A field that is not shown is missing. */
export type Entries = Readonly<Partial<Record<FieldName, string>>>;

const fieldNames: readonly FieldName[] = [
	...singleFieldNames,
	...relativeNumbers.flatMap((number) =>
		relativeFields.map((field) => `relative${number}${field}` as const),
	),
];

const adultAge = 18;
const ageOfPublicNames = 16;

/**
 * Collects the entries of a form without superfluous spaces.
 *
 * @param data - The data of the form.
 * @returns The entries.
 */
export function readEntries(data: FormData): Entries {
	const entries: Partial<Record<FieldName, string>> = {};
	for (const name of fieldNames) {
		const value = data.get(name);
		if (typeof value === 'string') {
			entries[name] = value.normalize('NFC').replaceAll(/\s+/gu, ' ').trim();
		}
	}
	return entries;
}

/** Which questions the form asks. */
export interface Questions {
	/** The account for the direct debit. A voucher pays the fee instead. */
	asksAccount: boolean;
	/** The date from which the former club lets the player go. */
	asksDeregistrationDate: boolean;
	asksDiscountStudent: boolean;
	/** The address of the holder of the account, if it differs. */
	asksHolderAddress: boolean;
	/** Whether the player needs a player pass. */
	asksPass: boolean;
	/** The details for the player pass. */
	asksPassDetails: boolean;
	asksRelatives: boolean;
	asksTransfer: boolean;
	isMinor: boolean;
	/** The name of a player from 16 on is public without a consent. */
	isUnder16: boolean;
	/** The place of birth is only needed for players from abroad. */
	needsBirthPlace: boolean;
}

/**
 * Finds out which questions follow from the entries so far. The form shows them and the check asks
 * for them.
 *
 * @param entries - The entries.
 * @param today - The current day.
 * @returns The questions.
 */
export function getQuestions(entries: Entries, today: string): Questions {
	const { birthDate = '' } = entries;
	const age = isDate(birthDate) && birthDate <= today ? getAge(birthDate, today) : undefined;
	const isMinor = age !== undefined && age < adultAge;
	const asksRelatives = entries.kind === 'family';
	const asksPass = entries.department === 'football' && entries.status === 'active';
	const asksPassDetails = asksPass && entries.wantsPass === 'yes';
	const asksTransfer = asksPassDetails && entries.passKind === 'transfer';

	return {
		asksAccount: entries.discountVoucher === undefined,
		asksDeregistrationDate: asksTransfer && entries.deregisters === 'yes',
		asksDiscountStudent: !isMinor || asksRelatives,
		asksHolderAddress: entries.holderHasSameAddress === undefined,
		asksPass,
		asksPassDetails,
		asksRelatives,
		asksTransfer,
		isMinor,
		isUnder16: age !== undefined && age < ageOfPublicNames,
		needsBirthPlace: (entries.nationality ?? homeCountry) !== homeCountry,
	};
}

/**
 * Finds the rows for the family that hold an entry.
 *
 * @param entries - The entries.
 * @returns The numbers of the rows.
 */
export function getFilledRelatives(entries: Entries): RelativeNumber[] {
	return relativeNumbers.filter((number) =>
		relativeFields.some((field) => (entries[`relative${number}${field}`] ?? '') !== ''),
	);
}

/**
 * Reads the choice of a field.
 *
 * @param options - The options of the field.
 * @param value - The entry.
 * @returns The option, or `undefined` without a valid choice.
 */
export function getChoice<T extends string>(
	options: readonly T[],
	value: string | undefined,
): T | undefined {
	return options.find((option) => option === value);
}
