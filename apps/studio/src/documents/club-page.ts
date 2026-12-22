import { HeartIcon } from '@sanity/icons/Heart';
import { defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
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
		{ ...questionsField, group: 'content' },
		{
			...downloadsField,
			description: 'Zum Beispiel Satzung und Ordnungen.',
			group: 'content',
		},
		defineLabelsField({
			description: 'Der Vorstand und die Ansprechpersonen kommen aus den „Vereinsrollen“.',
			fields: [
				defineLabel('board', 'Überschrift des Vorstands', 'Vorstand'),
				defineLabel('contacts', 'Überschrift der Ansprechpersonen', 'Ansprechpersonen'),
				defineLabel('vacant', 'Hinweis bei unbesetzter Aufgabe', 'Zurzeit nicht besetzt'),
				defineLabel('questions', 'Überschrift der Fragen', 'Häufige Fragen'),
				defineLabel('downloads', 'Überschrift der Downloads', 'Downloads'),
			],
			group: 'headings',
			title: 'Überschriften',
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'content', title: 'Inhalt' },
		{ name: 'headings', title: 'Überschriften' },
	],
	icon: HeartIcon,
	name: 'clubPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Verein',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
