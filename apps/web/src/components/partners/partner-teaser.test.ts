import { describe, expect, it } from 'vite-plus/test';

import type { HomeContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';

import PartnerTeaser from './partner-teaser.astro';

const locale = 'de';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

describe('partner teaser', () => {
	const partner = {
		_id: 'a',
		description: null,
		isMainPartner: null,
		logo: null,
		name: 'Bäckerei',
		url: null,
	};
	const mainPartner = {
		...partner,
		_id: 'b',
		isMainPartner: true,
		name: 'Stadtwerke',
		url: 'https://example.org',
	};
	const content: HomeContent['partners'] = { links: null, title: text('Unsere Partner') };

	it('puts the main partners first and makes them larger', async () => {
		const html = await renderAstro(PartnerTeaser, {
			content,
			locale,
			partners: [partner, mainPartner],
		});

		expect(html).toMatch(/col-span-2"><a [^>]*href="https:\/\/example\.org"[^>]*>Stadtwerke/u);
		expect(html.indexOf('Stadtwerke')).toBeLessThan(html.indexOf('Bäckerei'));
	});

	it('is left out without partners', async () => {
		await expect(renderAstro(PartnerTeaser, { content, locale, partners: [] })).resolves.toBe('');
	});
});
