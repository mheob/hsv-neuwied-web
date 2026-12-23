/* Collects what the website says about the club from the footer and the contact page. */
import { getCopyrightName } from '#/components/layout/copyright-line.ts';
import type { Locale } from '#/i18n/config.ts';
import { useTranslations } from '#/i18n/utils.ts';
import { localize } from '#/sanity/localize.ts';
import type { ContactPageQueryResult, FrameQueryResult } from '#/sanity/types.generated.ts';

import { type ClubFacts, getSocialProfiles } from './structured-data.ts';

/**
 * Builds the facts about the club.
 *
 * @param footer - The footer: the full name and the links to the channels.
 * @param contactPage - The contact page, which holds address, mail and founding year.
 * @param locale - The locale of the current page.
 * @returns The facts; what nobody has entered is left out.
 */
export function getClubFacts(
	footer: FrameQueryResult['footer'],
	contactPage: ContactPageQueryResult,
	locale: Locale,
): ClubFacts {
	const t = useTranslations(locale);
	const copyright = localize(footer?.copyright, locale);
	const links = (footer?.columns ?? []).flatMap(({ links: column }) => column ?? []);

	return {
		...contactPage?.club,
		name: copyright === undefined ? t('meta.siteName') : getCopyrightName(copyright),
		profiles: getSocialProfiles(links.flatMap(({ url }) => url ?? [])),
		shortName: t('meta.siteName'),
	};
}
