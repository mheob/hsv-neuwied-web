import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import type { PartnersQueryResult } from '../sanity/types.generated.ts';
import { PartnerList } from './partner-list.tsx';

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

function render(partners: PartnersQueryResult): string {
	return renderToStaticMarkup(createElement(PartnerList, { locale: 'de', partners }));
}

describe(PartnerList, () => {
	it('renders nothing without partners', () => {
		expect(render([])).toBe('');
	});

	it('shows the main partners first', () => {
		const html = render([partner, mainPartner]);

		expect(html.indexOf('Stadtwerke')).toBeLessThan(html.indexOf('Bäckerei'));
		expect(html).toContain('>Hauptpartner</h2>');
		expect(html).toContain('>Weitere Partner</h2>');
	});

	it('links a partner with a website and shows its logo and introduction', () => {
		const html = render([mainPartner]);

		expect(html).toMatch(/<a [^>]*href="https:\/\/example\.org">Stadtwerke<\/a>/u);
		expect(html).toContain('/ovpohq90/production/abc-400x200.png?');
		expect(html).toContain('Seit 2014 dabei.');
		expect(html).not.toContain('Weitere Partner');
	});

	it('names a partner without logo and website', () => {
		const html = render([partner]);

		expect(html).toContain('Bäckerei</h3>');
		expect(html).toContain('>Unsere Partner</h2>');
		expect(html).not.toContain('<a ');
		expect(html).not.toContain('<img');
	});
});
