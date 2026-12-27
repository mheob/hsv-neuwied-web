import { UserIcon } from '@sanity/icons/User';
import { defineArrayMember, defineField, defineType } from 'sanity';

import { defineEmailField, reviewField } from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { validateAssignments } from '../objects/assignment.ts';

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
		defineField({
			description:
				'Die Aufgaben der Person im Verein, auch mehrere. Neue Ressorts und Tätigkeiten erst veröffentlichen, dann die Person.',
			name: 'assignments',
			of: [defineArrayMember({ type: 'assignment' })],
			title: 'Zuordnungen',
			type: 'array',
			validation: (rule) => rule.custom(validateAssignments),
		}),
		defineField({
			description: 'Die Person steht dann bei den Meldungen als Autor zur Auswahl.',
			initialValue: false,
			name: 'isAuthor',
			title: 'Schreibt Meldungen',
			type: 'boolean',
		}),
		reviewField,
	],
	icon: UserIcon,
	name: 'person',
	orderings: [{ by: [{ direction: 'asc', field: 'name' }], name: 'name', title: 'Name' }],
	preview: { select: { media: 'photo', subtitle: 'email', title: 'name' } },
	title: 'Person',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
