import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import OfferCard from './offer-card.astro';

describe('the card of an offer', () => {
	it('links the title of an offer and keeps the hint silent', async () => {
		const html = await renderAstro(OfferCard, {
			category: 'Fußball',
			description: 'Jahrgänge 2016 und 2017',
			headingLevel: 2,
			href: '/angebote/e-jugend',
			linkLabel: 'Zum Steckbrief',
			title: 'E-Jugend',
		});

		expect(html).toMatch(/<h2[^>]*><a[^>]*href="\/angebote\/e-jugend"[^>]*>E-Jugend<\/a><\/h2>/u);
		expect(html).toMatch(
			/<p aria-hidden="true"[^>]*>\s*Zum Steckbrief\s*<span[^>]*>\s*→\s*<\/span>\s*<\/p>/u,
		);
	});
});
