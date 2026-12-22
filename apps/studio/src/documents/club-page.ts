import { HeartIcon } from '@sanity/icons/Heart';
import { defineType } from 'sanity';

import {
	defineLabelsField,
	defineOpeningFields,
	downloadsField,
	questionsField,
	reviewField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

/** The page about the club: who we are, the board, the contact persons and the downloads. */
export const clubPage = defineType({
	fields: [
		...defineOpeningFields('content', {
			description:
				'Der Abschnitt „Über uns“, unter dem Einstieg. Überschriften gehören in den Text. Darf leer bleiben.',
			title: 'Über uns',
		}),
		{ ...questionsField, group: 'content' },
		{
			...downloadsField,
			description: 'Zum Beispiel Satzung und Ordnungen.',
			group: 'content',
		},
		defineLabelsField(
			'labels',
			[
				['board', 'Überschrift des Vorstands', 'Vorstand'],
				['contacts', 'Überschrift der Ansprechpersonen', 'Ansprechpersonen'],
				['vacant', 'Hinweis bei unbesetzter Aufgabe', 'Zurzeit nicht besetzt'],
				['questions', 'Überschrift der Fragen', 'Häufige Fragen'],
				['downloads', 'Überschrift der Downloads', 'Downloads'],
			],
			'Überschriften der Abschnitte. Der Vorstand und die Ansprechpersonen kommen aus den „Vereinsrollen“.',
		),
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
