import { Breadcrumbs, ButtonLink, Facts, Hero } from '@hsv-web/ui';
import type { ReactNode } from 'react';

import type { Locale } from '../i18n/config.ts';
import { useTranslations } from '../i18n/utils.ts';
import {
	type Department,
	getEyebrow,
	getFacts,
	getOfferLabels,
	getOfferTitle,
	type Group,
	type OffersPage,
} from '../offers.ts';
import { getOfferPath, resolveLink } from '../sanity/links.ts';
import { localize } from '../sanity/localize.ts';
import { ContactCards } from './contact-cards.tsx';
import { renderPhoto } from './photo-image.tsx';
import { heroPhotoSizes } from './photo-sizes.ts';
import { RichText } from './rich-text.tsx';

const siblingClassName =
	'font-display text-heading-m text-link hover:text-link-hover font-bold hover:underline';

export interface GroupProfileProps {
	/** The contact form. */
	children?: ReactNode;
	/** The day the page is built. The birth years depend on it. */
	date: Date;
	department: Department;
	group: Group;
	/** Astro also passes empty children, so the page has to tell whether there is a form. */
	hasForm?: boolean;
	locale: Locale;
	page: OffersPage;
}

/**
 * The profile of a team or group: who it is for, when and where it trains and whom to ask.
 *
 * @param props - The component props.
 * @param props.children - The contact form.
 * @param props.date - The day the page is built.
 * @param props.department - The department of the group, with all its groups.
 * @param props.group - The team or group.
 * @param props.hasForm - Whether the contact persons share the section with a form.
 * @param props.locale - The locale of the current page.
 * @param props.page - The texts that all profiles share.
 * @returns The rendered content of the page.
 */
export function GroupProfile({
	children,
	date,
	department,
	group,
	hasForm = false,
	locale,
	page,
}: Readonly<GroupProfileProps>) {
	const t = useTranslations(locale);
	const labels = getOfferLabels(page, locale);
	const context = { date, labels, locale };
	const title = getOfferTitle(group, locale);
	const departmentTitle = getOfferTitle(department, locale);
	const button = resolveLink(page.profileButton, locale);
	const facts = getFacts(group, context);
	const trainingNote = localize(group.trainingNote, locale);
	const hasFacts = facts.length > 0 || trainingNote !== undefined;

	const index = department.groups.findIndex(({ id }) => id === group.id);
	const previous = index > 0 ? department.groups[index - 1] : undefined;
	const next = department.groups[index + 1];

	return (
		<>
			<Breadcrumbs
				items={[
					{
						href: getOfferPath(undefined, locale),
						label: localize(page.title, locale) ?? labels.allOffers,
					},
					{ href: `${getOfferPath(undefined, locale)}#${department.slug}`, label: departmentTitle },
					{ label: title },
				]}
				label={t('offers.breadcrumbs')}
			/>
			<Hero
				eyebrow={getEyebrow(group, departmentTitle, context)}
				lead={localize(group.teaser, locale) ?? ''}
				photo={renderPhoto(group.photo, locale, { isPriority: true, sizes: heroPhotoSizes })}
				title={title}
			>
				<ButtonLink href="#kontakt">{labels.contactButton}</ButtonLink>
				{button === undefined ? null : (
					<ButtonLink href={button.href} variant="outline">
						{button.label}
					</ButtonLink>
				)}
			</Hero>
			{hasFacts ? (
				<section aria-labelledby="eckdaten-titel" className="page-container py-18">
					<h2 className="headline-section text-heading mb-6" id="eckdaten-titel">
						{labels.facts}
					</h2>
					<Facts items={facts} />
					{trainingNote === undefined ? null : (
						<p className="text-foreground-soft mt-8 max-w-180 whitespace-pre-line">
							{trainingNote}
						</p>
					)}
				</section>
			) : null}
			{localize(group.description, locale) === undefined ? null : (
				<div className={hasFacts ? 'page-container pb-18' : 'page-container py-18'}>
					<div className="max-w-180">
						<RichText content={group.description} locale={locale} />
					</div>
				</div>
			)}
			<section aria-labelledby="kontakt-titel" className="bg-surface-subtle" id="kontakt">
				<div
					className={`page-container py-18 ${hasForm ? 'grid items-start gap-12 lg:grid-cols-[1fr_1.6fr]' : ''}`}
				>
					<div>
						<h2 className="headline-block text-heading mb-5" id="kontakt-titel">
							{labels.contacts}
						</h2>
						<div className={hasForm ? 'grid gap-4' : 'grid gap-4 md:grid-cols-2'}>
							<ContactCards contacts={group.contacts} fallbackEmail={group.email} locale={locale} />
						</div>
					</div>
					{children}
				</div>
			</section>
			<nav
				aria-label={t('offers.moreOffers')}
				className="page-container grid items-center gap-4 pt-10 pb-16 sm:grid-cols-[1fr_auto_1fr]"
			>
				{previous === undefined ? null : (
					<a className={siblingClassName} href={getOfferPath(previous.slug, locale)}>
						<span aria-hidden="true">{'← '}</span>
						{getOfferTitle(previous, locale)}
					</a>
				)}
				<a
					className="text-link hover:text-link-hover font-medium underline underline-offset-2 sm:col-start-2"
					href={getOfferPath(undefined, locale)}
				>
					{labels.allOffers}
				</a>
				{next === undefined ? null : (
					<a
						className={`${siblingClassName} sm:col-start-3 sm:text-right`}
						href={getOfferPath(next.slug, locale)}
					>
						{getOfferTitle(next, locale)}
						<span aria-hidden="true">{' →'}</span>
					</a>
				)}
			</nav>
		</>
	);
}
