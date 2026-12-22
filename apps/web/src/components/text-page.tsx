import { FaqItem, TextLink } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { localize } from '../sanity/localize.ts';
import { requireContent } from '../sanity/require-content.ts';
import type { TextPagesQueryResult } from '../sanity/types.generated.ts';
import { PhotoFigure, RichText } from './rich-text.tsx';

export type TextPageContent = TextPagesQueryResult[number];

export interface TextPageProps {
	content: TextPageContent;
	locale: Locale;
	/** Where editors find the page in the Studio, for the message when content is missing. */
	place: string;
}

/**
 * A page that mostly consists of text: the heading on the dark blue area, then photo, text, questions
 * and downloads.
 *
 * @param props - The component props.
 * @param props.content - The page from Sanity.
 * @param props.locale - The locale of the current page.
 * @param props.place - Where editors find the page in the Studio.
 * @returns The rendered page.
 */
export function TextPage({ content, locale, place }: Readonly<TextPageProps>) {
	const { body, downloads, photo, questions, title } = content;
	const heading = requireContent(localize(title, locale), `${place} → „Titel“`);
	requireContent(localize(body, locale), `${place} → „Text“`);

	return (
		<>
			<div className="night-area">
				<div className="page-container py-12 md:py-18">
					<h1 className="headline-section wrap-break-word hyphens-auto">{heading}</h1>
				</div>
			</div>
			<div className="page-container py-12 md:py-18">
				<div className="flex max-w-180 flex-col gap-10">
					<PhotoFigure locale={locale} photo={photo} />
					<RichText content={body} locale={locale} />
					{questions === null || questions.length === 0 ? null : (
						<div>
							{questions.map(({ _key, answer, question }) => (
								<FaqItem key={_key} question={localize(question, locale) ?? ''}>
									<RichText content={answer} locale={locale} />
								</FaqItem>
							))}
						</div>
					)}
					{downloads === null || downloads.length === 0 ? null : (
						<ul className="flex flex-col gap-4">
							{downloads.map(({ description, id, title: name, url }) =>
								url === null ? null : (
									<li key={id}>
										<TextLink href={url}>{localize(name, locale)}</TextLink>
										<p className="text-foreground-soft">{localize(description, locale)}</p>
									</li>
								),
							)}
						</ul>
					)}
				</div>
			</div>
		</>
	);
}
