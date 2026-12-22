import { DownloadIcon } from '@sanity/icons/Download';
import { defineField, defineType } from 'sanity';

import { defineTitleField, sortOrderField, sortOrderings } from '../lib/fields.ts';

export const download = defineType({
	fields: [
		defineTitleField('Name'),
		defineField({
			name: 'file',
			options: { accept: 'application/pdf' },
			title: 'PDF-Datei',
			type: 'file',
			validation: (rule) => rule.required().assetRequired().error('Die Datei ist erforderlich.'),
		}),
		defineField({
			name: 'category',
			options: {
				list: [
					{ title: 'Mitgliedschaft', value: 'membership' },
					{ title: 'Satzung und Ordnungen', value: 'rules' },
					{ title: 'Sonstiges', value: 'other' },
				],
			},
			title: 'Bereich',
			type: 'string',
			validation: (rule) => rule.required().error('Der Bereich ist erforderlich.'),
		}),
		defineField({ name: 'description', title: 'Kurze Erklärung', type: 'localeText' }),
		defineField({
			description: 'Seit wann gilt diese Fassung?',
			name: 'validFrom',
			title: 'Gültig ab',
			type: 'date',
		}),
		sortOrderField,
	],
	icon: DownloadIcon,
	name: 'download',
	orderings: sortOrderings,
	preview: { select: { subtitle: 'validFrom', title: 'title.de' } },
	title: 'Download',
	type: 'document',
});
