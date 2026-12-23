import { describe, expect, it } from 'vite-plus/test';

import type { HomeContent } from '#/components/types.ts';
import type { Article } from '#/news.ts';
import type { LinkContent } from '#/sanity/links.ts';
import { renderAstro } from '#/test/render-astro.ts';

import NewsTeaser from './news-teaser.astro';

const locale = 'de';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

function longText(de: string): { _type: 'localeText'; de: string } {
	return { _type: 'localeText', de };
}

function link(label: string, url: string): LinkContent & { _key: string } {
	return {
		_key: url,
		anchor: null,
		kind: 'external',
		label: text(label),
		page: null,
		url,
	};
}

describe('news teaser', () => {
	const article: Article = {
		body: null,
		id: '1',
		photo: null,
		publishedAt: '2027-01-01T11:00:00Z',
		relatedTo: null,
		search: null,
		slug: 'eins',
		teaser: longText('Kurztext'),
		title: text('Meldung eins'),
	};
	const articles = [1, 2, 3].map((id) => ({
		...article,
		id: String(id),
		title: text(`Meldung ${id}`),
	}));
	const content: NonNullable<HomeContent['news']> = {
		links: [link('Alle Meldungen', 'https://example.org/alle')],
		socialEyebrow: text('Social Media'),
		socialLead: longText('Fotos und Ergebnisse.'),
		socialLinks: [link('Instagram', 'https://example.org/insta')],
		socialTitle: text('Mehr vom Platz'),
		title: text('Aktuelles'),
	};

	async function renderNews(props: {
		articles?: Article[];
		content?: HomeContent['news'];
	}): Promise<string> {
		return renderAstro(NewsTeaser, { articles, content, locale, ...props });
	}

	it('shows the two latest messages and the card for social media', async () => {
		const html = await renderNews({});

		expect(html).toContain('Meldung 2');
		expect(html).not.toContain('Meldung 3');
		expect(html).toContain('Mehr vom Platz</h3>');
		expect(html).toContain('href="https://example.org/insta"');
		expect(html).toContain('href="https://example.org/alle"');
	});

	it('works without messages or without the card', async () => {
		await expect(renderNews({ articles: [] })).resolves.toContain('Mehr vom Platz');
		await expect(
			renderNews({ content: { ...content, socialEyebrow: null, socialTitle: null } }),
		).resolves.not.toContain('Instagram');
	});

	it('is left out when there is nothing to show', async () => {
		await expect(renderNews({ content: null })).resolves.toBe('');
		await expect(
			renderNews({ articles: [], content: { ...content, socialTitle: null } }),
		).resolves.toBe('');
	});
});
