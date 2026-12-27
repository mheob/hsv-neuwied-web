import { sitePages, type SitePageId } from '@hsv-web/shared';

import { getPagePath } from '#/sanity/links.ts';
import type { LastModifiedQueryResult } from '#/sanity/types.generated.ts';

type Entry = LastModifiedQueryResult[number];

/** The types of the documents a page with a fixed address lists besides its own. */
const listedTypes: Record<SitePageId, readonly string[]> = {
	applicationPage: [],
	clubPage: ['ressort', 'activity', 'person'],
	contactPage: [],
	homePage: ['department', 'group', 'newsArticle', 'partner'],
	membershipPage: [],
	newsPage: ['newsArticle'],
	offersPage: ['department', 'group'],
	partnersPage: ['partner'],
	trainingPlanPage: ['department', 'group'],
	uploadPage: [],
};

function getLatest(entries: readonly Entry[]): string | undefined {
	// ISO 8601 in UTC sorts as text.
	return entries
		.map(({ updatedAt }) => updatedAt)
		.toSorted((a, b) => a.localeCompare(b))
		.at(-1);
}

/**
 * Finds when the content of each page was last changed. The header and the footer do not count.
 *
 * @param entries - The documents from Sanity.
 * @returns The point in time by path; a path without content in Sanity is missing.
 */
export function getLastModified(entries: LastModifiedQueryResult): Map<string, string> {
	const lastModified = new Map<string, string>();

	for (const { id, path } of sitePages) {
		const types = listedTypes[id];
		const latest = getLatest(entries.filter((e) => e.id === id || types.includes(e.type)));
		if (latest !== undefined) {
			lastModified.set(path, latest);
		}
	}

	// Teams, groups, messages and text pages have an address of their own.
	for (const { id, slug, type, updatedAt } of entries) {
		if (type === 'group' || type === 'newsArticle' || type === 'page') {
			const path = getPagePath({ id, slug, type });
			if (path !== undefined) {
				lastModified.set(path, updatedAt);
			}
		}
	}

	return lastModified;
}
