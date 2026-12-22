import { DocumentIcon } from '@sanity/icons/Document';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	boardTopicField,
	defineTitleField,
	reviewField,
	slugField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/** A page that mostly consists of text, e.g. „Über uns“, „Ehrenamt“ or „Impressum“. */
export const page = defineType({
	fields: [
		defineTitleField('Titel'),
		slugField,
		teaserField,
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineField({
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
			validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
		}),
		defineField({
			name: 'questions',
			of: [defineArrayMember({ type: 'question' })],
			title: 'Häufige Fragen',
			type: 'array',
		}),
		defineField({
			name: 'downloads',
			of: [defineArrayMember({ to: [{ type: 'download' }], type: 'reference' })],
			title: 'Downloads',
			type: 'array',
			validation: (rule) => rule.unique(),
		}),
		boardTopicField,
		reviewField,
	],
	icon: DocumentIcon,
	name: 'page',
	preview: { select: { media: 'photo', subtitle: 'slug.current', title: 'title.de' } },
	title: 'Seite',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
