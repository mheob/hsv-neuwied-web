import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import type { PreviewValue } from 'sanity';
import { defineArrayMember, defineField, defineType } from 'sanity';

import { formatDate } from '../lib/dates.ts';
import {
	boardTopicField,
	defineTitleField,
	reviewField,
	slugField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

interface NewsPreview {
	media?: PreviewValue['media'];
	publishedAt?: string;
	title?: string;
}

export const newsArticle = defineType({
	fields: [
		defineTitleField('Überschrift'),
		slugField,
		defineField({
			description: 'Bestimmt die Reihenfolge und steht über der Meldung.',
			initialValue: () => new Date().toISOString(),
			name: 'publishedAt',
			title: 'Datum',
			type: 'datetime',
			validation: (rule) => rule.required().error('Das Datum ist erforderlich.'),
		}),
		teaserField,
		defineField({
			description: 'Nur Personen mit dem Schalter „Schreibt Meldungen“.',
			name: 'author',
			options: { disableNew: true, filter: 'isAuthor == true' },
			title: 'Autor',
			to: [{ type: 'person' }],
			type: 'reference',
		}),
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineField({
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
			validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
		}),
		defineField({
			description: 'Die Meldung erscheint dann auch dort.',
			name: 'relatedTo',
			of: [
				defineArrayMember({ to: [{ type: 'department' }, { type: 'group' }], type: 'reference' }),
			],
			title: 'Gehört zu',
			type: 'array',
			validation: (rule) => rule.unique(),
		}),
		searchField,
		boardTopicField,
		reviewField,
	],
	icon: DocumentTextIcon,
	name: 'newsArticle',
	orderings: [
		{
			by: [{ direction: 'desc', field: 'publishedAt' }],
			name: 'publishedAt',
			title: 'Neueste zuerst',
		},
	],
	preview: {
		prepare: ({ media, publishedAt, title }: NewsPreview) => ({
			media,
			subtitle: formatDate(publishedAt),
			title,
		}),
		select: { media: 'photo', publishedAt: 'publishedAt', title: 'title.de' },
	},
	title: 'Meldung',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
