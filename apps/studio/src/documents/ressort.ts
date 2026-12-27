import { CaseIcon } from '@sanity/icons/Case';
import { defineField, defineType } from 'sanity';

import { RessortHoldersInput } from '../components/ressort-holders-input.tsx';
import {
	defineEmailField,
	defineTitleField,
	sortOrderField,
	sortOrderings,
} from '../lib/fields.ts';

const areas = [
	{ title: 'Geschäftsführender Vorstand', value: 'executive' },
	{ title: 'Vorstand', value: 'board' },
	{ title: 'Weitere Aufgabe', value: 'other' },
];

/**
 * A ressort of the club with its address, e.g. „Verwaltung“. The address stays when the person
 * changes, so pages and forms point to the ressort.
 */
export const ressort = defineType({
	fields: [
		defineTitleField('Bezeichnung'),
		defineField({
			initialValue: 'other',
			name: 'area',
			options: { layout: 'radio', list: areas },
			title: 'Bereich',
			type: 'string',
			validation: (rule) => rule.required().error('Der Bereich ist erforderlich.'),
		}),
		defineEmailField('Die Adresse des Ressorts, z. B. verwaltung@hsv-neuwied.de.'),
		defineField({
			description: 'Wofür ist dieses Ressort zuständig?',
			name: 'description',
			title: 'Zuständigkeit',
			type: 'localeText',
		}),
		defineField({
			components: { input: RessortHoldersInput },
			description: 'Zugeordnet wird bei der Person, unter „Zuordnungen“.',
			name: 'holders',
			readOnly: true,
			title: 'Besetzt mit',
			// Stores nothing, it only shows the persons who have this ressort
			type: 'string',
		}),
		sortOrderField,
	],
	icon: CaseIcon,
	name: 'ressort',
	orderings: sortOrderings,
	preview: {
		prepare: ({ area, title }: { area?: string; title?: string }) => ({
			subtitle: areas.find(({ value }) => value === area)?.title ?? 'Weitere Aufgabe',
			title,
		}),
		select: { area: 'area', title: 'title.de' },
	},
	title: 'Ressort',
	type: 'document',
});
