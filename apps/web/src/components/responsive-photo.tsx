import type { PhotoAttributes } from '../sanity/photo.ts';

export interface ResponsivePhotoProps {
	image: PhotoAttributes;
	/** For the photo at the top of a page. Every other one loads when it comes into view. */
	isPriority?: boolean;
	/** How wide the photo is shown, as the attribute `sizes`. */
	sizes: string;
}

/**
 * A photo whose attributes are already built, so a component that runs in the browser can use it
 * without the code for Sanity.
 *
 * @param props - The component props.
 * @param props.image - The attributes from `getPhotoAttributes`.
 * @param props.isPriority - Whether the photo is at the top of the page.
 * @param props.sizes - How wide the photo is shown.
 * @returns The rendered image.
 */
export function ResponsivePhoto({
	image,
	isPriority = false,
	sizes,
}: Readonly<ResponsivePhotoProps>) {
	return (
		<img
			alt={image.alt}
			fetchPriority={isPriority ? 'high' : undefined}
			loading={isPriority ? undefined : 'lazy'}
			sizes={sizes}
			src={image.src}
			srcSet={image.srcSet}
			style={{ objectPosition: image.position }}
		/>
	);
}
