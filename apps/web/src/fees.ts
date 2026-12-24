/* The fees of the club: how an amount is written, and what a household pays. The amounts come from Sanity,
   the rules from the fee regulations (`Beitragsordnung`, § 2 and § 3). This file also runs in the browser. */
import type { MembershipPageQueryResult } from '#/sanity/types.generated.ts';

type Fee = NonNullable<NonNullable<MembershipPageQueryResult>['fees']>[number];

/** What the calculator needs an amount for. The values are set in the Studio. */
export type FeeKind = NonNullable<Fee['kind']>;

/** The fees that are paid every year, in the order in which a result lists them. */
export const yearlyKinds = [
	'activeAdult',
	'activeYouth',
	'passive',
	'familyActive',
	'familyPassive',
	'familyChild',
] as const satisfies readonly FeeKind[];

export type FeePrices = Readonly<Record<FeeKind, number>>;

/** How many members a household has of each group. */
export interface Household {
	/** From 19 years. */
	activeAdults: number;
	/** Under 19 years. */
	activeYouths: number;
	/** How many of the active members join the football department. */
	newFootballers: number;
	/** From 19 years. */
	passiveAdults: number;
	/** Under 16 years. */
	passiveChildren: number;
	/** 16 to 18 years. */
	passiveYouths: number;
}

/** The maximum limits a sum, nobody pays it as a fee of their own. */
export type FeeCounts = Readonly<Record<Exclude<FeeKind, 'familyMaximum'>, number>>;

export interface FeeResult {
	/** Paid once, on top of the yearly fee. */
	admission: number;
	/** How many members pay which fee. */
	counts: FeeCounts;
	/** What the maximum takes off the fees of a family, 0 below it. */
	reduction: number;
	/** What the family membership saves in a year, 0 without one. */
	saving: number;
	yearly: number;
}

/** A family membership is for one or two adults with their children. */
const maxFamilyAdults = 2;

const noFees: FeeCounts = {
	activeAdult: 0,
	activeYouth: 0,
	familyActive: 0,
	familyChild: 0,
	familyPassive: 0,
	footballAdmission: 0,
	passive: 0,
};

function getYearly(counts: FeeCounts, prices: FeePrices): number {
	return (
		counts.activeAdult * prices.activeAdult +
		counts.activeYouth * prices.activeYouth +
		counts.passive * prices.passive +
		counts.familyActive * prices.familyActive +
		counts.familyPassive * prices.familyPassive +
		counts.familyChild * prices.familyChild
	);
}

/** How far the fees of the family members are above the maximum. Adults outside the family do not count. */
function getReduction(counts: FeeCounts, prices: FeePrices): number {
	const family =
		counts.familyActive * prices.familyActive +
		counts.familyPassive * prices.familyPassive +
		counts.familyChild * prices.familyChild;

	return Math.max(family - prices.familyMaximum, 0);
}

function countSingleFees(household: Household): FeeCounts {
	return {
		...noFees,
		activeAdult: household.activeAdults,
		activeYouth: household.activeYouths,
		passive: household.passiveAdults + household.passiveYouths + household.passiveChildren,
	};
}

/** Every permitted family membership. With more than two adults the others pay the single fee. */
function countFamilyFees(household: Household): FeeCounts[] {
	const { activeAdults, activeYouths, passiveAdults, passiveChildren, passiveYouths } = household;
	const familyAdults = Math.min(activeAdults + passiveAdults, maxFamilyAdults);

	if (familyAdults === 0 || activeYouths + passiveChildren + passiveYouths === 0) {
		return [];
	}

	return Array.from({ length: familyAdults + 1 }, (_, active) => ({
		active,
		passive: familyAdults - active,
	}))
		.filter(({ active, passive }) => active <= activeAdults && passive <= passiveAdults)
		.map(({ active, passive }) => ({
			...noFees,
			activeAdult: activeAdults - active,
			familyActive: active + activeYouths,
			familyChild: passiveChildren,
			familyPassive: passive + passiveYouths,
			passive: passiveAdults - passive,
		}));
}

/**
 * Calculates what a household pays. Of the permitted options it takes the cheapest.
 *
 * @param household - How many members there are of each group.
 * @param prices - The amounts from Sanity.
 * @returns The yearly fee, the admission fee and the fees they consist of.
 */
export function calculateFees(household: Household, prices: FeePrices): FeeResult {
	const single = countSingleFees(household);
	const singleYearly = getYearly(single, prices);
	let counts = single;
	let reduction = 0;
	let yearly = singleYearly;

	for (const family of countFamilyFees(household)) {
		const familyReduction = getReduction(family, prices);
		const familyYearly = getYearly(family, prices) - familyReduction;

		if (familyYearly < yearly) {
			counts = family;
			reduction = familyReduction;
			yearly = familyYearly;
		}
	}

	const footballAdmission = Math.min(
		household.newFootballers,
		household.activeAdults + household.activeYouths,
	);

	return {
		admission: footballAdmission * prices.footballAdmission,
		counts: { ...counts, footballAdmission },
		reduction,
		saving: singleYearly - yearly,
		yearly,
	};
}

/**
 * Collects the amounts for the calculator.
 *
 * @param fees - The list of fees from Sanity.
 * @returns The amount of each kind, or nothing while one is missing.
 */
export function getFeePrices(fees: readonly Fee[] | null): FeePrices | undefined {
	const prices: Partial<Record<FeeKind, number>> = {};

	for (const { kind, price } of fees ?? []) {
		if (kind !== null && price !== null) {
			prices[kind] = price;
		}
	}

	const {
		activeAdult,
		activeYouth,
		familyActive,
		familyChild,
		familyMaximum,
		familyPassive,
		footballAdmission,
		passive,
	} = prices;

	return activeAdult === undefined ||
		activeYouth === undefined ||
		familyActive === undefined ||
		familyChild === undefined ||
		familyMaximum === undefined ||
		familyPassive === undefined ||
		footballAdmission === undefined ||
		passive === undefined
		? undefined
		: {
				activeAdult,
				activeYouth,
				familyActive,
				familyChild,
				familyMaximum,
				familyPassive,
				footballAdmission,
				passive,
			};
}

/**
 * Writes an amount in euros.
 *
 * @param price - The amount.
 * @param locale - The locale of the page.
 * @returns The amount, e.g. `108,00 €`.
 */
export function formatPrice(price: number, locale: string): string {
	return new Intl.NumberFormat(locale, { currency: 'EUR', style: 'currency' }).format(price);
}
