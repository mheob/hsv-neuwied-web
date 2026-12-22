import { UsersIcon } from '@sanity/icons/Users';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineTitleField,
	reviewField,
	slugField,
	sortOrderField,
	sortOrderings,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

export const department = defineType({
	fields: [
		defineTitleField('Name'),
		{
			...slugField,
			description:
				'Der Name des Abschnitts auf der Seite „Angebote“, für Links wie /angebote#fussball. „Generieren“ bildet ihn aus dem Namen.',
			title: 'Abschnitt der Seite',
		},
		teaserField,
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineField({
			name: 'contacts',
			of: [defineArrayMember({ type: 'contact' })],
			title: 'Ansprechpersonen',
			type: 'array',
		}),
		sortOrderField,
		reviewField,
	],
	icon: UsersIcon,
	name: 'department',
	orderings: sortOrderings,
	preview: { select: { media: 'photo', subtitle: 'teaser.de', title: 'title.de' } },
	title: 'Abteilung',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
