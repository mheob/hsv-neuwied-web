import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { PageHero } from './page-hero.tsx';
import type { HeroContent } from './types.ts';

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

function render(hero: HeroContent): string {
	return renderToStaticMarkup(
		createElement(PageHero, { content: hero, locale: 'de', place: '„Startseite“' }),
	);
}

describe(PageHero, () => {
	it('works with only a heading and a text', () => {
		const html = render(content);

		expect(html).toContain('In und für Neuwied.</h1>');
		expect(html).not.toContain('<img');
		expect(html).not.toContain('<a ');
	});

	it('fills the first button and outlines the second', () => {
		const html = render({ ...content, buttons: [button, { ...button, _key: 'b', url: 'tel:1' }] });

		expect(html).toMatch(/<a class="[^"]*bg-primary[^"]*" href="https:\/\/example\.org"/u);
		expect(html).toMatch(/<a class="(?![^"]* bg-primary)[^"]*" href="tel:1"/u);
	});

	it('shows the photo with its description', () => {
		const photo = {
			alt: { _type: 'localeString', de: 'Der Platz' },
			asset: { _ref: 'image-abc-40x30-jpg', _type: 'reference' },
			crop: null,
			hotspot: null,
		} as const;

		expect(render({ ...content, photo })).toMatch(/<img[^>]*alt="Der Platz"/u);
	});

	it('names the place in the Studio when the heading is missing', () => {
		expect(() => render({ ...content, title: null })).toThrow(/„Startseite“ → „Einstieg“/u);
	});
});
