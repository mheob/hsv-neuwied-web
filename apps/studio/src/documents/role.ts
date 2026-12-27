import { CaseIcon } from '@sanity/icons/Case';
import { defineField, defineType } from 'sanity';

import { RoleHoldersInput } from '../components/role-holders-input.tsx';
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
			components: { input: RoleHoldersInput },
			description: 'Zugeordnet wird bei der Person, unter „Vereinsrollen“.',
			name: 'holders',
			readOnly: true,
			title: 'Besetzt mit',
			// Stores nothing, it only shows the persons who have this role
			type: 'string',
		}),
		sortOrderField,
	],
	icon: CaseIcon,
	name: 'role',
	orderings: sortOrderings,
	preview: {
		prepare: ({ area, title }: { area?: string; title?: string }) => ({
			subtitle: area === 'board' ? 'Vorstand' : 'Weitere Aufgabe',
			title,
		}),
		select: { area: 'area', title: 'title.de' },
	},
	title: 'Vereinsrolle',
	type: 'document',
});
