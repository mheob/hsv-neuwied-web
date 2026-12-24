import { ComposeIcon } from '@sanity/icons/Compose';
import { defineField, defineType } from 'sanity';

import {
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	searchField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/** The application for a membership as a form. The labels of the fields live in the code. */
export const applicationPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'page' },
		{ ...teaserField, group: 'page' },
		{ ...heroField, group: 'page' },
		{ ...questionsField, group: 'page' },
		{ ...searchField, group: 'page' },
		defineField({
			fields: [
				defineField({
					initialValue: { de: 'Dein Antrag' },
					name: 'title',
					title: 'Überschrift',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({
					initialValue: { de: 'Antrag als PDF erstellen' },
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
				defineField({
					initialValue: { de: 'Dein Antrag ist fertig' },
					name: 'resultTitle',
					title: 'Überschrift über dem fertigen PDF',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({
					description: 'Wie es nach dem Ausfüllen weitergeht: drucken, unterschreiben, abgeben.',
					name: 'result',
					title: 'Text zum fertigen PDF',
					type: 'localeRichText',
					validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
				}),
			],
			group: 'form',
			name: 'form',
			title: 'Texte des Formulars',
			type: 'object',
			validation: (rule) => rule.required().error('Die Texte des Formulars sind erforderlich.'),
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'page', title: 'Seite' },
		{ name: 'form', title: 'Formular' },
	],
	icon: ComposeIcon,
	name: 'applicationPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Online-Antrag',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
