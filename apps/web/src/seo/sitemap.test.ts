import { pathToFileURL } from 'node:url';

import type { SitemapOptions } from '@astrojs/sitemap';
import { describe, expect, it, vi } from 'vite-plus/test';

import { checkedSitemap } from './sitemap.ts';

const { options } = vi.hoisted(() => ({ options: [] as SitemapOptions[] }));

vi.mock('@astrojs/sitemap', () => ({
	default: (given: SitemapOptions) => {
		options.push(given);
		return { hooks: {}, name: '@astrojs/sitemap' };
	},
}));

vi.mock('#/sanity/client.ts', () => ({
	client: {
		fetch: () =>
			Promise.resolve([
				{
					id: 'clubPage',
					slug: null,
					type: 'clubPage',
					updatedAt: '2026-05-01T00:00:00Z',
				},
			]),
	},
}));

const site = 'https://hsv-neuwied.de';

const serialize = async (url: string): Promise<unknown> => options[0]?.serialize?.({ url });

describe('sitemap of the build', () => {
	const [, check] = checkedSitemap(site);

	it('lists the canonical URL with the last change', async () => {
		await expect(serialize(`${site}/verein/`)).resolves.toStrictEqual({
			lastmod: '2026-05-01T00:00:00Z',
			url: `${site}/verein`,
		});
	});

	it('leaves out the date of a page without content', async () => {
		await expect(serialize(`${site}/kontakt`)).resolves.toStrictEqual({ url: `${site}/kontakt` });
	});

	it('stops the build when the sitemap does not match the pages', async () => {
		const done = check?.hooks['astro:build:done'];
		const context: unknown = { dir: pathToFileURL(`${import.meta.dirname}/`) };

		// oxlint-disable-next-line typescript/no-unsafe-type-assertion
		await expect(done?.(context as Parameters<NonNullable<typeof done>>[0])).rejects.toThrow(
			'no pages listed',
		);
	});
});
