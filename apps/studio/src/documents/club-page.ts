import { HeartIcon } from '@sanity/icons/Heart';
import type { CustomValidatorResult } from 'sanity';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
	defineTitleField,
	downloadsField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/** Name, label for the editor and proposal of each heading and note of the page. */
const headings = [
	['executive', 'Überschrift des geschäftsführenden Vorstands', 'Geschäftsführender Vorstand'],
	['board', 'Überschrift des Vorstands', 'Vorstand'],
	['contacts', 'Überschrift der Ansprechpersonen', 'Ansprechpersonen'],
	['vacant', 'Hinweis bei unbesetzter Aufgabe', 'Zurzeit nicht besetzt'],
	['questions', 'Überschrift der Fragen', 'Häufige Fragen'],
	['downloads', 'Überschrift der Downloads', 'Downloads'],
] as const;

const firstYear = 1900;
const recommendedStations = 4;
const requireHeading = requireGerman('Mit Stationen ist die Überschrift erforderlich.');

/**
 * Checks that the history has a heading as soon as it has a station.
 *
 * @param value - The heading.
 * @param context - The validation context.
 * @param context.parent - The history.
 * @returns `true` or the message for the editor.
 */
export function validateHistoryTitle(
	value: unknown,
	{ parent }: { parent?: unknown },
): CustomValidatorResult {
	const hasStations =
		typeof parent === 'object' &&
		parent !== null &&
		'stations' in parent &&
		Array.isArray(parent.stations) &&
		parent.stations.length > 0;

	return hasStations ? requireHeading(value) : true;
}

const historyField = defineField({
	description:
		'Der Zeitstrahl unter „Über uns“. Ohne Stationen erscheint er nicht. Nur Stationen eintragen, die der Vorstand bestätigt hat.',
	fields: [
		defineField({
			name: 'title',
			title: 'Überschrift',
			type: 'localeString',
			validation: (rule) => rule.custom(validateHistoryTitle),
		}),
		defineField({
			description: 'Die Website sortiert die Stationen nach dem Jahr.',
			name: 'stations',
			of: [
				defineArrayMember({
					fields: [
						defineField({
							name: 'year',
							title: 'Jahr',
							type: 'number',
							validation: (rule) => [
								rule.required().error('Das Jahr ist erforderlich.'),
								rule
									.integer()
									.min(firstYear)
									.max(new Date().getFullYear())
									.error(
										'Bitte ein Jahr mit vier Ziffern eintragen, das nicht in der Zukunft liegt.',
									),
							],
						}),
						defineField({
							name: 'title',
							title: 'Titel',
							type: 'localeString',
							validation: (rule) => rule.custom(requireGerman('Der Titel ist erforderlich.')),
						}),
						defineField({
							description: 'Ein bis zwei Sätze.',
							name: 'text',
							title: 'Text',
							type: 'localeText',
							validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
						}),
						defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
					],
					name: 'station',
					preview: { select: { media: 'photo', subtitle: 'year', title: 'title.de' } },
					title: 'Station',
					type: 'object',
				}),
			],
			title: 'Stationen',
			type: 'array',
			validation: (rule) =>
				rule.min(recommendedStations).warning('Der Zeitstrahl wirkt erst ab vier Stationen.'),
		}),
	],
	group: 'history',
	name: 'history',
	title: 'Geschichte',
	type: 'object',
});

/** The page about the club: who we are, the board, the contact persons and the downloads. */
export const clubPage = defineType({
	fields: [
		...[defineTitleField('Titel'), teaserField, heroField].map((field) => ({
			...field,
			group: 'content',
		})),
		defineField({
			description:
				'Der Abschnitt „Über uns“, unter dem Einstieg. Überschriften gehören in den Text. Darf leer bleiben.',
			group: 'content',
			name: 'body',
			title: 'Über uns',
			type: 'localeRichText',
		}),
		historyField,
		{ ...questionsField, group: 'content' },
		{ ...searchField, group: 'content' },
		{
			...downloadsField,
			description: 'Zum Beispiel Satzung und Ordnungen.',
			group: 'content',
		},
		defineLabelsField({
			description:
				'Der Vorstand und die Ansprechpersonen kommen aus den „Ressorts“ und den Zuordnungen der Personen.',
			fields: headings.map(([name, title, proposal]) => defineLabel(name, title, proposal)),
			group: 'headings',
			title: 'Überschriften',
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'content', title: 'Inhalt' },
		{ name: 'history', title: 'Geschichte' },
		{ name: 'headings', title: 'Überschriften' },
	],
	icon: HeartIcon,
	name: 'clubPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Verein',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
