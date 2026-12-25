import type { APIContext } from 'astro';
import { describe, expect, it } from 'vite-plus/test';

import { GET } from '#/pages/robots.txt.ts';

describe('robots.txt', () => {
	it('allows search, refuses AI training and names the sitemap', async () => {
		const context: unknown = { site: new URL('https://hsv-neuwied.de') };
		// oxlint-disable-next-line typescript/no-unsafe-type-assertion
		const response = await GET(context as APIContext);

		await expect(response.text()).resolves.toBe(
			[
				'User-agent: *',
				'Allow: /',
				'',
				'User-agent: Applebot-Extended',
				'User-agent: CCBot',
				'User-agent: ClaudeBot',
				'User-agent: Google-Extended',
				'User-agent: GPTBot',
				'User-agent: meta-externalagent',
				'Disallow: /',
				'',
				'Sitemap: https://hsv-neuwied.de/sitemap-index.xml',
				'',
			].join('\n'),
		);
	});
});
