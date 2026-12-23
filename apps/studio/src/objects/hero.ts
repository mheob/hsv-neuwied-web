import { defineField, defineType } from 'sanity';

import { defineLinksField } from '../lib/fields.ts';
import { requireGerman } from '../lib/validation.ts';

const maxButtons = 2;

/** The opening of a page: photo, heading, text and buttons. */
export const hero = defineType({
	fields: [
		defineField({
			description: 'Die kleine Zeile über der Überschrift, z. B. „Fußball · Turnklötzchen“.',
			name: 'eyebrow',
			title: 'Dachzeile',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Dachzeile ist erforderlich.')),
		}),
		defineField({
			description: 'Ein Zeilenumbruch bleibt auf der Website erhalten.',
			name: 'title',
			title: 'Überschrift',
			type: 'localeText',
			validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
		}),
		defineField({
			name: 'lead',
			title: 'Text',
			type: 'localeText',
			validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
		}),
		defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
		defineLinksField({
			description: 'Der erste Button ist gefüllt, der zweite nur umrandet.',
			max: maxButtons,
			name: 'buttons',
			title: 'Buttons',
		}),
	],
	name: 'hero',
	title: 'Einstieg',
	type: 'object',
});
