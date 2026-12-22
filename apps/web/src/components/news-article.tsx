import { Breadcrumbs, TextLink } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { useTranslations } from '../i18n/utils.ts';
import { type Article, formatNewsDate, getNewsCategory } from '../news.ts';
import { getNewsPath } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { requireContent } from '../sanity/require-content.ts';
import { PhotoFigure, RichText } from './rich-text.tsx';

export interface NewsArticleProps {
	article: Article;
	locale: Locale;
	/** The name of the overview; without it there is no page to lead back to. */
	overviewTitle: string | undefined;
	/** Where editors find the message in the Studio, for the message when content is missing. */
	place: string;
}

/**
 * One message: date and heading on the dark blue area, then photo and text.
 *
 * @param props - The component props.
 * @param props.article - The message from Sanity.
 * @param props.locale - The locale of the current page.
 * @param props.overviewTitle - The name of the overview.
 * @param props.place - Where editors find the message in the Studio.
 * @returns The rendered page.
 */
export function NewsArticle({ article, locale, overviewTitle, place }: Readonly<NewsArticleProps>) {
	const t = useTranslations(locale);
	const title = requireContent(localize(article.title, locale), `${place} → „Überschrift“`);
	const publishedAt = requireContent(article.publishedAt, `${place} → „Datum“`);
	requireContent(localize(article.body, locale), `${place} → „Text“`);
	const { date, dateTime } = formatNewsDate(publishedAt, locale);
	const category = getNewsCategory(article, locale);
	const overview = getNewsPath(undefined, locale);

	return (
		<article>
			{overviewTitle === undefined ? null : (
				<Breadcrumbs
					items={[{ href: overview, label: overviewTitle }, { label: title }]}
					label={t('news.breadcrumbs')}
				/>
			)}
			<div className="night-area">
				<div className="page-container py-12 md:py-18">
					<p className="eyebrow-small text-eyebrow mb-3">
						{category === undefined ? null : `${category} · `}
						<time dateTime={dateTime}>{date}</time>
					</p>
					<h1 className="headline-section max-w-220 wrap-break-word hyphens-auto">{title}</h1>
				</div>
			</div>
			<div className="page-container py-12 md:py-18">
				<div className="flex max-w-180 flex-col gap-10">
					<PhotoFigure locale={locale} photo={article.photo} />
					<RichText content={article.body} locale={locale} />
					{overviewTitle === undefined ? null : (
						<p>
							<TextLink href={overview}>{t('news.all')}</TextLink>
						</p>
					)}
				</div>
			</div>
		</article>
	);
}
