import { describe, expect, it } from 'vite-plus/test';

import type { Article } from '../news.ts';
import type { LinkContent } from '../sanity/links.ts';
import MembershipBand from './membership-band.astro';
import NewsTeaser from './news-teaser.astro';
import PartnerTeaser from './partner-teaser.astro';
import PhotoGallery from './photo-gallery.astro';
import { renderAstro } from './render-astro.ts';
import type { HomeContent } from './types.ts';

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

const photo = {
	alt: text('Der Platz am Abend'),
	asset: { _ref: 'image-abc123-4000x3000-jpg', _type: 'reference' },
	credit: null,
	crop: null,
	hotspot: null,
} as const;

describe('membership band', () => {
	const content: NonNullable<HomeContent['membership']> = {
		buttons: [link('Zum Antrag', 'https://example.org/a')],
		lead: longText('Erst mal reinschnuppern.'),
		photo,
		steps: [
			{ ...text('Ausfüllen'), _key: 'a' },
			{ ...text('Abgeben'), _key: 'b' },
		],
		title: text('Werde Teil vom HSV'),
	};

	it('shows photo, text, numbered steps and buttons', async () => {
		const html = await renderAstro(MembershipBand, { content, locale });

		expect(html).toContain('alt="Der Platz am Abend"');
		expect(html).toContain('Erst mal reinschnuppern.');
		expect(html).toMatch(/>2<\/span>Abgeben/u);
		expect(html).toContain('href="https://example.org/a"');
	});

	it('works with only a heading', async () => {
		const html = await renderAstro(MembershipBand, {
			content: { ...content, buttons: null, lead: null, photo: null, steps: null },
			locale,
		});

		expect(html).toContain('Werde Teil vom HSV</h2>');
		expect(html).not.toMatch(/<(?:img|ol|a|p) /u);
	});

	it('is left out until it is filled in', async () => {
		await expect(renderAstro(MembershipBand, { content: null, locale })).resolves.toBe('');
	});
});

function renderGallery(content: HomeContent['gallery']): Promise<string> {
	return renderAstro(PhotoGallery, { content, locale });
}

describe('photo gallery', () => {
	it('shows the first photo large and names the photographer', async () => {
		const html = await renderGallery({
			photos: [
				{ ...photo, _key: 'a', credit: 'Vorname Nachname' },
				{ ...photo, _key: 'b' },
			],
			title: text('Das ist der HSV'),
		});

		expect(html.match(/row-span-2/gu)).toHaveLength(1);
		expect(html.match(/<img/gu)).toHaveLength(2);
		expect(html.match(/<figcaption/gu)).toHaveLength(1);
		expect(html).toContain('© Vorname Nachname');
	});

	it('is left out without photos', async () => {
		await expect(renderGallery(null)).resolves.toBe('');
		await expect(renderGallery({ photos: null, title: text('Fotos') })).resolves.toBe('');
	});
});

describe('news teaser', () => {
	const article: Article = {
		body: null,
		id: '1',
		photo: null,
		publishedAt: '2027-01-01T11:00:00Z',
		relatedTo: null,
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

	function renderNews(props: {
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

describe('partner teaser', () => {
	const partner = {
		_id: 'a',
		description: null,
		isMainPartner: null,
		logo: null,
		name: 'Bäckerei',
		url: null,
	};
	const mainPartner = {
		...partner,
		_id: 'b',
		isMainPartner: true,
		name: 'Stadtwerke',
		url: 'https://example.org',
	};
	const content: HomeContent['partners'] = { links: null, title: text('Unsere Partner') };

	it('puts the main partners first and makes them larger', async () => {
		const html = await renderAstro(PartnerTeaser, {
			content,
			locale,
			partners: [partner, mainPartner],
		});

		expect(html).toMatch(/col-span-2"><a [^>]*href="https:\/\/example\.org"[^>]*>Stadtwerke/u);
		expect(html.indexOf('Stadtwerke')).toBeLessThan(html.indexOf('Bäckerei'));
	});

	it('is left out without partners', async () => {
		await expect(renderAstro(PartnerTeaser, { content, locale, partners: [] })).resolves.toBe('');
	});
});
