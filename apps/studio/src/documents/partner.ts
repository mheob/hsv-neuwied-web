import { HeartIcon } from '@sanity/icons/Heart';
import { defineField, defineType } from 'sanity';

import { sortOrderField } from '../lib/fields.ts';

export const partner = defineType({
	fields: [
		defineField({
			name: 'name',
			title: 'Name',
			type: 'string',
			validation: (rule) => rule.required().error('Der Name ist erforderlich.'),
		}),
		defineField({
			description: 'Am besten als SVG oder als PNG mit durchsichtigem Hintergrund.',
			name: 'logo',
			title: 'Logo',
			type: 'image',
			validation: (rule) => rule.required().assetRequired().error('Das Logo ist erforderlich.'),
		}),
		defineField({
			name: 'url',
			title: 'Website',
			type: 'url',
			validation: (rule) => rule.uri({ scheme: ['https', 'http'] }),
		}),
		defineField({
			name: 'description',
			title: 'Kurze Vorstellung',
			type: 'localeText',
		}),
		defineField({
			description: 'Hauptpartner stehen vorne und größer.',
			initialValue: false,
			name: 'isMainPartner',
			title: 'Hauptpartner',
			type: 'boolean',
		}),
		sortOrderField,
	],
	icon: HeartIcon,
	name: 'partner',
	orderings: [{ by: [{ direction: 'asc', field: 'name' }], name: 'name', title: 'Name' }],
	preview: { select: { media: 'logo', subtitle: 'url', title: 'name' } },
	title: 'Partner',
	type: 'document',
});
