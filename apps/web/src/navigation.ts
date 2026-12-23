import type { FooterColumn, NavigationItem } from '#/components/types.ts';
import type { Locale } from '#/i18n/config.ts';
import { type LinkContent, resolveLinks } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';
import type { FrameQueryResult } from '#/sanity/types.generated.ts';

type FooterContent = NonNullable<FrameQueryResult['footer']>;

/**
 * Builds the main navigation and marks the page the visitor is on. A page below an entry, e.g. a
 * team below the offers, marks that entry.
 *
 * @param links - The main menu from Sanity.
 * @param pathname - The pathname of the current page.
 * @param locale - The locale of the current page.
 * @returns The entries for the header.
 */
export function getMainNavigation(
	links: readonly LinkContent[] | null,
	pathname: string,
	locale: Locale,
): NavigationItem[] {
	return resolveLinks(links, locale).map(({ href, label }) => ({
		href,
		isCurrent: pathname === href || pathname.startsWith(`${href}/`),
		label,
	}));
}

/**
 * Builds the link groups of the footer.
 *
 * @param columns - The columns from Sanity.
 * @param locale - The locale of the current page.
 * @returns The groups in reading order.
 */
export function getFooterColumns(
	columns: FooterContent['columns'],
	locale: Locale,
): FooterColumn[] {
	return (columns ?? []).map(({ links, title }) => ({
		links: resolveLinks(links, locale),
		title: localize(title, locale) ?? '',
	}));
}
