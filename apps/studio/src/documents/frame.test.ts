import { describe, expect, it } from 'vite-plus/test';

import { getReviewReasons } from '../lib/review.ts';
import { footer } from './footer.ts';
import { homePage, validateAges } from './home-page.ts';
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

describe(validateAges, () => {
	it('accepts ages in order and open ends', () => {
		expect(validateAges({ maxAge: 10, minAge: 5 })).toBe(true);
		expect(validateAges({ minAge: 18 })).toBe(true);
		expect(validateAges(undefined)).toBe(true);
	});

	it('rejects an upper age below the lower one', () => {
		expect(validateAges({ maxAge: 4, minAge: 5 })).toMatchObject({ path: ['maxAge'] });
	});
});
