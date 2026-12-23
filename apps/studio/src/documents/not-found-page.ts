import { WarningOutlineIcon } from '@sanity/icons/WarningOutline';
import { defineField, defineType } from 'sanity';

import { defineLinksField, defineTitleField } from '../lib/fields.ts';
import { requireGerman } from '../lib/validation.ts';

const maxLinks = 4;

/** What a visitor sees at an address without a page. It has no address of its own. */
export const notFoundPage = defineType({
	fields: [
		defineField({
			description: 'Die kleine Zeile über der Überschrift.',
			name: 'eyebrow',
			title: 'Dachzeile',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Dachzeile ist erforderlich.')),
		}),
		defineTitleField('Überschrift'),
		defineField({
			name: 'lead',
			title: 'Text',
			type: 'localeText',
			validation: (rule) => rule.custom(requireGerman('Der Text ist erforderlich.')),
		}),
		{
			...defineLinksField({
				description:
					'Wege zurück auf die Website. Der erste Button ist gefüllt, die weiteren nur umrandet.',
				max: maxLinks,
				name: 'links',
				title: 'Links',
			}),
			validation: (rule) =>
				rule.required().min(1).max(maxLinks).error(`Ein bis ${maxLinks} Links sind erforderlich.`),
		},
	],
	icon: WarningOutlineIcon,
	name: 'notFoundPage',
	preview: { select: { title: 'title.de' } },
	title: 'Fehlerseite (404)',
	type: 'document',
});
