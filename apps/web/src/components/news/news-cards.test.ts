import { describe, expect, it } from 'vite-plus/test';

import type { Article } from '#/news.ts';
import { getAttribute } from '#/test/get-attribute.ts';
import { renderAstro } from '#/test/render-astro.ts';

import ArticleCard from './article-card.astro';
import NewsCard from './news-card.astro';

describe('the card of a message', () => {
	it('shows a message without a page of its own as plain text', async () => {
		const html = await renderAstro(NewsCard, {
			category: 'Verein',
			date: '1. Januar 2027',
			dateTime: '2027-01-01',
			teaser: 'Text',
			title: 'Neue Anträge',
		});

		expect(html).not.toContain('<a ');
		expect(html).toContain('Verein · <time');
		expect(getAttribute(html, 'time', 'datetime')).toBe('2027-01-01');
	});

	it('links the card of a message', async () => {
		const article: Article = {
			body: null,
			id: 'one',
			photo: null,
			publishedAt: '2026-12-31T23:30:00Z',
			relatedTo: null,
			search: null,
			slug: 'neue-antraege',
			teaser: { _type: 'localeText', de: 'Kurz gesagt.' },
			title: { _type: 'localeString', de: 'Neue Anträge' },
		};
		const html = await renderAstro(ArticleCard, { article, locale: 'de' });

		expect(html).toMatch(/<a [^>]*href="\/aktuelles\/neue-antraege">Neue Anträge<\/a>/u);
		expect(html).toContain('1. Januar 2027</time>');
		expect(html).toContain('Kurz gesagt.</p>');
	});
});
