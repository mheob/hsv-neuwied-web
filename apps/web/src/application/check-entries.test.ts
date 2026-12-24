import { describe, expect, it } from 'vite-plus/test';

import { adultEntries, childEntries, sampleToday, without } from './application.samples.ts';
import { checkEntries, type EntryErrors } from './check-entries.ts';
import { type Entries, getQuestions, readEntries } from './entries.ts';

function check(entries: Entries): EntryErrors {
	return checkEntries(entries, sampleToday);
}

describe(checkEntries, () => {
	it('accepts complete applications', () => {
		expect(check(adultEntries)).toStrictEqual({});
		expect(check(childEntries)).toStrictEqual({});
	});

	it('names every missing entry', () => {
		expect(check({ holderHasSameAddress: 'on' })).toStrictEqual({
			bank: 'required',
			birthDate: 'birthDate',
			city: 'required',
			department: 'choice',
			email: 'email',
			entryMonth: 'choice',
			firstName: 'required',
			gender: 'choice',
			holder: 'required',
			iban: 'iban',
			kind: 'choice',
			lastName: 'required',
			postalCode: 'postalCode',
			status: 'choice',
			street: 'required',
		});
	});

	it('needs a legal guardian for anyone under 18', () => {
		const rest = without(childEntries, 'guardian1Name', 'isGuardian');

		expect(check(rest)).toStrictEqual({ guardian1Name: 'required', isGuardian: 'guardian' });
	});

	it('needs one of the two ways to get the photo for the player pass', () => {
		const rest = without(childEntries, 'passPhotoOwn');

		expect(check(rest)).toStrictEqual({ passPhotoByClub: 'passPhoto' });
		expect(check({ ...rest, passPhotoByClub: 'on' })).toStrictEqual({});
	});

	it('never asks for a consent to publish something', () => {
		const rest = without(childEntries, 'consentChildName', 'consentPortraits', 'passNamePublic');

		expect(check(rest)).toStrictEqual({});
	});

	it('refuses letters the PDF cannot show, texts that are too long and dates in the future', () => {
		expect(
			check({
				...childEntries,
				birthPlace: 'x'.repeat(81),
				firstName: 'Олена',
				lastMatch: '2027-01-16',
			}),
		).toStrictEqual({ birthPlace: 'length', firstName: 'letters', lastMatch: 'date' });
	});

	it('asks for the first relative and for the rest of a row that was started', () => {
		const family = { ...adultEntries, kind: 'family' };

		expect(Object.keys(check(family))).toStrictEqual([
			'relative1Name',
			'relative1BirthDate',
			'relative1Department',
			'relative1Status',
		]);
		expect(check({ ...childEntries, relative3Name: 'Mustermann, Tom' })).toStrictEqual({
			relative3BirthDate: 'birthDate',
			relative3Department: 'choice',
			relative3Status: 'choice',
		});
	});

	it('needs the place of birth only for players from abroad', () => {
		const rest = without(childEntries, 'birthPlace');

		expect(check(rest)).toStrictEqual({});
		expect(check({ ...rest, nationality: 'Türkei' })).toStrictEqual({ birthPlace: 'required' });
		expect(check({ ...rest, nationality: 'Atlantis' })).toStrictEqual({
			birthPlace: 'required',
			nationality: 'choice',
		});
	});

	it('does not ask for a person of the family that was removed', () => {
		const rest = without(
			childEntries,
			'relative1BirthDate',
			'relative1Department',
			'relative1Name',
			'relative1Status',
		);

		expect(check(rest)).toStrictEqual({});
	});

	it('accepts an entry as soon as possible and no department outside the list', () => {
		expect(check({ ...adultEntries, department: 'none', entryMonth: 'now' })).toStrictEqual({
			department: 'choice',
		});
	});

	it('needs no account when a voucher pays the fee', () => {
		const entries = without(adultEntries, 'bank', 'holder', 'holderHasSameAddress', 'iban');

		expect(check({ ...entries, discountVoucher: 'on' })).toStrictEqual({});
	});

	it('asks for the address of the holder if it differs', () => {
		const rest = without(adultEntries, 'holderHasSameAddress');

		expect(check(rest)).toStrictEqual({
			holderCity: 'required',
			holderPostalCode: 'postalCode',
			holderStreet: 'required',
		});
	});
});

describe(getQuestions, () => {
	it('asks for the player pass only in football and only active members', () => {
		const passive = getQuestions({ ...childEntries, status: 'passive' }, sampleToday);
		const dance = getQuestions({ ...childEntries, department: 'dance' }, sampleToday);

		expect(getQuestions(childEntries, sampleToday).asksDeregistrationDate).toBe(true);
		expect([passive.asksPass, passive.asksTransfer, dance.asksPassDetails]).toStrictEqual([
			false,
			false,
			false,
		]);
	});
});

describe(readEntries, () => {
	it('tidies up spaces and leaves out unknown fields', () => {
		const data = new FormData();
		data.set('firstName', '  Erika \n Maria ');
		data.set('other', 'x');

		expect(readEntries(data)).toStrictEqual({ firstName: 'Erika Maria' });
	});
});
