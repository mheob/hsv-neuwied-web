import type { ReactNode } from 'react';

import type { Locale } from '../i18n/config.ts';
import { getPhotoAttributes, type PhotoContent } from '../sanity/photo.ts';
import { ResponsivePhoto } from './responsive-photo.tsx';

/** The hero shows its photo over the full width, on large screens beside the text. */
export const heroPhotoSizes = '(min-width: 64rem) 62vw, 100vw';

/** The card of a team or group: four in a row on large screens. */
export const offerPhotoSizes = '(min-width: 64rem) 19rem, (min-width: 40rem) 50vw, 100vw';

export interface PhotoOptions {
	/** For the photo at the top of a page. Every other one loads when it comes into view. */
	isPriority?: boolean;
	/** How wide the photo is shown, as the attribute `sizes`. */
	sizes: string;
}

/**
 * Renders a photo from Sanity for the photo slot of a shared component.
 *
 * @param photo - The photo.
 * @param locale - The locale of the current page.
 * @param options - The size and the priority.
 * @param options.isPriority - Whether the photo is at the top of the page.
 * @param options.sizes - How wide the photo is shown.
 * @returns The image, or `undefined` if no photo is uploaded, so the component shows its placeholder.
 */
export function renderPhoto(
	photo: PhotoContent | null | undefined,
	locale: Locale,
	{ isPriority = false, sizes }: PhotoOptions,
): ReactNode {
	const image = getPhotoAttributes(photo, locale);

	return image === undefined ? undefined : (
		<ResponsivePhoto image={image} isPriority={isPriority} sizes={sizes} />
	);
}
