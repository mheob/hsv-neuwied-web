import { describe, expect, it } from 'vite-plus/test';

import type { Article } from '../news.ts';
import ArticleCard from './article-card.astro';
import ContactCards from './contact-cards.astro';
import DownloadList from './download-list.astro';
import PageHero from './page-hero.astro';
import PhotoFigure from './photo-figure.astro';
import QuestionList from './question-list.astro';
import { renderAstro } from './render-astro.ts';
import RichText from './rich-text.astro';
import type { HeroContent, RichTextContent, TextPhoto } from './types.ts';

const photo: TextPhoto = {
	alt: { _type: 'localeString', de: 'Der Platz' },
	asset: { _ref: 'image-abc-40x30-jpg', _type: 'reference' },
	credit: 'Erika Muster',
	crop: null,
	hotspot: null,
};

type TextBlock = Extract<RichTextContent[number], { _type: 'block' }>;

function block(text: string, options: Partial<TextBlock> = {}): TextBlock {
	return {
		_key: text,
		_type: 'block',
		children: [{ _key: 'a', _type: 'span', marks: [], text }],
		style: 'normal',
		...options,
	};
}

function linked(text: string, href: string): TextBlock {
	return block(text, {
		children: [{ _key: 'a', _type: 'span', marks: ['l'], text }],
		markDefs: [{ _key: 'l', _type: 'link', href }],
	});
}

async function renderHero(hero: HeroContent): Promise<string> {
	return renderAstro(PageHero, { content: hero, locale: 'de', place: '„Startseite“' });
}

async function renderText(...blocks: RichTextContent): Promise<string> {
	return renderAstro(RichText, { content: { de: blocks, en: null }, locale: 'de' });
}

describe('the hero of a page', () => {
	const content: NonNullable<HeroContent> = {
		buttons: null,
		eyebrow: null,
		lead: { _type: 'localeText', de: 'Komm vorbei.' },
		photo: null,
		title: { _type: 'localeText', de: 'In und für Neuwied.' },
	};
	const button = {
		_key: 'a',
		anchor: null,
		kind: 'external',
		label: { _type: 'localeString', de: 'Los' },
		page: null,
		url: 'https://example.org',
	} as const;

	it('works with only a heading and a text', async () => {
		const html = await renderHero(content);

		expect(html).toContain('In und für Neuwied.</h1>');
		expect(html).toMatch(/Komm vorbei\.<\/p><\/div><\/section>$/u);
		expect(html).not.toContain('<img');
	});

	it('fills the first button and outlines the second', async () => {
		const html = await renderHero({
			...content,
			buttons: [button, { ...button, _key: 'b', url: 'tel:1' }],
		});

		expect(html).toMatch(/<a class="[^"]*bg-primary[^"]*" href="https:\/\/example\.org"/u);
		expect(html).toMatch(/<a class="(?![^"]* bg-primary)[^"]*" href="tel:1"/u);
	});

	it('loads the photo with its description first', async () => {
		const html = await renderHero({ ...content, photo });

		expect(html).toMatch(/<img[^>]*alt="Der Platz"[^>]*fetchpriority="high"/u);
		expect(html).not.toContain('loading="lazy"');
	});

	it('names the place in the Studio when the heading is missing', async () => {
		await expect(renderHero({ ...content, title: null })).rejects.toThrow(
			/„Startseite“ → „Einstieg“/u,
		);
	});
});

describe('a rich text', () => {
	it('renders headings, paragraphs and lists', async () => {
		const html = await renderText(
			block('Anbieter', { style: 'h2' }),
			block('Unterpunkt', { style: 'h3' }),
			block('Ein Absatz'),
			block('Punkt', { level: 1, listItem: 'bullet' }),
			block('Schritt', { level: 1, listItem: 'number' }),
		);

		expect(html).toMatch(/<h2 class="[^"]+">Anbieter<\/h2>/u);
		expect(html).toMatch(/<h3 class="[^"]+">Unterpunkt<\/h3>/u);
		expect(html).toContain('<p class="whitespace-pre-line">Ein Absatz</p>');
		expect(html).toMatch(/<ul class="[^"]*list-disc[^"]*"><li>Punkt<\/li><\/ul>/u);
		expect(html).toMatch(/<ol class="[^"]*list-decimal[^"]*"><li>Schritt<\/li><\/ol>/u);
	});

	it('marks only links that leave the site', async () => {
		const html = await renderText(
			linked('Mehr dazu', 'https://example.org'),
			linked('Mail', 'mailto:a@example.org'),
		);

		expect(html).toMatch(/href="https:\/\/example\.org"[^>]*>Mehr dazu<span[^>]*> ↗<\/span><\/a>/u);
		expect(html).toMatch(/href="mailto:a@example\.org"[^>]*>Mail<\/a>/u);
	});

	it('keeps other marks', async () => {
		const html = await renderText(
			block('Wichtig', { children: [{ _key: 'a', _type: 'span', marks: ['strong'], text: 'Ja' }] }),
		);

		expect(html).toContain('<strong>Ja</strong>');
	});

	it('shows photos with their credit', async () => {
		const html = await renderText({ ...photo, _key: 'p', _type: 'photo' });

		expect(html).toContain('alt="Der Platz"');
		expect(html).toContain('© Erika Muster</figcaption>');
	});

	it('renders nothing for an empty field', async () => {
		await expect(renderAstro(RichText, { content: null, locale: 'de' })).resolves.toBe('');
	});
});

describe('lists', () => {
	it('leaves out the credit and the figure that are missing', async () => {
		const withoutCredit = { ...photo, credit: null };

		await expect(
			renderAstro(PhotoFigure, { locale: 'de', photo: withoutCredit }),
		).resolves.not.toContain('<figcaption');
		await expect(renderAstro(PhotoFigure, { locale: 'de', photo: null })).resolves.toBe('');
	});

	it('opens every question', async () => {
		const html = await renderAstro(QuestionList, {
			locale: 'de',
			questions: [
				{
					_key: 'q',
					answer: { de: [block('Jeden Dienstag.')], en: null },
					question: { _type: 'localeString', de: 'Wann?' },
				},
			],
		});

		expect(html).toMatch(/<summary[^>]*>Wann\?.*Jeden Dienstag\.<\/p>/u);
	});

	it('shows only downloads that have a file', async () => {
		const html = await renderAstro(DownloadList, {
			downloads: [
				{ description: null, id: 'a', title: { de: 'Satzung' }, url: '/satzung.pdf' },
				{ description: null, id: 'b', title: { de: 'Leer' }, url: null },
			],
			locale: 'de',
		});

		expect(html).toMatch(/href="\/satzung\.pdf"[^>]*>Satzung<\/a>/u);
		expect(html).not.toContain('Leer');
		await expect(renderAstro(DownloadList, { downloads: [], locale: 'de' })).resolves.toBe('');
	});

	it('uses the address of the group for persons without one', async () => {
		const role = { _type: 'localeString', de: 'Trainerin' };
		const html = await renderAstro(ContactCards, {
			contacts: [
				{ _key: 'a', function: role, person: { email: null, name: 'Anna Muster', photo: null } },
				{ _key: 'b', function: role, person: { email: 'b@example.org', name: 'Bea', photo } },
				{ _key: 'c', function: role, person: null },
			],
			fallbackEmail: 'gruppe@example.org',
			locale: 'de',
		});

		expect(html.match(/mailto:[^"]+/gu)).toStrictEqual([
			'mailto:gruppe@example.org',
			'mailto:b@example.org',
		]);
		expect(html).toContain('>AM</span>');
		expect(html.match(/<img/gu)).toHaveLength(1);
	});

	it('links the card of a message', async () => {
		const article: Article = {
			body: null,
			id: 'one',
			photo: null,
			publishedAt: '2026-12-31T23:30:00Z',
			relatedTo: null,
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
