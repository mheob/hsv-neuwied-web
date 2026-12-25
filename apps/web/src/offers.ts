import { type AgeRange, getAges, getBirthYears, getSeason } from '@hsv-web/shared';

import type { Fact, FactEntry, OfferCardContent } from '#/components/types.ts';
import type { Locale } from '#/i18n/config.ts';
import { fillText, useTranslations } from '#/i18n/utils.ts';
import { getOfferPath } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';
import { requireContent } from '#/sanity/require-content.ts';
import type { OffersQueryResult } from '#/sanity/types.generated.ts';

export type OffersPage = NonNullable<OffersQueryResult['page']>;
export type Department = OffersQueryResult['departments'][number];
export type Group = Department['groups'][number];

type LabelFields = NonNullable<OffersPage['labels']>;
type TrainingTime = NonNullable<Group['trainingTimes']>[number];
export type Venue = NonNullable<TrainingTime['venue']>;

export type OfferLabels = Record<keyof LabelFields, string>;

/** Where editors find the page in the Studio. */
export const offersPlace = '„Startseite und Hauptseiten“ → „Angebote“';

/** What the texts of an offer depend on. */
export interface OfferContext {
	/** The day the page is built. The season and the birth years depend on it. */
	date: Date;
	labels: OfferLabels;
	locale: Locale;
}

/**
 * Reads the texts that all profiles share.
 *
 * @param page - The offers page.
 * @param locale - The locale of the current page.
 * @returns The text for each label.
 * @throws {Error} When a label is missing.
 */
export function getOfferLabels(page: OffersPage, locale: Locale): OfferLabels {
	const place = `${offersPlace} → „Steckbriefe“ → „Beschriftungen“`;
	const labels = requireContent(page.labels, place);

	const get = (name: keyof LabelFields): string =>
		requireContent(localize(labels[name], locale), `${place} (${name})`);

	return {
		age: get('age'),
		allOffers: get('allOffers'),
		birthYears: get('birthYears'),
		contactButton: get('contactButton'),
		contacts: get('contacts'),
		facts: get('facts'),
		fixtures: get('fixtures'),
		fixturesLink: get('fixturesLink'),
		map: get('map'),
		partnerClubs: get('partnerClubs'),
		profileLink: get('profileLink'),
		questions: get('questions'),
		season: get('season'),
		training: get('training'),
		venue: get('venue'),
		venueGroups: get('venueGroups'),
		venues: get('venues'),
	};
}

/**
 * Returns the name of a department or group, which no page works without.
 *
 * @param offer - The department or group.
 * @param locale - The locale of the current page.
 * @returns The name.
 */
export function getOfferTitle(offer: Pick<Department, 'slug' | 'title'>, locale: Locale): string {
	return requireContent(localize(offer.title, locale), `„Name“ des Angebots „${offer.slug}“`);
}

function getAge({ maxAge, minAge }: Group, locale: Locale): string | undefined {
	const t = useTranslations(locale);

	if (minAge === null) {
		return maxAge === null ? undefined : fillText(t('offers.ageAtMost'), { max: maxAge });
	}
	if (maxAge === null) {
		return fillText(t('offers.ageAtLeast'), { min: minAge });
	}

	return fillText(t(minAge === maxAge ? 'offers.ageExactly' : 'offers.ageRange'), {
		max: maxAge,
		min: minAge,
	});
}

function getYears(group: Group, locale: Locale, date: Date): string | undefined {
	if (group.ageClass === null) {
		return undefined;
	}

	const t = useTranslations(locale);
	const { oldest, youngest } = getBirthYears(group.ageClass, getSeason(date).startYear);

	return youngest === null
		? fillText(t('offers.birthYearsOpen'), { oldest })
		: fillText(t('offers.birthYearsRange'), { oldest, youngest });
}

/**
 * Tells who an offer is for: the birth years of a youth team in the current season, otherwise the ages.
 *
 * @param group - The team or group.
 * @param context - The day, the labels and the locale.
 * @returns The label and the value, or `undefined` if the offer has no limits.
 */
export function getAudience(
	group: Group,
	{ date, labels, locale }: OfferContext,
): { label: string; value: string } | undefined {
	const isYouthTeam = group.kind === 'youthTeam';
	const value = isYouthTeam ? getYears(group, locale, date) : getAge(group, locale);

	return value === undefined
		? undefined
		: { label: isYouthTeam ? labels.birthYears : labels.age, value };
}

/** Senior teams start where the youth ends, unless the editor says otherwise. */
const minSeniorAge = 18;

/**
 * Tells which ages an offer is open to, for the offer finder.
 *
 * @param group - The team or group.
 * @returns The lowest and the highest age.
 */
export function getAgeRange({
	ageClass,
	kind,
	maxAge,
	minAge,
}: Pick<Group, 'ageClass' | 'kind' | 'maxAge' | 'minAge'>): AgeRange {
	if (kind === 'youthTeam' && ageClass !== null) {
		return getAges(ageClass);
	}

	return { max: maxAge, min: minAge ?? (kind === 'seniorTeam' ? minSeniorAge : null) };
}

/**
 * Collects the texts and the target for the card of a team or group.
 *
 * @param group - The team or group.
 * @param department - The name of its department.
 * @param context - The day, the labels and the locale.
 * @returns The props of the card without the photo.
 */
export function getOfferCard(
	group: Group,
	department: string,
	context: OfferContext,
): OfferCardContent {
	const { labels, locale } = context;
	const audience = getAudience(group, context);

	return {
		category: department,
		description:
			audience === undefined
				? (localize(group.teaser, locale) ?? '')
				: `${audience.label}: ${audience.value}`,
		href: getOfferPath(group.slug, locale),
		linkLabel: labels.profileLink,
		title: getOfferTitle(group, locale),
	};
}

/**
 * Builds the line above the name of a team or group.
 *
 * @param group - The team or group.
 * @param department - The name of its department.
 * @param context - The day, the labels and the locale.
 * @returns The department, for teams with the season.
 */
export function getEyebrow(
	group: Group,
	department: string,
	{ date, labels }: OfferContext,
): string {
	return group.kind === 'course'
		? department
		: `${department} · ${labels.season} ${getSeason(date).label}`;
}

function toNotes(notes: readonly (string | null | undefined)[]): string[] {
	return notes.filter((note): note is string => note !== null && note !== undefined && note !== '');
}

function getVenues(times: readonly TrainingTime[]): Venue[] {
	const venues = times.flatMap(({ venue }) => venue ?? []);

	return [...new Map(venues.map((venue) => [venue.id, venue])).values()];
}

function getTrainingEntries(
	times: readonly TrainingTime[],
	hasSeveralVenues: boolean,
	locale: Locale,
): FactEntry[] {
	const t = useTranslations(locale);

	return times.flatMap(({ endTime, note, startTime, venue, weekday }) => {
		if (weekday === null || startTime === null || endTime === null) {
			return [];
		}

		const time = fillText(t('offers.time'), { end: endTime, start: startTime });
		const place = hasSeveralVenues ? venue?.title : undefined;

		return {
			notes: toNotes([place, localize(note, locale)]),
			value: `${t(`weekdays.${weekday}`)}, ${time}`,
		};
	});
}

/**
 * Writes the address of a venue in one line.
 *
 * @param venue - The venue.
 * @returns Street, postal code and town, as far as they are known.
 */
export function getAddress({ city, postalCode, street }: Venue): string {
	return toNotes([street, toNotes([postalCode, city]).join(' ')]).join(', ');
}

function getVenueEntry(venue: Venue, labels: OfferLabels, locale: Locale): FactEntry {
	const { directions, mapUrl, title } = venue;

	return {
		link: mapUrl === null ? undefined : { href: mapUrl, isExternal: true, label: labels.map },
		notes: toNotes([getAddress(venue), localize(directions, locale)]),
		value: title ?? '',
	};
}

/**
 * Collects the key facts of a team or group. Facts without content are left out.
 *
 * @param group - The team or group.
 * @param context - The day, the labels and the locale.
 * @returns The facts in reading order.
 */
export function getFacts(group: Group, context: OfferContext): Fact[] {
	const { labels, locale } = context;
	const { fixturesUrl, kind, partnerClubs } = group;
	const audience = getAudience(group, context);
	const times = group.trainingTimes ?? [];
	const venues = getVenues(times);

	const facts: Fact[] = [
		{
			entries: audience === undefined ? [] : [{ value: audience.value }],
			label: audience?.label ?? '',
		},
		{ entries: getTrainingEntries(times, venues.length > 1, locale), label: labels.training },
		{ entries: venues.map((venue) => getVenueEntry(venue, labels, locale)), label: labels.venue },
		{
			// The Studio hides the field for a course but keeps what was entered before.
			entries:
				fixturesUrl === null || kind === 'course'
					? []
					: [{ link: { href: fixturesUrl, isExternal: true, label: labels.fixturesLink } }],
			label: labels.fixtures,
		},
		{
			entries: (partnerClubs ?? []).flatMap(({ name, url }) => {
				if (name === null) {
					return [];
				}
				return url === null
					? { value: name }
					: { link: { href: url, isExternal: true, label: name } };
			}),
			label: labels.partnerClubs,
		},
	];

	return facts.filter(({ entries }) => entries.length > 0);
}
