import { readdir, readFile } from 'node:fs/promises';
import { join, sep } from 'node:path';

import { getCanonicalUrl } from './urls.ts';

/** Built files that are no page of their own. */
const unlisted = new Set(['404.html']);

function getPath(file: string): string {
	const path = file
		.split(sep)
		.join('/')
		.replace(/\.html$/u, '');
	return path === 'index' ? '/' : `/${path.replace(/\/index$/u, '')}`;
}

/**
 * Compares the sitemap with the built pages: both list the same pages, and every page names its
 * address in the sitemap as canonical.
 *
 * @param dist - The folder of the build.
 * @param site - The address of the website.
 * @returns What is wrong, one line per finding.
 */
export async function checkSitemap(dist: string, site: string): Promise<string[]> {
	const files = await readdir(dist, { recursive: true });
	const sitemaps = await Promise.all(
		files
			.filter((file) => /^sitemap-\d+\.xml$/u.test(file))
			.map((file) => readFile(join(dist, file), 'utf8')),
	);
	const listed = new Set(
		sitemaps.flatMap((xml) => Array.from(xml.matchAll(/<loc>([^<]*)<\/loc>/gu), ([, url]) => url)),
	);
	const pages = files.filter((file) => file.endsWith('.html') && !unlisted.has(file));
	const findings: string[] = [];
	const built = new Set<string>();

	for (const file of pages) {
		const url = getCanonicalUrl(getPath(file), site);
		built.add(url);
		const html = await readFile(join(dist, file), 'utf8');
		const canonical = /<link rel="canonical" href="([^"]*)"/u.exec(html)?.[1];

		if (canonical !== url) {
			findings.push(`${file}: canonical is ${canonical ?? 'missing'}, expected ${url}`);
		}
		if (!listed.has(url)) {
			findings.push(`${file}: ${url} is not in the sitemap`);
		}
	}

	for (const url of listed) {
		if (url === undefined || !built.has(url)) {
			findings.push(`sitemap: ${url} has no page`);
		}
	}

	return listed.size === 0 ? ['sitemap: no pages listed', ...findings] : findings;
}
