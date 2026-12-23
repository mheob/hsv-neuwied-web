import { describe, expect, it } from 'vite-plus/test';

import { type Article, formatNewsDate, getNewsCategory, type NewsPage } from '#/news.ts';
import { renderAstro } from '#/test/render-astro.ts';

import NewsArticle from './news-article.astro';
import NewsOverview from './news-overview.astro';

const article: Article = {
	body: {
		de: [
			{
				_key: 'a',
				_type: 'block',
				children: [{ _key: 'b', _type: 'span', text: 'Ab Januar gilt der neue Antrag.' }],
				markDefs: [],
				style: 'normal',
			},
		],
		en: null,
	},
	id: 'one',
	photo: null,
	publishedAt: '2026-12-31T23:30:00Z',
	relatedTo: null,
	search: null,
	slug: 'neue-antraege',
	teaser: { _type: 'localeText', de: 'Kurz gesagt.' },
	title: { _type: 'localeString', de: 'Neue Anträge' },
};

const page: NewsPage = {
	body: null,
	downloads: null,
	hero: {
		buttons: null,
		eyebrow: null,
		lead: null,
		photo: null,
		title: { _type: 'localeText', de: 'Neues vom HSV' },
	},
	questions: null,
	search: null,
	teaser: null,
	title: { _type: 'localeString', de: 'Aktuelles' },
};

async function renderOverview(articles: Article[]): Promise<string> {
	return renderAstro(NewsOverview, { articles, locale: 'de', page });
}

async function renderArticle(overviewTitle: string | undefined): Promise<string> {
	return renderAstro(NewsArticle, { article, locale: 'de', overviewTitle, place: 'Ort' });
}

describe(formatNewsDate, () => {
	it('takes the day in Germany', () => {
		expect(formatNewsDate('2026-12-31T23:30:00Z', 'de')).toStrictEqual({
			date: '1. Januar 2027',
			dateTime: '2027-01-01',
		});
	});
});

describe(getNewsCategory, () => {
	it('names the teams and departments a message belongs to', () => {
		const relatedTo = [
			{ id: 'f', title: { _type: 'localeString' as const, de: 'Fußball' } },
			{ id: 't', title: { _type: 'localeString' as const, de: 'Turnklötzchen' } },
		];

		expect(getNewsCategory({ ...article, relatedTo }, 'de')).toBe('Fußball, Turnklötzchen');
		expect(getNewsCategory(article, 'de')).toBeUndefined();
	});
});

describe('the news overview', () => {
	it('links every message', async () => {
		const html = await renderOverview([article]);

		expect(html).toMatch(/<a [^>]*href="\/aktuelles\/neue-antraege">Neue Anträge<\/a>/u);
		expect(html).toContain('Kurz gesagt.');
		expect(html).toContain('1. Januar 2027</time>');
	});

	it('says when there are no messages', async () => {
		await expect(renderOverview([])).resolves.toContain('Zurzeit gibt es keine Meldungen.');
	});
});

describe('a message', () => {
	it('shows the text and leads back to the overview', async () => {
		const html = await renderArticle('Aktuelles');

		expect(html).toContain('Ab Januar gilt der neue Antrag.');
		expect(html).toContain('href="/aktuelles">Alle Meldungen</a>');
	});

	it('does not lead to an overview that is not published', async () => {
		await expect(renderArticle(undefined)).resolves.not.toContain('href="/aktuelles"');
	});
});
