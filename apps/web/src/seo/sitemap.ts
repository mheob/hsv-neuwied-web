import { fileURLToPath } from 'node:url';

import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';

import { client } from '#/sanity/client.ts';
import { lastModifiedQuery } from '#/sanity/queries.ts';

import { checkSitemap } from './check-sitemap.ts';
import { getLastModified } from './last-modified.ts';
import { getCanonicalUrl } from './urls.ts';

/**
 * Writes the sitemap with the date of the last change in Sanity and stops the build when it does not
 * match the built pages.
 *
 * @param site - The address of the website.
 * @returns The integrations, in the order they have to run.
 */
export function checkedSitemap(site: string): AstroIntegration[] {
	let lastModified: Promise<Map<string, string>> | undefined;

	return [
		sitemap({
			// Adds `hreflang` to a page as soon as it exists in a second language.
			i18n: { defaultLocale: 'de', locales: { de: 'de', en: 'en' } },
			serialize: async (item) => {
				lastModified ??= client.fetch(lastModifiedQuery).then(getLastModified);
				const url = getCanonicalUrl(new URL(item.url).pathname, site);
				const lastmod = (await lastModified).get(new URL(url).pathname);

				return { ...item, url, ...(lastmod !== undefined && { lastmod }) };
			},
		}),
		{
			hooks: {
				'astro:build:done': async ({ dir }) => {
					const findings = await checkSitemap(fileURLToPath(dir), site);
					if (findings.length > 0) {
						throw new Error(`The sitemap does not match the pages:\n${findings.join('\n')}`);
					}
				},
			},
			name: 'sitemap-check',
		},
	];
}
