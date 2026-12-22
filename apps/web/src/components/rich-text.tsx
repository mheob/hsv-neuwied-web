import { TextLink } from '@hsv-web/ui';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { ReactNode } from 'react';

import type { Locale } from '../i18n/config.ts';
import { type Localized, localize } from '../sanity/localize.ts';
import { getPhotoAttributes, type PhotoContent } from '../sanity/photo.ts';
import type { TextPagesQueryResult } from '../sanity/types.generated.ts';

type LocalizedBody = NonNullable<TextPagesQueryResult[number]['body']>;

/** A formatted text in one language, as the queries load it. */
export type RichTextContent = NonNullable<LocalizedBody['de']>;

type TextPhoto = PhotoContent & { credit: string | null };

export interface PhotoFigureProps {
	locale: Locale;
	photo: TextPhoto | null | undefined;
}

/**
 * A photo in or above a text, with its credit.
 *
 * @param props - The component props.
 * @param props.locale - The locale of the current page.
 * @param props.photo - The photo from Sanity.
 * @returns The rendered figure, or nothing if no photo is uploaded.
 */
export function PhotoFigure({ locale, photo }: Readonly<PhotoFigureProps>) {
	const image = getPhotoAttributes(photo, locale);
	if (image === undefined) {
		return null;
	}

	return (
		<figure>
			<img
				alt={image.alt}
				className="h-auto w-full"
				loading="lazy"
				sizes="(min-width: 48rem) 45rem, 100vw"
				src={image.src}
				srcSet={image.srcSet}
			/>
			{photo?.credit ? (
				<figcaption className="text-foreground-soft text-small mt-2">{`© ${photo.credit}`}</figcaption>
			) : null}
		</figure>
	);
}

function getComponents(locale: Locale): PortableTextComponents {
	return {
		block: {
			h2: ({ children }) => (
				<h2 className="text-heading font-display text-heading-m mt-6 font-bold hyphens-auto">
					{children}
				</h2>
			),
			h3: ({ children }) => (
				<h3 className="text-heading text-lead mt-2 font-semibold hyphens-auto">{children}</h3>
			),
			// A line break inside a paragraph is kept, e.g. in an address.
			normal: ({ children }) => <p className="whitespace-pre-line">{children}</p>,
		},
		list: {
			bullet: ({ children }) => <ul className="flex list-disc flex-col gap-2 pl-6">{children}</ul>,
			number: ({ children }) => (
				<ol className="flex list-decimal flex-col gap-2 pl-6">{children}</ol>
			),
		},
		marks: {
			link: ({ children, value }: { children: ReactNode; value?: { href?: unknown } }) => {
				const href = value?.href;
				return typeof href === 'string' ? (
					<TextLink href={href} isExternal={/^https?:/iu.test(href)}>
						{children}
					</TextLink>
				) : (
					children
				);
			},
		},
		types: {
			photo: ({ value }: { value: TextPhoto }) => <PhotoFigure locale={locale} photo={value} />,
		},
	};
}

export interface RichTextProps {
	/** A `localeRichText`, loaded with `richTextFields`. */
	content: Localized<RichTextContent> | null | undefined;
	locale: Locale;
}

/**
 * A `localeRichText` from Sanity in the language of the page. Long words such as web addresses wrap on small screens.
 *
 * @param props - The component props.
 * @param props.content - The blocks of the text.
 * @param props.locale - The locale of the current page.
 * @returns The rendered text, or nothing if the field is empty.
 */
export function RichText({ content, locale }: Readonly<RichTextProps>) {
	const blocks = localize(content, locale);
	if (blocks === undefined) {
		return null;
	}

	return (
		<div className="flex flex-col gap-4 wrap-break-word">
			<PortableText components={getComponents(locale)} value={blocks} />
		</div>
	);
}
