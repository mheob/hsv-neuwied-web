import { describe, expect, it } from 'vite-plus/test';

import type { HeroContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';
import { photo } from '#/test/rich-text.ts';

import Hero from './hero.astro';
import PageHero from './page-hero.astro';

async function renderHero(hero: HeroContent): Promise<string> {
	return renderAstro(PageHero, { content: hero, locale: 'de', place: '„Startseite“' });
}

describe('the hero', () => {
	it('holds the main heading and leaves out an empty button row', async () => {
		const props = { eyebrow: 'Fußball', lead: 'Text', title: 'E-Jugend' };

		await expect(renderAstro(Hero, props)).resolves.toMatch(
			/<h1[^>]*>E-Jugend<\/h1><p[^>]*>Text<\/p><\/div>/u,
		);
		await expect(renderAstro(Hero, props, { default: 'Knopf' })).resolves.toContain('Knopf</div>');
	});
});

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
