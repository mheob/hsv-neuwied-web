import type { Entries, FieldName } from './entries.ts';

/* Applications for the tests. All persons are invented, the IBAN is the usual example. */

export const sampleToday = '2027-01-15';

export const adultEntries: Entries = {
	bank: 'Commerzbank',
	birthDate: '1990-05-17',
	city: 'Neuwied',
	department: 'dance',
	email: 'erika@example.org',
	entryMonth: '2027-02',
	firstName: 'Erika',
	gender: 'female',
	holder: 'Mustermann, Erika',
	holderHasSameAddress: 'on',
	iban: 'DE89 3704 0044 0532 0130 00',
	kind: 'single',
	lastName: 'Mustermann',
	phone: '',
	postalCode: '56564',
	status: 'active',
	street: 'Musterstraße 1',
};

/** A child that changes the club, with every question the form can ask. */
export const childEntries: Entries = {
	...adultEntries,
	birthDate: '2016-03-09',
	birthPlace: 'Neuwied',
	consentChildName: 'on',
	consentPortraits: 'on',
	department: 'football',
	deregisters: 'yes',
	deregistersFrom: 'june',
	firstName: 'Łukasz Emre',
	formerAssociation: 'Rheinland',
	formerClub: 'SV Beispiel 1920',
	formerResidence: '56068 Koblenz',
	gender: 'male',
	guardian1Name: 'Şahin-Nguyễn, Zoë',
	guardian2Name: 'Mustermann, Max',
	holder: 'Şahin-Nguyễn, Zoë',
	isGuardian: 'on',
	kind: 'family',
	lastMatch: '2026-11-07',
	nationality: 'Deutschland',
	passKind: 'transfer',
	passNamePublic: 'on',
	passPhotoOwn: 'on',
	phone: '0151 00000000',
	relative1BirthDate: '1988-12-01',
	relative1Department: 'dance',
	relative1Name: 'Şahin-Nguyễn, Zoë',
	relative1Status: 'passive',
	relative2BirthDate: '2020-08-30',
	relative2Department: 'toddlers',
	relative2Name: 'Mustermann, Mia',
	relative2Status: 'active',
	suspension: '',
	wantsPass: 'yes',
};

/**
 * Leaves out some entries of a sample.
 *
 * @param entries - The sample.
 * @param names - The fields to leave out.
 * @returns The other entries.
 */
export function without(entries: Entries, ...names: FieldName[]): Entries {
	const left: readonly string[] = names;
	return Object.fromEntries(Object.entries(entries).filter(([name]) => !left.includes(name)));
}
