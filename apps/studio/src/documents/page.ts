import { DocumentIcon } from '@sanity/icons/Document';
import { defineField, defineType } from 'sanity';

import {
	boardTopicField,
	defineTitleField,
	downloadsField,
	questionsField,
	reviewField,
	slugField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/** A page that mostly consists of text, e.g. „Über uns“, „Ehrenamt“ or „Impressum“. */
export const page = defineType({
	fields: [
		defineTitleField('Titel'),
		slugField,
		defineField({
			description: 'Die kleine Zeile über der Überschrift, z. B. „Rechtliches“.',
			name: 'eyebrow',
			title: 'Dachzeile',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Dachzeile ist erforderlich.')),
		}),
		teaserField,
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineField({
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
			validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
		}),
		questionsField,
		downloadsField,
		boardTopicField,
		searchField,
		reviewField,
	],
	icon: DocumentIcon,
	name: 'page',
	preview: { select: { media: 'photo', subtitle: 'slug.current', title: 'title.de' } },
	title: 'Seite',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
