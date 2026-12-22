import { CaseIcon } from '@sanity/icons/Case';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineEmailField,
	defineTitleField,
	sortOrderField,
	sortOrderings,
} from '../lib/fields.ts';

/**
 * A role in the club with its address, e.g. „Verwaltung“. The address stays when the person changes,
 * so pages and forms point to the role.
 */
export const role = defineType({
	fields: [
		defineTitleField('Bezeichnung'),
		defineField({
			initialValue: 'other',
			name: 'area',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Vorstand', value: 'board' },
					{ title: 'Weitere Aufgabe', value: 'other' },
				],
			},
			title: 'Bereich',
			type: 'string',
			validation: (rule) => rule.required().error('Der Bereich ist erforderlich.'),
		}),
		defineEmailField('Die Rollenadresse, z. B. verwaltung@hsv-neuwied.de.'),
		defineField({
			description: 'Wofür ist diese Rolle zuständig?',
			name: 'description',
			title: 'Zuständigkeit',
			type: 'localeText',
		}),
		defineField({
			description: 'Leer lassen, wenn die Aufgabe gerade nicht besetzt ist.',
			name: 'persons',
			of: [defineArrayMember({ to: [{ type: 'person' }], type: 'reference' })],
			title: 'Besetzt mit',
			type: 'array',
			validation: (rule) => rule.unique(),
		}),
		sortOrderField,
	],
	icon: CaseIcon,
	name: 'role',
	orderings: sortOrderings,
	preview: { select: { media: 'persons.0.photo', subtitle: 'persons.0.name', title: 'title.de' } },
	title: 'Vereinsrolle',
	type: 'document',
});
