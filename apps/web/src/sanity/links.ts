import { sitePages } from '@hsv-web/shared';

import type { Locale } from '../i18n/config.ts';
import { getLocalizedPath } from '../i18n/utils.ts';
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

const sitePagePaths = new Map<string, string>(sitePages.map(({ id, path }) => [id, path]));

/** Where the documents with an address of their own live. */
const parentPaths = new Map<string, string>([
	['department', '/angebote'],
	['group', '/angebote'],
	['newsArticle', '/aktuelles'],
	['page', ''],
]);

/**
 * Finds the German path of a document.
 *
 * @param page - The document.
 * @returns The path, or `undefined` if the document has no page.
 */
export function getPagePath(page: PageContent): string | undefined {
	const parent = parentPaths.get(page.type);
	if (parent === undefined) {
		return sitePagePaths.get(page.id);
	}

	return page.slug === null ? undefined : `${parent}/${page.slug}`;
}

function getHref({ anchor, kind, page, url }: LinkContent, locale: Locale): string | undefined {
	if (kind === 'external') {
		return url ?? undefined;
	}

	const path = page === null ? undefined : getPagePath(page);
	if (path === undefined) {
		return undefined;
	}

	const href = getLocalizedPath(path, locale);
	return anchor === null ? href : `${href}#${anchor}`;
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
