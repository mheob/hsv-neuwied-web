import type { ComponentType } from 'react';
import { defineField, defineType, type FieldDefinition, type SchemaTypeDefinition } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	searchField,
	teaserField,
} from './fields.ts';
import { validateReview } from './review.ts';
import { requireGerman } from './validation.ts';

interface FormText {
	description?: string;
	/** What a new document starts with. */
	initial?: string;
	name: string;
	title: string;
}

interface FormPage {
	/** The first text of the button that sends the form. */
	button: string;
	/** More fields of the form, after the texts every form has. */
	fields: FieldDefinition[];
	/** The first heading above the form. */
	heading: string;
	/** The first heading of the help. */
	help: string;
	/** What the help is good for, as the end of the sentence „Zum Beispiel, …“. */
	helpExample: string;
	icon: ComponentType;
	name: string;
	title: string;
}

/**
 * Defines a required heading of a form.
 *
 * @param text - The name, the title and the first text of the field
 * @returns The field
 */
export function defineFormHeading({ initial, name, title }: FormText): FieldDefinition {
	return defineField({
		initialValue: { de: initial },
		name,
		title,
		type: 'localeString',
		validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
	});
}

/**
 * Defines a required text of a form, with links and lists.
 *
 * @param text - The name, the title and the description of the field
 * @returns The field
 */
export function defineFormText({ description, name, title }: FormText): FieldDefinition {
	return defineField({
		description,
		name,
		title,
		type: 'localeRichText',
		validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
	});
}

/**
 * Defines a page with a form, and help and questions beside it. The labels of the fields of the form
 * live in the code of the website.
 *
 * @param page - What differs from page to page
 * @returns The document type
 */
export function defineFormPage({
	button,
	fields,
	heading,
	help,
	helpExample,
	icon,
	name,
	title,
}: FormPage): SchemaTypeDefinition<'document'> & { fields: FieldDefinition[] } {
	return defineType({
		fields: [
			{ ...defineTitleField('Titel'), group: 'page' },
			{ ...teaserField, group: 'page' },
			{ ...heroField, group: 'page' },
			{ ...searchField, group: 'page' },
			defineField({
				fields: [
					defineFormHeading({ initial: heading, name: 'title', title: 'Überschrift' }),
					defineField({
						initialValue: { de: button },
						name: 'button',
						title: 'Button',
						type: 'localeString',
						validation: (rule) => rule.custom(requireGerman('Der Button ist erforderlich.')),
					}),
					defineField({
						description: 'Steht über dem Button und verlinkt die Datenschutzerklärung.',
						name: 'privacyNote',
						title: 'Hinweis zum Datenschutz',
						type: 'localeRichText',
						validation: (rule) =>
							rule.custom(requireGerman('Der Hinweis zum Datenschutz ist erforderlich.')),
					}),
					...fields,
				],
				group: 'form',
				name: 'form',
				title: 'Texte des Formulars',
				type: 'object',
				validation: (rule) => rule.required().error('Die Texte des Formulars sind erforderlich.'),
			}),
			defineField({
				description: `Steht neben dem Formular, auf dem Handy darüber. Zum Beispiel, ${helpExample}`,
				group: 'help',
				name: 'help',
				title: 'Hilfe',
				type: 'localeRichText',
			}),
			{
				...questionsField,
				description: 'Stehen neben dem Formular, auf dem Handy darunter.',
				group: 'help',
			},
			defineLabelsField({
				fields: [
					defineLabel('help', 'Überschrift der Hilfe', help),
					defineLabel('questions', 'Überschrift der Fragen', 'Häufige Fragen'),
				],
				group: 'help',
				title: 'Überschriften',
			}),
			reviewField,
		],
		groups: [
			{ default: true, name: 'page', title: 'Seite' },
			{ name: 'form', title: 'Formular' },
			{ name: 'help', title: 'Hilfe' },
		],
		icon,
		name,
		preview: { select: { media: 'hero.photo', title: 'title.de' } },
		title,
		type: 'document',
		validation: (rule) => rule.custom(validateReview),
	});
}
