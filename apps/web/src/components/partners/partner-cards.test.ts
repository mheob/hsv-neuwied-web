import { describe, expect, it } from 'vite-plus/test';

import { getAttribute } from '#/test/get-attribute.ts';
import { renderAstro } from '#/test/render-astro.ts';

import PartnerCard from './partner-card.astro';
import PartnerTile from './partner-tile.astro';

const logo = '<img alt="" src="/logo.svg">';

describe('the cards of partners', () => {
	it('names a partner with and without a logo', async () => {
		const plain = await renderAstro(PartnerTile, { name: 'Firma' });
		const linked = await renderAstro(PartnerTile, { href: '/', name: 'Firma' }, { logo });

		expect(plain).toMatch(/^<div[^>]*>Firma<\/div>$/u);
		expect(linked).toContain(`${logo}<span class="sr-only">Firma</span></a>`);
	});

	it('links the name of a partner card and gives main partners more room', async () => {
		const card = await renderAstro(PartnerCard, { name: 'Firma' });
		const main = await renderAstro(PartnerCard, {
			description: 'Seit 2014 dabei.',
			href: '/firma',
			isMain: true,
			name: 'Firma',
		});

		expect(card).toContain('h-32');
		expect(card).not.toContain('<p');
		expect(main).toContain('h-48');
		expect(main).toContain('Seit 2014 dabei.</p>');
		expect(getAttribute(main, 'a', 'href')).toBe('/firma');
	});
});
