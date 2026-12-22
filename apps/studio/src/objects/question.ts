import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { defineField, defineType } from 'sanity';

import { requireGerman } from '../lib/validation.ts';

export const question = defineType({
	fields: [
		defineField({
			name: 'question',
			title: 'Frage',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Frage ist erforderlich.')),
		}),
		defineField({
			name: 'answer',
			title: 'Antwort',
			type: 'localeRichText',
			validation: (rule) => rule.custom(requireGerman('Die Antwort ist erforderlich.')),
		}),
	],
	icon: HelpCircleIcon,
	name: 'question',
	preview: { select: { title: 'question.de' } },
	title: 'Frage und Antwort',
	type: 'object',
});
