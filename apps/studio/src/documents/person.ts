import { UserIcon } from '@sanity/icons/User';
import { defineField, defineType } from 'sanity';

import { defineEmailField } from '../lib/fields.ts';

export const person = defineType({
	fields: [
		defineField({
			name: 'name',
			title: 'Vor- und Nachname',
			type: 'string',
			validation: (rule) => rule.required().error('Der Name ist erforderlich.'),
		}),
		defineField({
			description: 'Ohne Foto zeigt die Website die Initialen.',
			name: 'photo',
			title: 'Porträt',
			type: 'photo',
		}),
		defineEmailField('Die Vereinsadresse der Person, keine private Adresse.'),
	],
	icon: UserIcon,
	name: 'person',
	orderings: [{ by: [{ direction: 'asc', field: 'name' }], name: 'name', title: 'Name' }],
	preview: { select: { media: 'photo', subtitle: 'email', title: 'name' } },
	title: 'Person',
	type: 'document',
});
