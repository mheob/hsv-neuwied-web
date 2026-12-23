/* Turns a team or group into its entry for search engines. */
import type { Locale } from '#/i18n/config.ts';
import { type Department, getOfferTitle, type Group } from '#/offers.ts';

import { getProfileName } from './meta.ts';
import { getCourseNode, getTeamNode, type Node } from './structured-data.ts';

/**
 * Describes a profile: a course as a service, everything else as a team.
 *
 * @param group - The team or group.
 * @param department - Its department, which names the sport.
 * @param page - Description, language and path of the profile, and the short name of the club.
 * @returns The entry.
 */
export function getOfferNode(
	group: Group,
	department: Department,
	page: { description: string | undefined; locale: Locale; path: string; siteName: string },
): Node {
	const { description, locale, path, siteName } = page;
	const facts = {
		description,
		name: getProfileName(group, department, locale),
		path,
		places: (group.trainingTimes ?? []).flatMap(({ venue }) => venue ?? []),
		sport: getOfferTitle(department, locale),
	};

	return group.kind === 'course'
		? getCourseNode({ ...facts, maxAge: group.maxAge, minAge: group.minAge }, siteName)
		: getTeamNode(facts, siteName);
}
