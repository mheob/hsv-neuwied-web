import { describe, expect, it } from 'vite-plus/test';

import type { HomeContent } from '#/components/types.ts';
import type { LinkContent } from '#/sanity/links.ts';
import { renderAstro } from '#/test/render-astro.ts';

import MembershipBand from './membership-band.astro';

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
