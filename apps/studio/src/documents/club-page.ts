import { HeartIcon } from '@sanity/icons/Heart';
import { defineField, defineType } from 'sanity';

import {
	defineLabelField,
	defineTitleField,
	downloadsField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

/** The page about the club: who we are, the board, the contact persons and the downloads. */
export const clubPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'content' },
		{ ...teaserField, group: 'content' },
		{ ...heroField, group: 'content' },
		defineField({
			description:
				'Der Abschnitt „Über uns“, unter dem Einstieg. Überschriften gehören in den Text. Darf leer bleiben.',
			group: 'content',
			name: 'body',
			title: 'Über uns',
			type: 'localeRichText',
		}),
		{ ...questionsField, group: 'content' },
		{
			...downloadsField,
			description: 'Zum Beispiel Satzung und Ordnungen.',
			group: 'content',
		},
		defineField({
			description:
				'Überschriften der Abschnitte. Der Vorstand und die Ansprechpersonen kommen aus den „Vereinsrollen“.',
			fields: [
				defineLabelField('board', 'Überschrift des Vorstands', 'Vorstand'),
				defineLabelField('contacts', 'Überschrift der Ansprechpersonen', 'Ansprechpersonen'),
				defineLabelField('vacant', 'Hinweis bei unbesetzter Aufgabe', 'Zurzeit nicht besetzt'),
				defineLabelField('questions', 'Überschrift der Fragen', 'Häufige Fragen'),
				defineLabelField('downloads', 'Überschrift der Downloads', 'Downloads'),
			],
			group: 'labels',
			name: 'labels',
			title: 'Beschriftungen',
			type: 'object',
			validation: (rule) => rule.required().error('Die Beschriftungen sind erforderlich.'),
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'content', title: 'Inhalt' },
		{ name: 'labels', title: 'Beschriftungen' },
	],
	icon: HeartIcon,
	name: 'clubPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Verein',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
