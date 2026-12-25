import { type AgeRange, getBirthYears, getCalendarYear, getSeason } from '@hsv-web/shared';

import { localize } from '#/sanity/localize.ts';
import { getPhotoAttributes, type PhotoAttributes } from '#/sanity/photo.ts';
import type { HomePageQueryResult } from '#/sanity/types.generated.ts';

import {
	type Department,
	getAgeRange,
	getOfferCard,
	getOfferTitle,
	type Group,
	type OfferContext,
} from './offers.ts';

type FinderContent = NonNullable<NonNullable<HomePageQueryResult>['offers']>;

/** An age to choose. */
export interface FinderAge {
	id: string;
	label: string;
}

/** The birth years an offer is open to. `null` stands for no limit. */
export interface OfferYears {
	oldest: number | null;
	/** Only for a youth team: the youngest of the two years that make up its age class. */
	teamYoungest?: number;
	youngest: number | null;
}

/** An offer with everything its card needs. */
export interface FinderOffer extends ReturnType<typeof getOfferCard> {
	/** The ids of the ages it fits. */
	ages: string[];
	id: string;
	photo?: PhotoAttributes | undefined;
	years: OfferYears;
}

export interface Finder {
	ages: FinderAge[];
	/** The age that is selected when the page opens. */
	initialAge: string;
	offers: FinderOffer[];
	/** The season of the youth teams, e.g. `2026/27`. */
	season: string;
	/** The birth years the field accepts. */
	yearLimits: { max: number; min: number };
}

/** Nobody has to scroll to a birth year, so this only catches typing errors. */
const highestAge = 100;

function overlaps(first: AgeRange, second: AgeRange): boolean {
	return (
		(first.min ?? 0) <= (second.max ?? Number.POSITIVE_INFINITY) &&
		(second.min ?? 0) <= (first.max ?? Number.POSITIVE_INFINITY)
	);
}

/**
 * Tells which birth years an offer is open to. A youth team goes by the season. For all others the age
 * counts: somebody fits who can have the right age at some time of the calendar year.
 *
 * @param group - The team or group.
 * @param date - The day the page is built.
 * @returns The birth years.
 */
export function getOfferYears(
	group: Pick<Group, 'ageClass' | 'kind' | 'maxAge' | 'minAge'>,
	date: Date,
): OfferYears {
	if (group.kind === 'youthTeam' && group.ageClass !== null) {
		const years = getBirthYears(group.ageClass, getSeason(date).startYear);

		return { ...years, teamYoungest: years.oldest + 1 };
	}

	const year = getCalendarYear(date);
	const { max, min } = getAgeRange(group);

	return {
		// Who has not had the birthday yet is one year younger than the years suggest.
		oldest: max === null ? null : year - max - 1,
		youngest: min === null ? null : year - min,
	};
}

/**
 * Finds the offers for a chosen age.
 *
 * @param offers - All offers of the finder.
 * @param age - The id of the age.
 * @returns The offers that fit, in their order.
 */
export function getOffersForAge(offers: readonly FinderOffer[], age: string): FinderOffer[] {
	return offers.filter((offer) => offer.ages.includes(age));
}

/**
 * Matches the offers with the ages the editors defined. An age without an offer is left out, so every
 * button leads to a result.
 *
 * @param ages - The ages from the home page.
 * @param departments - The departments with their teams and groups.
 * @param context - The day, the labels and the locale.
 * @returns The content of the finder, or `undefined` if there is nothing to find.
 */
export function getFinder(
	ages: FinderContent['ages'],
	departments: readonly Department[],
	context: OfferContext,
): Finder | undefined {
	const { date, locale } = context;
	const year = getCalendarYear(date);
	const choices = (ages ?? []).flatMap(({ _key, isPreselected, label, maxAge, minAge }) => {
		const text = localize(label, locale);
		return text === undefined
			? []
			: { id: _key, isPreselected, label: text, range: { max: maxAge, min: minAge } };
	});

	const offers = departments.flatMap((department) =>
		department.groups.map((group) => ({
			...getOfferCard(group, getOfferTitle(department, locale), context),
			ages: choices.filter(({ range }) => overlaps(range, getAgeRange(group))).map(({ id }) => id),
			id: group.id,
			photo: getPhotoAttributes(group.photo ?? department.photo, locale),
			years: getOfferYears(group, date),
		})),
	);

	const matching = choices.filter(({ id }) => getOffersForAge(offers, id).length > 0);
	const initial = matching.find(({ isPreselected }) => isPreselected === true) ?? matching[0];

	return initial === undefined
		? undefined
		: {
				ages: matching.map(({ id, label }) => ({ id, label })),
				initialAge: initial.id,
				offers,
				season: getSeason(date).label,
				yearLimits: { max: year, min: year - highestAge },
			};
}
