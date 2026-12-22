import { OfferCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import {
	type Department,
	getOfferCard,
	getOfferLabels,
	getOfferTitle,
	type OfferContext,
	type OffersPage,
	offersPlace,
} from '../offers.ts';
import { localize } from '../sanity/localize.ts';
import { ContactCards } from './contact-cards.tsx';
import { PageHero } from './page-hero.tsx';
import { renderPhoto } from './photo-image.tsx';
import { offerPhotoSizes } from './photo-sizes.ts';
import { QuestionList } from './question-list.tsx';
import { RichText } from './rich-text.tsx';

interface DepartmentSectionProps {
	context: OfferContext;
	department: Department;
}

function DepartmentSection({ context, department }: Readonly<DepartmentSectionProps>) {
	const { locale } = context;
	const { contacts, groups, photo, slug, teaser } = department;
	const title = getOfferTitle(department, locale);

	return (
		<section aria-labelledby={`${slug}-titel`} className="page-container py-12" id={slug}>
			<h2 className="headline-section text-heading" id={`${slug}-titel`}>
				{title}
			</h2>
			<p className="text-lead text-foreground-soft mt-4 max-w-180 whitespace-pre-line">
				{localize(teaser, locale)}
			</p>
			{groups.length === 0 ? null : (
				<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
					{groups.map((group) => (
						<OfferCard
							key={group.id}
							{...getOfferCard(group, title, context)}
							photo={renderPhoto(group.photo ?? photo, locale, { sizes: offerPhotoSizes })}
						/>
					))}
				</div>
			)}
			{contacts === null || contacts.length === 0 ? null : (
				<div className="bg-surface-subtle mt-6 grid gap-4 p-4 md:grid-cols-2 md:p-6">
					<ContactCards contacts={contacts} locale={locale} />
				</div>
			)}
		</section>
	);
}

export interface OffersOverviewProps {
	/** The day the page is built. The birth years depend on it. */
	date: Date;
	departments: Department[];
	locale: Locale;
	page: OffersPage;
}

/**
 * All offers of the club, one section per department.
 *
 * @param props - The component props.
 * @param props.date - The day the page is built.
 * @param props.departments - The departments with their teams and groups.
 * @param props.locale - The locale of the current page.
 * @param props.page - The texts of the page.
 * @returns The rendered content of the page.
 */
export function OffersOverview({ date, departments, locale, page }: Readonly<OffersOverviewProps>) {
	const { body, questions } = page;
	const context = { date, labels: getOfferLabels(page, locale), locale };

	return (
		<>
			<PageHero content={page.hero} locale={locale} place={offersPlace} />
			{localize(body, locale) === undefined ? null : (
				<div className="page-container pt-18">
					<div className="max-w-180">
						<RichText content={body} locale={locale} />
					</div>
				</div>
			)}
			<div className="py-6">
				{departments.map((department) => (
					<DepartmentSection key={department.id} context={context} department={department} />
				))}
			</div>
			{questions === null || questions.length === 0 ? null : (
				<section aria-labelledby="fragen-titel" className="page-container pb-18">
					<h2 className="headline-section text-heading mb-5" id="fragen-titel">
						{context.labels.questions}
					</h2>
					<div className="max-w-220">
						<QuestionList locale={locale} questions={questions} />
					</div>
				</section>
			)}
		</>
	);
}
