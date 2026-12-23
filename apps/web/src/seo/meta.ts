import { getBirthYears, getSeason } from '@hsv-web/shared';

import type { Locale } from '#/i18n/config.ts';
import { fillText, useTranslations } from '#/i18n/utils.ts';
import { type Department, getOfferTitle, type Group } from '#/offers.ts';
import { localize, type Localized } from '#/sanity/localize.ts';

/** What the Studio holds for search engines. */
export type Search = {
	description?: Localized<string> | null;
	title?: Localized<string> | null;
} | null;

/**
 * Builds the title of a page. A title from the Studio replaces the name of the page.
 *
 * @param name - The name of the page; the home page has none.
 * @param search - The entries for search engines.
 * @param locale - The locale of the current page.
 * @returns The content of the `title` element.
 */
export function getPageTitle(
	name: string | undefined,
	search: Search | undefined,
	locale: Locale,
): string {
	const t = useTranslations(locale);
	const own = localize(search?.title, locale)?.trim();

	if (name === undefined) {
		return own || t('meta.homeTitle');
	}

	return `${own || name} · ${t('meta.siteName')}`;
}

/**
 * Picks the description of a page: the one for search engines, else the given text.
 *
 * @param fallback - The short text of the page.
 * @param search - The entries for search engines.
 * @param locale - The locale of the current page.
 * @returns The content of the `description` meta element.
 */
export function getPageDescription(
	fallback: string | undefined,
	search: Search | undefined,
	locale: Locale,
): string | undefined {
	return localize(search?.description, locale)?.trim() || fallback;
}

/**
 * Names a team together with its sport, e.g. „E-Jugend Fußball“. The name of a course already says
 * what it is.
 *
 * @param group - The team or group.
 * @param department - Its department.
 * @param locale - The locale of the current page.
 * @returns The name for the title of the profile.
 */
export function getProfileName(group: Group, department: Department, locale: Locale): string {
	const name = getOfferTitle(group, locale);

	return group.kind === 'course' ? name : `${name} ${getOfferTitle(department, locale)}`;
}

/**
 * Describes a youth team with its birth years, training days and places. The short texts of the
 * youth teams are alike, the facts are not.
 *
 * @param group - The team or group.
 * @param department - Its department.
 * @param date - The day the page is built; the birth years depend on it.
 * @param locale - The locale of the current page.
 * @returns The description, or `undefined` if the group is no youth team.
 */
export function getYouthDescription(
	group: Group,
	department: Department,
	date: Date,
	locale: Locale,
): string | undefined {
	if (group.kind !== 'youthTeam' || group.ageClass === null) {
		return undefined;
	}

	const t = useTranslations(locale);
	const { oldest, youngest } = getBirthYears(group.ageClass, getSeason(date).startYear);
	const years =
		youngest === null
			? fillText(t('meta.youthBirthYearsOpen'), { oldest })
			: fillText(t('meta.youthBirthYears'), { oldest, youngest });
	const intro = fillText(t('meta.youthDescription'), {
		sport: getOfferTitle(department, locale),
		team: getOfferTitle(group, locale),
		years,
	});

	const list = new Intl.ListFormat(locale, { type: 'conjunction' });
	const times = group.trainingTimes ?? [];
	const days = times.flatMap(({ weekday }) => (weekday === null ? [] : t(`weekdays.${weekday}`)));
	const venues = times.flatMap(({ venue }) => venue?.title ?? []);
	const towns = times.flatMap(({ venue }) => venue?.city ?? []);

	if (days.length === 0 || venues.length === 0 || towns.length === 0) {
		return intro;
	}

	const training = fillText(t('meta.youthTraining'), {
		days: list.format(new Set(days)),
		town: list.format(new Set(towns)),
		venues: list.format(new Set(venues)),
	});

	return `${intro} ${training}`;
}
