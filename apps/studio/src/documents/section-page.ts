import { DashboardIcon } from '@sanity/icons/Dashboard';
import { defineField, defineType } from 'sanity';

import {
	defineTitleField,
	downloadsField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

/**
 * A page with a fixed address that shows a list, e.g. „Aktuelles“ or „Partner“. The entries of the
 * list are documents of their own.
 */
export const sectionPage = defineType({
	fields: [
		defineTitleField('Titel'),
		teaserField,
		heroField,
		defineField({
			description: 'Steht unter dem Einstieg. Darf leer bleiben.',
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
		}),
		questionsField,
		downloadsField,
		searchField,
		reviewField,
	],
	icon: DashboardIcon,
	name: 'sectionPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Übersichtsseite',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
