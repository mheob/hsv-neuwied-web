import { describe, expect, it } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';
import { photo } from '#/test/rich-text.ts';

import PhotoFigure from './photo-figure.astro';

describe('a photo with its credit', () => {
	it('leaves out the credit and the figure that are missing', async () => {
		const withoutCredit = { ...photo, credit: null };

		await expect(
			renderAstro(PhotoFigure, { locale: 'de', photo: withoutCredit }),
		).resolves.not.toContain('<figcaption');
		await expect(renderAstro(PhotoFigure, { locale: 'de', photo: null })).resolves.toBe('');
	});
});
