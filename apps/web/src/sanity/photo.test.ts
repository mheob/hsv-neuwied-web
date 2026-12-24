import { describe, expect, it } from 'vite-plus/test';

import { getPhotoAttributes, getPhotoPosition, type PhotoContent } from './photo.ts';

const photo: PhotoContent = {
	alt: { _type: 'localeString', de: 'Der Platz am Abend' },
	asset: { _ref: 'image-abc123-4000x3000-jpg', _type: 'reference' },
	crop: null,
	hotspot: null,
};

describe(getPhotoPosition, () => {
	it('centers a photo without a focus', () => {
		expect(getPhotoPosition(photo)).toBe('50% 50%');
	});

	it('moves the focus along with the crop', () => {
		const crop = { _type: 'sanity.imageCrop', bottom: 0, left: 0.5, right: 0, top: 0 } as const;
		const hotspot = {
			_type: 'sanity.imageHotspot',
			height: 0.2,
			width: 0.2,
			x: 0.75,
			y: 0.2,
		} as const;

		expect(getPhotoPosition({ ...photo, crop, hotspot })).toBe('50% 20%');
		expect(getPhotoPosition({ ...photo, crop, hotspot: { ...hotspot, x: 0.1 } })).toBe('0% 20%');
	});
});

describe(getPhotoAttributes, () => {
	it('offers the photo in several sizes', () => {
		const attributes = getPhotoAttributes(photo, 'en');

		expect(attributes?.alt).toBe('Der Platz am Abend');
		expect(attributes?.src).toContain('/ovpohq90/production/abc123-4000x3000.jpg?');
		expect(attributes?.srcSet).toMatch(/w=480\S* 480w, .*w=2000\S* 2000w$/u);
	});

	it('names the size of the cropped photo', () => {
		const crop = {
			_type: 'sanity.imageCrop',
			bottom: 0.1,
			left: 0.25,
			right: 0,
			top: 0.1,
		} as const;

		expect(getPhotoAttributes(photo, 'de')).toMatchObject({ height: 3000, width: 4000 });
		expect(getPhotoAttributes({ ...photo, crop }, 'de')).toMatchObject({
			height: 2400,
			width: 3000,
		});
	});

	it('returns nothing without an upload', () => {
		expect(getPhotoAttributes(null, 'de')).toBeUndefined();
		expect(getPhotoAttributes({ ...photo, asset: null }, 'de')).toBeUndefined();
	});
});
