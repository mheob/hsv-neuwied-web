import { dataset, projectId } from '@hsv-web/shared';
import { createImageUrlBuilder } from '@sanity/image-url';

import type { Locale } from '#/i18n/config.ts';

import { localize } from './localize.ts';
import type { HomePageQueryResult, PartnersQueryResult } from './types.generated.ts';

type HeroContent = NonNullable<NonNullable<HomePageQueryResult>['hero']>;

/** A `photo` as the queries load it. */
export type PhotoContent = NonNullable<HeroContent['photo']>;

/** A partner `logo` as the queries load it. */
export type LogoContent = NonNullable<PartnersQueryResult[number]['logo']>;

export interface PhotoAttributes {
	alt: string;
	/** Width and height of the cropped photo give the browser its ratio before it has loaded. */
	height: number | undefined;
	/** The part of the photo that stays visible when the page crops it, as CSS `object-position`. */
	position: string;
	src: string;
	srcSet: string;
	width: number | undefined;
}

const widths = [480, 768, 1200, 1600, 2000];
const defaultWidth = 1200;
const logoWidth = 640;
/** The size Facebook and WhatsApp expect for the picture of a link preview. */
export const socialImageSize = { height: 630, width: 1200 } as const;
const socialQuality = 80;
const percent = 100;

const builder = createImageUrlBuilder({ dataset, projectId });

function toPercent(focus: number, start: number, end: number): string {
	const share = (focus - start) / (1 - start - end);
	return `${Math.round(Math.min(Math.max(share, 0), 1) * percent)}%`;
}

/**
 * Translates the focus the editor set into the cropped photo, which is what the visitor gets.
 *
 * @param photo - The photo.
 * @returns The value for `object-position`.
 */
export function getPhotoPosition(photo: PhotoContent): string {
	const { crop, hotspot } = photo;
	const { bottom = 0, left = 0, right = 0, top = 0 } = crop ?? {};
	const { x = 0.5, y = 0.5 } = hotspot ?? {};

	return hotspot === null ? '50% 50%' : `${toPercent(x, left, right)} ${toPercent(y, top, bottom)}`;
}

/** Sanity writes the size of an upload into its id: `image-<hash>-4000x3000-jpg`. */
const uploadSize = /-(?<width>\d+)x(?<height>\d+)-/u;

function getCroppedSize(
	reference: string,
	crop: PhotoContent['crop'],
): Pick<PhotoAttributes, 'height' | 'width'> {
	const groups = uploadSize.exec(reference)?.groups;

	if (groups === undefined) {
		return { height: undefined, width: undefined };
	}

	const { bottom = 0, left = 0, right = 0, top = 0 } = crop ?? {};

	return {
		height: Math.round(Number(groups.height) * (1 - top - bottom)),
		width: Math.round(Number(groups.width) * (1 - left - right)),
	};
}

/**
 * Builds the attributes of an image from a photo in Sanity, in several sizes.
 *
 * @param photo - The photo.
 * @param locale - The locale of the current page.
 * @returns The attributes, or `undefined` if no photo is uploaded.
 */
export function getPhotoAttributes(
	photo: PhotoContent | null | undefined,
	locale: Locale,
): PhotoAttributes | undefined {
	if (photo?.asset === null || photo?.asset === undefined) {
		return undefined;
	}

	const { asset, crop, hotspot } = photo;
	const { _ref: reference } = asset;
	const image = builder.image({
		asset,
		...(crop === null ? {} : { crop }),
		...(hotspot === null ? {} : { hotspot }),
	});
	const getUrl = (width: number): string => image.width(width).fit('max').auto('format').url();

	return {
		...getCroppedSize(reference, crop),
		alt: localize(photo.alt, locale) ?? '',
		position: getPhotoPosition(photo),
		src: getUrl(defaultWidth),
		srcSet: widths.map((width) => `${getUrl(width)} ${width}w`).join(', '),
	};
}

/**
 * Builds the address of a photo for a link preview, cropped around the focus the editor set. It is
 * always a JPEG: not every service that shows previews reads the newer formats.
 *
 * @param photo - The photo.
 * @returns The address, or `undefined` if no photo is uploaded.
 */
export function getSocialPhotoUrl(photo: PhotoContent | null | undefined): string | undefined {
	if (photo?.asset === null || photo?.asset === undefined) {
		return undefined;
	}

	const { asset, crop, hotspot } = photo;

	return builder
		.image({
			asset,
			...(crop === null ? {} : { crop }),
			...(hotspot === null ? {} : { hotspot }),
		})
		.width(socialImageSize.width)
		.height(socialImageSize.height)
		.fit('crop')
		.format('jpg')
		.quality(socialQuality)
		.url();
}

/**
 * Builds the address of a logo. It is never cropped to a ratio; SVG files stay as they are.
 *
 * @param logo - The logo.
 * @returns The address, or `undefined` if no logo is uploaded.
 */
export function getLogoUrl(logo: LogoContent | null | undefined): string | undefined {
	if (logo?.asset === undefined) {
		return undefined;
	}

	const { asset, crop, hotspot } = logo;
	const source = {
		asset,
		...(crop === null ? {} : { crop }),
		...(hotspot === null ? {} : { hotspot }),
	};

	return builder.image(source).width(logoWidth).fit('max').auto('format').url();
}
