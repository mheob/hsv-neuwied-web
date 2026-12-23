import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import SeoLinks from './seo-links.astro';

const props = { locales: ['de'], pathname: '/verein/', site: 'https://hsv-neuwied.de' };

describe('links for search engines', () => {
	it('name the page as canonical and no other language', async () => {
		const html = await renderAstro(SeoLinks, props);

		expect(html).toMatch(/<link[^>]* href="https:\/\/hsv-neuwied\.de\/verein"/u);
		expect(html).toContain('rel="canonical"');
		expect(html).not.toContain('hreflang');
	});

	it('name the other language once the page exists in it', async () => {
		const html = await renderAstro(SeoLinks, { ...props, locales: ['de', 'en'] });

		expect(html).toMatch(/href="https:\/\/hsv-neuwied\.de\/en\/verein" hreflang="en"/u);
	});
});
