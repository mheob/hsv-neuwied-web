import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { TextPage, type TextPageContent } from './text-page.tsx';

const link = { _key: 'l1', _type: 'link' as const, href: 'https://example.org' };

const content: TextPageContent = {
	body: {
		de: [
			{
				_key: 'a',
				_type: 'block',
				children: [{ _key: 'a1', _type: 'span', marks: [], text: 'Anbieter' }],
				style: 'h2',
			},
			{
				_key: 'b',
				_type: 'block',
				children: [{ _key: 'b1', _type: 'span', marks: ['l1'], text: 'Mehr dazu' }],
				markDefs: [link],
				style: 'normal',
			},
		],
		en: null,
	},
	downloads: null,
	photo: null,
	questions: null,
	slug: 'impressum',
	teaser: null,
	title: { _type: 'localeString', de: 'Impressum' },
};

function render(page: TextPageContent): string {
	return renderToStaticMarkup(
		createElement(TextPage, { content: page, locale: 'de', place: '„Seiten“' }),
	);
}

describe(TextPage, () => {
	it('renders the title as the only first-level heading', () => {
		expect(render(content).match(/<h1[^>]*>[^<]*<\/h1>/gu)).toHaveLength(1);
		expect(render(content)).toContain('>Impressum</h1>');
	});

	it('renders headings and marks links that leave the site', () => {
		const html = render(content);

		expect(html).toContain('>Anbieter</h2>');
		expect(html).toContain('href="https://example.org"');
		expect(html).toContain('↗');
	});

	it('stops the build when the text is missing', () => {
		expect(() => render({ ...content, body: null })).toThrow('„Text“');
	});
});
