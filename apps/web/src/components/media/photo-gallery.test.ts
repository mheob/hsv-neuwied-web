import { describe, expect, it } from 'vite-plus/test';

import type { HomeContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';

import PhotoGallery from './photo-gallery.astro';

const locale = 'de';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

const photo = {
	alt: text('Der Platz am Abend'),
	asset: { _ref: 'image-abc123-4000x3000-jpg', _type: 'reference' },
	credit: null,
	crop: null,
	hotspot: null,
} as const;

async function renderGallery(content: HomeContent['gallery']): Promise<string> {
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

	it('brings the viewer, which stays closed and holds no photo yet', async () => {
		const html = await renderGallery({ photos: [{ ...photo, _key: 'a' }], title: text('Fotos') });

		expect(html).toMatch(/<dialog aria-label="Fotoansicht"/u);
		expect(html).toContain('data-position="{number} von {count}"');
		expect(html).toContain('Foto vergrößern: </span>');
		expect(html.match(/<img/gu)).toHaveLength(1);
	});

	it('is left out without photos', async () => {
		await expect(renderGallery(null)).resolves.toBe('');
		await expect(renderGallery({ photos: null, title: text('Fotos') })).resolves.toBe('');
	});
});
