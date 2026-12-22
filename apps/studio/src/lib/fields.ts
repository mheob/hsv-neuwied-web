import type { FieldDefinition, FieldDefinitionBase, TypeAliasDefinition } from 'sanity';
import { defineArrayMember, defineField } from 'sanity';

import { requireGerman, validateClubEmail } from './validation.ts';

const maxSlugLength = 96;

type TitleField = FieldDefinitionBase & TypeAliasDefinition<'localeString', undefined>;

/**
 * Defines the required, translated name of a document.
 *
 * @param title - The label for the editor.
 * @returns The field `title`.
 */
export function defineTitleField(title: string): TitleField {
	return defineField({
		name: 'title',
		title,
		type: 'localeString',
		validation: (rule) => rule.custom(requireGerman(`„${title}“ ist erforderlich.`)),
	});
}

/** The last part of the address. All languages share it, English pages only get the prefix `/en/`. */
export const slugField = defineField({
	description:
		'Der letzte Teil der Internetadresse. „Generieren“ bildet ihn aus dem Namen. Nach dem Veröffentlichen möglichst nicht mehr ändern, sonst laufen Links ins Leere.',
	name: 'slug',
	options: { maxLength: maxSlugLength, source: 'title.de' },
	title: 'Adresse der Seite',
	type: 'slug',
	validation: (rule) => rule.required().error('Die Adresse der Seite ist erforderlich.'),
});

/** The short text for cards, search engines and shared links. */
export const teaserField = defineField({
	description:
		'Ein bis zwei Sätze. Sie stehen auf Übersichtskarten und als Beschreibung in Suchmaschinen.',
	name: 'teaser',
	title: 'Kurztext',
	type: 'localeText',
	validation: (rule) => rule.custom(requireGerman('Der Kurztext ist erforderlich.')),
});

export const sortOrderField = defineField({
	description: 'Kleine Zahlen stehen vorne. Ohne Zahl steht der Eintrag am Ende.',
	name: 'sortOrder',
	title: 'Reihenfolge',
	type: 'number',
	validation: (rule) => rule.integer().min(0),
});

export const sortOrderings = [
	{
		by: [
			{ direction: 'asc' as const, field: 'sortOrder', nulls: 'last' as const },
			{ direction: 'asc' as const, field: 'title.de' },
		],
		name: 'sortOrder',
		title: 'Reihenfolge',
	},
];

/**
 * Defines the field for a mail address of the club.
 *
 * @param description - The hint for the editor.
 * @returns The field `email`.
 */
export function defineEmailField(description: string): FieldDefinition<'email'> {
	return defineField({
		description,
		name: 'email',
		title: 'E-Mail-Adresse',
		type: 'email',
		validation: (rule) => rule.custom(validateClubEmail),
	});
}

/** The state of the four-eyes step. Only the button of the step writes it. */
export const reviewField = defineField({
	fields: ['requestedBy', 'requestedAt', 'approvedBy', 'approvedAt', 'fingerprint'].map((name) =>
		defineField({ name, title: name, type: 'string' }),
	),
	hidden: true,
	name: 'review',
	title: 'Freigabe',
	type: 'object',
});

export const boardTopicField = defineField({
	description: 'Vorstandsthemen gibt vor dem Veröffentlichen eine zweite Person frei.',
	initialValue: false,
	name: 'isBoardTopic',
	title: 'Vorstandsthema',
	type: 'boolean',
});

/**
 * Defines a list of links or buttons.
 *
 * @param options - The settings of the field.
 * @param options.description - The hint for the editor.
 * @param options.max - How many links fit.
 * @param options.name - The name of the field.
 * @param options.title - The label for the editor.
 * @returns The field.
 */
export function defineLinksField({
	description,
	max,
	name,
	title,
}: {
	description?: string;
	max: number;
	name: string;
	title: string;
}): FieldDefinition<'array'> {
	return defineField({
		description,
		name,
		of: [defineArrayMember({ type: 'siteLink' })],
		title,
		type: 'array',
		validation: (rule) => rule.max(max).error(`Hier ist Platz für höchstens ${max} Einträge.`),
	});
}

/** The numbered steps of the way into the club. */
export const stepsField = defineField({
	description: 'Die Website nummeriert die Schritte selbst.',
	name: 'steps',
	of: [defineArrayMember({ title: 'Schritt', type: 'localeString' })],
	title: 'Schritte',
	type: 'array',
});

export const questionsField = defineField({
	name: 'questions',
	of: [defineArrayMember({ type: 'question' })],
	title: 'Häufige Fragen',
	type: 'array',
});

export const downloadsField = defineField({
	name: 'downloads',
	of: [defineArrayMember({ to: [{ type: 'download' }], type: 'reference' })],
	title: 'Downloads',
	type: 'array',
	validation: (rule) => rule.unique(),
});

/** Without `required`, Sanity skips the fields inside, so a page could go online with no heading. */
export const heroField = defineField({
	name: 'hero',
	title: 'Einstieg',
	type: 'hero',
	validation: (rule) => rule.required().error('Der Einstieg ist erforderlich.'),
});

/**
 * Defines the fields a page with a fixed address opens with: name, teaser, hero and an optional text.
 *
 * @param group - The group of the fields in the form.
 * @param body - The label and the hint of the text.
 * @param body.description - The hint for the editor.
 * @param body.title - The label for the editor.
 * @returns The fields.
 */
export function defineOpeningFields(
	group: string,
	{ description, title }: { description: string; title: string },
): FieldDefinition[] {
	return [
		{ ...defineTitleField('Titel'), group },
		{ ...teaserField, group },
		{ ...heroField, group },
		defineField({ description, group, name: 'body', title, type: 'localeRichText' }),
	];
}

/** A short text of a page: the name of the field, its label and the German proposal. */
type Label = [name: string, title: string, proposal: string];

/**
 * Defines the short texts of a page, such as its headings. Each starts with a proposal, so the page
 * can go online without filling in all of them.
 *
 * @param group - The group of the field in the form.
 * @param labels - The texts.
 * @param description - The hint for the editor.
 * @returns The field `labels`.
 */
export function defineLabelsField(
	group: string,
	labels: Label[],
	description: string,
): FieldDefinition<'object'> {
	return defineField({
		description,
		fields: labels.map(([name, title, proposal]) =>
			defineField({
				initialValue: { de: proposal },
				name,
				title,
				type: 'localeString',
				validation: (rule) => rule.custom(requireGerman(`„${title}“ ist erforderlich.`)),
			}),
		),
		group,
		name: 'labels',
		title: 'Beschriftungen',
		type: 'object',
		validation: (rule) => rule.required().error('Die Beschriftungen sind erforderlich.'),
	});
}
