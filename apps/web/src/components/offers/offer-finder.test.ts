import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import OfferFinder from './offer-finder.astro';

describe('offer finder', () => {
	const card = { category: 'Fußball', description: '', href: '#', linkLabel: 'Zum Steckbrief' };
	const props = {
		ages: [
			{ id: 'a', label: '1 bis 4 Jahre' },
			{ id: 'b', label: '5 bis 10 Jahre' },
		],
		initialAge: 'b',
		labelledBy: 'frage',
		locale: 'de',
		offers: [
			{ ...card, ages: ['a'], id: '1', title: 'Turnklötzchen' },
			{
				...card,
				ages: ['a', 'b'],
				id: '2',
				photo: { alt: 'Team', position: '50% 50%', src: '/a.jpg', srcSet: '/a.jpg 480w' },
				title: 'G-Jugend',
			},
		],
		photoSizes: '100vw',
	};

	it('marks the selected age', async () => {
		const html = await renderAstro(OfferFinder, props);

		expect(html).toMatch(/aria-pressed="true"[^>]*>\s*5 bis 10 Jahre/u);
		expect(html).toMatch(/aria-pressed="false"[^>]*>\s*1 bis 4 Jahre/u);
	});

	it('holds all offers and hides those that do not fit', async () => {
		const html = await renderAstro(OfferFinder, props);
		const [, first, second] = html.split('<li');

		expect(first).toMatch(/^[^>]* data-ages="a" hidden/u);
		expect(first).toContain('Turnklötzchen');
		expect(second).toMatch(/^[^>]* data-ages="a b"/u);
		expect(second).not.toMatch(/^[^>]* hidden/u);
		expect(second).toContain('G-Jugend');
	});

	it('loads the photos only when they come into view', async () => {
		await expect(renderAstro(OfferFinder, props)).resolves.toMatch(
			/<img[^>]* loading="lazy"[^>]* src="\/a\.jpg"/u,
		);
	});

	it('tells screen readers how many offers fit', async () => {
		const html = await renderAstro(OfferFinder, props);

		expect(html).toContain('>Passende Angebote: 1</output>');
		expect(html).toContain('data-result="Passende Angebote: 2"');
	});
});
