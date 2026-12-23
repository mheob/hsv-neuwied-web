import type { APIContext } from 'astro';
import { describe, expect, it } from 'vite-plus/test';

import { GET } from '#/pages/robots.txt.ts';

describe('robots.txt', () => {
	it('allows every crawler and names the sitemap', async () => {
		const context: unknown = { site: new URL('https://hsv-neuwied.de') };
		// oxlint-disable-next-line typescript/no-unsafe-type-assertion
		const response = await GET(context as APIContext);

		await expect(response.text()).resolves.toBe(
			'User-agent: *\nAllow: /\n\nSitemap: https://hsv-neuwied.de/sitemap-index.xml\n',
		);
	});
});
