import type { CoachOption } from '#/application/coaches.ts';
import type { Department } from '#/application/entries.ts';
import { defaultLocale, type Locale } from '#/i18n/config.ts';
import { getPagePath } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';
import type { ApplicationCoachesQueryResult } from '#/sanity/types.generated.ts';
import type { Recipient } from '#/server/recipients.ts';

import { getOfferYears } from './finder.ts';

type Coach = ApplicationCoachesQueryResult[number];

/** The departments of the paper form by their address on the website. */
const departmentsBySlug = new Map<string | null, Department>([
	['danceaerobic', 'dance'],
	['fussball', 'football'],
	['turnkloetzchen', 'toddlers'],
]);

const applicationPath =
	getPagePath({ id: 'applicationPage', slug: null, type: 'applicationPage' }) ?? '/';

function getId({ id }: Coach): string {
	return `coach-${id}`;
}

/**
 * Collects the teams and groups for the application form, without their addresses.
 *
 * @param coaches - The teams and groups from Sanity. One without an address is left out.
 * @param locale - The locale of the current page.
 * @param date - The day the page is built.
 * @returns The options in the order of the editor.
 */
export function getCoachOptions(
	coaches: readonly Coach[],
	locale: Locale,
	date: Date,
): CoachOption[] {
	return coaches.flatMap((coach) => {
		const label = localize(coach.title, locale);

		return coach.email === null || label === undefined
			? []
			: {
					department: departmentsBySlug.get(coach.department),
					id: getId(coach),
					label,
					years: getOfferYears(coach, date),
				};
	});
}

/**
 * Collects the addresses the applications may go to, for the server.
 *
 * @param coaches - The teams and groups from Sanity.
 * @returns The recipient for each id of an option.
 */
export function getCoachRecipients(coaches: readonly Coach[]): Record<string, Recipient> {
	return Object.fromEntries(
		coaches.flatMap((coach) => {
			const label = localize(coach.title, defaultLocale);

			return coach.email === null || label === undefined
				? []
				: [[getId(coach), { email: coach.email, label, path: applicationPath }]];
		}),
	);
}
