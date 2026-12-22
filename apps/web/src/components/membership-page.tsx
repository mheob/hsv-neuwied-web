import type { ReactNode } from 'react';

import type { Locale } from '../i18n/config.ts';
import { type Localized, localize } from '../sanity/localize.ts';
import type { MembershipPageQueryResult } from '../sanity/types.generated.ts';
import { DownloadList } from './download-list.tsx';
import { QuestionList } from './question-list.tsx';
import { RichText } from './rich-text.tsx';

export type MembershipContent = NonNullable<MembershipPageQueryResult>;

export interface MembershipPageProps {
	locale: Locale;
	page: MembershipContent;
}

interface SectionProps {
	children: ReactNode;
	heading: string | undefined;
	/** The name a link can jump to. */
	id: string;
}

function Section({ children, heading, id }: Readonly<SectionProps>) {
	return (
		<section className="scroll-mt-6" id={id}>
			{heading === undefined ? null : (
				<h2 className="headline-block text-heading mb-5 wrap-break-word hyphens-auto">{heading}</h2>
			)}
			{children}
		</section>
	);
}

function Steps({ locale, steps }: Readonly<{ locale: Locale; steps: MembershipContent['steps'] }>) {
	if (steps === null || steps.length === 0) {
		return null;
	}

	return (
		<div className="page-container pt-12 md:pt-18">
			<ol className="grid grid-cols-[repeat(auto-fit,minmax(min(14rem,100%),1fr))] gap-5">
				{steps.map((step, index) => (
					<li key={localize(step, locale)} className="border-accent border-l-4 pl-4">
						<span
							aria-hidden="true"
							className="font-display text-heading-l text-eyebrow block font-extrabold italic"
						>
							{index + 1}
						</span>
						<span className="text-heading font-medium">{localize(step, locale)}</span>
					</li>
				))}
			</ol>
		</div>
	);
}

function Fees({ locale, page }: Readonly<MembershipPageProps>) {
	const { fees, feesNote, labels } = page;
	if (fees === null || fees.length === 0) {
		return null;
	}

	const heading = localize(labels?.fees, locale);
	const note = localize(feesNote, locale);

	return (
		<Section heading={heading} id="beitraege">
			<table aria-label={heading} className="w-full border-collapse">
				<tbody>
					{fees.map(({ _key, amount, label }) => (
						<tr key={_key} className="border-line border-b">
							<th className="py-2 pr-4 text-left font-medium" scope="row">
								{localize(label, locale)}
							</th>
							<td className="py-2 text-right align-top">{localize(amount, locale)}</td>
						</tr>
					))}
				</tbody>
			</table>
			{note === undefined ? null : (
				<p className="text-small text-foreground-muted mt-3 whitespace-pre-line">{note}</p>
			)}
		</Section>
	);
}

function hasText(content: Localized<unknown> | null | undefined, locale: Locale): boolean {
	return localize(content, locale) !== undefined;
}

/**
 * The way into the club below the opening of the page: the steps, then trial training and handing in
 * the application beside the forms and fees, then the questions. Empty parts are left out.
 *
 * @param props - The component props.
 * @param props.locale - The locale of the current page.
 * @param props.page - The page from Sanity.
 * @returns The rendered sections.
 */
export function MembershipPage({ locale, page }: Readonly<MembershipPageProps>) {
	const { downloads, handIn, labels, questions, steps, trial } = page;

	return (
		<>
			<Steps locale={locale} steps={steps} />
			<div className="page-container flex flex-col gap-12 py-12 md:py-18">
				<div className="flex flex-wrap items-start gap-12">
					<div className="flex min-w-0 flex-[999_1_30rem] flex-col gap-10">
						{hasText(trial, locale) && (
							<Section heading={localize(labels?.trial, locale)} id="probetraining">
								<RichText content={trial} locale={locale} />
							</Section>
						)}
						{hasText(handIn, locale) && (
							<Section heading={localize(labels?.handIn, locale)} id="abgabe">
								<RichText content={handIn} locale={locale} />
							</Section>
						)}
					</div>
					<div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-10">
						{downloads !== null && downloads.length > 0 && (
							<Section heading={localize(labels?.forms, locale)} id="antrag">
								<DownloadList downloads={downloads} locale={locale} />
							</Section>
						)}
						<Fees locale={locale} page={page} />
					</div>
				</div>
				{questions !== null && questions.length > 0 && (
					<div className="max-w-220">
						<Section heading={localize(labels?.questions, locale)} id="fragen">
							<QuestionList locale={locale} questions={questions} />
						</Section>
					</div>
				)}
			</div>
		</>
	);
}
