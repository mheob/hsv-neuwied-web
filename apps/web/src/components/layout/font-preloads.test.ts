import { fontPreloads } from '@hsv-web/ui/styles/font-preloads.ts';
import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import FontPreloads from './font-preloads.astro';

describe('FontPreloads', () => {
	it('preloads every font file the way the stylesheet requests it', async () => {
		const html = await renderAstro(FontPreloads);

		expect(fontPreloads).toHaveLength(6);
		for (const href of fontPreloads) {
			expect(html).toContain(`href="${href}"`);
		}
		expect(html.match(/rel="preload"[^>]*as="font"[^>]*crossorigin/g)).toHaveLength(6);
	});
});
