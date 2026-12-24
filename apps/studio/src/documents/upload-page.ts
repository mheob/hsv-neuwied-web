import { UploadIcon } from '@sanity/icons/Upload';
import { defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	searchField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/** Hands in the signed application and the passport photo. The labels of the fields live in the code. */
export const uploadPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'page' },
		{ ...teaserField, group: 'page' },
		{ ...heroField, group: 'page' },
		{ ...searchField, group: 'page' },
		defineField({
			fields: [
				defineField({
					initialValue: { de: 'Unterschriebenen Antrag hochladen' },
					name: 'title',
					title: 'Überschrift',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({
					initialValue: { de: 'Antrag hochladen' },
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
					initialValue: { de: 'Dein Antrag ist angekommen' },
					name: 'successTitle',
					title: 'Überschrift nach dem Hochladen',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({
					description: 'Wie es nach dem Hochladen weitergeht.',
					name: 'success',
					title: 'Text nach dem Hochladen',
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
		defineField({
			description:
				'Steht neben dem Formular, auf dem Handy darüber. Zum Beispiel, worauf es beim Fotografieren ankommt.',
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
				defineLabel('help', 'Überschrift der Hilfe', 'So gelingt es'),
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
	icon: UploadIcon,
	name: 'uploadPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Antrag hochladen',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
