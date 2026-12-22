import { ButtonLink, Hero } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { resolveLinks } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { requireContent } from '../sanity/require-content.ts';
import type { HomePageQueryResult } from '../sanity/types.generated.ts';
import { heroPhotoSizes, renderPhoto } from './photo-image.tsx';

export type HeroContent = NonNullable<HomePageQueryResult>['hero'];

export interface PageHeroProps {
	content: HeroContent;
	locale: Locale;
	/** Where editors find the page in the Studio, for the message when the heading is missing. */
	place: string;
}

/**
 * The opening of a page with the content from Sanity.
 *
 * @param props - The component props.
 * @param props.content - The hero of the page.
 * @param props.locale - The locale of the current page.
 * @param props.place - Where editors find the page in the Studio.
 * @returns The rendered section.
 */
export function PageHero({ content, locale, place }: Readonly<PageHeroProps>) {
	const { buttons, eyebrow, lead, photo, title } = requireContent(content, `${place} → „Einstieg“`);
	const links = resolveLinks(buttons, locale);

	return (
		<Hero
			eyebrow={localize(eyebrow, locale)}
			lead={localize(lead, locale) ?? ''}
			photo={renderPhoto(photo, locale, { isPriority: true, sizes: heroPhotoSizes })}
			title={requireContent(localize(title, locale), `${place} → „Einstieg“ → „Überschrift“`)}
		>
			{links.length === 0
				? undefined
				: links.map(({ href, label }, index) => (
						<ButtonLink key={href} href={href} variant={index === 0 ? 'filled' : 'outline'}>
							{label}
						</ButtonLink>
					))}
		</Hero>
	);
}
