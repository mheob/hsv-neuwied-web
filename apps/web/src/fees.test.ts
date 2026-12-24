import { describe, expect, it } from 'vite-plus/test';

import {
	calculateFees,
	type FeePrices,
	type FeeResult,
	getFeePrices,
	type Household,
	yearlyKinds,
} from './fees.ts';

const prices: FeePrices = {
	activeAdult: 108,
	activeYouth: 120,
	familyActive: 102,
	familyChild: 0,
	familyMaximum: 408,
	familyPassive: 42,
	footballAdmission: 20,
	passive: 54,
};

function calculate(household: Partial<Household>, amounts: FeePrices = prices): FeeResult {
	return calculateFees(
		{
			activeAdults: 0,
			activeYouths: 0,
			newFootballers: 0,
			passiveAdults: 0,
			passiveChildren: 0,
			passiveYouths: 0,
			...household,
		},
		amounts,
	);
}

describe(calculateFees, () => {
	it.each<[string, Partial<Household>, number, number]>([
		['nobody', {}, 0, 0],
		['one active adult', { activeAdults: 1 }, 108, 0],
		['one active child alone', { activeYouths: 1 }, 120, 0],
		['a passive adult', { passiveAdults: 1 }, 54, 0],
		['a passive child alone pays the passive fee', { passiveChildren: 1 }, 54, 0],
		['two adults without a child are no family', { activeAdults: 2 }, 216, 0],
		['brothers and sisters without an adult are no family', { activeYouths: 2 }, 240, 0],
		['one adult with a child', { activeAdults: 1, activeYouths: 1 }, 204, 24],
		['a passive parent with an active child', { activeYouths: 1, passiveAdults: 1 }, 144, 30],
		['a passive child under 16 is free', { activeAdults: 1, passiveChildren: 2 }, 102, 114],
		['a passive youth from 16', { activeAdults: 1, passiveYouths: 1 }, 144, 18],
		[
			'two parents and three children',
			{ activeAdults: 1, activeYouths: 2, passiveAdults: 1, passiveChildren: 1 },
			348,
			108,
		],
	])('%s', (_, household, yearly, saving) => {
		expect(calculate(household)).toMatchObject({ saving, yearly });
	});

	it('takes only two adults into the family, those who save the most', () => {
		const { counts, yearly } = calculate({ activeAdults: 1, activeYouths: 1, passiveAdults: 2 });

		expect(counts).toMatchObject({ activeAdult: 1, familyActive: 1, familyPassive: 2, passive: 0 });
		expect(yearly).toBe(108 + 102 + 84);
	});

	it.each<[string, Partial<Household>, number, number]>([
		['exactly the maximum', { activeAdults: 2, activeYouths: 2 }, 408, 0],
		['five active members', { activeAdults: 2, activeYouths: 3 }, 408, 102],
		['a passive member above it', { activeAdults: 2, activeYouths: 2, passiveYouths: 1 }, 408, 42],
		['a third adult pays on top', { activeAdults: 3, activeYouths: 3 }, 516, 102],
	])('limits the fees of a family: %s', (_, household, yearly, reduction) => {
		expect(calculate(household)).toMatchObject({ reduction, yearly });
	});

	it('does not limit single fees', () => {
		expect(calculate({ activeAdults: 5 })).toMatchObject({ reduction: 0, yearly: 540 });
	});

	it('keeps the single fees when they are cheaper', () => {
		const result = calculate(
			{ activeAdults: 1, activeYouths: 1 },
			{ ...prices, familyActive: 200 },
		);

		expect(result).toMatchObject({ saving: 0, yearly: 228 });
	});

	it('adds the admission fee once for each new footballer', () => {
		expect(calculate({ activeAdults: 1, activeYouths: 2, newFootballers: 2 }).admission).toBe(40);
	});

	it('takes no admission fee for passive members', () => {
		expect(calculate({ newFootballers: 1, passiveAdults: 1 }).admission).toBe(0);
	});
});

describe(getFeePrices, () => {
	const fees = [...yearlyKinds, 'familyMaximum' as const, 'footballAdmission' as const].map(
		(kind) => ({
			_key: kind,
			interval: 'year' as const,
			kind,
			label: null,
			price: prices[kind],
		}),
	);

	it('collects the amount of each kind and ignores other fees', () => {
		const other = { _key: 'x', interval: null, kind: null, label: null, price: 5 };

		expect(getFeePrices([other, ...fees])).toStrictEqual(prices);
	});

	it('returns nothing while an amount is missing', () => {
		expect(getFeePrices(fees.slice(1))).toBeUndefined();
		expect(getFeePrices(null)).toBeUndefined();
	});
});
