import { PinIcon } from '@sanity/icons/Pin';
import { defineField, defineType } from 'sanity';

import { reviewField } from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

export const venue = defineType({
	fields: [
		defineField({
			name: 'title',
			title: 'Name',
			type: 'string',
			validation: (rule) => rule.required().error('Der Name ist erforderlich.'),
		}),
		defineField({
			name: 'street',
			title: 'Straße und Hausnummer',
			type: 'string',
			validation: (rule) => rule.required().error('Die Straße ist erforderlich.'),
		}),
		defineField({
			name: 'postalCode',
			title: 'Postleitzahl',
			type: 'string',
			validation: (rule) =>
				rule
					.required()
					.regex(/^\d{5}$/u)
					.error('Die Postleitzahl hat fünf Ziffern.'),
		}),
		defineField({
			initialValue: 'Neuwied',
			name: 'city',
			title: 'Ort',
			type: 'string',
			validation: (rule) => rule.required().error('Der Ort ist erforderlich.'),
		}),
		defineField({
			description: 'Zum Beispiel zum Eingang oder zu Parkplätzen.',
			name: 'directions',
			title: 'Hinweis zur Anfahrt',
			type: 'localeText',
		}),
		defineField({
			description: 'Link zur Karte. Die Karte selbst wird nicht eingebettet.',
			name: 'mapUrl',
			title: 'Kartenlink',
			type: 'url',
			validation: (rule) => rule.uri({ scheme: ['https'] }),
		}),
		defineField({
			description: 'Steht auf dem Trainingsplan über der Sportstätte. Darf leer bleiben.',
			name: 'photo',
			title: 'Foto',
			type: 'photo',
		}),
		reviewField,
	],
	icon: PinIcon,
	name: 'venue',
	preview: { select: { media: 'photo', subtitle: 'street', title: 'title' } },
	title: 'Sportstätte',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
