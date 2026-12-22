import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { type Article, formatNewsDate, getNewsCategory, type NewsPage } from '../news.ts';
import { NewsArticle } from './news-article.tsx';
import { NewsOverview } from './news-overview.tsx';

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
	teaser: null,
	title: { _type: 'localeString', de: 'Aktuelles' },
};

function renderOverview(articles: Article[]): string {
	return renderToStaticMarkup(createElement(NewsOverview, { articles, locale: 'de', page }));
}

function renderArticle(overviewTitle: string | undefined): string {
	return renderToStaticMarkup(
		createElement(NewsArticle, { article, locale: 'de', overviewTitle, place: 'Ort' }),
	);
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

describe(NewsOverview, () => {
	it('links every message', () => {
		const html = renderOverview([article]);

		expect(html).toMatch(/<a [^>]*href="\/aktuelles\/neue-antraege">Neue Anträge<\/a>/u);
		expect(html).toContain('Kurz gesagt.');
		expect(html).toContain('1. Januar 2027</time>');
	});

	it('says when there are no messages', () => {
		expect(renderOverview([])).toContain('Zurzeit gibt es keine Meldungen.');
	});
});

describe(NewsArticle, () => {
	it('shows the text and leads back to the overview', () => {
		const html = renderArticle('Aktuelles');

		expect(html).toContain('Ab Januar gilt der neue Antrag.');
		expect(html).toContain('href="/aktuelles">Alle Meldungen</a>');
	});

	it('does not lead to an overview that is not published', () => {
		expect(renderArticle(undefined)).not.toContain('href="/aktuelles"');
	});
});
