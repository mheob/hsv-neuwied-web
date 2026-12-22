import type { ObjectDefinition } from 'sanity';
import { defineField, defineType } from 'sanity';

import { languages } from '../lib/languages.ts';
import { LanguageField } from './language-field.tsx';

const teaserRows = 3;

/**
 * Defines a type that holds one value per language, e.g. `{ de: '…', en: '…' }`.
 *
 * @param name - The name of the type.
 * @param title - The label.
 * @param type - The type of the single value.
 * @returns The object type.
 */
function defineLocaleType(
	name: string,
	title: string,
	type: { rows?: number; type: 'richText' | 'string' | 'text' },
): ObjectDefinition {
	return defineType({
		fields: languages.map(({ id, isVisible, title: language }) =>
			defineField({
				...type,
				components: { field: LanguageField },
				hidden: !isVisible,
				name: id,
				title: language,
			}),
		),
		name,
		preview: { select: { title: 'de' } },
		title,
		type: 'object',
	});
}

export const localeString = defineLocaleType('localeString', 'Text (einzeilig)', {
	type: 'string',
});

export const localeText = defineLocaleType('localeText', 'Text (mehrzeilig)', {
	rows: teaserRows,
	type: 'text',
});

export const localeRichText = defineLocaleType('localeRichText', 'Formatierter Text', {
	type: 'richText',
});
