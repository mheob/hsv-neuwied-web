import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineEmailField,
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman, validateClubEmail } from '../lib/validation.ts';

const topic = defineArrayMember({
	fields: [
		defineField({
			description: 'Zum Beispiel „Mitgliedschaft und Beiträge“.',
			name: 'label',
			title: 'Thema',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Das Thema ist erforderlich.')),
		}),
		{
			...defineEmailField('An diese Adresse gehen die Nachrichten zu diesem Thema.'),
			validation: (rule) => [
				rule.required().error('Die E-Mail-Adresse ist erforderlich.'),
				rule.custom(validateClubEmail),
			],
		},
		defineField({
			description: 'Für Anfragen, bei denen es um ein Kind geht, z. B. Probetraining der Jugend.',
			initialValue: false,
			name: 'asksBirthYear',
			title: 'Nach dem Jahrgang des Kindes fragen',
			type: 'boolean',
		}),
	],
	name: 'topic',
	preview: { select: { subtitle: 'email', title: 'label.de' } },
	title: 'Thema',
	type: 'object',
});

/** The contact page and the texts that every contact form shares, also those of the profiles. */
export const contactPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'page' },
		{ ...teaserField, group: 'page' },
		{ ...heroField, group: 'page' },
		defineField({
			description: 'Steht neben dem Formular, z. B. Anschrift und Telefon. Darf leer bleiben.',
			group: 'page',
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
		}),
		defineField({
			description:
				'Diese Angaben liest man nicht auf der Seite, Suchmaschinen bekommen sie aber als Fakten zum Verein. Sie müssen zu den sichtbaren Angaben passen, z. B. zur Anschrift im Text.',
			fields: [
				defineField({
					name: 'postOfficeBox',
					title: 'Postfach',
					type: 'string',
				}),
				defineField({ name: 'postalCode', title: 'Postleitzahl', type: 'string' }),
				defineField({ name: 'city', title: 'Ort', type: 'string' }),
				{
					...defineEmailField('Die allgemeine Adresse des Vereins.'),
					validation: (rule) => rule.custom(validateClubEmail),
				},
				defineField({
					name: 'foundingYear',
					title: 'Gründungsjahr',
					type: 'number',
					validation: (rule) => rule.integer().min(1800),
				}),
			],
			group: 'page',
			name: 'club',
			options: { collapsed: true, collapsible: true },
			title: 'Angaben zum Verein für Suchmaschinen',
			type: 'object',
		}),
		defineField({
			description:
				'Steht über den Adressen der Themen. Leer lassen, wenn die Seite nur das Formular zeigen soll.',
			group: 'page',
			initialValue: { de: 'Direkt per E-Mail' },
			name: 'addressesTitle',
			title: 'Überschrift der E-Mail-Adressen',
			type: 'localeString',
		}),
		{ ...questionsField, group: 'page' },
		{ ...searchField, group: 'page' },
		defineField({
			description:
				'Die Auswahl im Formular der Kontaktseite. Jedes Thema geht an eine eigene Adresse. In den Steckbriefen geht die Nachricht an die Adresse der Mannschaft oder Gruppe.',
			group: 'form',
			name: 'topics',
			of: [topic],
			title: 'Themen',
			type: 'array',
			validation: (rule) => rule.required().min(1).error('Mindestens ein Thema ist erforderlich.'),
		}),
		defineField({
			description: 'Diese Texte sind in allen Kontaktformularen gleich, auch in den Steckbriefen.',
			fields: [
				defineField({
					initialValue: { de: 'Schreib uns' },
					name: 'title',
					title: 'Überschrift',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({
					initialValue: { de: 'Nachricht senden' },
					name: 'button',
					title: 'Button',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Der Button ist erforderlich.')),
				}),
				defineField({
					description: 'Steht über dem Button und verlinkt die Datenschutzerklärung.',
					name: 'privacyNote',
					title: 'Hinweis zum Datenschutz',
					type: 'localeRichText',
					validation: (rule) =>
						rule.custom(requireGerman('Der Hinweis zum Datenschutz ist erforderlich.')),
				}),
				defineField({
					description: 'Erscheint, sobald die Nachricht verschickt ist.',
					initialValue: { de: 'Danke für deine Nachricht! Wir melden uns bei dir.' },
					name: 'success',
					title: 'Bestätigung',
					type: 'localeText',
					validation: (rule) => rule.custom(requireGerman('Die Bestätigung ist erforderlich.')),
				}),
			],
			group: 'form',
			name: 'form',
			title: 'Texte des Formulars',
			type: 'object',
			validation: (rule) => rule.required().error('Die Texte des Formulars sind erforderlich.'),
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'page', title: 'Seite' },
		{ name: 'form', title: 'Formular' },
	],
	icon: EnvelopeIcon,
	name: 'contactPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Kontakt',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
