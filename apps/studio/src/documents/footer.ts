import { InsertBelowIcon } from '@sanity/icons/InsertBelow';
import { defineArrayMember, defineField, defineType } from 'sanity';

import { defineLinksField } from '../lib/fields.ts';
import { requireGerman } from '../lib/validation.ts';

const maxColumns = 4;
const maxLinks = 8;

const column = defineArrayMember({
	fields: [
		defineField({
			name: 'title',
			title: 'Überschrift',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
		}),
		defineLinksField({ max: maxLinks, name: 'links', title: 'Links' }),
	],
	name: 'footerColumn',
	preview: { select: { title: 'title.de' } },
	title: 'Spalte',
	type: 'object',
});

/** The footer of every page. */
export const footer = defineType({
	fields: [
		defineField({
			description: 'Steht unter dem Wappen, z. B. „In und für Neuwied.“',
			name: 'claim',
			title: 'Leitspruch',
			type: 'localeString',
		}),
		defineField({
			description: 'Impressum und Datenschutz müssen von jeder Seite aus erreichbar sein.',
			name: 'columns',
			of: [column],
			title: 'Spalten',
			type: 'array',
			validation: (rule) =>
				rule.max(maxColumns).error(`Hier ist Platz für höchstens ${maxColumns} Spalten.`),
		}),
		defineField({
			name: 'copyright',
			title: 'Letzte Zeile',
			type: 'localeString',
		}),
	],
	icon: InsertBelowIcon,
	name: 'footer',
	preview: { prepare: () => ({ title: 'Fußzeile' }) },
	title: 'Fußzeile',
	type: 'document',
});
