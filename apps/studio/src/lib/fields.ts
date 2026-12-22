import type { FieldDefinition, FieldDefinitionBase, TypeAliasDefinition } from 'sanity';
import { defineField } from 'sanity';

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
