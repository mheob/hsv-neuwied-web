import { sitePages } from '@hsv-web/shared';

import type { Locale } from '#/i18n/config.ts';
import { getLocalizedPath } from '#/i18n/utils.ts';

import { localize } from './localize.ts';
import type { FrameQueryResult } from './types.generated.ts';

type Button = NonNullable<NonNullable<FrameQueryResult['navigation']>['button']>;

/** A `siteLink` as the queries load it. */
export type LinkContent = Omit<Button, '_key'>;

type PageContent = NonNullable<LinkContent['page']>;

export interface ResolvedLink {
	href: string;
	/** Leads to another website. Mail addresses and phone numbers do not count. */
	isExternal: boolean;
	label: string;
}

const offersPath = '/angebote';
const newsPath = '/aktuelles';

const sitePagePaths = new Map<string, string>(sitePages.map(({ id, path }) => [id, path]));

/** Where the documents with an address of their own live. */
const parentPaths = new Map<string, string>([
	['group', offersPath],
	['newsArticle', newsPath],
	['page', ''],
]);

/**
 * Finds the German path of a document. A department is a section of the offers page.
 *
 * @param page - The document.
 * @returns The path, or `undefined` if the document has no page.
 */
export function getPagePath(page: PageContent): string | undefined {
	if (page.type === 'department') {
		return page.slug === null ? undefined : `${offersPath}#${page.slug}`;
	}

	const parent = parentPaths.get(page.type);
	if (parent === undefined) {
		return sitePagePaths.get(page.id);
	}

	return page.slug === null ? undefined : `${parent}/${page.slug}`;
}

/**
 * Builds the address of a profile or of the overview above it.
 *
 * @param slug - The slug of the team or group; none for the overview.
 * @param locale - The locale of the current page.
 * @returns The path.
 */
export function getOfferPath(slug: string | undefined, locale: Locale): string {
	return getLocalizedPath(slug === undefined ? offersPath : `${offersPath}/${slug}`, locale);
}

/**
 * Builds the address of a message or of the overview above it.
 *
 * @param slug - The slug of the message; none for the overview.
 * @param locale - The locale of the current page.
 * @returns The path.
 */
export function getNewsPath(slug: string | undefined, locale: Locale): string {
	return getLocalizedPath(slug === undefined ? newsPath : `${newsPath}/${slug}`, locale);
}

/** Where a link leads, without its label. */
export type LinkTarget = Partial<Pick<LinkContent, 'anchor' | 'kind' | 'page' | 'url'>>;

/**
 * Builds the address a link leads to.
 *
 * @param target - The link.
 * @param locale - The locale of the current page.
 * @returns The address, or `undefined` if the link is incomplete or its page is not published.
 */
export function getHref(
	{ anchor, kind, page, url }: LinkTarget,
	locale: Locale,
): string | undefined {
	if (kind === 'external') {
		return url ?? undefined;
	}

	const path = page === null || page === undefined ? undefined : getPagePath(page);
	if (path === undefined) {
		return undefined;
	}

	const href = getLocalizedPath(path, locale);
	return anchor === null || anchor === undefined || path.includes('#') ? href : `${href}#${anchor}`;
}

/**
 * Turns a link from Sanity into its target and label.
 *
 * @param link - The link.
 * @param locale - The locale of the current page.
 * @returns The link, or `undefined` if it is incomplete or its page is not published.
 */
export function resolveLink(
	link: LinkContent | null | undefined,
	locale: Locale,
): ResolvedLink | undefined {
	if (link === null || link === undefined) {
		return undefined;
	}

	const href = getHref(link, locale);
	const label = localize(link.label, locale);

	return href === undefined || label === undefined
		? undefined
		: { href, isExternal: /^https?:/iu.test(href), label };
}

/**
 * Turns a list of links from Sanity into targets and labels. Links to pages that are not published
 * are left out.
 *
 * @param links - The links.
 * @param locale - The locale of the current page.
 * @returns The links that lead somewhere.
 */
export function resolveLinks(
	links: readonly LinkContent[] | null | undefined,
	locale: Locale,
): ResolvedLink[] {
	return (links ?? []).flatMap((link) => resolveLink(link, locale) ?? []);
}
