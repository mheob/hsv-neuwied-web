import { FaqItem } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { localize } from '../sanity/localize.ts';
import type { TextPagesQueryResult } from '../sanity/types.generated.ts';
import { RichText } from './rich-text.tsx';

export interface QuestionListProps {
	locale: Locale;
	questions: NonNullable<TextPagesQueryResult[number]['questions']>;
}

/**
 * The questions of a page, each opens its answer.
 *
 * @param props - The component props.
 * @param props.locale - The locale of the current page.
 * @param props.questions - The questions from Sanity.
 * @returns The rendered list.
 */
export function QuestionList({ locale, questions }: Readonly<QuestionListProps>) {
	return (
		<div>
			{questions.map(({ _key, answer, question }) => (
				<FaqItem key={_key} question={localize(question, locale) ?? ''}>
					<RichText content={answer} locale={locale} />
				</FaqItem>
			))}
		</div>
	);
}
