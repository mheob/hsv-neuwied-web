import { describe, expect, it } from 'vite-plus/test';

import { getReviewReasons } from '../lib/review.ts';
import { footer } from './footer.ts';
import { homePage } from './home-page.ts';
import { navigation } from './navigation.ts';

const photo = { _type: 'photo', asset: { _ref: 'image-1' }, people: 'children' };

describe('home page, header and footer', () => {
	it('carry their name in lists', () => {
		const titles = [homePage, navigation, footer].map(({ preview }) => preview.prepare().title);

		expect(titles).toStrictEqual(['Startseite', 'Kopfzeile', 'Fußzeile']);
	});

	it.each([
		{ content: { hero: { photo } }, place: 'the hero' },
		{ content: { gallery: { photos: [photo] } }, place: 'the gallery' },
	])('need an approval for a photo of children in $place', ({ content }) => {
		expect(getReviewReasons(content)).toStrictEqual(['children']);
	});
});
