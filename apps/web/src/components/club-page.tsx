import { PersonCard } from '@hsv-web/ui';

import type { Locale } from '../i18n/config.ts';
import { localize } from '../sanity/localize.ts';
import { requireContent } from '../sanity/require-content.ts';
import type { ClubQueryResult } from '../sanity/types.generated.ts';
import { DownloadList } from './download-list.tsx';
import { PageHero } from './page-hero.tsx';
import { renderPhoto } from './photo-image.tsx';
import { QuestionList } from './question-list.tsx';
import { RichText } from './rich-text.tsx';

export type ClubPageContent = NonNullable<ClubQueryResult['page']>;
export type ClubRole = ClubQueryResult['roles'][number];

/** Where editors find the page in the Studio. */
export const clubPlace = '„Startseite und Hauptseiten“ → „Verein“';

interface RoleSectionProps {
	id: string;
	locale: Locale;
	roles: ClubRole[];
	title: string;
	vacant: string;
}

/**
 * The roles of one area, one card per person. A role nobody holds still shows its address.
 *
 * @param props - The component props.
 * @param props.id - The name of the section, for links to it.
 * @param props.locale - The locale of the current page.
 * @param props.roles - The roles of the area.
 * @param props.title - The heading.
 * @param props.vacant - The note on a role nobody holds.
 * @returns The rendered section, or nothing without roles.
 */
function RoleSection({ id, locale, roles, title, vacant }: Readonly<RoleSectionProps>) {
	if (roles.length === 0) {
		return null;
	}

	return (
		<section aria-labelledby={`${id}-titel`} className="page-container py-12" id={id}>
			<h2 className="headline-section text-heading" id={`${id}-titel`}>
				{title}
			</h2>
			<ul className="bg-surface-subtle mt-8 grid gap-4 p-4 md:grid-cols-2 md:p-6">
				{roles.flatMap((role) => {
					const name = localize(role.title, locale) ?? '';
					const description = localize(role.description, locale);
					const persons = role.persons ?? [];
					const holders = persons.length === 0 ? [undefined] : persons;

					return holders.map((person) => (
						<li className="bg-surface-raised" key={`${role.id}-${person?.id ?? 'vacant'}`}>
							<PersonCard
								email={role.email ?? person?.email ?? undefined}
								name={person?.name ?? name}
								photo={renderPhoto(person?.photo ?? null, locale, { sizes: '5.5rem' })}
								role={person === undefined ? vacant : name}
							/>
							{description === undefined ? null : (
								<p className="text-foreground-soft px-5 pb-5 whitespace-pre-line">{description}</p>
							)}
						</li>
					));
				})}
			</ul>
		</section>
	);
}

export interface ClubPageProps {
	locale: Locale;
	page: ClubPageContent;
	roles: ClubRole[];
}

/**
 * The page about the club: the introduction, the board, further contact persons, questions and
 * downloads. A section without content is left out.
 *
 * @param props - The component props.
 * @param props.locale - The locale of the current page.
 * @param props.page - The texts of the page.
 * @param props.roles - The roles of the club in their order.
 * @returns The rendered content of the page.
 * @throws {Error} When a heading is missing.
 */
export function ClubPage({ locale, page, roles }: Readonly<ClubPageProps>) {
	const { body, downloads, hero, labels, questions } = page;
	const place = `${clubPlace} → „Beschriftungen“`;
	const texts = requireContent(labels, place);
	const get = (name: keyof NonNullable<ClubPageContent['labels']>): string =>
		requireContent(localize(texts[name], locale), `${place} (${name})`);
	const vacant = get('vacant');

	return (
		<>
			<PageHero content={hero} locale={locale} place={clubPlace} />
			{localize(body, locale) === undefined ? null : (
				<div className="page-container pt-18" id="ueber-uns">
					<div className="max-w-180">
						<RichText content={body} locale={locale} />
					</div>
				</div>
			)}
			<div className="py-6">
				<RoleSection
					id="vorstand"
					locale={locale}
					roles={roles.filter(({ area }) => area === 'board')}
					title={get('board')}
					vacant={vacant}
				/>
				<RoleSection
					id="ansprechpersonen"
					locale={locale}
					roles={roles.filter(({ area }) => area !== 'board')}
					title={get('contacts')}
					vacant={vacant}
				/>
			</div>
			{questions === null || questions.length === 0 ? null : (
				<section aria-labelledby="fragen-titel" className="page-container pb-18" id="fragen">
					<h2 className="headline-section text-heading mb-5" id="fragen-titel">
						{get('questions')}
					</h2>
					<div className="max-w-220">
						<QuestionList locale={locale} questions={questions} />
					</div>
				</section>
			)}
			{downloads === null || downloads.length === 0 ? null : (
				<section aria-labelledby="downloads-titel" className="page-container pb-18" id="downloads">
					<h2 className="headline-section text-heading mb-5" id="downloads-titel">
						{get('downloads')}
					</h2>
					<div className="max-w-180">
						<DownloadList downloads={downloads} locale={locale} />
					</div>
				</section>
			)}
		</>
	);
}
