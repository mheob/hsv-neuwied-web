import { describe, expect, it } from 'vite-plus/test';

import type { TextPageContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';

import TextPage from './text-page.astro';

const link = {
	_key: 'l1',
	_type: 'link' as const,
	kind: 'external' as const,
	page: null,
	url: 'https://example.org',
};

const content: TextPageContent = {
	body: {
		de: [
			{
				_key: 'a',
				_type: 'block',
				children: [{ _key: 'a1', _type: 'span', marks: [], text: 'Anbieter' }],
				markDefs: null,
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
	eyebrow: { _type: 'localeString', de: 'Rechtliches' },
	photo: null,
	questions: null,
	search: null,
	slug: 'impressum',
	teaser: null,
	title: { _type: 'localeString', de: 'Impressum' },
};

async function render(page: TextPageContent): Promise<string> {
	return renderAstro(TextPage, { content: page, locale: 'de', place: '„Seiten“' });
}

describe('a text page', () => {
	it('renders the title as the only first-level heading', async () => {
		const html = await render(content);

		expect(html.match(/<h1[^>]*>[^<]*<\/h1>/gu)).toHaveLength(1);
		expect(html).toContain('>Impressum</h1>');
	});

	it('renders the eyebrow above the title', async () => {
		const html = await render(content);

		expect(html.indexOf('Rechtliches')).toBeGreaterThan(-1);
		expect(html.indexOf('Rechtliches')).toBeLessThan(html.indexOf('<h1'));
	});

	it('renders headings and marks links that leave the site', async () => {
		const html = await render(content);

		expect(html).toContain('>Anbieter</h2>');
		expect(html).toContain('href="https://example.org"');
		expect(html).toContain('↗');
	});

	it('renders subheadings, lists and photos with their credit', async () => {
		const item = { _type: 'block' as const, level: 1, markDefs: null, style: 'normal' as const };
		const photo = {
			alt: { _type: 'localeString' as const, de: 'Sportplatz' },
			asset: { _ref: 'image-abc123-1200x800-jpg', _type: 'reference' as const },
			credit: 'Erika Muster',
			crop: null,
			hotspot: null,
		};
		const html = await render({
			...content,
			body: {
				de: [
					{
						_key: 'c',
						_type: 'block',
						children: [{ _key: 'c1', _type: 'span', text: 'Unterpunkt' }],
						markDefs: null,
						style: 'h3',
					},
					{
						...item,
						_key: 'd',
						children: [{ _key: 'd1', _type: 'span', text: 'Punkt' }],
						listItem: 'bullet',
					},
					{
						...item,
						_key: 'e',
						children: [{ _key: 'e1', _type: 'span', text: 'Schritt' }],
						listItem: 'number',
					},
					{ ...photo, _key: 'f', _type: 'photo' },
				],
				en: null,
			},
		});

		expect(html).toContain('>Unterpunkt</h3>');
		expect(html).toMatch(/<ul[^>]*><li>Punkt<\/li><\/ul>/u);
		expect(html).toMatch(/<ol[^>]*><li>Schritt<\/li><\/ol>/u);
		expect(html).toContain('alt="Sportplatz"');
		expect(html).toContain('© Erika Muster');
	});

	it('renders questions, and only downloads that have a file', async () => {
		const download = {
			description: null,
			title: { _type: 'localeString' as const, de: 'Satzung' },
		};
		const html = await render({
			...content,
			downloads: [
				{ ...download, id: 'a', url: 'https://cdn.sanity.io/satzung.pdf' },
				{ ...download, id: 'b', title: { _type: 'localeString', de: 'Leer' }, url: null },
			],
			questions: [
				{
					_key: 'q',
					answer: null,
					question: { _type: 'localeString', de: 'Wann?' },
				},
			],
		});

		expect(html).toContain('Wann?');
		expect(html).toContain('href="https://cdn.sanity.io/satzung.pdf"');
		expect(html).not.toContain('Leer');
	});

	it('stops the build when the text is missing', async () => {
		await expect(render({ ...content, body: null })).rejects.toThrow('„Text“');
	});
});
