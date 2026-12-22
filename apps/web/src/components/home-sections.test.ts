import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import type { Article } from '../news.ts';
import type { LinkContent } from '../sanity/links.ts';
import {
	MembershipBand,
	type MembershipBandProps,
	NewsTeaser,
	type NewsTeaserProps,
	PartnerTeaser,
	type PartnerTeaserProps,
	PhotoGallery,
	type PhotoGalleryProps,
} from './home-sections.tsx';
import { OfferFinder } from './offer-finder.tsx';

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

function render(node: ReactNode): string {
	return renderToStaticMarkup(node);
}

const photo = {
	alt: text('Der Platz am Abend'),
	asset: { _ref: 'image-abc123-4000x3000-jpg', _type: 'reference' },
	credit: null,
	crop: null,
	hotspot: null,
} as const;

describe(OfferFinder, () => {
	const card = { category: 'Fußball', description: '', href: '#', linkLabel: 'Zum Steckbrief' };
	const html = render(
		createElement(OfferFinder, {
			ages: [
				{ id: 'a', label: '1 bis 4 Jahre' },
				{ id: 'b', label: '5 bis 10 Jahre' },
			],
			initialAge: 'b',
			labelledBy: 'frage',
			locale,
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
		}),
	);

	it('shows only the offers for the selected age', () => {
		expect(html).toMatch(/aria-pressed="true"[^>]*>5 bis 10 Jahre/u);
		expect(html).toMatch(/aria-pressed="false"[^>]*>1 bis 4 Jahre/u);
		expect(html).toContain('G-Jugend');
		expect(html).toContain('src="/a.jpg"');
		expect(html).not.toContain('Turnklötzchen');
	});

	it('tells screen readers how many offers fit', () => {
		expect(html).toContain('>Passende Angebote: 1</output>');
	});
});

describe(MembershipBand, () => {
	const content: NonNullable<MembershipBandProps['content']> = {
		buttons: [link('Zum Antrag', 'https://example.org/a')],
		lead: longText('Erst mal reinschnuppern.'),
		photo,
		steps: [
			{ ...text('Ausfüllen'), _key: 'a' },
			{ ...text('Abgeben'), _key: 'b' },
		],
		title: text('Werde Teil vom HSV'),
	};

	it('shows photo, text, numbered steps and buttons', () => {
		const html = render(createElement(MembershipBand, { content, locale }));

		expect(html).toContain('alt="Der Platz am Abend"');
		expect(html).toContain('Erst mal reinschnuppern.');
		expect(html).toMatch(/>2<\/span>Abgeben/u);
		expect(html).toContain('href="https://example.org/a"');
	});

	it('works with only a heading', () => {
		const html = render(
			createElement(MembershipBand, {
				content: { ...content, buttons: null, lead: null, photo: null, steps: null },
				locale,
			}),
		);

		expect(html).toContain('Werde Teil vom HSV</h2>');
		expect(html).not.toMatch(/<(?:img|ol|a|p) /u);
	});

	it('is left out until it is filled in', () => {
		expect(render(createElement(MembershipBand, { content: null, locale }))).toBe('');
	});
});

function renderGallery(content: PhotoGalleryProps['content']): string {
	return render(createElement(PhotoGallery, { content, locale }));
}

describe(PhotoGallery, () => {
	it('shows the first photo large and names the photographer', () => {
		const html = renderGallery({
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

	it('is left out without photos', () => {
		expect(renderGallery(null)).toBe('');
		expect(renderGallery({ photos: null, title: text('Fotos') })).toBe('');
	});
});

describe(NewsTeaser, () => {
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
	const content: NonNullable<NewsTeaserProps['content']> = {
		links: [link('Alle Meldungen', 'https://example.org/alle')],
		socialEyebrow: text('Social Media'),
		socialLead: longText('Fotos und Ergebnisse.'),
		socialLinks: [link('Instagram', 'https://example.org/insta')],
		socialTitle: text('Mehr vom Platz'),
		title: text('Aktuelles'),
	};

	function renderNews(props: Partial<NewsTeaserProps>): string {
		return render(createElement(NewsTeaser, { articles, content, locale, ...props }));
	}

	it('shows the two latest messages and the card for social media', () => {
		const html = renderNews({});

		expect(html).toContain('Meldung 2');
		expect(html).not.toContain('Meldung 3');
		expect(html).toContain('Mehr vom Platz</h3>');
		expect(html).toContain('href="https://example.org/insta"');
		expect(html).toContain('href="https://example.org/alle"');
	});

	it('works without messages or without the card', () => {
		expect(renderNews({ articles: [] })).toContain('Mehr vom Platz');
		expect(
			renderNews({ content: { ...content, socialEyebrow: null, socialTitle: null } }),
		).not.toContain('Instagram');
	});

	it('is left out when there is nothing to show', () => {
		expect(renderNews({ content: null })).toBe('');
		expect(renderNews({ articles: [], content: { ...content, socialTitle: null } })).toBe('');
	});
});

describe(PartnerTeaser, () => {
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
	const content: PartnerTeaserProps['content'] = { links: null, title: text('Unsere Partner') };

	it('puts the main partners first and makes them larger', () => {
		const html = render(
			createElement(PartnerTeaser, { content, locale, partners: [partner, mainPartner] }),
		);

		expect(html).toMatch(/col-span-2"><a [^>]*href="https:\/\/example\.org"[^>]*>Stadtwerke/u);
		expect(html.indexOf('Stadtwerke')).toBeLessThan(html.indexOf('Bäckerei'));
	});

	it('is left out without partners', () => {
		expect(render(createElement(PartnerTeaser, { content, locale, partners: [] }))).toBe('');
	});
});
