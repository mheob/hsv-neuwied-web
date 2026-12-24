/* The venues of the club: every one with a training time, and who trains there. */
import type { Locale } from '#/i18n/config.ts';
import { useTranslations } from '#/i18n/utils.ts';
import { type Department, getAddress, getOfferTitle, type Group, type Venue } from '#/offers.ts';
import { getOfferPath } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';
import type { PhotoContent } from '#/sanity/photo.ts';
import { weekOrder } from '#/training-plan.ts';

export interface VenueGroup {
	/** The days on which the group trains at this venue, as a text. */
	days: string;
	href: string;
	id: string;
	title: string;
}

export interface VenueCard {
	address: string;
	directions: string | undefined;
	groups: VenueGroup[];
	id: string;
	mapUrl: string | null;
	photo: PhotoContent | null;
	title: string;
}

/** The complete training times of a group at a known venue. */
function getTimes(group: Group): { venue: Venue; weekday: string }[] {
	return (group.trainingTimes ?? []).flatMap(({ endTime, startTime, venue, weekday }) =>
		venue === null || weekday === null || startTime === null || endTime === null
			? []
			: { venue, weekday },
	);
}

function getDays(group: Group, venueId: string, locale: Locale): string {
	const t = useTranslations(locale);
	const used = new Set(
		getTimes(group).flatMap(({ venue, weekday }) => (venue.id === venueId ? weekday : [])),
	);
	const days = weekOrder.filter((day) => used.has(day));

	return days.map((day) => t(`weekdays.${day}`)).join(', ');
}

/**
 * Collects the venues with the groups that train there. Training times without a day, start or end
 * do not count, as in the training plan.
 *
 * @param departments - The departments with their groups.
 * @param locale - The locale of the current page.
 * @returns The venues in the order in which the groups use them.
 */
export function getVenueCards(departments: readonly Department[], locale: Locale): VenueCard[] {
	const groups = departments.flatMap((department) => department.groups);
	const venues = new Map(groups.flatMap(getTimes).map(({ venue }) => [venue.id, venue]));

	return [...venues.values()].map((venue) => ({
		address: getAddress(venue),
		directions: localize(venue.directions, locale),
		groups: groups
			.filter((group) => getTimes(group).some((time) => time.venue.id === venue.id))
			.map((group) => ({
				days: getDays(group, venue.id, locale),
				href: getOfferPath(group.slug, locale),
				id: group.id,
				title: getOfferTitle(group, locale),
			})),
		id: venue.id,
		mapUrl: venue.mapUrl,
		photo: venue.photo,
		title: venue.title ?? '',
	}));
}
