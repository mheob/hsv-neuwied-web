import { UserIcon } from '@sanity/icons/User';
import { defineField, defineType } from 'sanity';

import { requireGerman } from '../lib/validation.ts';

export const contact = defineType({
	fields: [
		defineField({
			name: 'person',
			title: 'Person',
			to: [{ type: 'person' }],
			type: 'reference',
			validation: (rule) => rule.required().error('Die Person ist erforderlich.'),
		}),
		defineField({
			description: 'Zum Beispiel „Trainer“, „Betreuerin“ oder „Abteilungsleitung“.',
			name: 'function',
			title: 'Aufgabe',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Aufgabe ist erforderlich.')),
		}),
	],
	icon: UserIcon,
	name: 'contact',
	preview: { select: { media: 'person.photo', subtitle: 'function.de', title: 'person.name' } },
	title: 'Ansprechperson',
	type: 'object',
});
