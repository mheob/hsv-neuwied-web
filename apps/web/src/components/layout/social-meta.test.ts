import { describe, expect, it } from 'vite-plus/test';

import type { PhotoContent } from '#/sanity/photo.ts';
import { getAttribute } from '#/test/get-attribute.ts';
import { renderAstro } from '#/test/render-astro.ts';

import SocialMeta from './social-meta.astro';

const props = {
	description: 'Alles über den Verein.',
	locale: 'de',
	pathname: '/verein/',
	site: 'https://hsv-neuwied.de',
	siteName: 'HSV Neuwied',
	title: 'Verein · HSV Neuwied',
};

const photo: PhotoContent = {
	alt: { _type: 'localeString', de: 'Das Vereinsheim' },
	asset: { _ref: 'image-abc-4000x3000-jpg', _type: 'reference' },
	crop: null,
	hotspot: { _type: 'sanity.imageHotspot', height: 0.2, width: 0.2, x: 0.5, y: 0.1 },
};

describe('data for link previews', () => {
	it('names title, description and address', async () => {
		const html = await renderAstro(SocialMeta, props);

		expect(html).toContain('property="og:title" content="Verein · HSV Neuwied"');
		expect(html).toContain('property="og:description" content="Alles über den Verein."');
		expect(html).toContain('property="og:url" content="https://hsv-neuwied.de/verein"');
		expect(html).toContain('property="og:type" content="website"');
		expect(html).toContain('property="og:locale" content="de_DE"');
	});

	it('shows the picture of the club without a photo', async () => {
		const html = await renderAstro(SocialMeta, props);

		expect(html).toContain('property="og:image" content="https://hsv-neuwied.de/og-default.png"');
		expect(html).toContain('property="og:image:alt" content="HSV Neuwied"');
		expect(html).toContain('name="twitter:card" content="summary_large_image"');
		expect(html).not.toContain('article:published_time');
	});

	it('crops the photo of the page to the size of a preview', async () => {
		const html = await renderAstro(SocialMeta, { ...props, photo });
		const address = getAttribute(html, 'meta property="og:image"', 'content');
		const url = new URL(address.replaceAll('&#38;', '&').replaceAll('&amp;', '&'));

		expect(url.searchParams.get('w')).toBe('1200');
		expect(url.searchParams.get('h')).toBe('630');
		expect(url.searchParams.get('fm')).toBe('jpg');
		// The focus lies at the top, so the crop starts there.
		expect(url.searchParams.get('rect')).toMatch(/^0,0,4000,2100$/u);
		expect(html).toContain('property="og:image:alt" content="Das Vereinsheim"');
	});

	it('dates a message', async () => {
		const html = await renderAstro(SocialMeta, { ...props, publishedAt: '2026-12-23T10:00:00Z' });

		expect(html).toContain('property="og:type" content="article"');
		expect(html).toContain('property="article:published_time" content="2026-12-23T10:00:00Z"');
	});
});
