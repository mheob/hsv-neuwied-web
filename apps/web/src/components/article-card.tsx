import { NewsCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { type Article, formatNewsDate, getNewsCategory } from '../news.ts';
import { getNewsPath } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { renderPhoto } from './photo-image.tsx';

const cardPhotoSizes = '(min-width: 64rem) 25rem, (min-width: 40rem) 50vw, 100vw';

export interface ArticleCardProps {
	article: Article;
	locale: Locale;
}

/**
 * The card of a message with the content from Sanity.
 *
 * @param props - The component props.
 * @param props.article - The message.
 * @param props.locale - The locale of the current page.
 * @returns The rendered card.
 */
export function ArticleCard({ article, locale }: Readonly<ArticleCardProps>) {
	return (
		<NewsCard
			{...formatNewsDate(article.publishedAt ?? '', locale)}
			category={getNewsCategory(article, locale)}
			href={getNewsPath(article.slug ?? undefined, locale)}
			photo={renderPhoto(article.photo, locale, { sizes: cardPhotoSizes })}
			teaser={localize(article.teaser, locale) ?? ''}
			title={localize(article.title, locale) ?? ''}
		/>
	);
}
