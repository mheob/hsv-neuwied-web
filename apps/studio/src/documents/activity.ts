import { TagIcon } from '@sanity/icons/Tag';
import { defineType } from 'sanity';

import { defineTitleField, sortOrderField, sortOrderings } from '../lib/fields.ts';

/** What a person does in a ressort, e.g. „Leitung“. */
export const activity = defineType({
	fields: [defineTitleField('Bezeichnung'), sortOrderField],
	icon: TagIcon,
	name: 'activity',
	orderings: sortOrderings,
	preview: { select: { title: 'title.de' } },
	title: 'Tätigkeit',
	type: 'document',
});
