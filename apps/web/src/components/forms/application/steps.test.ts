import { describe, expect, it } from 'vite-plus/test';

import { adultEntries, childEntries, sampleToday } from '#/application/application.samples.ts';
import { type Entries, getQuestions } from '#/application/entries.ts';

import { allSteps, getSkippedSteps, getSteps } from './steps.ts';

function getSkipped(entries: Entries): string[] {
	return getSkippedSteps(entries, getQuestions(entries, sampleToday));
}

describe(getSteps, () => {
	it('asks a child that changes the club everything', () => {
		expect(getSteps(getQuestions(childEntries, sampleToday))).toStrictEqual(allSteps);
	});
});

describe(getSkippedSteps, () => {
	it('rules nothing out before the questions are answered', () => {
		expect(getSkipped({})).toStrictEqual([]);
		expect(getSkipped({ department: 'football', status: 'active' })).toStrictEqual([]);
	});

	it.each([
		['an adult in another department', adultEntries, ['guardians', 'pass', 'transfer']],
		['a first player pass', { ...childEntries, passKind: 'first' }, ['transfer']],
		['no player pass', { ...childEntries, wantsPass: 'no' }, ['transfer']],
		['a voucher', { ...childEntries, discountVoucher: 'on' }, ['account']],
	])('rules out what is not needed for %s', (_, entries, expected) => {
		expect(getSkipped(entries)).toStrictEqual(expected);
	});
});
