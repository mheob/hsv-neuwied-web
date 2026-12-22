import { UsersIcon } from '@sanity/icons/Users';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineTitleField,
	slugField,
	sortOrderField,
	sortOrderings,
	teaserField,
} from '../lib/fields.ts';

export const department = defineType({
	fields: [
		defineTitleField('Name'),
		slugField,
		teaserField,
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineField({
			name: 'contacts',
			of: [defineArrayMember({ type: 'contact' })],
			title: 'Ansprechpersonen',
			type: 'array',
		}),
		sortOrderField,
	],
	icon: UsersIcon,
	name: 'department',
	orderings: sortOrderings,
	preview: { select: { media: 'photo', subtitle: 'teaser.de', title: 'title.de' } },
	title: 'Abteilung',
	type: 'document',
});
