import type { Locale } from './i18n/config.ts';
import { localize } from './sanity/localize.ts';
import type { NewsQueryResult } from './sanity/types.generated.ts';

export type Article = NewsQueryResult['articles'][number];
export type NewsPage = NonNullable<NewsQueryResult['page']>;

/** Where editors find the overview in the Studio. */
export const newsPlace = '„Startseite und Hauptseiten“ → „Aktuelles“';

const timeZone = 'Europe/Berlin';

/**
 * Formats the date of a message as the day in Germany.
 *
 * @param publishedAt - The point in time from Sanity.
 * @param locale - The locale of the current page.
 * @returns The date for readers and for machines.
 */
export function formatNewsDate(
	publishedAt: string,
	locale: Locale,
): { date: string; dateTime: string } {
	const value = new Date(publishedAt);

	return {
		date: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }).format(value),
		// The Canadian format is the ISO one.
		dateTime: new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone }).format(value),
	};
}

/**
 * Names the teams, groups and departments a message belongs to.
 *
 * @param article - The message.
 * @param locale - The locale of the current page.
 * @returns The names, or `undefined` if the message is about the whole club.
 */
export function getNewsCategory({ relatedTo }: Article, locale: Locale): string | undefined {
	const names = (relatedTo ?? []).flatMap((entry) => localize(entry?.title, locale) ?? []);
	return names.length === 0 ? undefined : names.join(', ');
}
