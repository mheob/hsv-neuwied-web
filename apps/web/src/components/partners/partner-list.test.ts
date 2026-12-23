import { describe, expect, it } from 'vite-plus/test';

import type { PartnersQueryResult } from '#/sanity/types.generated.ts';
import { renderAstro } from '#/test/render-astro.ts';

import PartnerList from './partner-list.astro';

type Partner = PartnersQueryResult[number];

const partner: Partner = {
	_id: 'a',
	description: null,
	isMainPartner: false,
	logo: null,
	name: 'Bäckerei',
	url: null,
};

const mainPartner: Partner = {
	_id: 'b',
	description: { _type: 'localeText', de: 'Seit 2014 dabei.' },
	isMainPartner: true,
	logo: {
		asset: { _ref: 'image-abc-400x200-png', _type: 'reference' },
		crop: null,
		hotspot: null,
	},
	name: 'Stadtwerke',
	url: 'https://example.org',
};

async function render(partners: PartnersQueryResult): Promise<string> {
	return renderAstro(PartnerList, { locale: 'de', partners });
}

describe('the partners', () => {
	it('renders nothing without partners', async () => {
		await expect(render([])).resolves.toBe('');
	});

	it('shows the main partners first', async () => {
		const html = await render([partner, mainPartner]);

		expect(html.indexOf('Stadtwerke')).toBeLessThan(html.indexOf('Bäckerei'));
		expect(html).toContain('>Hauptpartner</h2>');
		expect(html).toContain('>Weitere Partner</h2>');
	});

	it('links a partner with a website and shows its logo and introduction', async () => {
		const html = await render([mainPartner]);

		expect(html).toMatch(/<a [^>]*href="https:\/\/example\.org">Stadtwerke<\/a>/u);
		expect(html).toContain('/ovpohq90/production/abc-400x200.png?');
		expect(html).toContain('Seit 2014 dabei.');
		expect(html).not.toContain('Weitere Partner');
	});

	it('names a partner without logo and website', async () => {
		const html = await render([partner]);

		expect(html).toContain('Bäckerei</h3>');
		expect(html).toContain('>Unsere Partner</h2>');
		expect(html).not.toContain('<a ');
		expect(html).not.toContain('<img');
	});
});
