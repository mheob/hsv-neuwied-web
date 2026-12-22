import { NewsCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { useTranslations } from '../i18n/utils.ts';
import {
	type Article,
	formatNewsDate,
	getNewsCategory,
	type NewsPage,
	newsPlace,
} from '../news.ts';
import { getNewsPath } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { DownloadList } from './download-list.tsx';
import { PageHero } from './page-hero.tsx';
import { renderPhoto } from './photo-image.tsx';
import { QuestionList } from './question-list.tsx';
import { RichText } from './rich-text.tsx';

const cardPhotoSizes = '(min-width: 64rem) 25rem, (min-width: 40rem) 50vw, 100vw';

export interface NewsOverviewProps {
	articles: Article[];
	locale: Locale;
	page: NewsPage;
}

/**
 * The page „Aktuelles“: the messages of the club, the newest first. Where else news appear, e.g.
 * social media, is up to the editors: the buttons of the hero and the text of the page.
 *
 * @param props - The component props.
 * @param props.articles - The messages in their order.
 * @param props.locale - The locale of the current page.
 * @param props.page - The texts of the page.
 * @returns The rendered content of the page.
 */
export function NewsOverview({ articles, locale, page }: Readonly<NewsOverviewProps>) {
	const t = useTranslations(locale);
	const { body, downloads, hero, questions } = page;
	const hasExtras = (questions?.length ?? 0) > 0 || (downloads?.length ?? 0) > 0;

	return (
		<>
			<PageHero content={hero} locale={locale} place={newsPlace} />
			{localize(body, locale) === undefined ? null : (
				<div className="page-container pt-12 md:pt-18">
					<div className="max-w-180">
						<RichText content={body} locale={locale} />
					</div>
				</div>
			)}
			<section aria-labelledby="meldungen-titel" className="page-container py-12 md:py-18">
				<h2 className="sr-only" id="meldungen-titel">
					{t('news.listHeading')}
				</h2>
				{articles.length === 0 ? (
					<p className="text-foreground-soft">{t('news.empty')}</p>
				) : (
					<ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
						{articles.map((article) => (
							<li key={article.id}>
								<NewsCard
									{...formatNewsDate(article.publishedAt ?? '', locale)}
									category={getNewsCategory(article, locale)}
									href={getNewsPath(article.slug ?? undefined, locale)}
									photo={renderPhoto(article.photo, locale, { sizes: cardPhotoSizes })}
									teaser={localize(article.teaser, locale) ?? ''}
									title={localize(article.title, locale) ?? ''}
								/>
							</li>
						))}
					</ul>
				)}
			</section>
			{hasExtras ? (
				<div className="page-container pb-12 md:pb-18">
					<div className="flex max-w-180 flex-col gap-10">
						{questions !== null && questions.length > 0 ? (
							<QuestionList locale={locale} questions={questions} />
						) : null}
						<DownloadList downloads={downloads} locale={locale} />
					</div>
				</div>
			) : null}
		</>
	);
}
