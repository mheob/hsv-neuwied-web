import { defineArrayMember, defineField, defineType } from 'sanity';

const link = defineArrayMember({
	fields: [
		defineField({
			description: 'Zum Beispiel https://…, mailto:… oder /mitglied-werden',
			name: 'href',
			title: 'Ziel',
			type: 'url',
			validation: (rule) =>
				rule.required().uri({ allowRelative: true, scheme: ['https', 'http', 'mailto', 'tel'] }),
		}),
	],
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
