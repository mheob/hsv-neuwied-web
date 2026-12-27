import { defineArrayMember, defineType } from 'sanity';

import { linkTargetFields } from './site-link.ts';

const link = defineArrayMember({
	fields: linkTargetFields(),
	name: 'link',
	title: 'Link',
	type: 'object',
});

/** The page title is the only first-level heading, so the text starts at the second level. */
export const richText = defineType({
	name: 'richText',
	of: [
		defineArrayMember({
			lists: [
				{ title: 'Aufzählung', value: 'bullet' },
				{ title: 'Nummerierte Liste', value: 'number' },
			],
			marks: {
				annotations: [link],
				decorators: [
					{ title: 'Fett', value: 'strong' },
					{ title: 'Kursiv', value: 'em' },
				],
			},
			styles: [
				{ title: 'Absatz', value: 'normal' },
				{ title: 'Überschrift', value: 'h2' },
				{ title: 'Zwischenüberschrift', value: 'h3' },
			],
			type: 'block',
		}),
		defineArrayMember({ type: 'photo' }),
	],
	title: 'Formatierter Text',
	type: 'array',
});
